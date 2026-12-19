"""Orchestrate Live imports, grading, drill selection and session persistence."""

from __future__ import annotations

import hashlib
import json
import logging
import os
from datetime import datetime, timezone

from src.hands.card_display import cards_to_emoji
from src.ledger.action_bias import LOSSY_MIN_BB
from src.live.parser import parse_block
from src.live.report import (
    PER_PAGE,
    _display_taken_label,
    _failure_help,
    _repair_explanation,
    severity,
    telegram_menu,
)
from src.live.shorthand import missing_hero_stack, split_batch
from src.solver.tree_policy import (
    SINGLE_SIZE_GAMETYPE,
    UnsupportedSolutionSize,
    select_hand_size,
    supports_single_size,
)
from src.training.queue_feed import enqueue_live_candidates, remove_source_hand
from src.training.queue_solver import drill_url_for

from .decisions import _boards_str, build_hand_rows
from .grading import find_ghost, grade_hand_with_escalation, hero_folded_postflop

log = logging.getLogger(__name__)

LIVE_HAND_COLS = [
    "gtow_hand_id", "played_at", "site", "position", "hero_hand", "boards",
    "pot_type", "total_players", "preflop_depth_bb", "total_ev_loss_bb",
    "source", "raw_text", "parsed_json", "intent_tag",
]
LIVE_DEC_COLS = [
    "gtow_hand_id", "street", "decision_idx", "source", "grader",
    "depth_band", "position", "pot_type", "facing",
    "taken_code", "best_code", "ev_loss_bb", "taken_freq",
    "strategy_context",
    "gametype", "confidence", "approx_flags", "excluded", "played_at",
    # taxonomy columns (same set backfill_spots maintains for online rows)
    "spot_category", "spot_leaf", "spot_keys", "hero_cat", "villain_cat",
    "ip_oop", "flop_seq", "turn_seq", "eff_stack", "board_suit",
    "discarded", "limp_origin",
]


# ── drill queue ──────────────────────────────────────────────────────────────
def select_queue_items(all_dec_rows: list[dict]) -> list[dict]:
    """Deviated decisions (EV loss >= LOSSY_MIN_BB, scored, not limp/discarded)
    grouped by spot_leaf + depth scope → one queue item per training band."""
    from src.ledger.spot_naming import drill_depth_scope

    from src.training.queue_sources import entry_key

    seen = set()
    by_leaf: dict[tuple[str, str], dict] = {}
    for d in all_dec_rows:
        if d.get("gametype") == SINGLE_SIZE_GAMETYPE:
            continue  # One-off MCP analysis has no matching Trainer queue.
        ev = d.get("ev_loss_bb")
        if (ev is None or ev < LOSSY_MIN_BB or d["excluded"]
                or d["discarded"] or d["limp_origin"]):
            continue
        if float(d.get("confidence", 1.0) or 0.0) < 0.8:
            continue
        source = {"hand_id": d["gtow_hand_id"], "street": d["street"],
                  "decision_idx": d.get("decision_idx"), "ev_loss_bb": ev, "src": "live"}
        identity = entry_key(source)
        if identity in seen:
            continue
        seen.add(identity)
        url = drill_url_for(d)
        depth_scope = drill_depth_scope({**d, "drill_url": url})
        key = (d["spot_leaf"], depth_scope)
        it = by_leaf.get(key)
        if it is None:
            it = by_leaf[key] = {
                "spot_leaf": d["spot_leaf"], "spot_category": d["spot_category"],
                "drill_url": url, "label": spot_label_zh({**d, "drill_url": url}),
                "depth_scope": depth_scope,
                "source_hands": [], "total_ev_loss_bb": 0.0,
                "kind": "drill", "added_by": "auto", "source": "live"}
        elif not it.get("drill_url"):
            # A leaf may have several source hands.  Keep looking after an
            # unresolvable first hand so a later faithful custom spot can own
            # the shared drill button.
            it["drill_url"] = url
        it["source_hands"].append(source)
        it["total_ev_loss_bb"] = round(it["total_ev_loss_bb"] + ev, 4)
    return sorted(by_leaf.values(), key=lambda x: -x["total_ev_loss_bb"])


