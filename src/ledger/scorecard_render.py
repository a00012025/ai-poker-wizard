"""Weekly scorecard presentation for the web, Telegram and CLI preview."""

from html import escape

from src.ledger.spot_naming import compact_spot_name, spot_desc_zh, telegram_bias_summary
from src.training.plan_scheduler import QUEUE_SLOTS, TRACK_SLOTS


READBACK_MIN_N = 10  # early directional signal only
_BAND_WEAK_ZH = {"short": "≤20bb 特別弱", "medium": "20–50bb 特別弱",
                 "large": ">50bb 特別弱"}


def _svg_sparkline(values, w=560, h=80) -> str:
    if not values:
        return "<svg/>"
    mx, mn = max(values) or 1, min(values)
    span = (mx - mn) or 1
    pts = " ".join(f"{i * w / max(len(values) - 1, 1):.1f},"
                   f"{h - (v - mn) / span * (h - 10) - 5:.1f}"
                   for i, v in enumerate(values))
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'<polyline fill="none" stroke="#2b6cb0" stroke-width="2" points="{pts}"/></svg>')


_STYLE = """
body{font-family:-apple-system,'PingFang TC','Microsoft JhengHei',sans-serif;
max-width:720px;margin:0 auto;padding:24px;color:#1a202c;background:#fff}
h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;color:#2b6cb0;
border-bottom:1px solid #e2e8f0;padding-bottom:4px}
.metric{font-size:32px;font-weight:700}.sub{color:#718096;font-size:13px}
.up{color:#c53030}.down{color:#2f855a}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;
padding:5px 8px;border-bottom:1px solid #edf2f7}th{color:#718096}
.card{border:1px solid #e2e8f0;border-radius:6px;padding:12px;margin:8px 0}
.btn{display:inline-block;padding:5px 12px;background:#2b6cb0;color:#fff;border-radius:4px;
text-decoration:none;font-size:12px;margin:4px 0}a{color:#2b6cb0}.note{color:#a0aec0;font-size:12px}
"""


def _trend(v):
    if v < -1e-9:
        return f'<span class="down">▼{abs(v):.2f}</span>'
    if v > 1e-9:
        return f'<span class="up">▲{v:.2f}</span>'
    return '<span class="sub">–</span>'


def exact_analyze_url(hand_ids) -> str | None:
    """One GTOW Analyze table link filtered to the exact source hands."""
    from src.training.queue_sources import gtow_analyze_hands_urls
    urls = gtow_analyze_hands_urls([hand_id for hand_id in hand_ids if hand_id])
    return urls[0][0] if urls else None


def readback_signal(row: dict) -> str | None:
    """Small-sample-friendly direction without claiming causal improvement."""
    if row.get("current_per100") is None or int(row.get("n") or 0) < READBACK_MIN_N:
        return None
    before = row.get("prescribed_per100")
    if before is None:
        return "已達可觀察門檻，繼續追蹤"
    delta = float(row["current_per100"]) - float(before)
    if delta < -0.05:
        return f"初步訊號：比列入訓練時少 {abs(delta):.1f} bb/100"
    if delta > 0.05:
        return f"初步訊號：比列入訓練時多 {delta:.1f} bb/100"
    return "初步訊號：與列入訓練時相近"


def _sample_html(sample: dict, source: str) -> str:
    hand = escape(str(sample.get("hero_hand") or "?"))
    board = escape(str(sample.get("boards") or ""))
    loss = float(sample.get("ev_loss_bb") or 0.0)
    link = exact_analyze_url([sample.get("gtow_hand_id")]) if source == "online" else None
    action = (f'<a href="{escape(link)}">在 Hand Analyzer 看這手</a>'
              if link else "線下來源手")
    return f'<div class="sub">· {hand} {board} 損失 {loss:.1f}bb {action}</div>'


