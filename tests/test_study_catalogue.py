"""Public study inventory, using synthetic provider-shaped offline data."""

import json
from pathlib import Path

import pytest

from src.study.catalogue import build_catalogue


def mode(identifier, stacks=None, **config):
    return {
        "id": identifier,
        "depth": "20.125",
        "stacks": stacks,
        "info": config,
        "is_subscribed": True,
    }


def family(name, *modes, **info):
    return {
        "format": "MTT",
        "variant": "NLHOLDEM",
        "players": 8,
        "name": name,
        "info": {"format": "chipev", "ante": 0.125, **info},
        "game_modes": list(modes),
    }


def test_same_chip_depth_keeps_three_distinct_trees_and_only_documented_limp_rules():
    trees = build_catalogue(
        [
            family("MTTMRonlyGeneral", mode(257), variant="no_limps"),
            family("MTTGeneral", mode(4, variant="with_limps")),
            family("MTTGeneral_8m", mode(7521, ["20.125"] * 8)),
        ]
    )
    assert {row["gametype"]: (row["size"], row["solutions"][0].get("limps")) for row in trees} == {
        "MTTGeneral": ("multi", True),
        "MTTMRonlyGeneral": ("multi", False),
        "MTTGeneral_8m": ("single", None),
    }
    assert all(row["mode"] == "ChipEV" and row["stage"] is None for row in trees)
    assert all(row["solutions"][0]["stacks"] == [20] * 8 for row in trees)
    assert all(row["solutions"][0]["shape"] == "SYMMETRIC" for row in trees)


def test_bubble_stage_is_provider_phase_even_if_the_gametype_says_otherwise():
    name = "MTTGeneral_ICM8m200PTBUBBLEMID"
    config = mode(
        904,
        ["20.25", "22.25", "19.25", "22.25", "25.25", "11.25", "20.25", "21.25"],
        stacks_type="ASYMMETRIC_NEAR",
    )
    source = family(
        name,
        config,
        format="icm",
        tournament_type="regular",
        ante=0.25,
        tournament_phase="BUBBLELATE",
        tournament_players=200,
        players_remaining=33,
    )
    assert build_catalogue([source]) == [
        {
            "gametype": name,
            "mode": "ICM",
            "size": "single",
            "stage": "BUBBLELATE",
            "field": 200,
            "remaining": 33,
            "solutions": [
                {"id": 904, "shape": "ASYMMETRIC_NEAR", "stacks": [20, 22, 19, 22, 25, 11, 20, 21]}
            ],
        }
    ]


def test_scoop_pko_exposes_no_player_data_or_provider_metadata_and_no_invented_field():
    name = "MTTGeneral_ICMPKO8mSCOOP2024EVENT65PKOFT"
    stacks = ["114.125", "40.125", "25.125", "106.125", "48.125", "59.125", "56.125", "36.125"]
    config = mode(
        26456,
        stacks,
        stacks_type="ASYMMETRIC_FAR",
        players=["person"],
        bounties=[3] * 8,
        tournament_hand_number=8,
        stream_url="private",
    )
    config.update(is_favorite=True, subscription_tier="private")
    source = family(
        name,
        config,
        format="icm",
        tournament_type="PKO",
        tournament_phase="FT",
        players_remaining=8,
        tournament_name="SCOOP-2024-EVENT-65-PKO",
        note="private",
        tournament_data={"participants": ["do not publish"]},
    )
    assert build_catalogue([source]) == [
        {
            "gametype": name,
            "mode": "PKO",
            "size": "single",
            "stage": "FT",
            "field": None,
            "remaining": 8,
            "event": "SCOOP-2024-EVENT-65-PKO",
            "solutions": [
                {
                    "id": 26456,
                    "shape": "ASYMMETRIC_FAR",
                    "stacks": [114, 40, 25, 106, 48, 59, 56, 36],
                }
            ],
        }
    ]


def test_only_visible_subscribed_eight_seat_holdem_modes_are_listed():
    group = family(
        "MTTGeneral",
        mode(4),
        mode(9, hidden=True),
        mode(10) | {"is_subscribed": False},
        mode(11, ["1.125"] * 7),
        mode(257, variant="no_limps"),
        variant="with_limps",
    )
    (out,) = build_catalogue(
        [
            group,
            family("MTT6mSimple", mode(2)) | {"players": 6},
            family("Closed", mode(3), hidden=True),
            family("Test", mode(12)) | {"type": "Test"},
            family("Cash", mode(13)) | {"format": "Cash"},
            family("Other", mode(14)) | {"variant": "PLO"},
        ]
    )
    assert [(s["id"], s["limps"]) for s in out["solutions"]] == [(4, True), (257, False)]


def test_export_order_is_stable_and_names_alone_do_not_prove_limp_support():
    a = family("MTTGeneral", mode(4), mode(3) | {"depth": "25.125"})
    b = family("MTTMRonlyGeneral", mode(257))
    original = json.dumps(build_catalogue([a, b]))
    a["game_modes"].reverse()
    assert json.dumps(build_catalogue([b, a])) == original
    assert "limps" not in original


def test_duplicate_mode_ids_must_not_alias_the_wrong_tree():
    with pytest.raises(ValueError, match="257"):
        build_catalogue([family("MTTGeneral", mode(257)), family("MTTMRonlyGeneral", mode(257))])


@pytest.mark.parametrize("depth", ["0.125", "NaN"])
def test_invalid_net_stack_cannot_become_a_public_solution(depth):
    with pytest.raises(ValueError, match="257"):
        build_catalogue([family("MTTGeneral", mode(257) | {"depth": depth})])


def test_single_and_multi_modes_cannot_share_one_size_label():
    with pytest.raises(ValueError, match="MTTGeneral"):
        build_catalogue([family("MTTGeneral", mode(4), mode(257, ["20.125"] * 8))])


@pytest.mark.integration
def test_check_detects_a_stale_public_inventory_without_replacing_it(tmp_path, monkeypatch):
    from scripts.study_catalogue import main

    monkeypatch.chdir(tmp_path)
    Path(".game_modes_cache.json").write_text(json.dumps([family("MTTGeneral", mode(4))]))
    output = Path("cloudflare/study/solutions.json")
    output.parent.mkdir(parents=True)
    output.write_text("[]")
    monkeypatch.setattr("sys.argv", ["study_catalogue", "--check"])
    with pytest.raises(SystemExit, match="Stale"):
        main()
    assert output.read_text() == "[]"


def test_published_inventory_uses_unique_mode_ids_and_preserves_unequal_stack_order():
    trees = json.loads(Path("cloudflare/study/solutions.json").read_text())
    solutions = {s["id"]: s for row in trees for s in row["solutions"]}
    assert len(solutions) == sum(len(row["solutions"]) for row in trees)
    assert solutions[11609] == {
        "id": 11609,
        "shape": "ASYMMETRIC_BIGSTACK",
        "stacks": [100, 35, 50, 15, 30, 25, 20, 45],
    }
    mr = next(t for t in trees if t["gametype"] == "MTTMRonlyGeneral")
    depths = sorted(s["stacks"][0] for s in mr["solutions"] if s["limps"] is False)
    assert depths == [8, 9, 10, 12, 14, 17, 20, 25]
