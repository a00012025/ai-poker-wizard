"""Telegram practice queue cards and callback navigation."""
from __future__ import annotations

from html import escape

from src.ledger.spot_naming import compact_spot_name, telegram_bias_summary


def _action(text, data):
    return {"text": text, "callback_data": data}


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
