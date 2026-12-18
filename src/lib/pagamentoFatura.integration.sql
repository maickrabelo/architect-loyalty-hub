-- Execute through the privileged database test tool. The sentinel rolls back all test rows.
DO $test$
DECLARE actor uuid; loja uuid; fatura uuid; recebido numeric; estado text; dia date;
BEGIN
 SELECT user_id INTO actor FROM public.user_roles WHERE role='financeiro' ORDER BY id LIMIT 1;
 IF actor IS NULL THEN RAISE EXCEPTION 'Finance role required for test'; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',actor::text,true);
  INSERT INTO public.empresas(user_id,nome,demo) VALUES(actor,'Teste transacional de juros',true) RETURNING id INTO loja;
  INSERT INTO public.faturas(empresa_id,mes,valor_total,valor_pago,vencimento,status)
  VALUES(loja,'2026-08',1621,0,'2026-08-15','vencida') RETURNING id INTO fatura;
  PERFORM public.registrar_pagamento_fatura(fatura,1702,'2026-10-30');
  SELECT valor_pago,status,pago_em INTO recebido,estado,dia FROM public.faturas WHERE id=fatura;
  IF recebido<>1702 OR estado<>'paga' OR dia<>DATE '2026-10-30' THEN RAISE EXCEPTION 'Full payment with interest was not preserved'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.movimentacoes_financeiras WHERE fatura_id=fatura AND valor=1702 AND data=DATE '2026-10-30') THEN RAISE EXCEPTION 'Cash receipt with interest/date missing'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='rollback successful test';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 RAISE NOTICE 'PASS: R$1621 invoice paid with R$1702; full receipt and date preserved; test rolled back';
END;
$test$;
