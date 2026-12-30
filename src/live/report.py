"""Build the Telegram report and navigation from current or archived live sessions."""

from __future__ import annotations

import json
import logging
import re
from html import escape, unescape
from urllib.parse import parse_qs, urlsplit

from src.gtow.solution_url import has_assumed_open
from src.ledger.action_bias import LOSSY_MIN_BB
from src.live.decisions import _recorded_size
from src.live.shorthand import _fmt_bb
from src.solver.strategy import normalize_hand_name

log = logging.getLogger(__name__)

SEV_MAJOR = 0.30             # bb: ❌ vs ⚠️ display split


def severity(ev_loss) -> str:
    if ev_loss is None:
        return "❓"
    if ev_loss >= SEV_MAJOR:
        return "❌"
    if ev_loss >= LOSSY_MIN_BB:
        return "⚠️"
    return "✅"


def _display_taken_label(dev: dict, spot: dict) -> str | None:
    """Show the actual amount even when the solver used a nearby size bucket."""
    return _replace_display_bb(dev.get("hero_action_label"), _recorded_size(spot))


def _replace_display_bb(label: str | None, requested) -> str | None:
    if not label or requested is None:
        return label
    actual = f"{_fmt_bb(float(requested))}bb"
    return re.sub(r"-?\d+(?:\.\d+)?\s*bb", actual, str(label), count=1,
                  flags=re.IGNORECASE)


def decode_parsed_hand(parsed) -> dict:
    """Read the stored hand from JSON text or a native JSONB value."""
    if isinstance(parsed, str):
        try:
            parsed = json.loads(parsed)
        except ValueError:
            return {}
    return parsed if isinstance(parsed, dict) else {}


def _persisted_actual_sizes(hand: dict) -> dict[tuple[str, int], float]:
    """Old reports persisted solver bucket labels. Recover the played sizes."""
    if not hand:
        return {}
    try:
        from src.ledger.spot_taxonomy import walk_spots_from_parsed
        return {
            (spot["street"], int(spot["decision_idx"])): size
            for spot in walk_spots_from_parsed(hand)
            if (size := _recorded_size(spot)) is not None
        }
    except Exception:
        log.debug("failed to recover persisted live action sizes", exc_info=True)
        return {}


def _repair_explanation(note: str) -> str:
    if note == "HU pot 動作歸屬修補":
        return "翻後 HU 動作歸屬校正：移除已棄牌玩家的 phantom 行動，並按兩人順序重排 check/bet/call"
    if note.startswith("矛盾重解析"):
        return "偵測到 preflop 存活玩家與翻後行動者不一致，已要求模型重判位置"
    if note.startswith("hero_hand "):
        return f"手牌字面校正（以你原文為準）：{note}"
    if note.startswith(("flop ", "turn ", "river ")):
        return f"牌面字面校正（以你原文為準）：{note}"
    return note


def _failure_help(h: dict) -> tuple[str, str]:
    why = h.get("error") or "?"
    extra = "；".join((h.get("refusal") or []) + (h.get("validation_hard") or []))
    if why == "missing_hero_stack":
        return "缺少 Hero 籌碼", "只讀到對手籌碼。請補上 Hero 的起手籌碼後重傳，例如 Hero CO has 30bb。"
    if why == "unsupported_solution":
        return "Single Size 無可用解", extra
    if why == "literal_conflict" and "條街" in extra:
        return (
            "街數對不起來",
            "我讀到的街數和解析模型輸出的街數不同；常見原因是「A x x」這種 check-through 街被模型跟下一行合併。請把 Flop / Turn / River 各自獨立一行，必要時補上對手位置。"
        )
    if why == "literal_conflict":
        return (
            "牌面字面值衝突",
            f"{extra or '原文牌面和解析牌面無法安全對齊'}。請重傳該手，補明 hero 手牌與每街牌面。"
        )
    if why == "parse_inconsistent":
        return (
            "動作歸屬矛盾",
            f"{extra or 'preflop 存活玩家與翻後行動者不一致'}。請重傳該手，明寫誰 call / fold，以及翻後每個動作屬於誰。"
        )
    if why == "validation_failed":
        return (
            "動作線不合法",
            f"{extra or '這條線不能重播成合法牌局'}。請檢查是否少寫 call/fold、位置，或有人 fold 後又行動。"
        )
    return (
        why,
        f"{extra or '模型沒有產生可評分的手牌'}。請用「Eff + 位置 + 手牌 + Flop/Turn/River」格式重傳該手。"
    )


