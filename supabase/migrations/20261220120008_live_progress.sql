-- The existing per-chat RLS policy also covers pending live batches.
ALTER TABLE public.telegram_updates
    ADD COLUMN live_job jsonb,
    ADD COLUMN live_until timestamptz;
