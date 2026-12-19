"""Request admission and completion messages for the durable GTOW ingest queue."""
from uuid import UUID


async def register_status_message(pool, request_id: UUID, chat_id: int, message_id: int) -> None:
    """Associate the Telegram progress message with the open request across instances."""
    await pool.execute(
        """UPDATE gtow_ingest_requests SET status_chat_id=$2, status_message_id=$3
           WHERE id=$1 AND status='pending'""", request_id, chat_id, message_id)


async def enqueue_request(pool, user_id: int, mode: str = "incremental") -> UUID | None:
    """Return a new request ID or None if an open request already exists.

    Atomic via the partial unique index (one pending/running row per user,
    mode-agnostic) — the targetless ON CONFLICT catches its violation without a
    check-then-insert race, so a full request is blocked while an incremental
    one is open and vice versa.
    """
    return await pool.fetchval(
        "INSERT INTO gtow_ingest_requests (user_id, mode) VALUES ($1, $2) "
        "ON CONFLICT DO NOTHING RETURNING id", user_id, mode)


async def recent_mismatch(conn, user_id):
    return bool(await conn.fetchval(
        "SELECT EXISTS (SELECT 1 FROM gtow_ingest_requests "
        "  WHERE user_id=$1 AND status='done' "
        "    AND finished_at > now() - interval '24 hours' "
        "    AND result LIKE '%全量補齊%' AND result LIKE '%對數仍不符%')",
        user_id))


def format_outcome(counts, full_import, escalated, verify_tail, guard_skipped):
    """Report the completed import, notifying only when the list gained hands."""
    lines = [
        "本次同步結果：",
        f"• 新增手牌：{counts['list']:,}",
        f"• 完整分析：{counts['detail']:,}",
        f"• 決策紀錄：{counts['decisions']:,}",
    ]
    if counts.get("skipped_zeroloss"):
        lines.append(f"• 零損失摘要建檔：{counts['skipped_zeroloss']:,}")
    if counts.get("skipped_invalid"):
        lines.append(f"• GTOW 動作資料異常，已隔離：{counts['skipped_invalid']:,}")
    result = "\n".join(lines)
    if full_import:
        result += "\n• 範圍：全量匯入（自 ledger epoch）"
    elif escalated:
        result += "\n• 範圍：已執行全量補齊"
    if verify_tail:
        # A full sweep structurally cannot repair this (GTOW-side deletions
        # or hands played before the epoch) — report it, don't hard-fail.
        result += f"\n⚠️ 對數仍不符（{verify_tail}）— 可能有 GTOW 端刪除或 epoch 前的手牌"
        if guard_skipped:
            result += "（24h 內已全量補齊仍不符，本次略過全量 sweep）"
    if counts.get("list") == counts.get("detail") == 0:
        result += ("\n（歷史手牌都已在資料庫，沒有新增）" if full_import
                   else "\n（沒有新手牌 — 若剛上傳，GTOW 可能還在處理，稍後再點一次）")
    return result, counts.get("list") != 0
