import sys
from unittest.mock import Mock

import pytest
from src.live.parser import parse_block
from src.live.shorthand import (
    extract_chip_ev_stacks,
    _extract_live_icm_metadata,
    parse_simple_preflop_block,
    split_batch,
)

from tests.regression.harness import REPO_ROOT


@pytest.mark.parametrize("blocks", [
    ["Eff 50bb u+1 open hero bb Qd7d call\nJd5d5h x x\n2s b3 c",
     "Eff17 Hero co raise QhQd bb call\nAh9h5d x b1.5 c",
     "eff 20bb Hero +1 open AcQh bb call\nAd7dKs x b1.5 call"],
    ["有效 40bb hero co open KK bb call\nKc2c6h x x", "有效25bb hero sb 3b AA"],
    ["Eff 21bb\nUTG call sb call hero bb raise AsJh to 3bb utg call sb fold\n5c9cTs b2 call\n9d x b4 fold",
     "Eff 11bb btn open hero bb call T9o\nTT8 rainbow x x"],
    ["Eff 21bb", "Eff 11bb btn open hero bb call T9o"],
    ["Icm 30% avg 25bb hero has 28bb hj open ATo btn has 14bb all in hero call",
     "Icm 10% avg 18bb hero has 12bb co open 77 sb has 8bb all in hero call"],
], ids=["compact", "chinese", "stack-continuation", "new-stack", "distinct-icm"])
def test_live_split_preserves_stack_and_street_boundaries(blocks):
    assert split_batch("\n".join(blocks)) == blocks


def test_live_split_discards_annotations_without_splitting_streets():
    blocks = [
        "Eff 15bb utg raise hero btn call ajo", "Hero co all in aqo 16bb",
        "UTG 10bb fold K9s", "Utg8 10bb hero all in a3s", "16bb u8 fold qjo",
        "+1 open hero co has 10bb fold A6s", "Hero lj all in A6o 10bb",
        "Eff 30bb Lj raise hj call hero bb call 6s5d\n6c4c3 x lj bet 4bb hero raise 9bb lj call"
        "\nAd pot 25bb, x lj bet 10bb hero call\nJh x x",
        "Icm 25% lj 22bb fold k4s", "Hero 50bb Lj open 44 bb call\n4hQh2 bet 2.5 bb raise 8bb hero call",
    ]
    notes = ["7/3", "Hero wins", "Wins Q2", "lose to TT", "> Should double barrel small", "### TMT 前哨 Day 2"]
    assert split_batch("\n".join(blocks[:8] + notes + blocks[8:])) == blocks


@pytest.mark.integration
def test_reported_28_hand_live_batch_keeps_stage_metadata_with_its_action():

    raw = (REPO_ROOT / "tests/fixtures/live_batch_28_hands.txt").read_text()
    blocks = split_batch(raw)

    assert len(blocks) == 28
    assert blocks[14].startswith("Icm 40% avg 29bb hero has 17bb bb has 30bb hero co r2 AcJc bb call")
    assert blocks[21].startswith("Icm stone bubble avg 17bb, Lj has 22bb hero hj has 14bb co has 20bb Lj r2 hero hj fold AJo")
    assert blocks[22].startswith("14% avg 19bb hj has 11bb bb has 10bb co has 16bb sb has 30bb Hero hj fold QTo")
    assert blocks[-1].startswith("icm Ft avg 15bb")
    for idx, hand_name, phase in ((14, "AcJc", "40%"), (21, "AJo", "15.2%"),
                                  (22, "QTo", "14%")):
        hand = parse_block(blocks[idx])
        assert hand is not None and not hand.get("_refused")
        assert hand["hero_hand"] == hand_name
        assert hand["tournament_type"] == "icm"
        assert hand["phase"] == phase


