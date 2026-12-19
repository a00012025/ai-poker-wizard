-- One live delivery per chat, across container instances. No raw update payloads.
CREATE TABLE public.telegram_updates (
    update_id bigint PRIMARY KEY,
    chat_id bigint NOT NULL,
    lease uuid,
    touched_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.telegram_updates ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX telegram_active_chat ON public.telegram_updates(chat_id)
    WHERE lease IS NOT NULL;
CREATE INDEX telegram_completed ON public.telegram_updates(touched_at)
    WHERE lease IS NULL;

CREATE TABLE public.telegram_sessions (
    chat_id bigint NOT NULL,
    user_id bigint NOT NULL,
    state bytea NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chat_id, user_id)
);
ALTER TABLE public.telegram_sessions ENABLE ROW LEVEL SECURITY;
