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


def test_tiny_check_preserves_nonactor_weights_without_manufacturing_calls():
    from src.study.equity import _ranges

    # The CO check branch on Ks7d2h after an 80bb 4bet reaches only ~0.024%.
    # Zeroing all of its combinations or promoting each one to 1% distorts it.
    def player(pos, weights):
        return dict(
            player={"position": pos}, total_eq=0.5,
            range=weights + [0.0] * (1326 - len(weights)),
            hand_eqs=[0.6, 0.0, 0.0, 0.3] + [0.0] * 1322,
        )

    sample = {
        "game": {"board": "Ks7d2h", "active_position": "BTN"},
        "players_info": [player("BTN", [0.9]), player("CO", [0.001, 0.0, 0.0, 0.0002])],
    }
    assert _ranges(sample)["CO"]["rows"] == [["2s2c", 30, 0.02], ["2d2c", 60, 0.1]]
    sample["game"]["active_position"] = "CO"
    with pytest.raises(ValueError, match="Empty solver range"):
        _ranges(sample)
    sample["game"]["active_position"] = "BTN"
    sample["players_info"][1] = player("CO", [])
    with pytest.raises(ValueError, match="Empty solver range"):
        _ranges(sample)


def test_equity_covers_course_lines_and_13_flop_families_with_both_ranges():
    from urllib.parse import parse_qs, urlparse
    from scripts.study_equity import SOURCES

    folder = Path(__file__).parents[1] / "cloudflare/study"
    entries = json.loads((folder / "equity.json").read_text())
    for filename in SOURCES:
        for key, node in json.loads((folder / f"{filename}.json").read_text()).items():
            if not node["board"]:
                continue
            # Four-bet decisions after the start of each street lack cached full ranges.
            if key not in entries and filename == "fourbet":
                assert node["line"][1 if node["street"] == "flop" else 2]
                continue
            entry = entries[key]
            params = parse_qs(urlparse(entry["url"]).query)
            assert entry["line"] == node["line"]
            assert entry["board"] == node["board"]
            assert params["board"] == [node["board"]]
            assert [
                params.get(street + "_actions", [""])[0]
                for street in ("preflop", "flop", "turn")
            ] == node["line"]
            assert entry["players"].keys() == node["equity"].keys()
            for seat, p in entry["players"].items():
                assert abs(node["equity"][seat] * 100 - p["equity"]) < 0.051

    for entry in entries.values():
        assert len(entry["players"]) == 2
        board = entry["board"]
        blocked = set(zip(board[::2], board[1::2]))
        for p in entry["players"].values():
            rows = p["rows"]
            assert rows and len({r[0] for r in rows}) == len(rows)
            assert [r[1] for r in rows] == sorted(r[1] for r in rows)
            for hand, eq, weight in rows:
                assert not blocked.intersection(zip(hand[::2], hand[1::2]))
                assert 0 <= eq <= 100 and 0 < weight <= 100
    opening_families = {
        v["family"]
        for k, v in entries.items()
        if k.startswith("c30-BTN-") and len(v["board"]) == 6 and not v["line"][1]
    }
    assert len(opening_families) == 13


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


def test_range_weights_change_after_betting_and_differ_across_preflop_lines():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    entries = json.loads((folder / "equity.json").read_text())
    # Same specific QQ, before BTN bets and after it bets 1.9. Different reach.
    for key, weight in [("c30-BTN-7d6c5c-X", 100), ("c30-BTN-7d6c5c-XB", 33)]:
        rows = entries[key]["players"]["BTN"]["rows"]
        assert next(row for row in rows if row[0] == "QsQc") == ["QsQc", 71, weight]
    assert entries["xr-call"]["players"]["BTN"]["equity"] == 42.6
    assert entries["xx-2h-X"]["players"]["BTN"]["equity"] == 55.6
    assert entries["hj3-7d6c5c"]["players"]["BTN"]["equity"] == 52.1
    assert entries["iso-Ad6s2h"]["players"]["BB"]["equity"] == 56.1


def turn_response():
    # A small independent replay for the published BB check after a checked flop.
    path = Path(__file__).parents[1] / "cloudflare/study/foundations.json"
    node = json.loads(path.read_text())["xx-2h-X"]
    return node, {
        "warning": None,
        "game": {
            "is_hand_spot_substitute": False,
            "board": "7d6c5c2h",
            "pot": "5.700",
            "current_street": {"type": "TURN"},
            "active_position": "BTN",
            "players": [
                {
                    "position": seat,
                    "stack": "30.125",
                    "is_folded": seat not in ("BB", "BTN"),
                }
                for seat in node["positions"]
            ],
        },
        "players_info": [
            {"player": {"position": "BB"}, "total_eq": 0.444247377},
            {"player": {"position": "BTN"}, "total_eq": 0.555752595},
        ],
    }


