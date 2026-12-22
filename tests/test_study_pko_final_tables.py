"""The PKO FT queue may extend only verified, native first-in trees."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

from scripts.study_final_tables import _options, _replay, main
from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER as SEATS
from src.solver.strategy import HAND_TO_169
from src.study.expand_tables import native_tables
from src.study.final_tables import FinalQueue, pairings
from src.study.pko_final_tables import PkoQueue, pko_matches
from tests.test_study_cold_actions import _response
from tests.test_study_final_tables import SOURCES_FT, opening, read

TREE = "MTTGeneral_ICMPKO8m1000PTFT"


@pytest.mark.integration
def test_native_pko_prices_and_remaining_actors_across_the_full_catalogue(tmp_path):
    output = tmp_path / "new.json"
    q, selected, pairs = _replay(_options(["--pko", "--output", str(output)]), None)
    assert not output.exists() and not pairs
    assert len(selected) == 40
    assert {s.status for s in q.schedule()} == {"existing"}
    assert len(list(q.schedule())) == 280
    for table, opener, offers, actors in (
        (17581, "BTN", ("R2", "R18"), ["SB", "BB"]),
        (17134, "SB", ("C", "R2", "R10"), ["BB"]),
        (17132, "HJ", ("R2", "R11"), ["CO", "BTN", "SB", "BB"]),
        (17142, "SB", ("C", "R2.5", "R17"), ["BB"]),
    ):
        tasks = [
            s.task for s in q.schedule(scope="defend", tables=[table], openers=[opener])
        ]
        assert len(tasks) == len(offers) * len(actors)
        assert {(task.actor, task.line, task.parent, task.tree) for task in tasks} == {
            (
                actor,
                "F-" * SEATS.index(opener) + price + "-F" * i,
                f"f{table}-{opener}",
                TREE,
            )
            for price in offers
            for i, actor in enumerate(actors)
        }
    assert next(q.schedule(tables=[17128])).id == "k17128-UTG"
    assert next(q.schedule(tables=[17138])).id == "k17138-UTG"


@pytest.fixture(scope="module")
def sample():
    group = next(g for g in read("solutions") if g["gametype"] == TREE)
    row = next(r for r in group["solutions"] if r["id"] == 17581)
    catalogue = [{**group, "solutions": [row]}]
    (table,) = native_tables(catalogue, [("1000", "PKO", 8, tuple(row["stacks"]))])
    base = {k: v for k, v in read("field-tables").items() if k.startswith("f17581-")}
    return catalogue, table, base


@pytest.mark.parametrize(
    "fault",
    ["remaining", "stage", "wrong_id", "mixed_table", "cut", "bounty", "wrong_parent"],
)
def test_pko_only_extends_trusted_complete_openers(sample, fault):
    catalogue, _, base = deepcopy(sample)
    group = catalogue[0]
    row = group["solutions"][0]
    btn = base["f17581-BTN"]
    if fault == "remaining":
        group["remaining"] = 9
    elif fault == "stage":
        group["stage"] = "PCT10"
    elif fault == "wrong_id":
        row["id"] = 17134
    elif fault == "mixed_table":
        row["stacks"].reverse()
    elif fault == "cut":
        del btn["hands"]["AA"]
    elif fault == "bounty":
        btn["bounties"][3] += 1
    else:
        btn["parent"] = "f17581-UTG"
    with pytest.raises(ValueError):
        PkoQueue(pko_matches(catalogue), base, published=())


def pko_reply(table, base, actor):
    raw = _response(
        table, actor, SEATS[:5] + (["SB"] if actor == "BB" else []), {"BTN": 2}
    )
    game = raw["game"]
    game.update(players_remaining=8, tournament_players=1000, game_mode_id=table.id)
    for p, value in zip(game["players"], base["f17581-BTN"]["bounties"], strict=True):
        p["bounty_in_bb"] = value
    return raw


@pytest.mark.parametrize(
    "fault",
    ["remaining", "mode_id", "bounty", "table", "price", "actor", "range", "parent"],
)
def test_pko_rejects_a_substituted_reply_before_any_write(sample, fault):
    catalogue, table, base = sample
    q = PkoQueue(pko_matches(catalogue), base, published=())
    task = next(q.schedule(scope="defend", openers=["BTN"])).task
    raw = pko_reply(table, base, "SB")
    game = raw["game"]
    if fault == "remaining":
        game["players_remaining"] = 9
    elif fault == "mode_id":
        game["game_mode_id"] = 17134
    elif fault == "bounty":
        game["players"][1]["bounty_in_bb"] += 1
    elif fault == "table":
        game["gametype"] = "MTTGeneral_ICM8m1000PTFT"
    elif fault == "price":
        game["players"][5]["chips_on_table"] = 2.5
    elif fault == "actor":
        game["active_position"] = "BB"
    elif fault == "range":
        raw["players_info"][0]["range"][0] = 0
    else:
        game["preflop_actions"] = "F-F-F-F-F-R18"
    with pytest.raises(ValueError):
        q.resolve(task, raw)
    assert not q.output and task.path not in q.index


@pytest.mark.integration
def test_pko_replay_and_regular_proofs_stay_independent(sample, tmp_path, monkeypatch):
    _, table, base = sample
    tournament = next(
        m.icm for m in pairings(read("solutions"), read("icm")) if m.icm.id == 19254
    )
    monkeypatch.chdir(tmp_path)
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    for file in SOURCES_FT:
        (folder / f"{file}.json").write_text("{}")
    (folder / "field-tables.json").write_text(json.dumps(base))
    groups = read("solutions")
    pko = next(g for g in groups if g["gametype"] == TREE)
    pko["solutions"] = [r for r in pko["solutions"] if r["id"] == table.id]
    (folder / "solutions.json").write_text(json.dumps(groups))
    (folder / "icm.json").write_text(json.dumps(read("icm")))

    cache = tmp_path / "cache"
    cache.mkdir()

    def cache_one(task, raw):
        path = cache / (_cache_key("spot_solution", task.params) + ".json")
        path.write_text(json.dumps({"response": raw, "is_null": False}))
        return path

    regular = ["--output", str(tmp_path / "regular.json"), "--cache-dir", str(cache)]
    cache_one(
        next(FinalQueue([tournament], {}).schedule()).task, opening(tournament, "UTG")
    )
    main(regular + ["--table", "19254", "--cache-only"])
    main(regular + ["--publish"])
    target = folder / "final-actions.json"
    previous = json.loads(target.read_bytes())
    assert list(previous) == ["ft-19254-UTG"]

    output = tmp_path / "pko.json"
    args = ["--pko", "--output", str(output), "--cache-dir", str(cache)]
    filters = ["--scope", "defend", "--table", "17581", "--opener", "BTN"]
    task = next(
        FinalQueue([table], base).schedule(scope="defend", openers=["BTN"])
    ).task
    hit = cache_one(task, pko_reply(table, base, "SB"))
    calls = []

    def provider(*, interval, stop_on_429):
        assert interval == 26 and stop_on_429

        def fetch(params):
            calls.append(params["preflop_actions"])
            if len(calls) == 2:
                raise RuntimeError("GTOW HTTP 429")
            return pko_reply(table, base, "BB")

        return fetch

    main(args + filters + ["--dry-run"], provider=provider)
    assert not output.exists() and not calls
    main(args + filters + ["--cache-only"], provider=provider)
    assert not calls
    hit.unlink()
    with pytest.raises(RuntimeError, match="429"):
        main(
            args + filters + ["--fill", "--limit", "3", "--interval", "26"],
            provider=provider,
        )
    assert calls == ["F-F-F-F-F-R2-F", "F-F-F-F-F-R18"]
    saved = json.loads(output.read_bytes())["new"]
    assert list(saved) == ["ft-17581-BTN-SB-R2", "ft-17581-BTN-BB-R2"]
    assert all(len(n["hands"]) == 169 for n in saved.values())
    assert json.loads(target.read_bytes()) == previous
    proof = output.with_suffix(".replays") / "ft-17581-BTN-SB-R2.json"
    record = json.loads(proof.read_bytes())
    proof.write_text(
        json.dumps(
            {
                **record,
                "params": {**record["params"], "preflop_actions": "F-F-F-F-F-R18"},
            }
        )
    )
    with pytest.raises(ValueError):
        main(args + ["--publish"])
    assert json.loads(target.read_bytes()) == previous
    proof.write_text(json.dumps(record))
    main(args + ["--publish"])
    assert json.loads(target.read_bytes()) == {**previous, **saved}
    main(regular + ["--verify"])
    main(regular + ["--publish"])
    main(args + ["--verify"])
    assert json.loads(target.read_bytes()) == {**previous, **saved}
    # Changing a single field must not move a published entry out of its queue.
    saved[task.id]["mode"] = "ICM"
    target.write_text(json.dumps({**previous, **saved}))
    with pytest.raises(ValueError):
        main(regular + ["--verify"])


@pytest.mark.parametrize("conditional", [True, False])
def test_explicit_limp_iso_return_keeps_both_seats_native_weights(sample, conditional):
    _, table, base = sample
    q = FinalQueue([table], base)
    task = next(q.schedule(scope="defend", openers=["SB"])).task
    name = "ft-17581-SB-BB-C-R3p5"
    with pytest.raises(ValueError):
        list(q.schedule(scope="return", decisions=[name]))

    def blind(actor, price):
        raw = _response(
            table,
            actor,
            SEATS[:6],
            {"SB": 1, "BB": 3.5 if actor == "SB" else 1},
            price=price,
        )
        for p, bounty in zip(
            raw["game"]["players"], base["f17581-SB"]["bounties"], strict=True
        ):
            p["bounty_in_bb"] = bounty
        return raw

    option = blind("BB", "R3.5")
    option["players_info"][0]["range"] = [0.9953] * 169
    check = option["action_solutions"][0]
    check["action"]["code"] = "X"
    if not conditional:
        check["strategy"] = [0.6953] * 169
    q.resolve(task, option)
    assert not list(q.schedule(scope="return"))
    (back,) = q.schedule(scope="return", decisions=[name])
    assert back.task.line == "F-F-F-F-F-F-C-R3.5"
    assert back.task.parent == task.id and back.via == "f17581-SB"
    reply = blind("SB", "C")
    weights = reply["players_info"][0]["range"]
    for hand, row in base["f17581-SB"]["hands"].items():
        weights[HAND_TO_169[hand]] = row["freq"][1]
    bb_mass = 0.3 * 0.9953 if conditional else 0.3
    info = {"player": {"position": "BB"}, "range": [bb_mass] * 169, "total_eq": None}
    reply["players_info"].append(info)
    info["range"][0] = 0.3 if conditional else 0.3 * 0.9953
    with pytest.raises(ValueError):
        q.resolve(back.task, reply)
    info["range"][0] = bb_mass
    result = q.resolve(back.task, reply)
    assert len(result["hands"]) == sum(w >= 0.005 for w in weights)
    FinalQueue([table], {**base, **q.output}, published=q.output).replay(
        {}, None, read=None
    )


def test_only_exact_button_fourbet_then_bb_jam_reopens_a_fifth_bet_decision(sample):
    catalogue, table, base = sample
    q = PkoQueue(pko_matches(catalogue), base, published=())
    opened = [0] * 169
    for hand, row in base["f17581-BTN"]["hands"].items():
        opened[HAND_TO_169[hand]] = row["freq"][1]

    def response(actor, btn_amount, bb_amount, price, reach):
        raw = _response(
            table,
            actor,
            SEATS[:5] + ["SB"],
            {"BTN": btn_amount, "BB": bb_amount},
            price=price,
        )
        raw["players_info"][0]["range"] = reach.copy()
        for p, bounty in zip(
            raw["game"]["players"], base["f17581-BTN"]["bounties"], strict=True
        ):
            p["bounty_in_bb"] = bounty
        if price == "R18":
            raw["action_solutions"][1]["action"]["allin"] = True
        return raw

    def selected(key):
        (state,) = q.schedule(scope="return", decisions=[key])
        return state.task

    task = next(q.schedule(scope="defend", openers=["BTN"], actors=["BB"])).task
    q.resolve(task, response("BB", 2, 1, "R5", [1] * 169))
    reraise = selected("ft-17581-BTN-BB-R2-R5")
    q.resolve(reraise, response("BTN", 2, 5, "R10", opened))
    fourth = selected("ft-17581-BTN-BB-R2-R5-R10")
    fifth_id = "ft-17581-BTN-BB-R2-R5-R10-R18"
    with pytest.raises(ValueError):
        selected(fifth_id)
    q.resolve(fourth, response("BB", 10, 5, "R18", [0.3] * 169))
    assert [s.id for s in q.schedule(scope="return")] == [reraise.id]
    with pytest.raises(ValueError):
        selected(fifth_id.replace("R18", "RAI"))
    fifth = selected(fifth_id)
    assert fifth.actor == "BTN" and fifth.parent == fourth.id
    assert fifth.line == "F-F-F-F-F-R2-F-R5-R10-R18"
    with pytest.raises(ValueError):
        q.resolve(fifth, response("BTN", 10, 18, "C", opened))
    weights = [w * 0.3 for w in opened]
    result = q.resolve(fifth, response("BTN", 10, 18, "C", weights))
    assert len(result["hands"]) == sum(w >= 0.005 for w in weights)
    published = {**base, **q.output}
    PkoQueue(pko_matches(catalogue), published, published=q.output).replay(
        {}, None, read=None
    )
    del result["hands"][next(iter(result["hands"]))]
    with pytest.raises(ValueError):
        PkoQueue(pko_matches(catalogue), published, published=q.output).replay(
            {}, None, read=None
        )
