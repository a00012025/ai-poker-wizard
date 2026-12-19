-- Match the origin's five-minute lease so mixed Worker and origin deliveries
-- cannot both execute a mutation. Only read-only operations may run twice.
CREATE FUNCTION public.claim_companion_operation(p_ticket text, p_paths text[], p_checks text[] DEFAULT '{}')
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
    op record;
    attempt integer;
BEGIN
    SELECT o.user_id, o.path, o.payload, o.attempts,
           o.lease_until > now() AS busy, d.revoked_at IS NULL AS authorized
      INTO op FROM public.companion_operations o
      JOIN public.gtow_sync_devices d ON o.device_id = d.id AND o.user_id = d.user_id
      WHERE o.ticket = p_ticket AND o.status IS NULL AND o.expires_at > now()
      FOR UPDATE OF o;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('state','done');
    END IF;
    -- Multi-depth preflop drills may exceed the Free plan subrequest limit.
    IF op.path <> ALL(p_paths) OR
       (op.path = 'drills/create' AND op.payload->>'id' LIKE '%:preflop:%') THEN
        RETURN jsonb_build_object('state','unsupported');
    END IF;
    IF op.busy THEN
        RETURN jsonb_build_object('state','busy');
    END IF;

    attempt := op.attempts + 1;
    IF op.authorized AND attempt = 1 AND op.path = ANY(p_checks) THEN
        RETURN jsonb_build_object('state','preflight','owner',op.user_id,'path',op.path);
    END IF;
    UPDATE public.companion_operations SET attempts = attempt, lease_until = now()+interval '5 minutes'
      WHERE ticket = p_ticket;
    IF NOT op.authorized THEN
        RETURN jsonb_build_object('state','revoked','attempt',attempt);
    END IF;
    IF attempt > 2 OR (attempt > 1 AND NOT public.companion_is_read(op.path)) THEN
        RETURN jsonb_build_object('state','exhausted','attempt',attempt);
    END IF;
    RETURN jsonb_build_object('state','claimed','attempt',attempt,'owner',op.user_id,
                              'path',op.path,'payload',op.payload);
END;
$$;

CREATE FUNCTION public.finish_companion_operation(
    p_ticket text, p_attempt integer, p_status integer, p_result jsonb
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    UPDATE public.companion_operations SET status = p_status, result = p_result, payload = NULL,
        lease_until = NULL, expires_at = now()+interval '5 minutes'
      WHERE ticket = p_ticket AND attempts = p_attempt AND status IS NULL;
    RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_companion_operation(text,text[],text[]),
    public.finish_companion_operation(text,integer,integer,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_companion_operation(text,text[],text[]),
    public.finish_companion_operation(text,integer,integer,jsonb) TO service_role;
