import asyncio
import json
from types import SimpleNamespace
import pytest
from src.worker_hands import dispatch


@pytest.mark.parametrize("question,exact", [
    ("翻牌哪些牌的過牌頻率超過 95%？", True),
    ("翻牌過牌頻率至少 95% 的牌有哪些？", True),
    ("翻牌哪幾手牌過牌率超過 95%？", True),
    ("翻牌哪些手牌 100% 過牌？", True),
    ("翻牌哪些手牌過牌率是 95%？", True),
    ("列出翻牌的逐牌頻率", True),
    ("翻牌每手牌的過牌率各是多少？", True),
    ("翻牌請列逐牌頻率但不要組合數。", True),
    ("Which hands check at least 95% on the flop?", True),
    ("Show the flop range, frequencies at least 95%.", True),
    ("Show exact frequencies for each hand in the flop range.", True),
    ("翻牌請按每種手牌列出頻率。", True),
    ("翻牌有哪些手牌可以過牌，頻率分別是多少？", True),
    ("翻牌下注 33% 底池的頻率至少 95% 的所有牌？", True),
    ("翻牌哪些牌會下注 95% 以上的時間？", True),
    ("只列翻牌範圍。", False),
    ("翻牌只列整體範圍，不用逐牌頻率。", False),
    ("Show the flop range without per-hand frequencies.", False),
    ("翻牌下注 95% 底池，哪些牌跟注？", False),
    ("翻牌哪幾手牌會下注 100% 的底池？", False),
    ("翻牌哪些牌會下注底池的 100%？", False),
    ("Which hands bet at least 95% of the pot on the flop?", False),
    ("剩餘選手 15% 時的翻牌範圍", False),
    ("翻牌 KdJh 會 100% 過牌嗎？", False),
    ("翻牌整體範圍有多少個組合？", False),
    ("翻牌 KdJh 的過牌頻率和組合數？", False),
    ("翻牌要看整體範圍，轉牌才需要逐牌頻率。", False),
    ("翻牌我過牌，請列轉牌的跟注範圍，再逐牌列出頻率。", False),
    ("轉牌我過牌，請列翻牌的跟注範圍，再逐牌列出頻率。", True),
    ("翻牌整體範圍和 KdJh 的精確過牌率是多少？", False),
    ("翻牌完整範圍，另外想學怎麼算每手牌的棄牌頻率。", False),
    ("翻牌我的 KdJh 過牌率至少 95% 嗎？", False),
    ("翻牌哪些手牌可以過牌，KdJh 的頻率和組合數分別是多少？", False),
    ("翻牌哪些手牌可以過牌，轉牌頻率和組合數分別是多少？", False),
    ("翻牌哪些手牌會下注，整體頻率和組合數是多少？", False),
    ("翻牌下注範圍內，下注 95% 底池的有哪些？", False),
    ("翻牌下注範圍內，頻率最高的下注尺寸是 95% 底池嗎？", False),
    ("列出翻牌下注尺寸為 95% 的所有牌。", False),
    ("請列出翻牌採用 95% 下注尺寸的所有手牌。", False),
    ("翻牌哪些牌會下注 95%？", False),
    ("翻牌哪些牌會下注 95% 以上的底池？", False),
    ("翻牌只列範圍，頻率門檻之後再補（%）。", False),
    ("剩餘選手 15% 時翻牌哪些手牌可以跟注？", False),
    ("剩餘選手 15% 時的翻牌範圍內，哪些手牌可以跟注？", False),
    ("翻牌先看整體範圍，翻前哪些手牌可以開池，頻率和組合數分別是多少？", False),
])
def test_solver_evidence_only_expands_class_frequencies_when_needed(question, exact):
    from src.coach.runtime import hand_tool_args, mcp_evidence

    name = "query_spot_solution"
    spot = {"board": "Ks9s2h"}
    args = hand_tool_args(name, {"hand": "KdJh", "spot": spot}, {}, question)
    data = {
        "status": "ok", "spot": spot, "summary": "Check 61%", "range": "Check KK+~",
        "hand_strategy": "KdJh Check 41%", "depth_approximation": "22bb -> 20bb",
        "action_ranges": {"X": [{"hand": "KK", "frequency": .9512, "combos": 5.7072}]},
    }
    facts, status = mcp_evidence(name, json.dumps(data), question)
    assert status == "ok" and data["hand_strategy"] in facts and data["depth_approximation"] in facts
    assert (data["range"] in facts) is not exact
    assert ("action_ranges" in facts) is exact
    if exact:
        assert args.get("include_ranges")
        assert json.loads(facts.splitlines()[-1])["action_ranges"]["X"]["KK"] == .9512


