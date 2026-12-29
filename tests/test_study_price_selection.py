"""Exercise exact and lower-priority prices across the released turn graph."""

import json
from math import nextafter

import pytest

from scripts.study_equity import _cache_path
from src.solver.strategy import combo_index_for_hand
from src.study.course import postflop_params
from src.study.nodes import extract
from tests.test_study_priced_replies import files as price_files, plan, raw_node, sample


@pytest.mark.parametrize("observed", [0.0, 8e-8])
def test_tiny_turn_bet_weight_is_not_replaced_or_resurrected(observed):
    from src.study.priced_replies import verify_reply

    # At 80bb CO vs BTN on Ad6s2h check/check, 9c, Th8h contributed
    # ~8e-8 to the 4.45bb wager but was absent from the returned range.
    # Reproduce the scale with an independent synthetic bet and two seats.
    base, raw = sample(turn=True)
    parent = "c30-LJ-Ks7s2s5h"
    before = raw[parent]
    bettor = before["players_info"][0]
    i = combo_index_for_hand("Th8h")
    bettor["range"][i] = 0.000016
    bettor["hand_eqs"][i] = 0.5
    bettor["range"][combo_index_for_hand("Tc9c")] -= bettor["range"][i]
    for a in before["action_solutions"]:
        a["strategy"][i] = {"X": 0.995, "R1.9": 0.005, "R3.15": 0}[a["action"]["code"]]
        a["total_frequency"] = sum(
            w * f for w, f in zip(bettor["range"], a["strategy"], strict=True)
        )
    base[parent] = extract(before, postflop_params(base[parent]), base[parent]["parent"])
    (quote,), _ = plan(base, raw, prices=[parent + "=R1.9"])
    after = raw_node("R1.9", board="Ks7s2s5h")
    after["players_info"][0]["range"][i] = observed
    after["players_info"][0]["hand_eqs"][i] = 0.5
    verified = verify_reply(quote, after, before)
    assert verified["line"][1:] == ["X-X", "R1.9"]
    assert after["players_info"][0]["range"][i] == observed
    assert bettor["range"][i] == 0.000016


@pytest.mark.parametrize(
    "board,prior,code,seat,expected,observed",
    [
        ("Ks7s2s5h", "", "R1.9", 0, nextafter(1e-7, 1), 0),
        ("Ks7s2s5h", "", "R1.9", 0, 8e-8, 7.98e-8),
        ("Ks7s2s5h", "", "R1.9", 0, 0, 8e-8),
        ("Ks7s2s5h", "", "R1.9", 1, 8e-8, 0),
        ("Ks7s2s", "", "R1.9", 0, 8e-8, 0),
        ("Ks7s2s5h", "X", "R1.9", 1, 8e-8, 0),
        ("Ks7s2s5h", "", "RAI", 0, 8e-8, 0),
    ],
)
def test_subresolution_omission_cannot_hide_a_different_range(
    board, prior, code, seat, expected, observed
):
    from src.study.family_points import _verify_transition

    before = raw_node(prior, board=board, shove=True)
    after = raw_node("-".join(filter(None, (prior, code))), board=board, shove=True)
    i = combo_index_for_hand("Th8h")
    before["players_info"][seat]["range"][i] = expected
    wager = next(a for a in before["action_solutions"] if a["action"]["code"] == code)
    wager["strategy"][i] = 1
    after["players_info"][seat]["range"][i] = observed
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, code)


