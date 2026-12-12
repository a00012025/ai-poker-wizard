---
name: db-query
description: Read-only Supabase queries for users, hand histories, snapshots and ledger data.
user_invocable: true
---

# Read-only database queries

Use SELECT only. Decline writes, DDL, grants and side-effecting functions in this skill.
Consult `supabase/migrations/` for schema. The solver cache now lives in `.gto_cache/`.

Run this in `scripts/_tmp.py` with `uv run python scripts/_tmp.py` and remove it afterward.
Bind user inputs with asyncpg parameters. Select only requested fields, never tokens, keys or the DSN.

```python
import asyncio, os
import asyncpg
from dotenv import load_dotenv

async def main():
    load_dotenv()
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        async with conn.transaction(readonly=True):
            print(await conn.fetchval("SELECT count(*) FROM users WHERE is_active"))
    finally:
        await conn.close()

asyncio.run(main())
```

For ledger statistics, join decisions to hands and filter `ledger_hands.source='online'`.
Keep live hands separate. Report sample size and rank leaks by EV loss.
