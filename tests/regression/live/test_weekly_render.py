from src.ledger.scorecard_render import preview_summary_md, render_html, weekly_tg_payload


def test_live_topics_keep_their_own_ranks_sources_and_details():
    lines = [
        dict(label=seat, sources=[dict(hand_id=str(i))], total_ev_loss_bb=loss,
             drill_url="https://app.gtowizard.com/?a=1&b=2" if i == 0 else None)
        for i, (seat, loss) in enumerate([("UTG < HJ", 1.75), ("LJ", .5), ("CO", .25)])
    ]
    lines[1].pop("drill_url")
    plan = dict(window="2026-W51", weekly_series=[], per100=0, delta=0, focus=[],
                leaderboard=[], top_hands=[], has_current_week_data=False,
                live_topics=[dict(label="Flat & Fold", n=3, total_ev_loss_bb=2.5, lines=lines)],
                drill_queue=[dict(id=9, kind="review", label="Online", total_ev_loss_bb=8)])
    payload = weekly_tg_payload(plan["window"], plan)
    assert [row[0]["callback_data"] for row in payload["buttons"]] == [
        "wlive:2026-W51:0:0", "qsrc:9"]
    msg = payload["html"]
    assert "僅復盤" not in msg
    assert msg.index("Flat &amp; Fold") < msg.index("Online")
    assert "CO" not in msg and "LJ" in msg and "UTG &lt; HJ" in msg
    web = render_html(plan)
    assert "a=1&amp;b=2" in web and "UTG &lt; HJ" in web
    for text in (msg, web, preview_summary_md(plan)):
        assert "60 天" in text and "3 次" in text and "2.50 bb" in text and "1.75 bb" in text
