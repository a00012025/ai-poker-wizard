-- Daily counters only. No request bodies, responses, or exact timestamps.
CREATE TABLE private.mcp_usage (
  day date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Taipei')::date),
  uid bigint NOT NULL,
  tool text NOT NULL,
  topics text[] NOT NULL,
  calls integer NOT NULL,
  errors integer NOT NULL,
  PRIMARY KEY (day, uid, tool, topics)
);
REVOKE ALL ON private.mcp_usage FROM PUBLIC, anon, authenticated, apw_report;

CREATE FUNCTION public.record_mcp_usage(p_uid bigint, p_tool text, p_topics text[], p_failed boolean)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  INSERT INTO private.mcp_usage AS m (uid, tool, topics, calls, errors)
  VALUES (p_uid, p_tool, p_topics, 1, p_failed::integer)
  ON CONFLICT (day, uid, tool, topics) DO UPDATE
  SET calls = m.calls + 1, errors = m.errors + excluded.errors;
$$;
REVOKE ALL ON FUNCTION public.record_mcp_usage(bigint,text,text[],boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_mcp_usage(bigint,text,text[],boolean) TO service_role;

CREATE VIEW private.mcp_usage_report AS
WITH bounds AS (
  SELECT (now() AT TIME ZONE 'Asia/Taipei')::date AS today
), recent AS (
  SELECT m.*, b.today FROM private.mcp_usage m CROSS JOIN bounds b
  WHERE day BETWEEN today - 6 AND today
), tools AS (
  SELECT tool AS name, count(DISTINCT uid) AS users, sum(calls) AS calls, sum(errors) AS errors
  FROM recent GROUP BY tool ORDER BY calls DESC, name LIMIT 10
), topics AS (
  SELECT name, count(DISTINCT uid) AS users, sum(calls) AS calls, sum(errors) AS errors
  FROM recent CROSS JOIN LATERAL unnest(topics) AS t(name)
  GROUP BY name ORDER BY calls DESC, name LIMIT 8
)
SELECT
  count(DISTINCT uid) FILTER (WHERE day = today) AS users_today,
  coalesce(sum(calls) FILTER (WHERE day = today), 0) AS calls_today,
  count(DISTINCT uid) AS users_week,
  coalesce(sum(calls), 0) AS calls_week,
  coalesce(sum(errors), 0) AS errors_week,
  (SELECT count(DISTINCT uid) FROM private.mcp_usage) AS users_total,
  (SELECT coalesce(sum(calls), 0) FROM private.mcp_usage) AS calls_total,
  coalesce((SELECT jsonb_agg(tools ORDER BY calls DESC, name) FROM tools), '[]') AS tools,
  coalesce((SELECT jsonb_agg(t ORDER BY t.calls DESC, t.name) FROM topics t), '[]') AS topics
FROM recent;
GRANT SELECT ON private.mcp_usage_report TO apw_report;
