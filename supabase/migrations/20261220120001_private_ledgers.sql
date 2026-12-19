-- Workers SET LOCAL ROLE and apw.user_id inside every transaction. Membership
-- alone never grants access to data. A reset custom GUC can be the empty string.
CREATE ROLE apw_member NOLOGIN NOINHERIT NOBYPASSRLS;
GRANT apw_member TO postgres;
GRANT USAGE ON SCHEMA public TO apw_member;

CREATE FUNCTION public.apw_user_id() RETURNS bigint
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
    SELECT nullif(current_setting('apw.user_id', true), '')::bigint
$$;
REVOKE ALL ON FUNCTION public.apw_user_id() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apw_user_id() TO apw_member;

-- Prior releases admitted only the owner to successful imports and live
-- sessions. Never use account creation order, device pairing or failed imports.
-- The scheduled jobs migration consumes this same evidence and drops the helper.
CREATE FUNCTION public.apw_legacy_owner() RETURNS bigint
LANGUAGE plpgsql STABLE SET search_path = pg_catalog AS $$
DECLARE
    identities bigint[];
BEGIN
    SELECT array_agg(uid) INTO identities FROM (
        SELECT user_id AS uid FROM public.gtow_ingest_requests WHERE status = 'done'
        UNION
        SELECT chat_id FROM public.live_sessions WHERE chat_id > 0
    ) owners;
    IF cardinality(identities) > 1 OR identities[1] <= 0 THEN
        RAISE EXCEPTION 'Ambiguous legacy ledger owner';
    END IF;
    RETURN identities[1];
END
$$;
REVOKE ALL ON FUNCTION public.apw_legacy_owner() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
    legacy bigint := public.apw_legacy_owner();
    tab text;
    seq_name text;
BEGIN
    FOREACH tab IN ARRAY ARRAY[
        'ledger_hands', 'ledger_decisions', 'ledger_sessions', 'ledger_archive',
        'live_sessions', 'drill_queue', 'coach_focus', 'scorecards',
        'daily_training', 'gtow_ingest_requests'
    ] LOOP
        IF tab NOT IN ('daily_training', 'gtow_ingest_requests') THEN
            -- A constant default preserves existing rows without rewriting
            -- them. NULL is valid on a fresh install only (NOT NULL guard).
            EXECUTE format(
                'ALTER TABLE public.%I ADD COLUMN user_id bigint NOT NULL DEFAULT %L
                    REFERENCES public.users(user_id)', tab, legacy);
            EXECUTE format(
                'ALTER TABLE public.%I ALTER COLUMN user_id SET DEFAULT public.apw_user_id()', tab);
        END IF;
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tab);
        EXECUTE format(
            'CREATE POLICY member ON public.%I TO apw_member USING (user_id = (SELECT public.apw_user_id()))', tab);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO apw_member', tab);
        IF tab NOT IN ('ledger_archive', 'daily_training', 'gtow_ingest_requests') THEN
            seq_name := pg_get_serial_sequence('public.' || tab, 'id');
            EXECUTE format('GRANT USAGE ON SEQUENCE %s TO apw_member', seq_name);
        END IF;
    END LOOP;
END
$$;

-- The same shared GTOW hand, ISO week and drill may appear in multiple accounts.
ALTER TABLE public.ledger_decisions
    DROP CONSTRAINT ledger_decisions_gtow_hand_id_fkey,
    DROP CONSTRAINT ledger_decisions_gtow_hand_id_street_decision_idx_key,
    ADD UNIQUE (user_id, gtow_hand_id, street, decision_idx);
ALTER TABLE public.ledger_hands
    DROP CONSTRAINT ledger_hands_gtow_hand_id_key,
    ADD UNIQUE (user_id, gtow_hand_id);
ALTER TABLE public.ledger_decisions
    ADD FOREIGN KEY (user_id, gtow_hand_id)
    REFERENCES public.ledger_hands(user_id, gtow_hand_id) ON DELETE CASCADE;
ALTER TABLE public.ledger_archive
    DROP CONSTRAINT ledger_archive_pkey, ADD PRIMARY KEY (user_id, kind, hand_id);
ALTER TABLE public.live_sessions
    DROP CONSTRAINT live_sessions_session_key_key, ADD UNIQUE (user_id, session_key);
ALTER TABLE public.scorecards DROP CONSTRAINT scorecards_week_key, ADD UNIQUE (user_id, week);
ALTER TABLE public.coach_focus DROP CONSTRAINT coach_focus_week_key, ADD UNIQUE (user_id, week);
DROP INDEX public.idx_drill_queue_pending_leaf;
DROP INDEX public.idx_drill_queue_pending_review;
CREATE UNIQUE INDEX idx_drill_queue_pending_leaf ON public.drill_queue(user_id, spot_leaf, depth_scope)
    WHERE status = 'pending' AND kind = 'drill';
CREATE UNIQUE INDEX idx_drill_queue_pending_review ON public.drill_queue(user_id, ref_hand_id)
    WHERE status = 'pending' AND kind = 'review';
ALTER TABLE public.ledger_sessions ADD UNIQUE (user_id, id);
ALTER TABLE public.ledger_hands ADD FOREIGN KEY (user_id, session_id)
    REFERENCES public.ledger_sessions(user_id, id);
ALTER TABLE public.live_sessions ADD CHECK (user_id = chat_id);
-- Queue references are external GTOW IDs, including hands outside the local ledger.
-- Their resolution is scoped by the membership policy on both tables.
CREATE INDEX ledger_hands_member_played ON public.ledger_hands(user_id, played_at);
CREATE INDEX ledger_decisions_member_played ON public.ledger_decisions(user_id, played_at);
CREATE INDEX drill_queue_member_status ON public.drill_queue(user_id, status);
