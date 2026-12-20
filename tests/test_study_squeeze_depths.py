"""Replay first squeeze decisions with all 169 hands and safely merge them offline."""

from collections import Counter
from copy import deepcopy
import json
from itertools import combinations
from shutil import copyfile

import pytest

from scripts.study_equity import read_sources
from scripts.study_squeeze import SOURCES
from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from tests.test_study_cold_actions import FOLDER, _response

DEPTHS = (30, 35, 40, 50, 60, 80, 100)
SHORT_COUNTS = {8: 1, 9: 3, 10: 3, 12: 1, 14: 4, 17: 1, 20: 6, 25: 6}


@pytest.fixture(scope="module")
def baseline(tmp_path_factory):
    # Preserve the 67 legacy IDs when future br-* decisions are published.
    folder = tmp_path_factory.mktemp("source")
    for name in (*SOURCES, "solutions"):
        path = folder / f"{name}.json"
        if name == "branches":
            path.write_text("{}")
        else:
            path.symlink_to(FOLDER / path.name)
    return folder


@pytest.fixture(scope="module")
def data(baseline):
    _, base = read_sources(baseline, SOURCES)
    return base, json.loads((baseline / "solutions.json").read_bytes())


@pytest.fixture
def cli(baseline, monkeypatch):
    from scripts import study_squeeze

    monkeypatch.setattr(study_squeeze, "FOLDER", baseline)
    return study_squeeze.main


@pytest.mark.integration
def test_short_replay_is_limited_to_published_no_limp_squeezes(cli, tmp_path, capsys):
    cli(
        [
            "--published-short",
            "--cache-dir",
            str(tmp_path / "cache"),
            "--output-dir",
            str(tmp_path / "stage"),
            "--details",
        ]
    )
    pending = [
        line.split()
        for line in capsys.readouterr().out.splitlines()
        if line.startswith("pending ")
    ]
    assert len(pending) == 25
    assert ["pending", "sq20-CO-BTN-BB", "BB"] in pending
    assert ["pending", "x-MTTMRonlyGeneral-25.0-F-F-F-F-R2.1-C-F", "BB"] in pending


@pytest.mark.integration
def test_published_short_rows_keep_full_ev_and_original_prices_after_rebuild(data):
    from src.study.squeeze import expanded_multi
    from src.study.squeeze_depths import SqueezeDepths

    base, catalogue = data
    tasks = list(SqueezeDepths(base, catalogue, SHORT_COUNTS).tasks())
    assert Counter(t.stacks[0] for t in tasks) == SHORT_COUNTS
    kept = expanded_multi({t.id: base[t.id] for t in tasks})
    for t in tasks:
        assert t.tree == "MTTMRonlyGeneral"
        assert [c for c in t.line.split("-") if c != "F"] == [
            "R2.1" if t.stacks[0] == 25 else "R2",
            "C",
        ]
        assert kept[t.id]["hands"].keys() == HAND_TO_169.keys()
    assert kept["sq20-BTN-SB-BB"]["hands"]["32o"]["ev"] == [0, 0.043, -0.118, -1.167]
    old = kept["x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C"]
    assert old["hands"]["32o"]["ev"] == [0, -0.323, -1.838]


