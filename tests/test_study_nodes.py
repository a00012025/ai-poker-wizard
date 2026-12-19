import pytest


def test_class_reach_and_action_weighting():
    from src.solver.strategy import _CLASS_INDICES
    from src.study.nodes import examples

    weights = [0.0] * 1326
    a, b, *_ = _CLASS_INDICES["AA"]
    weights[a], weights[b] = 1, 0.25
    strategy = [0.0] * 1326
    strategy[b] = 1.0
    solution = {
        "game": {"board": "2d3d4d"},
        "players_info": [{"player": {"position": "BB"}, "range": weights}],
        "action_solutions": [
            {"action": {"code": "X"}, "strategy": strategy, "evs": strategy},
            {
                "action": {"code": "R2"},
                "strategy": [1 - x for x in strategy],
                "evs": weights,
            },
        ],
    }
    assert examples(solution, "BB") == {
        "AA": {"freq": [0.2, 0.8], "ev": [0.2, 0.85], "reach": 1.25}
    }


def test_grid_suits_and_missing_mass():
    from src.solver.strategy import HAND_TO_169
    from src.study.nodes import dominant_grid

    reach = [0.0] * 169
    raise_freq = [0.0] * 169
    for hand in ["AKs", "AKo"]:
        reach[HAND_TO_169[hand]] = 1
    raise_freq[HAND_TO_169["AKs"]] = 0.51
    rows = [{"strategy": [1 - x for x in raise_freq]}, {"strategy": raise_freq}]
    grid = dominant_grid(rows, reach)
    assert len(grid) == 169
    assert (grid[0], grid[1], grid[13]) == ("-", "1", "0")


@pytest.mark.parametrize(
    "result",
    [
        None,
        {"warning": "ZERO_RANGE"},
        {"warning": None, "game": {"is_hand_spot_substitute": True}},
    ],
)
def test_only_exact_solutions_can_be_exported(result):
    from src.study.nodes import extract

    with pytest.raises(ValueError, match="Unavailable exact solution"):
        extract(result, {}, None)


def test_published_paths_keep_tournament_tree_board_and_reachable_action():
    import json
    from pathlib import Path
    from urllib.parse import parse_qs, urlparse

    nodes = json.loads(
        (Path(__file__).parents[1] / "cloudflare/study/nodes.json").read_text()
    )
    for key, node in nodes.items():
        target = urlparse(node["url"])
        assert target.hostname == "app.gtowizard.com"
        query = parse_qs(target.query)
        assert query["gametype"] == [node["gametype"]]
        if node["mode"] != "ChipEV":
            assert query["stacks"][0].split("-") == [
                str(d + 0.125) for d in node["stacks"]
            ]
        assert query.get("board", [""])[0] == node["board"]
        path = []
        for street, line in zip(("preflop", "flop", "turn"), node["line"]):
            assert query.get(f"{street}_actions", [""])[0] == line
            if line:
                path.extend(line.split("-"))
        assert int(query["history_spot"][0]) == len(path)
        if node["parent"]:
            parent = nodes[node["parent"]]
            assert parent["gametype"] == node["gametype"]
            before = [
                code for part in parent["line"] if part for code in part.split("-")
            ]
            assert before == path[: len(before)]
            assert any(
                a["code"] == path[len(before)] and a["freq"] > 0
                for a in parent["actions"]
            ), key


def test_published_no_limp_except_small_blind():
    import json
    from pathlib import Path

    nodes = json.loads(
        (Path(__file__).parents[1] / "cloudflare/study/nodes.json").read_text()
    )
    for depth in (10, 20):
        assert nodes[f"c{depth}-BTN"]["gametype"] == "MTTMRonlyGeneral"
        assert nodes[f"c{depth}-SB"]["gametype"] == "MTTGeneral"
        assert nodes[f"c{depth}-BB-BTN"]["gametype"] == "MTTMRonlyGeneral"
    assert nodes["c20-BTN-Ad6s2h"]["gametype"] == "MTTMRonlyGeneral"


def test_action_costs_use_each_hand_best_option_and_exclude_unreached_classes():
    from src.solver.strategy import HAND_TO_169
    from src.study.nodes import cost_grid

    reach = [0] * 169
    ev = [0] * 169
    for hand, value in [("AA", 0.001), ("AKs", -0.046), ("AKo", 11)]:
        reach[HAND_TO_169[hand]] = 1
        ev[HAND_TO_169[hand]] = value
    costs = cost_grid([{"evs": ev}, {"evs": [0] * 169}], reach)
    assert len(costs[0]) == 169
    assert costs[0][:3] == "02-"
    assert costs[1][:3] == "00-"
    assert costs[1][13] == "5"


def test_grid_mixes_conserve_twenty_parts_and_omit_pure_or_unreachable_classes():
    from src.solver.strategy import HAND_TO_169
    from src.study.nodes import mixed_hands

    reach = [0] * 169
    rows = [{"strategy": [0] * 169} for _ in range(3)]
    for hand, weight, freqs in [
        ("JTs", 1, [0.333, 0.333, 0.334]),
        ("JTo", 1, [0.6, 0.4, 0]),
        ("JJ", 1, [0, 0, 1]),
        ("22", 0.001, [0.6, 0.3, 0.1]),
    ]:
        i = HAND_TO_169[hand]
        reach[i] = weight
        for row, freq in zip(rows, freqs):
            row["strategy"][i] = freq
    assert mixed_hands(rows, reach) == {"JTs": [7, 6, 7], "JTo": [12, 8, 0]}


def test_matrix_combo_mass_uses_suited_offsuit_and_pair_multiplicity():
    from src.solver.strategy import HAND_TO_169
    from src.study.nodes import combo_mass

    weights = [0.0] * 169
    for key in ["AKs", "AKo", "AA"]:
        weights[HAND_TO_169[key]] = 0.75
    weights[HAND_TO_169["AQs"]] = 0.001
    data = combo_mass(weights)
    assert data[:3] == [450, 300, 0] and data[13] == 900
