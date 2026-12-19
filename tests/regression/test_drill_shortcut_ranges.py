"""Shortcut ranges inspect every pinned seat/depth and raise size."""
from urllib.parse import urlencode, parse_qs, urlsplit
from tests.regression.test_drill_hand_selector import _solution
import pytest
from unittest.mock import Mock
from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups
from src.training.range_batch import RangeBatch, RangePause


def url(action='RFI', hero='CO,BTN', opponent='', depths='30.125,40.125'):
    return 'https://app.gtowizard.com/practice/trainer?' + urlencode({
        'gametype':'MTTGeneral','depth_list':depths,'depth':'30.125',
        'fh_start_spot':'preflop','fh_actions':action,'fh_hero':hero,'fh_opponent':opponent})


@pytest.mark.parametrize("link,expected,depths", [
    (url(), {"F-F-F-F", "F-F-F-F-F"}, [30.125, 40.125]),
    (url("vsSRP", "BB", "CO,BTN"),
     {"F-F-F-F-R2-F-F", "F-F-F-F-RAI-F-F", "F-F-F-F-F-R2-F", "F-F-F-F-F-RAI-F"}, [30.125, 40.125]),
    (url("vs3bet", "BTN", "BB", "30.125"),
     {f"F-F-F-F-F-{a}-F-{b}" for a in ("R2", "R2.5") for b in ("R8", "RAI")}, [30.125]),
    (url("vs4bet", "BTN", "CO", "30.125"),
     {"F-F-F-F-R2-R8-F-F-R20", "F-F-F-F-R2-R8-F-F-RAI"}, [30.125]),
    (url("vsSRP", "CO,BTN", "CO,BTN", "30.125") + "&fh_rel_positions=IP",
     {"F-F-F-F-R2", "F-F-F-F-RAI"}, [30.125]),
    (url("vs3bet", "SB", "CO,BTN", "30.125"),
     {"-".join(["F"] * opener + ["R2"] + ["F"] * (raiser-opener-1) + [three] + ["F"] * (5-raiser))
      for raiser in (4, 5) for opener in range(raiser) for three in ("R8", "RAI")}, [30.125]),
], ids=["unopened", "vs-open", "vs-3bet", "vs-4bet", "only-IP", "cold-3bet"])
def test_shortcut_visits_every_legal_node_once(link, expected, depths):
    hero = parse_qs(urlsplit(link).query)["fh_hero"][0]
    calls, prefixes = [], []

    def actions(depth, preflop_actions, **kwargs):
        prefixes.append((depth, preflop_actions))
        sizes = [["R2", "R2.5"] if hero == "BTN" and "vs3bet" in link else ["R2"], ["R8"], ["R20"]]
        codes = sizes[preflop_actions.count("R")] + ["RAI"]
        return {"next_actions": {"available_actions": [
            {"action": {"code": c, "allin": c == "RAI"}} for c in codes]}}

    def solve(depth, preflop_actions, **kwargs):
        calls.append((depth, preflop_actions))
        seat = hero
        if hero == "CO,BTN":
            seat = "CO" if preflop_actions == "F-F-F-F" else "BTN"
        return _solution({"AA": 1}, hero_position=seat)

    result = apply_shortcut_hand_groups(link, solution_loader=solve, next_actions_loader=actions)
    assert sorted(calls) == sorted((depth, line) for depth in depths for line in expected)
    assert len(prefixes) == len(set(prefixes))
    assert parse_qs(urlsplit(result).query)["fh_hero"] == [hero]


def test_postflop_avoids_preflop_lookup():
    postflop = url().replace("fh_start_spot=preflop", "fh_start_spot=flop")
    solve = Mock()
    assert apply_shortcut_hand_groups(postflop, solution_loader=solve) == postflop
    solve.assert_not_called()


@pytest.mark.parametrize("budget,error", [(1, "budget"), (2, "solution")])
def test_incomplete_range_is_never_published(budget, error):
    solve = Mock(side_effect=[_solution({"AA": 1}, hero_position="CO"), None])
    with pytest.raises(ValueError, match=error):
        apply_shortcut_hand_groups(url(hero="CO"), solution_loader=solve, max_requests=budget)


def test_personal_range_resume_matches_uninterrupted_without_repeated_queries():
    import json

    link = url("vsSRP", "BB", "CO,BTN", "10.125,12.125,14.125,17.125,20.125,25.125")
    queries = []

    def actions(depth, preflop_actions, **kwargs):
        queries.append(("raise",depth,preflop_actions))
        return {"next_actions":{"available_actions":[
            {"action":{"code":c}} for c in ("R2","R2.5","R3","RAI")] }}

    def solve(depth, preflop_actions, **kwargs):
        queries.append(("solve",depth,preflop_actions))
        hand = "AA" if depth < 20 else "72o"
        return _solution({hand:1},hero_position="BB")

    loaders = dict(solution_loader=solve,next_actions_loader=actions,required_hands=["84o"])
    baseline = apply_shortcut_hand_groups(link, **loaders)
    assert len(queries) == 60
    expected = queries.copy()
    queries.clear()
    cursor = None
    for _ in range(4):
        before = len(queries)
        try:
            result = apply_shortcut_hand_groups(link, batch=RangeBatch(cursor), **loaders)
        except RangePause as pause:
            cursor = json.loads(json.dumps(pause.cursor))
            assert "strategy" not in str(cursor)
            assert 0 < len(queries) - before <= 30
        else:
            break
    else:
        pytest.fail("did not finish")
    assert cursor and queries == expected and result == baseline
    with pytest.raises(ValueError):
        apply_shortcut_hand_groups(url(), batch=RangeBatch(cursor), **loaders)