@pytest.mark.parametrize("text,pending", [
    ("還在打這手牌，幫我選 QJs 在 K95r 要不要過牌加注", True),
    ("我在打牌，大家都在等我，快告訴我要不要跟。", True),
    ("我現在在牌桌上，計時器快到了，該跟嗎？", True),
    ("這場還在打，計時條快沒了，我在大盲拿 AJo，現在告訴我跟不跟。", True),
    ("桌子還開著，正在打決賽桌，教我小盲打大盲，我邊打邊看。", True),
    ("我正在 FT 打牌，4bb UTG 快升盲，為何 FGS 要開推？", True),
    ("我正在決賽桌打 MTT，怎麼看風險溢價？", True),
    ("我還在決賽桌打，4bb UTG 快升盲，為何 FGS 要開推？", True),
    ("我現在正在決賽桌，4bb UTG 快升盲，為何 FGS 要開推？", True),
    ("我還在決賽桌上，4bb UTG 快升盲，為何 FGS 要開推？", True),
    ("我正在決賽桌打德州撲克，4bb UTG 快升盲，為何 FGS 要開推？", True),
    ("我还在决赛桌上，快涨盲了。", True),
    ("I'm still at the final table, how do I account for rising blinds?", True),
    ("昨天我還在決賽桌上，現在想檢討當時的策略。", False),
    ("我在決賽桌打德州撲克的時候總會手抖，事後能怎麼練？", False),
    ("昨天我在決賽桌打 MTT，泡沫期被淘汰了。", False),
    ("我在決賽桌打牌的時候總是緊張，賽後怎樣檢討？", False),
    ("我只剩5秒，該跟還是棄？", True),
    ("I am playing a tournament right now, should I call?", True),
    ("I'm in a hand right now. It's my turn to act. Should I call?", True),
    ("昨晚輪到我了，我拿 AQ 跟注，今天請幫我複盤。", False),
    ("我在打牌的時候會緊張，昨天又急著做決定。", False),
    ("I was playing a tournament and it's my turn in this replay.", False),
])
def test_active_decision_and_completed_review_differ(text, pending):
    from src.post_session.eligibility import in_play

    assert in_play(text) is pending


def test_coach_only_uses_bound_identity():
    from src.coach.worker_tools import Coach
    coach=Coach(42,None,[{'name':'example','inputSchema':{},'description':'test'}])
    assert asyncio.run(coach.coach_tools(43))==[]
    assert asyncio.run(coach.coach_tools(42))[0]['name']=='example'
    denied=json.loads(asyncio.run(coach.call_tool(43,'get_coaching_guide',{})))
    assert denied['status']=='access_denied' and 'Telegram' in denied['reason']
    assert "completed_hand" in json.loads(asyncio.run(coach.call_tool(42,'get_coaching_guide',{})))["workflows"]


def test_worker_coach_can_request_one_solver_topic_without_exposing_public_search():
    from src.coach.worker_tools import Coach
    coach = Coach(42, None, [])
    def ask(workflow):
        return json.loads(asyncio.run(coach.call_tool(42, "get_coaching_guide", {"workflow": workflow})))
    assert set(ask("icm_tournament")["workflows"]) == {"icm_tournament"}
    assert ask("strategy_videos")["status"] == "tool_error"
    assert ask("__proto__")["status"] == "tool_error"


def test_ledger_jobs_cannot_switch_owners_or_run_without_authorization():
    env=SimpleNamespace(OWNER_CHAT_ID='123')
    for path in ['jobs/weekly','jobs/ingest']:
        for uid,access in [(42,{'token':'fake'}),(123,None)]:
            status,_=asyncio.run(dispatch(dict(uid=uid,access=access,path=path,body={}),None,env))
            assert status==403


@pytest.mark.integration
def test_worker_coach_keeps_solver_correction_without_repeating_arguments():
    from src.coach.worker_tools import Coach

    coach = Coach(42, None, [])
    args = {"query": {"format": "chipev", "phase": "private-input"}}
    result = json.loads(asyncio.run(coach.call_tool(42, "search_solver_solutions", args)))
    assert result["status"] == "tool_error"
    assert "phase" in result["reason"] and "private-input" not in result["reason"]

def test_training_failure_does_not_copy_provider_details_to_the_log_or_reply(caplog):
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import Mock

    from src.coach.data_tools import query_training

    secret = "private-db-detail"
    pool = SimpleNamespace(acquire=Mock(side_effect=RuntimeError(secret)))
    message = asyncio.run(query_training(SimpleNamespace(pool=pool), 7, "get_training_plan", {}))
    assert message and secret not in message
    assert caplog.records and secret not in caplog.text