@pytest.mark.parametrize(
    "problem",
    [
        "warning",
        "substitute",
        "unverified",
        "tournament",
        "third_player",
        "wrong_actor",
        "wrong_pot",
        "wrong_depth",
        "wrong_equity",
        "bounty",
    ],
)
def test_bad_sources_are_rejected_before_export(problem):
    from src.study.equity import _solution

    node, raw = turn_response()
    game, players = raw["game"], raw["players_info"]
    if problem == "warning":
        raw["warning"] = "ZERO_RANGE"
    elif problem == "substitute":
        game["is_hand_spot_substitute"] = True
    elif problem == "unverified":
        del game["is_hand_spot_substitute"]
    elif problem == "tournament":
        players[0]["tournament_evs_converter"] = {"tournament_equity": 0.35}
    elif problem == "bounty":
        game["players"][0]["bounty_in_bb"] = 3
    elif problem == "third_player":
        players.append({"player": {"position": "SB"}, "total_eq": None})
    elif problem == "wrong_actor":
        game["active_position"] = "BB"
    elif problem == "wrong_pot":
        game["pot"] = "9.500"
    elif problem == "wrong_depth":
        game["players"][0]["stack"] = "25.125"
    elif problem == "wrong_equity":
        players[0]["total_eq"] = 0.45
    with pytest.raises(ValueError):
        _solution(node, lambda **kw: raw)


def test_cache_only_source_does_not_mix_turn_decisions_or_fall_back_on_a_miss(tmp_path):
    from scripts.study_equity import cached_solution
    from src.gtow.cache import _cache_key
    from src.study.equity import _solution

    node, raw = turn_response()
    request = {
        "gametype": "MTTGeneral",
        "depth": 30.125,
        "preflop_actions": "F-F-F-F-F-R2.1-F-C",
        "board": "7d6c5c2h",
        "flop_actions": "X-X",
        "turn_actions": "X",
    }
    path = tmp_path / (_cache_key("spot_solution", request) + ".json")
    path.write_text(json.dumps({"is_null": False, "response": raw}))

    def fetch(**kw):
        return cached_solution(tmp_path, **kw)

    result, _ = _solution(node, fetch)
    assert result["game"]["active_position"] == "BTN"
    with pytest.raises(FileNotFoundError):
        fetch(**dict(request, turn_actions=""))
    path.write_text(json.dumps({"is_null": True, "response": None}))
    with pytest.raises(ValueError):
        _solution(node, fetch)


@pytest.mark.parametrize("wrong_tree", ["MTTGeneral", "MTTGeneral_ICM8m1000PTPCT25"])
def test_short_stack_button_requires_the_no_limp_tree_before_replay(wrong_tree):
    from src.study.equity import _solution

    node, _ = turn_response()
    with pytest.raises(ValueError):
        _solution(
            dict(node, depth=20, gametype=wrong_tree),
            lambda **kw: pytest.fail("Wrong tree"),
        )


@pytest.mark.parametrize(
    "field,value", [("range", -0.001), ("range", None), ("hand_eqs", float("nan"))]
)
def test_invalid_reach_is_not_silently_dropped_below_the_display_cutoff(field, value):
    from src.study.equity import player_rows

    player = {"range": [1] * 1326, "hand_eqs": [0.5] * 1326}
    player[field][0] = value
    with pytest.raises(ValueError):
        player_rows(player, "7d6c5c")


def test_offline_rebuild_rejects_an_unverifiable_or_incomplete_replay(tmp_path):
    from scripts.study_equity import publish

    target = tmp_path / "equity.json"
    target.write_text('{"old": 1}')
    with pytest.raises(ValueError):
        publish(tmp_path, {"equity": {"new": 2}}, check=False)
    with pytest.raises(ValueError):
        publish(tmp_path, {"equity": {"old": 9}}, check=True)
    assert json.loads(target.read_text()) == {"old": 1}


@pytest.mark.integration
@pytest.mark.parametrize("key", ["xx-2h-X", "alias"])
def test_equity_cli_rejects_turn_id_or_path_collisions_before_cache_replay(
    tmp_path, monkeypatch, key
):
    from scripts import study_equity

    node, _ = turn_response()
    folder = tmp_path / "cloudflare/study"
    folder.mkdir(parents=True)
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(study_equity, "SOURCES", ("foundations", "turn-followups"))
    (folder / "foundations.json").write_text(json.dumps({"xx-2h-X": node}))
    (folder / "turn-followups.json").write_text(json.dumps({key: node}))
    with pytest.raises(ValueError, match="Duplicate"):
        study_equity.main(["--cache-dir", str(tmp_path), "--check"])
