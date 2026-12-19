import json
from pathlib import Path

import pytest


def test_combo_order_blockers_reach_cutoff_and_sort():
    from src.study.equity import player_rows

    # GTOW starts 2d2c,2h2c,2h2d,2s2c and ends AsAh.
    reach = [0.0] * 1326
    eq = [0.0] * 1326
    reach[:4] = [1, 0.004, 0.005, 0.571]
    eq[:4] = [1, 0.7, 0.291, 0.103]
    reach[-1], eq[-1] = 0.8, 0.999
    player = {"range": reach, "hand_eqs": eq}
    assert player_rows(player, "2dJh9c") == [["2s2c", 10, 57], ["AsAh", 100, 80]]
    assert player_rows(player, "2cJh9c")[0] == ["2h2d", 29, 1]
    with pytest.raises(ValueError):
        player_rows(dict(player, hand_eqs=eq[:-1]), "2cJh9c")


def test_equity_is_available_on_every_opening_board_and_all_texture_families():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    result = json.loads((folder / "equity.json").read_text())
    nodes = {
        k: n
        for name in ["nodes", "fourbet"]
        for k, n in json.loads((folder / f"{name}.json").read_text()).items()
    }
    for k, n in nodes.items():
        if n["board"] and not n["line"][len(n["board"]) // 2 - 2]:
            entry = result[k]
            assert entry["line"] == n["line"] and entry["board"] == n["board"]
            assert len(entry["players"]) == 2
            for seat, p in entry["players"].items():
                assert abs(n["equity"][seat] * 100 - p["equity"]) < 0.051
                blocked = set(zip(n["board"][::2], n["board"][1::2]))
                rows = p["rows"]
                assert rows and len({r[0] for r in rows}) == len(rows)
                assert [r[1] for r in rows] == sorted(r[1] for r in rows)
                for hand, eq, weight in rows:
                    assert not blocked.intersection(zip(hand[::2], hand[1::2]))
                    assert 0 <= eq <= 100 and 0 < weight <= 100
    assert (
        len(
            {
                v["family"]
                for k, v in result.items()
                if k.startswith("c30-BTN-") and len(v["board"]) == 6
            }
        )
        == 13
    )


def test_physical_suits_match_the_board_on_live_snapshots():
    # Wrong card indexing can look plausible even when range totals are unchanged.
    result = json.loads(
        (Path(__file__).parents[1] / "cloudflare/study/equity.json").read_text()
    )

    def gap(board):
        points = {
            hand: eq
            for hand, eq, _ in result["c30-BTN-" + board]["players"]["BTN"]["rows"]
        }
        return points["AsQs"] - points["AsQd"]

    assert gap("Ks7s2s") > 20
    assert gap("Ks7d2h") < 5


def test_suit_examples_align_check_and_response_with_exact_combo():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    samples = json.loads((folder / "suits.json").read_text())
    data = json.loads((folder / "nodes.json").read_text())
    for key, hands in samples.items():
        node = data[key]
        for point in hands.values():
            assert set(point["actions"]) == {a["code"] for a in node["actions"]}
            assert abs(sum(pair[0] for pair in point["actions"].values()) - 100) < 0.4
            assert point["reach"] > 0
    mono = samples["c30-BTN-Ks7s2s-X"]
    assert mono["QsQc"]["actions"]["X"][0] < 10
    assert mono["QdQc"]["actions"]["X"][0] > 65
    assert mono["AsQs"]["actions"]["X"][1] > 12
    bb = samples["c30-BTN-Ks7s2s-XB"]
    assert bb["QsJs"]["actions"]["C"][0] > 90
    assert bb["QsJd"]["actions"]["C"][0] > 99
    assert len([h for h in samples["c30-BTN-7d6c5c-X"] if h[::2] == "QQ"]) == 6


@pytest.mark.parametrize("mode", ["ICM", "PKO"])
def test_equity_never_calls_solver_for_tournament_postflop(mode):
    from src.study.equity import _solution

    node = {
        "mode": mode,
        "gametype": "MTTGeneral_ICM8m",
        "board": "Ah2s8d",
        "line": ["", "", ""],
        "depth": 30,
        "stacks": [30] * 8,
    }
    with pytest.raises(ValueError, match="ChipEV"):
        _solution(node, lambda **kw: pytest.fail("Unsubscribed postflop request"))
