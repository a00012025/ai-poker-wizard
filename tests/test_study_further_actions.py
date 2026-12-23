"""Single Size decisions beyond the original 2bb defence and third-player panels."""

import json
from collections import Counter
from copy import deepcopy

import pytest

from scripts.study_expand_tables import _sources
from src.gtow.cache import _cache_key
from src.solver.strategy import HAND_TO_169
from src.study.approach_actions import reply_tables
from src.study.branches import SB_FIRST, Branch
from src.study.cold_actions import ColdQueue
from tests.test_study_cold_actions import CO, FOLDER, _response


@pytest.fixture(scope="module")
def tables():
    return reply_tables(json.loads((FOLDER / "solutions.json").read_bytes()))


@pytest.fixture(scope="module")
def published(tables):
    active = {(t.tree, t.stacks) for t in tables}
    return {
        k: n
        for k, n in _sources(None, None, approach=True, include_defences=True)[
            2
        ].items()
        if not n["board"] and (n["gametype"], tuple(n["stacks"])) in active
    }


def test_blind_3bet_replay_preserves_bb_action_mass_after_a_completion(
    tables, published
):
    # At 160 left 32o has 93.21% reach, of which 80.41 percentage points
    # went into BB's 2.5bb raise. The latter number is already an absolute mass.
    t = next(t for t in tables if t.id == 11588)
    q = ColdQueue([t], published)
    task = Branch(
        t.tier,
        "t11588-BB-limp",
        t.tree,
        t.stacks,
        SB_FIRST + "-C-R2.5",
        "SB",
        "sb-response",
        (t.id,),
    )
    node = q.nodes[task.parent]
    assert node["hands"]["32o"]["reach"] / 12 == pytest.approx(0.9321)
    i = next(i for i, a in enumerate(node["actions"]) if a["code"] == "R2.5")
    weights = [0.0] * 169
    for hand, info in node["hands"].items():
        weights[HAND_TO_169[hand]] = info["freq"][i]
    assert weights[HAND_TO_169["32o"]] == 0.8041
    raw = {"players_info": [{"player": {"position": "BB"}, "range": weights}]}
    q._ranges(task, raw)
    weights[HAND_TO_169["32o"]] *= 0.9321
    with pytest.raises(ValueError, match="BB"):
        q._ranges(task, raw)


@pytest.mark.integration
def test_five_stage_plan_requires_the_correct_price_and_previous_decision(
    tables, published
):
    from src.study.further_actions import FurtherQueue

    q = FurtherQueue(tables, published)
    states = list(q.schedule())
    assert len(q.states()) == len(states)
    assert Counter((topic, s.status) for topic, _, s in states) == {
        ("fourbet", "existing"): 15 + 18,  # BTN after CO, then six full blind sequences
        ("fourbet", "pending"): 20,  # 11 BTN decisions, nine new small blinds
        ("fourbet", "blocked"): 18,
        ("far", "pending"): 17,
        ("far", "blocked"): 11,
        ("bvb", "existing"): 11,
        ("bvb", "pending"): 39,
        ("utg-bb", "pending"): 30,
        ("utg+1-bb", "pending"): 29,
        ("utg+1-bb", "unreachable"): 1,
        ("lj-bb", "pending"): 30,
        ("hj-bb", "pending"): 28,
        ("hj-bb", "unreachable"): 2,
        ("co-bb", "pending"): 30,
        ("third", "existing"): 45,
        ("third", "pending"): 45,
        ("third", "blocked"): 45,
    }
    ready = [s.task for _, _, s in states if s.status == "pending"]
    assert len({t.path for t in ready}) == len(ready) == 151 + 117
    assert all(s.status == "existing" for _, slot, s in states if slot == "CO-BTN")
    assert all(t.path not in q.index and t.parent in q.nodes for t in ready)
    assert {(t.line, t.actor) for t in ready if t.parent == "cold-7979-cold-CO"} == {
        (CO + "-R5.5-F-F-R11", "BTN"),
        (CO + "-R5.5-F-F-RAI", "BTN"),
    }
    assert {(t.line, t.actor) for t in ready if t.parent == "cold-8026-cold-CO"} == {
        (CO + "-R4.5-F-F-R20", "BTN"),
    }
    assert {(t.line, t.actor) for t in ready if t.parent == "t9524-BTN"} == {
        ("F-F-F-F-F-R14.9", "SB"),
        ("F-F-F-F-F-R15", "SB"),
    }
    assert {(t.line, t.actor) for t in ready if t.parent == "t11588-BB-limp"} == {
        (SB_FIRST + "-C-R2.5", "SB"),
        (SB_FIRST + "-C-R10", "SB"),
    }
    assert {t.line for t in ready if t.parent == "od-11588-HJ-SB"} == {
        "F-F-F-R2-F-F-R9.9",
        "F-F-F-R2-F-F-R10",
    }
    assert {t.line for t in ready if t.parent == "t11601-BB-CO"} == {
        CO + "-F-F-R4.5",
        CO + "-F-F-R15",
    }
    assert all(t.actor == "BB" for t in ready if t.line.endswith("-R9.9"))
    assert {
        s.id
        for topic, _, s in states
        if topic.endswith("-bb") and s.status == "unreachable"
    } == {"fu-11564-UTG+1-BB-R30", "fu-11594-HJ-BB-R30", "fu-11564-HJ-BB-R30"}
    for topic, _, state in states:
        if topic.endswith("-bb") and state.status == "pending":
            opener = topic.removesuffix("-bb").upper()
            parent = published[state.task.parent]
            assert parent["actor"] == "BB"
            assert published[parent["parent"]]["actor"] == opener
            assert state.task.line.startswith(parent["line"][0] + "-")
            assert state.task.actor == opener
    assert all(t.params["depth"] == t.stacks[0] + 0.125 for t in ready)
    for t in tables:
        third = list(q.schedule(topics=["third"], tables=[t.id]))
        assert {slot for _, slot, s in third if s.status == "pending"} == {
            "UTG+1-BB",
            "LJ-BB",
            "HJ-BB",
        }
    assert all(
        s.table.id == 9524 for _, _, s in q.schedule(tracks=["far"], stages=["180"])
    )
    with pytest.raises(ValueError):
        list(q.schedule(tables=[11588, 999999]))


