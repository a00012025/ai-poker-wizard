-- Keep earlier claims so that a delivery racing the migration cannot publish twice.
ALTER TABLE public.scheduled_jobs ADD COLUMN user_id bigint REFERENCES public.users(user_id) ON DELETE CASCADE;
UPDATE public.scheduled_jobs SET user_id = (SELECT public.apw_legacy_owner());
ALTER TABLE public.users
    ADD COLUMN schedule_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN schedule_enabled_since timestamptz NOT NULL DEFAULT now();
UPDATE public.users SET schedule_enabled=true,schedule_enabled_since='-infinity'
WHERE user_id=(SELECT public.apw_legacy_owner());
DROP FUNCTION public.apw_legacy_owner();

ALTER TABLE public.gtow_ingest_requests ADD COLUMN is_scheduled boolean NOT NULL DEFAULT false;
CREATE POLICY member ON public.deferred_owner_work TO apw_member
    USING (user_id=(SELECT public.apw_user_id()));
GRANT SELECT, DELETE ON public.deferred_owner_work TO apw_member;

-- Manual extension and Telegram imports share the one-open-request constraint.
-- If a manual import joins an automatic one, keep that request on opt-out.
CREATE FUNCTION public.retain_manual_import()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    UPDATE public.gtow_ingest_requests SET is_scheduled=false
    WHERE user_id=NEW.user_id AND is_scheduled AND status IN ('pending','running');
    RETURN NEW;
END;
$$;
CREATE TRIGGER retain_manual_import BEFORE INSERT ON public.gtow_ingest_requests
    FOR EACH ROW WHEN (NOT NEW.is_scheduled AND NEW.mode='incremental')
    EXECUTE FUNCTION public.retain_manual_import();

CREATE FUNCTION public.change_schedule()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    IF NEW.schedule_enabled THEN
        NEW.schedule_enabled_since := now();
    ELSE
        UPDATE public.gtow_ingest_requests
        SET status='error',finished_at=now(),result='已停用自動匯入'
        WHERE user_id=NEW.user_id AND is_scheduled AND status IN ('pending','running');
        DELETE FROM public.deferred_owner_work w WHERE w.user_id=NEW.user_id
          AND (w.job<>'ingest' OR NOT EXISTS (
              SELECT FROM public.gtow_ingest_requests r WHERE r.user_id=w.user_id
                AND NOT r.is_scheduled AND r.status IN ('pending','running')
                AND (w.request_id IS NULL OR w.request_id=r.id)));
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER change_schedule BEFORE UPDATE OF schedule_enabled ON public.users
    FOR EACH ROW WHEN (NEW.schedule_enabled IS DISTINCT FROM OLD.schedule_enabled)
    EXECUTE FUNCTION public.change_schedule();
ALTER TABLE public.scheduled_jobs
    DROP CONSTRAINT scheduled_jobs_pkey,
    ADD PRIMARY KEY (user_id,job,scheduled_at);
CREATE POLICY member ON public.scheduled_jobs TO apw_member
    USING (user_id = (SELECT public.apw_user_id()));
GRANT SELECT,INSERT,UPDATE ON public.scheduled_jobs TO apw_member;

CREATE OR REPLACE FUNCTION public.enqueue_daily_ledger_ingest(p_owner bigint,p_slot timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    PERFORM 1 FROM public.users WHERE user_id=p_owner AND is_active AND schedule_enabled
        AND schedule_enabled_since<=p_slot FOR SHARE;
    IF NOT FOUND THEN RETURN false; END IF;
    INSERT INTO public.scheduled_jobs AS jobs (user_id,job,scheduled_at,status,started_at,finished_at)
    VALUES (p_owner,'daily_ledger_ingest',p_slot,'done',now(),now())
    ON CONFLICT (user_id,job,scheduled_at) DO UPDATE
    SET status='done',started_at=now(),finished_at=now(),failure=NULL
    WHERE jobs.status='pending';
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    INSERT INTO public.gtow_ingest_requests (user_id,mode,is_scheduled)
    VALUES (p_owner,'incremental',true) ON CONFLICT DO NOTHING;
    RETURN true;
END;
$$;

DROP FUNCTION public.claim_daily_training_sync(timestamptz);
CREATE FUNCTION public.claim_daily_training_sync(p_user bigint,p_slot timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    PERFORM 1 FROM public.users WHERE user_id=p_user AND is_active AND schedule_enabled
        AND schedule_enabled_since<=p_slot FOR SHARE;
    IF NOT FOUND THEN RETURN false; END IF;
    UPDATE public.scheduled_jobs SET status='failed',finished_at=now(),failure='expired'
    WHERE user_id=p_user AND ((status='running' AND started_at < now()-interval '2 hours')
        OR (status='pending' AND scheduled_at < now()-interval '2 hours'));

    -- Training writes record monotonic progress. A failed attempt can safely retry.
    INSERT INTO public.scheduled_jobs AS jobs (user_id,job,scheduled_at,status,started_at)
    VALUES (p_user,'daily_training_sync',p_slot,'running',now())
    ON CONFLICT (user_id,job,scheduled_at) DO UPDATE
    SET status='running',started_at=now(),finished_at=NULL,failure=NULL
    WHERE jobs.status IN ('pending','failed');
    RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_daily_training_sync(bigint,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_daily_training_sync(bigint,timestamptz) TO service_role;

DROP FUNCTION public.ready_owner_work(bigint,bigint);
CREATE FUNCTION public.ready_owner_work(p_user bigint)
RETURNS SETOF public.deferred_owner_work
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
    SELECT w.id,w.user_id,w.job,w.scheduled_at,r.id AS request_id
    FROM public.deferred_owner_work w
    JOIN public.users u ON u.user_id=w.user_id
    LEFT JOIN public.gtow_ingest_requests r
      ON w.job='ingest' AND r.user_id=w.user_id AND r.status IN ('pending','running')
      AND (w.request_id IS NULL OR r.id=w.request_id)
    WHERE w.user_id=p_user AND u.is_active
      AND u.gto_access_token_source='extension' AND u.gto_access_token_exp > now()
      AND u.gto_access_token <> '' AND u.gto_refresh_token <> ''
      AND CASE WHEN w.job='ingest' THEN r.id IS NOT NULL AND (NOT r.is_scheduled OR u.schedule_enabled)
          ELSE u.schedule_enabled AND u.schedule_enabled_since<=to_timestamp(w.scheduled_at/1000.0) END
    ORDER BY w.scheduled_at NULLS LAST;
$$;
REVOKE ALL ON FUNCTION public.ready_owner_work(bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ready_owner_work(bigint) TO service_role;
