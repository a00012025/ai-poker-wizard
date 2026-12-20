import asyncio
import json
from types import SimpleNamespace
import pytest
from src.worker_hands import dispatch


def test_coach_only_uses_bound_identity():
    from src.coach.worker_tools import Coach
    coach=Coach(42,None,[{'name':'example','inputSchema':{},'description':'test'}],{'guide':True})
    assert asyncio.run(coach.coach_tools(43))==[]
    assert asyncio.run(coach.coach_tools(42))[0]['name']=='example'
    denied=json.loads(asyncio.run(coach.call_tool(43,'get_coaching_guide',{})))
    assert denied['status']=='access_denied' and 'Telegram' in denied['reason']
    assert json.loads(asyncio.run(coach.call_tool(42,'get_coaching_guide',{})))=={'guide':True}


def test_ledger_jobs_cannot_switch_owners_or_run_without_authorization():
    env=SimpleNamespace(OWNER_CHAT_ID='123')
    for path in ['jobs/weekly','jobs/ingest']:
        for uid,access in [(42,{'token':'fake'}),(123,None)]:
            status,_=asyncio.run(dispatch(dict(uid=uid,access=access,path=path,body={}),None,env))
            assert status==403


@pytest.mark.integration
def test_worker_coach_keeps_solver_correction_without_repeating_arguments():
    from src.coach.worker_tools import Coach

    coach = Coach(42, None, [], {})
    args = {"query": {"format": "chipev", "phase": "private-input"}}
    result = json.loads(asyncio.run(coach.call_tool(42, "search_solver_solutions", args)))
    assert result["status"] == "tool_error"
    assert "phase" in result["reason"] and "private-input" not in result["reason"]