def _pending(q, line):
    return next(
        s.task
        for s in q.states()
        if s.task and s.task.line == line and s.status == "pending"
    )


@pytest.mark.parametrize("fold", [True, False])
def test_far_second_seat_opens_only_after_an_actual_fold(tables, published, fold):
    from src.study.further_actions import FurtherQueue

    t = next(t for t in tables if t.id == 9524)
    q = FurtherQueue([t], published)
    line = "F-F-F-F-R20"
    task = _pending(q, line)
    raw = _response(t, "BTN", ["UTG", "UTG+1", "LJ", "HJ"], {"CO": 20}, price="C")
    raw["action_solutions"][1]["action"]["allin"] = True
    if not fold:
        for row, p in zip(raw["action_solutions"], [0, 1]):
            row.update(total_frequency=p, strategy=[p] * 169)
    q.resolve(task, raw)
    follow = [s for s in q.states() if s.task and s.task.line == line + "-F"]
    if fold:
        assert [(s.task.parent, s.task.actor, s.status) for s in follow] == [
            (task.id, "SB", "pending")
        ]
    else:
        assert not follow
        assert any(s.status == "unreachable" and task.id in s.note for s in q.states())


@pytest.mark.parametrize(
    "fault", ["actor", "price", "partial", "429", "substitute", "allin", "zero"]
)
def test_underpush_cannot_be_relabelled_as_a_shove_or_a_missing_result(
    tables, published, fault
):
    from src.study.further_actions import FurtherQueue

    t = next(t for t in tables if t.id == 11588)
    q = FurtherQueue([t], published)
    task = _pending(q, CO + "-F-R9.9")
    raw = _response(
        t, "BB", ["UTG", "UTG+1", "LJ", "HJ", "BTN"], {"CO": 2, "SB": 9.9}, price="R15"
    )
    raw["action_solutions"][1]["action"]["allin"] = True
    if fault == "actor":
        raw["game"]["active_position"] = "CO"
    if fault == "price":
        raw["game"]["preflop_actions"] = CO + "-F-R10"
    if fault == "partial":
        raw["players_info"][0]["range"][0] = 0.3
    if fault == "429":
        raw = None
    if fault == "substitute":
        raw["game"]["is_hand_spot_substitute"] = True
    if fault == "allin":
        raw["action_solutions"][1]["action"]["allin"] = False
    if fault == "zero":
        assert q.resolve(task, {"warning": "ZERO_RANGE"}) == "ZERO_RANGE"
        assert any(s.id == task.id and s.note == "ZERO_RANGE" for s in q.states())
        assert not q.output
        return
    with pytest.raises((ValueError, RuntimeError)):
        q.resolve(task, raw)
    assert not q.output and not q.rejected
    assert _pending(q, task.line) == task


def _all_in_call(table, seat):
    folded = ["UTG", "UTG+1", "LJ", "HJ"]
    if seat == "SB":
        folded.append("BTN")
    raw = _response(table, seat, folded, {"CO": 20}, price="C")
    raw["action_solutions"][1]["action"]["allin"] = True
    return raw


