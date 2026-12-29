"""Published suit decisions are derived from the same validated HU response as the range."""

from copy import deepcopy
import json
import sys
from types import SimpleNamespace

import pytest

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import combo_index_for_hand
from src.study.equity import build_equity
from src.study.nodes import extract


@pytest.fixture
def mono():
    params = dict(
        gametype="MTTGeneral",
        depth=30.125,
        preflop_actions="F-F-F-F-F-R2.1-F-C",
        flop_actions="X-R1.9",
        turn_actions="",
        board="Ks7s2s",
    )
    players = [
        dict(
            player={"position": seat},
            total_eq=eq,
            range=[0.0] * 1326,
            hand_eqs=[0.0] * 1326,
        )
        for seat, eq in (("BB", 0.416), ("BTN", 0.584))
    ]
    actions = [
        dict(
            action={"code": code, "allin": False},
            total_frequency=freq,
            strategy=[0.0] * 1326,
            evs=[0.0] * 1326,
        )
        for code, freq in (("F", 0.38), ("C", 0.53), ("R5.05", 0.09))
    ]
    # Only two of these combos have a valid BB strategy at this decision.
    for combo, weight, eq, f, ev in [
        ("Ts9s", 0.3160001234, 0.89786, [0, 0.99, 0.01], [0, 12.020944, 11.996086]),
        ("Tc9c", 0.005, 0.20634, [1, 0, 0], [0, -0.645518, -0.2561]),
        ("Th9h", 0.00499999, 0.20, [0, 1, 0], [0, 9, 9]),
        ("KsTs", 1.0, 0.7, [0, 0, 1], [0, 1, 8]),
    ]:
        idx = combo_index_for_hand(combo)
        players[0]["range"][idx] = weight
        players[0]["hand_eqs"][idx] = eq
        for i, row in enumerate(actions):
            row["strategy"][idx], row["evs"][idx] = f[i], ev[i]
    idx = combo_index_for_hand("AsQs")
    players[1]["range"][idx] = 1
    players[1]["hand_eqs"][idx] = 0.98
    solution = dict(
        warning=None,
        private="PRIVATE-FIELD",
        game=dict(
            board=params["board"],
            active_position="BB",
            pot="7.6",
            is_hand_spot_substitute=False,
            current_street={"type": "FLOP"},
            players=[
                dict(
                    position=seat,
                    stack="30.125",
                    is_folded=seat not in ("BB", "BTN"),
                    bounty_in_bb=None,
                )
                for seat in POSITION_ORDER
            ],
        ),
        action_solutions=actions,
        players_info=players,
    )
    node = extract(solution, params, None)
    return {"foundations": {"mono": node}}, solution


@pytest.mark.integration
def test_equity_export_preserves_the_actor_combo_and_zero_frequency_cost(mono):
    sources, solution = mono
    original = deepcopy(sources)
    result = build_equity(sources, lambda **kwargs: solution)
    assert sources == original and result["foundations"] == original["foundations"]
    assert result["equity"]["mono"]["players"]["BB"]["rows"] == [
        ["Tc9c", 21, 1],
        ["Ts9s", 90, 32],
    ]
    entry = result["suit-decisions"]["mono"]
    assert entry["actor"] == "BB"
    assert entry["actions"] == ["F", "C", "R5.05"]
    assert set(entry) == {"actor", "actions", "board", "depth", "line", "rows"}
    assert "PRIVATE-FIELD" not in json.dumps(entry)
    assert json.loads(entry["rows"]) == [
        ["Tc9c", 0.005, 206, 100000, 0, 0, 0, -64552, -25610],
        ["Ts9s", 0.3160001234, 898, 0, 99000, 1000, 0, 1202094, 1199609],
    ]


