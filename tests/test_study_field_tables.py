"""Exact-stack first-in queues, using only a local catalog and solver replies."""

import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

from scripts import study_field_tables
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import HAND_TO_169
from src.study.field_tables import FieldQueue, configurations
from src.study.nodes import PREFLOP, extract

FOLDER = Path(__file__).parents[1] / "cloudflare/study"
CHIP = "MTTGeneral_8m"
ICM = "MTTGeneral_ICM8m1000PTFT"
PKO = "MTTGeneral_ICMPKO8m1000PTFT"
SHORT = [50, 18, 22, 24, 16, 12, 14, 4]
SWAP = [24, 18, 22, 50, 4, 12, 14, 16]
EXTRA = [45, 50, 35, 25, 40, 20, 10, 15]
EQUAL = [1, 11, 13, 15, 16, 19, 22, 26, 28, 32, 38, 45, 55, 70, 130, 160, 200]


def mode(mid, stacks):
    raw = [str(s + 0.125) for s in stacks]
    return {
        "id": mid,
        "stacks": raw,
        "depth": raw[0],
        "is_subscribed": True,
        "info": {"all_stacks": raw, "avg_stack": sum(stacks) / 8},
    }


def catalog():
    common = {"format": "MTT", "players": 8}
    info = {"tournament_players": 1000, "players_remaining": 8, "format": "icm"}
    return [
        {
            **common,
            "name": CHIP,
            "info": {"format": "chipev"},
            "game_modes": [
                mode(7972, SHORT),
                mode(7965, SWAP),
                mode(8026, EXTRA),
                *[mode(9000 + d, [d] * 8) for d in [*EQUAL, 2, 8, 12, 20, 30, 100]],
            ],
        },
        {
            **common,
            "name": ICM,
            "info": {**info, "tournament_type": "regular"},
            "game_modes": [mode(17530, SHORT), mode(17531, SWAP)],
        },
        {
            **common,
            "name": PKO,
            "info": {**info, "tournament_type": "pko"},
            "game_modes": [mode(17578, SHORT), mode(17572, SWAP)],
        },
    ]


def test_exact_native_depth_grid_and_three_way_seat_order():
    q = FieldQueue(configurations(catalog()), {})
    equal = list(q.pending("equal"))
    assert len(equal) == 7 * len(EQUAL)
    assert [r.params["depth"] for r in equal[::7]] == [d + 0.125 for d in EQUAL]
    assert equal[8].params == {
        "gametype": CHIP,
        "depth": 11.125,
        "stacks": "-".join(["11.125"] * 8),
        "preflop_actions": "F",
    }
    ft = list(q.pending("ft"))
    assert len(ft) == 42
    assert {(t.params["gametype"], t.params["depth"]) for t in ft} == {
        (tree, first) for tree in (ICM, CHIP, PKO) for first in (50.125, 24.125)
    }
    assert len(list(q.pending("extra"))) == 7
    assert len(list(q.pending("primary"))) == 119 + 42


@pytest.mark.parametrize(
    "change", ["unsubscribed", "hidden", "stage", "players", "swap", "other_field"]
)
def test_missing_counterpart_never_uses_a_different_order_or_stage(change):
    data = catalog()
    pko = data[2]
    a = pko["game_modes"][0]
    if change == "unsubscribed":
        a["is_subscribed"] = False
    elif change == "hidden":
        a["info"]["hidden"] = True
    elif change == "stage":
        pko["info"]["players_remaining"] = 16
    elif change == "players":
        pko["players"] = 9
    elif change == "other_field":
        a["info"]["all_stacks"] = [*a["stacks"][:-1], "15.125"]
    else:
        a["stacks"][3:5] = reversed(a["stacks"][3:5])
    queue = FieldQueue(configurations(data), {})
    assert all(t.params["depth"] != 50.125 for t in queue.pending("ft"))
    assert any(t.params["depth"] == 50.125 for t in queue.pending("extra"))


