"""Single Size blind replies must be reachable on the same catalogue table."""

from copy import deepcopy
import json

import pytest

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from src.study.cold_actions import SOURCES
from src.study.expand_tables import approach_tables
from tests.test_study_cold_actions import FOLDER, _response

BTN = "F-F-F-F-F-R2-F"


@pytest.fixture(scope="module")
def catalogue():
    return json.loads((FOLDER / "solutions.json").read_bytes())


@pytest.fixture(scope="module")
def roots():
    cold = json.loads((FOLDER / "cold-actions.json").read_bytes())
    return {key: row for key, row in cold.items() if key.startswith("f7979-")}


@pytest.mark.integration
def test_exact_native_targets_keep_rare_opens_and_both_4bet_sizes(catalogue):
    from src.study.approach_actions import ApproachQueue, reply_tables

    base = {}
    for name in (*SOURCES, "cold-actions"):
        base.update(json.loads((FOLDER / f"{name}.json").read_bytes()))
    queue = ApproachQueue(reply_tables(catalogue), base)
    pending = [s.task for s in queue.states() if s.status == "pending"]
    direct = [t for t in pending if t.priority == (7979,)]
    assert len(direct) == 15
    assert {t.line for t in direct} == {
        "-".join(["F"] * i + [action] + ["F"] * (6 - i))
        for i in range(7)
        for action in (["R2", "RAI"] if i < 6 else ["C", "R3", "RAI"])
    }
    for task in direct:
        assert task.actor == "BB"
        assert task.tree == "MTTGeneral_8m"
        assert task.params["stacks"] == "-".join(["30.125"] * 8)
        assert task.parent.startswith("f7979-")
    four = [t for t in pending if t not in direct and t.actor == "BB"]
    other = {(t.priority[0], t.line) for t in four}
    assert other == {
        (table, f"{BTN}-{three}-{four}")
        for table, three, sizes in [
            (9648, "R7.5", ["R15", "R30"]),
            (9765, "R8", ["R16", "R32"]),
            (9572, "R5", ["R15"]),
            (10237, "R8", ["R30"]),
            (10246, "R8", ["R16", "R32"]),
            (9524, "R4.5", ["R15"]),
            (11594, "R8", ["R30"]),
            (11623, "R10", ["R32"]),
            (11588, "R4.5", ["R15"]),
            (11564, "R10", ["R30"]),
            (11617, "R10", ["R32"]),
        ]
        for four in sizes
    }
    # The two asymmetric ChipEV tables and the far 15.2% table already own these lines.
    assert len(direct + four) == len({t.path for t in direct + four}) == 29
    assert [(t.priority[0], t.line) for t in pending if t.actor == "BTN"] == [
        (8011, BTN + "-R8-R16-R32")
    ]
    assert len(pending) == len({t.path for t in pending}) == 30


@pytest.fixture
def table(catalogue):
    return next(t for t in approach_tables(catalogue) if t.id == 7979)


def _raise_or_jam(table, actor, commits, price="R7.5"):
    raw = _response(table, actor, POSITION_ORDER[:5] + ["SB"], commits, price=price)
    rows = raw["action_solutions"]
    rows[1].update(total_frequency=0.2, strategy=[0.2] * 169)
    jam = deepcopy(rows[1])
    jam["action"].update(code="R30", allin=True)
    jam.update(total_frequency=0.1, strategy=[0.1] * 169)
    rows.append(jam)
    return raw


