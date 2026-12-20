"""Exact first defences between the opener and BB, with restartable offline staging."""

import json
from collections import Counter
from copy import deepcopy

import pytest

from scripts.study_expand_tables import _sources
from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from src.study.approach_actions import reply_tables
from tests.test_study_cold_actions import FOLDER, _response

HJ = "F-F-F-R2"


@pytest.fixture(scope="module")
def tables():
    return reply_tables(json.loads((FOLDER / "solutions.json").read_bytes()))


@pytest.fixture(scope="module")
def published(tables):
    # Keep just the required seats in memory, but discover them through the
    # production source list including older squeeze IDs and third-player data.
    keys = {(t.tree, t.stacks) for t in tables}
    return {
        key: n
        for key, n in _sources(None, None, approach=True)[2].items()
        if not n["board"]
        and (n["gametype"], tuple(n["stacks"])) in keys
        and n["actor"] != "BB"
        and not n["line"][0].replace("R2", "", 1).strip("F-")
    }


@pytest.mark.integration
def test_exact_pairs_skip_all_42_published_routes_including_folded_button(
    tables, published
):
    from src.study.open_defences import DefenceQueue

    states = DefenceQueue(tables, published).states()
    assert Counter(s.status for s in states) == {"existing": 42, "pending": 273}
    assert len({s.task.path for s in states}) == 315
    for t in tables:
        pairs = [s.task for s in states if s.table == t]
        assert {(p.line, p.actor) for p in pairs} == {
            ("-".join(["F"] * i + ["R2"] + ["F"] * j), seat)
            for i in range(6)
            for j, seat in enumerate(POSITION_ORDER[i + 1 : -1])
        }
        for p in pairs:
            assert p.params["gametype"] == t.tree
            assert p.params["depth"] == t.stacks[0] + 0.125
            assert p.params["stacks"] == "-".join(str(x + 0.125) for x in t.stacks)
            assert p.parent in published
    old = {s.id: s.task.parent for s in states if s.status == "existing"}
    assert old["as30-SB"] == "as30-BTN"
    assert old["cold-7979-CO-SB"] == "cold-7979-CO-BTN"
    assert old["cold-9648-CO-SB"] == "i25-CO"
    assert old["sqi25a-BTN-SB"] == "i25a-BTN"
    assert sum(s.table.id == 10237 and s.status == "pending" for s in states) == 21


def test_each_order_changes_priority_without_losing_a_table_or_a_seat(
    tables, published
):
    from src.study.open_defences import DefenceQueue, schedule

    states = DefenceQueue(tables, published).states()
    pairs = [
        s
        for s in states
        if s.task.actor in ("CO", "BTN") and s.task.line.startswith(HJ)
    ]
    plans = {order: schedule(pairs, order) for order in ("table", "stage", "position")}
    for plan in plans.values():
        assert len(plan) == 30
        assert {s.id for s in plan} == {s.id for s in pairs}
    assert [s.table.id for s in plans["table"][::2]][:5] == [
        7979,
        9648,
        10237,
        11594,
        11564,
    ]
    assert [s.table.id for s in plans["stage"][::2]][:6] == [
        7979,
        8011,
        8026,
        9648,
        9765,
        9572,
    ]
    assert [s.task.actor for s in plans["position"][:15]] == ["CO"] * 15


@pytest.fixture
def equal(tables):
    return next(t for t in tables if t.id == 7979)


@pytest.fixture
def roots(published):
    return {k: deepcopy(v) for k, v in published.items() if k.startswith("f7979-")}


def response(table, actor):
    prior = POSITION_ORDER[: POSITION_ORDER.index(actor)]
    return _response(table, actor, [s for s in prior if s != "HJ"], {"HJ": 2})


@pytest.mark.parametrize(
    "mistake", ["partial", "weighted", "changed_fold", "price", "wrong_reach", "denied"]
)
def test_bad_decision_cannot_enter_the_next_checkpoint(equal, roots, mistake):
    from src.study.open_defences import DefenceQueue

    q = DefenceQueue([equal], roots)
    line = HJ + "-F"
    task = next(s.task for s in q.states() if s.task.line == line)
    raw = response(equal, "BTN")
    if mistake == "partial":
        raw["players_info"][0]["range"][HAND_TO_169["A9s"]] = 0
    elif mistake == "weighted":
        raw["players_info"][0]["range"][HAND_TO_169["A9s"]] = 0.5
    elif mistake == "changed_fold":
        raw["game"]["players"][4]["is_folded"] = False
    elif mistake == "price":
        raw["game"]["preflop_actions"] = line.replace("R2", "R2.1")
    elif mistake == "wrong_reach":
        raw["players_info"].append({"player": {"position": "HJ"}, "range": [1] * 169})
    else:
        raw["game"]["is_hand_spot_substitute"] = True
    with pytest.raises(ValueError):
        q.resolve(task, raw)
    assert not q.output
    assert task.path not in q.index


def test_new_defence_cannot_skip_an_existing_impossible_fold(equal, roots):
    from src.study.open_defences import DefenceQueue

    q = DefenceQueue([equal], roots)
    co = next(s.task for s in q.states() if s.task.line == HJ)
    raw = response(equal, "CO")
    for action, p in zip(raw["action_solutions"], [0, 1], strict=True):
        action.update(total_frequency=p, strategy=[p] * 169)
    with pytest.raises(ValueError):
        q.resolve(co, raw)
    assert not q.output