PER_PAGE = 10

_POT_TYPE_ZH = {
    "single_raised": "SRP", "srp": "SRP", "limped": "limp",
    "iso": "ISO pot",
    "3bet": "3B Pot", "4bet": "4B Pot", "5bet": "5B Pot",
    "squeezed": "Squeeze Pot", "cold4bet": "4B Pot",
    "unopened": "",
}


def _pot_type_zh(pot_type: str | None) -> str:
    return _POT_TYPE_ZH.get(str(pot_type or "").lower(), str(pot_type or ""))


def _hand_severity(h: dict) -> str:
    sevs = [d["severity"] for d in h.get("decisions") or []
            if not d.get("discarded")]
    if "❌" in sevs:
        return "❌"
    if "⚠️" in sevs:
        return "⚠️"
    if any(d.get("ungraded_reason") for d in h.get("decisions") or []):
        return "❓"
    if "≈" in sevs:
        return "≈"
    if any(_zero_frequency_low_loss(d) for d in h.get("decisions") or []):
        return "☑️"
    return "✅"


def _report_hand(hand: dict) -> dict:
    """Fill missing display fields from older ledger rows without editing session data."""
    rows = {(r.get("street"), r.get("decision_idx")): r for r in hand.get("dec_rows") or []}
    if not rows or not hand.get("ok"):
        return hand
    decisions = []
    single = any("single_stack_approximation" in (r.get("approx_flags") or []) for r in rows.values())
    assumed = any(has_assumed_open(r) for r in rows.values())
    for d in hand["decisions"]:
        row = rows.get((d.get("street"), d.get("idx")), {})
        if (single or assumed) and row.get("ev_loss_bb") is not None and not d.get("ungraded_reason"):
            loss = row["ev_loss_bb"]
            d = dict(d, ev_loss=loss, severity=severity(loss))
        if (row.get("excluded") and "sizing_snap" in (row.get("approx_flags") or [])
                and row.get("ev_loss_bb") is not None and not d.get("ungraded_reason")):
            code = row.get("solver_action") or row.get("taken_code") or ""
            size = re.fullmatch(r"R(\d+(?:\.\d+)?)", code)
            d = dict(d, severity="≈", ev_loss=row["ev_loss_bb"],
                     solver_size=size[1] if size else None)
        if d.get("taken_freq") is None and row.get("taken_freq") is not None:
            d = dict(d, taken_freq=row["taken_freq"])
        if d.get("ungraded_reason") is None and "no_ev" in (row.get("approx_flags") or []):
            off_tree = d.get("taken_freq") is not None and float(d["taken_freq"]) == 0
            d = dict(d, ungraded_reason="off_tree_action" if off_tree else "no_ev",
                     severity="❌" if off_tree else "❓")
        decisions.append(d)
    return dict(hand, decisions=decisions, _single_review=single, _assumed_open=assumed)


def _zero_frequency_low_loss(d: dict) -> bool:
    """Surface rare, low-loss solver branches as information, not EV errors."""
    ev_loss = d.get("ev_loss")
    taken_freq = d.get("taken_freq")
    return (
        d.get("severity") != "≈"
        and ev_loss is not None
        and ev_loss < LOSSY_MIN_BB
        and d.get("taken") != d.get("best")
        and taken_freq is not None
        and float(taken_freq) <= 0.02
        and not d.get("discarded")
    )