def test_one_nonjam_price_and_one_jam_open_distinct_replies_with_precise_reach(
    table, roots
):
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)

    def task(line):
        return next(
            s.task
            for s in queue.states()
            if s.status == "pending" and s.task.line == line
        )

    first = task(BTN)
    raw = _raise_or_jam(table, "BB", {"BTN": 2})
    queue.resolve(first, raw)
    response = task(BTN + "-R7.5")
    jam = task(BTN + "-R30")
    assert response.actor == jam.actor == "BTN"
    assert response.parent == jam.parent == first.id
    # A numeric all-in cannot be raised again, including with a nominal RAI.
    forced = _continued(table, roots, jam.line)
    forced["action_solutions"][1]["action"]["code"] = "RAI"
    with pytest.raises(ValueError, match="shove"):
        queue.resolve(jam, forced)
    raw = _continued(table, roots, response.line)
    raw["players_info"][0]["range"] = [1] * 169
    with pytest.raises(ValueError, match="BTN reach"):
        queue.resolve(response, raw)
    queue.resolve(response, _continued(table, roots, response.line))
    small = task(BTN + "-R7.5-R15")
    shove = task(BTN + "-R7.5-R30")
    assert small.parent == shove.parent == response.id
    raw = _continued(table, roots, shove.line)
    raw["players_info"][0]["range"][HAND_TO_169["K6o"]] = 0.1
    with pytest.raises(ValueError, match="BB reach"):
        queue.resolve(shove, raw)
    raw["players_info"][0]["range"][HAND_TO_169["K6o"]] = 0.2
    raw["action_solutions"][1]["evs"][HAND_TO_169["K6o"]] = -2.03054
    node = queue.resolve(shove, raw)
    assert len(node["hands"]) == 169
    assert node["hands"]["K6o"] == {
        "ev": [0, -2.03054],
        "freq": [0.7, 0.3],
        "reach": 2.4,
    }
    # A returned exclusion is meaningful. A missing response can still be retried.
    with pytest.raises(RuntimeError):
        queue.resolve(small, None)
    assert task(small.line) == small
    assert queue.resolve(small, {"warning": "ZERO_RANGE"}) == "ZERO_RANGE"
    assert all(s.status != "pending" or s.task != small for s in queue.states())


@pytest.fixture
def project(tmp_path, monkeypatch, roots):
    from scripts.study_expand_tables import FOLDER as folder

    monkeypatch.chdir(tmp_path)
    folder.mkdir(parents=True)
    for name in SOURCES:
        (folder / f"{name}.json").write_text("{}")
    (folder / "solutions.json").symlink_to(FOLDER / "solutions.json")
    (folder / "cold-actions.json").write_text(json.dumps(roots))
    return folder / "approach-actions.json"


def _direct(table, line):
    parts = line.split("-")
    i = next(i for i, code in enumerate(parts) if code != "F")
    opener = POSITION_ORDER[i]
    amount = {"C": 1, "RAI": 30, "R2": 2, "R3": 3}[parts[i]]
    folded = [s for s in POSITION_ORDER[:-1] if s != opener]
    raw = _response(
        table, "BB", folded, {opener: amount}, price="R3" if amount == 1 else "C"
    )
    if amount == 1:
        raw["action_solutions"][0]["action"]["code"] = "X"
    if amount == 30:
        raw["action_solutions"][1]["action"]["allin"] = True
    return raw


def _continued(table, roots, line):
    if line == BTN:
        return _raise_or_jam(table, "BB", {"BTN": 2})
    if not line.startswith(BTN + "-"):
        return _direct(table, line)
    folded = POSITION_ORDER[:5] + ["SB"]
    if line in (BTN + "-R7.5", BTN + "-R30"):
        if line.endswith("-R30"):
            raw = _response(table, "BTN", folded, {"BTN": 2, "BB": 30}, price="C")
            raw["action_solutions"][1]["action"]["allin"] = True
        else:
            raw = _raise_or_jam(table, "BTN", {"BTN": 2, "BB": 7.5}, price="R15")
        for hand, index in HAND_TO_169.items():
            raw["players_info"][0]["range"][index] = roots["f7979-BTN"]["hands"][hand][
                "freq"
            ][1]
    else:
        price = int(line.rsplit("-R", 1)[1])
        raw = _response(table, "BB", folded, {"BTN": price, "BB": 7.5}, price="C")
        raw["action_solutions"][1]["action"]["allin"] = price == 30
        raw["players_info"][0]["range"] = [0.2] * 169
    return raw


