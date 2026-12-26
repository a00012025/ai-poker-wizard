"""A local two-seat batch. Nothing in these fixtures depends on an owner or cache."""

import json
from copy import deepcopy
from itertools import combinations
from pathlib import Path

import pytest

from src.gtow.solution_url import build_solution_url
from src.hands.position_constants import POSITION_ORDER
from src.post_session.aggregate_report import _flop_key
from src.study.flops import family

STUDY = Path(__file__).resolve().parents[1] / "cloudflare" / "study"
LINE = dict(
    depth=30,
    opener="CO",
    defender="BTN",
    pot="SRP",
    line="F-F-F-F-R2.1-C-F-F",
    potBb=6.7,
    gametype="MTTGeneral",
)


@pytest.fixture(scope="module")
def tables():
    # Both real preflop branches use the same seats, stack and opening price.
    keys = ["c30-CO", "d30-CO-BTN-2", "d30-CO-BTN-3"]
    return {
        key: n
        for path in ("duels", "depths", "nodes", "blinds")
        for key, n in json.loads((STUDY / f"{path}.json").read_text()).items()
        if key in keys
    }


@pytest.fixture(scope="module")
def boards():
    catalog = {}
    cards = [r + s for r in "23456789TJQKA" for s in "cdhs"]
    for flop in combinations(cards, 3):
        board = "".join(flop)
        catalog.setdefault(_flop_key(board), board)
    assert len(catalog) == 1755
    return list(catalog.values())


@pytest.mark.parametrize("seat",["CO","BTN"])
def test_complete_action_grid_without_player_values_is_not_a_full_report(boards,seat):
    from src.study.matchup_replay import verified_side

    sample = proof(boards, 1)
    row = sample["response"]["solutions"][0]
    next(p for p in row["player_solutions"] if p["position"] == seat).update(
        ev=None, eq=None, eqr=None
    )
    sample["result"] = {"status": "incomplete"}
    assert verified_side(LINE, 1, sample) == {"actor": "BTN", "status": "incomplete"}


def game_point(checked, line):
    seats = ("BB", "BTN") if line["defender"] == "BB" else ("CO", "BTN")
    actor, other = seats[checked], seats[1 - checked]
    pot = line["potBb"]
    depth = line["depth"]
    behind = depth - max(
        float(a[1:]) for a in line["line"].split("-") if a.startswith("R")
    )
    street = dict(type="FLOP", start_pot=pot, end_pot=pot)
    role = {seats[0]: "OOP", seats[1]: "IP"}
    players = [
        dict(position=p, relative_position=role[p], is_hero=p == actor, profile=None)
        for p in seats
    ]
    table = [
        dict(
            position=p,
            relative_postflop_position=role.get(p),
            stack=str(depth + 0.125),
            current_stack=behind
            if p in seats
            else depth - {"SB": 0.5, "BB": 1}.get(p, 0),
            chips_on_table="0",
            is_dealer=p == "BTN",
            is_folded=p not in seats,
            is_active=p == actor,
            is_hero=False,
            bounty=None,
            bounty_in_bb=None,
            hand=None,
        )
        for p in POSITION_ORDER
    ]
    game = dict(
        players=table,
        current_street=street,
        board="AhKsQd",
        active_position=actor,
        pot=pot,
        pot_odds=None,
    )
    codes = ("X", "RAI" if checked else "R1.5")
    menu = []
    for i, code in enumerate(codes):
        action = dict(
            code=code,
            position=actor,
            next_position=other,
            type="RAISE" if i else "CHECK",
            betsize=(behind if checked else 1.5) if i else 0,
            allin=code == "RAI",
            next_street=bool(checked and not i),
            is_hand_end=False,
            is_showdown=False,
        )
        menu.append(
            dict(
                action=action,
                next_position=other,
                selected=False,
                is_solution_end=False,
            )
        )
    point = dict(
        game=game,
        available_actions=menu,
        custom_solution_id=None,
        is_edited=False,
        is_node_locked=False,
        forced_fold=False,
        merged_actions=[],
        preset_action_code="X",
    )
    return point, players


