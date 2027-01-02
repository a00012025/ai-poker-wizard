"""Reviewed hands and native queries must not depend on the former ASGI host."""

import asyncio
import json
from types import SimpleNamespace

import pytest

from src.gtow.api import request_scope
from src.post_session import worker_nodes
from src.worker_nodes import dispatch


@pytest.mark.parametrize("name", ["parse_hand_text", "analyze_text_hand"])
def test_worker_blocks_pending_play_before_sending_text_to_a_provider(name):
    from src.post_session.argument_errors import ToolHint

    with pytest.raises(ToolHint, match="Finish the hand"):
        worker_nodes.call(name, 17, {"text": "我正在打這手，幫我看能不能跟推。"})


def test_parse_worker_runs_shorthand_without_provider_or_owner_credentials():
    async def offline(*args, **kwargs):
        pytest.fail("deterministic hand leaked to provider")

    status, body = asyncio.run(
        dispatch(
            {
                "path": "mcp/parse_hand_text",
                "uid": 17,
                "access": {},
                "body": {"text": "+1 all in 13bb lj has 50bb call hero co has 65bb all in ako"},
            },
            offline,
            None,
        )
    )
    assert status == 200 and body["result"]["status"] == "ok"
    assert body["result"]["parsed_hand"]["solution_size"] == "single"


def test_worker_uses_verified_user_for_native_search_and_masks_unsubscribed_mode(monkeypatch):
    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    def read(url, params, timeout, post_json):
        assert url.endswith("/game-modes/") and not post_json
        return SimpleNamespace(
            status_code=200,
            raise_for_status=lambda: None,
            json=lambda: [
                {
                    "name": "MTTHUGeneral",
                    "players": 2,
                    "format": "MTT",
                    "info": {},
                    "game_modes": [
                        {"id": 1, "depth": "20.125", "info": {}, "is_subscribed": False},
                        {"id": 2, "depth": "19.125", "info": {}, "is_subscribed": True},
                    ],
                }
            ],
        )

    with request_scope(17, read):
        result = worker_nodes.call("search_solver_solutions", 17, {"query": {"players": 2}})
        assert [row["spot"]["mode_id"] for row in result["solutions"]] == [2]
        with pytest.raises(PermissionError):
            worker_nodes.call("search_solver_solutions", 42, {"query": {"players": 2}})


@pytest.mark.parametrize(
    "name,args,expected",
    [
        ("query_hand_decision", {"parsed_hand": {}, "street": "flop"}, "validation_failed"),
        ("analyze_structured_hand", {"hand": {}}, "validation_failed"),
        ("analyze_text_hand", {"text": ""}, "invalid_input"),
    ],
)
def test_worker_rejects_incomplete_hands_before_provider_access(name, args, expected):
    with request_scope(17, lambda *_: pytest.fail("provider call")):
        assert worker_nodes.call(name, 17, args)["status"] == expected


def test_worker_exposes_range_image_only_as_mcp_content(monkeypatch):
    monkeypatch.setattr(
        worker_nodes.LiveGTOW,
        "range_chart",
        lambda *args: {"status": "ok", "png": b"grid", "position": "BB"},
    )
    text, image = worker_nodes.call("query_range_chart", 17, {"spot": {}})["content"]
    assert json.loads(text["text"]) == {"status": "ok", "position": "BB"}
    assert image == {"type": "image", "mimeType": "image/png", "data": "Z3JpZA=="}


def test_subscribed_catalog_decodes_lazily_across_multibyte_and_nested_boundaries():
    from src.gtow.worker import _json_catalog

    first = {"name": "牌組", "game_modes": [{"quoted": '"}, ['}]}
    chunks = iter(
        [bytes([b]) for b in json.dumps([first], ensure_ascii=False).encode()[:-1]]
        + [b', {"name": "second"}]']
    )
    rows = _json_catalog(chunks)
    assert next(rows) == first
    assert next(chunks) == b', {"name": "second"}]'
    with pytest.raises(RuntimeError):
        list(rows)  # interrupted stream after the first family
    assert list(_json_catalog([b"[{}, ", b'{"name":"b"}', b"]"])) == [{}, {"name": "b"}]
    with pytest.raises(RuntimeError):
        list(_json_catalog([b'[{},{"name":"b"']))


@pytest.mark.integration
@pytest.mark.parametrize("name,args,hints", [
    ("advance_solver_node", {
        "spot": {"first_in_position": "BTN", "preflop_actions": "F-F-F-F-F"},
        "street": "preflop", "action_code": "R2",
    }, ["spot", "first_in_position", "preflop_actions"]),
    ("search_solver_solutions", {
        "query": {"format": "chipev", "phase": "private-input"},
    }, ["query", "phase", "icm", "pko"]),
    ("search_solver_solutions", {
        "query": {"players": 10, "private-input": "private-input"},
    }, ["query.players", "9"]),
    ("search_solver_solutions", {
        "query": {"target_stacks": {"private-input": -2}},
    }, ["query.target_stacks", "0"]),
    ("advance_solver_node", {
        "spot": {"board": "private-input"}, "action_code": "R2",
    }, ["spot.board", "street"]),
])
def test_mcp_invalid_arguments_explain_correction_without_echoing_inputs(name, args, hints):
    async def offline(*args, **kwargs):
        pytest.fail("invalid arguments reached the provider")

    status, body = asyncio.run(dispatch(
        {"path": "mcp/" + name, "uid": 17, "access": {}, "body": args}, offline, None,
    ))
    assert status == 400
    message = body["error"]
    assert all(hint in message for hint in hints), message
    assert "private-input" not in message and "F-F-F-F-F" not in message


@pytest.mark.integration
@pytest.mark.parametrize("failure,code", [
    (TimeoutError, "timeout"), (PermissionError, "access_denied"), (RuntimeError, None),
])
def test_worker_distinguishes_provider_failures_without_forwarding_details(monkeypatch, failure, code):
    monkeypatch.setenv("GTOW_USER_ID", "17")

    def reject(*args, **kwargs):
        raise failure("private-provider-details")

    monkeypatch.setattr("src.gtow.worker.Provider.solve", reject)
    status, body = asyncio.run(dispatch(
        {"path": "mcp/query_next_actions", "uid": 17, "access": {}, "body": {"spot": {}}},
        None, None,
    ))
    assert status == 503 and body.get("code") == code
    assert "private-provider-details" not in str(body)


@pytest.mark.integration
def test_online_review_worker_reads_only_as_the_verified_member():
    from src.worker_hands import dispatch as hands

    members = []

    async def query(key, uid, sql, args):
        members.append(uid)
        return json.dumps({"fields": [], "rows": []})

    async def offline(*args, **kwargs):
        pytest.fail("history browsing must not call a provider")

    env = SimpleNamespace(SQL=SimpleNamespace(memberQuery=query), APW_DB_KEY="fixture")
    event = {"path": "mcp/list_online_sessions", "uid": 53, "access": "", "body": {}}
    status, body = asyncio.run(hands(event, offline, env))
    assert status == 200 and body["result"]["sessions"] == []
    assert set(members) == {53}

    members.clear()
    event.update(path="mcp/analyze_online_hand", body={"hand_id": "abc"})
    status, body = asyncio.run(hands(event, offline, env))
    assert status == 400 and "error" in body
    assert not members