def _hand_desc_line(h: dict, parsed: dict | None = None) -> str:
    if not h.get("ok"):
        title, _help = _failure_help(h)
        return f"<b>Hand {h['idx']}</b> · ❗ 無法評分：{escape(title)}"
    row = h.get("hand_row") or {}
    if parsed is None:
        parsed = decode_parsed_hand(row.get("parsed_json"))
    hand = normalize_hand_name(row.get("hero_hand") or "")
    pos = row.get("position") or ""
    depth = row.get("preflop_depth_bb")
    depth_s = f"{depth:g}bb" if depth else ""
    pot = _pot_type_zh(row.get("pot_type"))
    sev = _hand_severity(h)
    # For a preflop-only hand, name the pot at Hero's last decision.  Hero's
    # response 4-bet creates a 4-bet pot, but the reviewed spot was vs 3-bet.
    if not parsed.get("streets"):
        preflop = [d for d in h.get("dec_rows") or []
                   if d.get("street") == "preflop"]
        if preflop:
            last = max(preflop, key=lambda d: int(d.get("decision_idx") or 0))
            pot = {"vs3bet": "3B Pot", "vs4bet": "4B Pot",
                   "vsCold4bet": "4B Pot"}.get(last.get("spot_category"), pot)
    stage = ""
    if parsed.get("tournament_type") == "icm":
        phase = str(parsed.get("phase") or "")
        percent = parsed.get("players_remaining_percent")
        raw = h.get("raw") or row.get("raw_text") or ""
        if re.search(r"\bnear\s+bubble\b", raw, re.I) \
                and not re.search(r"\d+(?:\.\d+)?\s*%", raw):
            stage = f"ICM near bubble ({percent:g}%)" if percent else "ICM near bubble"
        elif phase:
            stage = f"ICM {phase}"
        elif percent:
            stage = f"ICM {percent:g}%"
        else:
            stage = "ICM"
    bits = [f"<b>Hand {h['idx']}</b>", f"{pos} {hand}".strip(), depth_s, pot, sev, stage]
    return " · ".join(b for b in bits if b)


