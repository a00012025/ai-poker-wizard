"""Telegram practice queue cards and callback navigation."""
from __future__ import annotations

from html import escape

from src.ledger.spot_naming import compact_spot_name, telegram_bias_summary
from src.training.queue_sources import QUEUE_SOURCE_HANDS_PER_LINK, gtow_analyze_hands_urls
from src.training.trainer_url import apply_trainer_defaults

QUEUE_PAGE_SIZE = 10
QUEUE_SOURCE_PAGE_SIZE = 8


def _action(text, data):
    return {"text": text, "callback_data": data}


def _pagination(page, total, size):
    pages = max(1, (total + size - 1) // size)
    return max(0, min(int(page), pages - 1)), pages


def _navigate(buttons, page, pages, callback):
    if pages > 1:
        buttons.append([
            _action(label, callback(target))
            for label, target in (("⬅ 上一頁", page - 1), ("下一頁 ➡", page + 1))
            if 0 <= target < pages
        ])


def _queue_payload(rows, *, page=0, total=None):
    total = len(rows) if total is None else int(total)
    if total <= 0:
        return "📥 練習佇列已清空 — 沒有待練的行動線。", []
    page, pages = _pagination(page, total, QUEUE_PAGE_SIZE)
    suffix = f"，第 {page + 1}/{pages} 頁" if pages > 1 else ""
    lines = [f"📥 <b>練習佇列</b>（{total} 項{suffix}）", ""]
    buttons = []
    for i, row in enumerate(rows, page * QUEUE_PAGE_SIZE + 1):
        qid = row["id"]
        status = "（本週課表內）" if row["status"] == "prescribed" else ""
        sources = _action(f"📚 {i} 來源", f"qsrc:{qid}")
        complete = f"qcl:{qid}:{page}"
        if row["kind"] == "review":
            label = row["label"] or row["spot_leaf"]
            lines.append(f"🔍 {i}. {escape(label)}{status}")
            links = []
            anchor = row.get("review_anchor_url")
            if anchor:
                street = (row.get("review_anchor_street") or "上游").title()
                links.append({"text": f"↩ {i} {street}", "url": anchor})
            if row["drill_url"]:
                text = f"💥 {i} 損失" if anchor else f"🔗 復盤 {i}"
                links.append({"text": text, "url": apply_trainer_defaults(row["drill_url"])})
            if anchor:
                buttons.append(links)
                links = []
            buttons.append([*links, sources, _action(f"✔ {i} 完成", complete),
                            _action(f"➕ {i} 加練", f"qex:{qid}")])
        else:
            ev = row["total_ev_loss_bb"] or 0
            manual = "（手動加入）" if row.get("added_by") == "manual" else ""
            lines.append(
                f"🎯 {i}. {escape(compact_spot_name(row))} — 來自 {row['n_sources']} 手，"
                f"累計損失 {ev:.1f}bb{status}{manual}"
            )
            if bias := telegram_bias_summary(row):
                lines.append(f"   ↳ {escape(bias)}")
            buttons.append([
                _action(f"🎯 詳細／練習 {i}", f"qdet:{qid}:{page}"), sources,
                _action(f"✔ {i} 完成", f"{complete}:completed"),
            ])
    _navigate(buttons, page, pages, lambda p: f"qpg:{p}")
    return "\n".join(lines), buttons


def _live_source_label(source):
    from src.training.queue_feed import TPE

    played = source.get("played_at")
    if hasattr(played, "astimezone"):
        played = played.astimezone(TPE)
    date = played.strftime("%-m/%-d") if hasattr(played, "strftime") else "線下"
    detail = " ".join(filter(None, (date, source.get("position"), source.get("hero_hand"))))
    return f"🎴 {detail} · 損失 {float(source.get('ev_loss_bb') or 0):.1f}bb"[:60]


def _queue_source_payload(queue_id, label, sources, *, page=0, queue_page=0, kind="drill"):
    online = [s["hand_id"] for s in sources if s.get("source") == "online"]
    live = [s for s in sources if s.get("source") == "live"]
    missing = sum(s.get("source") == "missing" for s in sources)
    urls = gtow_analyze_hands_urls(online)
    total = len(urls) + len(live)
    page, pages = _pagination(page, total, QUEUE_SOURCE_PAGE_SIZE)
    buttons = []
    start = page * QUEUE_SOURCE_PAGE_SIZE
    for index in range(start, min(total, start + QUEUE_SOURCE_PAGE_SIZE)):
        if index < len(urls):
            url, chunk = urls[index]
            first = index * QUEUE_SOURCE_HANDS_PER_LINK + 1
            group = (f"（{len(chunk)}）" if len(urls) == 1 else
                     f" {first}–{first + len(chunk) - 1} / {len(online)}")
            buttons.append([{"text": f"🌐 線上實際牌局{group}", "url": url}])
        else:
            source = live[index - len(urls)]
            data = f"qraw:{queue_id}:{page}:{queue_page}:{source['hand_id']}"
            buttons.append([_action(_live_source_label(source), data)])

    heading = "📚 <b>來源牌局</b>"
    if pages > 1:
        heading += f"（第 {page + 1}/{pages} 頁）"
    counts = f"線上 {len(online)} 手、線下 {len(live)} 手"
    if missing:
        counts += f"、缺資料 {missing} 手"
    html = (
        f"{heading}\n{escape(label or str(queue_id))}\n"
        f"{counts}\n線上以實際來源牌局分組；線下保留原始紀錄。"
    )
    if online:
        html += (
            "\n線上只列這個項目的實際來源牌局，"
            f"每組最多 {QUEUE_SOURCE_HANDS_PER_LINK} 手。"
        )
    _navigate(buttons, page, pages, lambda p: f"qsrc:{queue_id}:{p}:{queue_page}")
    back = (_action("⬅ 返回練習詳情", f"qdet:{queue_id}:{queue_page}") if kind == "drill"
            else _action("⬅ 返回 Queue", f"qpg:{queue_page}"))
    buttons.append([back])
    return html, buttons


def _drill_actions(qid, page, *, split=False):
    return [
        [_action("🔄 重試／更新成績" if split else "🔄 更新成績", f"qdst:{qid}:{page}"),
         _action("📚 來源牌局", f"qsrc:{qid}:0:{page}")],
        [_action("✔ 手動完成" if split else "✔ 完成", f"qcl:{qid}:{page}:completed"),
         _action("⬅ 返回 Queue", f"qpg:{page}")],
    ]


def _gtow_drill_lifetime_html(binding, lifetime) -> str:
    """Shared GTOW Drill identity and lifetime record for queue and hand review."""
    link_state = "剛建立" if binding.created else "已連結既有"
    score = f"{lifetime.gto_score * 100:.1f}%" if lifetime.total_hands else "—"
    return (
        f"• {link_state}：{escape(binding.name)}\n"
        f"• 歷史累計：{lifetime.total_hands} hands / "
        f"{lifetime.played_moves} decisions\n"
        f"• 歷史 Score：{score}\n"
        f"• 歷史 EV loss：{lifetime.total_ev_loss_bb:.2f}bb\n"
    )


def _queue_drill_detail_payload(
    item: dict, binding, lifetime, attempt, *, page: int = 0,
    refreshed_at: str | None = None,
) -> tuple[str, list[list[dict]]]:
    """Render one queue prescription after its GTOW Drill is ensured."""
    from src.training.plan_scheduler import drill_attempt_passed, drill_targets

    label = compact_spot_name(item)
    bias = telegram_bias_summary(item)
    bias_line = f"• {escape(bias)}\n" if bias else ""
    target_hands, target_score = drill_targets(item)
    passed = drill_attempt_passed(item, attempt)
    attempt_score = f"{attempt.gto_score * 100:.1f}%" if attempt.total_hands else "—"
    status = "✅ 本次 Drill 已達標" if passed else "⏳ 尚未達標"
    refresh_line = f"• 🔄 成績已更新：{escape(refreshed_at)}\n" if refreshed_at else ""
    html = (
        f"🎯 <b>{escape(label)}</b>\n\n"
        f"<b>處方來源</b>\n"
        f"• 來自 {int(item.get('n_sources') or 0)} 手真實對局\n"
        f"• 累計 EV loss：{float(item.get('total_ev_loss_bb') or 0):.1f}bb\n\n"
        f"{bias_line}"
        f"<b>GTOW Drill</b>\n"
        f"{_gtow_drill_lifetime_html(binding, lifetime)}\n"
        f"<b>本次處方</b>\n"
        f"• {attempt.sessions} sessions · {attempt.total_hands}/{target_hands} hands"
        f" · {attempt.played_moves} decisions\n"
        f"• Score：{attempt_score}（目標 ≥{target_score * 100:.0f}%）\n"
        f"• EV loss：{attempt.total_ev_loss_bb:.2f}bb\n"
        f"{refresh_line}"
        f"• {status}\n\n"
        "門檻只用來標示是否達標；即使未達標，也可以隨時完成。"
    )
    start = {"text": "🎯 開始練習", "url": item["drill_url"]}
    return html, [[start], *_drill_actions(item["id"], page)]