def render_html(d: dict) -> str:
    spark = _svg_sparkline([w["per100"] for w in d["weekly_series"]])
    lb_rows = "".join(
        f"<tr><td>{escape(spot_desc_zh(r))}"
        f"{('｜' + escape(r['action_bias']['label'])) if r.get('action_bias') else ''}</td>"
        f"<td>{r['avg_ev']*100:.2f}</td>"
        f"<td>{r['n']}</td></tr>" for r in d["leaderboard"][:8])
    focus_html = ""
    for f in d["focus"]:
        urls = f.get("drill_urls") or ([f["drill_url"]] if f.get("drill_url") else [])
        drill = (" ".join(f'<a class="btn" href="{escape(url)}">🎯 GTOW Trainer {i}</a>'
                          for i, url in enumerate(urls, 1))
                 if urls else '<span class="note">（目前無法建立準確的 Trainer 連結，請從下方 Analyze 樣本複習）</span>')
        band = (f'<div class="note">⛏ {_BAND_WEAK_ZH.get(f["restrict"], f["restrict"] + " 特別弱")}</div>'
                if f.get("restrict") else '<div class="note">練習涵蓋各種籌碼深度</div>')
        samples = "".join(_sample_html(s, s.get("hand_source", f["source"]))
                          for s in f.get("samples", []))
        frag = ('<div class="note">⚠️ 部分下注尺寸不在 GTOW 標準樹上；排除這些手後結果差超過 30%，先不要過度解讀</div>'
                if f.get("fragile") else '')
        bias = f.get("action_bias")
        bias_html = (f'<div><b>明顯傾向：{escape(bias["label"])}</b>'
                     f'（{bias["n"]} 手，EV 損失合計 {bias["ev_loss_bb"]:.2f} bb）</div>'
                     if bias else '')
        source_zh = "線下" if f.get("source") == "live" else "線上"
        focus_html += (f'<div class="card"><b>{escape(f["desc"])}</b>'
                       f'<div class="sub">{source_zh}｜平均 EV 損失 {f["per100"]:.2f} bb/100'
                       f'（本週出現 {f["n"]} 次）</div>'
                       f'{bias_html}{drill}{band}{frag}{samples}</div>')
    rb = ""
    if d.get("readback"):
        for r in d["readback"]:
            label = escape(str(r.get("label") or r["spot_leaf"]))
            signal = readback_signal(r)
            if signal:
                body = f'目前 {r["current_per100"]:.2f} bb/100（{r["n"]} 次）'
                rb += (f'<div class="card">{label}：{body}'
                       f'<div class="note">{escape(signal)}；仍需更多實戰驗證。</div></div>')
    top = "".join(
        f'<div class="sub">· {escape(str(h.get("hero_hand") or "?"))} {escape(str(h.get("position") or ""))} '
        f'{escape(str(h.get("boards") or ""))} 損失 {(h.get("total_ev_loss_bb") or 0):.1f}bb '
        f'<a href="{exact_analyze_url([h.get("gtow_hand_id")])}">在 Hand Analyzer 看這手</a></div>'
        for h in d["top_hands"][:3])
    return f"""<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>訓練計畫 {escape(d['window'])}</title><style>{_STYLE}</style></head><body>
<h1>週訓練計畫</h1><div class="sub">統計期間：{escape(d['window'])}</div>
<h2>主指標：平均 EV 損失 / 100 決策</h2>
<div class="metric">{d['per100']:.2f}<span class="sub"> bb/100 · 共 {d.get('hands', d.get('n', 0))} 手 · 週變化 {_trend(d['delta'])}</span></div>{spark}
<h2>本週最該練的情境（先作答，再練）</h2>{focus_html or '<div class="sub">目前沒有樣本足夠的焦點</div>'}
{('<h2>列入練習後的實戰追蹤</h2>'+rb) if rb else ''}
<h2>EV 損失較高的情境</h2>
<div class="note">優先順序已考慮樣本數；表中顯示原始平均 EV 損失。</div>
<table><tr><th>情境類型</th><th>平均 EV 損失 bb/100</th><th>樣本決策</th></tr>{lb_rows}</table>
<h2>最貴 3 手</h2>{top}
<h2>資料口徑</h2><div class="sub">整體指標與其他節點僅納入高信心線上決策；焦點另看本週高信心線下牌，但與線上分開排序。翻牌後採 chipEV 評分，翻牌前涉及 limp 的決策不納入。</div>
</body></html>"""


def recommendation_ev(q: dict) -> float:
    """Current-window EV loss used by both recommendation text and buttons."""
    value = q.get("week_total_ev_loss_bb")
    if value is None:
        value = q.get("total_ev_loss_bb")
    try:
        return float(value or 0.0)
    except (TypeError, ValueError):
        return 0.0


