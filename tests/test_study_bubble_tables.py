"""15.2% regular MTT tables, independently replayable BF/RP and first-in decisions."""

import json
from collections import Counter
from pathlib import Path

import pytest

from src.hands.position_constants import POSITION_ORDER as SEATS
from src.study.final_tables import FinalQueue, pairings
from tests.test_study_final_tables import SOURCES_FT, opening, read


def test_all_three_depths_match_single_chip_seat_for_seat():
    from src.study.bubble_tables import bubble_pairs, known_pressure

    catalogue, pressure = read("solutions"), read("icm")
    pairs = bubble_pairs(catalogue)
    assert Counter(sum(m.icm.stacks) / 8 for m in pairs) == {20: 5, 30: 5, 40: 5}
    assert all(
        m.chip.stacks == m.icm.stacks and m.icm.stage == "BUBBLE152PT" for m in pairs
    )
    assert {
        m.icm.id: m.chip.id for m in pairs if m.icm.id in (11600, 11601, 11617)
    } == {
        11600: 7972,
        11601: 8026,
        11617: 8011,
    }
    assert {
        t["track"] for t in known_pressure(pairs, pressure).values() if t["track"]
    } == {"near", "far"}
    assert not (
        {m.icm.id for m in pairs} & {m.icm.id for m in pairings(catalogue, pressure)}
    )


@pytest.mark.parametrize(
    "fault", ["limps", "rotation", "stage", "identity", "track", "partial"]
)
def test_ambiguous_or_cross_table_evidence_fails_closed(fault):
    from src.study.bubble_tables import bubble_pairs, known_pressure

    catalogue, pressure = read("solutions"), read("icm")
    t = next(t for t in pressure if t["id"] == "t11617")
    row = next(r for g in catalogue for r in g["solutions"] if r["id"] == 11617)
    if fault == "limps":
        row["limps"] = True
    elif fault == "rotation":
        t["stacks"] = t["stacks"][1:] + t["stacks"][:1]
    elif fault == "stage":
        t["remaining"] = 160
    elif fault == "identity":
        t["id"] = "t999999"
    elif fault == "track":
        t["track"] = "far"
    else:
        t["rp"][47] = None
    with pytest.raises(ValueError):
        known_pressure(bubble_pairs(catalogue), pressure)


def _pressure(stacks):
    return {
        "players": [
            {"position": s, "stack": v + 0.125}
            for s, v in zip(SEATS, stacks, strict=True)
        ],
        "bubble_factors": [
            {
                "position": seat,
                "versus_positions": [
                    {
                        "position": other,
                        "bubble_factor": 1.31 if seat == "SB" else 1.48,
                        "risk_premium": 0.054 if seat == "SB" else 0.113,
                    }
                    for other in SEATS
                    if other != seat
                ],
            }
            for seat in reversed(SEATS)
        ],
    }


@pytest.fixture
def project(tmp_path, monkeypatch):
    from src.study.bubble_tables import bubble_pairs

    monkeypatch.chdir(tmp_path)
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    for name in (*SOURCES_FT, "final-actions"):
        (folder / f"{name}.json").write_text("{}")
    source = read("solutions")
    rows = []
    for group in source:
        selected = [s for s in group["solutions"] if s["id"] in {11600, 7972}]
        if selected:
            rows.append({**group, "solutions": selected})
    (folder / "solutions.json").write_text(json.dumps(rows))
    (folder / "icm.json").write_text("[]")
    (match,) = bubble_pairs(rows)
    t = match.icm
    native = [str(v + 0.125) for v in t.stacks]
    modes = [
        {
            "name": t.tree,
            "players": 8,
            "info": {
                "format": "icm",
                "players_remaining": 152,
                "tournament_players": 1000,
            },
            "game_modes": [
                {
                    "id": t.id,
                    "stacks": native,
                    "depth": native[0],
                    "is_subscribed": True,
                    "info": {"stacks_type": match.shape},
                }
            ],
        }
    ]
    Path(".game_modes_cache.json").write_text(json.dumps(modes))
    controls = FinalQueue([match.chip], {})
    for state in controls.schedule():
        controls.resolve(state.task, opening(match.chip, state.task.actor))
    (folder / "benchmarks.json").write_text(json.dumps(controls.output))
    return t, folder


def _provider(t, calls):
    def factory(*, interval, stop_on_429):
        assert interval == 20 and stop_on_429

        def fetch(params):
            assert params["gametype"] == t.tree
            assert float(params["depth"]) == 50.125
            assert (
                params["stacks"]
                == "50.125-18.125-22.125-24.125-16.125-12.125-14.125-4.125"
            )
            calls.append(params)
            if "preflop_actions" not in params:
                return _pressure(t.stacks)
            seat = SEATS[params["preflop_actions"].count("F")]
            return opening(t, seat, "C" if seat == "SB" else "R2")

        return fetch

    return factory