@pytest.mark.integration
def test_real_depths_keep_all_seats_prices_and_legacy_ids(data):
    from src.study.squeeze_depths import SqueezeDepths

    base, catalogue = data
    queue = SqueezeDepths(base, catalogue, DEPTHS)
    tasks = list(queue.tasks())
    assert (
        len(tasks) == len({t.path for t in tasks}) == len({t.id for t in tasks}) == 392
    )
    assert Counter(t.stacks[0] for t in tasks if t.id in base) == {
        30: 56,
        35: 3,
        50: 6,
        80: 1,
        100: 1,
    }
    for depth in DEPTHS:
        rows = [t for t in tasks if t.stacks[0] == depth]
        price = {30: "R2.1", 35: "R2.2"}.get(depth, "R2.3")
        assert Counter(t.actor for t in rows) == dict(
            LJ=1, HJ=3, CO=6, BTN=10, SB=15, BB=21
        )
        for t, (a, b, c) in zip(rows, combinations(POSITION_ORDER, 3), strict=True):
            expected = ["F"] * POSITION_ORDER.index(c)
            expected[POSITION_ORDER.index(a)] = price
            expected[POSITION_ORDER.index(b)] = "C"
            assert t.actor == c and t.parent == f"d{depth}-{a}-{b}-2"
            assert t.params == dict(
                gametype="MTTGeneral",
                depth=depth + 0.125,
                preflop_actions="-".join(expected),
            )
    assert {t.id for t in tasks if t.line == "F-F-F-F-R2.3-C-F"} == {
        "sq50-CO-BTN-BB",
        *(f"br-d{d}-CO-BTN-2-C-F" for d in (40, 60, 80, 100)),
    }


@pytest.mark.parametrize(
    "bad",
    ["limp", "wrong_caller", "price", "catalogue", "skipped", "early_fold", "no_flat"],
)
def test_invalid_origin_or_impossible_flat_cannot_be_scheduled(data, bad):
    from src.study.squeeze_depths import SqueezeDepths

    base, catalogue = data
    base = dict(base)
    if bad == "catalogue":
        catalogue = []
    elif bad == "limp":
        root = base["c35-LJ"] = deepcopy(base["c35-LJ"])
        root["actions"].append({"code": "C", "freq": 0, "jam": False})
    elif bad == "skipped":
        key = "x-MTTGeneral-35.0-R2.2-F-F-C-F"
        btn = base[key] = deepcopy(base[key])
        next(a for a in btn["actions"] if a["code"] == "F")["freq"] = 0
    elif bad == "early_fold":
        key = "d35-UTG-UTG+1-2"
        before = base[key] = deepcopy(base[key])
        next(a for a in before["actions"] if a["code"] == "F")["freq"] = 0
    else:
        key = "d35-LJ-HJ-2"
        parent = base[key] = deepcopy(base[key])
        if bad == "price":
            parent["line"][0] = parent["line"][0].replace("R2.2", "R2.1")
        if bad == "wrong_caller":
            parent["actor"] = "CO"
        if bad == "no_flat":
            next(a for a in parent["actions"] if a["code"] == "C")["freq"] = 0
    with pytest.raises(ValueError):
        list(SqueezeDepths(base, catalogue, [35]).tasks())


def _first(q):
    task = next(t for t in q.tasks() if t.actor == "LJ")
    table = q.tables[task.stacks[0]]
    raw = _response(table, "LJ", [], {"UTG": 2.2, "UTG+1": 2.2}, price="R7.6")
    raw["players_info"][0]["range"][HAND_TO_169["32o"]] = 0.996
    raw["players_info"][0]["range"][HAND_TO_169["99"]] = 1.005
    return task, raw


def test_an_original_hand_cannot_be_replaced_by_a_new_value(data):
    from src.study.nodes import extract
    from src.study.squeeze_depths import SqueezeDepths

    base, catalogue = data
    task, raw = _first(SqueezeDepths(*data, [35]))
    old = extract(raw, task.params, task.parent)
    updated = {**base, "old-id": old}
    queue = SqueezeDepths(updated, catalogue, [35])
    task = next(queue.tasks())
    assert task.id == "old-id"
    full = queue.replay(task, raw)
    assert len(old["hands"]) == 45
    assert len(full["hands"]) == 169
    assert old["hands"].items() <= full["hands"].items()
    old["hands"]["ATo"]["ev"][0] = 999
    with pytest.raises(ValueError):
        queue.replay(task, raw)


