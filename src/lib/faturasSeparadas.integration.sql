-- Run through the privileged database test tool; all writes roll back.
DO $test$
DECLARE actor uuid; loja uuid; pid uuid; mid uuid; n integer; antes jsonb; depois jsonb;
BEGIN
 SELECT user_id INTO actor FROM public.user_roles WHERE role='financeiro' ORDER BY id LIMIT 1;
 IF actor IS NULL THEN RAISE EXCEPTION 'Finance role required for test'; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',actor::text,true);
  UPDATE public.configuracoes_financeiras SET salario_minimo=1621,valor_ponto=10,percentual_mensal=50;
  INSERT INTO public.empresas(user_id,nome,demo) VALUES(actor,'Teste de faturas separadas',false) RETURNING id INTO loja;
  INSERT INTO public.vendas(empresa_id,arquiteto_id,valor_venda,pontos_calculados,data_venda) VALUES(loja,actor,152320,152,'2099-01-10');
  PERFORM public.gerar_faturas_mes('2099-01');
  SELECT id INTO pid FROM public.faturas WHERE empresa_id=loja AND mes='2099-01' AND tipo_cobranca='pontos';
  SELECT id INTO mid FROM public.faturas WHERE empresa_id=loja AND mes='2099-01' AND tipo_cobranca='mensalidade';
  IF pid IS NULL OR mid IS NULL OR pid=mid THEN RAISE EXCEPTION 'Invoices must be separate'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=pid AND valor_pontos_mes=761.60 AND valor_total=761.60 AND valor_mensalidade=0) THEN RAISE EXCEPTION 'Points must bill full sale value'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=mid AND valor_mensalidade=1621 AND valor_total=1621 AND pontos=0 AND custo_pontos_total=0) THEN RAISE EXCEPTION 'Monthly fee must not duplicate campaign points'; END IF;
  PERFORM public.editar_valor_fatura(pid,'pontos',700);
  PERFORM public.gerar_faturas_mes('2099-01');
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=pid AND valor_total=700 AND valor_editado) OR NOT EXISTS(SELECT 1 FROM public.fatura_itens WHERE fatura_id=pid AND valor=700) THEN RAISE EXCEPTION 'Edited amount/item must survive regeneration'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=mid AND valor_total=1621) THEN RAISE EXCEPTION 'Editing points changed monthly fee'; END IF;
  SELECT count(*) INTO n FROM public.faturas WHERE empresa_id=loja AND mes='2099-01';
  IF n<>2 THEN RAISE EXCEPTION 'Regeneration duplicated invoices'; END IF;
  PERFORM public.registrar_pagamento_fatura(mid,1702,'2099-02-15');
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=mid AND valor_pago=1702 AND pago_em='2099-02-15' AND status='paga') THEN RAISE EXCEPTION 'Payment date/interest not preserved'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=pid AND valor_pago=0) THEN RAISE EXCEPTION 'Monthly payment affected points invoice'; END IF;
  INSERT INTO public.faturas(empresa_id,mes,valor_mensalidade,valor_pontos_mes,valor_total,valor_pago,vencimento,tipo_cobranca,status) VALUES(loja,'2099-03',1621,500,2121,100,'2099-04-20','conjunta','parcial');
  SELECT jsonb_agg(to_jsonb(f) ORDER BY id) INTO antes FROM public.faturas f WHERE empresa_id=loja AND mes='2099-03';
  PERFORM public.gerar_faturas_mes('2099-03');
  SELECT jsonb_agg(to_jsonb(f) ORDER BY id) INTO depois FROM public.faturas f WHERE empresa_id=loja AND mes='2099-03';
  IF antes IS DISTINCT FROM depois THEN RAISE EXCEPTION 'Paid historical invoice changed'; END IF;
  PERFORM public.editar_valor_fatura(pid,'pontos',0);
  PERFORM public.gerar_faturas_mes('2099-01');
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=pid AND valor_total=0) THEN RAISE EXCEPTION 'Removed points returned after regeneration'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='rollback successful test';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 RAISE NOTICE 'PASS: separate generation, full-value points, editing, regeneration, payment/date/interest, paid history and removed charges; rolled back';
END $test$;
