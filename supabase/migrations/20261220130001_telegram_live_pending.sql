-- The inline /live prompt must not overwrite the compressed conversation.
ALTER TABLE public.telegram_sessions
    ADD COLUMN live_pending boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.claim_telegram_chat(
    p_update bigint, p_lease uuid, p_user bigint, p_name text, p_username text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    packed text;
    pending boolean;
BEGIN
    IF NOT public.acquire_telegram_lease(p_update,p_lease,p_user,p_name,p_username,true) THEN
        RETURN jsonb_build_object('claimed',false);
    END IF;
    SELECT nullif(replace(encode(state,'base64'),chr(10),''),''), live_pending
    INTO packed, pending
    FROM public.telegram_sessions WHERE chat_id=p_user AND user_id=p_user;
    RETURN jsonb_build_object('claimed',true,'state',packed,'live_pending',coalesce(pending,false));
END;
$$;
