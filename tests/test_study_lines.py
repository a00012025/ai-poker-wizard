import pytest


@pytest.mark.parametrize(
    "opener,defender,expected,pot",
    [
        ("UTG", "HJ", "R2.1-F-F-R6-F-F-F-F-C", 14.5),
        ("BTN", "SB", "F-F-F-F-F-R2.1-R6-F-C", 14),
        ("SB", "BB", "F-F-F-F-F-F-R3.5-R6-C", 13),
    ],
)
def test_single_raiser_and_defender_close_action(opener, defender, expected, pot):
    from src.study.lines import flop_pot, hu_path

    line = hu_path(
        opener, defender, ["R3.5" if opener == "SB" else "R2.1", "R6"], call=True
    )
    assert line == expected
    assert flop_pot(opener, defender, "R6") == pot


def test_raise_filter_skips_jams_and_zero_reach():
    from src.study.lines import raise_code

    assert (
        raise_code(
            [
                {"code": "RAI", "freq": 0.5, "jam": True},
                {"code": "R4", "freq": 0, "jam": False},
            ]
        )
        is None
    )


def test_shove_response_is_a_terminal_preflop_node():
    from src.study.lines import hu_path

    assert hu_path("HJ", "BTN", ["R2.1", "R6.3", "RAI"]) == "F-F-F-R2.1-F-R6.3-F-F-RAI"
    with pytest.raises(ValueError):
        hu_path("HJ", "BTN", ["R2.1", "R6.3", "RAI"], call=True)


def test_narrow_4bet_jam_falls_back_to_reachable_class():
    from src.solver.strategy import HAND_TO_169
    from src.study.nodes import examples

    reach = [0.0] * 169
    reach[HAND_TO_169["KK"]] = 0.008
    solution = {
        "game": {"board": ""},
        "players_info": [{"player": {"position": "SB"}, "range": reach}],
        "action_solutions": [{"strategy": [1] * 169, "evs": [2.3] * 169}],
    }
    assert examples(solution, "SB")["KK"]["reach"] == 0.048


def test_depth_filter_excludes_non_sb_limp_tree():
    from src.study.depths import permits_open

    assert not permits_open([{"code": "F"}, {"code": "C"}, {"code": "RAI"}])
    assert permits_open([{"code": "F"}, {"code": "RAI"}])


def test_depth_catalog_skips_asymmetric_and_unsupported_entries():
    from src.study.depths import schedule

    modes = [
        {"depth": "10.125", "stacks": None},
        {"depth": "20.125", "stacks": ["22.125", "30.125"]},
        {"depth": "1.125", "stacks": None},
        {"depth": "100.125", "stacks": None},
    ]
    assert set(schedule([{"name": "MTTGeneral", "game_modes": modes}])) == {10, 100}


def test_resume_excludes_existing_nodes_and_preserves_short_stack_response():
    from src.hands.position_constants import POSITION_ORDER
    from src.study.depths import extend

    data = {
        f"c10-{pos}": {
            "gametype": "MTTMRonlyGeneral",
            "actions": [{"code": "RAI", "jam": True, "freq": 0.2}],
        }
        for pos in POSITION_ORDER[:-2]
    }
    for i, op in enumerate(POSITION_ORDER[:-2]):
        data[f"c10-BB-{op}"] = {
            "line": ["-".join(["F"] * i + ["RAI"] + ["F"] * (6 - i))]
        }
        for df in POSITION_ORDER[i + 1 : -1]:
            data[f"d10-{op}-{df}-2jam"] = {
                "line": [
                    "-".join(
                        ["F"] * i + ["RAI"] + ["F"] * (POSITION_ORDER.index(df) - i - 1)
                    )
                ]
            }
    assert (
        list(extend(data, [10], lambda **_: pytest.fail("replayed existing branch")))
        == []
    )


@pytest.mark.parametrize("depth", [12, 20])
def test_open_jam_above_ten_has_its_own_response(depth):
    from src.hands.position_constants import POSITION_ORDER
    from src.study.depths import extend

    data = {
        f"c{depth}-{pos}": {
            "gametype": "MTTMRonlyGeneral",
            "actions": [
                {"code": "RAI", "jam": True, "freq": 0.05 if pos == "BTN" else 0}
            ],
        }
        for pos in POSITION_ORDER[:-2]
    }
    calls = []

    def fetch(**params):
        calls.append(params["preflop_actions"])
        return {"warning": "ZERO_RANGE"}

    responses = list(extend(data, [depth], fetch))
    assert calls == ["F-F-F-F-F-RAI-F", "F-F-F-F-F-RAI"]
    assert responses[0][0] == f"d{depth}-BTN-BB-2jam"