@pytest.mark.parametrize(
    "board,pot,code,amount,hand,reach,frequency,ip",
    [
        ("Jh9d7c2c", 12, "R6", 6, "QdTd", 6.00000005215e-05, 0.0010000000475, True),
        ("Jh9d7c8s", 23.95, "RAI", 21.5, "Kc6h", 6.7056005325e-05, 0.0010000000475, True),
        ("9h7h3d8d", 17.95, "RAI", 30.85, "Qd6d", 3.00000016857e-06, 0.01600000076, False),
    ],
)
def test_bb_turn_omits_only_the_replayed_subresolution_product(
    board, pot, code, amount, hand, reach, frequency, ip
):
    from src.study.family_points import _verify_transition

    # SB limp/call 3.5, Jh9d7c X, 2, C. BB bets 6 on the deuce or
    # shoves over the 8.95 check-raise on the eight. Against LJ, BB
    # check-shoves over the 8.15 second barrel after calling 1.95.
    before = raw_node("X" if ip else "", board=board)
    after = raw_node("X-R1.9" if ip else "R1.9", board=board)
    seats = ("SB", "BB") if ip else ("BB", "LJ")
    actor = seats.index("BB")
    for raw in (before, after):
        for info, seat in zip(raw["players_info"], seats, strict=True):
            info["player"]["position"] = seat
    before["game"].update(active_position="BB", pot=str(pot))
    after["game"].update(active_position=seats[1 - actor], pot=str(pot + amount))
    wager = next(a for a in before["action_solutions"] if a["action"]["code"] == "R1.9")
    wager["action"].update(code=code, betsize=str(amount), allin=code == "RAI")
    i = combo_index_for_hand(hand)
    before["players_info"][actor]["range"][i] = reach
    wager["strategy"][i] = frequency
    _verify_transition(after, before, code)
    assert after["players_info"][actor]["range"][i] == 0
    wager["strategy"][i] = nextafter(frequency, 1)
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, code)
    wager["strategy"][i] = frequency
    before["game"]["pot"] = str(pot + 1)
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, code)
    before["game"]["pot"] = str(pot)
    # A different hand in the same bet is still checked exactly.
    j = combo_index_for_hand("QsTs")
    before["players_info"][actor]["range"][j] = reach
    wager["strategy"][j] = wager["strategy"][i]
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, code)


@pytest.fixture
def co_shove():
    """Two distinct 98o reaches on the 80bb CO vs BB check-raise line."""
    from src.study.family_points import Point

    parent = "srp80-co-bb-As7d2c-X-vs-R2-vs-R7p55-C-4h-vs-R26p5"
    node = dict(
        mode="ChipEV", gametype="MTTGeneral", depth=80, street="turn",
        line=["F-F-F-F-R2.3-F-F-C", "X-R2-R7.55-C", "R26.5-RAI"],
        actor="BB", board="As7d2c4h", pot=117.85, parent=parent,
        equity={"CO": None, "BB": None},
    )
    before = raw_node("R26.5", board=node["board"])
    after = raw_node("X-RAI", board=node["board"], shove=True)
    for raw, actor, pot in ((before, "CO", 47.7), (after, "BB", 117.85)):
        raw["game"].update(active_position=actor, pot=pot)
        raw["game"]["current_street"].update(start_pot=21.2, end_pot=pot)
        raw["players_info"][1]["player"]["position"] = "CO"
        for p in raw["game"]["players"]:
            seat = p["position"]
            p.update(stack="80.125", is_active=seat == actor, is_folded=seat not in node["equity"])
    for row in after["action_solutions"]:
        row["total_frequency"] = 0.5
    before["players_info"][0]["range"] = after["players_info"][0]["range"].copy()
    held = after["players_info"][1]["range"]
    held[combo_index_for_hand("Ah2d")] = 0.3
    held[combo_index_for_hand("4c3c")] = 1 / 30
    wager = before["action_solutions"][-1]
    wager["action"].update(position="CO", betsize="70.150")
    for hand, weight in (("9c8s", 9.98200105748e-05), ("9d8s", 9.93600096101e-05)):
        i = combo_index_for_hand(hand)
        before["players_info"][1]["range"][i] = weight
        wager["strategy"][i] = 0.0010000000475
    return Point(parent + "-vs-RAI", parent, "ace", node, False), before, after


