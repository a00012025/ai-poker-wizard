from types import SimpleNamespace

import pytest


@pytest.mark.parametrize(
    "opener,caller,first",
    [("UTG", "CO", "UTG"), ("BTN", "SB", "SB"), ("CO", "BB", "BB"), ("SB", "BB", "SB")],
)
def test_first_flop_actor(opener, caller, first):
    from src.study.matchups import order

    assert order(opener, caller)[0] == first


def test_do_not_switch_20bb_tree_or_publish_partial_reports():
    from src.study.matchups import matchup

    calls = []

    def fetch(owner, kind, params):
        calls.append(params)
        return {"status": "done", "solutions": []}

    result = matchup(
        SimpleNamespace(fetch=fetch),
        1,
        {
            "depth": 20,
            "opener": "BTN",
            "defender": "BB",
            "pot": "SRP",
            "gametype": "MTTGeneral",
            "line": "F-F-F-F-F-R2-F-C",
            "potBb": 5.5,
        },
        {},
    )
    assert calls[0]["gametype"] == "MTTGeneral"
    assert result["oop"]["status"] == "incomplete"
    assert "groups" not in result["oop"]


def test_short_stack_jam_is_a_small_bet():
    from src.study.flops import summarize

    rows = [
        {
            "board": "Ah7s2c",
            "frequencies": {"X": 0.4, "RAI": 0.6},
            "players": [{"position": "SB", "eq": 0.5, "ev": 1}],
        }
    ]
    assert summarize(rows, "SB", 28, remaining=7)["small"] == 60
    assert summarize(rows, "SB", 28, remaining=12)["small"] == 0


def test_30bb_reuses_only_identical_existing_flop_pair():
    from src.study.matchups import saved

    reports = {
        "30-CO-bb": {
            "url": "https://app.gtowizard.com/solutions?preflop_actions=F-F-F-F-R2.1-F-F-C",
            "tree": "MTTGeneral",
            "groups": {},
        }
    }
    line = {
        "depth": 30,
        "opener": "CO",
        "gametype": "MTTGeneral",
        "line": "F-F-F-F-R2.1-F-F-C",
    }
    assert saved(reports, line, False)["url"] == reports["30-CO-bb"]["url"]
    assert saved(reports, {**line, "line": "F-F-F-F-R2.1-F-C-F"}, False) is None
    assert saved(reports, {**line, "gametype": "MTTMRonlyGeneral"}, False) is None


def test_rounded_provider_frequencies_cannot_imply_negative_large_bets():
    from src.study.flops import summarize

    rows = [
        {
            "board": "3h3d3c",
            "frequencies": {"X": 0.999951, "R1": 0.000051},
            "players": [{"position": "SB", "eq": 0.5, "ev": 1}],
        }
    ]
    group = summarize(rows, "SB", 6)
    assert group["bet"] >= group["small"]


@pytest.mark.parametrize(
    "depth,opener,expected",
    [
        (10, "BTN", "MTTMRonlyGeneral"),
        (20, "CO", "MTTMRonlyGeneral"),
        (25, "UTG", "MTTMRonlyGeneral"),
        (20, "SB", "MTTGeneral"),
        (30, "HJ", "MTTGeneral"),
    ],
)
def test_reject_stale_limp_tree(depth, opener, expected):
    from src.study.matchups import current_tree

    assert current_tree({"depth": depth, "opener": opener, "gametype": expected})
    other = "MTTMRonlyGeneral" if expected == "MTTGeneral" else "MTTGeneral"
    assert not current_tree({"depth": depth, "opener": opener, "gametype": other})


def test_depth_examples_skip_non_target_pots_and_blind_jams():
    from src.study.matchups import selected_paths

    def node(line, *codes):
        return {
            "line": [line, "", ""],
            "actions": [{"code": k, "freq": 0.5, "jam": k == "RAI"} for k in codes],
            "gametype": "MTTMRonlyGeneral",
        }

    base = {
        "c10-BTN": node("F-F-F-F-F", "R2"),
        "c10-SB": node("F-F-F-F-F-F", "RAI"),
        "c10-HJ": node("F-F-F", "R2"),
        "c10-CO": node("F-F-F-F", "RAI"),
        "d10-BTN-BB-2": node("F-F-F-F-F-R2-F", "C"),
        "d10-HJ-BTN-2": node("F-F-F-R2-F", "C", "RAI"),
    }
    result = list(selected_paths([10], base, lambda **kwargs: pytest.fail(str(kwargs))))
    assert [(r["line"], r["pot"]) for r in result] == [("F-F-F-F-F-R2-F-C", "SRP")]


def test_pending_ignores_other_depth_and_stale_tree_without_refetching_checked_rows():
    from src.study.matchups import pending

    a = {
        "depth": 20,
        "gametype": "MTTMRonlyGeneral",
        "line": "F-F-F-F-F-R2-F-C",
        "opener": "BTN",
    }
    b = {**a, "depth": 25}
    assert list(pending([a, b], [dict(a, oop={"status": "incomplete"})])) == [b]
    assert list(pending([a], [dict(a, gametype="MTTGeneral")])) == [a]
    with pytest.raises(ValueError):
        list(pending([dict(a, gametype="MTTGeneral")], []))


def test_missing_depth_roots_never_trigger_other_tree_queries():
    from src.study.matchups import selected_paths

    assert list(selected_paths([25], {}, lambda **q: pytest.fail(str(q)))) == []
