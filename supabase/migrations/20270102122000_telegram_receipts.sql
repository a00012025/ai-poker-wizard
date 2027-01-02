-- Survive lease release/reclaim. Store no message contents or solver data.
CREATE TABLE public.telegram_receipts (
    chat_id bigint NOT NULL,
    update_id bigint NOT NULL,
    slot text NOT NULL,
    message_id bigint NOT NULL,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chat_id, update_id, slot)
);
ALTER TABLE public.telegram_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY member ON public.telegram_receipts TO apw_member
    USING (chat_id = (SELECT public.apw_user_id()));
GRANT SELECT, INSERT, DELETE ON public.telegram_receipts TO apw_member;