@pytest.fixture
def project(tmp_path, monkeypatch, published):
    from src.study.cold_actions import SOURCES

    monkeypatch.chdir(tmp_path)
    folder = tmp_path / "cloudflare" / "study"
    folder.mkdir(parents=True)
    for name in SOURCES:
        (folder / f"{name}.json").write_text("{}")
    (folder / "solutions.json").symlink_to(FOLDER / "solutions.json")
    (folder / "cold-actions.json").write_text(json.dumps(published))
    out = tmp_path / "new.json"
    args = [
        "--output",
        str(out),
        "--track",
        "equal",
        "--stage",
        "chip",
        "--opener",
        "HJ",
        "--cache-dir",
        "first",
        "--cache-dir",
        "second",
    ]
    return args, out


@pytest.mark.e2e
def test_offline_preview_and_staging_handle_the_same_cache_without_live_access(
    project, equal, roots, capsys
):
    from scripts.study_open_defences import main
    from src.study.open_defences import DefenceQueue

    args, out = project
    q = DefenceQueue([equal], roots)
    task = next(s.task for s in q.states() if s.task.line == HJ + "-F")
    for name in ("first", "second"):
        directory = out.parent / name
        directory.mkdir()
        raw = response(equal, "BTN")
        raw["game"]["is_hand_spot_substitute"] = name == "first"
        raw["action_solutions"][1]["evs"][HAND_TO_169["K6o"]] = -0.01234
        (directory / (_cache_key("spot_solution", task.params) + ".json")).write_text(
            json.dumps({"is_null": False, "response": raw})
        )

    def offline(**_):
        pytest.fail("Offline invocation initialized the owner adapter")

    main(args, provider=offline)
    assert not out.exists()
    assert "pending=2" in capsys.readouterr().out
    main(args + ["--actor", "BTN", "--cache-only"], provider=offline)
    saved = json.loads(out.read_bytes())
    assert list(saved) == ["od-7979-HJ-BTN"]
    node = saved[task.id]
    assert node["parent"] == "f7979-HJ"
    assert len(node["hands"]) == 169
    assert node["hands"]["K6o"] == {
        "reach": 12,
        "freq": [0.7, 0.3],
        "ev": [0, -0.01234],
    }
    assert "players_info" not in node
    main(args + ["--actor", "BTN", "--fill", "--limit", "1"], provider=offline)


@pytest.mark.e2e
def test_each_verified_reply_survives_denial_and_resume_uses_only_the_next_request(
    project, equal
):
    from scripts.study_open_defences import main

    args, out = project
    attempts = []

    def provider(*, interval, stop_on_429):
        assert interval == 23 and stop_on_429

        def fetch(params):
            line = params["preflop_actions"]
            attempts.append(line)
            if len(attempts) == 2:
                assert list(json.loads(out.read_bytes())) == ["od-7979-HJ-CO"]
                raise RuntimeError("GTOW HTTP 429")
            return response(equal, "CO" if line == HJ else "BTN")

        return fetch

    args += ["--fill", "--interval", "23", "--table", "7979", "--order", "stage"]
    with pytest.raises(RuntimeError, match="429"):
        main(args + ["--limit", "3"], provider=provider)
    main(args + ["--limit", "1"], provider=provider)
    assert attempts == [HJ, HJ + "-F", HJ + "-F"]
    saved = json.loads(out.read_bytes())
    assert list(saved) == ["od-7979-HJ-CO", "od-7979-HJ-BTN"]
    del saved["od-7979-HJ-CO"]["hands"]["K6o"]
    out.write_text(json.dumps(saved))
    with pytest.raises(ValueError):
        main(args + ["--limit", "1"], provider=lambda **_: pytest.fail("stale resume"))


@pytest.mark.e2e
def test_corrupt_checkpoint_is_never_treated_as_an_empty_job(project):
    from scripts.study_open_defences import main

    args, out = project
    out.write_text("[]")
    with pytest.raises(TypeError):
        main(
            args + ["--fill", "--limit", "1"],
            provider=lambda **_: pytest.fail("bad file"),
        )
    assert out.read_text() == "[]"


@pytest.mark.e2e
def test_live_response_must_not_replace_a_changed_checkpoint(project, equal):
    from scripts.study_open_defences import main

    args, out = project

    def fetch(params):
        out.write_text('{"newer":"checkpoint"}')
        return response(equal, "CO")

    with pytest.raises(ValueError, match="changed"):
        main(args + ["--fill", "--limit", "1"], provider=lambda **_: fetch)
    assert json.loads(out.read_text()) == {"newer": "checkpoint"}


@pytest.mark.e2e
def test_zero_range_at_a_first_defence_halts_before_the_next_request(project):
    from scripts.study_open_defences import main

    args, out = project
    attempts = []

    def fetch(params):
        attempts.append(params["preflop_actions"])
        return {"warning": "ZERO_RANGE"}

    with pytest.raises(ValueError, match="ZERO_RANGE"):
        main(args + ["--fill", "--limit", "3"], provider=lambda **_: fetch)
    assert attempts == [HJ]
    assert not out.exists()


@pytest.mark.parametrize(
    "args",
    [
        ["--fill"],
        ["--fill", "--limit", "0"],
        ["--fill", "--limit", "1", "--interval", "19.9"],
        ["--interval", "nan"],
        ["--actor", "BB"],
        ["--opener", "SB"],
        ["--output", "cloudflare/study/cold-actions.json"],
    ],
)
def test_unsafe_batches_are_rejected_before_loading_a_provider(args):
    from scripts.study_open_defences import main

    with pytest.raises(SystemExit):
        main(args, provider=lambda **_: pytest.fail("invalid batch reached owner"))