def proof(boards, checked=0, line=LINE):
    """Bet exactly the 1,144 monotone flops OOP, the complement IP."""
    point, players = game_point(checked, line)
    actor = point["game"]["active_position"]
    codes = [a["action"]["code"] for a in point["available_actions"]]
    pot = line["potBb"]
    values = [dict(position=p["position"], ev=pot / 2, eq=0.5, eqr=1) for p in players]
    frequency = 1 - 1144 / 22100 if checked else 1144 / 22100
    totals = [
        dict(action_code=code, frequency=round(f, 6), solved_action_count=1755)
        for code, f in zip(codes, (1 - frequency, frequency))
    ]
    rows, groups = [], {}
    for board in boards:
        mono = len(set(board[1::2])) == 1
        bet = int(mono != bool(checked))
        actions = [
            dict(action_code=code, frequency=int(i == bet))
            for i, code in enumerate(codes)
        ]
        rows.append(
            dict(
                name=board,
                ratio=None,
                action_solutions=actions,
                player_solutions=[dict(p) for p in values],
            )
        )
        groups.setdefault(
            family(board),
            dict(
                bet=bet * 100,
                small=0 if checked else bet * 100,
                ev=pot / 2,
                eq=50,
                board=board,
                exampleBet=bet * 100,
            ),
        )
    groups["all"] = dict(
        bet=94.82 if checked else 5.18,
        small=0 if checked else 5.18,
        ev=pot / 2,
        eq=50,
        board=boards[0],
        exampleBet=100 if checked else 0,
    )
    raw = dict(
        status="done",
        game_point=point,
        players=players,
        solutions=rows,
        player_totals=values,
        action_totals=totals,
        filtered_ratio=1,
        filtered_player_totals=deepcopy(values),
        filtered_action_totals=deepcopy(totals),
        custom_tree_id=None,
        solved_board_count=None,
        total_board_count=None,
    )
    params = dict(
        gametype=line["gametype"],
        depth=line["depth"] + 0.125,
        stacks="",
        preflop_actions=line["line"],
        flop_actions="X" if checked else "",
        turn_actions="",
        river_actions="",
        limit=99999,
        offset=0,
    )
    url = build_solution_url(
        dict(params, history_spot=len(line["line"].split("-")) + checked), "BOARD"
    )
    return dict(
        line=dict(line),
        actor=actor,
        params=params,
        response=raw,
        result=dict(url=url, groups=groups),
    )


@pytest.fixture(scope="module")
def batch(boards):
    old = next(
        m
        for m in json.loads((STUDY / "matchups.json").read_text())
        if (m["depth"], m["pot"], m["opener"], m["defender"])
        == (30, "3bet", "CO", "BTN")
    )
    old["ip"] = {"actor": "BTN", "status": "incomplete"}
    line = {k: old[k] for k in LINE}
    return (
        [[LINE, 0], [LINE, 1], [line, 1]],
        [old],
        {1: proof(boards), 2: proof(boards, 1), 3: proof(boards, 1, line)},
    )


def test_recompute_both_roles_and_only_repair_the_old_ip(batch, tables):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    rows, pending = replay(jobs, base, tables, files.get)
    assert not pending and len(rows) == 2
    assert rows[0] == {**base[0], "ip": {"actor": "BTN", **files[3]["result"]}}
    assert base[0]["ip"]["status"] == "incomplete"
    assert rows[1] == {
        **LINE,
        "oop": {"actor": "CO", **files[1]["result"]},
        "ip": {"actor": "BTN", **files[2]["result"]},
    }
    assert len(rows[1]["oop"]["groups"]) == 14
    assert rows[1]["oop"]["groups"]["all"]["bet"] == 5.18
    assert rows[1]["ip"]["groups"]["all"]["small"] == 0


def test_only_verified_individual_sides_are_available_for_local_analysis(batch, tables):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    seen = []

    def inspect(line, checked, raw):
        seen.append((line["pot"], checked, len(raw["solutions"])))

    missing = dict(files[2], response=None, result={"status": "no_solution"})
    replay(jobs, base, tables, {**files, 2: missing}.get, on_verified=inspect)
    assert seen == [("SRP", 0, 1755), ("3bet", 1, 1755)]
    bad = deepcopy(files[1])
    for field in ("filtered_player_totals", "player_totals"):
        bad["response"][field][0]["eq"] = 0.51
    with pytest.raises(ValueError):
        replay(jobs, base, tables, {1: bad}.get, on_verified=inspect)
    assert len(seen) == 2


def test_changed_footer_does_not_pass_even_if_it_still_sums_to_one(batch, tables):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    bad = deepcopy(files[1])
    for field in ("filtered_action_totals", "action_totals"):
        bad["response"][field][0]["frequency"] += 0.0001
        bad["response"][field][1]["frequency"] -= 0.0001
    with pytest.raises(ValueError, match="001"):
        replay(jobs, base, tables, {1: bad}.get)