def spot_label_zh(dec: dict) -> str:
    from src.ledger.spot_naming import compact_spot_name
    from src.training.queue_sources import training_scope_for_decision
    return compact_spot_name({**dec, "hero_pos": dec.get("position"),
                              "depth_scope": training_scope_for_decision(dec)})



async def open_drill_queue_id(conn, item: dict) -> int | None:
    """Resolve the open queue row for this exact action line + depth scope."""
    from src.ledger.spot_naming import drill_depth_scope

    return await conn.fetchval(
        "SELECT id FROM drill_queue WHERE spot_leaf=$1 AND depth_scope=$2 "
        "AND kind='drill' AND status IN ('pending','prescribed') "
        "ORDER BY (status='pending') DESC, last_added DESC LIMIT 1",
        item["spot_leaf"], drill_depth_scope(item))


# ── DB upserts ───────────────────────────────────────────────────────────────
def _upsert_sql(table: str, cols: list[str], conflict: str) -> str:
    ph = ", ".join(f"${i+1}" for i in range(len(cols)))
    keys = [c.strip() for c in conflict.split(",")]
    upd = ", ".join(f"{c}=EXCLUDED.{c}" for c in cols if c not in keys)
    return (f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({ph}) "
            f"ON CONFLICT (user_id, {conflict}) DO UPDATE SET {upd}")


_HAND_UPSERT = _upsert_sql("ledger_hands", LIVE_HAND_COLS, "gtow_hand_id")
_DECISION_UPSERT = _upsert_sql("ledger_decisions", LIVE_DEC_COLS, "gtow_hand_id, street, decision_idx")


async def load_live_hand(pool, hand_id: str) -> tuple[str, dict]:
    """Reuse the recorded hand for coaching and Study. Never reparse the raw echo."""
    from .report import decode_parsed_hand

    row = await pool.fetchrow(
        "SELECT raw_text, parsed_json FROM ledger_hands "
        "WHERE gtow_hand_id=$1 AND source='live'",
        hand_id,
    )
    return (row["raw_text"], decode_parsed_hand(row["parsed_json"])) if row else ("", {})


async def write_hand(conn, hand_row: dict, dec_rows: list[dict]):
    await conn.execute(_HAND_UPSERT, *(hand_row.get(c) for c in LIVE_HAND_COLS))
    if dec_rows:
        values = [[json.dumps(row[c]) if c in {"spot_keys", "approx_flags"} else row.get(c)
                   for c in LIVE_DEC_COLS] for row in dec_rows]
        await conn.executemany(_DECISION_UPSERT, values)


def hand_id_for(block: str, date_str: str) -> str:
    return f"live:{date_str}:{hashlib.sha1(block.strip().encode()).hexdigest()[:10]}"


def process_batch(text: str, date_str: str | None = None,
                  progress=print, *, create_response=None, solution_size: str | None = None, _allow_parallel: bool = True) -> dict:
    """Parse + validate + grade a batch. Pure of DB — returns the full result."""
    date_str = date_str or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    blocks = split_batch(text)
    workers = max(1, min(int(os.getenv("LIVE_GRADE_WORKERS", "3")), 4))
    user_id = os.getenv("GTOW_USER_ID")
    total = len(blocks)
    if _allow_parallel and create_response is None and user_id and total > 1 and workers > 1:
        from concurrent.futures import ThreadPoolExecutor, as_completed

        from src.gtow.api import clear_user_token, set_user_token
        from src.gtow.credentials import request_credentials

        credentials = request_credentials(user_id=int(user_id))

        def run_one(index, block):
            set_user_token(credentials.access_token, credentials.client_id,
                           credentials.user_id)
            try:
                return _process_hand(block, index, total, date_str, lambda _: None, solution_size)
            finally:
                clear_user_token()

        with ThreadPoolExecutor(max_workers=min(workers, total)) as pool:
            jobs = [pool.submit(run_one, i, block) for i, block in enumerate(blocks, 1)]
            for count, job in enumerate(as_completed(jobs), 1):
                job.result()
                progress(f"[{count}/{total}] completed")
            hands = [job.result() for job in jobs]
    else:
        hands = [_process_hand(block, i, total, date_str, progress, solution_size, create_response)
                 for i, block in enumerate(blocks, 1)]
    return _summarize_session({"date": date_str, "hands": hands})


