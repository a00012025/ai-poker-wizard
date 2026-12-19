-- The next queue message carries only the request ID. Ledger writes and the
-- progress cursor commit in the same transaction so redelivery can resume.
ALTER TABLE public.gtow_ingest_requests ADD COLUMN ingest_cursor jsonb;
