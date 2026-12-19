"""Private solver service accepts only typed tools for a verified owner."""
import pytest

from src.post_session import worker_nodes
from src.post_session.live_gtow import LiveGTOW


def test_short_table_to_sizing_branch_preserves_owner_and_physical_seats(monkeypatch):
    def fetch(uid, endpoint, params):
        assert uid == 17 and endpoint == "next-actions"
        assert params["preflop_actions"] == "F-F-F-F-F"
        return {"next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": 2.0}},
            {"action": {"code": "RAI", "allin": True, "betsize": 20.0}}]}}

    monkeypatch.setattr(worker_nodes, "LiveGTOW", lambda: LiveGTOW(fetch))
    result = worker_nodes.call("normalize_preflop_node", 17, {
        "effective_bb": 20, "players_at_table": 6, "acting_position": "BTN", "first_in": True})
    edge = worker_nodes.call("advance_solver_node", 17, {
        "spot": result["spot"], "street": "preflop", "bet_size_bb": 2.1})
    assert edge["sizing_approximation"] and edge["spot"]["preflop_actions"] == "F-F-F-F-F-R2"


@pytest.mark.parametrize("name,args", [
    ("compare_solver_spots", {"spots": [{}]}),
    ("query_range_breakdown", {"spot": {}, "filters": {"min_equity": 2}}),
    ("compare_action_ev", {"spot": {}, "action": "F", "limit": 21}),
    ("query_spot_solution", {"spot": {}, "hand": "ABCDE"}),
    ("query_next_actions", {"spot": {"board": "2s2s2s"}}),
    ("advance_solver_node", {"spot": {}, "street": "fifth"}),
    ("normalize_preflop_node", {"players_at_table": 9, "acting_position": "BB", "effective_bb": 20}),
    ("query_next_actions", {"spot": {}, "owner": "23"}),
    ("__init__", {}),
])
def test_invalid_inputs_do_not_reach_solver(name, args, monkeypatch):
    def fail(*args):
        pytest.fail("invalid request sent to solver")
    monkeypatch.setattr(worker_nodes, "LiveGTOW", lambda: LiveGTOW(fail))
    with pytest.raises(ValueError):
        worker_nodes.call(name, 17, args)


def test_one_failed_spot_does_not_drop_other_rows(monkeypatch):
    def fetch(uid, endpoint, params):
        if params["depth"] == 20.125:
            raise TimeoutError
        return None

    monkeypatch.setattr(worker_nodes, "LiveGTOW", lambda: LiveGTOW(fetch))
    result = worker_nodes.call("compare_solver_spots", 17, {
        "spots": [{"effective_bb": 20}, {"effective_bb": 30}]})
    assert [row["status"] for row in result["rows"]] == ["provider_error", "no_solution"]