def _page(hands: list, page: int, per_page: int) -> tuple[int, int, list]:
    if per_page <= 0:
        raise ValueError("per_page must be positive")
    pages = max(1, (len(hands) + per_page - 1) // per_page)
    page = max(0, min(page, pages - 1))
    return page, pages, hands[page * per_page:(page + 1) * per_page]


def _ungraded_line(first: dict) -> str:
    reason = first.get("ungraded_reason")
    if reason in {"no_ev", "off_tree_action"}:
        taken_freq = float(first.get("taken_freq") or 0)
        best = first.get("best_label") or first.get("best") or "?"
        best_freq = first.get("gto_freq") or 0.0
        taken = first.get("taken_label") or first.get("taken") or "?"
        marker = "❌" if reason == "off_tree_action" else "❓"
        detail = ("此動作不在這手牌的 solver 策略中；EV loss 無法可靠計算"
                  if reason == "off_tree_action"
                  else "solver 未提供 action EV，未計分")
        return (
            f"　{marker} {first['street']} {escape(str(taken))}"
            f"（GTO {taken_freq*100:.0f}%）→ 建議 {escape(str(best))}"
            f"（{best_freq*100:.0f}%）；{detail}")
    detail = {
        "no_solution": "solver 沒有此行動線的可用節點",
        "invalid_preflop_line": "翻前 Call 不在 solver 可用路線；已停止翻後評分",
        "not_graded": "此節點沒有可用評分",
        "parse_uncertain": "解析資訊不足，未納入評分",
        "multiway_unresolved": "多人池翻後無法可靠簡化",
        "multiway_structure_recast": (
            "多人池簡化會改變 pot class 或 Hero／對手角色"),
    }.get(reason, f"solver 未回傳可用結果（{reason}）")
    return f"　❓ {first['street']} 起未評分：{detail}"


def _report_lines(h: dict) -> list[str]:
    lines = []
    parsed = decode_parsed_hand((h.get("hand_row") or {}).get("parsed_json"))
    lines.append(_hand_desc_line(h, parsed))
    if not h.get("ok"):
        _title, help_text = _failure_help(h)
        lines.append(f"　{escape(help_text)}")
        return lines
    for repair in h.get("repairs") or []:
        lines.append(f"　校正：{escape(_repair_explanation(repair))}")
    if h.get("_assumed_open"):
        lines.append("　≈ 開池按 2bb 近似，僅供復盤，不計入統計。")
    if note := parsed.get("_single_stack_note"):
        lines.append(f"　{escape(note)} 這手不計入統計。")
    if h.get("multiway_projection"):
        lines.append(
            "　ℹ️ 翻後簡化："
            f"{escape(h['multiway_projection'].get('label') or '?')}")
    actual_sizes = None

    def played_action(decision):
        nonlocal actual_sizes
        code = decision.get("taken")
        label = decision.get("taken_label")
        if not label:
            return {"F": "Fold", "C": "Call", "X": "Check"}.get(code, code)
        if actual_sizes is None:
            actual_sizes = _persisted_actual_sizes(parsed)
        key = (decision["street"], int(decision.get("idx") or 0))
        return _replace_display_bb(label, actual_sizes.get(key))

    preflop_decisions = [d for d in h["decisions"] if d["street"] == "preflop"]
    if len(preflop_decisions) > 1:
        # Show the played line even when a later node cannot be graded.
        # A deviation-only report otherwise looks like Call replaced Fold.
        actions = [played_action(d) or "?" for d in preflop_decisions]
        lines.append(f"　preflop 實際動作：{escape(' → '.join(actions))}")
    offrange = [d for d in h["decisions"] if d.get("ungraded_reason") == "offrange"]
    for d in h["decisions"]:
        if d["ev_loss"] is None or d["discarded"]:
            continue
        low_loss = d["ev_loss"] < LOSSY_MIN_BB
        if low_loss and d["severity"] != "≈" and not _zero_frequency_low_loss(d):
            continue
        best = d["best_label"] or d["best"] or "?"
        freq = f"（{d['gto_freq']*100:.0f}%）" if d.get("gto_freq") else ""
        approx = (
            f"（於 {d['depth_escalated']}bb 近似）"
            if d.get("depth_escalated")
            else "（保留一位 caller 近似）" if d.get("one_caller_approx") else ""
        )
        taken = escape(played_action(d) or "?")
        if d["severity"] == "≈":
            size = f"，solver 用 {d['solver_size']}bb" if d.get("solver_size") else ""
            lines.append(
                f"　≈ {d['street']} {taken}（下注尺寸近似{size}）→ 建議 {escape(str(best))}{freq}"
                f" · 估算 EV 差 {d['ev_loss']:.2f}bb，不計分{approx}")
        elif low_loss:
            taken_freq = float(d["taken_freq"])
            marker = "ℹ️" if offrange and 0.0005 < taken_freq <= 0.01 else "☑️"
            precision = 0 if taken_freq <= 0.0005 else 1
            gap = " " if marker == "ℹ️" else ""
            lines.append(
                f"　{marker} {d['street']} {taken}（GTO {taken_freq*100:.{precision}f}%）"
                f"{gap}→ 建議 {escape(str(best))}{freq} · EV 差 {d['ev_loss']:.2f}bb{approx}")
        else:
            lines.append(f"　{d['severity']} {d['street']} {taken} → "
                     f"建議 {escape(str(best))}{freq} · 損失 {d['ev_loss']:.2f}bb{approx}")
    if offrange:
        first = offrange[0]
        lines.append(f"　❓ {first['street']} 起未評分：偏離 GTO 建議後，"
                 f"你的牌已在該線範圍外")
        for decision in offrange:
            if taken := played_action(decision):
                lines.append(f"　實際 {decision['street']} 動作 #{int(decision.get('idx') or 0) + 1}："
                         f"{escape(str(taken))}（未評分）")
        if any(d.get("depth_escalation_failed") for d in offrange):
            lines.append("　（升格評分失敗，保留原深度未評分）")
    else:
        for decision in h["decisions"]:
            if decision.get("ungraded_reason") and not decision.get("discarded"):
                lines.append(_ungraded_line(decision))
                break
    return lines


def render_session_page(result: dict, page: int = 0,
                        per_page: int = PER_PAGE) -> tuple[str, bool, bool]:
    t = result["totals"]
    hands = [_report_hand(h) for h in result["hands"]]
    page, pages, visible = _page(hands, page, per_page)
    scored = [h for h in hands if h.get("ok") and not h.get("_single_review") and not h.get("_assumed_open")]
    # Deviations count per decision. Unscorable hands count once.
    decisions = [d for h in scored for d in h["decisions"] if not d.get("discarded")]
    n_major = sum(d.get("severity") == "❌" for d in decisions)
    n_minor = sum(d.get("severity") == "⚠️" for d in decisions)
    n_cold = sum(map(_zero_frequency_low_loss, decisions))
    n_offrange = sum(_hand_severity(h) == "❓" for h in scored)
    L = [f"🃏 <b>線下入帳：{t['hands']} 手 / {t['decisions']} 決策</b>　(第 {page+1}/{pages} 頁)"]
    counts = (("❌ 錯誤", n_major), ("⚠️ 偏差", n_minor),
              ("☑️ 低頻", n_cold), ("❓ 無法評分", n_offrange))
    buckets = [f"{label} {count}" for label, count in counts if count]
    if count := sum(d.get("severity") == "≈" for d in decisions):
        buckets.append(f"≈ 下注尺寸近似 {count} 次（不計分）")
    if count := sum(bool(h.get("_single_review")) for h in hands):
        buckets.append(f"不等籌碼近似 {count} 手（不計分）")
    if count := sum(bool(h.get("_assumed_open")) and not h.get("_single_review") for h in hands):
        buckets.append(f"開池近似 {count} 手（不計分）")
    if scored or not buckets:
        buckets.append("✅ 其餘標準")
    L.append(" · ".join(buckets))
    L.append("🔎 圖例：❌ 錯誤 損失≥0.3bb · ⚠️ 偏差 0.1–0.3bb · "
             "☑️ 低頻 近乎無損但 GTO 極少這樣打 · ❓ 無法評分 牌在解出範圍外 · "
             "✅ 標準 無明顯偏差")
    L.append("")

    for h in visible:
        L.extend(_report_lines(h))
        L.append("")

    if result.get("queue"):
        L.append(f"📥 已加入練習佇列 {len(result['queue'])} 條行動線（/queue 查看）")
    L.append("⚠️ 未指定賽段時以 chipEV 近似。limp 節點不評分。要更正某手：點該手的 🔁 重傳。")
    return "\n".join(L), page > 0, page < pages - 1


def _review_buttons(entry: dict, hand: dict, icm: bool) -> list[dict]:
    """Refresh archived links from solver evidence without any provider calls."""
    from src.gtow.solution_url import is_approximate_review, review_candidates, saved_review_url

    stored = entry.get("review_urls") or {}
    post = stored.get("postflop") or {}
    candidates = review_candidates(hand, entry.get("dec_rows") or [])
    links = []
    for group in (("preflop", "postflop") if icm else ("all",)):
        url, street = None, None
        if group == "all":
            url = entry.get("review_url")
        elif group == "preflop":
            url = stored.get("preflop")
        else:
            url, street = post.get("url"), post.get("street")
        prefix = ""
        for decision in candidates:
            pre = decision["street"] == "preflop"
            if icm and pre != (group == "preflop"):
                continue
            saved = saved_review_url(hand, decision)
            if saved:
                url, street = saved, decision["street"]
                if is_approximate_review(decision):
                    prefix = "≈ "
                break
            if url and not decision.get("excluded"):
                break  # Preserve a later legacy link when its params are missing.
        if not url:
            continue
        if group == "preflop":
            tree = parse_qs(urlsplit(url).query).get("gametype", [""])[0]
            label = "翻前 chipEV" if tree and "ICM" not in tree else "翻前 ICM"
        elif group == "postflop":
            label = f"翻後 chipEV · {(street or 'flop').capitalize()}"
        else:
            label = "復盤"
        links.append({"text": f"{prefix}{label} H{entry['idx']}", "url": url})
    return links


def session_page_buttons(result: dict, session_id: int, page: int,
                         per_page: int = PER_PAGE) -> list[list[dict]]:
    """Per-hand button rows for one page + prev/next nav."""
    page, pages, visible = _page(result["hands"], page, per_page)
    rows: list[list[dict]] = []
    for h in visible:
        idx0 = h["idx"] - 1
        resend = {"text": "🔁 重傳", "callback_data": f"lvr:{session_id}:{idx0}"}
        if not h.get("ok"):
            rows.append([{**resend, "text": f"🔁 重傳 H{h['idx']}"}])
            continue
        hand = decode_parsed_hand((h.get("hand_row") or {}).get("parsed_json"))
        icm = hand.get("tournament_type") == "icm"
        row = _review_buttons(h, hand, icm)
        if not row:
            row.append({"text": f"❓ H{h['idx']} 無解", "callback_data": f"lvwhy:{session_id}:{idx0}"})
        elif icm:
            rows.append(row)
            row = []
        row.append({"text": "💬 教練", "callback_data": f"lvd:{h['hand_id']}"})
        decisions = h.get("dec_rows")
        if decisions is None or any(not d.get("excluded") and not d.get("discarded") for d in decisions):
            row.append({"text": "➕ 加練", "callback_data": f"lvadd:{session_id}:{idx0}"})
        rows.append([*row, resend])
    nav: list[dict] = []
    if page > 0:
        nav.append({"text": "◀ 上一頁", "callback_data": f"lvpg:{session_id}:{page-1}"})
    if page < pages - 1:
        nav.append({"text": "下一頁 ▶", "callback_data": f"lvpg:{session_id}:{page+1}"})
    if nav:
        rows.append(nav)
    return rows


def _review_reason(hand: dict) -> str:
    if not hand.get("ok"):
        return _failure_help(hand)[0]
    for decision in hand.get("decisions") or []:
        reason = decision.get("ungraded_reason")
        if not reason or decision.get("discarded"):
            continue
        if reason == "offrange":
            return f"{decision['street']} 起，手牌已在該行動線的範圍外。"
        return unescape(_ungraded_line(decision)).strip()
    return "這手沒有可開啟的 GTO Wizard 復盤連結。"


def review_alert(hand: dict, index: int) -> str:
    return f"H{index + 1} · {_review_reason(hand)}"[:200]


def telegram_page(result: dict, session_id: int, page: int) -> dict:
    return {
        "text": render_session_page(result, page)[0],
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
        "reply_markup": {"inline_keyboard": session_page_buttons(result, session_id, page)},
    }


def telegram_menu(result: dict, session_id: int) -> dict:
    """Materialize the same Telegram payloads used by archived session callbacks."""
    hands = result["hands"]
    _, count, _ = _page(hands, 0, PER_PAGE)
    return {
        "pages": [telegram_page(result, session_id, i) for i in range(count)],
        "reasons": [review_alert(hand, i) for i, hand in enumerate(hands)],
    }