def test_co_shove_preserves_both_zeroes_without_reconstructing_98o(co_shove):
    from src.study.family_points import verify_point

    point, before, after = co_shove
    result = verify_point(point, after, previous=before)
    assert result["actor"] == "BB" and result["pot"] == 117.85
    for hand in ("9c8s", "9d8s"):
        assert after["players_info"][1]["range"][combo_index_for_hand(hand)] == 0


@pytest.mark.parametrize(
    "change",
    [
        "preflop", "flop", "turn", "board", "depth", "pot", "next_pot", "size",
        "action_type", "allin", "actor", "next_actor", "side", "reach", "strategy",
        "other_hand", "nonzero", "unrelated", "aggregate",
    ],
)
def test_co_shove_rejects_an_unverified_omission_or_drift(co_shove, change):
    from src.study.family_points import verify_point

    point, before, after = co_shove
    old = before["players_info"][1]["range"]
    new = after["players_info"][1]["range"]
    wager = before["action_solutions"][-1]
    i, j = map(combo_index_for_hand, ("9c8s", "9d8s"))
    if change == "preflop":
        point.node["line"][0] = "F-F-F-F-R2.2-F-F-C"
    elif change == "flop":
        point.node["line"][1] = "X-R2-R7.5-C"
    elif change == "turn":
        point.node["line"][2] = "R26-RAI"
    elif change == "board":
        point.node["board"] = before["game"]["board"] = after["game"]["board"] = "As7d2c4d"
    elif change == "depth":
        point.node["depth"] = 81
        for p in after["game"]["players"]:
            p["stack"] = "81.125"
    elif change == "pot":
        before["game"]["pot"] = 47.75
    elif change == "next_pot":
        point.node["pot"] = after["game"]["pot"] = 117.9
    elif change == "size":
        wager["action"]["betsize"] = "70.100"
    elif change == "action_type":
        wager["action"]["type"] = "CALL"
    elif change == "allin":
        wager["action"]["allin"] = False
    elif change == "actor":
        wager["action"]["position"] = "BTN"
    elif change == "next_actor":
        wager["action"]["next_position"] = "SB"
    elif change == "side":
        before["players_info"][1]["relative_postflop_position"] = "OOP"
    elif change == "reach":
        old[i] = nextafter(old[i], 1)
    elif change == "strategy":
        wager["strategy"][j] = nextafter(wager["strategy"][j], 1)
    elif change == "other_hand":
        k = combo_index_for_hand("9h8s")
        old[k], wager["strategy"][k] = old[i], wager["strategy"][i]
    elif change == "nonzero":
        new[j] = 1e-12
        after["players_info"][1]["hand_eqs"][j] = 0.5
    elif change == "unrelated":
        new[combo_index_for_hand("Ah2d")] += 2e-10
    elif change == "aggregate":
        for hand in ("Ah2d", "4c3c"):
            k = combo_index_for_hand(hand)
            old[k] *= 0.001
            new[k] *= 0.001
    error = "Excess aggregate turn drift" if change == "aggregate" else "Unexpected range"
    with pytest.raises(ValueError, match=error):
        verify_point(point, after, previous=before)


def test_many_small_omissions_cannot_erase_material_turn_mass():
    from src.study.family_points import _verify_transition

    before = raw_node(board="Ks7s2s5h", check=0.99)
    after = raw_node("R1.9", board="Ks7s2s5h", check=0.99)
    wager = before["action_solutions"][1]
    # With 0.006 retained, 37 * 8e-8 lost is permitted but 38 * 8e-8 is not.
    hands = (a + "c" + b + "d" for a in "AKQJT" for b in "98765432")
    for count in range(1, 39):
        i = combo_index_for_hand(next(hands))
        before["players_info"][0]["range"][i] = 0.000016
        wager["strategy"][i] = 0.005
        if count == 37:
            _verify_transition(after, before, "R1.9")
    with pytest.raises(ValueError, match="Excess aggregate turn drift"):
        _verify_transition(after, before, "R1.9")