def process_live_hand(batch: dict, index: int, *, create_response) -> dict:
    """Grade the requested zero-based block without mutating shared batch state."""
    blocks = batch["blocks"]
    if type(index) is not int or not 0 <= index < len(blocks):
        raise IndexError("Invalid live hand index")
    return _process_hand(
        blocks[index], index + 1, len(blocks), batch["date"],
        progress=lambda _: None, solution_size=None, create_response=create_response,
    )


def summarize_live_batch(batch: dict) -> dict:
    """Restore submission order only after each block has exactly one result."""
    total = len(batch["blocks"])
    hands = batch["hands"]
    if len(hands) != total or any(type(hand.get("idx")) is not int for hand in hands):
        raise ValueError("Missing or invalid live hand numbers")
    ordered = sorted(hands, key=lambda hand: hand["idx"])
    if any(hand["idx"] != i for i, hand in enumerate(ordered, 1)):
        raise ValueError("Duplicate or out-of-range live hand numbers")
    return _summarize_session({"date": batch["date"], "hands": ordered})


def _process_hand(block, i, total, date_str, progress, solution_size, create_response=None):
    """Grade one hand. Only the owning session builds queue candidates."""
    from src.hands.validator import validate_hand

    progress(f"[{i}/{total}] parsing...")
    entry = {"idx": i, "raw": block, "hand_id": None, "ok": False,
             "error": None, "echo": None, "decisions": [],
             "validation_soft": [], "repairs": []}
    hand = parse_block(block, create_response=create_response) if create_response else parse_block(block)
    if hand is None or hand.get("_refused"):
        entry["error"] = "parse_failed" if hand is None else "parse_refused"
        entry["refusal"] = list((hand or {}).get("_refused") or [])
        return entry
    if supports_single_size(hand) and missing_hero_stack(block, hand):
        entry["error"] = "missing_hero_stack"
        return entry
    if solution_size is not None:
        hand = {**hand, "solution_size": solution_size}
    if select_hand_size(hand) == "single":
        hand["solution_size"] = "single"
    repairs = list(hand.pop("_repairs", []))
    ghost = find_ghost(hand)
    if ghost and not hero_folded_postflop(hand):
        entry["error"] = "parse_inconsistent"
        entry["validation_hard"] = [
            f"{ghost} preflop 未棄牌但翻牌後從未行動 — 動作歸屬解析不一致，請人工確認"]
        return entry
    entry["repairs"] = repairs
    rep = validate_hand(hand)
    if not rep.ok:
        entry["error"] = "validation_failed"
        entry["validation_hard"] = [iss.message for iss in rep.hard]
        return entry
    entry["validation_soft"] = [iss.message for iss in rep.soft]

    hand_id = hand_id_for(block, date_str)
    base_dt = datetime.fromisoformat(f"{date_str}T12:00:00+00:00")
    played_at = base_dt.replace(minute=i % 60)
    entry["hand_id"] = hand_id
    boards = _boards_str(hand)
    entry["echo"] = (f"{hand.get('hero_position')} {cards_to_emoji(hand.get('hero_hand'))} "
                     f"{hand.get('effective_bb')}bb · {hand.get('preflop_actions')}"
                     + (f" · {cards_to_emoji(boards)}" if boards else ""))

    progress(f"[{i}/{total}] grading {cards_to_emoji(hand.get('hero_hand'))} "
             f"{hand.get('hero_position')}...")
    # Only omitted preflop sizing has a solver proxy. Keep other uncertain lines ungraded.
    if any(not (flag.startswith("preflop:") and flag.endswith(":size_missing"))
           for flag in hand.get("_parse_flags") or []):
        devmap, traces = {}, {}
    else:
        try:
            devmap, traces = grade_hand_with_escalation(hand)
        except UnsupportedSolutionSize as exc:
            entry["error"] = "unsupported_solution"
            entry["validation_hard"] = [str(exc)]
            return entry
        except Exception as e:
            entry["error"] = f"grading_failed: {e}"
            return entry
    if repairs:
        hand["_repairs"] = repairs   # audit trail into ledger parsed_json
    if hand.get("_multiway_projection"):
        entry["multiway_projection"] = hand["_multiway_projection"]
    attempts = max(traces.values(), key=len, default=[])
    entry["depth_escalation"] = {
        "attempted": bool(attempts),
        "depth_bb": int(attempts[-1]["depth_bb"]) if attempts else None,
        "attempted_depths_bb": [step["depth_bb"] for step in attempts],
        "failed": any(trace[-1]["status"] == "failed" for trace in traces.values()),
    }
    if hand.get("_icm_params"):
        icm = hand["_icm_params"]
        entry["icm_resolution"] = {key: icm.get(key) for key in (
            "gametype", "depth", "stacks", "approximation_note",
            "user_stacks", "solver_stacks", "solver_average_bb",
        )}
    hand_row, dec_rows = build_hand_rows(hand, hand_id, played_at, block, devmap, traces)
    entry["ok"] = True
    entry["hand_row"] = hand_row
    for d in dec_rows:
        dev = d.pop("_dev")
        spot = d.pop("_spot")
        graded = dev is not None and not dev.get("ungraded")
        flags = d["approx_flags"]
        details = dict(f.split(":", 1) for f in flags if ":" in f)
        reason = details.get("unsolved") or next(
            (r for r in ("parse_uncertain", "off_tree_action", "no_ev") if r in flags), None)
        disp = {"street": d["street"], "idx": d["decision_idx"],
                "leaf": d["spot_leaf"],
                "ev_loss": None if "single_stack_approximation" in flags else d["ev_loss_bb"],
                "severity": ("❌" if reason == "off_tree_action" else
                             severity(d["ev_loss_bb"] if not d["excluded"] else None)),
                "taken": d["taken_code"], "best": d["best_code"],
                "taken_label": (_display_taken_label(dev, spot) if graded else
                                {"F": "Fold", "C": "Call", "X": "Check"}.get(d["taken_code"])),
                "best_label": dev.get("gto_action_label") if graded else None,
                "gto_freq": dev.get("gto_freq") if graded else None,
                "taken_freq": d.get("taken_freq") if graded else None,
                "ungraded_reason": reason,
                "discarded": d["discarded"], "limp_origin": d["limp_origin"],
                "one_caller_approx": "cold_callers_reduced_one" in flags,
                "depth_escalation_failed": "depth_escalation_failed" in flags}
        for field in ("depth_escalated", "depth_escalation_offrange"):
            disp[field] = int(details[field]) if field in details else None
        entry["decisions"].append(disp)
    entry["dec_rows"] = dec_rows
    try:
        from src.gtow.solution_url import build_last_hero_hand_url
        entry["review_url"] = build_last_hero_hand_url(
            hand, dec_rows)
        if hand.get("tournament_type") == "icm":
            entry["review_urls"] = build_icm_review_urls(hand, dec_rows,
                _builder=build_last_hero_hand_url)
    except Exception:
        log.debug("live review_url generation failed for %s", hand_id,
                  exc_info=True)
        entry["review_url"] = None
    return entry


