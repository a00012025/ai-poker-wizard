"""Three matches at 180 left, including shared first defences and exact jams."""

from collections import Counter
from copy import deepcopy
import json

import pytest

from scripts.study_cold_actions import _options, main, sources
from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER
from src.study.cold_actions import ColdQueue, SOURCES, tables
from src.study.nodes import examples, extract
from tests.test_study_cold_actions import FOLDER, _response
from tests.test_study_cold_replies import _weights

TREE = "MTTGeneral_ICM8m1000PTBUBBLE180PT"
CO = "F-F-F-F-R2-F"
SEATS = {
    10237: (30,) * 8,
    10246: (22, 26, 28, 38, 24, 32, 36, 34),
    9524: (45, 50, 35, 25, 40, 20, 10, 15),
}


def params(key, line):
    return {
        "gametype": TREE,
        "depth": SEATS[key][0] + 0.125,
        "stacks": "-".join(str(s + 0.125) for s in SEATS[key]),
        "preflop_actions": line,
    }


@pytest.fixture(scope="module")
def empty():
    groups = tables(json.loads((FOLDER / "solutions.json").read_bytes()))
    selected = [t for t in groups if t.tier == "180"]
    openings = json.loads((FOLDER / "tournament.json").read_bytes())
    return selected, openings


def test_native_tables_only_use_the_three_regular_180_left_games(empty):
    selected, openings = empty
    assert {t.id: (t.mode, t.stage, t.stacks) for t in selected} == {
        key: ("ICM", "BUBBLE180PT", stacks) for key, stacks in SEATS.items()
    }
    q = ColdQueue(*empty)
    assert Counter(s.status for s in q.states()) == {"pending": 9, "blocked": 18}
    assert not q.panels(selected)
    for s in q.states():
        if s.status == "pending":
            actor = s.id.split("-")[2]
            line = {"UTG": "R2-F-F-F-F-F", "CO": CO, "BTN": "F-F-F-F-F-R2"}[actor]
            assert s.task.params == params(s.table.id, line)
            assert s.task.actor == "SB"
            assert s.task.parent == f"t{s.table.id}-{actor}"
            assert openings[s.task.parent]["gametype"] == TREE
    replies = ColdQueue(*empty, replies=True)
    assert Counter(s.status for s in replies.states()) == {"blocked": 27}
    assert not replies.panels(selected)
    assert _options(["--tier", "180", "--replies"]).interval == 20
    with pytest.raises(SystemExit):
        _options(["--tier", "180", "--interval", "19.99"])


def defence(empty, key, price, jam):
    q = ColdQueue(*empty)
    table = next(t for t in q.tables if t.id == key)
    task = next(s.task for s in q.panel(table) if s.id.endswith("-CO-SB"))
    raw = _response(table, "SB", [*POSITION_ORDER[:4], "BTN"], {"CO": 2}, price=price)
    rows = raw["action_solutions"]
    rows.append(deepcopy(rows[-1]))
    rows[-1]["action"].update(code=jam, allin=True)
    for row, p in zip(rows, [0.8, 0.1, 0.1], strict=True):
        row.update(total_frequency=p, strategy=[p] * 169)
    return q.resolve(task, raw)


def bb_after_five(table):
    return _response(
        table, "BB", [*POSITION_ORDER[:4], "BTN"], {"CO": 2, "SB": 5}, price="R12"
    )


@pytest.mark.parametrize(
    "key,price,jam",
    [(10237, "R6", "R30"), (10246, "R5", "R34"), (9524, "R4", "R10")],
)
def test_the_bb_sees_the_real_cap_and_short_sb_shares_one_line(empty, key, price, jam):
    tables, openings = empty
    alias = f"od-{key}-CO-SB"
    base = {**openings, alias: defence(empty, key, price, jam)}
    for replies in (False, True):
        q = ColdQueue(tables, base, replies=replies)
        bb = next(s for s in q.states() if s.task and s.task.parent == alias)
        shove = replies or key == 9524
        expected = f"cold-{key}-CO-" + ("jam-BB" if replies and key != 9524 else "BB")
        assert (bb.id, bb.status, bb.task.actor) == (expected, "pending", "BB")
        assert bb.task.params == params(key, CO + "-" + (jam if shove else price))
        assert not q.output
        if replies:
            assert not q.panels(tables)
            catch = next(s for s in q.states() if s.id == f"cold-{key}-CO-catch")
            assert catch.status == ("unreachable" if key == 9524 else "blocked")


def test_a_previous_fold_is_valid_only_on_the_recorded_opening_path(empty):
    selected, openings = empty
    table = next(t for t in selected if t.id == 10246)
    raw = _response(table, "BTN", POSITION_ORDER[:4], {"CO": 2}, price="R4.5")
    btn = extract(raw, params(10246, "F-F-F-F-R2"), "t10246-CO")
    btn["hands"] = examples(raw, "BTN", complete=True)
    alias = "od-10246-CO-SB"
    sb = {**defence(empty, 10246, "R5", "R34"), "parent": "od-10246-CO-BTN"}
    base = {**openings, sb["parent"]: btn, alias: sb}
    q = ColdQueue(selected, base)
    assert q.panels([table])["10246"]["CO-SB"] == alias
    assert next(s.task for s in q.states() if s.id == alias).parent == sb["parent"]
    for changes in [{"parent": "t10237-CO"}, {"hands": {}}, {"stage": "BUBBLE160PT"}]:
        with pytest.raises(ValueError):
            ColdQueue(selected, {**base, alias: {**sb, **changes}}).states()
    for changes in [{"parent": "t10246-UTG"}, {"actor": "HJ"}]:
        with pytest.raises(ValueError):
            ColdQueue(selected, {**base, sb["parent"]: {**btn, **changes}}).states()