@pytest.mark.e2e
def test_cached_prefix_resumes_at_next_actor_stops_on_429_and_verifies_replay(
    tables, published, tmp_path, monkeypatch, capsys
):
    from scripts.study_further_actions import main
    from src.study.cold_actions import SOURCES
    from src.study.further_actions import FurtherQueue

    t = next(t for t in tables if t.id == 9524)
    q = FurtherQueue([t], published)
    task = _pending(q, "F-F-F-F-R20")
    monkeypatch.chdir(tmp_path)
    study = tmp_path / "cloudflare/study"
    study.mkdir(parents=True)
    for name in SOURCES:
        (study / f"{name}.json").write_text("{}")
    (study / "solutions.json").symlink_to(FOLDER / "solutions.json")
    (study / "cold-actions.json").write_text(json.dumps(published))
    cache = tmp_path / "fixtures"
    cache.mkdir()
    path = cache / (_cache_key("spot_solution", task.params) + ".json")
    path.write_text(json.dumps({"is_null": False, "response": _all_in_call(t, "BTN")}))
    initial = path.read_bytes()
    out = tmp_path / "run.json"
    args = [
        "--topic",
        "far",
        "--table",
        "9524",
        "--output",
        str(out),
        "--cache-dir",
        str(cache),
    ]
    calls = []

    def provider(*, interval, stop_on_429):
        assert interval == 23 and stop_on_429

        def request(params):
            calls.append(params["preflop_actions"])
            if len(calls) > 1:
                raise RuntimeError("GTOW HTTP 429")
            return _all_in_call(t, "SB")

        return request

    main(args, provider=provider)
    assert not calls and not out.exists() and not out.with_suffix(".replays").exists()
    assert "cache=1" in capsys.readouterr().out
    with pytest.raises(RuntimeError, match="429"):
        main(args + ["--interval", "23", "--limit", "3", "--fill"], provider=provider)
    assert calls == ["F-F-F-F-R20-F", "F-F-F-F-F-R14.9"]
    assert path.read_bytes() == initial
    stored = json.loads(out.read_bytes())
    assert len(stored) == 2
    assert stored[task.id]["actor"] == "BTN"
    assert next(n for n in stored.values() if n["actor"] == "SB")["parent"] == task.id
    assert all(
        n["bounties"] == [None] * 8 and len(n["hands"]) == 169 for n in stored.values()
    )
    panels = tmp_path / "panels.json"
    path.unlink()  # Verification must also work on a staged live response without a cache.
    main(args + ["--verify", "--panels", str(panels)], provider=provider)
    assert set(json.loads(panels.read_bytes())["9524"].values()) == set(stored)
    assert len(calls) == 2
    # A later publication must not let the export serve as its own replay.
    (study / "further-actions.json").write_bytes(out.read_bytes())
    record = out.with_suffix(".replays") / f"{task.id}.json"
    replayer = record.read_bytes()
    record.unlink()
    with pytest.raises(ValueError, match="replay"):
        main(args + ["--verify"], provider=provider)
    record.write_bytes(replayer)
    stored[task.id]["hands"]["KQs"]["ev"][0] = 99
    out.write_text(json.dumps(stored))
    with pytest.raises(ValueError):
        main(args + ["--fill", "--limit", "1", "--interval", "23"], provider=provider)
    assert len(calls) == 2


@pytest.mark.parametrize(
    "args",
    [
        ["--fill"],
        ["--fill", "--limit", "0"],
        ["--interval", "19"],
        ["--interval", "nan"],
        ["--output", "cloudflare/study/test.json"],
        ["--cache-dir", "foo", "--output", "foo/test.json"],
        ["--output", "/tmp/test.json", "--panels", "/tmp/test.json"],
        ["--limit", "1"],
    ],
)
def test_invalid_export_options_never_start_the_provider(args):
    from scripts.study_further_actions import main

    with pytest.raises(SystemExit):
        main(
            args,
            provider=lambda **_: pytest.fail("invalid options initialized provider"),
        )