def test_replayed_decision_can_disprove_a_later_fold(data):
    from src.study.squeeze_depths import SqueezeDepths

    queue = SqueezeDepths(*data, [35])
    first, raw = _first(queue)
    second = next(t for t in queue.tasks() if t.line == "R2.2-C-F")
    for row, prob in zip(raw["action_solutions"], [0, 1], strict=True):
        row.update(strategy=[prob] * 169, total_frequency=prob)
    queue.replay(first, raw)
    second_raw = _response(queue.tables[35], "HJ", ["LJ"], {"UTG": 2.2, "UTG+1": 2.2})
    with pytest.raises(ValueError):
        queue.replay(second, second_raw)


def test_legacy_lesson_rebuild_cannot_drop_or_change_an_added_hand(data):
    from src.study.nodes import examples, extract
    from src.study.squeeze import _line
    from src.study.squeeze_depths import SqueezeDepths

    task, raw = _first(SqueezeDepths(*data, [35]))
    key = "sq35-UTG-UTG+1-LJ"
    previous = extract(raw, task.params, task.parent)
    previous["hands"] = examples(raw, "LJ", complete=True)
    nodes = {}

    def rebuild():
        _line(
            nodes,
            lambda **_: raw,
            dict(gametype=task.tree, depth=35.125),
            "sq35",
            task.parent,
            data[0][task.parent],
            ("UTG", "UTG+1", "LJ"),
            expanded={key: previous},
        )

    rebuild()
    assert len(nodes[key]["hands"]) == 169 and nodes[key] == previous
    raw["action_solutions"][1]["evs"][HAND_TO_169["32o"]] = 123
    with pytest.raises(ValueError):
        rebuild()


@pytest.mark.parametrize(
    "bad",
    [
        "flag",
        "shape",
        "actor",
        "duplicate",
        "impossible_call",
        "line",
        "stack",
        "fold",
        "pot",
        "null",
        "frequency",
        "ev",
        "substitute",
    ],
)
def test_incomplete_and_ambiguous_raw_rows_are_never_exported(data, bad):
    from src.study.squeeze_depths import SqueezeDepths

    q = SqueezeDepths(*data, [35])
    task, raw = _first(q)
    game = raw["game"]
    if bad == "flag":
        del game["is_hand_spot_substitute"]
    if bad == "shape":
        raw["players_info"][0]["range"][-1] = 0
    if bad == "actor":
        raw["action_solutions"][0]["action"]["position"] = "BB"
    if bad == "duplicate":
        raw["players_info"].append(deepcopy(raw["players_info"][0]))
    if bad == "impossible_call":
        raw["action_solutions"][1]["action"].update(code="C", allin=True)
    if bad == "line":
        game["preflop_actions"] = "R2.3-C"
    if bad == "stack":
        game["players"][-1]["stack"] = 30.125
    if bad == "fold":
        game["players"][1]["is_folded"] = True
    if bad == "pot":
        game["pot"] += 0.5
    if bad == "null":
        raw = None
    if bad == "frequency":
        raw["action_solutions"][0]["strategy"][3] = 0
    if bad == "ev":
        raw["action_solutions"][0]["evs"][90] = float("nan")
    if bad == "substitute":
        game["is_hand_spot_substitute"] = True
    with pytest.raises(ValueError):
        q.replay(task, raw)


@pytest.mark.e2e
def test_depth_export_replays_signed_inputs_and_rejects_changed_saved_ev(
    data, tmp_path, cli
):
    from src.study.squeeze_depths import SqueezeDepths

    queue = SqueezeDepths(*data, [35])
    task, raw = _first(queue)
    folder = tmp_path / "raw"
    folder.mkdir()
    p = folder / (_cache_key("spot_solution", task.params) + ".json")
    p.write_text(json.dumps({"is_null": False, "response": raw}))
    target = tmp_path / "export"
    args = ["--depth", "35", "--cache-dir", str(folder), "--output-dir", str(target)]

    def offline(**_):
        pytest.fail("An offline command initialized live access")

    cli(args, provider=offline)
    assert not target.exists()
    cli(args + ["--cache-only"], provider=offline)
    file = target / "squeeze-35.json"
    saved = json.loads(file.read_bytes())
    assert list(saved) == [task.id]
    assert len(saved[task.id]["hands"]) == 169
    assert saved[task.id]["hands"]["99"]["reach"] == 6.03
    p.unlink()
    cli(args + ["--verify"], provider=offline)
    saved[task.id]["hands"]["99"]["ev"][0] = 999
    file.write_text(json.dumps(saved))
    with pytest.raises(ValueError):
        cli(args + ["--verify"], provider=offline)


