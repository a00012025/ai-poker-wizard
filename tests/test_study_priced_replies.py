"""Synthetic exact-price decisions. No provider, account or private cache required."""

import json
from pathlib import Path

import pytest
from requests import HTTPError, Response

from scripts.study_equity import SELECT_INPUTS, _cache_path
from scripts.study_family_points import _reader_sources
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import combo_index_for_hand
from src.study.course import postflop_params
from src.study.nodes import extract


def raw_node(line="", *, board="Ks7s2s", check=0.1, shove=False):
    turn = len(board) == 8
    parts = line.split("-") if line else []
    checked = parts[:1] == ["X"]
    facing = parts[-1] if parts and parts[-1] != "X" else ""
    actor = "LJ" if checked != bool(facing) else "BB"
    other = "BB" if actor == "LJ" else "LJ"
    jam = facing == "RAI"
    paid = 27.9 if jam else float(facing[1:]) if facing else 0
    pot = round(5.7 + paid, 3)
    game = {
        "is_hand_spot_substitute": False,
        "players": [
            {
                "position": s,
                "is_folded": s not in ("BB", "LJ"),
                "is_active": s == actor,
                "stack": "30.125",
                "current_stack": round(27.9 - (paid if s == other else 0), 3),
                "chips_on_table": paid if s == other else 0,
                "bounty_in_bb": None,
                "relative_postflop_position": "IP" if s == "LJ" else "OOP",
            }
            for s in POSITION_ORDER
        ],
        "active_position": actor,
        "current_street": {
            "type": "TURN" if turn else "FLOP",
            "start_pot": 5.7,
            "end_pot": pot,
        },
        "board": board,
        "pot": pot,
    }
    hands = {"BB": {"AhQh": 0.6, "Tc9c": 0.4}, "LJ": {"Ah2d": 0.9, "4c3c": 0.1}}
    prices = ["R1.9", "RAI" if shove else "R3.15"]
    players = []
    for seat, table in hands.items():
        p = {
            "player": {"position": seat},
            "relative_postflop_position": "IP" if seat == "LJ" else "OOP",
            "range": [0] * 1326,
            "hand_eqs": [None] * 1326,
            "total_eq": 0.5,
        }
        for j, (hand, weight) in enumerate(table.items()):
            i = combo_index_for_hand(hand)
            if checked and seat == "BB":
                weight *= check
            if facing and seat == other:
                weight *= 1 - check if facing == prices[j] else 0
            p["range"][i] = weight
            p["hand_eqs"][i] = 0.5
        players.append(p)
    menu = ["F", "C"] if facing else ["X", *prices]
    if facing and not jam:
        menu.append("RAI")
    actions = []
    for code in menu:
        amount = {"F": 0, "C": paid, "X": 0, "RAI": 27.9}.get(code)
        if amount is None:
            amount = float(code[1:])
        advances = (code == "C" and not jam) or (code == "X" and checked)
        a = {
            "code": code,
            "position": actor,
            "next_position": None if jam else "BB" if advances else other,
            "type": {"X": "CHECK", "C": "CALL", "F": "FOLD"}.get(code, "RAISE"),
            "betsize": str(amount),
            "allin": code == "RAI" or (code == "C" and jam),
            "next_street": advances,
            "is_hand_end": code == "F" or jam,
            "is_showdown": code == "C" and jam,
        }
        freq = [0.0] * 1326
        for j, hand in enumerate(hands[actor]):
            freq[combo_index_for_hand(hand)] = (
                1 / len(menu)
                if facing
                else check
                if code == "X"
                else 1 - check
                if code == prices[j]
                else 0
            )
        total = sum(
            weight * freq[combo_index_for_hand(hand)]
            for hand, weight in hands[actor].items()
        )
        actions.append(
            {"action": a, "total_frequency": total, "strategy": freq, "evs": [0] * 1326}
        )
    return {
        "game": game,
        "warning": None,
        "players_info": players,
        "action_solutions": actions,
        "private": "private-source-only",
    }