@pytest.mark.parametrize("bad", [None, "reach", "line", "ev"])
def test_only_the_actual_thin_bettor_gets_a_price_lookup_outside_the_grid(mono, bad):
    from src.study.course import postflop_params

    sources, before = mono
    node = sources["foundations"]["mono"]
    # 9sTs takes the same price at low frequency but already has an ordinary
    # row. 9hTh reaches this decision below the cutoff and needs its own EV.
    i = combo_index_for_hand("Th9h")
    for action, rate in zip(before["action_solutions"], (0, 0.8, 0.2), strict=True):
        action["strategy"][i] = rate
    after = deepcopy(before)
    after["game"].update(active_position="BTN", pot="10.75")
    bb, _ = after["players_info"]
    bb["range"][combo_index_for_hand("Tc9c")] = 0
    bb["range"][combo_index_for_hand("Ts9s")] *= 0.01
    bb["range"][i] *= 0.2
    if bad == "reach":
        bb["range"][i] += 0.0001
    if bad == "ev":
        before["action_solutions"][1]["evs"][i] = None
    for action, rate in zip(after["action_solutions"], (0.2, 0.5, 0.3), strict=True):
        action["strategy"][combo_index_for_hand("AsQs")] = rate
    params = postflop_params(node)
    params["flop_actions"] = ("X-R2" if bad == "line" else "X-R1.9") + "-R5.05"
    child = extract(after, params, "mono")
    sources = {"priced-replies": {"reply": child}, **sources}

    def replay(**query):
        return after if query == params else before

    if bad:
        with pytest.raises(ValueError):
            build_equity(sources, replay)
        return
    result = build_equity(sources, replay)
    source = result["suit-decisions"]["mono"]
    assert [r[0] for r in json.loads(source["rows"])] == ["Tc9c", "Ts9s"]
    assert json.loads(source["priced"]) == [
        ["Th9h", 0.00499999, 200, 0, 80000, 20000, 0, 900000, 900000]
    ]
    assert set(result["foundations"]["mono"]["hands"]) == {"T9s"}


@pytest.mark.parametrize(
    "kind,value",
    [
        ("strategy", None),
        ("evs", None),
        ("strategy", -0.001),
        ("strategy", 0.9),
        ("strategy", float("nan")),
        ("evs", float("inf")),
    ],
)
def test_previously_unpublished_combos_still_require_valid_per_suit_values(
    mono, kind, value
):
    sources, solution = mono
    # A previous release only had a partial hand list. Missing originals cannot
    # protect a malformed new row through the aggregate comparison.
    sources["foundations"]["mono"]["hands"].clear()
    solution["action_solutions"][1][kind][combo_index_for_hand("Ts9s")] = value
    with pytest.raises(ValueError):
        build_equity(sources, lambda **kwargs: solution)


def test_offline_miss_does_not_publish_a_fake_suit_strategy(mono):
    sources, _ = mono

    def absent(**kwargs):
        raise FileNotFoundError

    missing = []
    result = build_equity(sources, absent, missing=missing)
    assert missing == ["mono"]
    assert not result["suit-decisions"]
    assert not result["thin-replies"]


def test_thin_replies_preserve_unrounded_action_mass_outside_the_display(mono):
    sources, solution = mono
    actor = solution["players_info"][0]
    i = combo_index_for_hand("AdTh")
    actor["range"][i] = 1.1234e-12
    actor["hand_eqs"][i] = None
    probabilities = [0.123456789, 0.8765432, 0.000000011]
    for action, freq in zip(solution["action_solutions"], probabilities, strict=True):
        action["strategy"][i] = freq
        action["evs"][i] = None
    actor["range"][combo_index_for_hand("KsTs")] = 0.001  # Blocked by the flop.
    solution["players_info"][1]["range"][combo_index_for_hand("AdKh")] = 0.003
    result = build_equity(sources, lambda **_: solution)
    assert result["thin-replies"] == {
        "mono": {
            "actor": "BB",
            "board": "Ks7s2s",
            "actions": ["F", "C", "R5.05"],
            "rows": [
                ["Th9h", 0.00499999, 0, 1, 0],
                ["AdTh", 1.1234e-12, *probabilities],
            ],
        }
    }
    display = json.loads(result["suit-decisions"]["mono"]["rows"])
    assert [row[0] for row in display] == ["Tc9c", "Ts9s"]