@pytest.mark.parametrize("header, player_count, hero, effective, stacks", [
    ("Final 6 avg 20bb, Hero co has 22bb r2 AdAs sb has 50bb call bb fold",
     6, "CO", 22, [None, None, 22, None, 50, None]),
    ("Final 5 avg 25bb co has 6bb, hj has 32bb r2 hero sb has 28bb all in AQo",
     5, "SB", 28, [32, 6, None, 28, None]),
    ("FT 6 left avg 20bb hero co has 22bb r2 AdAs", 6, "CO", 22, None),
    ("Final table avg 20bb hero co has 22bb r2 AdAs", None, "CO", 22, None),
    ("ICM FT avg 20bb hero co has 22bb r2 AdAs", None, "CO", 22, None),
])
def test_final_table_header_starts_a_hand_and_keeps_seat_order(header, player_count, hero, effective, stacks):
    blocks = ["Eff 18bb btn r2 hero bb call Jd7h\nTc2c8d x b2 r4.5 fold", header,
              "Eff 17bb Hero sb call 7s4s bb x\nAsQh3h b1.2 call\n7d x b2.8 call\n9d x x"]
    assert split_batch("\n".join(blocks)) == blocks
    parsed = _extract_live_icm_metadata(header, {
        "players_at_table": 8, "hero_position": hero, "effective_bb": effective,
    })
    assert parsed["tournament_type"] == "icm" and parsed["phase"] == "FT"
    assert parsed.get("players_remaining") == player_count
    if stacks:
        assert parsed["players_at_table"] == player_count
        assert parsed["average_stack_bb"] == (25 if player_count == 5 else 20)
        assert parsed["player_stacks"] == stacks


@pytest.mark.integration
def test_live_final_five_uses_five_handed_icm_matcher(monkeypatch):
    from src.solver import icm_modes
    from src.live.flow import _resolve_live_icm_params

    hand = parse_block(
        "Final 5 avg 25bb co has 6bb, hj has 32bb r2 "
        "hero sb has 28bb all in AQo"
    )
    captured = {}

    def fake_find(**kwargs):
        captured.update(kwargs)
        return {"gametype": "MTTGeneral_ICM5m1000PTFT"}

    monkeypatch.setattr(icm_modes, "find_icm_params", fake_find)
    result = _resolve_live_icm_params(hand)

    assert hand["players_at_table"] == 5
    assert hand["preflop_actions"] == "R2-F-F-AI28-F"
    assert captured["players_at_table"] == 5
    assert captured["player_stacks"] == [32.0, 6.0, None, 28.0, None]
    assert result["gametype"] == "MTTGeneral_ICM5m1000PTFT"


@pytest.mark.integration
def test_icm_five_handed_grading_uses_native_preflop_prefix(monkeypatch):
    from src.hands import hh_deviation_check as deviation

    calls = []
    monkeypatch.setattr(
        deviation, "_normalize_preflop_action",
        lambda code, *_args, **_kwargs: code,
    )
    monkeypatch.setattr(
        deviation, "get_spot_solution",
        lambda **kwargs: calls.append(kwargs) or None,
    )

    deviation.check_hand({
        "num_players": 5,
        "effective_bb": 28,
        "hero_position": "SB",
        "hero_hand": "AQo",
        "preflop_actions": "R2-F-F-AI28-F",
        "streets": [],
    }, icm_params={
        "gametype": "MTTGeneral_ICM5m1000PTFT",
        "depth": "40.125",
        "stacks": "40.125-10.125-25.125-30.125-20.125",
    })

    assert calls[0]["gametype"] == "MTTGeneral_ICM5m1000PTFT"
    assert calls[0]["preflop_actions"] == "R2-F-F"


@pytest.mark.integration
def test_live_parse_block_uses_structured_icm_metadata_without_llm():
    """The reported partial-stack shorthand is deterministic in /live too."""

    client = Mock()
    hand = parse_block(
        "Icm 30% avg 25bb hero has 28bb hj open ATo "
        "btn has 14bb all in hero call",
        client=client,
    )
    client.responses.parse.assert_not_called()
    assert hand["phase"] == "30%"
    assert hand["average_stack_bb"] == 25.0
    assert hand["player_stacks"] == [None, None, None, 28.0, None, 14.0, None, None]
    assert hand["preflop_actions"] == "F-F-F-R2-F-AI14-F-F-C"


