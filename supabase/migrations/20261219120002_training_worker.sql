-- Only server checkpoints may authorize another read-only range chunk.
-- Claim consumes the cursor, so a crash after drill creation cannot repeat it.
ALTER TABLE public.companion_operations ADD COLUMN drill_cursor jsonb;

CREATE FUNCTION public.checkpoint_training_range(p_ticket text, p_attempt integer, p_cursor jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    UPDATE public.companion_operations
       SET drill_cursor=p_cursor, lease_until=NULL
     WHERE ticket=p_ticket AND attempts=p_attempt AND status IS NULL
       AND path='drills/create' AND payload->>'id' LIKE '%:preflop:%'
       AND lease_until IS NOT NULL AND jsonb_typeof(p_cursor)='object';
    RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.checkpoint_training_range(text,integer,jsonb)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkpoint_training_range(text,integer,jsonb)
    TO service_role;

CREATE OR REPLACE FUNCTION public.claim_companion_operation(p_ticket text, p_paths text[], p_checks text[] DEFAULT '{}')
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
    op record;
    attempt integer;
BEGIN
    SELECT o.user_id, o.path, o.payload, o.attempts, o.drill_cursor,
           o.lease_until > now() AS busy, d.revoked_at IS NULL AS authorized
      INTO op FROM public.companion_operations o
      JOIN public.gtow_sync_devices d ON o.device_id = d.id AND o.user_id = d.user_id
      WHERE o.ticket = p_ticket AND o.status IS NULL AND o.expires_at > now()
      FOR UPDATE OF o;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('state','done');
    END IF;
    IF op.path <> ALL(p_paths) THEN
        RETURN jsonb_build_object('state','unsupported');
    END IF;
    IF op.busy THEN
        RETURN jsonb_build_object('state','busy');
    END IF;

    attempt := op.attempts + 1;
    IF op.authorized AND attempt = 1 AND op.path = ANY(p_checks) THEN
        RETURN jsonb_build_object('state','preflight','owner',op.user_id,'path',op.path);
    END IF;
    UPDATE public.companion_operations SET attempts = attempt, drill_cursor = NULL, lease_until = now()+interval '5 minutes'
      WHERE ticket = p_ticket;
    IF NOT op.authorized THEN
        RETURN jsonb_build_object('state','revoked','attempt',attempt);
    END IF;
    IF op.path = 'drills/create' THEN
        op.payload := op.payload - '_range';
        IF op.drill_cursor IS NOT NULL THEN
            op.payload := op.payload || jsonb_build_object('_range', op.drill_cursor);
        END IF;
    END IF;
    IF attempt > 256 OR (op.drill_cursor IS NULL AND (attempt > 2 OR
       (attempt > 1 AND NOT public.companion_is_read(op.path)))) THEN
        RETURN jsonb_build_object('state','exhausted','attempt',attempt);
    END IF;
    RETURN jsonb_build_object('state','claimed','attempt',attempt,'owner',op.user_id,
                              'path',op.path,'payload',op.payload);
END;
$$;
