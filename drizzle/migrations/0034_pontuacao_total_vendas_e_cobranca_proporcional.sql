CREATE OR REPLACE FUNCTION public.get_admin_overview()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'gestor'::app_role) OR public.has_role(auth.uid(), 'auditor'::app_role)) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT jsonb_build_object(
    'kpis', (
      SELECT jsonb_build_object(
        'total_vendas', COALESCE(SUM(v.valor_venda), 0),
        'total_pontos', COALESCE((
          SELECT SUM(FLOOR(s.total_v / 1000))
          FROM (
            SELECT SUM(v2.valor_venda) AS total_v
            FROM public.vendas v2
            WHERE v2.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo)
            GROUP BY v2.arquiteto_id
          ) s
        ), 0),
        'total_vendas_registros', COUNT(v.id),
        'ticket_medio', COALESCE(AVG(v.valor_venda), 0),
        'lojistas', (SELECT COUNT(*) FROM public.empresas WHERE NOT demo),
        'arquitetos', (SELECT COUNT(*) FROM public.profiles p WHERE public.has_role(p.id, 'arquiteto'::app_role)),
        'arquitetos_pontuados', (SELECT COUNT(DISTINCT arquiteto_id) FROM public.vendas WHERE empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo)),
        'custo_total_premios', COALESCE((SELECT SUM(custo) FROM public.premiacoes_snapshot), 0)
      ) FROM public.vendas v WHERE v.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo)
    ),
    'faturamento_mensal', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object('mes', mes, 'valor', valor, 'pontos', pontos) ORDER BY mes), '[]'::jsonb)
      FROM (
        SELECT to_char(date_trunc('month', data_venda), 'YYYY-MM') AS mes,
               SUM(valor_venda) AS valor,
               FLOOR(SUM(valor_venda) / 1000) AS pontos
        FROM public.vendas WHERE empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo) GROUP BY 1
      ) t
    ),
    'pontos_por_empresa_mes', (
      SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::jsonb) FROM (
        SELECT to_char(date_trunc('month', v.data_venda), 'YYYY-MM') AS mes,
               e.nome AS empresa,
               FLOOR(SUM(v.valor_venda) / 1000) AS pontos
        FROM public.vendas v JOIN public.empresas e ON e.id = v.empresa_id WHERE NOT e.demo
        GROUP BY 1, 2 ORDER BY 1, 2
      ) t
    ),
    'ranking_empresas', (
      SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::jsonb) FROM (
        SELECT e.id, e.nome,
               COALESCE(SUM(v.valor_venda), 0) AS vendas,
               FLOOR(COALESCE(SUM(v.valor_venda), 0) / 1000) AS pontos,
               COUNT(DISTINCT v.arquiteto_id) AS profissionais,
               COALESCE((SELECT SUM(custo) FROM public.premiacoes_snapshot ps WHERE ps.empresa_id = e.id), 0) AS custo
        FROM public.empresas e LEFT JOIN public.vendas v ON v.empresa_id = e.id WHERE NOT e.demo
        GROUP BY e.id, e.nome ORDER BY vendas DESC
      ) t
    ),
    'ranking_arquitetos', (
      SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::jsonb) FROM (
        SELECT p.id, COALESCE(p.nome_divulgacao, p.nome) AS nome,
               COALESCE(SUM(v.valor_venda), 0) AS vendas,
               FLOOR(COALESCE(SUM(v.valor_venda), 0) / 1000) AS pontos,
               COUNT(DISTINCT v.empresa_id) AS empresas
        FROM public.profiles p
        LEFT JOIN public.vendas v ON v.arquiteto_id = p.id AND v.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo)
        WHERE public.has_role(p.id, 'arquiteto'::app_role)
        GROUP BY p.id, p.nome, p.nome_divulgacao
        ORDER BY vendas DESC
      ) t
    )
  ) INTO result;
  RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_ranking_geral()
 RETURNS TABLE(id uuid, nome text, vendas numeric, pontos numeric, empresas bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  RETURN QUERY
  SELECT
    p.id,
    COALESCE(p.nome_divulgacao, p.nome) AS nome,
    COALESCE(SUM(v.valor_venda), 0)::numeric AS vendas,
    FLOOR(COALESCE(SUM(v.valor_venda), 0) / 1000)::numeric AS pontos,
    COUNT(DISTINCT v.empresa_id) AS empresas
  FROM public.profiles p
  LEFT JOIN public.vendas v ON v.arquiteto_id = p.id AND v.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo)
  WHERE public.has_role(p.id, 'arquiteto'::app_role)
  GROUP BY p.id, p.nome, p.nome_divulgacao
  ORDER BY vendas DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_indicadores_grupo_lojista()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE resultado jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'empresa'::public.app_role) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  WITH oficiais AS (
    SELECT v.*
    FROM public.vendas v
    JOIN public.empresas e ON e.id = v.empresa_id
    WHERE NOT e.demo
      AND v.data_venda >= date_trunc('year', CURRENT_DATE)::date
      AND v.data_venda < (date_trunc('year', CURRENT_DATE) + interval '1 year')::date
  ), mensal AS (
    SELECT arquiteto_id,
           date_trunc('month', data_venda)::date AS data_venda,
           SUM(valor_venda) AS valor_venda,
           FLOOR(SUM(valor_venda) / 1000) AS pontos_calculados,
           COUNT(*) AS registros
    FROM oficiais
    GROUP BY 1, 2
  ), ranking AS (
    SELECT p.id,
           COALESCE(p.nome_divulgacao, p.nome) AS nome,
           SUM(v.valor_venda) AS vendas,
           FLOOR(SUM(v.valor_venda) / 1000) AS pontos,
           COUNT(DISTINCT v.empresa_id) AS empresas
    FROM oficiais v
    JOIN public.profiles p ON p.id = v.arquiteto_id
    GROUP BY p.id, p.nome, p.nome_divulgacao
  )
  SELECT jsonb_build_object(
    'vendas', COALESCE((SELECT jsonb_agg(m) FROM mensal m), '[]'::jsonb),
    'ranking', COALESCE((SELECT jsonb_agg(r ORDER BY r.pontos DESC, r.vendas DESC, r.nome) FROM ranking r), '[]'::jsonb)
  ) INTO resultado;
  RETURN resultado;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_ultimos_upgrades(_empresa_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(arquiteto_id uuid, nome text, imagem_profissional text, data_upgrade date, de_nivel text, para_nivel text, pontos_no_upgrade numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with vendas_ord as (
    select v.arquiteto_id,
      (v.created_at AT TIME ZONE 'America/Sao_Paulo')::date as data_lancamento,
      v.created_at,
      v.id,
      floor(sum(v.valor_venda) over (partition by v.arquiteto_id order by v.created_at, v.id) / 1000) as acum
    from public.vendas v
    where v.empresa_id not in (SELECT d.id FROM public.empresas d WHERE d.demo)
  ),
  niveis as (
    select vo.arquiteto_id,
      vo.data_lancamento,
      vo.created_at,
      vo.acum,
      p.nome as nivel,
      lag(p.nome) over (partition by vo.arquiteto_id order by vo.created_at, vo.id) as nivel_anterior
    from vendas_ord vo
    left join lateral (
      select pr.nome, pr.pontos_necessarios from public.premiacoes pr
      where pr.ativa and pr.pontos_necessarios <= vo.acum
      order by pr.pontos_necessarios desc limit 1
    ) p on true
  )
  select n.arquiteto_id,
    coalesce(pr.nome_divulgacao, pr.nome) as nome,
    pr.imagem_profissional,
    n.data_lancamento as data_upgrade,
    coalesce(n.nivel_anterior, 'Iniciante') as de_nivel,
    n.nivel as para_nivel,
    n.acum as pontos_no_upgrade
  from niveis n
  join public.profiles pr on pr.id = n.arquiteto_id
  where n.nivel is not null
    and (n.nivel_anterior is null or n.nivel_anterior <> n.nivel)
    and n.data_lancamento >= (now() AT TIME ZONE 'America/Sao_Paulo')::date - 60
    and (
      auth.role() = 'service_role'
      or public.has_role(auth.uid(), 'gestor')
      or public.has_role(auth.uid(), 'financeiro')
      or public.has_role(auth.uid(), 'auditor')
      or public.has_role(auth.uid(), 'empresa')
    )
  order by n.created_at desc, nome;
$function$;

CREATE OR REPLACE FUNCTION public.enfileirar_upgrade_email(_arquiteto_id uuid, _data date)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE total numeric; anterior integer; novo integer; nivel text; de_nivel text; profissional text;
BEGIN
 SELECT coalesce(nullif(p.nome_divulgacao,''),p.nome) INTO profissional FROM public.profiles p WHERE p.id=_arquiteto_id FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 SELECT floor(coalesce(sum(v.valor_venda),0)/1000) INTO total FROM public.vendas v WHERE v.arquiteto_id=_arquiteto_id AND v.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo);
 SELECT n.limite,n.nome INTO novo,nivel FROM public.upgrade_email_nivel(total) n;
 INSERT INTO public.upgrade_email_estado(arquiteto_id,maior_limite) VALUES(_arquiteto_id,0) ON CONFLICT DO NOTHING;
 SELECT maior_limite INTO anterior FROM public.upgrade_email_estado WHERE arquiteto_id=_arquiteto_id FOR UPDATE;
 IF novo IS NULL OR novo<=anterior THEN RETURN; END IF;
 SELECT n.nome INTO de_nivel FROM public.upgrade_email_nivel(anterior) n;
 UPDATE public.upgrade_email_estado SET maior_limite=novo WHERE arquiteto_id=_arquiteto_id;
 INSERT INTO public.upgrade_email_outbox(arquiteto_id,limite,email,nome,de_nivel,para_nivel,pontos,data_upgrade)
 SELECT _arquiteto_id,novo,lower(btrim(e.email)),profissional,coalesce(de_nivel,'Iniciante'),nivel,total,_data FROM public.empresas e
 WHERE e.ativa AND NOT e.demo AND btrim(e.email) ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
 AND lower(btrim(e.email)) NOT LIKE '%@localhost.com' AND lower(btrim(e.email)) NOT LIKE '%@profissional.conexao.com'
 ON CONFLICT(arquiteto_id,limite,email) DO NOTHING;
END;
$function$;

CREATE OR REPLACE FUNCTION public.gerar_faturas_mes(_mes text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  cfg public.configuracoes_financeiras%ROWTYPE;
  ini date;
  fim date;
  venc date;
  venc_mens date;
  venc_extras date;
  base date;
  e RECORD;
  ce RECORD;
  v_valor_vendas numeric;
  v_pontos numeric;
  v_custo numeric;
  v_mes_pontos numeric;
  v_extras numeric;
  v_fatura_id uuid;
  v_valor numeric;
  criadas integer := 0;
BEGIN
  IF NOT public.is_financeiro(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  IF EXISTS (SELECT 1 FROM public.caixas_mensais c WHERE c.mes = _mes AND c.status = 'fechado') THEN
    RAISE EXCEPTION 'Caixa do mês % já está fechado', _mes;
  END IF;

  SELECT * INTO cfg FROM public.configuracoes_financeiras ORDER BY created_at LIMIT 1;
  ini := to_date(_mes || '-01', 'YYYY-MM-DD');
  fim := (ini + interval '1 month - 1 day')::date;
  base := (ini + interval '1 month')::date;
  venc := LEAST(base + (cfg.dia_vencimento - 1), (ini + interval '2 month - 1 day')::date);
  venc_mens := LEAST(base + (COALESCE(cfg.dia_vencimento_mensalidade, cfg.dia_vencimento) - 1), (ini + interval '2 month - 1 day')::date);
  venc_extras := LEAST(base + (COALESCE(cfg.dia_vencimento_extras, cfg.dia_vencimento) - 1), (ini + interval '2 month - 1 day')::date);

  FOR e IN SELECT id, nome FROM public.empresas WHERE NOT demo LOOP
    SELECT COALESCE(SUM(v.valor_venda), 0) INTO v_valor_vendas
      FROM public.vendas v WHERE v.empresa_id = e.id AND v.data_venda BETWEEN ini AND fim;

    v_pontos := ROUND(v_valor_vendas / 1000.0, 4);
    v_custo := ROUND((v_valor_vendas / 1000.0) * cfg.valor_ponto, 2);
    v_mes_pontos := ROUND((v_valor_vendas / 1000.0) * cfg.valor_ponto * cfg.percentual_mensal / 100.0, 2);

    v_extras := 0;
    INSERT INTO public.faturas (empresa_id, mes, pontos, custo_pontos_total, valor_pontos_mes, valor_mensalidade, valor_extras, valor_total, vencimento, vencimento_mensalidade, vencimento_extras)
    VALUES (e.id, _mes, v_pontos, v_custo, v_mes_pontos, cfg.salario_minimo, 0, v_mes_pontos + cfg.salario_minimo, venc, venc_mens, venc_extras)
    ON CONFLICT (empresa_id, mes) WHERE NOT manual DO UPDATE SET
      pontos = EXCLUDED.pontos,
      custo_pontos_total = EXCLUDED.custo_pontos_total,
      valor_pontos_mes = EXCLUDED.valor_pontos_mes,
      valor_mensalidade = EXCLUDED.valor_mensalidade,
      vencimento = EXCLUDED.vencimento,
      vencimento_mensalidade = EXCLUDED.vencimento_mensalidade,
      vencimento_extras = EXCLUDED.vencimento_extras
    RETURNING id INTO v_fatura_id;

    DELETE FROM public.fatura_itens WHERE fatura_id = v_fatura_id;
    INSERT INTO public.fatura_itens (fatura_id, tipo, descricao, valor)
    VALUES (v_fatura_id, 'mensalidade', 'Mensalidade do programa', cfg.salario_minimo),
           (v_fatura_id, 'pontos', ROUND(v_valor_vendas / 1000.0, 2) || ' pontos x R$ ' || cfg.valor_ponto || ' (' || cfg.percentual_mensal || '% no mês)', v_mes_pontos);

    FOR ce IN
      SELECT c.id, c.descricao, COALESCE(cee.valor_mensal, c.valor_mensal) AS valor
      FROM public.cobrancas_extras c
      JOIN public.cobrancas_extras_empresas cee ON cee.cobranca_id = c.id AND cee.empresa_id = e.id
      WHERE c.ativa = true
        AND _mes >= c.mes_inicial
        AND to_date(_mes || '-01','YYYY-MM-DD') < (to_date(c.mes_inicial || '-01','YYYY-MM-DD') + (c.meses || ' month')::interval)
    LOOP
      v_valor := COALESCE(ce.valor, 0);
      v_extras := v_extras + v_valor;
      INSERT INTO public.fatura_itens (fatura_id, tipo, descricao, valor, cobranca_extra_id)
      VALUES (v_fatura_id, 'extra', ce.descricao, v_valor, ce.id);
    END LOOP;

    UPDATE public.faturas
      SET valor_extras = v_extras,
          valor_total = v_mes_pontos + cfg.salario_minimo + v_extras
      WHERE id = v_fatura_id;

    INSERT INTO public.saldo_campanha (empresa_id, ano, valor_acumulado, vencimento)
    VALUES (e.id, EXTRACT(YEAR FROM ini)::int, v_custo - v_mes_pontos, cfg.vencimento_saldo)
    ON CONFLICT (empresa_id, ano) DO UPDATE SET
      valor_acumulado = (
        SELECT COALESCE(SUM(f.custo_pontos_total - f.valor_pontos_mes),0)
        FROM public.faturas f
        WHERE f.empresa_id = e.id AND LEFT(f.mes,4) = EXTRACT(YEAR FROM ini)::text
      ),
      vencimento = cfg.vencimento_saldo;

    criadas := criadas + 1;
  END LOOP;

  INSERT INTO public.caixas_mensais (mes) VALUES (_mes) ON CONFLICT (mes) DO NOTHING;

  RETURN jsonb_build_object('mes', _mes, 'faturas', criadas);
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_rateio_premiacao_empresa(_empresa_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  cfg public.configuracoes_financeiras%ROWTYPE;
  res jsonb;
BEGIN
  IF NOT (
    public.is_empresa_owner(_empresa_id, auth.uid())
    OR public.is_financeiro(auth.uid())
    OR public.has_role(auth.uid(), 'auditor'::app_role)
  ) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO cfg FROM public.configuracoes_financeiras ORDER BY created_at LIMIT 1;

  WITH vendas_prof AS (
    SELECT v.arquiteto_id,
           SUM(v.valor_venda) AS vendas_totais,
           COALESCE(SUM(v.valor_venda) FILTER (WHERE v.empresa_id = _empresa_id), 0) AS vendas_empresa
    FROM public.vendas v
    WHERE v.empresa_id NOT IN (SELECT d.id FROM public.empresas d WHERE d.demo) OR v.empresa_id = _empresa_id
    GROUP BY v.arquiteto_id
  ), base AS (
    SELECT vp.arquiteto_id,
           COALESCE(pr.nome_divulgacao, pr.nome) AS nome,
           vp.vendas_totais,
           vp.vendas_empresa,
           FLOOR(vp.vendas_totais / 1000) AS pontos_totais,
           ROUND(vp.vendas_empresa / 1000.0, 2) AS pontos_empresa,
           ROUND(vp.vendas_empresa * 100.0 / NULLIF(vp.vendas_totais, 0), 2) AS percentual,
           (SELECT pm.nome FROM public.premiacoes pm
             WHERE pm.ativa IS NOT FALSE AND pm.pontos_necessarios <= FLOOR(vp.vendas_totais / 1000)
             ORDER BY pm.pontos_necessarios DESC LIMIT 1) AS premio_nome,
           COALESCE((SELECT pm.pontos_necessarios FROM public.premiacoes pm
             WHERE pm.ativa IS NOT FALSE AND pm.pontos_necessarios <= FLOOR(vp.vendas_totais / 1000)
             ORDER BY pm.pontos_necessarios DESC LIMIT 1), 0) AS premio_pontos,
           COALESCE((SELECT pm.valor_premio FROM public.premiacoes pm
             WHERE pm.ativa IS NOT FALSE AND pm.pontos_necessarios <= FLOOR(vp.vendas_totais / 1000)
             ORDER BY pm.pontos_necessarios DESC LIMIT 1), 0) AS premio_valor,
           ROUND(FLOOR(vp.vendas_totais / 1000) * COALESCE(cfg.valor_ponto, 0), 2) AS custo_total_prof,
           ROUND((vp.vendas_totais / 1000.0) * COALESCE(cfg.valor_ponto, 0) * COALESCE(cfg.percentual_mensal, 0) / 100.0, 2) AS ja_adiantado_total_prof,
           ROUND((vp.vendas_empresa / 1000.0) * COALESCE(cfg.valor_ponto, 0) * COALESCE(cfg.percentual_mensal, 0) / 100.0, 2) AS ja_adiantado_empresa
    FROM vendas_prof vp
    JOIN public.profiles pr ON pr.id = vp.arquiteto_id
    WHERE vp.vendas_empresa > 0
  )
  SELECT jsonb_build_object(
    'valor_ponto', COALESCE(cfg.valor_ponto, 0),
    'percentual_mensal', COALESCE(cfg.percentual_mensal, 0),
    'linhas', COALESCE(jsonb_agg(jsonb_build_object(
        'arquiteto_id', b.arquiteto_id,
        'nome', b.nome,
        'vendas_totais', b.vendas_totais,
        'vendas_empresa', b.vendas_empresa,
        'pontos_totais', b.pontos_totais,
        'pontos_empresa', b.pontos_empresa,
        'percentual', b.percentual,
        'premio_nome', b.premio_nome,
        'premio_pontos', b.premio_pontos,
        'premio_valor', b.premio_valor,
        'pontos_excedentes', GREATEST(b.pontos_totais - b.premio_pontos, 0),
        'custo_total_prof', b.custo_total_prof,
        'ja_adiantado_total_prof', b.ja_adiantado_total_prof,
        'sobra_total_prof', GREATEST(b.custo_total_prof - b.ja_adiantado_total_prof, 0),
        'custo_proporcional', ROUND(b.custo_total_prof * b.vendas_empresa / NULLIF(b.vendas_totais, 0), 2),
        'ja_adiantado', b.ja_adiantado_empresa,
        'saldo_final', ROUND(GREATEST(b.custo_total_prof - b.ja_adiantado_total_prof, 0) * b.vendas_empresa / NULLIF(b.vendas_totais, 0), 2)
      ) ORDER BY b.vendas_empresa DESC), '[]'::jsonb)
  ) INTO res
  FROM base b;

  RETURN res;
END;
$function$;

CREATE OR REPLACE FUNCTION public.test_upgrade_email_rules()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE profissional uuid; loja uuid; venda uuid; quantidade integer; esperado integer; resultado jsonb;
BEGIN
 SELECT p.id INTO profissional FROM public.profiles p WHERE NOT EXISTS(SELECT 1 FROM public.vendas v WHERE v.arquiteto_id=p.id) LIMIT 1;
 SELECT id INTO loja FROM public.empresas WHERE ativa AND NOT demo LIMIT 1;
 SELECT count(DISTINCT lower(btrim(email))) INTO esperado FROM public.empresas WHERE ativa AND NOT demo AND btrim(email) ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' AND lower(btrim(email)) NOT LIKE '%@localhost.com' AND lower(btrim(email)) NOT LIKE '%@profissional.conexao.com';
 IF profissional IS NULL OR loja IS NULL OR esperado<>16 THEN RAISE EXCEPTION 'Test prerequisites not met'; END IF;
 BEGIN
  UPDATE public.upgrade_email_estado SET maior_limite=0 WHERE arquiteto_id=profissional;
  INSERT INTO public.vendas(empresa_id,arquiteto_id,valor_venda,pontos_calculados,data_venda) VALUES(loja,profissional,399000,399,current_date) RETURNING id INTO venda;
  SELECT count(*) INTO quantidade FROM public.upgrade_email_outbox WHERE arquiteto_id=profissional;
  IF quantidade<>0 THEN RAISE EXCEPTION '399 points must not trigger an upgrade'; END IF;
  UPDATE public.vendas SET valor_venda=400000, pontos_calculados=400 WHERE id=venda;
  SELECT count(*) INTO quantidade FROM public.upgrade_email_outbox WHERE arquiteto_id=profissional AND limite=400 AND de_nivel='Iniciante' AND para_nivel='Club Med Lake Paradise';
  IF quantidade<>16 THEN RAISE EXCEPTION '400 points must notify all 16 shopkeepers'; END IF;
  UPDATE public.vendas SET valor_venda=401000, pontos_calculados=401 WHERE id=venda;
  SELECT count(*) INTO quantidade FROM public.upgrade_email_outbox WHERE arquiteto_id=profissional;
  IF quantidade<>16 THEN RAISE EXCEPTION 'No duplicate notification within the same level'; END IF;
  UPDATE public.vendas SET valor_venda=399000, pontos_calculados=399 WHERE id=venda;
  UPDATE public.vendas SET valor_venda=400000, pontos_calculados=400 WHERE id=venda;
  SELECT count(*) INTO quantidade FROM public.upgrade_email_outbox WHERE arquiteto_id=profissional;
  IF quantidade<>16 THEN RAISE EXCEPTION 'Restored points must not resend achieved levels'; END IF;
  UPDATE public.vendas SET valor_venda=550000, pontos_calculados=550 WHERE id=venda;
  SELECT count(*) INTO quantidade FROM public.upgrade_email_outbox WHERE arquiteto_id=profissional AND limite=550 AND de_nivel='Club Med Lake Paradise' AND para_nivel='Buenos Aires';
  IF quantidade<>16 THEN RAISE EXCEPTION '550 points must notify all shopkeepers of Buenos Aires'; END IF;
  resultado:=jsonb_build_object('passed',true,'recipients_per_upgrade',16,'rules',5,'rolled_back',true);
  RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='rollback test fixtures';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 RETURN resultado;
END;
$function$;

DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT v.arquiteto_id
    FROM public.vendas v
    JOIN public.empresas e ON e.id = v.empresa_id AND NOT e.demo
    GROUP BY v.arquiteto_id
  LOOP
    PERFORM public.enfileirar_upgrade_email(r.arquiteto_id, (now() AT TIME ZONE 'America/Sao_Paulo')::date);
  END LOOP;
END $$;