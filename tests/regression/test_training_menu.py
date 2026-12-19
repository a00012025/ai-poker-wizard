"""The edge must show the same private training menus as the existing bot."""
import json
from datetime import date, datetime, timezone
from pathlib import Path
import subprocess

import pytest

from src.telegram_bot import daily
from src.training.daily_store import group_days


@pytest.mark.integration
def test_edge_training_menus_match_saved_history_and_button_actions():
    from src.training.telegram_menu import build_menu

    rows = []
    for number, pair, score in [
        (1, ("bb", "turn_bc"), .8), (7, ("bb", "turn_bc"), .95),
        (8, ("chip_rfi", "turn_xx"), .9),
    ]:
        for slot, node in enumerate(pair):
            finished = datetime(2026, 2, number, 16, 30, tzinfo=timezone.utc)
            partial = number == 8 and slot == 1
            rows.append(dict(number=number, slot=slot, node=node, score=score - slot * .05,
                             assigned_on=date(2026, 2, number), hands=12 if partial else 50,
                             finished_at=None if partial else finished))
    days = group_days(rows)
    cycle_boundary = [dict(r, number=48, assigned_on=date(2020, 1, 1)) for r in rows[:2]]
    cases = [
        ("daily:map", [], daily.overview([])),
        ("daily:map", rows, daily.overview(days)),
        ("/training", cycle_boundary, daily.overview(group_days(cycle_boundary))),
        ("daily:stats", rows, daily.statistics(days)),
        ("daily:plan", [], daily.training_plan()),
        ("daily:preview", [], daily.preview()),
        ("daily:pick:7:0:bb", [], daily._picker("pick:7:0:bb")),
        ("daily:pick:7:1:turn_bc", [], daily._picker("pick:7:1:turn_bc")),
    ]
    script = """
        import {trainingMenu} from './telegram_training.ts';
        import fs from 'node:fs';
        const {menu,inputs}=JSON.parse(fs.readFileSync(0,'utf8'));
        globalThis.TRAINING_MENU=menu;
        console.log(JSON.stringify(inputs.map(([name,rows])=>trainingMenu(name,{rows}))));
    """
    payload = dict(menu=build_menu(), inputs=[(name, data) for name, data, _ in cases])
    rendered = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", script], cwd=Path(__file__).parents[2] / "cloudflare",
        input=json.dumps(payload, default=str), text=True,
    ))
    for actual, (name, _, (text, buttons)) in zip(rendered, cases, strict=True):
        assert actual["text"] == text, name
        assert actual["reply_markup"]["inline_keyboard"] == [
            [button if isinstance(button, dict) else button.to_dict() for button in row] for row in buttons
        ], name
