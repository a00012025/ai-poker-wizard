CREATE FUNCTION public.acquire_telegram_lease(
    p_update bigint, p_lease uuid, p_user bigint, p_name text, p_username text, p_touch boolean
) RETURNS boolean LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
    IF p_lease IS NULL THEN RAISE EXCEPTION 'Missing lease'; END IF;
    DELETE FROM public.telegram_updates WHERE chat_id=p_user AND lease IS NOT NULL
        AND touched_at < now() - interval '2 minutes';
    INSERT INTO public.telegram_updates(update_id,chat_id,lease)
        VALUES (p_update,p_user,p_lease) ON CONFLICT DO NOTHING;
    IF NOT FOUND THEN
        IF EXISTS (SELECT FROM public.telegram_updates WHERE update_id=p_update AND lease IS NULL) THEN
            RETURN false;
        END IF;
        RAISE EXCEPTION 'Busy chat';
    END IF;

    IF p_touch THEN
        INSERT INTO public.users(user_id,username,name,is_active)
            VALUES (p_user,p_username,p_name,true)
            ON CONFLICT (user_id) DO UPDATE
            SET username=coalesce(p_username,users.username),name=coalesce(p_name,users.name);
    END IF;
    RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.acquire_telegram_lease(bigint,uuid,bigint,text,text,boolean)
    FROM PUBLIC, anon, authenticated, service_role;

-- Share the Python consumer's per-chat mutex. No command here reads or mutates
-- telegram_sessions. Never pass a plaintext pairing code to Postgres.
CREATE FUNCTION public.claim_telegram_command(
    p_update bigint, p_lease uuid, p_command text, p_user bigint,
    p_name text, p_username text, p_hash text, p_prefix text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    devices jsonb;
    matched uuid[];
    revoked text;
BEGIN
    IF p_lease IS NULL OR p_command NOT IN ('/pair','/start','/devices','/help','/revoke') THEN
        RAISE EXCEPTION 'Invalid command';
    END IF;
    IF NOT public.acquire_telegram_lease(p_update,p_lease,p_user,p_name,p_username,
                                         p_command IN ('/start','/pair')) THEN
        RETURN jsonb_build_object('claimed',false);
    END IF;
    IF p_command='/pair' THEN
        DELETE FROM public.gtow_device_pairings WHERE user_id=p_user AND consumed_at IS NULL;
        INSERT INTO public.gtow_device_pairings(user_id,code_hash,expires_at)
            VALUES (p_user,p_hash,now()+interval '5 minutes');
    ELSIF p_command='/revoke' AND p_prefix ~ '^[0-9a-f]{8,32}$' THEN
        SELECT array_agg(id) INTO matched FROM (
            SELECT id FROM public.gtow_sync_devices
            WHERE user_id=p_user AND revoked_at IS NULL AND id::text LIKE p_prefix || '%'
            FOR UPDATE
        ) AS candidates;
        IF cardinality(matched)=1 THEN
            UPDATE public.gtow_sync_devices SET revoked_at=now()
            WHERE id=matched[1] RETURNING name INTO revoked;
        END IF;
    ELSIF p_command='/devices' THEN
        SELECT jsonb_agg(jsonb_build_object('id',left(id::text,8),'name',name,
                                           'last_sync_at',last_sync_at) ORDER BY created_at DESC)
        INTO devices FROM public.gtow_sync_devices
        WHERE user_id=p_user AND revoked_at IS NULL;
    END IF;
    RETURN jsonb_build_object('claimed',true,'revoked',revoked,'devices',coalesce(devices,'[]'::jsonb));
END;
$$;

CREATE FUNCTION public.finish_telegram_command(p_update bigint, p_lease uuid, p_sent boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    IF NOT p_sent THEN
        DELETE FROM public.telegram_updates WHERE update_id=p_update AND lease=p_lease;
        RETURN FOUND;
    END IF;
    UPDATE public.telegram_updates SET lease=NULL,touched_at=now()
        WHERE update_id=p_update AND lease=p_lease;
    IF NOT FOUND THEN RETURN false; END IF;
    DELETE FROM public.telegram_updates WHERE lease IS NULL AND touched_at < now()-interval '7 days';
    RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_telegram_command(bigint,uuid,text,bigint,text,text,text,text),
    public.finish_telegram_command(bigint,uuid,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_telegram_command(bigint,uuid,text,bigint,text,text,text,text),
    public.finish_telegram_command(bigint,uuid,boolean) TO service_role, postgres;
