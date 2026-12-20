"""Independent joint-deal checks for the study range explorer."""

import json

import pytest

from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import combo_index_for_hand
from src.study.course import postflop_params
from src.study.deals import build_deals
from src.study.equity import build_equity
from src.study.nodes import extract


@pytest.fixture
def spot():
    params = dict(
        gametype="MTTGeneral",
        depth=30.125,
        preflop_actions="F-F-F-F-F-R2.1-F-C",
        board="Ks7d2h",
    )
    players = []
    # Explicit compatible pairs, in units of reach product:
    # AcKd faces .302 and wins; QdJs faces .402 and wins against .302;
    # Th9h faces .6 and splits against .3. Total mass is .3224.
    for seat, total, hands in [
        (
            "BB",
            0.27195 / 0.3224,
            [("AcKd", 0.4, 1), ("QdJs", 0.5, 0.302 / 0.402), ("Th9h", 0.001, 0.25)],
        ),
        (
            "BTN",
            0.05045 / 0.3224,
            [
                ("AcKd", 0.1, 1),
                ("AcQd", 0.2, 1),
                ("8s7s", 0.3, 0.0005 / 0.901),
                ("Th9h", 0.002, 0),
            ],
        ),
    ]:
        info = dict(
            player={"position": seat},
            total_eq=total,
            range=[0.0] * 1326,
            hand_eqs=[None] * 1326,
        )
        for combo, weight, eq in hands:
            i = combo_index_for_hand(combo)
            info["range"][i] = weight
            info["hand_eqs"][i] = eq
        players.append(info)
    raw = dict(
        private="DO-NOT-EXPORT",
        warning=None,
        players_info=players,
        game=dict(
            board=params["board"],
            is_hand_spot_substitute=False,
            current_street={"type": "FLOP"},
            active_position="BB",
            pot="6.15",
            players=[
                dict(
                    position=s,
                    stack="30.125",
                    bounty_in_bb=None,
                    is_folded=s not in ("BB", "BTN"),
                )
                for s in POSITION_ORDER
            ],
        ),
        action_solutions=[
            dict(
                action={"code": "X", "allin": False},
                total_frequency=1,
                strategy=[1] * 1326,
                evs=[0] * 1326,
            )
        ],
    )
    node = extract(raw, params, None)
    sources = {"foundations": {"example": node}}
    replay = build_equity(sources, lambda **_: raw)
    return (
        raw,
        sources,
        {name: data for name, data in replay.items() if name not in sources},
    )


@pytest.mark.integration
def test_full_distributions_restore_both_totals_including_the_same_hand_blocker(spot):
    raw, sources, points = spot
    data = build_deals(sources, points, lambda **_: raw)
    assert set(data) == {"example"}
    node = data["example"]
    assert set(node) == {"board", "line", "depth", "players"}
    assert node["board"] == "Ks7d2h" and node["depth"] == 30
    assert node["line"] == ["F-F-F-F-F-R2.1-F-C", "", ""]
    assert list(node["players"]) == ["BB", "BTN"]
    bb, btn = node["players"].values()
    assert bb["equity"] == 0.27195 / 0.3224
    assert btn["equity"] == 0.05045 / 0.3224
    assert json.loads(bb["rows"]) == [
        ["Th9h", 0.001, 0.25],
        ["QdJs", 0.5, 0.302 / 0.402],
        ["AcKd", 0.4, 1],
    ]
    assert json.loads(btn["rows"]) == [
        ["8s7s", 0.3, 0.0005 / 0.901],
        ["Th9h", 0.002, 0],
        ["AcQd", 0.2, 1],
        ["AcKd", 0.1, 1],
    ]
    assert "DO-NOT-EXPORT" not in json.dumps(node)


@pytest.mark.parametrize(
    "change",
    [
        "drift",
        "null",
        "dup",
        "warning",
        "board",
        "seat",
        "mismatch",
        "lost",
        "suit",
        "extra",
    ],
)
def test_never_publish_a_partial_or_inconsistent_deal(spot, change):
    raw, sources, points = spot
    if change in ("drift", "null"):
        raw["players_info"][0]["hand_eqs"][combo_index_for_hand("Th9h")] = (
            None if change == "null" else 0.1
        )
    elif change == "dup":
        sources["fourbet"] = sources["foundations"]
    elif change == "warning":
        raw["warning"] = "ZERO_RANGE"
    elif change == "board":
        raw["game"]["board"] = "Kd7d2h"
    elif change == "seat":
        raw["players_info"][1]["player"]["position"] = "SB"
    elif change == "mismatch":
        points["equity"]["example"]["players"]["BTN"]["rows"].pop()
    elif change == "suit":
        points["suit-decisions"]["example"]["actor"] = "BTN"
    elif change == "extra":
        points["thin-replies"]["stale"] = {}
    else:
        points["equity"].clear()
    with pytest.raises(ValueError):
        build_deals(sources, points, lambda **_: raw)


@pytest.mark.e2e
def test_cli_reads_only_the_chosen_cache_and_keeps_the_last_good_export(spot, tmp_path):
    from scripts.study_deals import main

    raw, sources, points = spot
    study = tmp_path / "source"
    cache = tmp_path / "cached"
    output = tmp_path / "deals.json"
    study.mkdir()
    cache.mkdir()
    # A checked-through flop and a blank 9c keep these synthetic weights intact.
    # Both generated files must feed the replay, or a chart loses its source.
    params = postflop_params(sources["foundations"]["example"])
    turn_params = dict(params, board="Ks7d2h9c", flop_actions="X-X")
    turn = dict(
        raw,
        game=dict(raw["game"], board=turn_params["board"], current_street={"type": "TURN"}),
    )
    turns = {"after-checks": extract(turn, turn_params, "check")}
    charts = build_equity({"turn-followups": turns}, lambda **_: turn)
    for name, table in points.items():
        table.update(charts[name])
    material = {
        "nodes": {},
        "fourbet": {},
        "family-points": {},
        "selected-flops": {},
        "foundations": {},
        "priced-replies": sources["foundations"],
        "turn-followups": turns,
        **points,
    }
    for name, data in material.items():
        (study / f"{name}.json").write_text(json.dumps(data))
    turn_key = _cache_key("spot_solution", turn_params)
    (cache / f"{turn_key}.json").write_text(
        json.dumps({"is_null": False, "response": turn})
    )
    key = _cache_key("spot_solution", params)
    path = cache / f"{key}.json"
    path.write_text(json.dumps({"is_null": False, "response": raw}))
    args = [
        "--study-dir",
        str(study),
        "--cache-dir",
        str(cache),
        "--output",
        str(output),
    ]
    main(args)
    before = output.read_bytes()
    deals = json.loads(before)
    assert set(deals) == {"example", "after-checks"}
    assert deals["after-checks"]["line"][1:] == ["X-X", ""]
    assert deals["after-checks"]["board"] == "Ks7d2h9c"
    assert not (study / "deals.json").exists()
    main([*args, "--check"])
    suit_file = study / "suit-decisions.json"
    suit_file.write_text("{}")
    with pytest.raises(ValueError):
        main(args)
    assert output.read_bytes() == before
    suit_file.write_text(json.dumps(points["suit-decisions"]))
    output.write_text("{}")
    with pytest.raises(ValueError):
        main([*args, "--check"])
    assert output.read_text() == "{}"
    output.write_bytes(before)
    path.unlink()
    with pytest.raises(FileNotFoundError):
        main(args)
    assert output.read_bytes() == before
