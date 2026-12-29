"""MTT course comparisons between exact native stages and stack depths."""

import json
from pathlib import Path

import pytest

from tests.test_study_cold_actions import _response

FOLDER = Path("cloudflare/study")


@pytest.fixture(scope="module")
def catalogue():
    return json.loads((FOLDER / "solutions.json").read_bytes())


def test_opening_comparisons_require_all_four_exact_symmetric_prize_stages(catalogue):
    from src.study.approach_depths import depth_tables

    tables = depth_tables(catalogue)
    assert len({t.id for t in tables}) == 20
    for depth in (20, 25, 35, 40, 50):
        sequence = [t for t in tables if t.stacks == (depth,) * 8]
        assert [t.stage for t in sequence] == [
            "PCT25", "BUBBLE180PT", "BUBBLE160PT", "BUBBLE152PT"
        ]
        assert all(t.mode == "ICM" and t.tier == "1000" for t in sequence)
    shortened = [g for g in catalogue if g["gametype"] != tables[-1].tree]
    with pytest.raises(ValueError, match="Missing or ambiguous"):
        depth_tables(shortened)


def test_bb_response_requires_the_same_table_and_actual_opening_price(catalogue):
    from src.study.approach_depths import DepthQueue, depth_tables

    t = depth_tables(catalogue)[0]
    q = DepthQueue([t], {})
    first = next(q.schedule()).task
    wrong = _response(t, "UTG", [], {}, price="R2")
    wrong["game"]["gametype"] = depth_tables(catalogue)[1].tree
    with pytest.raises(ValueError):
        q.resolve(first, wrong)
    assert not q.output
    q.resolve(first, _response(t, "UTG", [], {}, price="R2"))
    reply = next(q.defences()).task
    assert reply.parent == first.id
    assert reply.actor == "BB" and reply.line == "R2-F-F-F-F-F-F"
    with pytest.raises(ValueError):
        q.resolve(reply, _response(t, "BB", [], {"UTG": 2.1}))
    assert list(q.output) == [first.id]


def test_no_partial_export_when_a_required_comparison_cannot_be_verified(catalogue):
    from src.study.approach_depths import replay_depths

    with pytest.raises(ValueError, match="ic-9634-UTG"):
        replay_depths(catalogue, lambda params: None, {})


def test_chip_controls_include_rfi_after_intervening_folds_and_both_blind_prices(catalogue):
    from src.study.approach_depths import DepthQueue, control_tables

    tables = control_tables(catalogue)
    assert [t.stacks for t in tables] == [(d,) * 8 for d in (20, 25, 35, 40, 50)]
    assert all(t.mode == "ChipEV" for t in tables)
    queue = DepthQueue(tables[:1], json.loads((FOLDER / "final-actions.json").read_bytes()))
    tasks = [s.task for s in queue.defences() if s.status == "pending"]
    assert {task.parent for task in tasks} == {
        f"ft-7927-{seat}" for seat in ("UTG+1", "LJ", "HJ", "SB")
    }
    lines = {task.line for task in tasks}
    assert "F-F-F-R2-F-F-F" in lines and "F-F-F-F-F-F-C" in lines
    assert any(line.startswith("F-F-F-F-F-F-R") for line in lines)


def test_reopening_same_bb_branch_only_at_material_sizes(catalogue):
    from src.study.approach_depths import DepthQueue, depth_tables

    q = DepthQueue(depth_tables(catalogue)[:1], {})
    opening = next(q.schedule()).task
    q.resolve(opening, _response(q.tables[0], "UTG", [], {}, price="R2"))
    defence = next(q.defences()).task
    from src.solver.strategy import HAND_TO_169

    folds = ["UTG+1", "LJ", "HJ", "CO", "BTN", "SB"]
    bb = _response(q.tables[0], "BB", folds, {"UTG": 2}, price="R6")
    weights = [0] * 169
    for key, hand in q.nodes[opening.id]["hands"].items():
        weights[HAND_TO_169[key]] = hand["freq"][1]
    bb["players_info"].append(
        {"player": {"position": "UTG"}, "range": weights, "total_eq": None}
    )
    q.resolve(defence, bb)
    replies = list(q.opening_returns())
    assert all(s.task.parent == defence.id for s in replies)
    assert "R2-F-F-F-F-F-F-R6" in {s.task.line for s in replies}


