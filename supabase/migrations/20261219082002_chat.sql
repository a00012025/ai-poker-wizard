-- Generate H{serial} in one RPC so clients never observe a blank hand_id.
CREATE FUNCTION public.save_chat_hand(
    p_chat bigint, p_hand jsonb, p_source text, p_input text
) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
    row_id bigint;
BEGIN
    INSERT INTO public.hand_histories(chat_id, hand_id, hand_data, source_type, user_input)
        VALUES (p_chat, '', p_hand, p_source, p_input) RETURNING id INTO row_id;
    UPDATE public.hand_histories SET hand_id = 'H' || row_id WHERE id = row_id;
    RETURN 'H' || row_id;
END;
$$;

REVOKE ALL ON FUNCTION public.save_chat_hand(bigint,jsonb,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_chat_hand(bigint,jsonb,text,text) TO service_role;