def raw(task, actions=(("F", 0.8), ("R2", 0.2)), actor=None):
    actor = actor or task.actor
    return {
        "warning": None,
        "game": {
            "active_position": actor,
            "board": "",
            "is_hand_spot_substitute": False,
            "current_street": {"type": "PREFLOP"},
            "pot": 2.5,
            "players": [
                {
                    "position": seat,
                    "stack": depth,
                    "bounty_in_bb": 3.25 if task.params["gametype"] == PKO else None,
                }
                for seat, depth in zip(
                    POSITION_ORDER, task.params["stacks"].split("-"), strict=True
                )
            ],
        },
        "players_info": [
            {"player": {"position": actor}, "total_eq": None, "range": [1] * 169}
        ],
        "action_solutions": [
            {
                "action": {"code": code, "allin": code in ("R15", "RAI")},
                "total_frequency": p,
                "strategy": [p] * 169,
                "evs": [0] * 169,
            }
            for code, p in actions
        ],
    }


def small_queue():
    return FieldQueue(configurations(catalog()), {})


@pytest.mark.parametrize(
    "batch,tree,legacy_count",
    [("equal", CHIP, 169), ("extra", CHIP, 45), ("ft", ICM, 45), ("ft", PKO, 45)],
)
def test_field_openings_keep_every_reachable_hand_with_its_action_evs(
    batch, tree, legacy_count
):
    q = small_queue()
    task = next(t for t in q.pending(batch) if t.table.tree == tree)
    result = raw(task)
    i = HAND_TO_169["Q7s"]
    fold, raise_ = result["action_solutions"]
    fold["strategy"][i], raise_["strategy"][i] = 0.03718, 0.96282
    fold["evs"][i], raise_["evs"][i] = -0.01921, 0.16357
    legacy = extract(result, task.params, task.parent)["hands"]
    assert len(legacy) == legacy_count
    hands = q.resolve(task, result)["hands"]
    assert hands.keys() == HAND_TO_169.keys()
    assert list(hands.items())[:legacy_count] == list(legacy.items())
    assert hands["Q7s"] == {
        "freq": [0.03718, 0.96282],
        "ev": [-0.01921, 0.16357],
        "reach": 4,
    }


def test_reach_cutoff_excludes_only_the_unreachable_hand_even_on_resume():
    q = small_queue()
    task = next(q.pending("extra"))
    result = raw(task)
    reach = result["players_info"][0]["range"]
    reach[HAND_TO_169["72o"]] = 0.00499
    reach[HAND_TO_169["95s"]] = 0.005
    node = q.resolve(task, result)
    assert node["hands"].keys() == HAND_TO_169.keys() - {"72o"}
    assert node["hands"]["95s"]["reach"] == 0.02
    resumed = FieldQueue(configurations(catalog()), {}, q.output)
    assert next(resumed.pending("extra")).actor == "UTG+1"


@pytest.mark.parametrize("damage", ["hand", "ev", "freq"])
def test_field_checkpoint_cannot_lose_a_reachable_combo_or_its_action_details(damage):
    q = small_queue()
    task = next(q.pending("equal"))
    hands = q.resolve(task, raw(task))["hands"]
    if damage == "hand":
        del hands["95s"]
    else:
        hands["95s"][damage].pop()
    with pytest.raises(ValueError, match=task.id):
        FieldQueue(configurations(catalog()), {}, q.output)


@pytest.mark.parametrize(
    "condition",
    [
        "substitute",
        "no_response",
        "zero_range",
        "limp",
        "zero_limp",
        "empty",
        "wrong_actor",
        "wrong_stack",
        "no_reach",
        "warning",
        "zero_freq",
    ],
)
def test_unavailable_exact_spot_is_excluded_and_never_retried_on_resume(condition):
    q = small_queue()
    item = next(q.pending("equal"))
    solution = raw(item)
    if condition == "substitute":
        solution["game"]["is_hand_spot_substitute"] = True
    elif condition == "no_response":
        solution = None
    elif condition == "zero_range":
        solution = {"warning": "ZERO_RANGE"}
    elif condition in ("limp", "zero_limp"):
        p = 0 if condition == "zero_limp" else 0.15
        solution = raw(item, (("F", 0.8 - p), ("R2", 0.2), ("C", p)))
    elif condition == "empty":
        solution["action_solutions"] = []
    elif condition == "wrong_actor":
        solution = raw(item, actor="BTN")
    elif condition == "wrong_stack":
        solution["game"]["players"][7]["stack"] = "2.125"
    elif condition == "no_reach":
        solution["players_info"][0]["range"] = [0] * 169
    elif condition == "warning":
        solution["warning"] = "unknown"
    else:
        solution = raw(item, (("F", 0), ("R2", 0)))
    q.resolve(item, solution)
    assert not q.output and item.id in q.rejected
    resumed = FieldQueue(configurations(catalog()), {}, q.output, q.rejected)
    # Later seats can't be reached through a rejected UTG decision.
    assert next(resumed.pending("equal")).params["depth"] == 11.125