def _focus_recommendation(focus: dict) -> dict:
    """Normalize an older scorecard focus row into the unified action list.

    Newly generated scorecards already put focus prescriptions through the
    queue scheduler. This adapter keeps the latest persisted pre-migration
    scorecard usable until the next weekly run, while dedupe below prevents a
    focus from appearing twice once both shapes are present.
    """
    n = int(focus.get("n") or 0)
    avg = float(focus.get("per100") or 0.0) / 100
    shrunk = float(focus.get("shrunk_per100", focus.get("per100") or 0.0)) / 100
    samples = focus.get("samples") or []
    hand_ids = [s.get("gtow_hand_id") for s in samples if s.get("gtow_hand_id")]
    bias = focus.get("action_bias") or {}
    return {
        "id": int(focus["queue_id"]), "kind": "drill",
        "track": focus.get("source", "online"),
        "spot_leaf": focus.get("spot_leaf"),
        "spot_category": focus.get("spot_category"),
        "label": focus.get("desc") or focus.get("spot_leaf") or "?",
        "drill_url": focus.get("drill_url"),
        "n_sources": n,
        "total_ev_loss_bb": avg * n,
        "priority_ev_loss_bb": shrunk * n,
        "week_analyze_url": (exact_analyze_url(hand_ids)
                             if focus.get("source", "online") == "online"
                             else None),
        "bias_direction": bias.get("direction"),
        "bias_n": bias.get("n"),
        "bias_ev_loss_bb": bias.get("ev_loss_bb"),
        "surfaced_count": 0,
    }


def _priority_ev(q: dict) -> float:
    value = q.get("priority_ev_loss_bb")
    return recommendation_ev(q) if value is None else float(value or 0.0)


def ordered_queue(d: dict) -> list[dict]:
    """One recommendation list, highest current-window EV loss first.

    Sample reliability and live priority are admission policy, not a hidden
    display multiplier: online family candidates are shrinkage-ranked and the
    scheduler reserves two of five seats for live evidence. Once admitted,
    every item is shown by the actual EV loss the player can inspect.
    """
    candidates = list(d.get("drill_queue") or [])
    seen_ids = {int(q["id"]) for q in candidates if q.get("id") is not None}
    seen_spots = {q.get("spot_leaf") for q in candidates if q.get("spot_leaf")}
    for focus in d.get("focus") or []:
        qid = focus.get("queue_id")
        if qid is None or int(qid) in seen_ids or focus.get("spot_leaf") in seen_spots:
            continue
        item = _focus_recommendation(focus)
        candidates.append(item)
        seen_ids.add(item["id"])
        if item.get("spot_leaf"):
            seen_spots.add(item["spot_leaf"])

    rank = lambda q: (-_priority_ev(q),
                      0 if q.get("track") == "live" else 1,
                      int(q.get("id") or 0))
    if len(candidates) > QUEUE_SLOTS:
        picked = []
        for track in ("online", "live"):
            rows = sorted((q for q in candidates if q.get("track", "online") == track),
                          key=rank)
            picked.extend(rows[:TRACK_SLOTS[track]])
        chosen = {id(q) for q in picked}
        remainder = sorted((q for q in candidates if id(q) not in chosen), key=rank)
        picked.extend(remainder[:QUEUE_SLOTS - len(picked)])
        candidates = picked[:QUEUE_SLOTS]
    return sorted(candidates, key=rank)


def repeat_note(q: dict) -> str:
    """Say out loud that an item is coming round again, and why.

    §14.2 keeps unpracticed prescriptions alive; being honest that this is
    repeat number N is what stops that from reading as a broken plan.
    """
    times = int(q.get("surfaced_count") or 0)
    if times <= 0:
        return ""
    if q.get("bucket") == "relapse":
        return f"（🔁 這週又出現，第 {times + 1} 次排入）"
    return f"（之前排過但還沒完成，第 {times + 1} 次提醒）"


def backlog_remaining(d: dict) -> int:
    """Open backlog items NOT shown in this week's slate."""
    shown = sum(1 for q in (d.get("drill_queue") or [])
                if q.get("bucket") == "backlog")
    return max(0, int(d.get("queue_backlog_total") or 0) - shown)