@pytest.mark.parametrize("absent", [1, 2, 3])
def test_never_publish_a_half_pair_or_remove_an_unfinished_repair(
    batch, tables, absent
):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    present = {k: v for k, v in files.items() if k != absent}
    rows, pending = replay(jobs, base, tables, present.get)
    assert pending == {absent: "missing"}
    assert len(rows) == (2 if absent == 3 else 1)
    assert ("groups" in rows[0]["ip"]) == (absent != 3)


@pytest.mark.parametrize("status", ["incomplete", "no_solution"])
def test_unsolved_report_is_diagnostic_even_when_the_other_side_is_complete(
    batch, tables, status
):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    raw = files[2]["response"]
    response = (
        dict(raw, solutions=raw["solutions"][:-1]) if status == "incomplete" else None
    )
    files = {**files, 2: dict(files[2], response=response, result=dict(status=status))}
    rows, pending = replay(jobs, base, tables, files.get)
    assert len(rows) == 1
    assert pending == {2: status}


def test_equivalent_suit_renaming_cannot_replace_a_distinct_flop(batch, tables):
    # Unique strings, same size, family, weight and strategy. collect alone accepts it.
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    data = deepcopy(files[1])
    rows = data["response"]["solutions"]
    assert rows[0]["name"] == "2c2d2h"
    next(r for r in rows if r["name"] == "3c3d3h")["name"] = "2c2d2s"
    with pytest.raises(ValueError, match="001"):
        replay(jobs, base, tables, {1: data}.get)


@pytest.mark.parametrize(
    "path,value",
    [
        ("actor", "BTN"),
        ("line.gametype", "MTTMRonlyGeneral"),
        ("params.flop_actions", "X"),
        ("params.depth", 30),
        ("params.stacks", "extra"),
        ("params.preflop_actions", "F-F-F-F-R2-C-F-F"),
        ("params.offset", 1),
        ("params.limit", 1755),
        ("result.groups.mono.bet", 99.99),
        ("result.url", "private-sentinel"),
        ("response.custom_tree_id", 1),
        ("response.filtered_ratio", 0.5),
        ("response.solved_board_count", 1754),
        ("response.total_board_count", 3000),
        ("response.players.0.relative_position", "IP"),
        ("response.players.1.position", "BB"),
        ("response.game_point.is_node_locked", True),
        ("response.game_point.game.current_street.start_pot", 6.71),
        ("response.game_point.game.pot", "6.7001"),
        ("response.game_point.game.players.7.current_stack", "30"),
        ("response.game_point.game.players.6.is_folded", False),
        ("response.game_point.game.players.4.stack", 30),
        ("response.game_point.available_actions.1.action.betsize", 1.6),
        ("response.game_point.available_actions.1.action.next_position", "SB"),
        ("response.game_point.available_actions.1.action.allin", True),
        ("response.solutions.1.name", "2c2c2c"),
        ("response.solutions.1.player_solutions.1.eq", 0.55),
        ("response.solutions.1.player_solutions.0.ev", float("nan")),
        ("response.solutions.1.player_solutions.1.position", "CO"),
        ("response.solutions.1.action_solutions.1.action_code", "X"),
        ("response.solutions.1.action_solutions.1.frequency", -0.00001),
        ("response.action_totals.0.solved_action_count", 1754),
    ],
)
def test_reject_corruption_even_in_a_lone_half(batch, tables, path, value):
    from src.study.matchup_replay import replay

    jobs, base, files = batch
    data = deepcopy(files[1])
    target = data
    *keys, field = path.split(".")
    for key in keys:
        target = target[int(key) if key.isdigit() else key]
    target[field] = value
    with pytest.raises(ValueError, match="001") as exc:
        replay(jobs, base, tables, {1: data}.get)
    assert "private-sentinel" not in str(exc.value)


@pytest.mark.parametrize(
    "corrupt",
    ["short", "flip", "duplicate", "repair", "raise", "parent", "tree", "price"],
)
def test_require_exact_reachable_worklist_before_accepting_proof(
    batch, tables, corrupt
):
    from src.study.matchup_replay import replay

    jobs, base, _ = deepcopy(batch)
    nodes = deepcopy(tables)
    if corrupt == "short":
        jobs.pop()
    elif corrupt == "flip":
        jobs[0], jobs[1] = jobs[1], jobs[0]
    elif corrupt == "duplicate":
        jobs[0:0] = jobs[:2]
    elif corrupt == "repair":
        base[0]["ip"]["status"] = "no_solution"
    elif corrupt == "raise":
        jobs[0][0]["line"] = "F-F-F-F-R2-C-F-F"
    elif corrupt == "parent":
        nodes["d30-CO-BTN-3"]["parent"] = "c30-CO"
    elif corrupt == "tree":
        jobs[0][0]["gametype"] = "MTTMRonlyGeneral"
    else:
        jobs[0][0]["potBb"] = 6.5
    with pytest.raises(ValueError):
        replay(jobs, base, nodes, {}.get)


