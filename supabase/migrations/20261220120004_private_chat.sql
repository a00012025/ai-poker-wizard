-- Shared Worker role. Old shared-chat history stays outside personal scopes.
DO $$
DECLARE
    tab text;
    seq_name text;
BEGIN
    FOREACH tab IN ARRAY ARRAY[
        'telegram_sessions', 'telegram_updates', 'hand_histories', 'message_logs',
        'analysis_snapshots', 'token_usage', 'tool_calls', 'deviations'
    ] LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tab);
        EXECUTE format(
            'CREATE POLICY member ON public.%I TO apw_member USING (chat_id = (SELECT public.apw_user_id())%s)',
            tab, CASE WHEN tab='telegram_sessions' THEN ' AND user_id=chat_id' ELSE '' END);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE ON public.%I TO apw_member', tab);
        IF tab NOT IN ('telegram_sessions', 'telegram_updates') THEN
            seq_name := pg_get_serial_sequence('public.' || tab, 'id');
            EXECUTE format('GRANT USAGE ON SEQUENCE %s TO apw_member', seq_name);
        END IF;
    END LOOP;
END
$$;
GRANT DELETE ON public.telegram_sessions, public.telegram_updates TO apw_member;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY member ON public.users TO apw_member USING (user_id=(SELECT public.apw_user_id()));
CREATE POLICY member ON public.gtow_sync_devices TO apw_member USING (user_id=(SELECT public.apw_user_id()));
CREATE POLICY member ON public.gtow_device_pairings TO apw_member USING (user_id=(SELECT public.apw_user_id()));
GRANT SELECT(schedule_enabled), INSERT(schedule_enabled), UPDATE(schedule_enabled) ON public.users TO apw_member;
GRANT SELECT(user_id, username, name, is_active), INSERT(user_id, username, name, is_active),
    UPDATE(username, name, gto_refresh_token, gto_refresh_token_fingerprint,
           gto_refresh_token_iat, gto_access_token, gto_access_token_fingerprint, gto_access_token_iat,
           gto_access_token_exp, gto_access_token_source, gto_client_id, gto_session_observed_at,
           gto_backend_signing_keypair, gto_token_synced_at) ON public.users TO apw_member;
GRANT SELECT(id, user_id, name, last_sync_at, revoked_at, created_at, last_seen_at),
      UPDATE(revoked_at) ON public.gtow_sync_devices TO apw_member;
GRANT INSERT, DELETE, SELECT(user_id, consumed_at) ON public.gtow_device_pairings TO apw_member;

-- Only aggregated usage is exposed to the separate administrator report role.
CREATE ROLE apw_report NOLOGIN NOINHERIT NOBYPASSRLS;
GRANT apw_report TO postgres;
GRANT USAGE ON SCHEMA private TO apw_report;
CREATE VIEW private.usage_report AS
SELECT
  (SELECT COUNT(*) FROM users) AS users_total,
  (SELECT COUNT(*) FROM users WHERE gto_refresh_token IS NOT NULL) AS users_with_token,
  (SELECT COUNT(*) FROM users
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS users_new_today,
  (SELECT COUNT(*) FROM users
   WHERE created_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS users_new_week,
  (SELECT COUNT(DISTINCT chat_id) FROM message_logs
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS active_today,
  (SELECT COUNT(DISTINCT chat_id) FROM message_logs
   WHERE created_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS active_week,
  (SELECT COUNT(*) FROM message_logs
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS messages_today,
  (SELECT COUNT(*) FROM message_logs
   WHERE created_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS messages_week,
  (SELECT COUNT(*) FROM message_logs) AS messages_total,
  (SELECT COUNT(*) FROM hand_histories
   WHERE uploaded_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS hands_today,
  (SELECT COUNT(*) FROM hand_histories
   WHERE uploaded_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS hands_week,
  (SELECT COUNT(*) FROM hand_histories) AS hands_total,
  -- Token usage metrics
  (SELECT COALESCE(SUM(total_tokens), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS tokens_today,
  (SELECT COALESCE(SUM(total_tokens), 0) FROM token_usage
   WHERE created_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS tokens_week,
  (SELECT COALESCE(SUM(api_calls), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS api_calls_today,
  (SELECT COALESCE(SUM(api_calls), 0) FROM token_usage
   WHERE created_at >= ((NOW() AT TIME ZONE 'Asia/Taipei')::date - 6)
   AT TIME ZONE 'Asia/Taipei') AS api_calls_week,
  (SELECT COALESCE(SUM(prompt_tokens), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS prompt_tokens_today,
  (SELECT COALESCE(SUM(completion_tokens), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS completion_tokens_today,
  (SELECT COALESCE(SUM(cached_tokens), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS cached_tokens_today,
  (SELECT COALESCE(SUM(thinking_tokens), 0) FROM token_usage
   WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Taipei')::date
   AT TIME ZONE 'Asia/Taipei') AS thinking_tokens_today;
GRANT SELECT ON private.usage_report TO apw_report;
