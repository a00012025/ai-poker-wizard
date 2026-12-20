"""Cross-check extracted postflop strategies against the two independent range rows."""

import json
import math
from copy import deepcopy
from collections import defaultdict
from pathlib import Path

import pytest

from src.solver.strategy import combo_index_for_hand, normalize_hand_name
from src.study.nodes import examples

FOLDER = Path(__file__).parents[1] / "cloudflare/study"


def test_postflop_classes_use_reach_weights_and_ignore_blocked_or_unreached_suits():
    weights = [0.0] * 1326
    check = [0.0] * 1326
    ev = [0.0] * 1326
    for hand, weight, freq, value in [
        ("JsTs", 0.015, 0.2, -1),
        ("JhTh", 0.005, 1.0, 3),
        ("JcTc", 0.0049, 0.5, 99),
        ("JdTd", 1.0, 0.5, 99),
        ("JdTh", 1.0, 0.5, 99),
        ("JsTh", 0.1, 0.4, 2),
        ("QhQs", 0.004, 0.9, 20),
    ]:
        idx = combo_index_for_hand(hand)
        weights[idx], check[idx], ev[idx] = weight, freq, value
    solution = {
        "game": {"board": "Jd4h2s"},
        "players_info": [{"player": {"position": "BB"}, "range": weights}],
        "action_solutions": [
            {"strategy": check, "evs": ev},
            {"strategy": [1 - f for f in check], "evs": [1] * 1326},
        ],
    }
    assert examples(solution, "BB") == {
        "JTs": {"reach": 0.02, "freq": [0.4, 0.6], "ev": [0, 1]},
        "JTo": {"reach": 0.1, "freq": [0.4, 0.6], "ev": [2, 1]},
    }


@pytest.fixture(scope="module")
def nodes():
    nodes = {}
    for name in ("nodes", "fourbet", "foundations", "family-points", "priced-replies"):
        nodes.update(json.loads((FOLDER / f"{name}.json").read_text()))
    return nodes


def test_every_equity_node_contains_exactly_the_active_players_reachable_classes(nodes):
    equity = json.loads((FOLDER / "equity.json").read_text())
    for key, entry in equity.items():
        node = nodes[key]
        by_class = defaultdict(list)
        for combo, _, weight in entry["players"][node["actor"]]["rows"]:
            by_class[normalize_hand_name(combo)].append(weight)
        assert node["hands"].keys() == by_class.keys(), key
        for hand, data in node["hands"].items():
            weights = by_class[hand]
            # The public chart rounds individual combo weights to whole percentages.
            assert (
                abs(data["reach"] - sum(weights) / 100)
                <= 0.005 * len(weights) + 0.0000051
            )
            assert len(data["freq"]) == len(data["ev"]) == len(node["actions"])
            assert all(math.isfinite(value) for value in data["ev"])
            assert all(0 <= f <= 1 for f in data["freq"])
            assert abs(sum(data["freq"]) - 1) <= len(data["freq"]) * 0.0000051


def test_all_thirteen_family_openers_start_with_the_same_big_blind_call(nodes):
    equity = json.loads((FOLDER / "equity.json").read_text())
    ids = [
        key
        for key, e in equity.items()
        if key.startswith("c30-BTN-") and len(e["board"]) == 6 and not e["line"][1]
    ]
    assert len({equity[k]["family"] for k in ids}) == 13
    for key in ids:
        assert key in nodes
        node = nodes[key]
        assert node["parent"] == "c30-BB-BTN"
        parent = nodes[node["parent"]]
        assert node["line"] == [parent["line"][0] + "-C", "", ""]
        assert node["actor"] == parent["actor"] == "BB"
        assert node["pot"] == 5.7
        assert node["url"] == equity[key]["url"]


@pytest.mark.parametrize(
    "key,hand,reach,action,freq,ev",
    [
        ("c30-BTN-Ad6s2h-X", "A9o", 9, "R4.75", 0.40418, 7.55375),
        ("c30-BTN-Jh8h8d", "T9s", 1.264, "X", 0.99175, 3.10668),
        ("xx-2h-X", "KTo", 5.48, "R7.1", 0.2597, 2.05179),
        ("f80-co-btn-Ad6s2h", "JJ", 4.596, "R4.45", 0.6, 15.99334),
        # An existing printed EV differs by one terminal decimal on replay.
        ("f80-co-btn-Ad6s2h", "KK", 6, "RAI", 0, 9.01697),
    ],
)
def test_action_alignment_and_original_print_precision(
    nodes, key, hand, reach, action, freq, ev
):
    node = nodes[key]
    index = next(i for i, a in enumerate(node["actions"]) if a["code"] == action)
    data = node["hands"][hand]
    assert (data["reach"], data["freq"][index], data["ev"][index]) == (reach, freq, ev)


@pytest.mark.parametrize("changed", ["reach", "freq", "ev", "action", "missing"])
def test_replay_refuses_to_replace_an_existing_decision_with_different_values(
    nodes, changed
):
    from src.study.equity import extend_decision

    current = nodes["f80-co-btn-Ad6s2h"]
    replayed = deepcopy(current)
    first = replayed["hands"]["KK"]
    if changed == "reach":
        first["reach"] -= 0.001
    elif changed == "freq":
        first["freq"][0] -= 0.001
    elif changed == "ev":
        first["ev"][0] += 0.00002
    elif changed == "action":
        replayed["actions"].reverse()
    elif changed == "missing":
        del replayed["hands"]["KK"]
    with pytest.raises(ValueError):
        extend_decision(current, replayed)


def test_replay_adds_missing_cards_but_keeps_an_existing_last_decimal_on_a_four_bet(
    nodes,
):
    from src.study.equity import extend_decision

    current = deepcopy(nodes["f80-co-btn-Ad6s2h"])
    replayed = deepcopy(current)
    del current["hands"]["JJ"]
    replayed["hands"]["KK"]["ev"][-1] = 9.01698
    updated = extend_decision(current, replayed)
    assert updated["hands"]["JJ"] == replayed["hands"]["JJ"]
    assert updated["hands"]["KK"]["ev"][-1] == 9.01697


def test_missing_fourbet_cache_keeps_the_published_decision_without_inventing_an_equity(
    nodes, tmp_path
):
    from functools import partial
    from scripts.study_equity import cached_solution
    from src.study.equity import build_equity

    key = "f80-co-btn-Ad6s2h-B"
    node = nodes[key]
    missing = []
    result = build_equity(
        {"fourbet": {key: node}}, partial(cached_solution, tmp_path), missing=missing
    )
    assert missing == [key]
    assert result["fourbet"][key] == node
    assert key not in result["equity"]


@pytest.mark.parametrize(
    "key,hand,idx,replayed_ev,printed_ev",
    [
        ("f80-co-btn-Ad6s2h-B", "77", -1, -9.32332, -9.32331),
        ("f80-lj-sb-7d6c5c-X", "KK", 1, 51.39813, 51.39812),
    ],
)
def test_fourbet_flop_continuations_keep_only_the_original_terminal_ev_digit(
    nodes, key, hand, idx, replayed_ev, printed_ev
):
    from src.study.equity import extend_decision

    original = nodes[key]
    replayed = deepcopy(original)
    row = replayed["hands"][hand]
    row["ev"][idx] = replayed_ev
    result = extend_decision(original, replayed)
    assert result["hands"][hand]["ev"][idx] == printed_ev
    row["freq"][idx] += 0.00001
    with pytest.raises(ValueError):
        extend_decision(original, replayed)