@pytest.mark.parametrize("code", ["F", "C"])
def test_do_not_export_extra_rows_for_non_response_nodes(mono, code):
    sources, solution = mono
    node = sources["foundations"]["mono"]
    i = next(i for i, a in enumerate(node["actions"]) if a["code"] == code)
    node["actions"][i]["code"] = "X"
    solution["action_solutions"][i]["action"]["code"] = "X"
    assert not build_equity(sources, lambda **_: solution)["thin-replies"]


def test_reply_with_full_display_coverage_still_records_an_empty_tail(mono):
    sources, solution = mono
    solution["players_info"][0]["range"][combo_index_for_hand("Th9h")] = 0
    result = build_equity(sources, lambda **_: solution)
    assert result["thin-replies"]["mono"]["rows"] == []


@pytest.mark.parametrize(
    "value", [None, True, "1", -0.01, 0.7, float("nan"), float("inf")]
)
def test_tiny_reach_does_not_excuse_invalid_action_frequencies(mono, value):
    sources, solution = mono
    solution["action_solutions"][1]["strategy"][combo_index_for_hand("Th9h")] = value
    with pytest.raises(ValueError):
        build_equity(sources, lambda **_: solution)


@pytest.mark.parametrize("value", [False, "0.001", -1e-12])
def test_replay_rejects_invalid_reach_before_splitting_the_tables(mono, value):
    sources, solution = mono
    solution["players_info"][0]["range"][combo_index_for_hand("Th9h")] = value
    with pytest.raises(ValueError):
        build_equity(sources, lambda **_: solution)


@pytest.fixture
def fourbets(mono, monkeypatch, tmp_path):
    """Small file-backed replay with two unresolved 80bb continuations."""
    from scripts import study_equity
    from src.study import report_pacing

    _, base = mono
    records, responses = {}, {}
    for name, board, flop, turn in (
        ("flop", "Ks7s2s", "X-R4.6", ""),
        ("turn", "Ks7s2s3h", "X-R4.6-C", "X-R5.6"),
    ):
        raw = deepcopy(base)
        game = raw["game"]
        game["board"] = board
        game["pot"] = "60.3" if turn else "50.1"
        game["current_street"]["type"] = "TURN" if turn else "FLOP"
        for player in game["players"]:
            player["stack"] = "80.125"
        params = dict(
            gametype="MTTGeneral",
            depth=80.125,
            preflop_actions="F-F-F-F-F-R2.3-F-R10.3-R22-C",
            board=board,
            flop_actions=flop,
            turn_actions=turn,
        )
        records[name] = extract(raw, params, None)
        responses[board] = raw
    folder = tmp_path / "cloudflare/study"
    folder.mkdir(parents=True)
    (folder / "fourbet.json").write_text(json.dumps(records))
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(study_equity, "SOURCES", ("fourbet",), raising=False)
    log = []
    real_paced = report_pacing.paced
    monkeypatch.setattr(
        report_pacing, "paced", lambda f, **kw: real_paced(f, wait=log.append, **kw)
    )

    def request(**params):
        board = params["board"]
        log.append(board)
        return responses[board]

    monkeypatch.setitem(
        sys.modules, "src.gtow.api", SimpleNamespace(get_spot_solution=request)
    )
    monkeypatch.setitem(
        sys.modules,
        "src.gtow.owner_token",
        SimpleNamespace(bootstrap_owner_db_token=lambda: log.append("owner") or True),
    )
    directory = tmp_path / "local"
    directory.mkdir()
    return study_equity, folder, directory, log, responses


