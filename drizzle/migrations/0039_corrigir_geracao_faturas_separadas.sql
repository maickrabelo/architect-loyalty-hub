CREATE OR REPLACE FUNCTION public.gerar_faturas_mes(_mes text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE cfg public.configuracoes_financeiras%ROWTYPE; ini date; fim date; base date; ultimo date; e record; r record; vendas numeric; pts numeric; custo numeric; mensal numeric; extras numeric; fid uuid; atual public.faturas%ROWTYPE; quantidade integer:=0;
BEGIN
 IF NOT public.is_financeiro(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF _mes IS NULL OR _mes !~ '^\d{4}-(0[1-9]|1[0-2])$' THEN RAISE EXCEPTION 'Mês inválido'; END IF;
 IF EXISTS(SELECT 1 FROM public.caixas_mensais WHERE mes=_mes AND status='fechado') THEN RAISE EXCEPTION 'Caixa do mês % já está fechado',_mes; END IF;
 SELECT * INTO cfg FROM public.configuracoes_financeiras ORDER BY created_at LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'Configure os valores financeiros antes de gerar faturas'; END IF;
 ini:=(_mes||'-01')::date; fim:=(ini+interval '1 month - 1 day')::date; base:=(ini+interval '1 month')::date; ultimo:=(ini+interval '2 month - 1 day')::date;
 FOR e IN SELECT id FROM public.empresas WHERE NOT demo LOOP
  IF EXISTS(SELECT 1 FROM public.faturas WHERE empresa_id=e.id AND mes=_mes AND NOT manual AND tipo_cobranca='conjunta') THEN CONTINUE; END IF;
  SELECT COALESCE(SUM(valor_venda),0) INTO vendas FROM public.vendas WHERE empresa_id=e.id AND data_venda BETWEEN ini AND fim;
  pts:=round(vendas/1000,4); custo:=round(vendas/1000*cfg.valor_ponto,2); mensal:=round(vendas/1000*cfg.valor_ponto*cfg.percentual_mensal/100,2);
  SELECT COALESCE(SUM(COALESCE(ce.valor_mensal,c.valor_mensal)),0) INTO extras FROM public.cobrancas_extras c JOIN public.cobrancas_extras_empresas ce ON ce.cobranca_id=c.id WHERE ce.empresa_id=e.id AND c.ativa AND _mes>=c.mes_inicial AND ini<(to_date(c.mes_inicial||'-01','YYYY-MM-DD')+(c.meses||' month')::interval);
  FOR r IN SELECT * FROM (VALUES
   ('mensalidade',cfg.salario_minimo,LEAST(base+(COALESCE(cfg.dia_vencimento_mensalidade,cfg.dia_vencimento)-1),ultimo)),
   ('pontos',mensal,LEAST(base+(cfg.dia_vencimento-1),ultimo)),
   ('extras',extras,LEAST(base+(COALESCE(cfg.dia_vencimento_extras,cfg.dia_vencimento)-1),ultimo))) AS t(tipo,valor,venc) LOOP
   IF r.tipo='extras' AND r.valor=0 AND NOT EXISTS(SELECT 1 FROM public.faturas WHERE empresa_id=e.id AND mes=_mes AND NOT manual AND tipo_cobranca='extras') THEN CONTINUE; END IF;
   INSERT INTO public.faturas(empresa_id,mes,tipo_cobranca,pontos,custo_pontos_total,valor_pontos_mes,valor_mensalidade,valor_extras,valor_total,vencimento,vencimento_mensalidade,vencimento_extras,status)
   VALUES(e.id,_mes,r.tipo,CASE WHEN r.tipo='pontos' THEN pts ELSE 0 END,CASE WHEN r.tipo='pontos' THEN custo ELSE 0 END,CASE WHEN r.tipo='pontos' THEN r.valor ELSE 0 END,CASE WHEN r.tipo='mensalidade' THEN r.valor ELSE 0 END,CASE WHEN r.tipo='extras' THEN r.valor ELSE 0 END,r.valor,r.venc,r.venc,r.venc,CASE WHEN r.valor=0 THEN 'paga' WHEN r.venc<CURRENT_DATE THEN 'vencida' ELSE 'aberta' END)
   ON CONFLICT(empresa_id,mes,tipo_cobranca) WHERE NOT manual DO UPDATE SET pontos=EXCLUDED.pontos,custo_pontos_total=EXCLUDED.custo_pontos_total,valor_pontos_mes=EXCLUDED.valor_pontos_mes,valor_mensalidade=EXCLUDED.valor_mensalidade,valor_extras=EXCLUDED.valor_extras,valor_total=EXCLUDED.valor_total,vencimento=EXCLUDED.vencimento,vencimento_mensalidade=EXCLUDED.vencimento_mensalidade,vencimento_extras=EXCLUDED.vencimento_extras,status=EXCLUDED.status
   WHERE NOT faturas.valor_editado AND faturas.valor_pago=0 AND NOT EXISTS(SELECT 1 FROM public.boletos WHERE fatura_id=faturas.id);
   SELECT * INTO atual FROM public.faturas WHERE empresa_id=e.id AND mes=_mes AND NOT manual AND tipo_cobranca=r.tipo;
   fid:=atual.id;
   IF NOT atual.valor_editado AND atual.valor_pago=0 AND NOT EXISTS(SELECT 1 FROM public.boletos WHERE fatura_id=fid) THEN
    DELETE FROM public.fatura_itens WHERE fatura_id=fid;
    IF r.tipo='extras' THEN
     INSERT INTO public.fatura_itens(fatura_id,tipo,descricao,valor,cobranca_extra_id) SELECT fid,'extra',c.descricao,COALESCE(ce.valor_mensal,c.valor_mensal),c.id FROM public.cobrancas_extras c JOIN public.cobrancas_extras_empresas ce ON ce.cobranca_id=c.id WHERE ce.empresa_id=e.id AND c.ativa AND _mes>=c.mes_inicial AND ini<(to_date(c.mes_inicial||'-01','YYYY-MM-DD')+(c.meses||' month')::interval);
    ELSE
     INSERT INTO public.fatura_itens(fatura_id,tipo,descricao,valor) VALUES(fid,r.tipo,CASE WHEN r.tipo='mensalidade' THEN 'Mensalidade do programa' ELSE round(vendas/1000,2)||' pontos x R$ '||cfg.valor_ponto||' ('||cfg.percentual_mensal||'% no mês)' END,r.valor);
    END IF;
   END IF;
   quantidade:=quantidade+1;
  END LOOP;
  INSERT INTO public.saldo_campanha(empresa_id,ano,valor_acumulado,vencimento) VALUES(e.id,EXTRACT(YEAR FROM ini)::int,(SELECT COALESCE(SUM(custo_pontos_total-valor_pontos_mes),0) FROM public.faturas WHERE empresa_id=e.id AND LEFT(mes,4)=LEFT(_mes,4)),cfg.vencimento_saldo)
  ON CONFLICT(empresa_id,ano) DO UPDATE SET valor_acumulado=EXCLUDED.valor_acumulado,vencimento=EXCLUDED.vencimento;
 END LOOP;
 INSERT INTO public.caixas_mensais(mes) VALUES(_mes) ON CONFLICT(mes) DO NOTHING;
 RETURN jsonb_build_object('mes',_mes,'faturas',quantidade);
END $fn$;