def test_pressure_must_be_for_the_requested_stage_even_if_all_stacks_match():
    from src.study.bubble_tables import pressure_evidence
    from tests.test_study_bubble_tables import _pressure

    tree = "MTTGeneral_ICM8m1000PTPCT25"
    raw = _pressure([20] * 8)
    raw["game"] = {"gametype": tree}
    assert len(pressure_evidence(raw, tree=tree)["bubble_factors"]) == 8
    with pytest.raises(ValueError):
        pressure_evidence(raw, tree="MTTGeneral_ICM8m1000PTBUBBLE152PT")


@pytest.mark.integration
def test_pressure_and_decisions_have_identical_tables_including_deeper_positions(catalogue):
    from src.study.approach_depths import depth_tables
    from math import isfinite

    rows = json.loads((FOLDER / "approach-pressure.json").read_bytes())
    tables = {f"t{t.id}": t for t in depth_tables(catalogue)}
    assert len(rows) == len(tables) == 20
    for row in rows:
        t = tables.pop(row["id"])
        assert row["stage"] == t.stage and row["field"] == 1000
        assert tuple(row["stacks"]) == t.stacks
        assert row["outside"] == row["remaining"] - 8
        assert 0 <= row["shorter"] <= row["outside"]
        assert row["track"] == "equal" + str(int(t.stacks[0]))
        for kind in ("rp", "bf"):
            assert len(row[kind]) == 64
            for i, x in enumerate(row[kind]):
                assert (x is None) if i % 9 == 0 else (isfinite(x) and x > 0)


@pytest.mark.integration
def test_published_approach_nodes_preserve_all_classes_and_all_significant_bb_prices(catalogue):
    from src.study.approach_depths import DepthQueue, control_tables, depth_tables

    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    queue = DepthQueue(depth_tables(catalogue), rows, published=rows.keys())
    openings = list(queue.schedule())
    defences = list(queue.defences())
    repeats = list(queue.opening_returns()) + list(queue.limp_returns())
    calls = list(queue.blind_replies())
    assert sum(s.task.actor == "BB" for s in calls) == 24
    assert sum(s.task.actor in ("CO", "BTN") for s in calls) == 6
    assert sum(s.task.actor == "SB" for s in calls) == 3
    assert len(openings) == 20 * 7
    controls = DepthQueue(
        control_tables(catalogue),
        json.loads((FOLDER / "final-actions.json").read_bytes()) | rows,
        published=rows.keys(),
    )
    replies = list(controls.defences())
    assert all(s.status == "existing" for s in replies)
    assert {s.id for s in openings + defences + replies + repeats + calls if s.id.startswith("ic-")} == rows.keys()
    assert all(s.status == "existing" for s in openings + defences + repeats + calls)
    by_id = {s.id: s for s in repeats}
    assert by_id["ic-11571-BTN-BB-R2-R20"].task.parent == "ic-11571-BTN-BB-R2"
    assert by_id["ic-11596-BTN-BB-R2-R8"].task.actor == "BTN"
    assert "ic-11571-UTG-BB-R2-R20" not in by_id
    for state in openings + defences + replies:
        if state.id in rows:
            assert len(rows[state.id]["hands"]) == 169
    for state in repeats + calls:
        reply = rows[state.id]
        opening = rows[rows[reply["parent"]]["parent"]]
        assert state.via == rows[reply["parent"]]["parent"]
        price = reply["line"][0].removeprefix(opening["line"][0]).lstrip("-").split("-")[0]
        index = next(i for i, a in enumerate(opening["actions"]) if a["code"] == price)
        # On a player's third action, the previous decision already carries
        # the mass of the first action. The cutoff is per original combo.
        projected = set()
        for hand, row in opening["hands"].items():
            combos = 6 if len(hand) == 2 else 4 if hand.endswith("s") else 12
            reach = row["reach"] * row["freq"][index] / combos
            if reach >= 0.005:
                projected.add(hand)
                assert reply["hands"][hand]["reach"] / combos == pytest.approx(reach, abs=0.00021)
        assert reply["hands"].keys() == projected, state.id
    assert len(rows["ic-11571-CO-BB-R2-R20"]["hands"]) == 63
    for table in queue.tables:
        seats = {rows[s.task.parent]["actor"] for s in defences if s.table == table}
        assert seats == {"UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB"}
    # A vanishing 20bb CO open jam must never borrow BB's 2bb response.
    assert "ic-11559-CO-BB-R20" not in rows
    assert rows["ic-11559-CO-BB-R2"]["parent"] == "ic-11559-CO"
    assert rows["ic-11559-BTN-BB-R20"]["actor"] == "BB"

