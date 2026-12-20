"""Offline migration of selected FT examples to complete first-in solutions."""

import json
from pathlib import Path
import sys
from types import SimpleNamespace

import pytest

from scripts import study_expand_tables
from src.gtow.cache import _cache_key
from src.solver.strategy import HAND_TO_169
from src.study.expand_tables import expand, openings
from src.study.field_tables import configurations, FieldQueue
from src.study.nodes import extract
from tests.test_study_field_tables import catalog, raw


def source_row(task):
    reply = raw(task)
    node = extract(reply, task.params, task.parent)
    # Several published ChipEV files put costs before mass.
    node["mass"] = node.pop("mass")
    return node, reply


def sampled():
    queue = FieldQueue(configurations(catalog()), {})
    task = next(queue.pending("ft"))
    old, response = source_row(task)
    return task, old, response


def test_expansion_appends_actual_rows_without_replacing_or_reordering_old_fields():
    task, old, response = sampled()
    # Vary the exact numbers inside one published mix and EV loss bucket.
    # A transposed class would still have the same grid but the wrong detail.
    fold, raise_ = response["action_solutions"]
    for hand, idx in HAND_TO_169.items():
        if hand not in old["hands"]:
            fold["strategy"][idx] = (8000 - idx) / 10000
            raise_["strategy"][idx] = (2000 + idx) / 10000
            raise_["evs"][idx] = (idx - 84) / 100000
    old["hands"] = dict(reversed(old["hands"].items()))
    frozen = json.dumps(old)
    expanded = expand(task, old, response)
    assert json.dumps(old) == frozen
    assert list(expanded) == list(old)
    assert len(expanded["hands"]) == 169
    for hand in expanded["hands"].keys() - old["hands"].keys():
        idx = HAND_TO_169[hand]
        assert expanded["hands"][hand]["freq"] == [
            (8000 - idx) / 10000,
            (2000 + idx) / 10000,
        ]
        assert expanded["hands"][hand]["ev"] == [0, (idx - 84) / 100000]
    expanded["hands"] = dict(list(expanded["hands"].items())[:45])
    assert json.dumps(expanded) == frozen


@pytest.mark.parametrize(
    "change",
    [
        "signed_zero",
        "frequency",
        "metadata",
        "mass",
        "jam",
        "missing",
        "warning",
        "substitute",
    ],
)
def test_refuse_changed_solver_values_including_the_sign_of_zero(change):
    task, old, response = sampled()
    if change == "signed_zero":
        old["hands"]["22"]["ev"][0] = -0.0
    elif change == "frequency":
        old["hands"]["JJ"]["freq"][1] += 0.00001
    elif change == "metadata":
        old["url"] += "&wrong=1"
    elif change == "mass":
        old["mass"][12] += 1
    elif change == "jam":
        old["actions"][1]["jam"] = True
    elif change == "missing":
        old["hands"]["ZZ"] = old["hands"].pop("KK")
    elif change == "warning":
        response["warning"] = "ZERO_RANGE"
    else:
        response["game"]["is_hand_spot_substitute"] = True
    with pytest.raises(ValueError, match=task.id):
        expand(task, old, response)


def test_select_only_the_legacy_first_in_roots_of_exact_matched_ft_tables():
    tables = configurations(catalog())
    q = FieldQueue(tables, {})
    source = {}
    for batch in ("equal", "extra", "ft"):
        root = next(q.pending(batch))
        entry, reply = source_row(root)
        q.resolve(root, reply)
        source[root.id] = entry
    bb = next(t for t in q.pending("ft", bb=True) if t.actor == "BB")
    source[bb.id] = source_row(bb)[0]
    assert [t.id for t in openings(tables, source)] == [root.id]
    source[root.id] = q.output[root.id]
    assert not list(openings(tables, source))