def build_icm_review_urls(hand: dict, decisions: list[dict], *,
                          _builder=None) -> dict:
    """Link the last preflop and last queryable postflop graded hero nodes."""
    if _builder is None:
        from src.gtow.solution_url import build_last_hero_hand_url
        _builder = build_last_hero_hand_url
    from src.gtow.solution_url import review_candidates
    candidates = review_candidates(hand, decisions)
    urls: dict = {}
    preflop = [d for d in candidates if d["street"] == "preflop"]
    if preflop:
        url = _builder(hand, preflop)
        if url:
            urls["preflop"] = url
    for decision in candidates:
        if decision["street"] == "preflop":
            continue
        url = _builder(hand, [decision])
        if url:
            urls["postflop"] = {"street": decision["street"], "url": url}
            break
    return urls


def _summarize_session(result: dict) -> dict:
    """Aggregate once after import or resend, including older display-only sessions."""
    hands = result["hands"]
    rows = [row for hand in hands if hand.get("ok") for row in hand.get("dec_rows") or []]
    graded = mistakes = decisions = 0
    for hand in hands:
        if not hand.get("ok"):
            continue
        display = hand["decisions"]
        decisions += len(display)
        graded += _graded_count(hand)
        mistakes += sum(d.get("ev_loss") is not None and d["ev_loss"] >= LOSSY_MIN_BB
                        and not d.get("discarded") for d in display)
    result["totals"] = {
        "hands": len(hands), "decisions": decisions, "graded": graded,
        "mistakes": mistakes,
        "parse_failed": sum(not h.get("ok") and h.get("error") != "unsupported_solution"
                            and not str(h.get("error")).startswith("grading_failed")
                            for h in hands),
    }
    result["queue"] = select_queue_items(rows)
    return result