@pytest.fixture
def local_replay(batch, tables, tmp_path, monkeypatch):
    jobs, base, files = batch
    monkeypatch.chdir(tmp_path)
    cache = tmp_path / "private"
    cache.mkdir()
    study = tmp_path / "cloudflare/study"
    study.mkdir(parents=True)
    for name in ("duels", "nodes", "depths", "blinds"):
        (study / f"{name}.json").write_text(
            json.dumps(tables if name == "duels" else {})
        )
    initial = study / "matchups.json"
    initial.write_text(json.dumps(base))
    (cache / "worklist.json").write_text(json.dumps(jobs))
    (cache / "001.json").write_text(json.dumps(files[1]))
    output = tmp_path / "preview.json"
    args = ["--replay-dir", str(cache), "--output", str(output)]
    return cache, initial, output, args


@pytest.mark.integration
def test_cli_reentry_verification_and_refusal_preserve_private_sources(
    batch, local_replay, capsys
):
    from scripts.study_matchup_replay import main

    _, base, files = batch
    cache, initial, output, args = local_replay
    main(args)
    assert json.loads(output.read_text()) == base
    assert "missing" in capsys.readouterr().out
    with pytest.raises(SystemExit):
        main(args + ["--require-complete"])
    for i in (2, 3):
        (cache / f"{i:03d}.json").write_text(json.dumps(files[i]))
    with pytest.raises(SystemExit):
        main(args + ["--verify"])
    assert json.loads(output.read_text()) == base
    main(args)
    main(args + ["--verify", "--require-complete"])
    result = json.loads(output.read_text())
    assert len(result) == 2 and "groups" in result[0]["ip"]
    assert set(result[1]["oop"]) == {"url", "actor", "groups"}
    (cache / "002.json").unlink()
    with pytest.raises(SystemExit):
        main(args)
    assert json.loads(output.read_text()) == result
    (cache / "002.json").write_text(json.dumps(files[2]))
    result[0]["oop"]["groups"]["all"]["bet"] += 1
    tampered = json.dumps(result)
    output.write_text(tampered)
    for extra in (
        [],
        ["--verify"],
        ["--output", str(cache / "new.json")],
        ["--output", str(initial)],
    ):
        with pytest.raises(SystemExit):
            main(args + extra)
    assert output.read_text() == tampered
    assert json.loads(initial.read_text()) == base and not (cache / "new.json").exists()
    assert json.loads((cache / "001.json").read_text()) == files[1]


@pytest.mark.integration
def test_spread_preview_only_publishes_complete_matches_and_guards_both_outputs(
    batch, local_replay, tmp_path
):
    from scripts.study_matchup_replay import main

    cache, initial, output, args = local_replay
    spread = tmp_path / "spread.json"
    both = args + ["--spread-output", str(spread)]
    main(both)
    assert json.loads(spread.read_text()) == {}
    original = output.read_bytes()
    for i in (2, 3):
        (cache / f"{i:03d}.json").write_text(json.dumps(batch[2][i]))
    for bad in (cache / "001.json", output, initial, tmp_path / "missing/other.json"):
        with pytest.raises(SystemExit):
            main(args + ["--spread-output", str(bad)])
        assert output.read_bytes() == original

    main(both + ["--require-complete"])
    main(both + ["--verify"])
    data = json.loads(spread.read_text())
    assert len(data) == 3
    data["30/SRP/CO/BTN/ip"]["mono"]["bins"][0] += 1
    spread.write_text(json.dumps(data))
    with pytest.raises(SystemExit):
        main(both + ["--verify"])
    output.write_bytes(original)
    with pytest.raises(SystemExit):
        main(both)
    assert output.read_bytes() == original
    assert json.loads(spread.read_text()) == data


