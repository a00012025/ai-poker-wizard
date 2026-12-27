"""MCP hand utilities are available even without a live solver session."""
import asyncio
import json
import sys
from types import ModuleType

import pytest

from src.worker_hands import dispatch


def invoke(name, **args):
    async def offline(*a, **kw):
        pytest.fail("Local MCP tools must not contact any provider")

    return asyncio.run(dispatch({"uid": 17, "path": "mcp/" + name, "body": args,
                                 "access": {}}, offline, None))


def test_hand_tools_keep_classification_and_hard_validation_separate():
    status, body = invoke("evaluate_hand", hand="AsQs", board="JsTs2c")
    assert status == 200
    assert body["result"]["evaluation"]["draws"] == ["nut_flush_draw", "gutshot"]
    assert invoke("evaluate_hand", hand="AQs", board="JsTs2c")[1]["result"]["status"] == "invalid_input"
    status, body = invoke("validate_hand", hand={})
    assert status == 200
    assert body["result"]["validation"]["hard"][0]["code"] == "EFFECTIVE_BB"
    assert "validation.hard" in body["result"]["hint"]


def test_icm_only_matches_after_stage_supplied(tmp_path, monkeypatch):
    from src.solver.mode_catalog import build_catalog
    name = "MTTGeneral_ICM2m1000PTFT"
    path = tmp_path / "modes.json"
    path.write_text(json.dumps([{"name": name, "players": 2,
        "info": {"tournament_phase": "FT", "tournament_players": 1000},
        "game_modes": [{"depth":"15.125", "stacks":["20.125","10.125"]}]}]))
    catalog = ModuleType("src.solver._catalog")
    exec(build_catalog(path), vars(catalog))
    monkeypatch.setitem(sys.modules, catalog.__name__, catalog)
    assert invoke("resolve_icm_spot", player_stacks=[20, None])[1]["result"]["status"] == "needs_tournament_stage"
    status, body = invoke("resolve_icm_spot", player_stacks=[20, None], phase="FT")
    assert status == 200
    assert body["result"]["solver_gametype"] == name
    assert body["result"]["solver_stacks"] == "20.125-10.125"


@pytest.mark.parametrize("name,args,hint", [
    ("search_strategy_videos", {"query": "private-token", "limit": True}, "limit"),
    ("search_strategy_videos", {"query": "BB", "game_format": "private-token"}, "game_format"),
    ("validate_hand", {"hand": []}, "hand"),
    ("evaluate_hand", {"hand": "AsQs", "board": "JsTs2c"*5}, "board"),
    ("resolve_icm_spot", {"player_stacks": [5, 7], "pko": "false"}, "pko"),
    ("resolve_icm_spot", {"player_stacks": [10, 20], "owner": "private-token"}, "schema"),
    ("resolve_icm_spot", {"player_stacks": [10, "private-token"]}, "player_stacks"),
    ("__dict__", {}, "tool"),
])
def test_invalid_mcp_arguments_are_client_errors(name, args, hint):
    status, body = invoke(name, **args)
    assert status == 400
    assert hint in body["error"].lower() and "private-token" not in str(body)


@pytest.mark.integration
def test_video_worker_retrieves_local_clips_with_no_provider():
    status, reply = invoke("search_strategy_videos", query="泡沫期 BB 防守", limit=1)
    assert status == 200
    assert len(reply["result"]["results"]) == 1
