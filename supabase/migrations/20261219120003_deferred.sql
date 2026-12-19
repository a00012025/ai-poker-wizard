-- One outstanding wake-up per assigned account and job. Ingest progress remains
-- in gtow_ingest_requests. The revision changes on each admission so a delayed
-- queue acknowledgment cannot remove a replacement.
CREATE TABLE public.deferred_owner_work (
    id uuid NOT NULL UNIQUE,
    user_id bigint NOT NULL CHECK (user_id > 0),
    job text NOT NULL CHECK (job IN ('ingest','weekly_scorecard','daily_training_sync')),
    scheduled_at bigint,
    request_id uuid,
    PRIMARY KEY(user_id,job),
    CHECK ((job='ingest' AND scheduled_at IS NULL) OR
           (job<>'ingest' AND scheduled_at IS NOT NULL AND request_id IS NULL))
);
ALTER TABLE public.deferred_owner_work ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.deferred_owner_work FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deferred_owner_work TO service_role;

-- A sync by any device may trigger this lookup. Only return jobs for configured
-- owners whose own browser session is current. Never return the credentials.
CREATE FUNCTION public.ready_owner_work(p_owner bigint,p_admin bigint)
RETURNS SETOF public.deferred_owner_work
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT w.id, w.user_id, w.job, w.scheduled_at, r.id AS request_id
    FROM public.deferred_owner_work w
    JOIN public.users u ON u.user_id=w.user_id
    LEFT JOIN public.gtow_ingest_requests r
      ON w.job='ingest' AND r.user_id=w.user_id AND r.status IN ('pending','running')
      AND (w.request_id IS NULL OR r.id=w.request_id)
    WHERE w.user_id=CASE WHEN w.job='daily_training_sync' THEN p_admin ELSE p_owner END
      AND u.gto_access_token_source='extension'
      AND u.gto_access_token_exp > now()
      AND u.gto_access_token <> '' AND u.gto_refresh_token <> ''
      AND (w.job<>'ingest' OR r.id IS NOT NULL)
    ORDER BY w.scheduled_at NULLS LAST;
$$;
REVOKE ALL ON FUNCTION public.ready_owner_work(bigint,bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ready_owner_work(bigint,bigint) TO service_role;
