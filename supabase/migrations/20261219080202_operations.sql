CREATE FUNCTION public.companion_is_read(p_path text) RETURNS boolean
    LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT p_path IN ('study/analyze','study/followup','drills/preview')
$$;

REVOKE ALL ON FUNCTION public.companion_is_read(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.companion_is_read(text) TO service_role;

-- Admission and quota checks share one transaction across all Worker replicas.
CREATE FUNCTION public.submit_companion_operation(
    p_owner bigint, p_device uuid, p_ticket text, p_path text, p_payload jsonb
) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    DELETE FROM public.companion_operations WHERE expires_at <= now();
    PERFORM 1 FROM public.users WHERE user_id = p_owner FOR UPDATE;
    PERFORM 1 FROM public.gtow_sync_devices
        WHERE user_id = p_owner AND id = p_device AND revoked_at IS NULL FOR SHARE;
    IF NOT FOUND THEN
        RETURN 'revoked';
    END IF;

    IF (SELECT count(*) >= 3 OR
               (NOT public.companion_is_read(p_path) AND count(*) FILTER (WHERE NOT public.companion_is_read(path)) > 0)
        FROM public.companion_operations WHERE user_id = p_owner AND status IS NULL) THEN
        RETURN 'busy';
    END IF;

    INSERT INTO public.companion_operations(ticket,user_id,device_id,path,payload)
        VALUES (p_ticket,p_owner,p_device,p_path,p_payload);
    RETURN 'accepted';
END;
$$;

REVOKE ALL ON FUNCTION public.submit_companion_operation(bigint,uuid,text,text,jsonb)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_companion_operation(bigint,uuid,text,text,jsonb)
    TO service_role;
