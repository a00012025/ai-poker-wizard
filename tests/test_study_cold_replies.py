"""Three-way jams must follow the exact priced decision in the published tree."""

from collections import Counter
from copy import deepcopy
import json
from pathlib import Path

import pytest

from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from src.study.cold_actions import ColdQueue

FOLDER = Path(__file__).parents[1] / "cloudflare" / "study"
CO = "F-F-F-F-R2-F"
BB = "cold-7979-CO-jam-BB"
BACK = "cold-7979-CO-jam-back"
CATCH = "cold-7979-CO-catch"


@pytest.fixture(scope="module")
def source():
    from scripts.study_cold_actions import sources

    tables, base = sources(FOLDER)
    checkpoint = json.loads((FOLDER / "cold-actions.json").read_text())
    # Always start before the first new reply, even once they are published.
    original = {
        k: n
        for k, n in checkpoint.items()
        if not k.endswith(("-jam-BB", "-jam-back", "-catch"))
    }
    return tables, base, original


def queue(source, table=7979, **kwargs):
    tables, base, original = source
    selected = [t for t in tables if t.id == table]
    snapshot = {
        k: n
        for k, n in original.items()
        if k.startswith((f"f{table}-", f"cold-{table}-"))
    }
    return ColdQueue(selected, base, snapshot, replies=True, **kwargs)


def test_every_reply_has_one_real_parent_or_reuses_the_exact_ten_blind_line(source):
    q = ColdQueue(*source, replies=True)
    # Keep the original 22-table price snapshot stable while the optional
    # 180-left defences and their children are published incrementally.
    all_states = q.states()
    assert Counter(s.table.id for s in all_states if s.table.tier == "180") == {
        10237: 9,
        10246: 9,
        9524: 9,
    }
    states = [s for s in all_states if s.table.tier != "180"]
    assert len(states) == 22 * 3 * 3
    pending = [s for s in states if s.status == "pending"]
    assert Counter(s.table.tier for s in pending) == {
        "core": 30,
        "250": 18,
        "160": 18,
        "ft": 18,
    }
    assert len({s.task.path for s in pending}) == 84
    assert sum(s.status == "blocked" for s in states) == 42
    assert sum(s.status == "unreachable" for s in states) == 24
    for state in pending:
        task = state.task
        parent = q.nodes[task.parent]
        price = task.line.split("-")[-1]
        action = next(a for a in parent["actions"] if a["code"] == price)
        assert action["jam"] and action["freq"] > 0 and price.startswith("R")
        assert task.line == parent["line"][0] + "-" + price
    legacy = [t for t in q.tables if t.tier != "180"]
    original = json.loads((FOLDER / "third.json").read_bytes())
    assert ColdQueue(*source).panels(legacy) == {
        str(t.id): original[str(t.id)] for t in legacy
    }
    panels = q.panels(legacy)
    assert sum(map(len, panels.values())) == 48
    for k, row in panels.items():
        assert row == {
            f"{p}-jam-{step}": f"cold-{k}-{p}-{step}"
            for p in ["CO", "UTG", "BTN"]
            for step in ["BB", "back"]
        }
    # The 9.9bb option exists in 11588, 21.9bb in 9370. Neither is all-in.
    assert q.nodes[panels["11588"]["CO-jam-BB"]]["line"][0] == CO + "-R10"
    expected = {
        "cold-9370-UTG-catch": ("SB", "R2-F-F-F-F-F-R7-F-R22"),
        "cold-9370-CO-catch": ("SB", CO + "-R6.5-F-R24"),
        "cold-17657-BTN-catch": ("SB", "F-F-F-F-F-R2-R7-F-R32"),
        "cold-17657-UTG-jam-BB": ("BB", "R2-F-F-F-F-F-R34"),
        BB: ("BB", CO + "-RAI"),
        CATCH: ("SB", CO + "-R6-F-RAI"),
    }
    assert {
        s.id: (s.task.actor, s.task.line) for s in pending if s.id in expected
    } == expected


def _weights(n, code):
    i = next(i for i, a in enumerate(n["actions"]) if a["code"] == code)
    weights = [0.0] * 169
    for name, h in n["hands"].items():
        weights[HAND_TO_169[name]] = h["freq"][i]
    return weights


