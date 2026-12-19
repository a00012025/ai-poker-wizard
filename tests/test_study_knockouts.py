"""Offline contracts for the PKO teaching extract."""

import json
from pathlib import Path

import pytest
from requests import HTTPError, Response

from scripts import study_knockouts
from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied
from src.study.knockouts import configurations, knockout_spots

FOLDER = Path(__file__).parents[1] / "cloudflare/study"
NEAR = [22, 26, 28, 38, 24, 32, 36, 34]
FAR = [45, 50, 35, 25, 40, 20, 10, 15]
TREE = "MTTGeneral_ICMPKO8m1000PTPCT25"
TABLE = {
    "id": "k9370",
    "mode": "PKO",
    "gametype": TREE,
    "track": "near",
    "stage": "PCT25",
    "field": 1000,
    "remaining": 250,
    "stacks": NEAR,
    "shape": "ASYMMETRIC_NEAR",
}
BOUNTIES = [3.674, 3.674, 4.899, 7.348, 3.674, 6.123, 6.123, 6.123]
EQUAL = [
    ("START", 200, 100, 3254, 3280),
    ("BUBBLEMID", 33, 30, 3185, 3316),
    ("BUBBLEMID", 33, 20, 3226, 3295),
]


def raw_root():
    return {
        "warning": None,
        "game": {
            "is_hand_spot_substitute": False,
            "board": "",
            "active_position": "UTG",
            "pot": 2.5,
            "current_street": {"type": "PREFLOP"},
            "players": [
                {"position": seat, "stack": stack + 0.125, "bounty_in_bb": bounty}
                for seat, stack, bounty in zip(
                    ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"),
                    NEAR,
                    BOUNTIES,
                )
            ],
        },
        "players_info": [
            {"player": {"position": "UTG"}, "range": [1] * 169, "total_eq": None}
        ],
        "action_solutions": [
            {
                "action": {"code": action, "allin": False},
                "total_frequency": freq,
                "strategy": [freq] * 169,
                "evs": [0] * 169,
            }
            for action, freq in (("F", 0.8), ("R2", 0.2))
        ],
    }


def test_near_250_does_not_overwrite_regular_icm_and_keeps_bb_bounties():
    existing = json.loads((FOLDER / "nodes.json").read_text())["i25a-UTG"]
    base = {"i25a-UTG": existing}
    key, node = next(knockout_spots([TABLE], base, lambda **_: raw_root()))
    assert key == "k9370-UTG"
    assert base["i25a-UTG"] == existing
    assert node["gametype"] == TREE
    assert node["bounties"] == BOUNTIES


def test_missing_or_invalid_seat_bounty_is_detected_before_publication():
    raw = raw_root()
    raw["game"]["players"][-1]["bounty_in_bb"] = None
    base = {}
    with pytest.raises(ValueError, match="bount"):
        next(knockout_spots([TABLE], base, lambda **_: raw))
    assert not base


def family(mode_id=9370, stacks=NEAR):
    return {
        "name": TREE,
        "players": 8,
        "format": "MTT",
        "info": {
            "tournament_type": "pko",
            "tournament_players": 1000,
            "players_remaining": 250,
        },
        "game_modes": [
            {
                "id": mode_id,
                "stacks": [str(d + 0.125) for d in stacks],
                "info": {
                    "stacks_type": "ASYMMETRIC_NEAR",
                    "bounties": [75, 75, 100, 150, 75, 125, 125, 125],
                },
                "is_subscribed": True,
            }
        ],
    }


def test_only_exact_subscribed_and_visible_modes_match_regular_icm():
    hidden = family(1)
    hidden["game_modes"][0]["info"]["hidden"] = True
    unsubscribed = family(2)
    unsubscribed["game_modes"][0]["is_subscribed"] = False
    hidden_family = family(3)
    hidden_family["info"]["hidden"] = True
    catalog = [
        hidden,
        unsubscribed,
        hidden_family,
        family(4, NEAR[::-1]),
        family(5, FAR),
        family(),
    ]
    (matched,) = configurations(catalog, [TABLE])
    assert matched["id"] == "k9370"
    assert matched["gametype"] == TREE
    assert matched["stacks"] == NEAR and matched["track"] == "near"
    assert not configurations(catalog, [{**TABLE, "remaining": 152}])
    assert not configurations(catalog, [{**TABLE, "stage": "FT"}])


def test_multiple_solutions_at_the_same_stacks_and_phase_are_ambiguous():
    with pytest.raises(ValueError, match="Ambiguous"):
        configurations([family(), family(9371)], [TABLE])


