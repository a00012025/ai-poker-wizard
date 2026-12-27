"""Chat adapters for hand history, ledger and training queries."""

import logging
import json
from src.hands.card_display import cards_to_emoji

logger = logging.getLogger(__name__)


def tool_status(result: str) -> str:
    lowered = (result or "").lower()
    missing = (
        "找不到", "沒有 solver", "沒有已分析", "無法定位", "無法查詢",
        "查詢失敗", "error", "no solution", "沒有可用資料",
    )
    return "missing" if any(marker in lowered for marker in missing) else "ok"


def evaluate_hand(context: dict | None, args: dict) -> str:
    """Use the requested board, or the latest known street in this chat."""
    from src.hands.eval import evaluate

    hand = args.get("hand", "")
    board = args.get("board")
    if not board:
        states = (context or {}).get("street_states") or {}
        for street in ("river", "turn", "flop"):
            if board := (states.get(street) or {}).get("board"):
                break
    if not board:
        return "無法判斷牌型：沒有指定牌面，且當前沒有手牌 context。請提供 board 參數。"

    try:
        result = evaluate(hand, board)
    except (ValueError, KeyError) as exc:
        return f"無法判斷牌型：{exc}。請確認 hand 格式（如 AKo, Th8c）。"
    return f"{cards_to_emoji(hand)} 在 {cards_to_emoji(board)}: {result['full_label']}"


async def lookup_hand(db, chat_id: int, args: dict) -> str:
    """Look up a hand by ID from the user's history."""
    hand_id = args.get("hand_id", "")
    if not hand_id:
        return "錯誤：請提供 hand_id。"
    if not db:
        return "錯誤：資料庫未連接。"
    hand = await db.find_hand(chat_id, hand_id)
    if not hand:
        return f"找不到 Hand ID '{hand_id}' 的手牌記錄。"
    return json.dumps(hand, ensure_ascii=False)

async def query_ledger(db, fn_name: str, args: dict) -> str:
    """Execute the action-line ledger follow-up tools. Grounded, always with n."""
    if not db or not db.pool:
        return "暫時無法查詢帳本，請稍後再試"
    from src.ledger.service import query_ledger_summary, query_ledger_hands

    if fn_name == "query_ledger_summary":
        days = int(args["days"]) if args.get("days") else None
        s = await query_ledger_summary(
            db.pool,
            category=args.get("category"),
            hero_cat=args.get("hero_cat"),
            days=days,
        )
        if not s["n"]:
            return "帳本裡沒有符合條件的決策資料。"
        scope = f"（最近 {days} 天）" if days else "（全期）"
        lines = [
            f"📒 帳本 EV loss{scope}：{s['per100']:.2f} bb/100 決策 · "
            f"總損失 {s['total_bb']:.1f}bb · n={s['n']} · excluded {s['excluded_n']}"
        ]
        if s["top_spots"]:
            lines.append("\ntop 漏 EV 的 spot（EV 排序，帶 n）：")
            for i, t in enumerate(s["top_spots"][:5], 1):
                lines.append(
                    f"{i}. `{t['spot']}` -{t['total_bb']:.1f}bb "
                    f"（{t['per100']:.2f}bb/100, n={t['n']}）"
                )
        return "\n".join(lines)
    # query_ledger_hands
    hands = await query_ledger_hands(
        db.pool,
        category=args.get("category"),
        min_ev_loss=float(args.get("min_ev_loss", 0.5)),
        days=int(args["days"]) if args.get("days") else 90,
        limit=int(args.get("limit", 5)),
    )
    if not hands:
        return "帳本裡沒有符合條件的手牌。"
    lines = ["📒 符合的手牌（EV loss 排序）："]
    for h in hands:
        lines.append(
            f"· {h['played_at']} {cards_to_emoji(h['hero_hand'])} {h['position'] or ''} "
            f"{cards_to_emoji(h['boards'] or '')} — `{h['spot']}` -{h['ev_loss_bb']:.2f}bb "
            f"（{h['correctness']}）· [Analyze]({h['review_url']})"
        )
    return "\n".join(lines)


def render_training_plan(week: str, data: dict) -> str:
    """Pure renderer for the get_training_plan tool (scorecard data_json)."""
    lines = [f"🎯 本週訓練計畫（{week}）："]
    if data.get("headline"):
        lines.append(data["headline"])
    for i, f in enumerate(data.get("focus", []), 1):
        lines.append(f"\n重點 {i}: {f['desc']}")
        lines.append(
            f"  {f['per100']:.2f} bb/100 · n={f['n']} · `{f['spot_leaf']}`"
        )
        if f.get("drill_url"):
            lines.append(f"  → [GTOW Trainer 練這個]({f['drill_url']})")
    for r in data.get("readback") or []:
        if (
            r.get("current_per100") is not None
            and r.get("prescribed_per100") is not None
        ):
            lines.append(
                f"\n上週焦點 `{r['spot_leaf']}`：{r['prescribed_per100']:.1f} → "
                f"{r['current_per100']:.1f} bb/100（n={r['n']}，{r['note']}）"
            )
    dq = data.get("drill_queue") or []
    if dq:
        lines.append("\n📥 現場手牌練習佇列：")
        for q in dq:
            lines.append(
                f"· {q.get('label') or q.get('spot_leaf')}"
                f"（{q.get('n_sources', 1)} 手，漏 {(q.get('total_ev_loss_bb') or 0):.1f}bb）"
            )
    return "\n".join(lines)


def render_progress(scope: str, series: list[dict]) -> str:
    """Pure renderer for the get_progress tool: weekly EV-loss series with n.

    EV-weighted only (§7.3) and no single-week verdicts — skill trends are
    month-scale (§14.4), so the note replaces any ✅/⚠️ judgement."""
    lines = [f"📈 {scope} 每週 EV loss（bb/100 決策）："]
    for p in series:
        lines.append(f"  {p['week']}: {p['per100']:.2f} bb/100 (n={p['n']})")
    lines.append("")
    lines.append(
        "技能趨勢是月尺度：單週樣本波動大，連續 4 週同向才算訊號；"
        "不足 4 週先不下結論。"
    )
    return "\n".join(lines)

async def query_training(db, chat_id: int, fn_name: str, args: dict) -> str:
    """Training-loop tools over the ledger (EV-weighted, always with n).

    The frequency-era deviations tools (query_my_leaks / query_my_stats,
    deviation-rate trends) were retired per North Star §7.3 — weakness &
    stats questions route to query_ledger_summary instead."""
    if not db or not db.pool:
        return "暫時無法查詢你的資料，請稍後再試"

    try:
        if fn_name == "get_training_plan":
            from src.ledger.service import fetch_latest_scorecard

            row = await fetch_latest_scorecard(db.pool)
            if not row:
                return (
                    "本週訓練計畫還沒生成（每週日 21:00 自動產生）。"
                    "可以先用 query_ledger_summary 看目前最漏的 spot。"
                )
            return render_training_plan(row["week"], row["data"])

        if fn_name == "get_progress":
            from src.ledger.service import query_progress_series

            weeks = int(args.get("weeks", 8))
            series = await query_progress_series(
                db.pool,
                category=args.get("category"),
                spot_leaf=args.get("spot_leaf"),
                weeks=weeks,
            )
            if not series:
                return "沒有符合條件的決策資料。"
            scope = args.get("spot_leaf") or args.get("category") or "整體"
            return render_progress(scope, series)

        return "未知的工具名稱"

    except Exception as e:
        logger.warning("Training tool failed (%s)", type(e).__name__)
        return "暫時無法查詢你的資料，請稍後再試"
