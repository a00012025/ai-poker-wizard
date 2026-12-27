"""Error guidance must survive tool-specific JSON and chart serialization."""
import json

import pytest

from src.post_session.live_gtow import LiveGTOW, ReportSpot, SpotQuery
from src.post_session.solution_search import SolutionSearch
from src.post_session.worker_nodes import NodeTools


def test_discovery_preserves_property_names_even_if_they_match_schema_annotations():
    from src.post_session_mcp import _discovery_schema

    fields = {"title": {"type": "string"}, "description": {"type": "integer", "minimum": 2}}
    schema = {"$defs": {"SpotQuery": {"properties": fields, "required": list(fields)}}}
    assert _discovery_schema(schema)["$defs"]["SpotQuery"]["properties"] == fields


@pytest.mark.parametrize("tool,args,status,fragment", [
    ("query_next_actions", {"spot": SpotQuery(mode_id=4)}, "mode_mismatch", "mode_id"),
    ("query_range_chart", {"spot": SpotQuery()}, "no_solution", "advance_solver_node"),
    ("query_spot_solution", {"spot": SpotQuery(), "hand": "AsAs"}, "invalid_hand", "distinct"),
    ("advance_solver_node", {"spot": SpotQuery(), "street": "preflop", "action_code": "R2"},
     "action_unavailable", "available_action_codes"),
    ("compare_action_ev", {"spot": SpotQuery(), "action": "R2"}, "incomplete_data", "EV"),
    ("query_range_breakdown", {"spot": SpotQuery()}, "postflop_required", "board"),
    ("query_aggregate_report", {"spot": ReportSpot(preflop_actions="R2-C"), "hand": "AsKc"},
     "invalid_hand", "turn"),
    ("search_solver_solutions", {"query": SolutionSearch()}, "no_solution", "filters"),
    ("query_icm_pressure", {"spot": SpotQuery()}, "invalid_solution", "search_solver_solutions"),
])
def test_solver_guidance_depends_on_tool(tool, args, status, fragment):
    def fetch(uid, endpoint, params):
        if endpoint == "next-actions":
            return {"next_actions": {"available_actions": [{"code": "F"}]}}
        if endpoint == "spot-solution" and tool != "query_range_chart":
            return {"game": {}}

    nodes = NodeTools(LiveGTOW(fetch), lambda: "42")
    result = getattr(nodes, tool)(**args)
    if tool == "query_range_chart":
        text, = result["content"]
        result = json.loads(text["text"])
    assert result["status"] == status
    assert fragment in result["hint"]


def test_comparison_preserves_distinct_row_failures():
    nodes = NodeTools(LiveGTOW(lambda *_: None), lambda: "42")
    result = nodes.compare_solver_spots([SpotQuery(preflop_actions="bad"), SpotQuery()])
    assert result["status"] == "unavailable"
    invalid, missing = result["rows"]
    assert "RAI" in invalid["hint"]
    assert "advance_solver_node" in missing["hint"]


@pytest.mark.parametrize("args,field", [
    ({"acting_position": "private", "first_in": True}, "acting_position"),
    ({"acting_position": "SB", "preflop_actions": "private input"}, "preflop_actions"),
])
def test_normalization_identifies_field_without_echoing_input(args, field):
    result = NodeTools(LiveGTOW(), lambda: "42").normalize_preflop_node(20, 6, **args)
    assert result["status"] == "invalid_input" and field in result["reason"]
    assert "private" not in str(result)