def equal_catalog():
    for stage, remaining, depth, knockout, ordinary in EQUAL:
        for mode_id, tag in ((knockout, "PKO"), (ordinary, "")):
            f = family(mode_id, [depth] * 8)
            f["name"] = f"MTTGeneral_ICM{tag}8m200PT{stage}"
            f["info"].update(
                tournament_type="pko" if tag else "regular",
                tournament_players=200,
                players_remaining=remaining,
            )
            mode = f["game_modes"][0]
            mode["info"]["stacks_type"] = "SYMMETRIC"
            if not tag:
                del mode["info"]["bounties"]
            yield f


def test_equal_tables_require_both_formats_at_the_same_stage_and_depth():
    catalog = list(equal_catalog())
    tables = configurations(catalog, [])
    assert {(t["id"], t["mode"], t["remaining"], t["stacks"][0]) for t in tables} == {
        (f"k{k}", "PKO", remaining, depth) for _, remaining, depth, k, _ in EQUAL
    } | {(f"t{t}", "ICM", remaining, depth) for _, remaining, depth, _, t in EQUAL}
    assert all(t["track"] == "equal" and t["field"] == 200 for t in tables)
    catalog[1]["game_modes"][0]["is_subscribed"] = False
    catalog[3]["info"]["players_remaining"] = 32
    catalog[4]["game_modes"][0]["stacks"][-1] = "21.125"
    assert not configurations(catalog, [])


def test_regular_equal_control_has_no_knockout_reward_even_after_resume():
    table = {
        **TABLE,
        "mode": "ICM",
        "id": "t3295",
        "track": "equal",
        "stage": "BUBBLEMID",
        "field": 200,
        "remaining": 33,
        "gametype": "MTTGeneral_ICM8m200PTBUBBLEMID",
        "stacks": [20] * 8,
        "shape": "SYMMETRIC",
    }
    raw = raw_root()
    for seat in raw["game"]["players"]:
        seat.update(stack=20.125, bounty_in_bb=None)
    base = {}
    key, node = next(knockout_spots([table], base, lambda **_: raw))
    assert key == "t3295-UTG" and node["mode"] == "ICM"
    assert node["bounties"] == [None] * 8
    node["bounties"] = BOUNTIES
    with pytest.raises(ValueError, match="bount"):
        next(knockout_spots([table], base, no_fetch))


def p25():
    saved = json.loads((FOLDER / "nodes.json").read_text())
    return {key: n for key, n in saved.items() if key.startswith("p25-")}


def test_prior_p25_opening_and_defense_are_reused_when_adding_the_new_response():
    base = p25()
    queried = []

    def fetch(**params):
        queried.append(params["preflop_actions"])
        raw = raw_root()
        raw["game"]["active_position"] = "BTN"
        raw["players_info"][0]["player"]["position"] = "BTN"
        raw["action_solutions"][1]["action"]["code"] = "C"
        return raw

    key, node = next(knockout_spots([TABLE], base, fetch))
    assert key == "k9370-BTN-BB3"
    assert queried == ["F-F-F-F-F-R2-F-R8"]
    assert node["parent"] == "p25-BB-BTN"
    key, node = next(knockout_spots([TABLE], base, fetch))
    assert key == "k9370-BTN-BB3-jam"
    assert queried[-1] == "F-F-F-F-F-R2-F-R32"
    assert len(queried) == 2


def no_fetch(**_):
    pytest.fail("Unexpected solver fetch")


@pytest.mark.parametrize(
    "changes",
    [
        {"parent": "p25-BB-UTG"},
        {"parent": "p25-HJ"},
        {"parent": "p25-missing"},
        {"depth": 36},
        {"stage": "FT"},
        {"unit": "bb"},
        {"grid": "-" * 168},
        {"mass": []},
        {"actions": []},
        {"bounties": [75, 75, 100, 150, 75, 125, 125, 125]},
        {"actor": "BB", "depth": 34},
        {"line": ["F-F-F-F-F", "X", ""]},
    ],
)
def test_resume_rejects_inconsistent_metadata_before_any_request(changes):
    base = p25()
    base["p25-BTN"] = {**base["p25-BTN"], **changes}
    with pytest.raises(ValueError, match="p25-BTN"):
        list(knockout_spots([TABLE], base, no_fetch))


def test_a_cached_blind_response_cannot_change_actor_at_the_correct_stack():
    base = p25()
    key = "p25-BB-BTN"
    base[key] = {**base[key], "actor": "SB", "depth": 36}
    with pytest.raises(ValueError, match=key):
        list(knockout_spots([TABLE], base, no_fetch))


