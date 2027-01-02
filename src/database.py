"""Telegram and study queries on the caller's database pool."""

import json
import logging


logger = logging.getLogger("poker_bot")


def _read_hand(raw) -> dict:
    hand = dict(raw) if isinstance(raw, dict) else json.loads(raw)
    # Older range queries stored a dummy pair of aces.
    if hand.get("no_hero_hand"):
        hand["hero_hand"] = ""
    return hand


class Database:
    def __init__(self, pool, *, telegram_update_id: int | None = None):
        self.pool = pool
        self.telegram_update_id = telegram_update_id
        self.replayed_hand = None

    async def telegram_receipts(self, chat_id):
        # A retry must use the same parse as the stored H number. Load it
        # with the status receipt, without a second query on normal turns.
        rows = await self.pool.fetch(
            """SELECT r.slot, r.message_id, h.hand_data
               FROM telegram_receipts r
               LEFT JOIN hand_histories h ON r.slot='status' AND h.chat_id=r.chat_id
                   AND h.telegram_update_id=r.update_id AND h.telegram_hand_index=0
                   AND h.source_type IN ('text','image')
               WHERE r.chat_id=$1 AND r.update_id=$2""", chat_id, self.telegram_update_id)
        for row in rows:
            if row.get("hand_data"):
                self.replayed_hand = _read_hand(row["hand_data"])
        return {row["slot"]: row["message_id"] for row in rows}

    async def save_telegram_receipt(self, chat_id, slot, message_id):
        await self.pool.execute(
            """WITH expired AS (
                   DELETE FROM telegram_receipts WHERE chat_id=$1
                   AND sent_at < now() - interval '7 days'
               )
               INSERT INTO telegram_receipts (chat_id, update_id, slot, message_id)
               VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING""",
            chat_id, self.telegram_update_id, slot, message_id)

    async def save_hands(
        self, chat_id: int, hands: list[dict], source_type: str = "file"
    ):
        """Batch-insert parsed hands for a chat."""
        if not hands:
            return
        async with self.pool.acquire() as conn:
            await conn.executemany(
                """
                INSERT INTO hand_histories
                    (chat_id, hand_id, hand_data, source_type, telegram_update_id, telegram_hand_index)
                VALUES ($1, $2, $3, $4, $5, $6)
                ON CONFLICT (chat_id, telegram_update_id, telegram_hand_index)
                    WHERE telegram_update_id IS NOT NULL DO NOTHING
                """,
                [
                    (chat_id, h.get("hand_id", ""), json.dumps(h), source_type, self.telegram_update_id, index)
                    for index, h in enumerate(hands)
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
        """Return the original H number even if a Telegram delivery is retried."""
        hand_id = await self.pool.fetchval(
            """WITH generated AS (SELECT nextval(pg_get_serial_sequence('hand_histories', 'id')) AS id)
               INSERT INTO hand_histories
                   (id, chat_id, hand_id, hand_data, source_type, user_input, telegram_update_id)
               SELECT id, $1, 'H' || id, $2, $3, $4, $5 FROM generated
               ON CONFLICT (chat_id, telegram_update_id, telegram_hand_index)
                   WHERE telegram_update_id IS NOT NULL
               DO UPDATE SET telegram_update_id = EXCLUDED.telegram_update_id
               RETURNING hand_id""",
            chat_id, json.dumps(hand_data), source_type, user_input, self.telegram_update_id,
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
            """INSERT INTO message_logs (chat_id, message_type, telegram_update_id) VALUES ($1, $2, $3)
               ON CONFLICT (chat_id, telegram_update_id) WHERE telegram_update_id IS NOT NULL DO NOTHING""",
            chat_id,
            message_type,
            self.telegram_update_id,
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