def test_50bb_late_openings_include_the_seats_acting_before_the_bb(catalogue):
    from src.study.approach_depths import DepthQueue, control_tables

    queue = DepthQueue(
        control_tables(catalogue)[-1:],
        json.loads((FOLDER / "final-actions.json").read_bytes()),
    )
    before_bb = {
        (state.task.actor, state.task.line)
        for state in queue.defences()
        if state.task.actor != "BB"
    }
    assert before_bb == {
        ("BTN", "F-F-F-F-R2.1"),
        ("SB", "F-F-F-F-R2.1-F"),
        ("SB", "F-F-F-F-F-R2.1"),
    }

def test_50bb_compares_openers_at_same_12_5bb_reraise_on_both_sides_of_the_bubble_approach(catalogue):
    from src.study.approach_depths import DepthQueue, depth_tables

    tables = [t for t in depth_tables(catalogue) if t.stacks == (50,)*8]
    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    queue = DepthQueue(tables, rows, published=rows.keys())
    answers = list(queue.opening_returns())
    late = [s for s in answers if s.task.actor in ("BTN", "CO")]
    assert {(s.table.stage, s.task.actor, s.task.line) for s in late} == {
        (stage, who, path)
        for stage in ("BUBBLE180PT", "BUBBLE152PT")
        for who, path in (
            ("BTN", "F-F-F-F-F-R2.1-F-R12.5"),
            ("CO", "F-F-F-F-R2.1-F-F-R12.5"),
        )
    }

@pytest.mark.parametrize("table_id", [9634, 11571])
def test_both_20bb_calling_examples_include_all_three_late_folds(catalogue, table_id):
    from src.study.approach_depths import DepthQueue, depth_tables

    table = next(t for t in depth_tables(catalogue) if t.id == table_id)
    data = json.loads((FOLDER / "approach-depths.json").read_bytes())
    queue = DepthQueue([table], data, published=data.keys())
    assert {
        (s.task.actor, s.task.line) for s in queue.defences()
        if s.task.actor != "BB"
    } == {
        ("BTN", "F-F-F-F-R2"),
        ("SB", "F-F-F-F-R2-F"),
        ("SB", "F-F-F-F-F-R2"),
    }

@pytest.mark.parametrize("stage,tid", [("PCT25", 9634), ("BUBBLE152PT", 11571)])
@pytest.mark.parametrize("seat", ["CO", "BTN"])
def test_symmetric_returns_follow_all_six_folds_and_price_of_the_exact_shove(stage, tid, seat):
    from src.study.bubble_showdown import symmetric_return_profile

    nodes = json.loads((FOLDER / "approach-depths.json").read_bytes())
    prefix = f"ic-{tid}-{seat}"
    profile = symmetric_return_profile(nodes, stage, seat)
    assert profile.jam == f"{prefix}-BB-R2"
    assert profile.decision == f"{prefix}-BB-R2-R20"
    assert profile.pot == 41.5 and len(profile.folds) == 6
    assert [nodes[k]["actor"] for k in profile.late] == (
        ["BTN", "SB"] if seat == "CO" else ["SB"]
    )
    # A fold before the button opened is not a fold facing the button.
    last = profile.late[-1]
    with pytest.raises(ValueError):
        symmetric_return_profile({**nodes, last: nodes[f"ic-{tid}-SB"]}, stage, seat)
    wrong = dict(nodes[profile.decision], parent=f"ic-{tid}-BB")
    with pytest.raises(ValueError):
        symmetric_return_profile({**nodes, profile.decision: wrong}, stage, seat)

@pytest.mark.parametrize("tid,price", [(9634, 6), (11571, 6), (11596, 8)])
def test_last_bb_call_starts_from_its_own_three_bet_not_the_button_open(catalogue, tid, price):
    from src.study.approach_depths import DepthQueue, depth_tables

    t = next(t for t in depth_tables(catalogue) if t.id == tid)
    base = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue([t], base, published=base.keys())
    calls = [s for s in q.blind_replies() if s.task.actor == "BB" and s.task.line.count("R") == 3]
    assert len(calls) == 3
    response = next(s for s in calls if s.via == f"ic-{tid}-BTN-BB-R2")
    assert response.task.actor == "BB"
    assert response.task.parent == f"{response.via}-R{price}"
    assert response.task.line == f"F-F-F-F-F-R2-F-R{price}-R{t.stacks[0]}"
    assert all(s.task.line.count("R") == 3 for s in calls)