@pytest.mark.integration
def test_live_icm_eff_header_keeps_effective_depth_and_actual_seat_stacks(monkeypatch):
    from src.hands import hh_deviation_check
    from src.solver import icm_modes
    from src.live.flow import _resolve_live_icm_params, grade_hand

    raw = ("Icm 20% Eff 30bb Hero lj has 43bb r2 KhQs "
           "co has 30bb r6 hero call\n8s6h5d x b7 fold")
    hand = parse_block(raw)
    assert hand["effective_bb"] == 30.0
    assert hand["hero_hand"] == "KhQs"
    assert hand["preflop_actions"] == "F-F-R2-F-R6-F-F-F-C"
    assert hand["player_stacks"] == [None, None, 43.0, None, 30.0, None, None, None]
    assert hand["players_remaining_percent"] == 20.0
    assert hand["streets"][0]["board"] == "8s6h5d"

    captured = {}

    def fake_find(**kwargs):
        captured.update(kwargs)
        return {"gametype": "MTTGeneral_ICM8m1000PTBUBBLE180PT"}

    monkeypatch.setattr(icm_modes, "find_icm_params", fake_find)
    params = _resolve_live_icm_params(hand)
    assert captured["player_stacks"] == hand["player_stacks"]
    assert captured["players_remaining_percent"] == 20.0
    assert params["gametype"] == "MTTGeneral_ICM8m1000PTBUBBLE180PT"

    checks = []
    monkeypatch.setattr(hh_deviation_check, "check_hand",
                        lambda candidate, **kwargs: checks.append(kwargs) or [])
    grade_hand(hand)
    assert checks
    assert all(c["icm_params"]["gametype"] == params["gametype"]
                    for c in checks)


@pytest.mark.integration
def test_live_standard_shorthand_parses_when_tokenizer_provider_is_down(monkeypatch):
    monkeypatch.setattr("src.live.parser.time.sleep", lambda _: None)
    from src.provider_errors import LLMAPIUnavailableError

    text = """Eff 30bb +1 raise co call hero btn QdQc r7 +1 fold co call
As8s6s x b3 call
3c x x
7d x x

Eff 20bb sb call hero bb raise a7o to 3bb sb call
Flop: QJ4r x b2 fold

Eff 25bb Hj r2.5 hero bb call 8c7h
9c8s4d x b2 call
6d x x
6h b3 call"""

    client = Mock()
    client.responses.parse.side_effect = LLMAPIUnavailableError("provider unavailable")
    hands = [parse_block(block, client=client) for block in split_batch(text)]
    assert len(hands) == 3
    assert all(hand and not hand.get("_refused") for hand in hands), repr(hands)
    assert [hand["hero_hand"] for hand in hands] == ["QdQc", "A7o", "8c7h"]

    with pytest.raises(LLMAPIUnavailableError):
        parse_block(
            "Eff 30bb hero btn QdQc raise\nAs8s6s hero bets half-pot",
            client=client,
        )


@pytest.mark.integration
def test_live_parse_block_icm_import_works_without_src_on_sys_path(monkeypatch):
    monkeypatch.setattr(sys, "path", [p for p in sys.path if p.rstrip("/") != str(REPO_ROOT / "src")])
    monkeypatch.delitem(sys.modules, "src.hands.parsing", raising=False)
    hand = parse_block("icm 25% avg 25bb Hero Hj has 28bb raise ATo btn has 14bb all in hero call")
    assert hand["tournament_type"] == "icm"
    assert hand["preflop_actions"] == "F-F-F-R2-F-AI14-F-F-C"


