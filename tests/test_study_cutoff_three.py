"""A 24bb opener cannot win the full 93bb when both blinds are in."""

from copy import deepcopy

import pytest


@pytest.fixture(scope="module")
def nodes():
    import json
    from pathlib import Path

    wanted = (
        "i25a-",
        "p25-",
        "k11943-",
        "t11617-",
        "od-9765-CO-BTN",
        "ai30-",
        "cold-9765-",
        "cold-9370-",
        "cold-11617-",
        "cold-11943-",
        "response-",
    )
    return {
        k: n
        for filename in (
            "nodes",
            "knockouts",
            "tournament",
            "cold-actions",
            "open-defences",
            "foundations",
            "lesson-actions",
        )
        for k, n in json.loads(
            (Path("cloudflare/study") / (filename + ".json")).read_bytes()
        ).items()
        if k.startswith(wanted)
    }


def test_late_action_uses_actual_open_mass_and_a_new_range_after_a_bb_call(nodes):
    from src.study.cutoff_three import ranges

    s = ranges(nodes, 9370)
    assert len(s.folds) == 5
    assert s.small["55"] == pytest.approx(0.0119)
    assert s.big["C"]["88"] == pytest.approx(0.998)
    assert s.cutoff["C"]["AKo"] == pytest.approx(11.9988 / 12 * 0.0452)
    assert s.cutoff["F"]["AKo"] == pytest.approx(11.9988 / 12 * 0.9548)
    assert s.missing == pytest.approx(0.004)
    assert s.cutoff["F"]["K4s"] == s.cutoff["C"]["K4s"] == 0


def test_zero_action_can_be_measured_without_the_table_below_it_having_every_hand(
    nodes,
):
    from src.study.cutoff_three import ranges

    s = ranges(nodes, 11943)
    assert s.cutoff["C"]["AKo"] == 0
    assert s.cutoff["F"]["AKo"] == pytest.approx(11.9976 / 12)
    assert s.cutoff["C"]["JJ"] == pytest.approx(0.0201)
    assert s.missing == pytest.approx(0.0124)


@pytest.mark.parametrize(
    "key,field,wrong",
    [
        ("response-11617-last", "pot", 93),
        ("response-11617-last", "parent", "ai30-SB"),
        ("response-11617-last", "line", ["F-F-F-F-R2-F-R34-F", "", ""]),
        ("cold-11617-CO-jam-BB", "stacks", [30] * 8),
        ("ai30-SB", "bounties", [3] * 8),
        ("ai30-BTN", "actor", "CO"),
        ("t11617-HJ", "stage", "PCT25"),
    ],
)
def test_wrong_last_action_stack_bounty_or_stage_cannot_enter_the_simulation(
    nodes, key, field, wrong
):
    from src.study.cutoff_three import ranges

    with pytest.raises(ValueError):
        ranges({**nodes, key: {**nodes[key], field: wrong}}, 11617)


def test_losing_a_material_chunk_of_answer_mass_is_an_error(nodes):
    from src.study.cutoff_three import ranges

    key = "response-9765-last"
    changed = deepcopy(nodes[key])
    del changed["hands"]["JJ"]
    with pytest.raises(ValueError):
        ranges({**nodes, key: changed}, 9765)


@pytest.mark.integration
def test_three_way_hero_gets_only_the_pots_the_seat_is_entitled_to(nodes):
    from src.study.cutoff_three import study

    result = study(nodes, samples=12000, seed=90906)
    assert set(result["tables"]) == {9765, 9370, 11617, 11943}
    for table in result["tables"].values():
        for status, main in [("F", 50), ("C", 73)]:
            co = table["CO"][status]
            assert co["mainPot"] == main
            assert "side" not in co["hands"]["AKo"]["folded"]
            assert 0 < co["hands"]["JJ"]["folded"]["main"] < 1
        for status, pots in [("F", (71, 0)), ("C", (73, 20))]:
            bb = table["BB"][status]
            assert (bb["mainPot"], bb["sidePot"]) == pots
            row = bb["hands"]["88"]["folded"]
            if status == "C":
                assert row["side"] >= row["main"]
                assert 0 < row["sideOnly"] < row["side"]
            else:
                assert "side" not in row
        assert (
            table["CO"]["C"]["hands"]["JJ"]["folded"]["main"]
            < table["CO"]["F"]["hands"]["JJ"]["folded"]["main"]
        )
