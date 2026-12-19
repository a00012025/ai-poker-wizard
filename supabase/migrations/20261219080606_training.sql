-- Worker and Python share the same unique job slot during cutover.
CREATE FUNCTION public.claim_daily_training_sync(p_slot timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
    UPDATE public.scheduled_jobs SET status='failed', finished_at=now(), failure='expired'
    WHERE (status='running' AND started_at < now() - interval '2 hours')
       OR (status='pending' AND scheduled_at < now() - interval '2 hours');

    INSERT INTO public.scheduled_jobs AS jobs (job, scheduled_at, status, started_at)
    VALUES ('daily_training_sync', p_slot, 'running', now())
    ON CONFLICT (job, scheduled_at) DO UPDATE
    SET status='running', started_at=now()
    WHERE jobs.status='pending';
    RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_daily_training_sync(timestamptz)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_daily_training_sync(timestamptz) TO service_role;

-- A swap or rebind invalidates any in-flight practice session response.
CREATE FUNCTION public.record_training_attempt(
    p_user bigint, p_number integer, p_slot integer, p_started timestamptz,
    p_hands integer, p_score double precision, p_target integer
) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $$
    UPDATE public.daily_training
    SET hands = carried_hands + p_hands,
        score = (carried_points + p_hands * p_score) / (carried_hands + p_hands),
        finished_at = CASE WHEN carried_hands + p_hands >= p_target THEN now() END
    WHERE user_id = p_user AND number = p_number AND slot = p_slot
      AND started_at = p_started AND finished_at IS NULL
      AND hands < carried_hands + p_hands;
$$;
REVOKE ALL ON FUNCTION public.record_training_attempt(bigint,integer,integer,timestamptz,integer,double precision,integer)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_training_attempt(bigint,integer,integer,timestamptz,integer,double precision,integer)
    TO service_role;