def weekly_tg_html(week: str, d: dict, *, recommendations=None) -> str:
    """End-user weekly coaching message for Telegram (HTML parse_mode).

    Concise, no jargon (no "北極星"/"迴圈"). Tells the player: what to drill,
    where they're leaking, the goal, and the honest data caveats (chipEV/ICM,
    dropped limps, coverage). Drill actions are NOT embedded — they ride as
    compact queue-detail buttons (weekly_tg_payload) under the message.
    """
    per100 = d.get("per100", 0.0)
    series = d.get("weekly_series") or []
    hands = int(d.get("hands") or
                (series[-1].get("hands") if series else 0) or d.get("n") or 0)
    previous_hands = int(d.get("previous_hands") or
                         (series[-2].get("hands") or series[-2].get("n")
                          if len(series) >= 2 else 0) or 0)
    delta = d.get("delta", 0.0)
    if delta < -1e-9:
        trend = f"本週觀察值較上週少了 <b>{abs(delta):.2f} bb/100</b>（上週 {previous_hands} 手）"
    elif delta > 1e-9:
        trend = f"本週觀察值較上週多 <b>{delta:.2f} bb/100</b>（上週 {previous_hands} 手）"
    else:
        trend = f"與上週相同（上週 {previous_hands} 手）"

    L = [f"🃏 <b>本週該練的地方</b>（{escape(week)}）", ""]
    if d.get("has_current_week_data", True):
        L.append(f"這週共 <b>{hands} 手</b>，平均 EV 損失為 "
                 f"<b>{per100:.2f} bb/100</b>；{trend}。")
    else:
        L.append(f"這週尚無符合統計口徑的線上手牌（<b>0 手</b>）；"
                 f"上週共 {previous_hands} 手。")

    dq = ordered_queue(d) if recommendations is None else recommendations
    if dq:
        L.append("")
        L.append("<b>📌 本週建議（EV 優先）：</b>")
        for qi, q in enumerate(dq, 1):
            track = q.get("track", "online")
            source = "線下" if track == "live" else "線上"
            note = repeat_note(q)
            if q.get("kind") == "review":
                lbl = q.get("label") or q.get("spot_leaf") or "?"
                L.append(f"{qi}. 🔍 [復盤·{source}] {escape(lbl)}{note}")
            else:
                lbl = compact_spot_name(q)
                ev = recommendation_ev(q)
                n_sources = q.get("week_n_sources", q.get("n_sources", 1))
                L.append(f"{qi}. 🎯 [訓練·{source}] {escape(lbl)} — {n_sources} 手，"
                         f"EV 損失合計 {ev:.1f} bb{note}")
                bias = telegram_bias_summary(q)
                if bias:
                    L.append(f"  ↳ {escape(bias)}")
    remaining = backlog_remaining(d)
    if remaining and len(dq) < QUEUE_SLOTS:
        L.append("")
        L.append(f"本週沒有更多新的漏洞 — 這是好消息。佇列裡還有 {remaining} 項"
                 "沒完成的舊處方，想加練用 /queue。")

    readback = d.get("readback") or []
    visible_readback = [r for r in readback if readback_signal(r)]
    if visible_readback:
        L.append("")
        L.append("<b>📈 列入練習後的實戰追蹤：</b>")
        for r in visible_readback:
            label = escape(str(r.get("label") or r.get("spot_leaf") or "?"))
            L.append(f"• {label} — 目前 {r['current_per100']:.1f} bb/100"
                     f"（{r['n']} 次）；{escape(readback_signal(r))}")
        L.append("  這是提早回饋，仍需更多實戰樣本確認是否真的學會。")

    L.append("")
    L.append("🎯 <b>本週目標</b>：完成以上訓練與復盤建議。")

    L.append("")
    L.append("⚠️ <b>統計口徑</b>：整體指標與線上排序只算高信心線上決策；"
             "線下牌保留較高訓練權重，但不和線上混算。翻牌後採 chipEV 評分，"
             "翻牌前涉及 limp 的決策不納入。")
    return "\n".join(L)