def _reply(q, actor):
    """A CO 2bb open on Single Size 30bb. Only SB's closing call faces a 4bet."""
    catch = actor == "SB"
    chips = {"CO": 30 if catch else 2, "SB": 6 if catch else 30, "BB": 1}
    players = [
        {
            "position": p,
            "is_active": p == actor,
            "is_folded": p not in chips or (p == "BB" and actor != "BB"),
            "stack": 30.125,
            "chips_on_table": chips.get(p, 0),
            "current_stack": 30 - chips.get(p, 0),
            "bounty_in_bb": None,
        }
        for p in POSITION_ORDER
    ]
    co = _weights(q.nodes["f7979-CO"], "R2")
    if catch:
        jam = _weights(q.nodes["cold-7979-CO-back"], "RAI")
        co = [a * b for a, b in zip(co, jam, strict=True)]
    info = {
        "CO": co,
        "SB": _weights(q.nodes["cold-7979-CO-SB"], "R6" if catch else "RAI"),
    }
    if actor == "BB":
        info["BB"] = [1] * 169
    return {
        "warning": None,
        "game": {
            "players": players,
            "gametype": q.tables[0].tree,
            "active_position": actor,
            "pot": 1 + sum(chips.values()),
            "is_hand_spot_substitute": False,
            "board": "",
            "current_street": {"type": "PREFLOP"},
        },
        "players_info": [
            {"player": {"position": p}, "range": weights, "total_eq": None}
            for p, weights in info.items()
        ],
        "action_solutions": [
            {
                "action": {"code": code, "position": actor, "allin": code == "C"},
                "total_frequency": f,
                "strategy": [f] * 169,
                "evs": [0] * 169,
            }
            for code, f in [("F", 0.9), ("C", 0.1)]
        ],
    }


def test_bb_must_act_before_co_and_second_investment_filters_the_openers_range(source):
    q = queue(source)
    states = {s.id: s for s in q.states()}
    assert states[BACK].task is None
    with pytest.raises(RuntimeError):
        q.resolve(states[BB].task, None)
    assert BB not in q.rejected
    wrong = _reply(q, "BB")
    wrong["game"]["players"][4]["is_folded"] = True
    with pytest.raises(ValueError):
        q.resolve(states[BB].task, wrong)
    q.resolve(states[BB].task, _reply(q, "BB"))
    back = next(s.task for s in q.states() if s.id == BACK)
    assert (back.actor, back.line, back.parent) == ("CO", CO + "-RAI-F", BB)
    q.resolve(back, _reply(q, "CO"))
    task = states[CATCH].task
    raw = _reply(q, "SB")
    stale = deepcopy(raw)
    stale["players_info"][0]["range"] = _weights(q.nodes["f7979-CO"], "R2")
    with pytest.raises(ValueError, match="CO"):
        q.resolve(task, stale)
    q.resolve(task, raw)
    n = q.output[CATCH]
    assert (n["pot"], n["actor"], n["parent"]) == (38, "SB", "cold-7979-CO-back")
    assert {BB, BACK, CATCH} <= set(q.panels(q.tables)["7979"].values())
    # The original CLI remains valid even when this file includes new replies.
    normal = ColdQueue(q.tables, source[1], q.output)
    assert len(normal.states()) == 24
    assert normal.panels(q.tables)["7979"]["CO-back"] == "cold-7979-CO-back"


@pytest.mark.parametrize("missing", [False, True])
def test_no_jam_and_zero_weight_are_different_from_a_missing_response(source, missing):
    key = "cold-7979-CO-SB"
    original = deepcopy(source[2][key])
    rows = original["actions"]
    assert rows[-1]["code"] == "RAI"
    rows[0]["freq"] += rows[-1]["freq"]
    rows[-1]["freq"] = 0
    if missing:
        rows.pop()
        for h in original["hands"].values():
            h["freq"][0] += h["freq"].pop()
            h["ev"].pop()
        original["grid"] = "".join(
            "0" if digit == "3" else digit for digit in original["grid"]
        )
    # Use a prior source to avoid mutating any published decision on disk.
    tables, base, nodes = source
    extra = {**base, key: original}
    table = next(t for t in tables if t.id == 7979)
    saved = {k: n for k, n in nodes.items() if k != key and "7979-" in k}
    q = ColdQueue([table], extra, saved, replies=True)
    states = {s.id: s for s in q.states()}
    assert states[BB].status == states[BACK].status == "unreachable"
    assert ("not offered" if missing else "no weight") in states[BB].note
    assert states[CATCH].status == "pending"