@pytest.mark.parametrize("turn", [False, True])
def test_alternates_follow_joint_check_then_bet_weight_not_displayed_frequency(turn):
    base, raw = sample(turn=turn)
    board = "Ks7s2s5h" if turn else "Ks7s2s"
    street = "turn" if turn else "flop"
    first = "c30-LJ-" + board
    second = first + "-X"
    standard, _ = plan(base, raw, street=street)
    assert not any(x.code == "R3.15" and x.label == second for x in standard)
    filters = dict(street=street, tiers=["alternate"])
    choices, _ = plan(base, raw, **filters)
    assert [(p.label, p.code) for p in choices] == [
        (first, "R3.15"),
        (second, "R3.15"),
    ]
    assert all(not p.primary for p in choices)
    low = choices[-1]
    assert low.weight == pytest.approx(0.1 * 0.1 * 0.9 / 0.46)
    assert plan(base, raw, **filters, min_weight=low.weight)[0] == choices
    above = nextafter(low.weight, 1)
    assert plan(base, raw, **filters, min_weight=above)[0] == choices[:1]
    assert plan(base, raw, **filters, min_weight=0.1)[0] == choices[:1]
    explicit = second + "=R3.15"
    assert plan(base, raw, **filters, min_weight=1, prices=[explicit])[0] == [low]
    replay, _ = plan(
        base, raw, **filters, min_weight=1, include_cached=lambda n: n == low.node
    )
    assert replay == [low]


def test_low_weight_legacy_responses_still_replay_with_their_published_reader_id():
    base, raw = sample()
    parent = "c30-LJ-Ks7s2s-X"
    query = dict(postflop_params(base[parent]), flop_actions="X-R3.15")
    base["existing"] = extract(raw_node("X-R3.15"), query, parent)
    items, _ = plan(base, raw, tiers=["alternate"], min_weight=1)
    assert [(q.key, q.published) for q in items] == [("existing", True)]


def test_an_extra_check_can_extend_an_existing_turn_without_repricing_every_followup():
    base, raw = sample(turn=True)
    checked = "c30-LJ-Ks7s2s5h-X"
    turns = {checked: base.pop(checked)}
    outcomes = {tuple(base.get(k, turns.get(k))["line"]): v for k, v in raw.items()}
    from src.study.priced_replies import reply_plan

    def choices(**filters):
        return reply_plan(
            base, lambda n: outcomes[tuple(n["line"])], turns=turns, **filters
        )[0]

    assert not any(p.label == checked for p in choices())
    after = [p for p in choices(street="turn", tiers=["high"]) if p.label == checked]
    assert [p.code for p in after] == ["R1.9"]
    other = [p for p in choices(tiers=["alternate"]) if p.label == checked]
    assert [p.code for p in other] == ["R3.15"]


@pytest.fixture
def turn_after_price(price_files):
    args, cache, _, output = price_files
    base, _ = sample()
    parent = "c30-LJ-Ks7s2s"
    origin = parent + "-vs-R3p15"
    flop = dict(postflop_params(base[parent]), flop_actions="R3.15")
    called = raw_node("R3.15")
    price = extract(called, flop, parent)
    output.write_text(json.dumps({origin: price}))

    def save(params, raw):
        _cache_path(cache, params).write_text(
            json.dumps({"is_null": False, "response": raw})
        )

    save(flop, called)
    root = origin + "-C-5h"
    turns = {}
    for line in ("", "X", "X-R3.15"):
        raw = raw_node(line, board="Ks7s2s5h")
        # Only Tc9c led for 3.15, both LJ hands called one third. Keep those
        # reaches and the actual investments across the street boundary.
        bb, lj = raw["players_info"]
        bb["range"][combo_index_for_hand("AhQh")] = 0
        bb["range"][combo_index_for_hand("Tc9c")] *= 0.9
        lj["range"] = [x / 3 for x in lj["range"]]
        if not line:
            raw["action_solutions"][1]["total_frequency"] = 0
            raw["action_solutions"][2]["total_frequency"] = 0.9
        game = raw["game"]
        game["pot"] = round(game["pot"] + 6.3, 2)
        game["current_street"].update(start_pot=12, end_pot=game["pot"])
        for seat in game["players"]:
            seat["current_stack"] = round(seat["current_stack"] - 3.15, 2)
        for action in raw["action_solutions"]:
            if action["action"]["code"] == "RAI":
                action["action"]["betsize"] = "24.75"
        params = dict(flop, board="Ks7s2s5h", flop_actions="R3.15-C", turn_actions=line)
        if line == "X-R3.15":
            break
        key = root + ("-X" if line else "")
        turns[key] = extract(raw, params, root if line else origin)
        save(params, raw)
    (output.parent / "turn-followups.json").write_text(json.dumps(turns))
    return args, cache, output, origin, root, params, raw