@pytest.mark.e2e
def test_one_private_replay_per_miss_and_only_complete_native_file_is_published(
    project, table, roots
):
    from scripts.study_approach_actions import main
    from scripts.study_expand_tables import _sources
    from src.gtow.cache import _cache_key
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)
    blind = next(s.task for s in queue.states() if s.task.line.endswith("-C"))
    cache = project.parent.parent / "cache"
    cache.mkdir()
    filename = cache / (_cache_key("spot_solution", blind.params) + ".json")
    filename.write_text(
        json.dumps({"is_null": False, "response": _direct(table, blind.line)})
    )
    calls = []

    def provider(*, interval):
        assert interval == 20

        def fetch(params):
            line = params["preflop_actions"]
            assert line != blind.line and line not in calls
            calls.append(line)
            if line == "RAI-F-F-F-F-F-F":
                return {"warning": "ZERO_RANGE"}
            return _continued(table, roots, line)

        return fetch

    args = ["--scope", "equal", "--cache-dir", str(cache)]
    with pytest.raises(ValueError, match="missing"):
        main(args + ["--live", "--limit", "1", "--write"], provider=provider)
    assert len(calls) == 1 and not project.exists()
    main(args + ["--live"], provider=provider)
    assert len(calls) == 18 and not project.exists()
    main(args + ["--write"])
    before = project.read_bytes()
    public = json.loads(before)
    assert len(public) == 18 and len(public[blind.id]["hands"]) == 169
    assert public[blind.id]["parent"] == "f7979-SB"
    assert public[blind.id]["actions"][0]["code"] == "X"
    assert {row["line"][0] for row in public.values() if row["actor"] == "BTN"} == {
        BTN + "-R7.5",
        BTN + "-R30",
    }
    assert {
        row["line"][0] for row in public.values() if row["line"][0].count("-") == 8
    } == {BTN + "-R7.5-R15", BTN + "-R7.5-R30"}
    # The detail expansion command must account for all rows without claiming them.
    _, _, rows = _sources(None, None, approach=True)
    assert public.keys() <= rows.keys()
    assert not list(ApproachQueue([table], rows).published())
    main(args + ["--live", "--write"], provider=provider)
    assert project.read_bytes() == before
    altered = _direct(table, blind.line)
    altered["action_solutions"][0]["evs"][HAND_TO_169["K6o"]] = 0.002
    filename.write_text(json.dumps({"is_null": False, "response": altered}))
    with pytest.raises(ValueError, match="K6o"):
        main(args + ["--write"])
    assert project.read_bytes() == before


@pytest.mark.e2e
def test_reject_changed_native_parent_before_requesting_new_prices(
    project, roots, table
):
    from scripts.study_approach_actions import main
    from src.gtow.cache import _cache_key
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)
    task = next(s.task for s in queue.states() if s.task.line == BTN)
    raw = _continued(table, roots, BTN)
    original = queue.resolve(task, raw)
    (project.parent / "cold-actions.json").write_text(
        json.dumps({**roots, "published": original})
    )
    raw["action_solutions"][1]["evs"][HAND_TO_169["K6o"]] = 1.25
    cache = project.parent / "cache"
    cache.mkdir()
    (cache / (_cache_key("spot_solution", task.params) + ".json")).write_text(
        json.dumps({"is_null": False, "response": raw})
    )
    with pytest.raises(ValueError, match="K6o"):
        main(
            ["--scope", "equal", "--cache-dir", str(cache), "--live"],
            provider=lambda **_: pytest.fail(
                "Missing prices requested before validating the existing parent"
            ),
        )
    assert not project.exists()


@pytest.mark.e2e
def test_expander_cannot_take_ownership_of_a_partial_new_reply(project, roots, table):
    from scripts.study_expand_tables import main
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)
    task = next(s.task for s in queue.states() if s.task.line == BTN)
    node = queue.resolve(task, _direct(table, BTN))
    del node["hands"]["K6o"]
    project.write_text(json.dumps(queue.output))
    before = project.read_bytes()
    with pytest.raises(ValueError, match=task.id):
        main(["--approach", "--write", "--cache-dir", "empty"])
    assert project.read_bytes() == before


