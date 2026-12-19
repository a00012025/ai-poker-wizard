"""Install the production training RPCs inside each disposable test transaction."""
from pathlib import Path

MIGRATIONS = Path(__file__).resolve().parents[2] / "supabase/migrations"


async def init_schema(conn):
    await conn.execute("""
        CREATE ROLE anon;
        CREATE ROLE authenticated;
        CREATE ROLE service_role;
        CREATE ROLE apw_member;
        CREATE TABLE users (user_id bigint PRIMARY KEY, is_active boolean DEFAULT true);
        INSERT INTO users(user_id) VALUES (1), (2), (7);
        CREATE TABLE ledger_hands (gtow_hand_id text, source text, user_id bigint DEFAULT 7);
        CREATE TABLE ledger_decisions (
            spot_category text, hero_cat text, villain_cat text, played_depth_bb real,
            ev_loss_bb real, gtow_hand_id text DEFAULT 'a', source text DEFAULT 'online',
            strategy_context text DEFAULT 'chipev', spot_leaf text DEFAULT 'leaf',
            excluded bool DEFAULT false, discarded bool DEFAULT false,
            confidence real DEFAULT 1, played_at timestamptz DEFAULT now(),
            pot_type text, ip_oop text, flop_seq text, user_id bigint DEFAULT 7);
    """)
    for path in sorted(MIGRATIONS.glob("*_daily_training*.sql")):
        await conn.execute(path.read_text())
    for name in ("20261219033533_scheduled_jobs", "20261219080606_training", "20261219080707_daily",
                 "20261220120003_personal_review"):
        await conn.execute((MIGRATIONS / f"{name}.sql").read_text())
