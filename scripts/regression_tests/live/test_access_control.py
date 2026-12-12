from regression_tests.harness import REPO_ROOT


def test_live_sessions_is_closed_to_the_public_data_api():
    """Supabase advisor regression: live_sessions was the only public table
    without RLS and anon/authenticated had full CRUD grants, exposing chat_id,
    message_id, and result_json through PostgREST."""
    migration = (REPO_ROOT / "supabase/migrations/"
                 "20260729160000_harden_live_sessions_rls.sql")
    assert migration.exists(), "security hardening migration must exist"
    sql = " ".join(migration.read_text().upper().split())
    assert "ALTER TABLE PUBLIC.LIVE_SESSIONS ENABLE ROW LEVEL SECURITY" in sql
    assert "REVOKE ALL ON TABLE PUBLIC.LIVE_SESSIONS FROM ANON, AUTHENTICATED" in sql
    assert (("ALTER DEFAULT PRIVILEGES FOR ROLE POSTGRES IN SCHEMA PUBLIC "
        "REVOKE ALL ON TABLES FROM ANON, AUTHENTICATED") in (sql))


def test_future_public_tables_auto_enable_rls():
    """Future-proof the Supabase advisor fix at the database boundary:
    every CREATE TABLE variant in public must trigger ENABLE RLS automatically,
    even when a migration author forgets to include it."""
    migration = (REPO_ROOT / "supabase/migrations/"
                 "20260729190000_auto_enable_public_rls.sql")
    assert migration.exists(), "automatic RLS guardrail migration must exist"
    sql = " ".join(migration.read_text().upper().split())
    assert "RETURNS EVENT_TRIGGER" in sql
    assert "SECURITY DEFINER SET SEARCH_PATH = PG_CATALOG" in sql
    assert "CMD.SCHEMA_NAME = 'PUBLIC'" in sql
    assert "OBJECT_TYPE IN ('TABLE', 'PARTITIONED TABLE')" in sql
    assert "COMMAND_TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')" in sql
    assert "ALTER TABLE IF EXISTS %S ENABLE ROW LEVEL SECURITY" in sql
    assert "REVOKE ALL ON TABLE %S FROM ANON, AUTHENTICATED" in sql
    assert "CREATE EVENT TRIGGER ENSURE_PUBLIC_TABLE_RLS" in sql
    assert "ON DDL_COMMAND_END" in sql
    assert "WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')" in sql
