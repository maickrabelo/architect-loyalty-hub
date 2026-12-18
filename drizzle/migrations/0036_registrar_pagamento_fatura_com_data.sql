CREATE OR REPLACE FUNCTION public.registrar_pagamento_fatura(_fatura_id uuid, _valor numeric, _data date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE f public.faturas%ROWTYPE; novo numeric; st text; empresa_nome text;
BEGIN
 IF NOT public.is_financeiro(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF _data IS NULL OR NOT isfinite(_data) OR _data < DATE '0001-01-01' OR _data > DATE '9999-12-31' THEN RAISE EXCEPTION 'Informe uma data de pagamento válida'; END IF;
 IF _valor IS NULL OR _valor::text IN ('NaN','Infinity','-Infinity') OR _valor <= 0 OR _valor <> round(_valor,2) THEN RAISE EXCEPTION 'Informe um valor positivo com até duas casas decimais'; END IF;
 SELECT * INTO f FROM public.faturas WHERE id=_fatura_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Fatura não encontrada'; END IF;
 IF f.status='paga' OR _valor > f.valor_total-f.valor_pago THEN RAISE EXCEPTION 'O valor recebido não pode superar o saldo da fatura'; END IF;
 novo := f.valor_pago + _valor;
 st := CASE WHEN novo >= f.valor_total THEN 'paga' ELSE 'parcial' END;
 UPDATE public.faturas SET valor_pago=novo,status=st,pago_em=_data WHERE id=f.id;
 SELECT nome INTO empresa_nome FROM public.empresas WHERE id=f.empresa_id;
 INSERT INTO public.movimentacoes_financeiras(data,mes,tipo,categoria,descricao,valor,empresa_id,fatura_id)
 VALUES(_data,f.mes,'recebimento','fatura','Recebimento fatura '||f.mes||' - '||empresa_nome,_valor,f.empresa_id,f.id);
 IF st='paga' AND NOT EXISTS(SELECT 1 FROM public.faturas WHERE empresa_id=f.empresa_id AND status IN ('vencida','parcial')) THEN
  PERFORM public.definir_bloqueio_empresa(f.empresa_id,false,'Liberação automática após quitação da fatura de '||f.mes);
 END IF;
END;
$function$;
REVOKE ALL ON FUNCTION public.registrar_pagamento_fatura(uuid,numeric,date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_pagamento_fatura(uuid,numeric,date) TO authenticated;

DO $test$
DECLARE operador uuid; loja uuid; fatura uuid; dt date := DATE '2026-12-17';
BEGIN
 SELECT user_id INTO operador FROM public.user_roles WHERE role IN ('gestor','financeiro') LIMIT 1;
 SELECT id INTO loja FROM public.empresas WHERE NOT demo LIMIT 1;
 IF operador IS NULL OR loja IS NULL THEN RAISE EXCEPTION 'Test prerequisites missing'; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub',operador::text,true);
  INSERT INTO public.faturas(empresa_id,mes,valor_total,vencimento,manual,tipo_manual) VALUES(loja,'2026-12',100,current_date,true,'extras') RETURNING id INTO fatura;
  BEGIN
   PERFORM public.registrar_pagamento_fatura(fatura,10,NULL);
   RAISE EXCEPTION 'Missing date must be rejected';
  EXCEPTION WHEN raise_exception THEN
   IF SQLERRM <> 'Informe uma data de pagamento válida' THEN RAISE; END IF;
  END;
  PERFORM public.registrar_pagamento_fatura(fatura,40,dt);
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=fatura AND valor_pago=40 AND status='parcial' AND pago_em=dt) THEN RAISE EXCEPTION 'Partial payment must save selected date'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.movimentacoes_financeiras WHERE fatura_id=fatura AND valor=40 AND data=dt AND mes='2026-12') THEN RAISE EXCEPTION 'Cash movement must save same selected date'; END IF;
  PERFORM public.registrar_pagamento_fatura(fatura,60,dt+1);
  IF NOT EXISTS(SELECT 1 FROM public.faturas WHERE id=fatura AND valor_pago=100 AND status='paga' AND pago_em=dt+1) THEN RAISE EXCEPTION 'Settlement must save selected date'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE='Rollback passing payment tests';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN RAISE NOTICE 'PASS: mandatory date, partial payment date, cash movement date, settlement date; fixtures rolled back';
 END;
END;
$test$;