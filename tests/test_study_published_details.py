"""Re-evaluate the exact archived preflop decisions, including non-root lines."""

import json
import sys
from copy import deepcopy
from pathlib import Path

import pytest

from scripts import study_expand_tables as cli
from scripts.study_equity import _cache_path, _verified_cache_entry
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from src.study.cold_actions import SOURCES
from src.study.expand_tables import Table
from src.study.nodes import extract
from tests.test_study_cold_actions import _response


def _line(tree="MTTGeneral", depth=30):
    table = Table(1, "published", tree, (depth,) * 8, "ChipEV", "")
    single = tree != "MTTGeneral"
    group = {
        "gametype": tree,
        "mode": "ChipEV",
        "stage": None,
        "size": "single" if single else "multi",
        "solutions": [{"id": 1, "stacks": list(table.stacks)}],
    }
    root = _response(table, "UTG", [], {}, price="R2")
    bb = _response(table, "BB", POSITION_ORDER[1:7], {"UTG": 2})
    back = _response(
        table, "UTG", POSITION_ORDER[1:7], {"UTG": 2, "BB": 7}, price="R15"
    )
    back["players_info"][0]["range"] = [0.3] * 169
    for hand, reach in [("32o", 0), ("53o", 0.0049), ("52o", 0.005)]:
        i = HAND_TO_169[hand]
        root["action_solutions"][0]["strategy"][i] = 1 - reach
        root["action_solutions"][1]["strategy"][i] = reach
        back["players_info"][0]["range"][i] = reach
    if not single:
        bb["players_info"][0]["range"][HAND_TO_169["QTs"]] = 1.005
    bb["action_solutions"][1]["evs"][HAND_TO_169["QTs"]] = 0.0154
    old = {}
    raw = {}
    for key, line, parent, response in [
        ("open", "", None, root),
        ("bb", "R2-F-F-F-F-F-F", "open", bb),
        ("back", "R2-F-F-F-F-F-F-R7", "bb", back),
    ]:
        params = {"gametype": tree, "depth": depth + 0.125, "preflop_actions": line}
        if single:
            params["stacks"] = "-".join([str(depth + 0.125)] * 8)
        old[key] = extract(response, params, parent)
        raw[key] = (params, response)
    return old, raw, [group]


@pytest.mark.parametrize("tree", ["MTTGeneral", "MTTGeneral_8m"])
def test_exact_threshold_is_complete_without_unreachable_hands(tree):
    from src.study.published_details import PublishedDetails

    old, raw, groups = _line(tree)
    before = deepcopy(old)
    q = PublishedDetails(old, groups)
    tasks = list(q.pending(["back", "bb", "open"]))
    assert [t.id for t in tasks] == ["bb", "back"]
    for t in tasks:
        params, source = raw[t.id]
        assert t.params == params
        full = q.replay(t, source)
        assert {**full, "hands": before[t.id]["hands"]} == before[t.id]
        assert before[t.id]["hands"].items() <= full["hands"].items()
        old[t.id] = full
    assert old["bb"]["hands"]["QTs"]["ev"] == [0, 0.0154]
    assert old["bb"]["hands"]["QTs"]["reach"] == (4.02 if tree == "MTTGeneral" else 4)
    assert set(old["back"]["hands"]) == set(HAND_TO_169) - {"32o", "53o"}
    assert old["back"]["hands"]["52o"]["reach"] == 0.06
    assert not list(PublishedDetails(old, groups).pending(old))


def test_priority_keeps_ancestors_and_resumes_the_default_queue_after_duplicates():
    from src.study.published_details import PublishedDetails

    nodes, _, groups = _line()
    other, raw, _ = _line(depth=40)
    groups[0]["solutions"].append({"id": 2, "stacks": [40] * 8})
    for key, node in other.items():
        if node["parent"]:
            node["parent"] += "40"
        nodes[key + "40"] = node
    priority = ["open", "back40", "back40", "bb40"]
    queue = PublishedDetails(nodes, groups)
    assert [t.id for t in queue.pending(nodes, prioritize=priority)] == [
        "bb40",
        "back40",
        "bb",
        "back",
    ]
    # A completed target may still have a partial ancestor.
    nodes["back40"] = queue.replay(next(queue.pending(["back40"])), raw["back"][1])
    queue = PublishedDetails(nodes, groups)
    assert [t.id for t in queue.pending(nodes, prioritize=["back40", "back"])] == [
        "bb40",
        "bb",
        "back",
    ]
    with pytest.raises(ValueError, match="bb40"):
        list(queue.pending(["back40"], prioritize=["back40"]))