@pytest.mark.integration
def test_live_icm_multiraise_line_preserves_hero_fourbet_fold_node():
    """A sparse-stack ICM line must retain every raise/call continuation."""

    hand = parse_block(
        "icm 18%, utg has 45bb raise, hero lj has 28bb raise JJ to 5bb, "
        "bb has 20bb call, utg raise to 15bb, hero fold"
    )

    assert hand["phase"] == "18%"
    assert hand["hero_position"] == "LJ"
    assert hand["hero_hand"] == "JJ"
    assert hand["player_stacks"] == [45.0, None, 28.0, None, None, None, None, 20.0]
    assert hand["preflop_actions"] == "R2-F-R5-F-F-F-F-C-R15-F"


@pytest.mark.integration
def test_live_icm_multiway_bubble_line_preserves_final_hero_fold_node():
    """Named short-stack shove, cold raise/call, and hero fold all survive."""

    hand = parse_block(
        "icm near bubble, Hero has 34bb Lj open A5s, hj has 4bb all in, "
        "co has 40bb raise to 9bb, btn has 40bb call, hero fold"
    )

    assert hand["phase"] == "15.2%"
    assert hand["hero_position"] == "LJ"
    assert hand["hero_hand"] == "A5s"
    assert hand["player_stacks"] == [None, None, 34.0, 4.0, 40.0, 40.0, None, None]
    assert hand["preflop_actions"] == "F-F-R2-AI4-R9-C-F-F-F"


def test_live_split_batch_near_bubble_prefix_starts_each_hand():
    text = (
        "Eff 18bb near bubble btn open (cover me) hero bb fold Q5o\n"
        "Near bubble UTG raise co (cl) raise to 6bb hero sb has 17bb fold JJ\n"
        "Near bubble hero co 13bb fold k9o"
    )
    blocks = split_batch(text)
    assert blocks == text.splitlines()
    parsed = [parse_simple_preflop_block(block) for block in blocks]
    assert [(h["effective_bb"], h["hero_position"], h["hero_hand"]) for h in parsed] == [(18.0, "BB", "Q5o"), (17.0, "SB", "JJ"), (13.0, "CO", "K9o")]


@pytest.mark.parametrize("stage", [
    "STONE BUBBLE", "soft BuBbLe", "泡泡時間", "正泡", "軟泡", "Near The BUBBLE",
    "Stone Bubble", "SOFT BUBBLE",
])
def test_bubble_alias_starts_a_new_hand(stage):
    blocks = ["Eff 18bb hero bb fold Q5o", f"{stage} hero co 13bb fold K9o"]
    assert split_batch("\n".join(blocks)) == blocks


@pytest.mark.parametrize("text,expected_stacks", [
    ("+1 all in 13bb lj has 50bb call hero co has 65bb all in ako",
     [None, 13, 50, None, 65, None, None, None]),
    ("+1 all in 13bb lj call hero co has 65bb all in ako",
     [None, 13, None, None, 65, None, None, None]),
])
def test_live_shorthand_keeps_named_stacks_and_distinguishes_shove_from_call(text, expected_stacks):
    hand = parse_block(text)
    assert hand["player_stacks"] == expected_stacks
    assert hand["effective_bb"] == 13
    assert hand["preflop_actions"] == "F-AI13-C-F-AI65-F-F-F"
    assert (hand["hero_position"], hand["hero_hand"]) == ("CO", "AKo")
    assert hand.get("tournament_type") != "icm"


def test_live_effective_and_bet_sizes_do_not_fill_opponent_stacks():
    hand = parse_block("Eff 25bb LJ open 2bb hero CO has 40bb call AsKh\nQc7s5s x x")
    assert hand["player_stacks"] == [None, None, None, None, 40, None, None, None]


def test_chip_ev_stack_literals_merge_with_known_seats():
    stacks = [None, 13, 50, None, 40, None, None, None]
    hand = {"hero_position": "CO", "player_stacks": stacks}
    assert extract_chip_ev_stacks("hero co has 65bb all in ako", hand)["player_stacks"] == [
        None, 13, 50, None, 65, None, None, None]
