ALTER TABLE public.faturas ADD COLUMN IF NOT EXISTS tipo_cobranca text NOT NULL DEFAULT 'conjunta';
ALTER TABLE public.faturas ADD COLUMN IF NOT EXISTS valor_editado boolean NOT NULL DEFAULT false;
ALTER TABLE public.faturas ADD CONSTRAINT faturas_tipo_cobranca_check CHECK (tipo_cobranca IN ('conjunta','mensalidade','pontos','extras'));
DROP INDEX IF EXISTS public.faturas_empresa_mes_auto_key;
CREATE UNIQUE INDEX faturas_empresa_mes_tipo_auto_key ON public.faturas(empresa_id,mes,tipo_cobranca) WHERE NOT manual;
UPDATE public.faturas SET tipo_cobranca=tipo_manual WHERE manual AND tipo_manual IN ('mensalidade','pontos','extras');
DO $split$
DECLARE f public.faturas%ROWTYPE; pid uuid; eid uuid;
BEGIN
 FOR f IN SELECT * FROM public.faturas x WHERE NOT x.manual AND x.tipo_cobranca='conjunta' AND x.valor_pago=0
 AND NOT EXISTS(SELECT 1 FROM public.caixas_mensais c WHERE c.mes=x.mes AND c.status='fechado')
 AND NOT EXISTS(SELECT 1 FROM public.boletos b WHERE b.fatura_id=x.id AND (b.status='pago' OR b.valor_pago>0))
 AND NOT EXISTS(SELECT 1 FROM public.movimentacoes_financeiras m WHERE m.fatura_id=x.id)
 FOR UPDATE LOOP
  INSERT INTO public.faturas(empresa_id,mes,pontos,custo_pontos_total,valor_pontos_mes,valor_mensalidade,valor_extras,valor_total,vencimento,vencimento_mensalidade,vencimento_extras,status,observacao,tipo_cobranca,valor_editado)
  VALUES(f.empresa_id,f.mes,f.pontos,f.custo_pontos_total,f.valor_pontos_mes,0,0,f.valor_pontos_mes,f.vencimento,f.vencimento_mensalidade,f.vencimento_extras,CASE WHEN f.valor_pontos_mes=0 THEN 'paga' WHEN f.vencimento<CURRENT_DATE THEN 'vencida' ELSE 'aberta' END,f.observacao,'pontos',true) RETURNING id INTO pid;
  UPDATE public.fatura_itens SET fatura_id=pid WHERE fatura_id=f.id AND tipo='pontos';
  UPDATE public.boletos SET fatura_id=pid WHERE fatura_id=f.id AND tipo='pontos';
  IF f.valor_extras>0 THEN
   INSERT INTO public.faturas(empresa_id,mes,pontos,custo_pontos_total,valor_pontos_mes,valor_mensalidade,valor_extras,valor_total,vencimento,vencimento_mensalidade,vencimento_extras,status,observacao,tipo_cobranca,valor_editado)
   VALUES(f.empresa_id,f.mes,0,0,0,0,f.valor_extras,f.valor_extras,COALESCE(f.vencimento_extras,f.vencimento),f.vencimento_mensalidade,f.vencimento_extras,CASE WHEN COALESCE(f.vencimento_extras,f.vencimento)<CURRENT_DATE THEN 'vencida' ELSE 'aberta' END,f.observacao,'extras',true) RETURNING id INTO eid;
   UPDATE public.fatura_itens SET fatura_id=eid WHERE fatura_id=f.id AND tipo IN ('extra','extras');
   UPDATE public.boletos SET fatura_id=eid WHERE fatura_id=f.id AND tipo='extras';
  END IF;
  UPDATE public.faturas SET tipo_cobranca='mensalidade',valor_editado=true,pontos=0,custo_pontos_total=0,valor_pontos_mes=0,valor_extras=0,valor_total=f.valor_mensalidade,vencimento=COALESCE(f.vencimento_mensalidade,f.vencimento),status=CASE WHEN f.valor_mensalidade=0 THEN 'paga' WHEN COALESCE(f.vencimento_mensalidade,f.vencimento)<CURRENT_DATE THEN 'vencida' ELSE 'aberta' END WHERE id=f.id;
 END LOOP;