def sample(*, check=0.1, turn=False, shove=False):
    pre = "F-F-R2.1-F-F-F-F-C"
    base = {
        "defend": {
            "actor": "BB",
            "board": "",
            "mode": "ChipEV",
            "gametype": "MTTGeneral",
            "depth": 30,
            "line": [pre[:-2], "", ""],
            "actions": [{"code": "C", "freq": 0.7}],
        }
    }
    decisions = {}
    parent = "defend"
    for board in ["Ks7s2s"] + (["Ks7s2s5h"] if turn else []):
        for line in ["", "X"]:
            name = "c30-LJ-" + board + ("-X" if line else "")
            raw = raw_node(line, board=board, check=check, shove=shove)
            params = {
                "gametype": "MTTGeneral",
                "depth": 30.125,
                "preflop_actions": pre,
                "board": board,
                "flop_actions": "X-X" if len(board) == 8 else line,
                "turn_actions": line if len(board) == 8 else "",
            }
            base[name] = extract(raw, params, parent)
            decisions[name] = raw
            parent = name
    return base, decisions


def plan(base, raw, **kwargs):
    from src.study.priced_replies import reply_plan

    return reply_plan(
        base, lambda node: raw[next(k for k in raw if base[k] is node)], **kwargs
    )


def test_existing_street_sources_have_exact_parents_and_distinct_prices():
    from src.study.priced_replies import opening_pairs

    folder = Path(__file__).parents[1] / "cloudflare/study"
    base = _reader_sources(folder, SELECT_INPUTS)
    pairs = list(opening_pairs(base))
    assert len([p for p in pairs if not base[p[0]]["line"][1]]) == 156
    assert ("xr-9c", "xr-9c-X") in pairs
    assert ("f80-co-btn-7d6c5c-9c", None) in pairs
    assert sum(bool(k) for p in pairs for k in p) == 352


def test_primary_uses_solver_order_but_weight_is_conditional_on_both_hands():
    base, raw = sample()
    picks, closed = plan(base, raw)
    assert not closed
    lead = {x.code: x for x in picks if x.node["parent"] == "c30-LJ-Ks7s2s"}
    # AhQh has 60% of the single-seat range but blocks 90% of the opposing hands.
    assert lead["R1.9"].primary and lead["R1.9"].tier == "high"
    assert not lead["R3.15"].primary and lead["R3.15"].tier == "cross"
    assert lead["R1.9"].weight == pytest.approx(0.6 * 0.1 * 0.9 / 0.46)
    assert lead["R3.15"].weight == pytest.approx(0.4 * 0.9 / 0.46)
    after = next(x for x in picks if x.node["parent"] == "c30-LJ-Ks7s2s-X")
    assert after.weight == pytest.approx(0.1 * 0.9 * 0.4 * 0.9 / 0.46)
    assert after.node["line"][1:] == ["X-R1.9", ""]
    assert after.node["pot"] == 7.6


@pytest.mark.parametrize("chance,tier", [(0.03, "mid"), (0.009, "rare")])
def test_frequency_breaks_use_the_unrounded_street_path(chance, tier):
    base, raw = sample(check=chance)
    picks, _ = plan(base, raw)
    checked = next(x for x in picks if x.node["parent"].endswith("-X"))
    assert checked.tier == tier and not checked.thin


def test_all_thin_and_dead_paths_are_not_eligible_to_fetch():
    base, raw = sample(check=0.001)
    picks, _ = plan(base, raw)
    checked = next(x for x in picks if x.node["parent"].endswith("-X"))
    assert checked.thin == "responder"
    base, raw = sample(check=1)
    picks, closed = plan(base, raw)
    assert not picks and set(closed) == set(raw)
    with pytest.raises(ValueError):
        plan(base, raw, prices=["c30-LJ-Ks7s2s=R1.9"])


def test_explicit_price_requires_an_exact_code_and_known_parent():
    base, raw = sample()
    for bad in ["c30-LJ-Ks7s2s=X", "missing=R1.9", "c30-LJ-Ks7s2s=R1.90", "defend=C"]:
        with pytest.raises(ValueError):
            plan(base, raw, prices=[bad])
    code = "c30-LJ-Ks7s2s=R3.15"
    picks, _ = plan(base, raw, tiers=["cross"], prices=[code, code])
    assert [p.key for p in picks] == ["c30-LJ-Ks7s2s-vs-R3p15"]