@pytest.fixture
def legacy(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    Path(".game_modes_cache.json").write_text(json.dumps(catalog()))
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    for name in ("foundations", "tournament", "knockouts", "benchmarks"):
        (folder / f"{name}.json").write_text("{}")
    q = FieldQueue(configurations(catalog()), {})
    utg = next(q.pending("ft"))
    node, response = source_row(utg)
    q.resolve(utg, response)
    nxt = next(q.pending("ft"))
    other, reply = source_row(nxt)
    base = folder / "benchmarks.json"
    base.write_text(json.dumps({utg.id: node, nxt.id: other}))
    cache = tmp_path / "cache"
    cache.mkdir()
    hit = cache / (_cache_key("spot_solution", utg.params) + ".json")
    hit.write_text(json.dumps({"is_null": False, "response": response}))
    return base, nxt, reply


@pytest.mark.integration
def test_preview_and_missing_cache_never_change_sources(legacy, monkeypatch):
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    path, _, _ = legacy
    before = path.read_bytes()
    study_expand_tables.main(["--cache-dir", "cache"])
    with pytest.raises(ValueError, match="missing"):
        study_expand_tables.main(["--cache-dir", "cache", "--write"])
    assert path.read_bytes() == before and not Path("data").exists()


@pytest.mark.e2e
def test_cache_first_then_one_missing_response_and_verified_offline_write(
    legacy, monkeypatch
):
    path, nxt, reply = legacy
    before = path.read_bytes()
    calls = []

    def fetch(params):
        calls.append(params)
        return reply

    fake = SimpleNamespace(preflop_client=lambda: fetch)
    monkeypatch.setitem(sys.modules, "src.study.access", fake)
    study_expand_tables.main(["--cache-dir", "cache", "--live"])
    assert calls == [nxt.params] and path.read_bytes() == before
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    study_expand_tables.main(["--cache-dir", "cache", "--write"])
    rows = json.loads(path.read_bytes())
    assert [len(row["hands"]) for row in rows.values()] == [169, 169]
    assert list(rows) == list(json.loads(before))
    saved = path.read_bytes()
    study_expand_tables.main(["--cache-dir", "cache", "--write"])
    assert path.read_bytes() == saved


@pytest.mark.integration
def test_changed_source_between_preview_and_write_cannot_be_overwritten(
    legacy, monkeypatch
):
    path, _, reply = legacy

    def fetch(_):
        rows = json.loads(path.read_bytes())
        next(iter(rows.values()))["hands"]["22"]["ev"][0] = -0.0
        path.write_text(json.dumps(rows))
        return reply

    monkeypatch.setitem(
        sys.modules, "src.study.access", SimpleNamespace(preflop_client=lambda: fetch)
    )
    with pytest.raises(ValueError, match="changed"):
        study_expand_tables.main(["--cache-dir", "cache", "--live", "--write"])
    assert all(len(n["hands"]) == 45 for n in json.loads(path.read_bytes()).values())
    assert "-0.0" in path.read_text()


@pytest.mark.integration
def test_bad_cache_entry_must_yield_to_exact_replay_in_the_next_folder(legacy, capsys):
    _, nxt, reply = legacy
    cache_key = _cache_key("spot_solution", nxt.params) + ".json"
    Path("more").mkdir()
    (Path("more") / cache_key).write_text(
        json.dumps({"is_null": False, "response": reply})
    )
    reply["game"]["is_hand_spot_substitute"] = True
    (Path("cache") / cache_key).write_text(
        json.dumps({"is_null": False, "response": reply})
    )
    study_expand_tables.main(["--cache-dir", "cache", "--cache-dir", "more"])
    report = capsys.readouterr().out
    assert "2 verified from cache" in report and "substitute" in report


@pytest.mark.integration
def test_staged_mismatch_stops_offline_apply_before_any_file_is_written(legacy):
    path, nxt, reply = legacy
    full = extract(reply, nxt.params, nxt.parent, complete_first_in=True)
    full["hands"]["22"]["ev"][0] = -0.0
    Path("data").mkdir()
    Path("data/study-expand-tables.json").write_text(json.dumps({nxt.id: full}))
    saved = path.read_bytes()
    with pytest.raises(ValueError, match="changed 22"):
        study_expand_tables.main(["--cache-dir", "cache", "--write"])
    assert path.read_bytes() == saved


def test_cold_replay_selects_legacy_icm_roots_and_the_co_reply_before_bb_is_added():
    from src.study.cold_actions import ColdQueue, tables
    from src.study.nodes import PREFLOP
    from tests.test_study_cold_actions import FOLDER

    groups = tables(json.loads((FOLDER / "solutions.json").read_text()))
    base = {}
    for name in ("tournament", "foundations"):
        base.update(json.loads((FOLDER / f"{name}.json").read_text()))
    for key in ("t11617-UTG", "ai30-CO-sq"):
        original = base[key]["hands"]
        base[key]["hands"] = {h: original[h] for h in PREFLOP if h in original}
    queue = ColdQueue([t for t in groups if t.id == 11617], base)
    assert [(t.id, t.line, t.parent) for t in queue.legacy()] == [
        ("t11617-UTG", "", None),
        ("ai30-CO-sq", "F-F-F-F-R2-C-R7-F", "ai30-SB-sq"),
    ]


@pytest.fixture
def cold_legacy(tmp_path, monkeypatch):
    """A synthetic 7979 first-in prefix with the old integer JSON fields."""
    from src.study.cold_actions import ColdQueue, SOURCES, tables
    from src.study.nodes import PREFLOP
    from tests.test_study_cold_actions import FOLDER, _opening

    monkeypatch.chdir(tmp_path)
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    (folder / "solutions.json").symlink_to(FOLDER / "solutions.json")
    for name in SOURCES:
        (folder / f"{name}.json").write_text("{}")
    groups = tables(json.loads((folder / "solutions.json").read_text()))
    q = ColdQueue([t for t in groups if t.id == 7979], {})
    archive, replies = {}, []
    for actor in ("UTG", "UTG+1"):
        task = next(s.task for s in q.states() if s.status == "pending")
        reply = _opening(actor)
        reply["action_solutions"][1]["evs"][HAND_TO_169["Q4o"]] = -0.01234
        node = q.resolve(task, reply)
        old = {**node, "stacks": [30] * 8, "hands": {}}
        for h in reversed(PREFLOP):
            hand = node["hands"][h]
            old["hands"][h] = dict(hand, reach=int(hand["reach"]), ev=[0, 0])
        archive[task.id] = old
        replies.append((task.params, reply))
    path = folder / "nodes.json"
    path.write_text(json.dumps(archive))
    return path, replies


def _cached(params, reply):
    Path("cache").mkdir(exist_ok=True)
    path = Path("cache") / (_cache_key("spot_solution", params) + ".json")
    path.write_text(json.dumps({"is_null": False, "response": reply}))


@pytest.mark.e2e
def test_cold_replay_preserves_integers_order_and_fetches_only_misses_at_twenty_seconds(
    cold_legacy, monkeypatch
):
    path, replies = cold_legacy
    before = path.read_bytes()
    args = ["--cold", "7979", "--cache-dir", "cache"]
    _cached(*replies[0])
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    with pytest.raises(ValueError, match="missing"):
        study_expand_tables.main([*args, "--write"])
    assert path.read_bytes() == before
    calls = []

    def provider(*, interval):
        def fetch(params):
            calls.append((interval, params))
            return replies[1][1]

        return fetch

    monkeypatch.setitem(
        sys.modules, "src.study.access", SimpleNamespace(preflop_client=provider)
    )
    study_expand_tables.main([*args, "--live"])
    assert path.read_bytes() == before
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    study_expand_tables.main([*args, "--write"])
    assert calls == [(20, replies[1][0])]
    upgraded = json.loads(path.read_text())
    for n in upgraded.values():
        assert len(n["hands"]) == 169
        assert n["hands"]["Q4o"] == {
            "reach": 12,
            "freq": [0.7, 0.3],
            "ev": [0, -0.01234],
        }
        n["hands"] = dict(list(n["hands"].items())[:45])
    assert json.dumps(upgraded).encode() == before
    assert not (path.parent / "cold-actions.json").exists()
    assert not (path.parent / "third.json").exists()
    saved = path.read_bytes()
    study_expand_tables.main([*args, "--live", "--write"])
    assert path.read_bytes() == saved


@pytest.mark.integration
@pytest.mark.parametrize(
    "change", ["negative_zero", "frequency", "stack", "substitute"]
)
def test_cold_expansion_stops_before_writing_on_solver_drift(cold_legacy, change):
    path, replies = cold_legacy
    before = path.read_bytes()
    reply = replies[1][1]
    game = reply["game"]
    if change == "negative_zero":
        reply["action_solutions"][0]["evs"][HAND_TO_169["22"]] = -0.000001
    elif change == "frequency":
        for i, value in enumerate((0.7001, 0.2999)):
            reply["action_solutions"][i]["strategy"][HAND_TO_169["22"]] = value
    elif change == "stack":
        game["players"][-1]["stack"] = 30.5
    else:
        game["is_hand_spot_substitute"] = True
    for response in replies:
        _cached(*response)
    with pytest.raises(ValueError):
        study_expand_tables.main(["--cold", "7979", "--cache-dir", "cache", "--write"])
    assert path.read_bytes() == before


def test_approach_requires_the_three_native_seat_orders_and_only_regular_stages():
    from src.study.expand_tables import approach_tables
    from src.study.icm import TRACKS
    from tests.test_study_cold_actions import FOLDER

    catalogue = json.loads((FOLDER / "solutions.json").read_bytes())
    tables = approach_tables(catalogue)
    assert len(tables) == len({t.id for t in tables}) == 24
    stages = {
        "",
        "PCT75",
        "PCT50",
        "PCT25",
        "BUBBLE180PT",
        "BUBBLE160PT",
        "BUBBLE152PT",
        "PCT10",
    }
    assert {(t.stacks, t.stage) for t in tables} == {
        (s, stage) for s in TRACKS for stage in stages
    }
    assert {t.id for t in tables if t.mode == "ChipEV"} == {7979, 8011, 8026}
    assert all(t.mode == "ICM" for t in tables if t.stage)
    row = next(r for g in catalogue for r in g["solutions"] if r["id"] == 11617)
    row["stacks"].reverse()
    with pytest.raises(ValueError):
        approach_tables(catalogue)


@pytest.mark.integration
def test_approach_checks_all_existing_branches_without_inventing_missing_lines():
    from src.study.cold_actions import ColdQueue
    from src.study.expand_tables import approach_tables
    from src.study.nodes import PREFLOP
    from tests.test_study_cold_actions import FOLDER

    groups = approach_tables(json.loads((FOLDER / "solutions.json").read_bytes()))
    _, _, base = study_expand_tables._sources(
        None, None, approach=True, include_defences=True
    )
    expected = {
        "br-t9524-BTN-R14.9-F",
        "br-t10067-SB-R34",
        "br-s17657-SB-R34",
        "t11601-BB-limp",
        "bi25-C-R3-R8.5",
        "t10261-UTG",
        "t10200-UTG",
        "t10142-BTN",
        "cold-11601-CO-SB",
    }
    # Include a deliberately sampled cold decision even after the real export.
    for key in expected:
        row = base[key]
        row["hands"] = {h: v for h, v in row["hands"].items() if h in PREFLOP}
    queue = ColdQueue(groups, base)
    tasks = {t.id: t for t in queue.published()}
    assert expected <= tasks.keys()
    assert not {"c30-BTN", "i25a-UTG", "ift-BTN", "f7979-BTN"} & tasks.keys()
    arm = tasks["br-t9524-BTN-R14.9-F"]
    assert arm.line == "F-F-F-F-F-R14.9-F"
    assert arm.params["depth"] == 45.125
    assert arm.actor == "BB"
    assert all(t.tree != "MTTGeneral" and "PKO" not in t.tree for t in tasks.values())
    old = base["br-t9524-BTN-R14.9-F"]
    old["parent"] = "t9524-CO"
    with pytest.raises(ValueError, match="br-t9524-BTN-R14.9-F"):
        list(ColdQueue(groups, base).published())


@pytest.mark.e2e
def test_approach_refuses_partial_or_changed_cache_before_applying(
    cold_legacy, monkeypatch
):
    path, replies = cold_legacy
    cold = path.parent / "cold-actions.json"
    cold.write_bytes(path.read_bytes())
    path.write_text("{}")
    saved = cold.read_bytes()
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    args = ["--approach", "--cache-dir", "cache"]
    _cached(*replies[0])
    with pytest.raises(ValueError, match="missing"):
        study_expand_tables.main([*args, "--write"])
    assert cold.read_bytes() == saved
    params, raw = replies[1]
    raw["action_solutions"][0]["evs"][HAND_TO_169["22"]] = -0.00001
    _cached(params, raw)
    with pytest.raises(ValueError, match="changed 22"):
        study_expand_tables.main([*args, "--write"])
    assert cold.read_bytes() == saved
    raw["action_solutions"][0]["evs"][HAND_TO_169["22"]] = 0
    _cached(params, raw)
    study_expand_tables.main(args)
    assert cold.read_bytes() == saved
    study_expand_tables.main([*args, "--write"])
    written = cold.read_bytes()
    assert all(len(n["hands"]) == 169 for n in json.loads(written).values())
    study_expand_tables.main([*args, "--write"])
    assert cold.read_bytes() == written
    assert path.read_text() == "{}"


def test_bb_option_preserves_reported_weights_and_still_rejects_a_changed_unseen_mix():
    from src.hands.position_constants import POSITION_ORDER
    from src.study.branches import Branch
    from src.study.cold_actions import ColdQueue, tables
    from tests.test_study_cold_actions import FOLDER, _response

    groups = tables(json.loads((FOLDER / "solutions.json").read_bytes()))
    table = next(t for t in groups if t.id == 11601)
    task = Branch(
        "approach",
        None,
        table.tree,
        table.stacks,
        "F-F-F-F-F-F-C",
        "BB",
        "t11601-BB-limp",
        (table.id,),
    )
    response = _response(table, "BB", POSITION_ORDER[:6], {"SB": 1}, price="R2.5")
    check, raise_ = response["action_solutions"]
    check["action"]["code"] = "X"
    idx = HAND_TO_169["32o"]
    response["players_info"][0]["range"][idx] = 0.9514
    check["strategy"][idx], raise_["strategy"][idx] = 0.5585, 0.3929
    raise_["evs"][idx] = -0.01234
    old = extract(response, task.params, None)
    queue = ColdQueue([table], {})
    full = queue.expand(task, old, response)
    assert full["hands"]["32o"] == {
        "freq": [0.5585, 0.3929],
        "ev": [0, -0.01234],
        "reach": 11.4168,
    }
    raise_["strategy"][idx] = 0.4415
    with pytest.raises(ValueError, match=task.id):
        queue.expand(task, old, response)
    full["hands"]["32o"]["freq"][1] = 0.4415
    with pytest.raises(ValueError, match=task.id):
        queue.recheck(task, old, full)


def test_the_second_sb_action_conditions_reach_on_both_the_limp_and_reraise():
    from src.study.branches import Branch
    from src.study.cold_actions import ColdQueue, tables
    from tests.test_study_cold_actions import FOLDER

    tables = tables(json.loads((FOLDER / "solutions.json").read_bytes()))
    table = next(t for t in tables if t.id == 9648)
    base = {}
    for p in ("nodes", "blinds"):
        base.update(json.loads((FOLDER / f"{p}.json").read_bytes()))
    queue = ColdQueue([table], base)
    task = Branch(
        "approach",
        "bi25-C-R3",
        table.tree,
        table.stacks,
        "F-F-F-F-F-F-C-R3-R30",
        "BB",
        "bi25-C-R3-R30",
        (table.id,),
    )
    for key, code, f in [("i25-SB", "C", 0.8983), ("bi25-C-R3", "R30", 0.8948)]:
        n = queue.nodes[key]
        i = [a["code"] for a in n["actions"]].index(code)
        assert n["hands"]["22"]["freq"][i] == f
        n["hands"] = {"22": n["hands"]["22"]}
    weights = [0] * 169
    weights[HAND_TO_169["22"]] = 0.80379885
    payload = {"players_info": [{"player": {"position": "SB"}, "range": weights}]}
    queue._ranges(task, payload)
    weights[HAND_TO_169["22"]] = 0.8983
    with pytest.raises(ValueError, match="SB"):
        queue._ranges(task, payload)
