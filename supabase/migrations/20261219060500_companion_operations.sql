-- Tickets are internal. Owner checks run at the origin on submit and in the Worker on read.
CREATE TABLE public.companion_operations (
    ticket text PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    device_id uuid NOT NULL REFERENCES public.gtow_sync_devices(id) ON DELETE CASCADE,
    path text NOT NULL,
    payload jsonb,
    attempts smallint NOT NULL DEFAULT 0,
    lease_until timestamptz,
    status smallint,
    result jsonb,
    expires_at timestamptz NOT NULL DEFAULT (now() + interval '15 minutes'),
    CHECK ((status IS NULL) = (result IS NULL))
);
ALTER TABLE public.companion_operations ENABLE ROW LEVEL SECURITY;
CREATE INDEX companion_operations_owner ON public.companion_operations(user_id) WHERE status IS NULL;
CREATE INDEX companion_operations_expiry ON public.companion_operations(expires_at);
