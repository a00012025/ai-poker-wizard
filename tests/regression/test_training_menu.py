"""Render the deployed Worker menus against private saved training rows."""
import json
from pathlib import Path
import subprocess

import pytest

from src.training.telegram_menu import build_menu


pytestmark = [pytest.mark.integration, pytest.mark.chat_contract]


def _render(name, rows=()):
    script = """
        import {trainingMenu} from './telegram_training.ts';
        import fs from 'node:fs';
        const {menu,name,rows}=JSON.parse(fs.readFileSync(0,'utf8'));
        globalThis.TRAINING_MENU=menu;
        console.log(JSON.stringify(trainingMenu(name,{rows})));
    """
    result = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", script], cwd=Path(__file__).parents[2] / "cloudflare",
        input=json.dumps(dict(menu=build_menu(), name="daily:" + name, rows=rows)), text=True,
    ))
    assert len(result["text"]) <= 4096
    buttons = result["reply_markup"]["inline_keyboard"]
    return result["text"], [button["callback_data"] for row in buttons for button in row]


def _day(number, pair, scores=(.9, .9), hands=(50, 50), assigned="2020-12-01", finished=None):
    return [dict(number=number, slot=slot, node=node, hands=hands[slot], score=scores[slot],
                 assigned_on=assigned, finished_at=finished if hands[slot] >= 50 else None)
            for slot, node in enumerate(pair)]


def test_navigation_without_a_drill_or_account():
    text, buttons = _render("map")
    assert "Day 1/24" in text
    assert buttons == ["daily:today", "daily:stats", "daily:plan", "daily:preview"]
    for name in ("plan", "stats"):
        text, buttons = _render(name)
        assert "GTO Score" in text and buttons[0] == "daily:map"
    _, buttons = _render("preview")
    assert buttons == ["daily:cycle", "daily:build", "daily:map"]


def test_rotation_preserves_assigned_spots_and_keeps_asymmetric_results_separate():
    rows = (_day(1, ("rfi", "ip_blinds")) + _day(2, ("chip_rfi", "blinds_ip"), (.8, .95))
            + _day(3, ("icm_rfi", "oop_field"), (.65, .8)) + _day(4, ("bb", "three_ip")))
    text, _ = _render("map", rows)
    assert "Day 4/24" in text and "4/21" in text
    assert "02　RFI · ChipEV 非對稱" in text and "03　RFI · ICM 非對稱" in text
    text, _ = _render("stats", rows)
    assert "RFI · ChipEV 等碼　50 手 · 90.0%" in text
    assert "RFI · ChipEV 非對稱　50 手 · 80.0%" in text
    assert "RFI · ICM 非對稱　50 手 · 65.0%" in text


def test_last_review_belongs_to_the_previous_cycle():
    text, _ = _render("map", _day(48, ("bb", "turn_bc"), finished="2020-12-01T16:30:00Z"))
    assert "第 2 輪 · Day 25/25 · 弱項複習" in text and "完成 1/25 天" in text


def test_weighted_totals_include_partial_sets_but_only_completed_sets_get_retest_dates():
    rows = (_day(1, ("rfi", "ip_blinds"), (.9, .8), (100, 50)) +
            _day(7, ("rfi", "three_ip"), (.75, .95), (50, 30),
                 assigned="2020-12-08", finished="2020-12-08T16:30:00Z"))
    text, _ = _render("stats", rows)
    assert "翻前　150 手 · 85.0%" in text and "翻後　80 手 · 85.6%" in text
    assert "建議 12/16 · 隔 8 天 −15.0" in text
    assert "3bet Pot IP　30 手 · 95.0%" in text.splitlines()
