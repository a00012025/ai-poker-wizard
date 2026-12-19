"""One queue delivery advances one owner-only, durable Analyze import step."""

import asyncio
from collections import Counter
import json
import re
from uuid import UUID

from src.gtow import analyze_api as api
from src.gtow.api import current_identity, has_scoped_transport, scoped_provider
from src.ledger import archive, icm_regrade, ingest, ingest_runner, ingest_spots, sessions

_HANDS = api.API_BASE + "/v4/hand-history/hands/"
_STAGES = {
    "list": "比對 GTOW 新手牌清單",
    "detail": "下載/寫入完整分析",
    "spots": "補 spot 分類",
    "ft": "檢查決賽桌",
    "icm": "FT ICM 重評",
    "sessions": "重建 sessions",
    "verify": "對數中",
}


class _Analyze:
    """At most eight detail reads plus repairs, allowing one transient retry per read."""

    def __init__(self, services):
        self.services = services
        self.remaining = 36

    async def request(self, method, url, **kwargs):
        for attempt in range(2):
            if self.remaining <= 0:
                raise RuntimeError("Analyze request budget exceeded")
            self.remaining -= 1
            response = await self.services.analyze(method, url, **kwargs)
            if attempt or response.status_code not in (429, 500, 502, 503, 504):
                return api.decode_response(response, (204, 403, 404, 500) if method == "GET" else ())
            await asyncio.sleep(api._backoff_delay(attempt))

    async def page(self, since, until=None, offset=0, limit=100):
        return await self.request("POST", _HANDS, json=api.list_body(since, until, offset, limit))

    async def details(self, ids, **_):
        async def read(i, hid):
            if not re.fullmatch(r"[A-Za-z0-9_-]+", hid):
                raise ValueError("Invalid hand ID")
            await asyncio.sleep(i * ingest._DETAIL_MIN_INTERVAL)
            try:
                return await self.request("GET", _HANDS + hid + "/")
            except api.InvalidHandActionsError:
                return ingest._INVALID_ACTIONS

        async with asyncio.TaskGroup() as group:
            tasks = [group.create_task(read(i, hid)) for i, hid in enumerate(ids)]
        values = [task.result() for task in tasks]
        return dict(zip(ids, values, strict=True))


async def _list(conn, remote, cursor):
    page = await remote.page(cursor["since"], offset=cursor["offset"], limit=200)
    items = page["items"]
    rows = {item["hand_id"]: item for item in items}
    if rows:
        await archive.save(conn, "list", rows)
        known = await conn.fetch(
            "SELECT gtow_hand_id FROM ledger_hands WHERE gtow_hand_id=ANY($1::text[])", list(rows)
        )
        for record in known:
            del rows[record["gtow_hand_id"]]
        await ingest.upsert_hands_batch(conn, [ingest.distill_hand_row(item) for item in rows.values()])
        cursor["counts"]["list"] += len(rows)
        cursor["offset"] += len(items)
    if not items or cursor["offset"] >= int(page["total"]):
        cursor.update(stage="detail", after="")


async def _detail(conn, remote, cursor):
    # Advance even over a temporary 404. The next *import* retries that hand.
    rows = await conn.fetch(
        "SELECT gtow_hand_id, played_at FROM ledger_hands WHERE source='online' "
        "AND detail_status='pending' AND gtow_hand_id>$1 ORDER BY gtow_hand_id LIMIT 8",
        cursor["after"],
    )
    if not rows:
        cursor.update(stage="spots", after="")
        return
    counts = await ingest.sweep_detail(
        conn, None, rows=rows, fetch_details=remote.details, list_page=remote.page
    )
    names = ["detail", "decisions", "skipped_zeroloss", "reconstruct_fallback", "skipped_invalid"]
    for name, value in zip(names, counts, strict=True):
        cursor["counts"][name] += value
    cursor["after"] = rows[-1]["gtow_hand_id"]


async def _advance(conn, remote, row, cursor):
    stage = cursor["stage"]
    if stage == "list":
        await _list(conn, remote, cursor)
    elif stage == "detail":
        await _detail(conn, remote, cursor)
    elif stage == "spots":
        cursor["after"] = await ingest_spots.repair_page(conn, cursor["after"])
        if cursor["after"] is None:
            cursor["stage"] = "ft"
    elif stage == "ft":
        cursor["ids"] = await icm_regrade.pending_ft_hands(conn)
        cursor["stage"] = "icm" if cursor["ids"] else "sessions"
    elif stage == "icm":
        await icm_regrade.grade_one(conn, cursor["ids"].pop(), remote.details)
        if not cursor["ids"]:
            cursor["stage"] = "sessions"
    elif stage == "sessions":
        await sessions.rebuild_online(conn)
        cursor["stage"] = "verify"
    elif stage == "verify":
        total = int((await remote.page(ingest.EPOCH_SINCE, limit=1))["total"])
        stored = await conn.fetchval("SELECT count(*) FROM ledger_hands WHERE source='online'")
        mismatch = total != stored
        if mismatch and not cursor["full"] and not cursor["guard"]:
            cursor.update(stage="list", offset=0, since=ingest.EPOCH_SINCE, full=True)
            return
        return ingest_runner.format_outcome(
            cursor["counts"],
            row["mode"] == "full",
            cursor["full"] and row["mode"] != "full",
            f"VERIFY MISMATCH api={total} db={stored}" if mismatch else None,
            cursor["guard"],
        )
    else:
        raise ValueError("Invalid ingest stage")


