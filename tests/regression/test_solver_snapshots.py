"""Replay the public solver response for every requested node, including retries."""

import json
import subprocess
from unittest.mock import Mock

import pytest

from tests.regression.harness import REPO_ROOT

ROOT = REPO_ROOT / "tests/snapshots"
HANDS = [row["hand_id"] for row in json.loads((ROOT / "manifest.json").read_text())]


@pytest.fixture(scope="module")
def tracked_responses():
    return set(subprocess.check_output(
        ["git", "ls-files", "--", ".gto_cache/*.json"], cwd=ROOT, text=True,
    ).splitlines())


@pytest.fixture
def solver_replay(monkeypatch, tracked_responses):
    from src.gtow import api as gto_api
    from src.gtow import cache as gto_cache

    def replay(url, params):
        operation = {"next-actions": "next_actions", "spot-solution": "spot_solution"}[url.rstrip("/").split("/")[-1]]
        path = f".gto_cache/{gto_cache._cache_key(operation, params)}.json"
        if path not in tracked_responses:
            pytest.fail(f"Missing {operation} fixture {path} for {params}")
        data = json.loads((ROOT / path).read_text())
        return Mock(status_code=204 if data["is_null"] else 200, json=lambda: data["response"])

    # Replaying at HTTP level freezes 204 responses independently of the live negative TTL.
    monkeypatch.setattr(gto_api, "_get_with_retry", replay)
    monkeypatch.setattr(gto_api, "cache_get", lambda *_: gto_cache.SENTINEL)
    monkeypatch.setattr(gto_api, "cache_put", lambda *_: None)


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", HANDS)
def test_snapshot_l2_gto(hand_id, solver_replay):
    from scripts.snapshot_test import run_layer2_gto

    directory = ROOT / hand_id
    ok, message = run_layer2_gto({
        "expected_json": (directory / "expected.json").read_text(),
        "gto_text": (directory / "gto_text.txt").read_text(),
        "gto_compact": (directory / "gto_compact.txt").read_text(),
    })
    assert ok, message


@pytest.mark.unit
def test_missing_compact_output_cannot_pass_on_full_text_alone(monkeypatch):
    from scripts import snapshot_test

    monkeypatch.setattr(snapshot_test, "_analyze_snapshot_hand", lambda _: {"text": "full"})
    ok, reason = snapshot_test.run_layer2_gto({
        "expected_json": "{}", "gto_text": "full", "gto_compact": "summary",
    })
    assert not ok and "compact" in reason


@pytest.mark.integration
@pytest.mark.parametrize("depth,line,stacks", [
    (18, "F-R2-F-F-F-F-C", [14, 21, 36, 20, 16, 16, 18]),
    (16, "R2-F-F-F-F-C", None),
])
def test_lj_open_stays_at_raise_capable_depth(solver_replay, depth, line, stacks):
    from src.solver.analyze_hand import analyze_hand_full
    from src.solver.gto_formatter import _compact_frequencies

    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": depth,
        "players_at_table": len(line.split("-")),
        "hero_position": "LJ",
        "hero_hand": "Ac3c",
        "preflop_actions": line,
        "streets": [],
    }
    if stacks:
        hand["player_stacks"] = stacks
    result = analyze_hand_full(hand)
    # The no-limp 17bb tree already raises A3s, so do not escalate to 20bb.
    params = result["hero_spots"][0]["params"]
    assert (params["gametype"], params["depth"]) == ("MTTMRonlyGeneral", 17.125)
    strategy = _compact_frequencies(result["solutions"][0], "A3s", "LJ", None)
    assert strategy.get("C", 0) < 0.01
    assert any(code.startswith("R") and freq > 0.01 for code, freq in strategy.items())


@pytest.mark.integration
def test_threebet_faces_short_opener_then_deep_shove(solver_replay):
    """UTG+1 covers 8.805bb at the first decision. The later BTN jam binds only the call."""
    from src.solver.analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral", "effective_bb": 59.357,
        "players_at_table": 8, "hero_position": "LJ", "hero_hand": "AsKd",
        "hero_starting_stack": 59.357,
        "player_stacks": [11.862, 8.805, 59.357, 72.083, 8.91, 50.824, 31.346, 66.13],
        "preflop_actions": "F-R2-R6-F-F-AI50.681-F-F-C-C", "streets": [],
    }
    result = analyze_hand_full(hand)
    depths = [s["params"]["depth"] for s in result["hero_spots"] if s["street"] == "preflop"]
    assert depths == [9.125, 50.125]