@pytest.mark.parametrize("turn", [False, True])
def test_bet_and_shove_select_the_exact_reply_on_the_same_street(turn):
    from src.study.priced_replies import verify_reply

    base, raw = sample(shove=True, turn=turn)
    board = "Ks7s2s5h" if turn else "Ks7s2s"
    parent = "c30-LJ-" + board + "-X"
    picks, _ = plan(base, raw, prices=[parent + "=RAI"])
    (quote,) = picks
    assert quote.node["pot"] == 33.6 and quote.node["actor"] == "BB"
    child = raw_node("X-RAI", board=board, shove=True)
    verified = verify_reply(quote, child, raw[parent])
    assert verified["line"][1:] == (["X-X", "X-RAI"] if turn else ["X-RAI", ""])
    assert [a["code"] for a in verified["actions"]] == ["F", "C"]
    assert verified["parent"] == parent


@pytest.mark.parametrize(
    "bad",
    [
        "price",
        "responder",
        "bettor",
        "parent_price",
        "call",
        "check",
        "actor",
        "public_cards",
        "wrong_stack",
        "pot",
        "multiway",
        "wrong_seat",
        "next",
        "warning",
        "substitute",
        "tournament",
        "zero",
        "mixed",
    ],
)
def test_changed_decision_never_validates(bad):
    from src.study.priced_replies import verify_reply

    base, raw = sample()
    parent = "c30-LJ-Ks7s2s-X"
    picks, _ = plan(base, raw, prices=[parent + "=R1.9"])
    previous = raw[parent]
    reply = raw_node("X-R1.9")
    game = reply["game"]
    if bad == "price":
        game["players"][2]["chips_on_table"] = 2
    if bad == "responder":
        reply["players_info"][0]["range"][combo_index_for_hand("AhQh")] = 0.005
    if bad == "bettor":
        reply["players_info"][1]["range"][combo_index_for_hand("Ah2d")] = 0.95
    if bad == "parent_price":
        previous["action_solutions"][1]["action"]["betsize"] = "2"
    if bad == "call":
        reply["action_solutions"][1]["action"]["betsize"] = "2"
    if bad == "check":
        reply["action_solutions"][0]["action"]["code"] = "X"
    if bad == "actor":
        game["active_position"] = "LJ"
    if bad == "public_cards":
        game["board"] = "Ad6s2h"
    if bad == "wrong_stack":
        game["players"][2]["current_stack"] = "8"
    if bad == "pot":
        game["pot"] = 7.5
    if bad == "multiway":
        game["players"][0]["is_folded"] = False
    if bad == "wrong_seat":
        reply["action_solutions"][0]["action"]["position"] = "LJ"
    if bad == "next":
        reply["action_solutions"][2]["action"]["next_position"] = "BB"
    if bad == "warning":
        reply["warning"] = "ZERO_RANGE"
    if bad == "substitute":
        game["is_hand_spot_substitute"] = True
    if bad == "tournament":
        reply["players_info"][1]["tournament_evs_converter"] = {}
    if bad == "zero":
        reply["players_info"][0]["range"] = [0] * 1326
    if bad == "mixed":
        reply["action_solutions"][0]["total_frequency"] += 0.05
        reply["action_solutions"][1]["total_frequency"] -= 0.05
    with pytest.raises(ValueError):
        verify_reply(picks[0], reply, previous)


@pytest.fixture
def files(tmp_path):
    folder = tmp_path / "study"
    folder.mkdir()
    cache = tmp_path / "cache"
    cache.mkdir()
    stage = tmp_path / "private"
    base, raw = sample()
    for name in (
        "nodes", "fourbet", "foundations", "family-points", "selected-flops", "duels", "blinds"
    ):
        (folder / f"{name}.json").write_text(json.dumps(base if name == "nodes" else {}))
    for key, answer in raw.items():
        _cache_path(cache, postflop_params(base[key])).write_text(
            json.dumps({"is_null": False, "response": answer})
        )
    args = [
        "--study-dir",
        str(folder),
        "--cache-dir",
        str(cache),
        "--stage-dir",
        str(stage),
    ]
    return args, cache, stage, folder / "priced-replies.json"