@pytest.mark.parametrize("offers_raise", [True, False])
def test_new_btn_fourbet_prices_follow_both_folds_and_only_those_offered(
    tables, published, offers_raise
):
    from src.study.further_actions import FurtherQueue

    t = next(t for t in tables if t.id == 10237)
    q = FurtherQueue([t], published)
    # This table has no published SB after BTN's 5bb raise.
    line = CO + "-R5"
    folded = ["UTG", "UTG+1", "LJ", "HJ"]
    commits = {"CO": 2, "BTN": 5}
    task = _pending(q, line)
    for blind in ("SB", "BB"):
        assert task.actor == blind
        q.resolve(task, _response(t, blind, folded, commits, price="R10"))
        folded.append(blind)
        line += "-F"
        child = _pending(q, line)
        assert child.parent == task.id
        task = child
    assert task.actor == "CO"
    raw = _response(t, "CO", folded, commits, price="C")
    parent = published["t10237-CO"]
    for h, row in parent["hands"].items():
        raw["players_info"][0]["range"][HAND_TO_169[h]] = row["freq"][1]
    if offers_raise:
        base = raw["action_solutions"][1]
        base.update(total_frequency=0.10, strategy=[0.10] * 169)
        for price, jam in [("R10", False), ("R30", True)]:
            action = deepcopy(base)
            action["action"].update(code=price, allin=jam)
            raw["action_solutions"].append(action)
    q.resolve(task, raw)
    decisions = [s for _, _, s in q.schedule(topics=["fourbet"])]
    if offers_raise:
        assert {
            (s.task.actor, s.task.parent, s.task.line)
            for s in decisions
            if s.status == "pending"
        } == {("BTN", task.id, line + "-R10"), ("BTN", task.id, line + "-R30")}
    else:
        assert any(
            s.status == "unreachable" and s.note and not s.task for s in decisions
        )
        assert all(s.status != "pending" for s in decisions)


def test_selected_anchors_cannot_jump_over_a_known_impossible_fold(tables, published):
    from src.study.further_actions import FurtherQueue

    t = next(t for t in tables if t.id == 9524)
    copy = dict(published)
    btn = copy["od-9524-CO-BTN"] = deepcopy(copy["od-9524-CO-BTN"])
    fold = next(a for a in btn["actions"] if a["code"] == "F")
    btn["actions"][1]["freq"] += fold["freq"]
    fold["freq"] = 0
    with pytest.raises(ValueError):
        list(FurtherQueue([t], copy).schedule(topics=["co-bb"]))


def test_known_fourbet_prices_have_priority_over_new_unknown_prices(tables, published):
    from src.study.further_actions import FurtherQueue

    queue = FurtherQueue(tables, published)
    ready = [
        s.task
        for _, _, s in queue.schedule(topics=["fourbet"])
        if s.status == "pending"
    ]
    assert [t.actor for t in ready] == ["BTN"] * 11 + ["SB"] * 9


@pytest.mark.integration
@pytest.mark.parametrize(
    ("table_id", "small"),
    [(9572, "R5"), (9524, "R4.5"), (11588, "R5"), (11601, "R5")],
)
def test_far_utg_can_only_reply_to_original_big_blind_prices(
    tables, published, table_id, small
):
    from src.study.further_actions import FurtherQueue

    q = FurtherQueue(tables, published)
    decisions = list(q.schedule(topics=["utg-bb"], tables=[table_id]))
    assert {s.task.actor for _, _, s in decisions} == {"UTG"}
    assert {s.task.parent for _, _, s in decisions} == {f"t{table_id}-BB-UTG"}
    assert {s.task.line for _, _, s in decisions} == {
        f"R2-F-F-F-F-F-F-{code}" for code in (small, "R15")
    }
    assert {s.id for _, _, s in decisions} == {
        f"fu-{table_id}-UTG-BB-{code}" for code in (small, "R15")
    }


@pytest.mark.integration
def test_existing_single_size_response_preempts_an_equivalent_further_price(tmp_path):
    from scripts.study_further_actions import main

    output = tmp_path / "panels.json"
    main(
        [
            "--topic",
            "utg-bb",
            "--table",
            "7979",
            "--output",
            str(tmp_path / "stage.json"),
            "--panels",
            str(output),
        ]
    )
    assert (
        json.loads(output.read_bytes())["7979"]["UTG-BB-RAI"] == "ft-7979-UTG-BB-R2-RAI"
    )


@pytest.mark.integration
@pytest.mark.parametrize("table_id,small", [(11601, "R5"), (9524, "R4.5")])
def test_bb_reply_only_after_an_offered_fourbet(tables, published, table_id, small):
    from src.study.further_actions import FurtherQueue

    filters = dict(topics=["utg-bb-return"], tables=[table_id])
    assert not list(FurtherQueue(tables, published).schedule(**filters))
    saved = json.loads((FOLDER / "further-actions.json").read_bytes())
    q = FurtherQueue(tables, published, saved)
    # Both BB raises have an UTG response, but only the small one allows
    # another raise. A future saved decision should resolve to the same path.
    entries = [state for _, _, state in q.schedule(**filters) if state.task]
    assert len(entries) == 1
    slot = entries[0]
    assert slot.id == f"fu-{table_id}-UTG-BB-{small}-R15"
    assert slot.task.actor == "BB"
    assert slot.task.parent == f"fu-{table_id}-UTG-BB-{small}"
    assert slot.task.line == f"R2-F-F-F-F-F-F-{small}-R15"