@pytest.mark.e2e
def test_merge_preserves_legacy_owner_and_can_resume_after_publication(
    data, baseline, tmp_path, monkeypatch
):
    from scripts import study_squeeze
    from src.study.branches import BranchQueue
    from src.study.nodes import extract
    from src.study.squeeze_depths import SqueezeDepths

    public = tmp_path / "public"
    public.mkdir()
    for path in baseline.iterdir():
        copyfile(path, public / path.name)
    monkeypatch.setattr(study_squeeze, "FOLDER", public)
    queue = SqueezeDepths(*data, [35])
    first, raw = _first(queue)
    second = next(t for t in queue.tasks() if t.line == "R2.2-C-F")
    later = _response(queue.tables[35], "HJ", ["LJ"], {"UTG": 2.2, "UTG+1": 2.2})
    owner = public / "continuations.json"
    prior = json.loads(owner.read_bytes())
    legacy = "x-MTTGeneral-35.0-R2.2-C"
    prior[legacy] = extract(raw, first.params, first.parent)
    owner.write_text(json.dumps(prior))
    cache, stage = tmp_path / "cache", tmp_path / "stage"
    cache.mkdir()
    args = ["--depth", "35", "--cache-dir", str(cache), "--output-dir", str(stage)]

    def run(mode):
        def offline(**_):
            pytest.fail("An offline merge must never initialize live access")

        study_squeeze.main([*args, mode], provider=offline)

    def source(task, replay):
        path = cache / (_cache_key("spot_solution", task.params) + ".json")
        path.write_text(json.dumps({"is_null": False, "response": replay}))

    def snapshot(folder):
        return {p: p.read_bytes() for p in folder.rglob("*") if p.is_file()}

    source(first, raw)
    run("--cache-only")
    source(second, later)  # unverified cache entries must not be imported yet
    untouched = snapshot(stage)
    run("--merge")
    assert snapshot(stage) == untouched
    tables, base = read_sources(public, SOURCES)
    assert not tables["branches"]
    assert first.id not in base
    assert set(tables["continuations"]) == set(prior)
    assert len(base[legacy]["hands"]) == 169
    assert prior[legacy]["hands"].items() <= base[legacy]["hands"].items()
    assert base[legacy]["parent"] == first.parent

    run("--cache-only")
    path = stage / "squeeze-35.json"
    expected = json.loads(path.read_bytes())
    changed = deepcopy(expected)
    changed[second.id]["hands"]["32o"]["ev"][0] = 999
    path.write_text(json.dumps(changed))
    before = snapshot(public)
    with pytest.raises(ValueError):
        run("--merge")
    assert snapshot(public) == before

    path.write_text(json.dumps(expected))
    run("--merge")
    after = snapshot(public)
    assert {p.name for p in after if before[p] != after[p]} == {"branches.json"}
    tables, base = read_sources(public, SOURCES)
    assert set(tables["branches"]) == {second.id}
    assert base[second.id]["parent"] == second.parent
    assert {k: base[k] for k in (legacy, second.id)} == expected
    original = {k: v for k, v in base.items() if k not in tables["branches"]}
    checkpoint = BranchQueue(original, tables["branches"])
    assert checkpoint.nodes[second.id] == expected[second.id]
    run("--merge")
    run("--verify")
    assert snapshot(public) == after


