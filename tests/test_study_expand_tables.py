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