@pytest.mark.parametrize(
    "defect",
    ["catalogue", "price", "actor", "stack", "old_ev", "substitute", "range", "grid"],
)
def test_replay_never_matches_another_tree_or_changes_an_existing_row(defect):
    from src.study.published_details import PublishedDetails

    old, raw, groups = _line()
    bb = raw["bb"][1]
    if defect == "catalogue":
        groups[0]["size"] = "single"
    elif defect == "price":
        old["open"]["actions"][1]["code"] = "R2.1"
    elif defect == "actor":
        bb["action_solutions"][1]["action"]["position"] = "SB"
    elif defect == "stack":
        bb["game"]["players"][1]["stack"] = 25.125
    elif defect == "old_ev":
        old["bb"]["hands"]["ATo"]["ev"][0] = -0.0
    elif defect == "substitute":
        bb["game"]["is_hand_spot_substitute"] = True
    elif defect == "range":
        bb["players_info"][0]["range"][HAND_TO_169["QTs"]] = 5
    elif defect == "grid":
        old["bb"]["mass"][1] = 0
    with pytest.raises(ValueError):
        q = PublishedDetails(old, groups)
        q.replay(next(q.pending(["bb"])), bb)


@pytest.fixture
def archive(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    old, raw, groups = _line()
    for name in (
        *SOURCES,
        "cold-actions",
        "open-defences",
        "approach-actions",
        "further-actions",
        "final-actions",
    ):
        (folder / f"{name}.json").write_text("{}")
    (folder / "solutions.json").write_text(json.dumps(groups))
    (folder / "nodes.json").write_text(json.dumps({"open": old["open"]}))
    path = folder / "branches.json"
    path.write_text(json.dumps({"bb": old["bb"], "back": old["back"]}))
    Path("cache").mkdir()
    return path, raw


@pytest.mark.integration
def test_explicit_partial_publish_never_converts_missing_replay_to_dead_hand(
    archive, monkeypatch, capsys
):
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    path, raw = archive
    before = path.read_bytes()
    _verified_cache_entry(Path("cache"), *raw["bb"])
    suspect = deepcopy(raw["back"][1])
    suspect["game"]["is_hand_spot_substitute"] = True
    _verified_cache_entry(Path("cache"), raw["back"][0], suspect)
    options = ["--published", "--cache-dir", "cache", "--details"]
    cli.main(options)
    diagnostic = capsys.readouterr().out
    assert any(
        line.startswith("pending back ") and "substitute" in line
        for line in diagnostic.splitlines()
    )
    with pytest.raises(ValueError, match="missing"):
        cli.main([*options, "--write"])
    assert path.read_bytes() == before
    cli.main([*options, "--write-available"])
    data = json.loads(path.read_bytes())
    assert len(data["bb"]["hands"]) == 169
    assert data["back"] == json.loads(before)["back"]
    _cache_path(Path("cache"), raw["bb"][0]).unlink()
    _cache_path(Path("cache"), raw["back"][0]).unlink()
    _verified_cache_entry(Path("cache"), *raw["back"])
    cli.main([*options, "--write"])
    saved = path.read_bytes()
    assert len(json.loads(saved)["back"]["hands"]) == 167
    cli.main([*options, "--write"])
    assert path.read_bytes() == saved


@pytest.mark.e2e
def test_limited_batch_resumes_from_verified_private_replay(archive, capsys):
    path, raw = archive
    before = path.read_bytes()
    calls = []

    def provider(*, interval, stop_on_429):
        assert interval >= 20 and stop_on_429

        def request(params):
            key = ["bb", "back"][len(calls)]
            assert params == raw[key][0]
            calls.append(key)
            return {**raw[key][1], "usage": "not-public"}

        return request

    options = [
        "--published",
        "--source",
        "branches",
        "--prioritize",
        "back",
        "--prioritize",
        "back",
        "--cache-dir",
        "cache",
        "--replay-dir",
        "proofs",
    ]
    for n, added in [(1, 124), (2, 246)]:
        cli.main([*options, "--live", "--limit", "1"], provider=provider)
        assert len(calls) == n and path.read_bytes() == before
        summary = capsys.readouterr().out.splitlines()[-1]
        assert f"{n} verified ({added} added hands)" in summary
        assert f"{2 - n} missing ({246 - added} hands)" in summary
    assert len(list(Path("proofs").glob("*.json"))) == 2
    assert all("usage" not in p.read_text() for p in Path("proofs").glob("*.json"))
    cli.main([*options, "--write"])
    assert [len(n["hands"]) for n in json.loads(path.read_bytes()).values()] == [
        169,
        167,
    ]
    _cache_path(Path("proofs"), raw["bb"][0]).write_text("corrupt")
    # A completed study cell no longer needs a live request or private proof.
    cli.main([*options, "--live", "--limit", "1"], provider=provider)
    assert len(calls) == 2


@pytest.mark.integration
@pytest.mark.parametrize("key", ["typo", "open"])
def test_invalid_or_out_of_scope_priority_stops_before_requests(archive, key):
    options = ["--published", "--source", "branches", "--prioritize", key]
    with pytest.raises(ValueError, match=key):
        cli.main(
            [*options, "--live", "--limit", "1", "--replay-dir", "proofs"],
            provider=lambda **_: pytest.fail(),
        )
    assert not Path("proofs").exists()


@pytest.mark.integration
@pytest.mark.parametrize("defect", ["dangling", "invalid", "malformed"])
def test_bad_replay_is_not_a_cache_miss_or_a_reason_to_refetch(archive, defect):
    path, raw = archive
    before = path.read_bytes()
    saved = Path("proofs")
    saved.mkdir()
    proof = _cache_path(saved, raw["bb"][0])
    if defect == "dangling":
        proof.symlink_to("missing")
    elif defect == "invalid":
        proof.write_text("corrupt")
    else:
        proof.write_text("{}")
    _verified_cache_entry(Path("cache"), *raw["bb"])
    options = ["--published", "--cache-dir", "cache", "--replay-dir", "proofs"]
    with pytest.raises(ValueError, match="bb"):
        cli.main(
            [*options, "--live", "--limit", "1"],
            provider=lambda **_: pytest.fail(),
        )
    assert path.read_bytes() == before


@pytest.mark.integration
def test_failed_live_validation_only_keeps_the_previous_verified_proof(archive):
    path, raw = archive
    before = path.read_bytes()
    raw["back"][1]["action_solutions"][0]["evs"][HAND_TO_169["AA"]] += 1
    responses = iter([raw["bb"][1], raw["back"][1]])
    options = ["--published", "--cache-dir", "cache", "--replay-dir", "proofs"]
    with pytest.raises(ValueError, match="back"):
        cli.main(
            [*options, "--live", "--limit", "2"],
            provider=lambda **_: lambda params: next(responses),
        )
    assert list(Path("proofs").glob("*.json")) == [
        _cache_path(Path("proofs"), raw["bb"][0])
    ]
    assert path.read_bytes() == before


def test_stage_follows_the_exact_tree_not_the_catalogue_bubble_label():
    from src.study.published_details import PublishedDetails

    old, raw, groups = _line("MTTGeneral_ICM8m1000PTBUBBLE152PT")
    groups[0].update(stage="BUBBLELATE", remaining=152, mode="ICM", size="single")
    for key, (params, response) in raw.items():
        params["stacks"] = "-".join(["30.125"] * 8)
        old[key] = extract(response, params, old[key]["parent"])
    q = PublishedDetails(old, groups)
    task = next(q.pending(["bb"]))
    assert task.params == raw["bb"][0]
    assert q.replay(task, raw["bb"][1])["stage"] == "BUBBLE152PT"


@pytest.mark.parametrize(
    "extra",
    [
        ["--live"],
        ["--live", "--limit", "0", "--replay-dir", "proofs"],
        ["--live", "--limit", "1", "--replay-dir", "cloudflare/study"],
        ["--live", "--limit", "1", "--replay-dir", "cloudflare/public"],
        ["--live", "--limit", "1", "--replay-dir", "cache"],
        ["--live", "--limit", "2", "--replay-dir", "proofs", "--write-available"],
        ["--write", "--write-available"],
    ],
)
def test_invalid_combinations_cannot_touch_a_cache_or_make_requests(archive, extra):
    path, _ = archive
    before = path.read_bytes()
    with pytest.raises(SystemExit):
        cli.main(
            ["--published", "--cache-dir", "cache", *extra],
            provider=lambda **_: pytest.fail(),
        )
    assert path.read_bytes() == before and not Path("proofs").exists()


def test_short_rebuild_keeps_prior_details_even_when_some_hands_were_not_opened():
    from src.study.published_details import PublishedDetails
    from src.study.squeeze import expanded_multi

    old, raw, groups = _line()
    queue = PublishedDetails(old, groups)
    task = next(queue.pending(["back"]))
    full = queue.replay(task, raw["back"][1])
    assert len(full["hands"]) == 167
    assert expanded_multi({"bb": old["bb"], "back": full}) == {"back": full}