def weekly_tg_payload(week: str, d: dict) -> dict:
    """Weekly TG message + inline buttons: {"html": str, "buttons": rows}.

    Buttons follow the one EV-ordered recommendation list. Drill callbacks use
    the existing detail/provisioning flow and carry ``plan`` so the weekly
    message stays immutable. Every queue item exposes 📚 exact
    source hands (qsrc); review items additionally carry 🔗 復盤 + ✔ 完成
    (qcl) + ➕ 加練 (qex) (§7/§6.2).
    """
    buttons: list[list[dict]] = []
    recommendations = ordered_queue(d)
    for qi, q in enumerate(recommendations, 1):
        qid = q.get("id")
        if q.get("kind") == "review":
            row: list[dict] = []
            anchor = q.get("review_anchor_url")
            anchor_street = q.get("review_anchor_street")
            if anchor:
                row.append({"text": f"↩ {qi} {(anchor_street or '上游').title()}",
                            "url": anchor})
            if q.get("drill_url"):
                is_solution = "/solutions" in str(q["drill_url"])
                text = f"🔍 解法 {qi}" if is_solution else f"🃏 原手 {qi}"
                row.append({"text": text,
                            "url": q["drill_url"]})
            actions: list[dict] = []
            if qid is not None:
                actions.append({"text": f"🃏 原手 {qi}", "callback_data": f"qsrc:{qid}"})
                actions.append({"text": f"✔ 完成 {qi}",
                                "callback_data": f"qcl:{qid}:0:completed:plan"})
                actions.append({"text": f"➕ 加練 {qi}", "callback_data": f"qex:{qid}"})
            if anchor and row:
                buttons.append(row)
                row = actions
            else:
                row.extend(actions)
            if row:
                buttons.append(row)
        else:
            row = []
            if qid is not None:
                row.append({"text": f"🎯 練 {qi}",
                            "callback_data": f"qdet:{qid}:0:plan"})
                if q.get("week_analyze_url"):
                    row.append({"text": f"🃏 看手 {qi}",
                                "url": q["week_analyze_url"]})
                else:
                    row.append({"text": f"🃏 看手 {qi}",
                                "callback_data": f"qsrc:{qid}"})
            if row:
                buttons.append(row)
    return {"html": weekly_tg_html(week, d, recommendations=recommendations), "buttons": buttons}


def preview_summary_md(d: dict) -> str:
    L = [f"# 訓練計畫預覽（{d['window']}）", "",
         "## 主指標", f"- 平均 EV 損失：**{d['per100']:.2f} bb/100**"
         f"（共 {d.get('hands', d.get('n', 0))} 手；週變化 {d['delta']:+.2f}）",
         f"- 已累積：{len(d['weekly_series'])} 週資料", "", "## 本週最該練的情境",
         "優先順序已考慮樣本數；下方顯示原始平均 EV 損失。"]
    for f in d["focus"]:
        L.append(f"### {f['desc']}  `{f.get('diagnosis_key') or f['spot_leaf']}`")
        L.append(f"- 平均 EV 損失 {f['per100']:.2f} bb/100（出現 {f['n']} 次）")
        if f.get("action_bias"):
            b = f["action_bias"]
            L.append(f"- 明顯傾向：{b['label']}（{b['n']} 手，EV 損失合計 {b['ev_loss_bb']:.2f} bb）")
        for url in f.get("drill_urls") or ([f["drill_url"]] if f.get("drill_url") else []):
            L.append(f"- 🎯 drill：{url}")
        L.append("")
    L.append("## EV 損失較高的情境")
    L.append("")
    L.append("| 情境類型 | 平均 EV 損失 bb/100 | 樣本決策 |")
    L.append("|---|---:|---:|")
    for r in d["leaderboard"][:10]:
        label = r.get('diagnosis_key', r['spot_leaf'])
        if r.get("action_bias"):
            label += f"｜{r['action_bias']['label']}"
        L.append(f"| {label} | {r['avg_ev']*100:.2f} | {r['n']} |")
    L.append("")
    L.append("## 資料口徑\n- 整體指標與其他節點只算高信心線上決策；"
             "焦點另看高信心線下牌，但不和線上混算。翻牌後採 chipEV 評分，"
             "翻牌前涉及 limp 的決策不納入。")
    return "\n".join(L)