def test_replies_follow_nonjam_jam_and_sb_limp_without_entering_threebet_tree():
    q = small_queue()
    for task in q.pending("extra"):
        if task.actor == "SB":
            actions = (("F", 0.1), ("C", 0.4), ("R3", 0.5), ("RAI", 0))
        elif task.actor == "BTN":
            actions = (("F", 0.5), ("R2", 0.3), ("R14.9", 0.1), ("R15", 0.1))
        else:
            actions = (("F", 0.7), ("R2", 0.3))
        q.resolve(task, raw(task, actions))
    replies = list(q.pending("extra", bb=True))
    lines = {r.params["preflop_actions"] for r in replies}
    assert {
        "F-F-F-F-F-F-C",
        "F-F-F-F-F-F-R3",
        "F-F-F-F-F-R2-F",
        "F-F-F-F-F-R14.9-F",
        "F-F-F-F-F-R15-F",
    } <= lines
    assert all("RAI" not in line for line in lines)
    for task in replies:
        bb = q.resolve(task, raw(task, (("F", 0.2), ("C", 0.6), ("R8", 0.2))))
        assert len(bb["hands"]) == 45
    assert len(q.output) == 17
    resumed = FieldQueue(configurations(catalog()), {}, q.output)
    assert not list(resumed.pending("extra", bb=True))


@pytest.mark.integration
def test_actual_foundation_graph_and_older_bb_parents_are_reused_by_path():
    rows = json.loads((FOLDER / "foundations.json").read_text())
    base = {key: n for key, n in rows.items() if key.startswith("as20-")}
    # Keep testing a legacy parent after the public FT extract is expanded.
    btn = base["as20-BTN"]
    btn["hands"] = {name: btn["hands"][name] for name in PREFLOP}
    q = FieldQueue(configurations(catalog()), base)
    sb = next(
        t
        for t in q.pending("ft")
        if t.params["gametype"] == CHIP and t.params["depth"] == 50.125
    )
    assert sb.actor == "SB" and sb.parent == "as20-BTN"
    opened = q.resolve(sb, raw(sb, (("F", 0.3), ("C", 0.7))))
    assert len(opened["hands"]) == 169
    assert len(base["as20-BTN"]["hands"]) == 45
    queried = [
        t.params["preflop_actions"]
        for t in q.pending("ft", bb=True)
        if t.params["gametype"] == CHIP and t.params["depth"] == 50.125
    ]
    assert "F-F-F-F-F-F-C" in queried
    assert "F-F-F-F-F-R2-F" not in queried
    assert "F-F-F-F-F-RAI-F" not in queried


@pytest.mark.parametrize(
    "field,value",
    [
        ("parent", "ghost"),
        ("depth", 21),
        ("actor", "BB"),
        ("stage", "FT"),
        ("line", ["F-F", "", ""]),
        ("stacks", SWAP),
        ("grid", "-"),
    ],
)
def test_corrupt_checkpoint_cannot_skip_a_live_decision(field, value):
    q = small_queue()
    item = next(q.pending("equal"))
    q.resolve(item, raw(item))
    q.output[item.id][field] = value
    with pytest.raises(ValueError, match=item.id):
        FieldQueue(configurations(catalog()), {}, q.output)