@pytest.mark.e2e
def test_fill_budget_resume_and_offline_export_only_new_verified_prices(files, capsys):
    from scripts.study_priced_replies import main

    args, cache, stage, output = files
    selected = ["--price", "c30-LJ-Ks7s2s-X=R3.15", "--tier", "high"]
    attempts = []
    waits = []

    def source(params):
        attempts.append(params)
        return raw_node(params["flop_actions"])

    def run(extra):
        main(args + selected + extra, provider=lambda: source, wait=waits.append)

    run(["--details"])
    assert "R3.15" in capsys.readouterr().out
    assert not attempts and not stage.exists()
    run(["--fill", "--limit", "1"])
    assert [p["flop_actions"] for p in attempts] == ["X-R3.15"]
    assert not output.exists()
    run(["--fill", "--limit", "2"])
    assert {p["flop_actions"] for p in attempts} == {"R1.9", "X-R1.9", "X-R3.15"}
    assert len(attempts) == 3 and waits[-1] >= 20
    assert not output.exists()
    for p in attempts:
        saved = _cache_path(cache, p)
        assert saved.exists() and saved.stat().st_mode & 0o077 == 0
    main(args + ["--output", str(output)], provider=lambda: pytest.fail("online"))
    exported = json.loads(output.read_text())
    assert len(exported) == 3
    pinned = exported["c30-LJ-Ks7s2s-X-vs-R3p15"]
    assert pinned["parent"] == "c30-LJ-Ks7s2s-X"
    assert pinned["line"][1] == "X-R3.15"
    assert "private-source-only" not in output.read_text()
    assert "private-source-only" not in (stage / "progress.json").read_text()
    # A later turn may depend on a generated price. Pricing the original
    # collection again must not traverse the downstream file or need its cache.
    later, _ = sample(turn=True)
    turn = dict(later["c30-LJ-Ks7s2s5h"], parent=pinned["parent"] + "-vs-R3p15")
    turn["line"][1] = "X-R3.15-C"
    (output.parent / "turn-followups.json").write_text(json.dumps({"later": turn}))
    main(args + ["--output", str(output)], provider=lambda: pytest.fail("online"))
    assert json.loads(output.read_text()) == exported
    run(["--fill", "--limit", "1"])
    assert len(attempts) == 3


@pytest.mark.integration
def test_invalid_live_reply_kept_privately_with_reason_and_never_published(
    files, capsys
):
    from scripts.study_priced_replies import main

    args, cache, stage, output = files
    bad = raw_node("R1.9")
    bad["warning"] = "ZERO_RANGE"
    with pytest.raises(ValueError):
        main(
            args + ["--tier", "high", "--fill", "--limit", "2"],
            provider=lambda: lambda _: bad,
        )
    assert len(list(cache.glob("*.json"))) == 2 and not output.exists()
    (path,) = (stage / "rejected").glob("*.json")
    assert path.stat().st_mode & 0o077 == 0
    failure = json.loads(path.read_text())
    assert failure["response"] == bad and failure["reason"]
    assert failure["params"]["board"] == "Ks7s2s"
    assert json.loads((stage / "progress.json").read_text())["status"] == "rejected"
    assert "private-source-only" not in capsys.readouterr().out


@pytest.mark.integration
def test_throttled_batch_preserves_the_pending_price(files, monkeypatch):
    from types import SimpleNamespace

    from scripts import study_family_points
    from scripts.study_priced_replies import main

    monkeypatch.setattr(study_family_points, "time", SimpleNamespace(time=lambda: 1000))
    args, cache, stage, _ = files
    waits = []
    calls = []

    def source(query):
        calls.append(query)
        if len(calls) == 1:
            r = Response()
            r.status_code = 429
            r.headers["Retry-After"] = "68"
            raise HTTPError(response=r)
        return raw_node(query["flop_actions"])

    for _ in range(2):
        main(
            args + ["--tier", "cross", "--fill", "--limit", "1"],
            provider=lambda: source,
            wait=waits.append,
        )
    assert len(calls) == 2 and calls[0] == calls[1]
    assert waits == [68]
    assert len(list(cache.glob("*.json"))) == 3
    assert json.loads((stage / "progress.json").read_text())["attempts"] == 2


