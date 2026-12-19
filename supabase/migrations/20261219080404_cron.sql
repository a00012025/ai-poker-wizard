-- The slot and the request commit together. Legacy Python deliveries contend
-- on the same unique slot and the same one-open-request index.
CREATE FUNCTION public.enqueue_daily_ledger_ingest(p_owner bigint, p_slot timestamptz)
RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
    UPDATE public.scheduled_jobs SET status='failed', finished_at=now(), failure='expired'
    WHERE (status='running' AND started_at < now() - interval '2 hours')
       OR (status='pending' AND scheduled_at < now() - interval '2 hours');

    INSERT INTO public.scheduled_jobs AS jobs (job, scheduled_at, status, started_at, finished_at)
    VALUES ('daily_ledger_ingest', p_slot, 'done', now(), now())
    ON CONFLICT (job, scheduled_at) DO UPDATE
    SET status='done', started_at=now(), finished_at=now(), failure=NULL
    WHERE jobs.status='pending';
    IF NOT FOUND THEN
        RETURN false;
    END IF;

    INSERT INTO public.gtow_ingest_requests (user_id, mode)
    VALUES (p_owner, 'incremental')
    ON CONFLICT DO NOTHING;
    RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.enqueue_daily_ledger_ingest(bigint,timestamptz)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_daily_ledger_ingest(bigint,timestamptz)
    TO service_role;
