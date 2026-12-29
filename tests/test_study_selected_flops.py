"""Explicit HU flop contrasts. No access to a live solver or a real cache."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

from scripts.study_equity import SELECT_INPUTS, _cache_path
from scripts.study_family_points import _reader_sources, main
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, HAND_TO_169
from src.study.course import postflop_params
from src.study.nodes import extract

PARENT = "d80-HJ-CO-4"
THREE = "x-MTTGeneral-40.0-F-F-F-R2.3-F-R6.8-F-F"
BRANCH = "br-d60-CO-BTN-2-R7.5-F-F-R17"
SELECTION = [
    PARENT + "=Qh8d7h",
    PARENT + "=Kh8d7h",
    "d80-LJ-BTN-4=9h8d7h",
    "d80-LJ-BTN-4=AhKhQd",
]


@pytest.fixture(scope="module")
def base():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    return _reader_sources(folder, SELECT_INPUTS)


@pytest.mark.parametrize(
    "key,depth,preflop,oop,ip,pot",
    [
        ("c20-BB-SB", 20, "F-F-F-F-F-F-R3-C", "SB", "BB", 7),
        ("c50-BB-SB", 50, "F-F-F-F-F-F-R3.5-C", "SB", "BB", 8),
        ("c50-BB-CO", 50, "F-F-F-F-R2.3-F-F-C", "BB", "CO", 6.1),
        ("c80-BB-CO", 80, "F-F-F-F-R2.3-F-F-C", "BB", "CO", 6.1),
        ("c80-BB-UTG", 80, "R2.3-F-F-F-F-F-F-C", "BB", "UTG", 6.1),
        ("d50-UTG-BTN-2", 50, "R2.3-F-F-F-F-C-F-F", "UTG", "BTN", 7.1),
        ("d80-UTG-BTN-2", 80, "R2.3-F-F-F-F-C-F-F", "UTG", "BTN", 7.1),
        ("d35-HJ-BTN-2", 35, "F-F-F-R2.2-F-C-F-F", "HJ", "BTN", 6.9),
        ("d35-LJ-HJ-2", 35, "F-F-R2.2-C-F-F-F-F", "LJ", "HJ", 6.9),
        ("d40-LJ-CO-2", 40, "F-F-R2.3-F-C-F-F-F", "LJ", "CO", 7.1),
        ("d60-HJ-CO-2", 60, "F-F-F-R2.3-C-F-F-F", "HJ", "CO", 7.1),
        ("d35-HJ-SB-2", 35, "F-F-F-R2.2-F-F-C-F", "SB", "HJ", 6.4),
        ("d60-CO-SB-2", 60, "F-F-F-F-R2.3-F-C-F", "SB", "CO", 6.6),
    ],
)
def test_deep_turn_practice_starts_after_the_real_open_and_all_folds(
    base, key, depth, preflop, oop, ip, pot
):
    from src.study.selected_flops import selected_plan

    [(first, after)] = selected_plan(base, [key + "=Ks7d2h"])
    assert first.key.startswith(f"srp{depth}-")
    assert first.node["parent"] == key
    assert after.node["parent"] == first.key
    for spot, seat, history in [(first, oop, ""), (after, ip, "X")]:
        assert spot.node["actor"] == seat
        assert spot.node["pot"] == pot
        assert postflop_params(spot.node) == {
            "gametype": "MTTGeneral",
            "depth": depth + 0.125,
            "preflop_actions": preflop,
            "flop_actions": history,
            "turn_actions": "",
            "board": "Ks7d2h",
        }


@pytest.mark.parametrize(
    "key,change",
    [
        ("br-d50-UTG-BTN-2-C", "fold"),
        ("br-d50-UTG-BTN-2-C-F", "fold"),
        ("br-d50-UTG-BTN-2-C-F", "parent"),
        ("br-d50-UTG-BTN-2-C", "depth"),
        ("c50-UTG", "limp"),
        ("d50-UTG-BTN-2", "price"),
        ("d50-UTG-BTN-2", "jam"),
    ],
)
def test_an_open_flat_needs_two_reachable_blind_folds_in_the_same_tree(
    base, key, change
):
    from src.study.selected_flops import selected_plan

    node = deepcopy(base[key])
    if change == "fold":
        next(a for a in node["actions"] if a["code"] == "F")["freq"] = 0
    elif change == "parent":
        node["parent"] = "d80-UTG-BTN-2"
    elif change == "depth":
        node["stacks"][-1] = 80
    elif change == "limp":
        node["actions"].append({"code": "C", "freq": 0, "jam": False})
    elif change == "price":
        node["line"][0] = "R2-F-F-F-F"
    else:
        next(a for a in node["actions"] if a["code"] == "C")["jam"] = True
    with pytest.raises(ValueError):
        selected_plan({**base, key: node}, ["d50-UTG-BTN-2=Ks7d2h"])


@pytest.mark.parametrize("seat", ["CO","BTN","SB","BB"])
def test_middle_position_flat_requires_every_remaining_seat_to_fold(base, seat):
    from src.study.selected_flops import selected_plan

    parent = "d35-LJ-HJ-2"
    key, node = next(
        (key, node) for key, node in base.items()
        if node.get("parent") == parent and node["actor"] == seat
        and node["line"][0] == "F-F-R2.2-C" + "-F" * (POSITION_ORDER.index(seat) - 4)
    )
    change = deepcopy(node)
    next(a for a in change["actions"] if a["code"] == "F")["freq"] = 0
    with pytest.raises(ValueError, match=f"Unverified {seat} fold"):
        selected_plan({**base, key: change}, [parent + "=QhTd4h"])


@pytest.mark.parametrize("calling_seat,closing", [
    ("BTN", "x-MTTGeneral-35.0-F-F-F-R2.2-F-C-F"),
    ("SB", "br-d35-HJ-SB-2-C"),
])
def test_no_heads_up_flop_when_the_last_blind_cannot_fold(base, calling_seat, closing):
    from src.study.selected_flops import selected_plan

    node = deepcopy(base[closing])
    next(a for a in node["actions"] if a["code"] == "F")["freq"] = 0
    with pytest.raises(ValueError, match="Unverified BB fold"):
        selected_plan({**base, closing: node}, [f"d35-HJ-{calling_seat}-2=QhTd4h"])


@pytest.mark.parametrize(
    "parent,label,history,pot",
    [
        ("d30-HJ-BTN-3", "three30-hj-btn", "F-F-F-R2.1-F-R6.3-F-F-C", 15.1),
        (THREE, "three40-hj-btn", "F-F-F-R2.3-F-R6.8-F-F-C", 16.1),
        ("d50-HJ-BTN-3", "three50-hj-btn", "F-F-F-R2.3-F-R6.9-F-F-C", 16.3),
        ("d80-HJ-CO-3", "three80-hj-co", "F-F-F-R2.3-R8-F-F-F-C", 18.5),
        (BRANCH, "f60-co-btn", "F-F-F-F-R2.3-R7.5-F-F-R17-C", 36.5),
        (
            "br-d100-CO-BTN-2-R8-F-F-R21",
            "f100-co-btn",
            "F-F-F-F-R2.3-R8-F-F-R21-C",
            44.5,
        ),
    ],
)
def test_flop_uses_each_actual_nonjam_raise_across_reader_sources(
    base, parent, label, history, pot
):
    from src.study.selected_flops import selected_plan

    board = "Kh8d7h" if parent == "d80-HJ-CO-3" else "AhKhKd"
    [(root, checked)] = selected_plan(base, [parent + "=" + board])
    _, oop, ip = label.upper().split("-")
    assert root.key == f"{label}-{board}" and checked.key == root.key + "-X"
    assert root.node["parent"] == parent and checked.node["parent"] == root.key
    for point, seat, action in [(root, oop, ""), (checked, ip, "X")]:
        assert point.node["actor"] == seat
        assert point.node["pot"] == pot
        assert point.node["line"] == [history, action, ""]
        assert set(point.node["equity"]) == {oop, ip}
        assert postflop_params(point.node)["depth"] == base[parent]["depth"] + 0.125


@pytest.mark.parametrize(
    "key,field,value",
    [
        ("c40-HJ", "limp", None),
        ("d40-HJ-BTN-2", "jam", None),
        (THREE, "line", ["F-F-F-R2.3-F-R6.8-F", "", ""]),
        (THREE, "against", 4),
        (THREE, "defender", "CO"),
        (BRANCH, "parent", "d60-CO-BTN-2"),
        ("br-d60-CO-BTN-2-R7.5-F-F", "actor", "HJ"),
        ("c60-CO", "limp", None),
    ],
)
def test_reraised_flop_requires_the_entire_live_no_limp_chain(base, key, field, value):
    from src.study.selected_flops import selected_plan

    node = deepcopy(base[key])
    if field == "limp":
        node["actions"].append({"code": "C", "freq": 0, "jam": False})
    elif field == "jam":
        next(a for a in node["actions"] if a["code"] == "R6.8")["jam"] = True
    else:
        node[field] = value
    parent = THREE if node["depth"] == 40 else BRANCH
    with pytest.raises(ValueError):
        selected_plan({**base, key: node}, [parent + "=AhKhKd"])


@pytest.mark.integration
def test_turn_and_reply_readers_keep_the_earlier_preflop_sources(tmp_path):
    from scripts.study_equity import PRICE_INPUTS
    from scripts.study_turn_followups import _sources
    from src.study.priced_replies import opening_pairs

    folder = Path(__file__).parents[1] / "cloudflare/study"
    for source in (*PRICE_INPUTS, "duels", "blinds", "branches", "continuations"):
        if source != "selected-flops":
            (tmp_path / f"{source}.json").symlink_to(folder / f"{source}.json")
    selected = {
        label: {
            "actor": seat,
            "equity": dict.fromkeys(seats),
            "mode": "ChipEV",
            "gametype": "MTTGeneral",
            "street": "flop",
            "depth": depth,
            "parent": parent,
            "board": "AhKhKd",
            "line": [pre, "", ""],
        }
        for label, seat, seats, depth, parent, pre in [
            ("three", "HJ", ("HJ", "BTN"), 40, THREE, "F-F-F-R2.3-F-R6.8-F-F-C"),
            ("four", "CO", ("CO", "BTN"), 60, BRANCH, "F-F-F-F-R2.3-R7.5-F-F-R17-C"),
        ]
    }
    (tmp_path / "selected-flops.json").write_text(json.dumps(selected))
    current, _ = _sources(tmp_path)
    assert set(selected) <= dict(opening_pairs(current)).keys()


def test_request_only_named_boards_on_the_correct_nonjam_four_bet(base):
    from src.study.selected_flops import selected_plan

    plan = selected_plan(base, SELECTION)
    assert len(plan) == 4
    for (root, checked), spec in zip(plan, SELECTION, strict=True):
        parent, board = spec.split("=")
        hj = parent == PARENT
        line = "F-F-F-R2.3-R8-F-F-F-R21.8-C" if hj else "F-F-R2.3-F-F-R8-F-F-R21-C"
        prefix = "f80-hj-co-" if hj else "f80-lj-btn-"
        assert (root.key, checked.key) == (prefix + board, prefix + board + "-X")
        assert (root.node["actor"], checked.node["actor"]) == (
            ("HJ", "CO") if hj else ("LJ", "BTN")
        )
        assert root.node["parent"] == parent and checked.node["parent"] == root.key
        for p in (root, checked):
            assert p.node["pot"] == (46.1 if hj else 44.5)
            assert postflop_params(p.node) == {
                "gametype": "MTTGeneral",
                "depth": 80.125,
                "board": board,
                "preflop_actions": line,
                "flop_actions": "X" if p is checked else "",
                "turn_actions": "",
            }


@pytest.mark.parametrize(
    "spec",
    [
        "d80-HJ-CO-4jam=Kh8d7h",
        "d30-HJ-BTN-3=Ks7s2s",
        "d80-CO-BTN-4=Ad6s2h",
        "d80-CO-BTN-4=Ks7s2s",
        "c50-BB-BTN=Ks7d2h",
        "no-such-parent=Qh8d7h",
        PARENT + "=KhKh7h",
        PARENT + "=Kx8d7h",
        PARENT + "=Kh8d7h9s",
        PARENT,
        SELECTION[0],
        PARENT + "=7h8dQh",
    ],
)
def test_invalid_parent_or_repeated_physical_board_is_not_a_new_request(base, spec):
    from src.study.selected_flops import selected_plan

    with pytest.raises(ValueError):
        selected_plan(base, [SELECTION[0], spec])


@pytest.mark.parametrize("change", ["dead", "size", "tree", "actor", "seat", "chain"])
def test_reject_a_different_history_before_requesting(base, change):
    from src.study.selected_flops import selected_plan

    parent = deepcopy(base[PARENT])
    if change == "dead":
        next(a for a in parent["actions"] if a["code"] == "C")["freq"] = 0
    elif change == "size":
        parent["line"][0] = parent["line"][0].replace("R21.8", "R21")
    elif change == "tree":
        parent["gametype"] = "MTTGeneralPKO"
    elif change == "actor":
        parent["actor"] = "HJ"
    elif change == "seat":
        parent["stacks"][0] = 60
    else:
        parent["parent"] = "d80-LJ-BTN-3"
    with pytest.raises(ValueError):
        selected_plan({**base, PARENT: parent}, [SELECTION[0]])


def sample(board="", checked=False, check=0.25):
    """Two live classes. The CO continues only half its prior JJ weight."""
    actor = "CO" if not board or checked else "HJ"
    next_seat = "CO" if actor == "HJ" else "HJ"
    size = 1326 if board else 169
    pot = 46.1 if board else 32.3
    game = {
        "board": board,
        "pot": pot,
        "active_position": actor,
        "is_hand_spot_substitute": False,
        "current_street": {
            "type": "FLOP" if board else "PREFLOP",
            "start_pot": pot,
            "end_pot": pot,
        },
        "players": [
            {
                "position": seat,
                "is_folded": seat not in ("HJ", "CO"),
                "is_active": seat == actor,
                "stack": "80.125",
                "current_stack": 58.2,
                "chips_on_table": 0,
                "bounty_in_bb": None,
            }
            for seat in POSITION_ORDER
        ],
    }
    players = []
    for seat, hand in [("CO", "JJ"), ("HJ", "AA")]:
        reach = [0.0] * size
        equity = [None] * size
        if not board:
            reach[HAND_TO_169[hand]] = 1
        else:
            for i in _CLASS_INDICES[hand]:
                reach[i] = 0.5 if seat == "CO" else check if checked else 1
                equity[i] = 0.5
        players.append(
            {
                "player": {"position": seat},
                "range": reach,
                "hand_eqs": equity,
                "relative_postflop_position": "IP" if seat == "CO" else "OOP",
                "total_eq": 0.5 if board else None,
            }
        )
    choices = {"X": check, "R11.5": 1 - check} if board else {"F": 0.5, "C": 0.5}
    actions = []
    for code, freq in choices.items():
        action = {
            "code": code,
            "position": actor,
            "allin": False,
            "next_position": next_seat,
            "type": "CHECK" if code == "X" else "RAISE",
            "next_street": checked and code == "X",
            "betsize": 11.5 if code == "R11.5" else 0,
            "is_hand_end": False,
            "is_showdown": False,
        }
        actions.append(
            {
                "action": action,
                "total_frequency": freq,
                "strategy": [freq] * size,
                "evs": [0.0] * size,
            }
        )
    return {
        "game": game,
        "warning": None,
        "action_solutions": actions,
        "players_info": players,
        "private": "skip-private-data",
    }


def test_a_previously_sampled_parent_can_replay_full_details_but_not_a_changed_hand(
    base,
):
    from src.study.nodes import examples
    from src.study.selected_flops import selected_checks, selected_plan

    raw = sample()
    raw["players_info"][0]["range"][HAND_TO_169["T2o"]] = 1
    parent = base[PARENT]
    replay = extract(raw, postflop_params(parent), parent["parent"])
    assert "T2o" not in replay["hands"]
    replay["hands"] = examples(raw, "CO", complete=True)
    revised = {**base, PARENT: {**parent, **replay}}
    plan = selected_plan(revised, [SELECTION[0]])
    selected_checks(plan, revised, lambda _: raw)
    replay["hands"]["T2o"]["freq"][0] += 0.01
    with pytest.raises(ValueError):
        selected_checks(plan, revised, lambda _: raw)


@pytest.fixture
def preview(tmp_path, base):
    cache = tmp_path / "cache"
    cache.mkdir()
    parent = base[PARENT]
    old = sample()
    query = postflop_params(parent)
    _cache_path(cache, query).write_text(
        json.dumps({"is_null": False, "response": old})
    )
    revised = {**parent, **extract(old, query, parent["parent"])}
    keep = [PARENT, parent["parent"], "d80-HJ-CO-2", "c80-HJ"]
    nodes = {k: base[k] for k in keep}
    nodes[PARENT] = revised
    for name in ("nodes", "fourbet", "foundations", "duels", "blinds", "family-points"):
        (tmp_path / (name + ".json")).write_text(
            json.dumps(nodes if name == "duels" else {})
        )
    return [
        "--cache-dir",
        str(cache),
        "--study-dir",
        str(tmp_path),
        "--point",
        SELECTION[0],
        "--point",
        SELECTION[1],
    ], cache


@pytest.mark.e2e
def test_custom_preview_never_bootstraps_and_a_resume_only_requests_the_reachable_sides(
    preview, tmp_path, capsys
):
    args, _cache = preview
    requests, waits = [], []
    target = tmp_path / "extra.json"

    def offline():
        pytest.fail("unwanted GTOW initialization")

    def provide(params):
        requests.append((params["board"], params["flop_actions"]))
        return sample(
            params["board"],
            bool(params["flop_actions"]),
            0 if params["board"][0] == "K" else 0.25,
        )

    main(args + ["--details"], provider=offline)
    assert "conditional" in capsys.readouterr().out
    for flags in (["--interval", "19"], ["--line", "c30-BTN"], ["--family", "king"]):
        with pytest.raises(SystemExit):
            main(args + ["--fill", "--limit", "1", *flags], provider=offline)
    main(args + ["--fill", "--limit", "1"], provider=lambda: provide, wait=waits.append)
    assert requests == [("Qh8d7h", "")]
    with pytest.raises(ValueError):
        main(args + ["--output", str(target)], provider=offline)
    assert not target.exists()
    main(args + ["--fill", "--limit", "3"], provider=lambda: provide, wait=waits.append)
    assert requests == [("Qh8d7h", ""), ("Qh8d7h", "X"), ("Kh8d7h", "")]
    assert waits[-1] == 20
    main(args + ["--output", str(target)], provider=offline)
    assert "skip-private-data" not in target.read_text()
    nodes = json.loads(target.read_text())
    first = "f80-hj-co-Qh8d7h"
    assert list(nodes) == [first, first + "-X", "f80-hj-co-Kh8d7h"]
    assert nodes[first]["parent"] == PARENT
    assert nodes[first + "-X"]["hands"]["JJ"]["reach"] == 3
    from scripts.study_equity import SOURCES, read_sources

    (tmp_path / "selected-flops.json").write_text(target.read_text())
    for name in ("priced-replies", "turn-followups"):
        (tmp_path / f"{name}.json").write_text("{}")
    _, merged = read_sources(tmp_path, SOURCES)
    assert all(merged[key] == value for key, value in nodes.items())
    main(args + ["--output", str(target)], provider=offline)
    nodes[first]["hands"]["AA"]["reach"] += 1
    target.write_text(json.dumps(nodes))
    with pytest.raises(ValueError):
        main(args + ["--output", str(target)], provider=offline)
    assert json.loads(target.read_text()) == nodes


@pytest.mark.integration
@pytest.mark.parametrize("bad", ["preflop", "menu", "reach", "checked", "deal"])
def test_reject_drift_before_cache_or_downstream_requests(preview, bad):
    args, cache = preview
    if bad == "preflop":
        path = next(cache.glob("*.json"))
        altered = sample()
        altered["action_solutions"][0]["total_frequency"] = 0.2
        path.write_text(json.dumps({"is_null": False, "response": altered}))
    observed = []

    def provide(params):
        observed.append(params)
        raw = sample(params["board"], bool(params["flop_actions"]))
        if bad == "menu":
            raw["action_solutions"][1]["action"]["betsize"] = 10
        elif bad == "reach" or (bad == "checked" and len(observed) == 2):
            raw["players_info"][0]["range"][_CLASS_INDICES["JJ"][0]] = 0.1
        elif bad == "deal":
            raw["players_info"][0]["total_eq"] = 0.4
            raw["players_info"][1]["total_eq"] = 0.6
        return raw

    with pytest.raises(ValueError):
        main(
            args + ["--fill", "--limit", "4"],
            provider=lambda: provide,
            wait=lambda _: None,
        )
    assert len(observed) == {"preflop": 0, "checked": 2}.get(bad, 1)
    assert len(list(cache.glob("*.json"))) == (2 if bad == "checked" else 1)


@pytest.mark.integration
def test_explicit_oop_only_keeps_a_rare_check_and_never_requests_or_exports_ip(
    preview, tmp_path
):
    args, cache = preview
    args = args[:-4] + ["--oop-only", SELECTION[0]]
    observed = []

    def fake(params):
        observed.append(params["flop_actions"])
        return sample(params["board"], check=0.0001)

    main([*args, "--fill", "--limit", "2"], provider=lambda: fake, wait=lambda _: None)
    assert observed == [""]
    export = tmp_path / "first.json"
    main([*args, "--output", str(export)])
    first = json.loads(export.read_text())
    assert list(first) == ["f80-hj-co-Qh8d7h"]
    node = next(iter(first.values()))
    assert next(a["freq"] for a in node["actions"] if a["code"] == "X") == 0.0001
    checked = dict(postflop_params(node), flop_actions="X")
    bad = sample(checked["board"], True, 0.0001)
    bad["warning"] = "ZERO_RANGE"
    _cache_path(cache, checked).write_text(
        json.dumps({"is_null": False, "response": bad})
    )
    main([*args, "--output", str(export)])
    with pytest.raises(ValueError):
        main([*args[:-2], "--point", SELECTION[0], "--output", str(export)])
    assert json.loads(export.read_text()) == first