@pytest.mark.parametrize("reason", ["zero", "limp", "no_hands"])
def test_incomplete_first_in_solution_cannot_be_skipped_during_export(reason):
    queried = []

    def fetch(**params):
        queried.append(params["preflop_actions"])
        raw = raw_root()
        if reason == "zero":
            raw["warning"] = "ZERO_RANGE"
        elif reason == "limp":
            raw["action_solutions"][1]["action"]["code"] = "C"
        else:
            raw["players_info"][0]["range"] = [0] * 169
        return raw

    with pytest.raises(ValueError, match="limp" if reason == "limp" else "PKO"):
        list(knockout_spots([TABLE], {}, fetch))
    assert queried == [""]


def test_cached_nonblind_limp_or_duplicate_branch_cannot_enter_the_export():
    base = p25()
    root = base["p25-UTG"]
    base["p25-UTG"] = {**root, "actions": [*root["actions"], {"code": "C", "freq": 0}]}
    with pytest.raises(ValueError, match="limp"):
        list(knockout_spots([TABLE], base, no_fetch))
    base = p25()
    base["k9370-UTG"] = base["p25-UTG"]
    with pytest.raises(ValueError, match="Duplicate"):
        list(knockout_spots([TABLE], base, no_fetch))


@pytest.mark.integration
def test_cli_waits_at_least_five_seconds_on_short_limits_and_stops_on_denial(
    monkeypatch,
):
    calls, waits = [], []
    response = Response()
    response.status_code = 429
    response.headers["Retry-After"] = "1"

    def fetch(owner, endpoint, params):
        calls.append((owner, endpoint, params["preflop_actions"]))
        if len(calls) == 1:
            raise HTTPError(response=response)
        if len(calls) == 2:
            return raw_root()
        raise ProviderAccessDenied("private response")

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setattr(study_knockouts, "sleep", waits.append)
    monkeypatch.setattr(study_knockouts, "LiveGTOW", lambda: LiveGTOW(fetch))
    request = study_knockouts._client()
    assert request({"preflop_actions": ""}) == raw_root()
    with pytest.raises(RuntimeError, match="403") as error:
        request({"preflop_actions": "F"})
    assert "private response" not in str(error.value)
    assert waits == [5, 5]
    assert calls == [(42, "spot-solution", s) for s in ("", "", "F")]


@pytest.mark.integration
def test_one_unavailable_blind_reply_does_not_suppress_other_rare_small_opens():
    saved = json.loads((FOLDER / "knockouts.json").read_text())
    base = {k: n for k, n in saved.items() if k.startswith(("k11587-", "k11580-"))}
    tables = [
        {
            **TABLE,
            "id": key,
            "gametype": "MTTGeneral_ICMPKO8m1000PT" + stage,
            "track": "far",
            "stage": stage,
            "stacks": FAR,
            "remaining": remaining,
        }
        for key, stage, remaining in [
            ("k11587", "PCT75", 750),
            ("k11580", "PCT50", 500),
        ]
    ]
    assert list(knockout_spots(tables, base, no_fetch)) == []
    valid = base.pop("k11580-BB-SB")
    queried = []

    def fetch(**params):
        queried.append((params["gametype"], params["preflop_actions"]))
        return None

    with pytest.raises(ValueError, match="PKO"):
        list(knockout_spots(tables, base, fetch))
    assert queried == [(valid["gametype"], valid["line"][0])]


@pytest.mark.integration
def test_published_solutions_cover_each_matched_branch_without_live_catalog():
    exported = json.loads((FOLDER / "knockouts.json").read_text())
    ids = {
        (n["stage"], tuple(n["stacks"])): key.split("-")[0]
        for key, n in exported.items()
    }
    regular = json.loads((FOLDER / "icm.json").read_text())
    tables = []
    for t in regular:
        if t["field"] != 1000 or t["track"] not in ("near", "far"):
            continue
        # Wizard has no wide-stack 25% PKO table in this series.
        if t["track"] == "far" and t["remaining"] == 250:
            continue
        tables.append(
            {
                **t,
                "mode": "PKO",
                "id": ids[t["stage"], tuple(t["stacks"])],
                "gametype": "MTTGeneral_ICMPKO8m1000PT" + t["stage"],
            }
        )
    assert len(tables) == 21
    tables.extend(configurations(list(equal_catalog()), []))
    assert len(tables) == 27
    previous = {}
    for source in ("nodes", "blinds", "squeeze", "continuations"):
        data = json.loads((FOLDER / f"{source}.json").read_text())
        previous.update({k: v for k, v in data.items() if v["mode"] == "PKO"})
    assert previous.keys().isdisjoint(exported)
    assert exported["k9370-BTN-BB3"]["parent"] == "p25-BB-BTN"
    assert exported["k17128-UTG"]["bounties"] == [
        6.756,
        7.535,
        5.197,
        3.768,
        5.976,
        2.988,
        1.429,
        2.339,
    ]
    assert list(knockout_spots(tables, {**previous, **exported}, no_fetch)) == []