async def _notify(services, method, **fields):
    try:
        return await services.tg(method, fields)
    except Exception:
        return None


async def _report(pool, services, uid):
    from src.ledger import session_review as review

    async with pool.acquire() as conn:
        latest = await review.resolve_session(conn, None)
        if not latest:
            return
        data = await review.compute(conn, latest, user_id=uid)
    if review.should_auto_send(data):
        out = review.render_tg(data)
        await _notify(
            services,
            "sendMessage",
            chat_id=uid,
            text=out["html"],
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup={"inline_keyboard": out["buttons"]} if out["buttons"] else None,
        )


async def _step(conn, owner, services, request_id):
    row = await conn.fetchrow(
        """
        SELECT * FROM gtow_ingest_requests WHERE status IN ('pending','running')
          AND ($1::uuid IS NULL OR id=$1) ORDER BY status='running', requested_at
        LIMIT 1 FOR UPDATE SKIP LOCKED
    """,
        request_id,
    )
    if not row:
        return None
    uid = row["user_id"]
    raw = row["ingest_cursor"]
    cursor = json.loads(raw) if isinstance(raw, str) else raw
    error = None
    outcome = None
    if uid != owner:
        error = "ledger 目前僅支援 owner 帳號"
    elif not has_scoped_transport() or current_identity()[2] != owner:
        error = "找不到有效的 GTOW token，請在 GTOW 頁面重新登入後再點一次"
    else:
        if not cursor:
            full = row["mode"] == "full"
            since = ingest.EPOCH_SINCE if full else await ingest.incremental_since(conn)
            guard = not full and await ingest_runner.recent_mismatch(conn, uid)
            cursor = dict(
                stage="list",
                since=since,
                offset=0,
                full=full,
                guard=guard,
                counts=dict(list=0, detail=0, decisions=0),
            )
        previous = json.dumps(cursor)
        cursor["counts"] = Counter(cursor["counts"])
        try:
            async with conn.transaction():
                outcome = await _advance(conn, _Analyze(services), row, cursor)
            cursor.pop("failures", None)
        except Exception as exc:
            cursor = json.loads(previous)
            cursor["failures"] = cursor.get("failures", 0) + 1
            if cursor["failures"] >= 3:
                error = _STAGES[cursor["stage"]] + "失敗，請確認 GTOW 帳號後重試。"
            print("Ingest stage failed", cursor["stage"], type(exc).__name__)
    finished = bool(error or outcome)
    text, notify = outcome or (error, bool(error))
    progress = None
    if not finished:
        counts = cursor["counts"]
        progress = f"{_STAGES[cursor['stage']]} · 新增 {counts['list']} · 完整分析 {counts['detail']}"
    await conn.execute(
        """
        UPDATE gtow_ingest_requests SET status=$2,started_at=coalesce(started_at,now()),
          heartbeat_at=now(),progress=$3,ingest_cursor=$4::jsonb,result=$5,
          finished_at=CASE WHEN $6 THEN now() END WHERE id=$1
    """,
        row["id"],
        "error" if error else "done" if finished else "running",
        progress,
        None if finished else json.dumps(cursor),
        text,
        finished,
    )
    return row, progress, text, notify, bool(error)


async def run(pool, env, services, body):
    request_id = UUID(body["request_id"]) if body.get("request_id") else None
    owner = int(env.OWNER_CHAT_ID)
    if provider := scoped_provider():
        provider.request_limit = 38
    with archive.bind(pool):
        async with pool.acquire() as conn, conn.transaction():
            result = await _step(conn, owner, services, request_id)
        if not result:
            return None
        row, progress, text, notify, failed = result
        uid = row["user_id"]
        message_id = row["status_message_id"]
        chat_id = row["status_chat_id"] or uid
        if progress:
            if message_id and progress != row["progress"]:
                await _notify(
                    services,
                    "editMessageText",
                    chat_id=chat_id,
                    message_id=message_id,
                    text="⏳ GTOW 手牌同步\n" + progress,
                )
            elif not message_id:
                msg = await _notify(services, "sendMessage", chat_id=uid, text="⏳ " + progress)
                if msg and msg.get("message_id"):
                    await pool.execute(
                        "UPDATE gtow_ingest_requests SET status_chat_id=$2,status_message_id=$3 "
                        "WHERE id=$1 AND status='running'",
                        row["id"],
                        uid,
                        msg["message_id"],
                    )
            return {"kind": "ingest", "request_id": str(row["id"])}
        if message_id:
            await _notify(services, "deleteMessage", chat_id=chat_id, message_id=message_id)
        if notify:
            icon = "❌" if failed else "✅"
            await _notify(services, "sendMessage", chat_id=uid, text=f"{icon} GTOW 手牌同步\n{text}")
            if not failed:
                try:
                    await _report(pool, services, uid)
                except Exception as exc:
                    print("Session review unavailable", type(exc).__name__)
        if await pool.fetchval(
            "SELECT EXISTS(SELECT 1 FROM gtow_ingest_requests WHERE status='pending')"
        ):
            return {"kind": "ingest"}
