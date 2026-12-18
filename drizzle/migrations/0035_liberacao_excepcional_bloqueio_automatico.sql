CREATE OR REPLACE FUNCTION public.marcar_faturas_vencidas()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE r RECORD; n integer := 0; dias integer;
BEGIN
  IF NOT public.is_financeiro(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  SELECT COALESCE(dias_atraso_bloqueio, 0) INTO dias FROM public.configuracoes_financeiras ORDER BY created_at LIMIT 1;
  dias := COALESCE(dias, 0);
  UPDATE public.faturas SET status = 'vencida' WHERE status = 'aberta' AND vencimento < CURRENT_DATE;
  FOR r IN
    SELECT DISTINCT f.empresa_id FROM public.faturas f
    WHERE f.status IN ('vencida','parcial') AND f.vencimento < (CURRENT_DATE - dias)
      AND NOT EXISTS (
        SELECT 1 FROM public.bloqueios_empresa l
        WHERE l.empresa_id = f.empresa_id AND l.acao = 'liberacao' AND l.origem = 'excecao_automatica'
          AND NOT EXISTS (
            SELECT 1 FROM public.bloqueios_empresa b
            WHERE b.empresa_id = l.empresa_id AND b.acao = 'bloqueio' AND b.origem = 'manual'
              AND b.created_at >= l.created_at
          )
      )
  LOOP
    UPDATE public.empresas SET bloqueada = true,
      motivo_bloqueio = 'Bloqueio automático por fatura em atraso há mais de ' || dias || ' dia(s)'
      WHERE id = r.empresa_id AND bloqueada = false;
    IF FOUND THEN
      INSERT INTO public.bloqueios_empresa (empresa_id, acao, justificativa, origem)
      VALUES (r.empresa_id, 'bloqueio', 'Bloqueio automático por fatura em atraso', 'automatico');
      n := n + 1;
    END IF;
  END LOOP;
  RETURN jsonb_build_object('bloqueadas', n);
END;
$function$;

-- Integration regression tests: all fixture and routine writes roll back in the subtransaction.
DO $test$
DECLARE loja uuid := 'da625957-964c-4331-9419-f5532e7e7dd8'; operador uuid; antes jsonb; depois jsonb; instante timestamptz := clock_timestamp();
BEGIN
 SELECT user_id INTO operador FROM public.user_roles WHERE role IN ('gestor','financeiro') LIMIT 1;
 IF operador IS NULL OR NOT EXISTS(SELECT 1 FROM public.empresas WHERE id=loja) THEN RAISE EXCEPTION 'Test prerequisites missing'; END IF;
 BEGIN
  PERFORM set_config('request.jwt.claim.sub', operador::text, true);
  SELECT jsonb_agg(to_jsonb(f) ORDER BY f.id) INTO antes FROM public.faturas f WHERE f.empresa_id=loja;
  INSERT INTO public.bloqueios_empresa(empresa_id,acao,justificativa,origem,created_at) VALUES(loja,'liberacao','Teste de exceção com reversão','excecao_automatica',instante);
  UPDATE public.empresas SET bloqueada=false,motivo_bloqueio=NULL WHERE id=loja;
  PERFORM public.marcar_faturas_vencidas();
  IF public.empresa_esta_bloqueada(loja) THEN RAISE EXCEPTION 'Exception must prevent automatic blocking'; END IF;
  PERFORM public.marcar_faturas_vencidas();
  IF public.empresa_esta_bloqueada(loja) THEN RAISE EXCEPTION 'Exception must survive repeated refreshes'; END IF;
  SELECT jsonb_agg(to_jsonb(f) ORDER BY f.id) INTO depois FROM public.faturas f WHERE f.empresa_id=loja;
  IF antes IS DISTINCT FROM depois THEN RAISE EXCEPTION 'Release must not modify Casa Decor invoices'; END IF;
  INSERT INTO public.bloqueios_empresa(empresa_id,acao,justificativa,origem,created_at) VALUES(loja,'bloqueio','Teste de novo bloqueio manual','manual',instante+interval '1 second');
  PERFORM public.marcar_faturas_vencidas();
  IF NOT public.empresa_esta_bloqueada(loja) THEN RAISE EXCEPTION 'Manual block must end the exception'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Rollback passing test fixtures';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN RAISE NOTICE 'PASS: exception, repeated refreshes, unchanged invoices, manual revocation; fixtures rolled back';
 END;
END;
$test$;