@pytest.mark.integration
def test_open_retry_crosses_no_limp_depth_ceiling(solver_replay):
    from src.solver.analyze_hand import analyze_hand_full

    hand = json.loads((ROOT / "H2505/expected.json").read_text())
    # At this LJ node 33 has no raise at 25bb but can open at 30bb.
    result = analyze_hand_full({**hand, "hero_hand": "3d3c", "streets": []})
    params = result["hero_spots"][0]["params"]
    assert (params["gametype"], params["depth"]) == ("MTTGeneral", 30.125)


def test_snapshot_replays_frozen_204_without_live_refresh(tmp_path, monkeypatch):
    from src.solver import analyze_hand
    from src.gtow import api, cache as gto_cache
    from scripts import snapshot_test

    monkeypatch.setattr(snapshot_test, "SNAPSHOT_CACHE_DIR", tmp_path)
    key = gto_cache._cache_key("spot_solution", {"gametype": "MTTGeneral", "depth": 30.125})
    (tmp_path / f"{key}.json").write_text('{"is_null": true}')
    monkeypatch.setattr(api, "_get_with_retry", lambda *a, **kw: pytest.fail("queried frozen node"))
    monkeypatch.setattr(analyze_hand, "analyze_hand_full", lambda hand: api.get_spot_solution(bypass_cache=True))
    assert snapshot_test._analyze_snapshot_hand({}) is None


@pytest.mark.parametrize("explicit, expected", [(None, "42"), ("7", "7")])
def test_snapshot_cli_reports_failed_hands_and_uses_synced_identity(monkeypatch, capsys, explicit, expected):
    from scripts import snapshot_test as cli
    import os

    monkeypatch.setenv("OWNER_CHAT_ID", "42")
    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    if explicit:
        monkeypatch.setenv("GTOW_USER_ID", explicit)
    monkeypatch.setattr(cli, "_run", lambda value: value)
    monkeypatch.setattr(cli, "_fetch_regression_snapshots", lambda _: [
        {"hand_id": "H1", "source_type": "image"}, {"hand_id": "H2", "source_type": "image"},
    ])
    monkeypatch.setattr(cli, "run_layer1_ocr", lambda _: (False, "wrong card"))
    def check_solver(hand):
        assert os.environ["GTOW_USER_ID"] == expected
        return hand["hand_id"] == "H1", "solver"
    monkeypatch.setattr(cli, "run_layer2_gto", check_solver)
    assert not cli.main([])
    assert "0 passed, 2 failed" in capsys.readouterr().out


def test_live_snapshot_nodes_survive_worktree_removal_without_overwriting_fixtures(tmp_path, monkeypatch):
    from scripts import snapshot_test as snapshots
    from src.gtow import cache
    from src.solver import analyze_hand

    monkeypatch.setenv("XDG_CACHE_HOME", str(tmp_path / "cache"))
    # H2494: a live solver result must neither shadow nor absorb a snapshot.
    monkeypatch.setattr(cache, "_mem", {})
    monkeypatch.setattr(cache, "_CACHE_DIR", tmp_path / "live")
    cache.put("spot_solution", {}, {"id": 2})
    fixtures = tmp_path / "worktree"
    monkeypatch.setattr(snapshots, "SNAPSHOT_CACHE_DIR", fixtures)
    monkeypatch.setattr(analyze_hand, "analyze_hand_full", lambda hand: cache.put("spot_solution", hand, {"id": 1}))
    snapshots._analyze_snapshot_hand({})
    assert not list(fixtures.glob("*.json"))

    monkeypatch.setattr(analyze_hand, "analyze_hand_full", lambda hand: cache.get("spot_solution", hand))
    assert snapshots._analyze_snapshot_hand({}) == {"id": 1}
    fixtures.mkdir(exist_ok=True)
    key = cache._cache_key("spot_solution", {})
    (fixtures / f"{key}.json").write_text('{"is_null":true}')
    assert snapshots._analyze_snapshot_hand({}) is None
    assert cache.get("spot_solution", {}) == {"id": 2}