def splice_hand(result: dict, hand_idx: int, new_entry: dict) -> dict:
    """Keep the hand number and rebuild totals and practice items after a resend."""
    new_entry = dict(new_entry)
    new_entry["idx"] = result["hands"][hand_idx]["idx"]
    result["hands"][hand_idx] = new_entry
    return _summarize_session(result)


async def _enqueue_report_drills(conn, items: list[dict]) -> None:
    """Attach open queue ids so report buttons use the same drill menu as /queue."""
    await enqueue_live_candidates(conn, items)
    for item in items:
        if item.get("promoted"):
            item["queue_id"] = await open_drill_queue_id(conn, item)


async def persist(conn, result: dict) -> None:
    for entry in result["hands"]:
        if entry.get("ok"):
            await write_hand(conn, entry["hand_row"], entry["dec_rows"])
    await _enqueue_report_drills(conn, result["queue"])


def process_resend_block(block: str, date_str: str | None = None, *, create_response=None) -> dict:
    """Parse/grade one corrected live hand block. Pure of DB.

    A failed replacement is returned as a display-shaped failed hand and must be
    reported without mutating the old ledger/session/queue footprint.
    """
    single = process_batch(block, date_str, create_response=create_response)
    if single.get("hands"):
        return single["hands"][0]
    return {
        "idx": 1, "ok": False, "hand_id": None, "error": "parse_failed",
        "refusal": ["空白或無法辨識"], "decisions": [],
        "repairs": [], "raw": block,
    }


def _graded_count(entry: dict, *, ledger_only=False) -> int:
    """Use authoritative ledger rows when present, including excluded hands."""
    if not entry.get("ok"):
        return 0
    rows = entry.get("dec_rows") or []
    if rows or ledger_only:
        return sum(not row.get("excluded") and row.get("ev_loss_bb") is not None for row in rows)
    return sum(d.get("ev_loss") is not None for d in entry.get("decisions", []))


def _has_single_review(entry: dict) -> bool:
    """An explicit stack correction can replace a grade without counting as one."""
    return any(
        row.get("ev_loss_bb") is not None
        and row.get("gametype") == SINGLE_SIZE_GAMETYPE
        and set(row.get("approx_flags") or ()) == {
            "chipev_grading", "live_phase_unknown", "single_stack_approximation"}
        for row in entry.get("dec_rows") or ()
    )


def resend_entry_can_replace(old_entry: dict, new_entry: dict) -> bool:
    """Protect both scored decisions and solved stack approximations."""
    return bool(new_entry.get("ok") and (
        _graded_count(new_entry, ledger_only=True) or _has_single_review(new_entry)
        or not (_graded_count(old_entry) or _has_single_review(old_entry))))


def resend_failure_message(hand_idx: int, entry: dict) -> str:
    """Owner-facing message for a failed corrected block; no DB changes made."""
    if entry.get("ok") and not _graded_count(entry, ledger_only=True):
        title = "沒有可評分決策"
        help_text = "這次重傳雖然可解析，但沒有任何可入帳的已評分決策；原本的 ledger / queue / session 已保留不變。"
    else:
        title, help_text = _failure_help({**entry, "idx": hand_idx + 1})
    bits = [f"⚠️ Hand {hand_idx + 1} 重傳未套用：{title}", help_text]
    repairs = entry.get("repairs") or []
    if repairs:
        bits.append("校正：" + "；".join(_repair_explanation(str(r)) for r in repairs))
    return "\n".join(bits)