def test_zero_range_never_promotes_an_opener_without_a_real_bb_fold(source):
    q = queue(source)
    task = next(s.task for s in q.states() if s.id == BB)
    assert q.resolve(task, {"warning": "ZERO_RANGE"}) == "ZERO_RANGE"
    again = queue(source, rejected=q.rejected)
    states = {s.id: s for s in again.states()}
    assert states[BACK].status == "unreachable"
    assert states[BB].note == "ZERO_RANGE"
    assert states[CATCH].status == "pending"
    assert not again.panels(again.tables)


def test_a_real_zero_fold_weight_blocks_only_the_openers_reply(source):
    q = queue(source)
    bb = next(s.task for s in q.states() if s.id == BB)
    raw = _reply(q, "BB")
    for row, weight in zip(raw["action_solutions"], (0, 1), strict=True):
        row.update(total_frequency=weight, strategy=[weight] * 169)
    q.resolve(bb, raw)
    states = {s.id: s for s in q.states()}
    assert states[BACK].status == "unreachable" and "no weight" in states[BACK].note
    assert states[CATCH].status == "pending"
    assert q.panels(q.tables)["7979"] == {"CO-jam-BB": BB}


def test_a_reopened_range_cannot_restore_a_hand_that_did_not_open(source):
    q = queue(source)
    raw = _reply(q, "SB")
    assert "72o" not in q.nodes["cold-7979-CO-back"]["hands"]
    raw["players_info"][0]["range"][HAND_TO_169["72o"]] = 1
    task = next(s.task for s in q.states() if s.id == CATCH)
    with pytest.raises(ValueError, match="CO"):
        q.resolve(task, raw)
    assert CATCH not in q.output and CATCH not in q.rejected


@pytest.mark.integration
def test_reply_cli_resumes_at_the_fold_and_exports_only_verified_slots(
    source, tmp_path
):
    from scripts.study_cold_actions import SOURCES, main

    q = queue(source)
    folder = tmp_path / "public"
    folder.mkdir()
    (folder / "solutions.json").symlink_to(FOLDER / "solutions.json")
    for name in SOURCES:
        (folder / (name + ".json")).write_text(
            json.dumps(source[1]) if name == "nodes" else "{}"
        )
    (folder / "cold-actions.json").write_text(json.dumps(source[2]))
    response = _reply(q, "BB")
    task = next(s.task for s in q.states() if s.id == BB)
    cache = tmp_path / (_cache_key("spot_solution", task.params) + ".json")
    cache.write_text(json.dumps({"is_null": False, "response": response}))
    output = tmp_path / "stage.json"
    panels = tmp_path / "append.json"
    args = [
        "--replies",
        "--tier",
        "core",
        "--table",
        "7979",
        "--limit",
        "1",
        "--study-dir",
        str(folder),
        "--cache-dir",
        str(tmp_path),
        "--output",
        str(output),
        "--status",
        str(tmp_path / "status.json"),
    ]
    calls = []

    def fake(*, interval):
        assert interval >= 20

        def resolve(params):
            calls.append(params["preflop_actions"])
            return _reply(q, "CO")

        return resolve

    main(args, provider=fake)
    assert not calls and not output.exists()
    main([*args, "--cache-only"], provider=fake)
    assert not calls and BB in json.loads(output.read_text())
    main([*args, "--panels", str(panels)], provider=fake)
    assert json.loads(panels.read_text()) == {"7979": {"CO-jam-BB": BB}}
    main([*args, "--fill"], provider=fake)
    assert calls == [CO + "-RAI-F"]
    main([*args, "--panels", str(panels)], provider=fake)
    assert json.loads(panels.read_text()) == {
        "7979": {"CO-jam-BB": BB, "CO-jam-back": BACK}
    }
    main([*args[1:], "--panels", str(panels)], provider=fake)
    previous = json.loads((FOLDER / "third.json").read_text())["7979"]
    assert json.loads(panels.read_text()) == {"7979": previous}
    with pytest.raises(SystemExit):
        main([*args, "--panels", str(output)], provider=fake)
