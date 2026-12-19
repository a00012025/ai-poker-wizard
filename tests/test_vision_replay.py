"""Vision-only replay contract against documented PokerCraft failures."""
import asyncio
import logging
from unittest.mock import AsyncMock

import pytest

from src.ocr.image_reader import parse_screenshot


@pytest.fixture
def read():
    def run(hand, confirmation=None):
        reader = AsyncMock(side_effect=[{"hand": hand}, confirmation or {
            "hero_hand": hand["hero_hand"], "hero_position": hand["hero_position"],
        }])
        return asyncio.run(parse_screenshot(
            7, b"png", "", mime_type="image/png", db=None,
            read_json=reader, logger=logging.getLogger(__name__),
        ))

    return run


@pytest.fixture
def replay():
    # TM5879677113. Hero folded. Flop is a runout with no decisions.
    return dict(players_at_table=6, hero_position="BTN", hero_hand="Td4d",
                player_stacks=[1.8, 16.1, 20.3, 23.7, 9.4, 6.3],
                preflop_actions="AI1.8-F-F-F-AI9.4-F", dealt=True,
                streets=[{"board": "AhAdQd", "actions": []}])


def test_called_preflop_jam_keeps_short_stack_but_no_runout(read, replay):
    parsed = read(replay, {"hero_hand": "4dTd", "hero_position": "BTN"})
    assert parsed["effective_bb"] == 1.8
    assert parsed["hero_starting_stack"] == 23.7
    assert not parsed.get("streets")


def test_unplayed_flop_uses_stacks_at_first_hero_decision(read, replay):
    replay.update(preflop_actions="F-F-F-R2-F-F", dealt=False, streets=[])
    assert read(replay)["effective_bb"] == 6.3


@pytest.mark.parametrize("confirmation", [
    {"hero_hand": "Th4d", "hero_position": "BTN"},
    {"hero_hand": "4dTd", "hero_position": "CO"},
])
def test_disagreement_declines_solver_instead_of_guessing(read, replay, confirmation):
    assert read(replay, confirmation) is None


@pytest.mark.parametrize("change", [
    {"player_stacks": [1.8, 16.1]},
    {"player_stacks": [1.8, 16.1, 20.3, float("nan"), 9.4, 6.3]},
    {"hero_hand": "TdTd"},
    {"hero_hand": "T4s"},
    {"uncertain": True},
    {"preflop_actions": "F-AI3-F-AI6-F-?"},
    {"preflop_actions": "F-R2-F"},
    {"preflop_actions": "F-F-F-R2-F-C", "dealt": False, "streets": []},
    {"preflop_actions": "F-F-F-R2-F-F", "dealt": True, "streets": []},
    {"preflop_actions": "F-F-F-R2-F-C", "dealt": True, "streets": []},
    {"streets": [{"board": "AhAdQd", "actions": []}, {"card": "Ts", "actions": [
        {"position": "BB", "action": "X"}]}]},
])
def test_reject_unreliable_reads(read, replay, change):
    assert read(replay | change) is None


def test_short_allin_is_call_not_a_second_raise(read):
    # TM5867670450
    parsed = read(dict(
        hero_hand="5d3s", players_at_table=8, hero_position="BTN", dealt=True,
        preflop_actions="F-R2-C-F-C-F-R9.5-F-F-C-C",
        player_stacks=[17.6, 19.9, 15.2, 32.2, 19.9, 63.9, 37.9, 22.1],
        streets=[{"board": "9d3d6s", "actions": [
            {"position": "SB", "action": "AI28.4"},
            {"position": "LJ", "action": "AI5.7"},
            {"position": "CO", "action": "F"},
        ]}],
    ))
    actions = parsed["streets"][0]["actions"]
    assert [a["action"] for a in actions] == ["R28.4", "C", "F"]
    assert actions[0]["allin"]
    assert parsed["effective_bb"] == 15.2


@pytest.mark.integration
def test_worker_reads_replay_without_site_packages(tmp_path, replay):
    import json
    from pathlib import Path
    import subprocess
    import sys

    replay.update(player_stacks=[1.8, 16, 20, 23, 9, 6], extra="ignored", phase="FT")
    result = subprocess.run([sys.executable, "-B", "-S", "-c", """
import asyncio, json, logging, sys
sys.path.insert(0, sys.argv[1])
from src.ocr.image_reader import parse_screenshot

hand = json.load(sys.stdin)
reads = iter([{"hand": hand}, {"hero_hand": "4dTd", "hero_position": "BTN"}])
async def read(*args, **kwargs):
    return next(reads)

result = asyncio.run(parse_screenshot(7, b"png", "", mime_type="image/png", db=None,
    read_json=read, logger=logging.getLogger()))
print(json.dumps(result))
""", str(Path(__file__).resolve().parents[1])], cwd=tmp_path, input=json.dumps(replay),
        stdout=subprocess.PIPE, text=True, check=True)
    hand = json.loads(result.stdout)
    assert hand["phase"] == "FT" and hand["tournament_type"] == "icm"
    assert hand["hero_starting_stack"] == 23 and all(type(x) is float for x in hand["player_stacks"])


@pytest.mark.parametrize("change", [
    {"players_at_table": 6.0}, {"dealt": 1}, {"possible_ft": 0}, {"uncertain": "false"},
    {"preflop_actions": []}, {"game_format": "MTT"}, {"phase": []},
    {"hero_hand": "Td4d\n"}, {"hero_position": None},
    *[{"player_stacks": [1.8, 16, 20, bad, 9, 6]} for bad in ("23", True, 0, -1, float("inf"), 10**400)],
    {"streets": [{}]}, {"streets": [None]}, {"streets": [{"actions": []}] * 4},
    {"streets": [{"card": 1, "actions": []}]}, {"streets": [{"actions": [None]}]},
    {"streets": [{"actions": [{"position": ["BB"], "action": "X"}]}]},
])
def test_strict_wire_types_are_not_coerced(read, replay, change):
    assert read(replay | change) is None


@pytest.mark.parametrize("confirmation", [
    {"hero_hand": "Td4d", "hero_position": "BTN", "uncertain": 0},
    {"hero_hand": "Td4d", "hero_position": "BTN", "uncertain": True},
    {"hero_hand": "Td4d"},
])
def test_strict_confirmation(read, replay, confirmation):
    assert read(replay, confirmation) is None