def test_only_published_pairs_and_repaired_roles_are_in_the_compact_spread(
    batch, tables
):
    from src.study.matchup_replay import replay
    from src.study.report_spread import SpreadBatch

    jobs, base, files = batch
    nodes = deepcopy(tables)
    for n in nodes.values():
        n["depth"] = float(n["depth"])  # live tables use 80.0, JS routes use 80
    batch = SpreadBatch()
    result, pending = replay(jobs, base, nodes, files.get, on_verified=batch.add)
    assert not pending
    spreads = batch.published(result)
    assert set(spreads) == {
        "30/SRP/CO/BTN/oop",
        "30/SRP/CO/BTN/ip",
        "30/3bet/CO/BTN/ip",
    }
    assert set(batch.published(result[:1])) == {"30/3bet/CO/BTN/ip"}
    for key, groups in spreads.items():
        assert (
            len(groups) == 13 and sum(sum(g["bins"]) for g in groups.values()) == 22100
        )
        for name, group in groups.items():
            pair = "/SRP/" in key
            assert set(group) == {"bins", "examples"} | ({"flow"} if pair else set())
            if pair:
                assert group["flow"] == {
                    "lead": 100 if name == "mono" else 0,
                    "ip": 0 if name == "mono" else 100,
                    "after": 0 if name == "mono" else 100,
                }
            assert len(group["bins"]) == 10 and len(group["examples"]) == 3
            for e in group["examples"]:
                assert set(e) == {"board", "bet", "eq", "small"} | (
                    {"other"} if pair else set()
                )
                if pair:
                    assert e["other"] == 100 - e["bet"]
            # OOP bets every mono, IP bets every non-mono. Most IP flops
            # would vanish if we required a positive OOP check frequency.
            index = 9 if (name == "mono") == key.endswith("/oop") else 0
            assert group["bins"][index] == sum(group["bins"]) > 0
        assert sum(groups["mono"]["bins"]) == 1144
    result[0]["ip"]["groups"]["mono"]["board"] = "different"
    with pytest.raises(ValueError):
        batch.published(result)


@pytest.mark.integration
def test_extra_depth_plan_and_replay_preserve_prior_spread_and_unfinished_ip(
    tmp_path, capsys, local_replay, boards
):
    from scripts.study_matchup_replay import main

    cache, base, preview, args = local_replay
    depths = json.loads((STUDY / "depths.json").read_text())
    nodes = {k: depths[k] for k in ("c40-BTN", "c40-BB-BTN", "c60-BTN", "c60-BB-BTN")}
    (base.parent / "depths.json").write_text(json.dumps(nodes))
    for name in ("branches", "continuations"):
        (base.parent / f"{name}.json").write_text("{}")
    previous = tmp_path / "spread-base.json"
    old = json.loads((STUDY / "matchups.json").read_text())
    groups = json.loads((STUDY / "report-spread.json").read_text())
    key = next(k for k in groups if k.startswith("20/"))
    prior = [m for m in old if m["depth"] == 20] + json.loads(base.read_text())
    base.write_text(json.dumps(prior))
    spread = tmp_path / "spread.json"
    main(["--depth-examples", "--plan"])
    worklist = cache / "worklist.json"
    jobs = json.loads(capsys.readouterr().out)
    assert len(jobs) == 4
    branch = base.parent / "branches.json"
    branch.write_text(json.dumps({"c40-BTN": {**nodes["c40-BTN"], "actions": []}}))
    with pytest.raises(SystemExit):
        main(["--depth-examples", "--plan"])
    branch.write_text("{}")
    worklist.write_text(json.dumps(jobs))
    (cache / "001.json").write_text(json.dumps(proof(boards, 0, jobs[0][0])))
    args += ["--depth-examples", "--spread-output", str(spread)]
    with pytest.raises(SystemExit):
        main(args)
    args += ["--spread-base", str(previous)]
    for invalid in (None, {key: {}}):
        previous.write_text(json.dumps(invalid))
        with pytest.raises(SystemExit):
            main(args)
    previous.write_text(json.dumps({key: groups[key]}))
    main(args)
    assert json.loads(preview.read_text()) == prior
    assert json.loads(spread.read_text()) == {key: groups[key]}
    (cache / "002.json").write_text(json.dumps(proof(boards, 1, jobs[1][0])))
    main(args)
    rows = json.loads(preview.read_text())
    assert rows[:-1] == prior
    assert (rows[-1]["oop"]["actor"], rows[-1]["ip"]["actor"]) == ("BB", "BTN")
    assert set(json.loads(spread.read_text())) == {
        key,
        "40/SRP/BTN/BB/oop",
        "40/SRP/BTN/BB/ip",
    }
    main(args + ["--verify"])
    with pytest.raises(SystemExit):
        main(args + ["--require-complete"])
    with pytest.raises(SystemExit):
        main(args + ["--output", str(previous)])
    worklist.write_text(json.dumps(jobs[2:] + jobs[:2]))
    with pytest.raises(SystemExit):
        main(args)