@pytest.mark.e2e
def test_writer_does_not_replace_a_concurrent_publication(project):
    from scripts.study_approach_actions import main

    def provider(*, interval):
        def fetch(params):
            project.write_text('{"other":"writer"}')
            return {"warning": "ZERO_RANGE"}

        return fetch

    with pytest.raises(ValueError, match="changed"):
        main(["--scope", "equal", "--live", "--write"], provider=provider)
    assert json.loads(project.read_bytes()) == {"other": "writer"}


def _small_four(table, roots, *, jam="R30", frequency=0.4):
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)
    for line in (BTN, BTN + "-R7.5", BTN + "-R7.5-R15"):
        task = next(s.task for s in queue.states() if s.task and s.task.line == line)
        raw = _continued(table, roots, line)
        if line.endswith("-R15"):
            fold, call = raw["action_solutions"]
            fold.update(
                total_frequency=0.7 - frequency, strategy=[0.7 - frequency] * 169
            )
            raise_all = deepcopy(call)
            raise_all["action"].update(code=jam, allin=True)
            raise_all.update(total_frequency=frequency, strategy=[frequency] * 169)
            raw["action_solutions"].append(raise_all)
        queue.resolve(task, raw)
    return queue


def _call_off(table, roots):
    raw = _response(
        table, "BTN", POSITION_ORDER[:5] + ["SB"], {"BTN": 15, "BB": 30}, price="C"
    )
    raw["action_solutions"][1]["action"]["allin"] = True
    for hand, i in HAND_TO_169.items():
        # BTN reached the 4bet via its 2bb open, then used 15bb on 20% of each row.
        raw["players_info"][0]["range"][i] = (
            roots["f7979-BTN"]["hands"][hand]["freq"][1] * 0.2
        )
    return raw


@pytest.mark.parametrize("jam", ["R30", "RAI"])
def test_five_bet_uses_the_bb_action_code_once_and_both_button_weights(
    table, roots, jam
):
    queue = _small_four(table, roots, jam=jam)
    line = BTN + "-R7.5-R15-" + jam
    replies = [s for s in queue.states() if s.task and s.task.line.count("-") == 9]
    assert [s.task.line for s in replies] == [line]
    task = replies[0].task
    assert task.actor == "BTN" and task.params["preflop_actions"] == line
    assert task.parent == queue.index[table.tree, table.stacks, BTN + "-R7.5-R15"]
    raw = _call_off(table, roots)
    raw["players_info"][0]["range"] = [0.2] * 169
    with pytest.raises(ValueError, match="BTN reach"):
        queue.resolve(task, raw)
    result = queue.resolve(task, _call_off(table, roots))
    assert result["pot"] == 46.5
    assert result["hands"]["AA"]["reach"] == 1.2
    assert [a["code"] for a in result["actions"]] == ["F", "C"]
    assert result["actions"][1]["jam"] is True
    assert sum(s.status == "saved" for s in queue.states()) == 4


def test_abandoned_price_is_not_an_uncached_decision(table, roots):
    queue = _small_four(table, roots, frequency=0)
    states = list(queue.targets(table, "five"))
    assert len(states) == 1 and states[0].status == "unreachable"
    assert "no weight" in states[0].note
    missing = _small_four(table, roots)
    (state,) = missing.targets(table, "five")
    assert state.status == "pending"
    with pytest.raises(RuntimeError):
        missing.resolve(state.task, None)
    assert list(missing.targets(table, "five")) == [state]


@pytest.mark.parametrize("active", [True, False])
def test_a_missing_parent_blocks_a_five_bet_but_an_unused_four_bet_closes_it(
    table, roots, active
):
    from src.study.approach_actions import ApproachQueue

    queue = ApproachQueue([table], roots)
    for line in (BTN, BTN + "-R7.5"):
        task = next(s.task for s in queue.states() if s.task and s.task.line == line)
        raw = _continued(table, roots, line)
        if line != BTN and not active:
            fold, small, _ = raw["action_solutions"]
            fold.update(total_frequency=0.9, strategy=[0.9] * 169)
            small.update(total_frequency=0, strategy=[0] * 169)
        queue.resolve(task, raw)
    (state,) = queue.targets(table, "five")
    assert state.status == ("blocked" if active else "unreachable")
    assert state.task is None