def test_50bb_calling_boundary_moves_with_the_big_blinds_ako_shove(catalogue):
    from src.study.approach_depths import DepthQueue, depth_tables

    tables = [t for t in depth_tables(catalogue) if t.id in (11883, 12219)]
    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue(tables, rows, published=rows.keys())
    seats = ("UTG", "UTG+1", "LJ", "HJ")
    early = [s.task for s in q.opening_returns() if s.task.actor in seats]
    prices = {(s.actor, s.parent, s.line.split("-")[-1]) for s in early}
    expected = {(seat, f"ic-{t.id}-{seat}-BB-R2", "R12") for t in tables for seat in seats}
    jams = {(seat, f"ic-{t.id}-{seat}-BB-R2", "R50") for t in tables for seat in seats
            if rows[f"ic-{t.id}-{seat}-BB-R2"]["actions"][-1]["freq"] >= .001}
    assert ("LJ", "ic-11883-LJ-BB-R2", "R50") in jams
    assert ("UTG", "ic-12219-UTG-BB-R2", "R50") in jams
    assert prices == expected | jams

@pytest.mark.parametrize("tid", [10744, 11596, 11602, 11883])
def test_limp_response_uses_sb_limp_reach_after_a_blind_raise_to_three(catalogue, tid):
    from src.study.approach_depths import DepthQueue, depth_tables

    t = next(t for t in depth_tables(catalogue) if t.id == tid)
    nodes = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue([t], nodes, published=nodes.keys())
    [reply] = q.limp_returns()
    assert reply.task.actor == "SB"
    assert reply.task.parent == f"ic-{tid}-SB-BB-C"
    assert reply.via == f"ic-{tid}-SB"
    assert reply.task.line == "F-F-F-F-F-F-C-R3"

@pytest.mark.parametrize("tid,seat,base,prices", [
    (11883, "CO", "R2p1-R12p5", {"R25", "R50"}),
    (12219, "BTN", "R2p1-R12p5", {"R25", "R50"}),
    (10744, "SB", "C-R3", {"R6", "R25"}),
    (11596, "SB", "C-R3", {"R7.5", "R25"}),
    (11602, "SB", "C-R3", {"R12"}),
    (11883, "SB", "C-R3", {"R12", "R50"}),
])
def test_last_bb_response_preserves_which_blind_raise_hero_made(catalogue, tid, seat, base, prices):
    from src.study.approach_depths import DepthQueue, depth_tables

    t = next(t for t in depth_tables(catalogue) if t.id == tid)
    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue([t], rows, published=rows.keys())
    parent = f"ic-{tid}-{seat}-BB-{base}"
    targets = [s for s in q.blind_replies() if s.task.parent == parent]
    assert {s.task.line.split("-")[-1] for s in targets} == prices
    for state in targets:
        assert state.task.actor == "BB"
        assert state.via == parent.rsplit("-", 1)[0]
        assert state.task.line.rsplit("-", 1)[0] == rows[parent]["line"][0]

@pytest.mark.parametrize("tid,prices", [(12219, {"R49.9", "R50"}), (11883, {"R50"})])
def test_five_bet_response_uses_the_reached_four_bet_range_and_exact_last_price(catalogue, tid, prices):
    from src.study.approach_depths import DepthQueue, depth_tables

    table = next(t for t in depth_tables(catalogue) if t.id == tid)
    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue([table], rows, published=rows.keys())
    targets = [s for s in q.blind_replies() if s.task and s.task.line.count("R") == 4]
    assert {(s.task.actor, s.task.line.split("-")[-1]) for s in targets} == {
        (actor, price) for actor in ("CO", "BTN") for price in prices
    }
    for s in targets:
        prior = f"ic-{tid}-{s.task.actor}-BB-R2p1-R12p5"
        assert s.task.parent == prior + "-R25"
        assert s.via == prior
        assert s.task.line.rsplit("-", 1)[0] == rows[s.task.parent]["line"][0]

@pytest.mark.parametrize("tid,price", [(11596, "R7.5"), (11883, "R12")])
def test_limp_reraise_meets_a_four_bet_with_the_original_sb_raise_range(catalogue, tid, price):
    from src.study.approach_depths import DepthQueue, depth_tables

    table = next(t for t in depth_tables(catalogue) if t.id == tid)
    rows = json.loads((FOLDER / "approach-depths.json").read_bytes())
    q = DepthQueue([table], rows, published=rows.keys())
    calls = [s for s in q.blind_replies() if s.task and s.task.actor == "SB"]
    prefix = f"ic-{tid}-SB-BB-C-R3"
    assert calls and any(s.task.line.endswith(f"-R{table.stacks[0]}") for s in calls)
    assert all(s.task.parent == prefix + "-" + price.replace(".", "p") for s in calls)
    assert all(s.via == prefix for s in calls)
