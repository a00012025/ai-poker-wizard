"""Exercise actual review and follow-up with no installed packages or credentials."""
import asyncio
import json
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace


async def replay(node):
    from src.coach.worker_openai import Responses
    from src.companion.study import handle
    from src.gtow.api import request_scope

    hand = dict(gametype="MTTGeneral", players_at_table=8, hero_position="CO",
                hero_hand="AsQs", effective_bb=25, preflop_actions="F-F-F-F-F-F-F", streets=[])
    body = dict(text="25bb CO AsQs fold", answer="我選擇棄牌", question="有什麼建議？")
    calls, records = [], []

    async def post(payload):
        if payload.get("text", {}).get("format"):
            text = json.dumps({"hand": hand})
        else:
            calls.append(payload["input"])
            if "有什麼建議" in payload["input"]:
                return {"id": "r", "output": [
                    dict(type="function_call", name="evaluate_hand", call_id="one",
                         arguments=json.dumps(dict(hand="AsQs", board="JsTsKs"))),
                ], "usage": {"total_tokens": 7}}
            text = "這手牌已經復盤。"
        message = dict(type="message", content=[dict(type="output_text", text=text)])
        return dict(id="s", output=[message], usage={"total_tokens": 7})

    def request(url, params, timeout, post_json):
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: node if url.endswith("/spot-solution/") else [])

    async def log_token_usage(**fields):
        records.append(fields)

    with request_scope(42, request):
        for operation in ("analyze", "followup"):
            answer = await handle(None, 42, "/study/"+operation, body,
                                  client=SimpleNamespace(responses=Responses(post)),
                                  db=SimpleNamespace(log_token_usage=log_token_usage))
            assert "這手牌已經復盤" in answer["summary"], answer
            assert answer["decisions"][0]["actions"][0]["frequency"] == 1, answer
    assert "我選擇棄牌" in calls[0] and "有什麼建議" in calls[1]
    assert "同花順" in calls[2][0]["output"], calls[2]
    assert [(row["chat_id"], row["api_calls"]) for row in records] == [(42, 2), (42, 3)]


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    asyncio.run(replay(json.load(sys.stdin)))
else:
    import pytest

    @pytest.mark.integration
    def test_worker_study_reuses_the_same_solver_decision_for_feedback_and_followup(tmp_path):
        from tests.regression.coach_fixtures import _preflop_node

        node = _preflop_node("CO", "AQs", 2.5, [("F", 0, 1, 0, 1)])
        node["game"].update(current_street={"type": "preflop"}, bet_display_name="Raise")
        node["action_solutions"][0]["total_combos"] = 1
        subprocess.run([sys.executable, "-B", "-S", str(Path(__file__).resolve())],
                       cwd=tmp_path, env={}, check=True, text=True, input=json.dumps(node))
        assert not list(tmp_path.iterdir())

    @pytest.mark.parametrize("uid", [43, 42.0])
    def test_reject_wrong_solver_identity_before_sending_hand_to_openai(uid):
        from src.companion.errors import InputError
        from src.companion.study import handle
        from src.gtow.api import request_scope

        body = dict(text="25bb CO AsQs fold", answer="Fold")
        with request_scope(42, lambda *args: pytest.fail("unexpected solver request")):
            with pytest.raises(InputError):
                asyncio.run(handle(None, uid, "/study/analyze", body, client=object()))
