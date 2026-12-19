# src/database.py
"""Async database layer using asyncpg (Supabase direct connection)."""

import json
import logging
import os


logger = logging.getLogger("poker_bot")

_REQUIRED_TABLES = [
    "users",
    "hand_histories",
    "message_logs",
    "token_usage",
    "analysis_snapshots",
    "deviations",
    "tool_calls",
    "ledger_hands",
    "ledger_decisions",
    "ledger_sessions",
    "coach_focus",
    "scorecards",
    "drill_queue",
    "daily_training",
    "companion_library",
    "scheduled_jobs",
    "deferred_owner_work",
    "telegram_updates",
    "telegram_sessions",
    "companion_operations",
    "ledger_archive",
    "gtow_device_pairings",
    "gtow_sync_devices",
    "gtow_token_sync_events",
    "strategy_articles",
]


def _read_hand(raw) -> dict:
    hand = dict(raw) if isinstance(raw, dict) else json.loads(raw)
    # Older range queries stored a dummy pair of aces.
    if hand.get("no_hero_hand"):
        hand["hero_hand"] = ""
    return hand


class Database:
    def __init__(self):
        self.pool = None

    async def connect(
        self, dsn: str | None = None, retries: int = 3, delay: float = 5.0
    ):
        import asyncio
        import asyncpg

        dsn = dsn or os.getenv("SUPABASE_CONN")
        if not dsn:
            raise ValueError("SUPABASE_CONN environment variable not set")
        for attempt in range(1, retries + 1):
            try:
                self.pool = await asyncpg.create_pool(
                    dsn,
                    min_size=2,
                    max_size=10,
                    statement_cache_size=0,  # Required for Supabase transaction pooler
                )
                logger.info("Database pool connected")
                return
            except (OSError, asyncpg.PostgresError, TimeoutError) as e:
                if attempt < retries:
                    logger.warning(
                        f"DB connect attempt {attempt}/{retries} failed: {e}, retrying in {delay}s..."
                    )
                    await asyncio.sleep(delay)
                else:
                    logger.error(f"DB connect failed after {retries} attempts: {e}")
                    raise

    async def close(self):
        if self.pool:
            await self.pool.close()
            logger.info("Database pool closed")

    async def check_tables(self):
        """Verify required tables exist. Schema is managed by Supabase CLI migrations."""
        rows = await self.pool.fetch(
            "SELECT table_name FROM information_schema.tables WHERE table_name = ANY($1::text[])",
            _REQUIRED_TABLES,
        )
        available = {row["table_name"] for row in rows}
        for table in _REQUIRED_TABLES:
            if table not in available:
                raise RuntimeError(
                    f"Table '{table}' not found. Run: supabase db push --db-url $SUPABASE_CONN"
                )
        logger.info("Database tables verified")

    async def save_hands(
        self, chat_id: int, hands: list[dict], source_type: str = "file"
    ):
        """Batch-insert parsed hands for a chat."""
        if not hands:
            return
        async with self.pool.acquire() as conn:
            await conn.executemany(
                """
                INSERT INTO hand_histories (chat_id, hand_id, hand_data, source_type)
                VALUES ($1, $2, $3, $4)
                """,
                [
                    (chat_id, h.get("hand_id", ""), json.dumps(h), source_type)
                    for h in hands
                ],
            )
        logger.info(f"Saved {len(hands)} hands for chat {chat_id}")

    async def save_hand_returning_id(
        self,
        chat_id: int,
        hand_data: dict,
        source_type: str = "text",
        user_input: str | None = None,
    ) -> str:
        """Insert a single hand and return generated hand_id (H{serial_id})."""
        hand_id = await self.pool.fetchval(
            """WITH generated AS (SELECT nextval(pg_get_serial_sequence('hand_histories', 'id')) AS id)
               INSERT INTO hand_histories (id, chat_id, hand_id, hand_data, source_type, user_input)
               SELECT id, $1, 'H' || id, $2, $3, $4 FROM generated RETURNING hand_id""",
            chat_id, json.dumps(hand_data), source_type, user_input,
        )
        logger.info(f"Saved hand {hand_id} for chat {chat_id} (source={source_type})")
        return hand_id

    async def get_user_gto_token(self, user_id: int) -> str | None:
        """Get user's GTO Wizard refresh token."""
        async with self.pool.acquire() as conn:
            return await conn.fetchval(
                "SELECT gto_refresh_token FROM users WHERE user_id = $1",
                user_id,
            )

    async def logout_gtow_user(self, user_id: int) -> int:
        """Atomically revoke sync devices and clear the stored GTOW token."""
        async with self.pool.acquire() as conn:
            async with conn.transaction():
                await conn.fetchrow(
                    "SELECT user_id FROM users WHERE user_id = $1 FOR UPDATE",
                    user_id,
                )
                await conn.fetch(
                    """
                    SELECT id FROM gtow_sync_devices
                    WHERE user_id = $1 AND revoked_at IS NULL
                    FOR UPDATE
                    """,
                    user_id,
                )
                result = await conn.execute(
                    """
                    UPDATE gtow_sync_devices SET revoked_at = NOW()
                    WHERE user_id = $1 AND revoked_at IS NULL
                    """,
                    user_id,
                )
                await conn.execute(
                    """
                    UPDATE users
                    SET gto_refresh_token = NULL,
                        gto_refresh_token_fingerprint = NULL,
                        gto_refresh_token_iat = NULL,
                        gto_access_token = NULL,
                        gto_access_token_fingerprint = NULL,
                        gto_access_token_iat = NULL,
                        gto_access_token_exp = NULL,
                        gto_access_token_source = NULL,
                        gto_client_id = NULL,
                        gto_session_observed_at = NULL,
                        gto_backend_signing_keypair = NULL,
                        gto_token_synced_at = NULL
                    WHERE user_id = $1
                    """,
                    user_id,
                )
        return int(result.rsplit(" ", 1)[-1])

    async def upsert_user(
        self, user_id: int, username: str | None = None, name: str | None = None
    ):
        """Create or update user row with latest username/name."""
        await self.pool.execute(
            """
            INSERT INTO users (user_id, username, name, is_active)
            VALUES ($1, $2, $3, TRUE)
            ON CONFLICT (user_id) DO UPDATE
            SET username = COALESCE($2, users.username),
                name = COALESCE($3, users.name)
            """,
            user_id,
            username,
            name,
        )

    async def log_message(self, chat_id: int, message_type: str = "text"):
        """Log an incoming message for analytics."""
        await self.pool.execute(
            "INSERT INTO message_logs (chat_id, message_type) VALUES ($1, $2)",
            chat_id,
            message_type,
        )

    async def log_token_usage(
        self,
        chat_id: int,
        request_type: str,
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        cached_tokens: int = 0,
        thinking_tokens: int = 0,
        total_tokens: int = 0,
        api_calls: int = 1,
        latency_ms: int | None = None,
    ):
        """Log LLM API token usage for cost tracking."""
        await self.pool.execute(
            """
            INSERT INTO token_usage
              (chat_id, request_type, model, prompt_tokens, completion_tokens,
               cached_tokens, thinking_tokens, total_tokens, api_calls, latency_ms)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            """,
            chat_id,
            request_type,
            model,
            prompt_tokens,
            completion_tokens,
            cached_tokens,
            thinking_tokens,
            total_tokens,
            api_calls,
            latency_ms,
        )

    async def find_hand(self, chat_id: int, hand_id_suffix: str) -> dict | None:
        """Find a hand by hand_id suffix.

        Searches both hand_histories (HH uploads) and analysis_snapshots
        (image/text uploads). For snapshots, returns expected_json if set
        (corrected data from bug fixes), else parsed_json. Injects hand_id
        into the returned dict so callers can reference it.
        """
        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(
                """
                SELECT hand_id, hand_data FROM hand_histories
                WHERE chat_id = $1 AND hand_id LIKE $2
                ORDER BY uploaded_at DESC
                LIMIT 1
                """,
                chat_id,
                f"%{hand_id_suffix}",
            )
            if row:
                hand = _read_hand(row["hand_data"])
                hand.setdefault("hand_id", row["hand_id"])
                return hand

            # Fall back to analysis_snapshots (image / text analyses).
            row = await conn.fetchrow(
                """
                SELECT hand_id, parsed_json, expected_json
                FROM analysis_snapshots
                WHERE chat_id = $1 AND hand_id LIKE $2
                ORDER BY created_at DESC
                LIMIT 1
                """,
                chat_id,
                f"%{hand_id_suffix}",
            )
            if row:
                raw = row["expected_json"] or row["parsed_json"]
                hand = _read_hand(raw)
                hand.setdefault("hand_id", row["hand_id"])
                return hand
        return None

    async def get_last_hand(self, chat_id: int) -> dict | None:
        """Return the most recently analyzed hand for a chat.

        Used to rehydrate the in-memory follow-up context after a bot
        restart/deploy (which wipes ``PokerSession.hand_contexts``)
        so follow-up questions about "the last hand" still resolve.

        Returns ``{"hand": <parsed dict>, "hand_id": <str>}`` (expected_json
        preferred over parsed_json so bug-fix corrections are honored), or
        ``None`` if the chat has no analysis snapshots yet.
        """
        row = await self.pool.fetchrow(
            """
            SELECT hand_id, parsed_json, expected_json
            FROM analysis_snapshots
            WHERE chat_id = $1
            ORDER BY created_at DESC
            LIMIT 1
            """,
            chat_id,
        )
        if not row:
            return None
        raw = row["expected_json"] or row["parsed_json"]
        hand = _read_hand(raw)
        return {"hand": hand, "hand_id": row["hand_id"]}

    async def save_snapshot(
        self,
        hand_id: str,
        chat_id: int,
        source_type: str,
        user_input: str | None,
        image_data: bytes | None,
        parsed_json: dict,
        gto_text: str,
        gto_compact: str | None = None,
        coaching_text: str | None = None,
    ):
        """Save analysis snapshot. Upsert by hand_id (idempotent)."""
        await self.pool.execute(
            """
            INSERT INTO analysis_snapshots
                (hand_id, chat_id, source_type, user_input, image_data,
                 parsed_json, gto_text, gto_compact, coaching_text)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (hand_id) DO UPDATE SET
                parsed_json = $6, gto_text = $7, gto_compact = $8,
                coaching_text = COALESCE($9, analysis_snapshots.coaching_text)
            """,
            hand_id,
            chat_id,
            source_type,
            user_input,
            image_data,
            json.dumps(parsed_json),
            gto_text,
            gto_compact,
            coaching_text,
        )

    async def save_tool_call(
        self,
        chat_id: int,
        request_id: str,
        hand_id: str | None,
        tool_name: str,
        tool_args: dict,
        tool_result: str,
        latency_ms: int,
    ):
        """Persist a single LLM tool call for debugging/correlation."""
        await self.pool.execute(
            """
            INSERT INTO tool_calls
                (chat_id, request_id, hand_id, tool_name,
                 tool_args, tool_result, latency_ms)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            """,
            chat_id,
            request_id,
            hand_id,
            tool_name,
            json.dumps(tool_args, ensure_ascii=False),
            tool_result[:10000] if tool_result else "",
            latency_ms,
        )