@pytest.mark.e2e
def test_five_scope_uses_only_reachable_button_prices_and_keeps_all_published_nodes(
    catalogue, tmp_path, monkeypatch, capsys
):
    from scripts.study_approach_actions import main
    from scripts.study_expand_tables import FOLDER as folder, APPROACH
    from src.study.approach_actions import reply_tables

    monkeypatch.chdir(tmp_path)
    folder.mkdir(parents=True)
    for name in (*SOURCES, "cold-actions", "solutions"):
        (folder / f"{name}.json").symlink_to(FOLDER / f"{name}.json")
    published = json.loads((FOLDER / "approach-actions.json").read_bytes())
    before = {
        key: n for key, n in published.items() if len(n["line"][0].split("-")) <= 9
    }
    APPROACH.write_text(json.dumps(before))
    groups = {(t.tree, t.stacks): t for t in reply_tables(catalogue)}
    expected = {
        (8011, BTN + "-R8-R16-R32"),
        (9648, BTN + "-R7.5-R15-R30"),
        (9765, BTN + "-R8-R16-R32"),
        (10246, BTN + "-R8-R16-R32"),
    }
    calls = []

    def provider(*, interval):
        assert interval == 20

        def fetch(params):
            stacks = tuple(int(float(v)) for v in params["stacks"].split("-"))
            table = groups[params["gametype"], stacks]
            line = params["preflop_actions"]
            assert (table.id, line) in expected
            calls.append((table.id, line))
            # Only the local provider boundary is faked. The exact BTN open
            # and 4bet weights come from the separately published parent.
            parent = next(
                n
                for n in original.values()
                if n["gametype"] == table.tree
                and tuple(n["stacks"]) == stacks
                and n["line"][0] == line.rsplit("-", 2)[0]
            )
            price, jam = line.split("-")[-2:]
            col = next(i for i, a in enumerate(parent["actions"]) if a["code"] == price)
            raw = _response(
                table,
                "BTN",
                POSITION_ORDER[:5] + ["SB"],
                {"BTN": float(price[1:]), "BB": float(jam[1:])},
                price="C",
            )
            raw["action_solutions"][1]["action"]["allin"] = True
            reach = [0.0] * 169
            for hand, r in parent["hands"].items():
                combos = 6 if len(hand) == 2 else 4 if hand.endswith("s") else 12
                reach[HAND_TO_169[hand]] = r["freq"][col] * r["reach"] / combos
            raw["players_info"][0]["range"] = reach
            return raw

        return fetch

    original = {}
    for name in ("benchmarks", "tournament"):
        original.update(json.loads((FOLDER / f"{name}.json").read_bytes()))
    args = ["--scope", "five", "--cache-dir", "empty"]
    with pytest.raises(ValueError, match="missing"):
        main(args + ["--write"])
    report = capsys.readouterr().out
    assert "missing 4" in report
    assert "excluded ap-7979-BTN-BB-R2-R7.5-R15-RAI BELOW_REACH" in report
    assert json.loads(APPROACH.read_bytes()) == before
    main(args + ["--live", "--limit", "4", "--write"], provider=provider)
    assert set(calls) == expected and len(calls) == 4
    after = json.loads(APPROACH.read_bytes())
    assert {key: after[key] for key in before} == before
    assert len(after) == len(before) + 4
    for key in after.keys() - before.keys():
        node = after[key]
        assert node["actor"] == "BTN"
        assert [a["code"] for a in node["actions"]] == ["F", "C"]
        assert len(node["hands"]) == sum(bool(w) for w in node["mass"])
    main(args + ["--write"])
    assert json.loads(APPROACH.read_bytes()) == after