@pytest.mark.e2e
def test_new_turn_price_replays_its_flop_parent_and_survives_narrow_exports(
    turn_after_price, tmp_path
):
    from scripts.study_priced_replies import main

    args, cache, prior, origin, root, expected, child = turn_after_price
    calls = []
    previous = json.loads(prior.read_text())

    def fetch(params):
        calls.append(params)
        return child

    main(
        args
        + [
            "--street",
            "turn",
            "--tier",
            "alternate",
            "--min-weight",
            "1",
            "--price",
            root + "-X=R3.15",
            "--fill",
            "--limit",
            "1",
        ],
        provider=lambda: fetch,
    )
    assert calls == [expected] and json.loads(prior.read_text()) == previous
    target = tmp_path / "replayed.json"
    main(args + ["--min-weight", "1", "--output", str(target)])
    result = json.loads(target.read_text())
    key = root + "-X-vs-R3p15"
    assert list(result) == [origin, key]
    assert result[origin] == previous[origin]
    assert result[key]["parent"] == root + "-X"
    assert result[key]["line"][1:] == ["R3.15-C", "X-R3.15"]
    assert result[key]["pot"] == 15.15
    saved = target.read_bytes()
    for source in (target, prior):
        source.write_bytes(saved)
        main(
            args
            + [
                "--street",
                "flop",
                "--tier",
                "high",
                "--min-weight",
                "1",
                "--output",
                str(source),
            ]
        )
        assert source.read_bytes() == saved
    _cache_path(cache, expected).unlink()
    with pytest.raises(ValueError, match="Missing published"):
        main(
            args
            + [
                "--street",
                "flop",
                "--tier",
                "alternate",
                "--min-weight",
                "1",
                "--fill",
                "--limit",
                "1",
            ],
            provider=lambda: pytest.fail("online"),
        )


@pytest.mark.integration
def test_turn_price_cannot_bypass_a_changed_published_flop_or_lost_parent(
    turn_after_price,
):
    from scripts.study_priced_replies import main

    args, cache, prior, origin, root, _, _ = turn_after_price
    previous = json.loads(prior.read_text())
    previous[origin]["pot"] = 9
    prior.write_text(json.dumps(previous))
    with pytest.raises(ValueError):
        main(
            args + ["--price", root + "-X=R3.15", "--fill", "--limit", "1"],
            provider=lambda: pytest.fail("online"),
        )
    prior.write_text("{}")
    with pytest.raises(ValueError):
        main(args + ["--street", "turn", "--tier", "alternate"])


@pytest.mark.integration
def test_a_newer_publication_during_a_long_cache_replay_is_not_overwritten(
    price_files, monkeypatch
):
    from scripts import study_priced_replies as cli

    args, _, _, output = price_files
    read = cli.cached_solution
    newer = {"newer-response": {"parent": "c30-LJ-Ks7s2s"}}

    def during_replay(directory, **params):
        if not output.exists():
            output.write_text(json.dumps(newer))
        return read(directory, **params)

    monkeypatch.setattr(cli, "cached_solution", during_replay)
    with pytest.raises(ValueError):
        cli.main(args + ["--output", str(output)])
    assert json.loads(output.read_text()) == newer