@pytest.fixture
def cli_home(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    Path(".game_modes_cache.json").write_text(json.dumps(catalog()))
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    for name in ("benchmarks", "foundations", "knockouts", "tournament"):
        (folder / f"{name}.json").write_text("{}")
    return tmp_path


@pytest.mark.integration
def test_dry_run_never_calls_the_provider_or_writes_checkpoints(
    cli_home, monkeypatch, capsys
):
    monkeypatch.setitem(sys.modules, "src.study.access", None)
    tmp_path = cli_home
    before = set(tmp_path.rglob("*"))
    study_field_tables.main(["--batch", "primary"])
    assert "161" in capsys.readouterr().out
    assert set(tmp_path.rglob("*")) == before


def test_preview_is_not_permission_to_follow_a_fold_that_later_proved_unreachable():
    q = small_queue()
    utg, utg1, *_ = list(q.pending("extra"))
    q.resolve(utg, raw(utg, (("F", 0), ("RAI", 1))))
    assert list(q.pending("extra")) == []
    with pytest.raises(ValueError, match="unreachable"):
        q.resolve(utg1, raw(utg1))


@pytest.mark.parametrize(
    "condition", ["missing_actor", "unplayed_grid", "mismatched_game"]
)
def test_mislabeled_response_or_unplayed_range_does_not_publish_a_decision(condition):
    q = small_queue()
    item = next(q.pending("ft"))
    result = raw(item)
    if condition == "missing_actor":
        result["players_info"][0]["player"]["position"] = "SB"
    elif condition == "unplayed_grid":
        for row in result["action_solutions"]:
            row["strategy"] = [0] * 169
    else:
        result["game"]["gametype"] = "MTTGeneral"
    q.resolve(item, result)
    assert item.id in q.rejected and not q.output


def test_an_existing_bb_response_must_really_belong_to_the_bb():
    q = small_queue()
    utg = next(q.pending("extra"))
    q.resolve(utg, raw(utg))
    reply = next(t for t in q.pending("extra", bb=True) if t.actor == "BB")
    q.resolve(reply, raw(reply))
    bb = q.output.pop(reply.id)
    q.output["published-bb"] = {**bb, "actor": "SB", "depth": bb["stacks"][6]}
    with pytest.raises(ValueError, match="published-bb"):
        FieldQueue(configurations(catalog()), q.output)


@pytest.mark.e2e
def test_cli_limit_and_restart_keep_both_first_in_and_exclusion(cli_home, monkeypatch):
    folder = cli_home / "cloudflare/study"
    calls = []

    def fetch(params):
        line = params["preflop_actions"]
        calls.append((params["depth"], line))
        seat = POSITION_ORDER[len(line.split("-")) if line else 0]
        if params["depth"] == 1.125:
            return {"warning": "ZERO_RANGE"}
        return raw(SimpleNamespace(params=params, actor=seat))

    fake = SimpleNamespace(preflop_client=lambda: fetch)
    monkeypatch.setitem(sys.modules, "src.study.access", fake)
    study_field_tables.main(["--batch", "equal", "--live", "--limit", "2"])
    study_field_tables.main(["--batch", "equal", "--live", "--limit", "1"])
    assert calls == [(1.125, ""), (11.125, ""), (11.125, "F")]
    out = json.loads((folder / "field-tables.json").read_text())
    assert len(out) == 2
    child = next(v for v in out.values() if v["actor"] == "UTG+1")
    assert out[child["parent"]]["actor"] == "UTG"
    failures = json.loads(Path("data/field-tables-rejected.json").read_text())
    assert [v["reason"] for v in failures.values()] == ["ZERO_RANGE"]


@pytest.mark.integration
def test_only_exact_cached_openings_save_a_live_request(cli_home, monkeypatch):
    from src.gtow.cache import _cache_key

    openings = iter(FieldQueue(configurations(catalog()), {}).pending("equal"))
    first, second = next(openings), next(openings)
    for task in (first, second):
        response = raw(task)
        if task is second:
            response["game"]["is_hand_spot_substitute"] = True
        path = cli_home / (_cache_key("spot_solution", task.params) + ".json")
        path.write_text(json.dumps({"is_null": False, "response": response}))
    calls = []

    def fetch(params):
        calls.append(params)
        return raw(second)

    monkeypatch.setitem(
        sys.modules, "src.study.access", SimpleNamespace(preflop_client=lambda: fetch)
    )
    study_field_tables.main(
        ["--batch", "equal", "--cache-dir", str(cli_home), "--live", "--limit", "2"]
    )
    assert calls == [second.params]
    output = json.loads(study_field_tables.OUTPUT.read_text())
    assert set(output) == {first.id, second.id}