@pytest.mark.integration
def test_two_replays_publish_seven_exact_opens_and_independent_ordered_pairs(project):
    from scripts.study_final_tables import main

    t, folder = project
    calls = []
    provider = _provider(t, calls)
    risk = ["--bubble", "--pressure", "--output", "risk.json"]
    opens = ["--bubble", "--output", "opens.json", "--cache-dir", "empty"]
    controls = (folder / "benchmarks.json").read_bytes()
    main(risk, provider=provider)
    assert not calls and not Path("risk.json").exists()
    main(risk + ["--fill", "--limit", "1"], provider=provider)
    assert len(calls) == 1
    main(risk + ["--verify"])
    main(risk + ["--publish"])
    main(risk + ["--fill", "--limit", "1"], provider=provider)
    assert len(calls) == 1
    (table,) = json.loads((folder / "icm.json").read_bytes())
    assert table["id"] == "t11600" and table["track"] is None
    assert (table["bf"][55], table["rp"][62], table["rp"][63]) == (1.31, 0.113, None)
    assert not pairings(json.loads((folder / "solutions.json").read_bytes()), [table])

    main(opens + ["--fill", "--limit", "2"], provider=provider)
    assert len(calls) == 3
    with pytest.raises(ValueError):
        main(opens + ["--publish"])
    assert json.loads((folder / "tournament.json").read_bytes()) == {}
    main(opens + ["--fill", "--limit", "8"], provider=provider)
    main(opens + ["--verify"])
    main(opens + ["--publish"])
    main(opens + ["--publish"])
    main(opens + ["--fill", "--limit", "1"], provider=provider)
    assert len(calls) == 8
    assert (folder / "benchmarks.json").read_bytes() == controls
    assert json.loads((folder / "final-actions.json").read_bytes()) == {}
    nodes = json.loads((folder / "tournament.json").read_bytes())
    assert set(nodes) == {f"t11600-{s}" for s in SEATS[:-1]}
    assert nodes["t11600-SB"]["parent"] == "t11600-BTN"
    assert all(len(n["hands"]) == 169 for n in nodes.values())


@pytest.mark.integration
@pytest.mark.parametrize(
    "fault", ["seat", "duplicate", "missing", "parameters", "export", "wrong_game"]
)
def test_bad_pressure_proof_cannot_publish_or_remove_known_rows(project, fault):
    from scripts.study_final_tables import main

    t, folder = project
    args = ["--bubble", "--pressure", "--output", "risk.json"]
    main(args + ["--fill", "--limit", "1"], provider=_provider(t, []))
    path = Path("risk.replays/t11600.json")
    record = json.loads(path.read_text())
    response = record["response"]
    if fault == "seat":
        response["players"][0]["stack"] = 14.125
    elif fault == "duplicate":
        response["bubble_factors"].append(response["bubble_factors"][0])
    elif fault == "missing":
        response["bubble_factors"][0]["versus_positions"].pop()
    elif fault == "parameters":
        record["params"]["stacks"] = "30.125-" * 8
    elif fault == "wrong_game":
        response["game"] = {"gametype": "MTTGeneral_ICM8m1000PTFT"}
    else:
        Path("risk.json").write_text("{}")
    path.write_text(json.dumps(record))
    with pytest.raises(ValueError):
        main(args + ["--publish"])
    assert json.loads((folder / "icm.json").read_text()) == []


@pytest.mark.parametrize(
    "opts",
    [
        ["--pressure"],
        ["--bubble", "--mode", "chip"],
        ["--bubble", "--scope", "all"],
        ["--bubble", "--pressure", "--opener", "SB"],
    ],
)
def test_bubble_queries_cannot_turn_into_final_table_calls(opts):
    from scripts.study_final_tables import _options

    with pytest.raises(SystemExit):
        _options(opts)


def test_regular_catalog_refresh_retains_existing_pressure_but_never_assigns_a_track(
    project,
):
    from src.study.icm import configurations

    modes = json.loads(Path(".game_modes_cache.json").read_bytes())
    assert not configurations(modes)
    (entry,) = configurations(modes, include_ids={"t11600"})
    assert entry[0]["id"] == "t11600" and entry[0]["track"] is None


def test_bubble_access_adapter_keeps_pressure_and_preflop_parameters_separate(
    monkeypatch,
):
    from src.study import access

    calls = []
    monkeypatch.setattr(access, "_owner", lambda: 123)

    class FakeClient:
        def fetch(self, owner, endpoint, query):
            calls.append((owner, endpoint, query))

    monkeypatch.setattr(access, "LiveGTOW", FakeClient)
    params = {
        "gametype": "MTTGeneral_ICM8m1000PTBUBBLE152PT",
        "depth": 50.125,
        "stacks": "x",
    }
    access.pressure_client(interval=20, stop_on_429=True)(params)
    access.preflop_client(interval=20, stop_on_429=True)(params)
    assert calls[0] == (123, "bubble-factors", params)
    assert calls[1][1] == "spot-solution" and calls[1][2]["board"] == ""