async def overwrite_hand(conn, session_id: int, hand_idx: int,
                         new_entry: dict) -> dict:
    """Atomically overwrite one hand's ledger/queue/session footprint.

    ``new_entry`` must already be parsed/graded off the event loop. Failed
    replacements and ungraded replacements of graded hands are non-destructive.
    """
    if not new_entry.get("ok"):
        return {"ok": False, "error": "replacement_failed", "entry": new_entry}

    async with conn.transaction():
        session = await load_session(conn, session_id, for_update=True)
        if not session:
            return {"ok": False, "error": "session_missing", "entry": new_entry}

        result = session["result"]
        old = result["hands"][hand_idx]
        if not resend_entry_can_replace(old, new_entry):
            return {"ok": False, "error": "replacement_failed", "entry": new_entry}
        old_hand_id = old.get("hand_id")

        if old_hand_id:
            await conn.execute(
                "DELETE FROM ledger_decisions WHERE gtow_hand_id=$1",
                old_hand_id)
            await conn.execute(
                "DELETE FROM ledger_hands WHERE gtow_hand_id=$1",
                old_hand_id)
            await remove_source_hand(conn, old_hand_id)

        await write_hand(conn, new_entry["hand_row"], new_entry["dec_rows"])

        result = splice_hand(result, hand_idx, new_entry)
        await _enqueue_report_drills(conn, result["queue"])
        page = hand_idx // PER_PAGE
        result["telegram_menu"] = telegram_menu(result, session_id)
        await conn.execute(
            "UPDATE live_sessions SET result_json=$2, page=$3 WHERE id=$1",
            session_id, report_json(result), page)

        return {"ok": True, "session": session, "result": result, "page": page}


async def save_session(conn, session_key: str, chat_id: int,
                       result: dict) -> int:
    """Insert/replace a live session; returns its id. Idempotent on key."""
    result.pop("telegram_menu", None)
    session_id = await conn.fetchval(
        "INSERT INTO live_sessions (session_key, chat_id, result_json) "
        "VALUES ($1, $2, $3) "
        "ON CONFLICT (user_id, session_key) DO UPDATE SET "
        "result_json = EXCLUDED.result_json, chat_id = EXCLUDED.chat_id "
        "RETURNING id",
        session_key, chat_id, report_json(result))
    await cache_telegram_menu(conn, session_id, chat_id, result)
    return session_id


async def cache_telegram_menu(conn, session_id: int, chat_id: int, result: dict) -> None:
    """Use the assigned session ID for callbacks and never overwrite a concurrent correction."""
    menu = telegram_menu(result, session_id)
    await conn.execute(
        """UPDATE live_sessions SET result_json=jsonb_set(result_json, '{telegram_menu}', $4::jsonb)
           WHERE id=$1 AND chat_id=$2 AND result_json=$3::jsonb""",
        session_id, chat_id, report_json(result), report_json(menu))
    result["telegram_menu"] = menu


async def set_session_message(conn, session_id: int, message_id: int) -> None:
    await conn.execute(
        "UPDATE live_sessions SET message_id=$2 WHERE id=$1",
        session_id, message_id)


async def list_recent_sessions(conn, chat_id: int, limit: int = 8) -> list[dict]:
    """The index needs only dates and counts, never full hands or solver evidence."""
    rows = await conn.fetch(
        """SELECT id, created_at, result_json->>'date' AS date,
                  COALESCE(NULLIF((result_json #>> '{totals,hands}')::int, 0),
                           jsonb_array_length(result_json->'hands'), 0) AS hands,
                  COALESCE((result_json #>> '{totals,mistakes}')::int, 0) AS mistakes
           FROM live_sessions WHERE chat_id=$1 ORDER BY created_at DESC LIMIT $2""",
        chat_id, max(1, min(int(limit), 20)))
    return [dict(row) for row in rows]


async def load_session(conn, session_id: int, *, for_update: bool = False) -> dict | None:
    sql = "SELECT id, chat_id, message_id, result_json FROM live_sessions WHERE id=$1"
    row = await conn.fetchrow(sql + (" FOR UPDATE" if for_update else ""), session_id)
    return _session_from_row(row)


async def set_session_page(conn, session_id: int, chat_id: int, page: int) -> dict | None:
    """Change only page and render the latest saved report for this chat."""
    row = await conn.fetchrow(
        """UPDATE live_sessions SET page=$3 WHERE id=$1 AND chat_id=$2
           RETURNING id, chat_id, result_json""", session_id, chat_id, page)
    return _session_from_row(row)


def _session_from_row(row):
    if not row:
        return None
    session = dict(row)
    raw = session.pop("result_json")
    session["result"] = raw if isinstance(raw, dict) else json.loads(raw)
    return session


def report_json(result: dict) -> str:
    return json.dumps(result, ensure_ascii=False, default=str)