END $split$;
CREATE OR REPLACE FUNCTION public.gerar_faturas_mes(_mes text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE cfg public.configuracoes_financeiras%ROWTYPE; ini date; fim date; base date; ultimo date; e record; r record; ce record; vendas numeric; pts numeric; custo numeric; mensal numeric; extras numeric; fid uuid; atual public.faturas%ROWTYPE; quantidade integer:=0;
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
CREATE OR REPLACE FUNCTION public.editar_valor_fatura(_fatura_id uuid,_tipo text,_valor numeric) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
DECLARE f public.faturas%ROWTYPE; total numeric;
BEGIN
 IF NOT public.is_financeiro(auth.uid()) THEN RAISE EXCEPTION 'Sem permissão'; END IF;
 IF _tipo NOT IN ('mensalidade','pontos','extras') OR _tipo IS NULL THEN RAISE EXCEPTION 'Tipo inválido'; END IF;
 IF _valor IS NULL OR _valor::text IN ('NaN','Infinity','-Infinity') OR _valor<0 THEN RAISE EXCEPTION 'Valor inválido'; END IF;
 SELECT * INTO f FROM public.faturas WHERE id=_fatura_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Fatura não encontrada'; END IF;
 IF f.tipo_cobranca<>'conjunta' AND f.tipo_cobranca<>_tipo THEN RAISE EXCEPTION 'Edite a fatura correspondente a esta cobrança'; END IF;
 IF EXISTS(SELECT 1 FROM public.caixas_mensais WHERE mes=f.mes AND status='fechado') THEN RAISE EXCEPTION 'O caixa desta fatura está fechado'; END IF;
 IF EXISTS(SELECT 1 FROM public.boletos WHERE fatura_id=f.id AND tipo=_tipo AND status='pago') THEN RAISE EXCEPTION 'O boleto deste item já foi pago e não pode ser alterado'; END IF;
 IF _tipo='mensalidade' THEN f.valor_mensalidade:=round(_valor,2); ELSIF _tipo='pontos' THEN f.valor_pontos_mes:=round(_valor,2); ELSE f.valor_extras:=round(_valor,2); END IF;
 total:=f.valor_mensalidade+f.valor_pontos_mes+f.valor_extras;
 UPDATE public.faturas SET valor_mensalidade=f.valor_mensalidade,valor_pontos_mes=f.valor_pontos_mes,valor_extras=f.valor_extras,valor_total=total,valor_editado=true,status=CASE WHEN valor_pago>=total THEN 'paga' WHEN valor_pago>0 THEN 'parcial' WHEN vencimento<CURRENT_DATE THEN 'vencida' ELSE 'aberta' END WHERE id=f.id;
 IF _tipo='extras' THEN
  DELETE FROM public.fatura_itens WHERE fatura_id=f.id AND tipo IN ('extra','extras');
  INSERT INTO public.fatura_itens(fatura_id,tipo,descricao,valor) VALUES(f.id,'extra','Extras (valor ajustado)',round(_valor,2));
 ELSE
  UPDATE public.fatura_itens SET valor=round(_valor,2) WHERE fatura_id=f.id AND tipo=_tipo;
  IF NOT FOUND THEN INSERT INTO public.fatura_itens(fatura_id,tipo,descricao,valor) VALUES(f.id,_tipo,CASE WHEN _tipo='mensalidade' THEN 'Mensalidade do programa' ELSE 'Pontos (valor ajustado)' END,round(_valor,2)); END IF;
 END IF;
END $fn$;
CREATE OR REPLACE FUNCTION public.get_relatorio_financeiro_empresa(_empresa_id uuid,_mes text) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $fn$
BEGIN
 IF NOT(public.is_empresa_owner(_empresa_id,auth.uid()) OR public.is_financeiro(auth.uid())) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.caixas_mensais WHERE mes=_mes AND status='fechado') THEN RETURN jsonb_build_object('disponivel',false,'mes',_mes); END IF;
 RETURN jsonb_build_object('disponivel',true,'mes',_mes,'empresa',(SELECT jsonb_build_object('valor_total',COALESCE(SUM(valor_total),0),'valor_pago',COALESCE(SUM(valor_pago),0)) FROM public.faturas WHERE empresa_id=_empresa_id AND mes=_mes),'itens',(SELECT COALESCE(jsonb_agg(jsonb_build_object('tipo',i.tipo,'descricao',i.descricao,'valor',i.valor)),'[]'::jsonb) FROM public.fatura_itens i JOIN public.faturas f ON f.id=i.fatura_id WHERE f.empresa_id=_empresa_id AND f.mes=_mes),'programa',(SELECT jsonb_build_object('total_esperado',COALESCE(SUM(valor_total),0),'total_pontos',COALESCE(SUM(pontos),0),'empresas',COUNT(DISTINCT empresa_id),'inadimplencia',COALESCE(SUM(GREATEST(valor_total-valor_pago,0)) FILTER(WHERE status<>'paga'),0)) FROM public.faturas WHERE mes=_mes),'saldo_campanha',(SELECT COALESCE(valor_acumulado-valor_pago,0) FROM public.saldo_campanha WHERE empresa_id=_empresa_id AND ano=LEFT(_mes,4)::int));
END $fn$;