@pytest.mark.parametrize(
    "extra",
    [
        ["--fill", "--limit", "1"],
        ["--fil", "--tier", "high", "--limit", "1"],
        ["--fill", "--tier", "high"],
        ["--price", "c30-LJ-Ks7s2s=RAI", "--limit", "1"],
        ["--tier", "mid", "--fill", "--limit", "1", "--interval", "4"],
        ["--tier", "high", "--fill", "--limit", "1", "--interval", "19"],
        ["--tier", "alternate", "--fill", "--limit", "1", "--interval", "19"],
        ["--min-weight", "0.1", "--fill", "--limit", "1"],
        ["--min-weight", "-0.1"],
        ["--min-weight", "1.01"],
        ["--min-weight", "nan"],
        ["--min-weight", "inf"],
    ],
)
def test_no_implicit_online_scopes_or_unpaced_requests(files, extra):
    from scripts.study_priced_replies import main

    with pytest.raises(SystemExit):
        main(files[0] + extra, provider=lambda: pytest.fail("online"))


@pytest.mark.integration
def test_invalid_cached_child_aborts_before_any_request_and_preserves_export(files):
    from scripts.study_priced_replies import main

    args, cache, _, output = files
    base, _ = sample()
    p = dict(postflop_params(base["c30-LJ-Ks7s2s"]), flop_actions="R1.9")
    target = _cache_path(cache, p)
    target.write_text(json.dumps({"is_null": True}))
    with pytest.raises(ValueError):
        main(
            args + ["--tier", "high", "--fill", "--limit", "1"],
            provider=lambda: pytest.fail("online"),
        )
    target.unlink()
    output.write_text('{"missing": {}}')
    with pytest.raises(ValueError):
        main(args + ["--output", str(output)])
    assert json.loads(output.read_text()) == {"missing": {}}


def test_legacy_price_reuses_its_published_reader_id_and_detects_duplicate_sources():
    base, raw = sample()
    name = "c30-LJ-Ks7s2s"
    query = dict(postflop_params(base[name]), flop_actions="R1.9")
    base["legacy"] = extract(raw_node("R1.9"), query, name)
    entries, _ = plan(base, raw, prices=[name + "=R1.9"])
    assert len(entries) == 1 and entries[0].published and entries[0].key == "legacy"
    with pytest.raises(ValueError):
        plan(dict(base, clone=base["legacy"]), raw)


@pytest.mark.parametrize("change", ["flop", "turn", "parent", "gametype"])
def test_turn_is_not_authorised_by_a_different_flop_history(change):
    base, raw = sample(turn=True)
    n = base["c30-LJ-Ks7s2s5h"]
    if change == "flop":
        n["line"][1] = "X-R1.9-C"
    if change == "turn":
        n["board"] = "Ks7s2s7s"
    if change == "parent":
        n["parent"] = "c30-LJ-Ks7s2s"
    if change == "gametype":
        n["gametype"] = "MTTGeneralICM"
    with pytest.raises(ValueError):
        plan(base, raw)


@pytest.mark.integration
def test_previously_exported_prices_must_replay_before_fetch_even_when_registered(
    files,
):
    from scripts import study_priced_replies as cli

    args, cache, _, output = files
    # A publishing job starts with no generated file and may register it later.
    name = "c30-LJ-Ks7s2s"

    def fill(code):
        cli.main(
            args + ["--price", code, "--fill", "--limit", "1"],
            provider=lambda: lambda p: raw_node(p["flop_actions"]),
            wait=lambda _: None,
        )

    def export():
        cli.main(
            args + ["--output", str(output)], provider=lambda: pytest.fail("offline")
        )
        return json.loads(output.read_text())

    fill(name + "=R1.9")
    first = export()
    assert len(first) == 1
    assert list(first) == [name + "-vs-R1p9"]
    fill(name + "-X=R3.15")
    updated = export()
    assert len(updated) == 2 and first.items() <= updated.items()
    assert export() == updated
    _cache_path(cache, postflop_params(next(iter(first.values())))).unlink()
    with pytest.raises(ValueError):
        cli.main(
            args + ["--tier", "high", "--fill", "--limit", "2"],
            provider=lambda: pytest.fail("cannot replace published data"),
            wait=lambda _: None,
        )
    assert json.loads(output.read_text()) == updated