@pytest.mark.integration
def test_continuation_scan_preserves_full_hands_and_does_not_clone_new_branch(
    data, tmp_path, monkeypatch
):
    from scripts import study_continuations
    from src.study.squeeze_depths import SqueezeDepths

    queue = SqueezeDepths(*data, [35])
    first, raw = _first(queue)
    second = next(t for t in queue.tasks() if t.line == "R2.2-C-F")
    later = _response(queue.tables[35], "HJ", ["LJ"], {"UTG": 2.2, "UTG+1": 2.2})
    legacy = {"x-MTTGeneral-35.0-R2.2-C": queue.replay(first, raw)}
    branch = {second.id: queue.replay(second, later)}
    public = tmp_path / "cloudflare/study"
    public.mkdir(parents=True)
    files = {
        "duels": {first.parent: data[0][first.parent]},
        "continuations": legacy,
        "branches": branch,
    }
    for name in (*SOURCES, "blinds"):
        (public / f"{name}.json").write_text(json.dumps(files.get(name, {})))
    monkeypatch.chdir(tmp_path)
    cache = {first.line: raw, second.line: later}
    monkeypatch.setattr(
        study_continuations,
        "cached",
        lambda params: cache.get(params["preflop_actions"]),
    )
    study_continuations.main()
    assert json.loads((public / "continuations.json").read_bytes()) == legacy
    assert json.loads((public / "branches.json").read_bytes()) == branch


@pytest.mark.e2e
def test_limit_charges_only_missing_spots_and_stops_at_first_denial(
    data, tmp_path, cli
):
    from src.study.squeeze_depths import SqueezeDepths

    queue = SqueezeDepths(*data, [35])
    first, raw = _first(queue)
    second = next(t for t in queue.tasks() if t.line == "R2.2-C-F")
    target = tmp_path / "out"
    args = [
        "--depth",
        "35",
        "--cache-dir",
        str(tmp_path / "empty"),
        "--output-dir",
        str(target),
    ]
    seen = []

    def provider(*, interval, stop_on_429):
        assert interval >= 20 and stop_on_429 is True

        def fetch(params):
            seen.append(params)
            if params == first.params:
                return raw
            raise RuntimeError("GTOW HTTP 429")

        return fetch

    with pytest.raises(RuntimeError, match="429"):
        cli(args + ["--fill", "--limit", "4"], provider=provider)
    assert seen == [first.params, second.params]
    assert list(json.loads((target / "squeeze-35.json").read_bytes())) == [first.id]
    second_raw = _response(queue.tables[35], "HJ", ["LJ"], {"UTG": 2.2, "UTG+1": 2.2})

    def resumed(**_):
        return lambda params: seen.append(params) or second_raw

    cli(args + ["--fill", "--limit", "1"], provider=resumed)
    assert seen == [first.params, second.params, second.params]
    cli(args + ["--verify"], provider=provider)
    assert list(json.loads((target / "squeeze-35.json").read_bytes())) == [
        first.id,
        second.id,
    ]


@pytest.mark.parametrize(
    "flags",
    [
        ["--fill", "--limit", "1", "--interval", "19.99"],
        ["--fill", "--interval", "nan", "--limit", "2"],
        ["--fill"],
        ["--fill", "--limit", "0"],
        ["--limit", "1"],
        ["--cache-only", "--output-dir", str(FOLDER)],
        ["--verify", "--cache-only"],
        ["--merge", "--fill", "--limit", "1"],
        ["--merge", "--cache-only"],
        ["--duels", "./x"],
    ],
)
def test_depth_flags_cannot_fall_through_to_the_legacy_export(flags):
    from scripts.study_squeeze import main

    with pytest.raises(SystemExit):
        main(["--depth", "35", *flags])


def test_output_cannot_write_through_a_link_to_the_input_cache(tmp_path, cli):
    source = tmp_path / "source"
    source.mkdir()
    target = tmp_path / "target"
    target.mkdir()
    (target / "replays").symlink_to(source, target_is_directory=True)
    with pytest.raises(SystemExit):
        cli(
            [
                "--depth",
                "35",
                "--cache-dir",
                str(source),
                "--output-dir",
                str(target),
                "--cache-only",
            ]
        )