@pytest.mark.e2e
def test_fill_checkpoints_only_verified_spots_then_resumes_and_publishes(fourbets):
    cli, folder, directory, log, responses = fourbets
    args = ["--cache-dir", str(directory)]
    path = folder / "fourbet.json"
    before = path.read_bytes()
    turn = responses["Ks7s2s3h"]
    turn["warning"] = "ZERO_RANGE"
    with pytest.raises(ValueError, match="turn"):
        cli.main([*args, "--fill-missing"])
    assert log == ["owner", "Ks7s2s", 3, "Ks7s2s3h"]
    assert path.read_bytes() == before and not (folder / "equity.json").exists()
    files = list(directory.iterdir())
    assert len(files) == 1 and files[0].stat().st_mode & 0o077 == 0

    turn["warning"] = None
    log.clear()
    cli.main([*args, "--fill-missing"])
    assert log == ["owner", "Ks7s2s3h"]
    assert len(list(directory.iterdir())) == 2
    for name in ["equity", "suit-decisions", "thin-replies"]:
        text = (folder / f"{name}.json").read_text()
        assert set(json.loads(text)) == {"flop", "turn"}
        assert "PRIVATE-FIELD" not in text
    log.clear()
    cli.main([*args, "--check"])
    cli.main([*args, "--fill-missing"])
    assert log == []
    tail = folder / "thin-replies.json"
    changed = json.loads(tail.read_text())
    changed["turn"]["rows"][0][1] *= 0.5
    tail.write_text(json.dumps(changed))
    for mode in ("--check", "--fill-missing"):
        with pytest.raises(ValueError, match="thin-replies"):
            cli.main([*args, mode])
    assert not log and json.loads(tail.read_text()) == changed


@pytest.mark.integration
def test_offline_missing_cache_never_bootstraps_or_populates(fourbets):
    cli, folder, directory, log, _ = fourbets
    cli.main(["--cache-dir", str(directory)])
    assert not list(directory.iterdir()) and not log
    assert not (folder / "equity.json").exists()


@pytest.mark.parametrize(
    "invalid", [["--fill-missing"], ["--fill-missing", "--check", "--cache-dir", "."]]
)
def test_invalid_fill_combinations_stop_before_access(fourbets, invalid):
    cli, _, _, log, _ = fourbets
    with pytest.raises(SystemExit) as result:
        cli.main(invalid)
    assert result.value.code == 2 and not log


@pytest.mark.integration
def test_cached_mismatch_stops_before_new_requests_or_replacement(fourbets):
    from src.gtow.cache import _cache_key
    from src.study.course import postflop_params

    cli, folder, directory, log, responses = fourbets
    turn = json.loads((folder / "fourbet.json").read_text())["turn"]
    key = _cache_key("spot_solution", postflop_params(turn))
    path = directory / f"{key}.json"
    bad = json.dumps({"is_null": False, "response": responses["Ks7s2s"]})
    path.write_text(bad)
    with pytest.raises(ValueError):
        cli.main(["--cache-dir", str(directory), "--fill-missing"])
    assert not log and path.read_text() == bad
    assert not (folder / "suit-decisions.json").exists()


@pytest.mark.integration
@pytest.mark.parametrize("case", ["missing_published", "other_depth", "street_root"])
def test_do_not_refetch_unrelated_or_previously_published_data(fourbets, case):
    cli, folder, directory, log, _ = fourbets
    path = folder / "fourbet.json"
    records = json.loads(path.read_text())
    if case == "missing_published":
        (folder / "equity.json").write_text(json.dumps({"flop": {"board": "Ks7s2s"}}))
    elif case == "other_depth":
        records["turn"]["depth"] = 50
    else:
        records["turn"]["line"][2] = ""
    path.write_text(json.dumps(records))
    with pytest.raises(ValueError):
        cli.main(["--cache-dir", str(directory), "--fill-missing"])
    assert not log and not list(directory.iterdir())


@pytest.mark.integration
def test_fill_waits_on_throttle_and_isolates_unverified_responses(
    fourbets, monkeypatch
):
    from requests import HTTPError, Response
    from src.gtow import cache

    cli, folder, directory, log, _ = fourbets
    monkeypatch.setattr(cache, "_CACHE_DIR", directory.parent / "default")

    def unavailable(**params):
        log.append(params["board"])
        if log.count(params["board"]) == 1:
            response = Response()
            response.status_code = 429
            response.headers["Retry-After"] = "15"
            raise HTTPError(response=response)
        cache.put("spot_solution", params, None)
        return None

    monkeypatch.setattr(sys.modules["src.gtow.api"], "get_spot_solution", unavailable)
    with pytest.raises(ValueError, match="flop"):
        cli.main(["--cache-dir", str(directory), "--fill-missing"])
    assert log == ["owner", "Ks7s2s", 15, "Ks7s2s"]
    assert not list(directory.iterdir()) and not cache._CACHE_DIR.exists()
    assert not (folder / "equity.json").exists()
