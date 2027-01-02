-- Both Telegram routes can resume after a message or hand was saved.
ALTER TABLE public.message_logs ADD COLUMN telegram_update_id bigint;

CREATE UNIQUE INDEX message_logs_telegram_update
    ON public.message_logs (chat_id, telegram_update_id)
    WHERE telegram_update_id IS NOT NULL;

-- Single reviews use position zero. A history can repeat the same hand ID.
ALTER TABLE public.hand_histories
    ADD COLUMN telegram_update_id bigint,
    ADD COLUMN telegram_hand_index integer NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX hand_histories_telegram_update
    ON public.hand_histories (chat_id, telegram_update_id, telegram_hand_index)
    WHERE telegram_update_id IS NOT NULL;
