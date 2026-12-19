-- A webhook accepting /ingest and the worker claiming it can run on different instances.
ALTER TABLE public.gtow_ingest_requests
    ADD COLUMN status_chat_id bigint,
    ADD COLUMN status_message_id bigint;