def test_price_replay_rechecks_the_actual_parent_before_accepting_the_child():
    from src.study.priced_replies import verify_reply

    base, raw = sample()
    name = "c30-LJ-Ks7s2s"
    picks, _ = plan(base, raw, prices=[name + "=R1.9"])
    raw[name]["warning"] = "wrong game"
    with pytest.raises(ValueError):
        verify_reply(picks[0], raw_node("R1.9"), raw[name])


def test_all_thin_bettor_and_empty_price_does_not_leak_larger_sizing():
    base, raw = sample(check=0.999)
    entries, _ = plan(base, raw)
    assert {q.thin for q in entries} == {"bettor"}
    with pytest.raises(ValueError):
        plan(base, raw, prices=["c30-LJ-Ks7s2s=R2"])


@pytest.mark.integration
def test_auth_failure_is_not_retried_or_treated_as_a_cache_miss(files):
    from scripts.study_priced_replies import main

    args, cache, stage, _ = files
    calls = []

    def denied(params):
        calls.append(params)
        response = Response()
        response.status_code = 401
        raise HTTPError("private header", response=response)

    with pytest.raises(RuntimeError, match="401") as error:
        main(
            args + ["--tier", "high", "--fill", "--limit", "3"],
            provider=lambda: denied,
            wait=lambda _: pytest.fail("no retry"),
        )
    assert len(calls) == 1
    assert len(list(cache.glob("*.json"))) == 2
    assert "private header" not in str(error.value)
    assert "private header" not in (stage / "progress.json").read_text()


def test_mismatched_pricing_stage_rejects_a_previous_unrelated_bet():
    from src.study.priced_replies import verify_reply

    base, raw = sample()
    parent = "c30-LJ-Ks7s2s-X"
    (quote,) = plan(base, raw, prices=[parent + "=R1.9"])[0]
    wrong = raw_node("X-R3.15")
    with pytest.raises(ValueError):
        verify_reply(quote, wrong, raw[parent])


@pytest.mark.integration
def test_an_explicit_price_can_start_from_a_separate_selected_flop(files, capsys):
    """The flop export is independent of the fixed family representatives."""
    from scripts.study_priced_replies import main

    args, _, _, output = files
    reader = output.parent
    target = reader / "selected-flops.json"
    nodes = reader / "nodes.json"
    base = json.loads(nodes.read_text())
    named = {key: base.pop(key) for key in list(base) if base[key]["board"]}
    target.write_text(json.dumps(named))
    nodes.write_text(json.dumps(base))
    pick = "c30-LJ-Ks7s2s-X=R3.15"
    choice = [*args, "--price", pick]

    def offline():
        pytest.fail("unexpected bootstrap")

    main([*choice, "--details"], provider=offline)
    out = capsys.readouterr().out
    assert pick in out and "1 missing" in out and not output.exists()
    shots = []

    def fake(query):
        shots.append(query["flop_actions"])
        return raw_node(query["flop_actions"])

    main([*choice, "--fill", "--limit", "1"], provider=lambda: fake)
    assert shots == ["X-R3.15"]
    main([*choice, "--output", str(output)], provider=offline)
    child = json.loads(output.read_text())["c30-LJ-Ks7s2s-X-vs-R3p15"]
    assert child["parent"] == pick.split("=")[0] and child["line"][1] == "X-R3.15"
    nodes.write_text(json.dumps({**base, **named}))
    with pytest.raises(ValueError):
        main(choice, provider=offline)


def test_rare_bet_replay_preserves_subthreshold_opponent_without_inventing_reach():
    from src.study.equity import build_equity
    from src.study.priced_replies import verify_reply

    base, raw = sample(check=0.999)
    name = "c30-LJ-Ks7s2s"
    (quote,), _ = plan(base, raw, prices=[name + "=R1.9"])
    assert quote.thin == "bettor"
    after = raw_node("R1.9", check=0.999)
    node = verify_reply(quote, after, raw[name])
    assert node["actor"] == "LJ"
    replay = build_equity({"reader": {quote.key: node}}, lambda **_: after)
    (row,) = replay["equity"][quote.key]["players"]["BB"]["rows"]
    assert row[:2] == ["AhQh", 50]
    assert row[2] == pytest.approx(0.06)

    wrong_size = raw_node("R1.9", check=0.998)
    with pytest.raises(ValueError):
        verify_reply(quote, wrong_size, raw[name])
