-- Preserve the zlib payload used by src.telegram_webhook without parsing or
-- persisting intermediate messages, provider tokens, or model responses here.
CREATE FUNCTION public.claim_telegram_chat(
    p_update bigint, p_lease uuid, p_user bigint, p_name text, p_username text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    packed text;
BEGIN
    IF NOT public.acquire_telegram_lease(p_update,p_lease,p_user,p_name,p_username,true) THEN
        RETURN jsonb_build_object('claimed',false);
    END IF;
    SELECT replace(encode(state,'base64'),chr(10),'') INTO packed
    FROM public.telegram_sessions WHERE chat_id=p_user AND user_id=p_user;
    RETURN jsonb_build_object('claimed',true,'state',packed);
END;
$$;

CREATE FUNCTION public.renew_telegram_chat(p_update bigint,p_lease uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    UPDATE public.telegram_updates SET touched_at=now()
    WHERE update_id=p_update AND lease=p_lease;
    RETURN FOUND;
END;
$$;

CREATE FUNCTION public.finish_telegram_chat(p_update bigint,p_lease uuid,p_state text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    uid bigint;
BEGIN
    SELECT chat_id INTO uid FROM public.telegram_updates
    WHERE update_id=p_update AND lease=p_lease FOR UPDATE;
    IF NOT FOUND OR NOT public.finish_telegram_command(p_update,p_lease,true) THEN
        RETURN false;
    END IF;
    IF p_state IS NULL THEN
        DELETE FROM public.telegram_sessions WHERE chat_id=uid AND user_id=uid;
    ELSE
        INSERT INTO public.telegram_sessions(chat_id,user_id,state)
        VALUES (uid,uid,decode(p_state,'base64'))
        ON CONFLICT (chat_id,user_id) DO UPDATE SET state=excluded.state,updated_at=now();
    END IF;
    RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_telegram_chat(bigint,uuid,bigint,text,text),
    public.renew_telegram_chat(bigint,uuid),
    public.finish_telegram_chat(bigint,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_telegram_chat(bigint,uuid,bigint,text,text),
    public.renew_telegram_chat(bigint,uuid),
    public.finish_telegram_chat(bigint,uuid,text) TO service_role, postgres;
