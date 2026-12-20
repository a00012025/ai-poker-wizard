"""Exact two-seat decision pairs for the preflop jam lesson."""

from copy import deepcopy
import json
from pathlib import Path

import pytest

from src.solver.strategy import HAND_TO_169
from src.study.nodes import extract
from tests.test_study_branches import reply


def sample():
    query = dict(gametype="MTTGeneral", depth=30.125, preflop_actions="F-F-F-F-R2.1")
    raw = reply("BTN", (("F", 0.72), ("C", 0.2), ("R6.3", 0.05), ("RAI", 0.03)))
    raw["game"]["pot"] = 4.6
    raw["action_solutions"][-1]["evs"][HAND_TO_169["QTs"]] = 0.627
    old = extract(raw, query, "co")
    old.update(opener="CO", defender="BTN", against="open", depth=30)
    return raw, old


def test_adds_real_per_hand_ev_and_strategy_without_replacing_published_cells():
    from src.study.jam_pressure import enrich

    raw, old = sample()
    assert "QTs" not in old["hands"]
    before = deepcopy(old)
    expanded = enrich("d", old, raw)
    assert expanded["hands"]["QTs"] == dict(
        reach=4, freq=[0.72, 0.2, 0.05, 0.03], ev=[0.0, 0.0, 0.0, 0.627]
    )
    assert len(expanded["hands"]) == 169
    assert expanded["opener"] == "CO" and expanded["defender"] == "BTN"
    assert type(expanded["depth"]) is int
    assert old == before
    assert dict(expanded, hands=old["hands"]) == old


@pytest.mark.parametrize(
    "cause", ["different EV", "signed zero", "size", "pot", "negative", "sum", "missing"]
)
def test_rejects_ambiguous_branches_or_broken_actions_before_marking_complete(cause):
    from src.study.jam_pressure import enrich

    raw, old = sample()
    action = raw["action_solutions"][-1]
    if cause == "different EV":
        action["evs"][HAND_TO_169["AA"]] += 0.001
    if cause == "signed zero":
        old["hands"]["AA"]["ev"][-1] = 0
        action["evs"][HAND_TO_169["AA"]] = -0.000001
    if cause == "size":
        raw["action_solutions"][-2]["action"]["code"] = "R6.4"
    if cause == "pot":
        raw["game"]["pot"] = 4.65
    if cause == "negative":
        action["strategy"][HAND_TO_169["QTs"]] = -0.001
    if cause == "sum":
        action["strategy"][HAND_TO_169["QTs"]] = 0.031
    if cause == "missing":
        action["evs"][HAND_TO_169["QTs"]] = None
    with pytest.raises(ValueError):
        enrich("d", old, raw)


def test_only_links_exact_positive_jams_to_the_original_opening_decision():
    from scripts.study_branches import SOURCES
    from src.study.jam_pressure import pairs

    base = {}
    for name in (*SOURCES, "branches"):
        data = Path("cloudflare/study") / f"{name}.json"
        base.update(json.loads(data.read_bytes()))
    links = dict(pairs(base))
    assert links["d30-CO-BTN-2"] == "d30-CO-BTN-3jam"
    assert links["br-c35-SB-R3.5"].endswith("RAI")
    assert len(links) == 301
    assert len(set(links.values())) == len(links)
    for source, target in links.items():
        decision, answer = base[source], base[target]
        assert answer["parent"] == source
        assert decision["actor"] != answer["actor"]
        assert decision["gametype"] == answer["gametype"]
        assert decision["stacks"] == answer["stacks"]
        assert answer["line"][0].startswith(decision["line"][0] + "-")
        assert [a["code"] for a in answer["actions"]] == ["F", "C"]
    subset = {k: base[k] for k in ["d30-CO-BTN-2", "d30-CO-BTN-3jam"]}
    subset["d30-CO-BTN-3jam"]["line"][0] += "-C"
    assert not list(pairs(subset))


def test_known_folds_request_only_the_missing_blinds_not_the_opener_or_a_flat():
    from src.study.jam_pressure import cold_blinds
    from src.study.branches import BranchQueue

    source = json.loads(Path("cloudflare/study/duels.json").read_text())
    base = {k: source[k] for k in ["d30-CO-BTN-2", "d30-CO-SB-2"]}
    queue = BranchQueue(base)
    tasks = list(cold_blinds(queue))
    assert {(task.actor, task.line) for task in tasks} == {
        ("SB", "F-F-F-F-R2.1-RAI"),
        ("BB", "F-F-F-F-R2.1-RAI-F"),
        ("BB", "F-F-F-F-R2.1-F-RAI"),
    }
    for task in tasks:
        queue.resolve(task, reply(task.actor))
    assert list(cold_blinds(queue)) == []

@pytest.mark.e2e
def test_verified_replay_resumes_at_the_opener_after_a_limited_dry_run(tmp_path):
    from scripts.study_jam_pressure import SOURCES, main

    folder = tmp_path / "study"
    folder.mkdir()
    cache = tmp_path / "new"
    defence = "F-F-F-F-R2.1-F-F"
    final = defence + "-RAI"
    first = reply("BB", (("F", .3), ("C", .63), ("RAI", .07)))
    first["game"]["pot"] = 4.6
    first["action_solutions"][2]["evs"][HAND_TO_169["QTs"]] = .275
    last = reply("CO")
    last["game"]["pot"] = 33.6
    last["action_solutions"][1]["evs"][HAND_TO_169["J8s"]] = -.67

    def node(raw, line, parent):
        return extract(raw, dict(gametype="MTTGeneral", depth=30.125, preflop_actions=line), parent)

    partial = dict(bb=node(first, defence, "co"), call=node(last, final, "bb"))
    for area in SOURCES:
        (folder / f"{area}.json").write_text("{}")
    export = folder / "branches.json"
    export.write_text(json.dumps(partial))
    args = ["--study-dir", str(folder), "--cache-dir", str(tmp_path / "old")]
    live = [*args, "--fill-dir", str(cache), "--limit", "1"]
    lines = []

    def provide(*, interval):
        assert interval >= 20

        def fixture(task):
            lines.append(task.line)
            return {defence: first, final: last}[task.line]

        return fixture

    main(live, provider=provide)
    assert lines == [defence]
    assert json.loads(export.read_text()) == partial
    main([*live, "--write"], provider=provide)
    assert lines == [defence, final]
    saved = json.loads(export.read_text())
    assert saved["bb"]["hands"]["QTs"]["ev"][2] == .275
    assert saved["call"]["hands"]["J8s"]["ev"][1] == -.67
    export.write_text(json.dumps(partial))
    main([*args, "--cache-dir", str(cache), "--write"], provider=lambda **_: pytest.fail("offline"))
    assert json.loads(export.read_text()) == saved


@pytest.mark.parametrize("flags", [[], ["--limit", "0"], ["--limit", "-1"]])
def test_no_implicit_unbounded_quota(tmp_path, flags):
    from scripts.study_jam_pressure import main

    folder = tmp_path / "new"
    with pytest.raises(SystemExit):
        main(["--cache-dir", str(tmp_path), "--fill-dir", str(folder), *flags],
             provider=lambda **_: pytest.fail("network"))
    assert not folder.exists()