def test_near_stack_4bet_to_24_and_direct_shove_to_34_have_distinct_callers(empty):
    selected, openings = empty
    table = next(t for t in selected if t.id == 10246)
    alias = "od-10246-CO-SB"
    base = {**openings, alias: defence(empty, table.id, "R5", "R34")}
    folded = [*POSITION_ORDER[:4], "BTN"]
    q = ColdQueue([table], base)

    def task(queue, name):
        return next(s.task for s in queue.states() if s.id == "cold-10246-CO-" + name)

    q.resolve(task(q, "BB"), bb_after_five(table))
    back = _response(table, "CO", [*folded, "BB"], {"CO": 2, "SB": 5}, price="R24")
    back["action_solutions"][-1]["action"]["allin"] = True
    back["players_info"][0]["range"] = _weights(base["t10246-CO"], "R2")
    q.resolve(task(q, "back"), back)

    replies = ColdQueue([table], base, q.output, replies=True)
    catch = task(replies, "catch")
    assert (catch.actor, catch.parent) == ("SB", "cold-10246-CO-back")
    assert catch.params == params(10246, CO + "-R5-F-R24")
    assert task(replies, "jam-back") is None
    big = _response(table, "BB", folded, {"CO": 2, "SB": 34})
    big["action_solutions"][-1]["action"].update(code="C", allin=True)
    replies.resolve(task(replies, "jam-BB"), big)
    last = task(replies, "jam-back")
    assert (last.actor, last.parent) == ("CO", "cold-10246-CO-jam-BB")
    assert last.params == params(10246, CO + "-R34-F")
    assert replies.panels([table]) == {"10246": {"CO-jam-BB": last.parent}}


@pytest.fixture
def shared_study(tmp_path, monkeypatch, empty):
    monkeypatch.chdir(tmp_path)
    folder = tmp_path / "cloudflare" / "study"
    folder.mkdir(parents=True)
    (folder / "solutions.json").symlink_to(FOLDER / "solutions.json")
    table = next(t for t in empty[0] if t.id == 10246)
    _, base = sources(FOLDER)
    openings = {k: n for k, n in base.items() if not n["line"][0].strip("F-")}
    for name in SOURCES:
        (folder / (name + ".json")).write_text(
            json.dumps(openings) if name == "nodes" else "{}"
        )
    alias = "od-10246-CO-SB"
    node = defence(empty, 10246, "R5", "R34")
    (folder / "open-defences.json").write_text(json.dumps({alias: node}))
    return folder, table, alias, node


@pytest.mark.integration
def test_approach_replays_the_parent_while_first_defence_rebuild_keeps_its_own_ids(
    shared_study, empty
):
    from scripts import study_expand_tables

    folder, table, alias, node = shared_study
    primary = folder / "open-defences.json"
    q = ColdQueue([table], {**empty[1], alias: node})
    bb = next(s.task for s in q.states() if s.id == "cold-10246-CO-BB")
    q.resolve(bb, bb_after_five(table))
    child = folder / "cold-actions.json"
    child.write_text(json.dumps(q.output))
    old = primary.read_bytes(), child.read_bytes()
    # An approach replay must validate the actual parent of the 5bb line.
    study_expand_tables.main(["--approach", "--cache-dir", "empty"])
    # A defence builder must still be able to re-create or supply its own
    # checkpoint even when both files are present on disk.
    _, _, base = study_expand_tables._sources(None, None, approach=True)
    assert alias not in base and base[bb.id]["parent"] == alias
    assert not list(ColdQueue([table], {**base, alias: node}).published())
    assert old == (primary.read_bytes(), child.read_bytes())
    primary.write_text(json.dumps({alias: {**node, "hands": {}}}))
    with pytest.raises(ValueError, match=alias):
        study_expand_tables.main(["--approach", "--cache-dir", "empty"])
    primary.unlink()
    with pytest.raises(ValueError, match=bb.id):
        study_expand_tables.main(["--approach", "--cache-dir", "empty"])


@pytest.mark.integration
def test_reusing_a_defence_keeps_its_id_and_only_stages_the_new_bb(
    tmp_path, shared_study
):
    folder, table, alias, node = shared_study
    shared = folder / "open-defences.json"
    raw = bb_after_five(table)
    cache = tmp_path / (
        _cache_key("spot_solution", params(10246, CO + "-R5")) + ".json"
    )
    cache.write_text(json.dumps({"is_null": False, "response": raw}))
    staged, panel = tmp_path / "staged.json", tmp_path / "panels.json"
    args = [
        "--tier",
        "180",
        "--study-dir",
        str(folder),
        "--cache-dir",
        str(tmp_path),
        "--output",
        str(staged),
        "--status",
        str(tmp_path / "rejects.json"),
    ]
    main(args)
    assert not staged.exists()
    main([*args, "--cache-only"])
    bb = "cold-10246-CO-BB"
    saved = json.loads(staged.read_text())
    assert set(saved) == {bb}
    assert saved[bb]["parent"] == alias
    main([*args, "--panels", str(panel)])
    panels = json.loads(panel.read_text())
    assert set(panels) == {"10246"}
    assert panels["10246"]["CO-SB"] == alias
    assert panels["10246"]["CO-BB"] == bb
    assert "CO-back" not in panels["10246"]
    assert not (folder / "cold-actions.json").exists()
    assert json.loads(shared.read_text()) == {alias: node}

    for option in ["--panels", "--output", "--status"]:
        with pytest.raises(SystemExit):
            _options(["--study-dir", str(folder), option, str(shared)])
    # A previous stage cannot assign a second ID to this shared decision.
    staged.write_text(json.dumps({"cold-10246-CO-SB": node, **saved}))
    with pytest.raises(ValueError, match="Duplicate"):
        main(args)
