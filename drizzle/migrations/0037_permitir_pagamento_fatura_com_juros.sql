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
 IF f.status='paga' THEN RAISE EXCEPTION 'A fatura já está paga'; END IF;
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