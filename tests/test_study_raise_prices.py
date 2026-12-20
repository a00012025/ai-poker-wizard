"""Exact same-street raises, with each player's prior investment and blockers."""

import json

import pytest

from scripts.study_equity import _cache_path
from src.solver.strategy import combo_index_for_hand
from src.study.course import postflop_params
from src.study.nodes import extract
from src.study.priced_replies import reply_plan, verify_reply
from tests import test_study_priced_replies as openings

price_files = openings.files


def wager(line="R1.9", code="RAI", *, board="Ks7s2s", frequency=1 / 3):
    """A BB lead or LJ c-bet followed by a raise. Start with two live hands each."""
    first = openings.raw_node(line, board=board)
    previous = first["action_solutions"]
    raise_to = 27.9 if code == "RAI" else float(code[1:])
    previous[-1]["action"].update(code=code, betsize=str(raise_to), allin=code == "RAI")
    for row, f in zip(
        previous, ((1 - frequency) / 2, (1 - frequency) / 2, frequency), strict=True
    ):
        row["total_frequency"] = f
        row["strategy"] = [f if x else 0 for x in row["strategy"]]

    # The original bettor must act again. Neither seat recovers its investment.
    next_line = code if line.startswith("X") else "X-" + code
    child = openings.raw_node(next_line, board=board)
    game = child["game"]
    game["pot"] = game["current_street"]["end_pot"] = round(5.7 + 1.9 + raise_to, 3)
    actor = game["active_position"]
    seat = next(p for p in game["players"] if p["position"] == actor)
    seat.update(chips_on_table=1.9, current_stack=26)
    for before, after in zip(first["players_info"], child["players_info"], strict=True):
        weight = 1 if before["player"]["position"] == actor else frequency
        after["range"] = [w * weight for w in before["range"]]
    return first, child


def book(*, checked=False, turn=False, code="RAI", frequency=1 / 3):
    base, raw = openings.sample(turn=turn)
    board = "Ks7s2s5h" if turn else "Ks7s2s"
    parent = "c30-LJ-" + board + ("-X" if checked else "")
    action = "X-R1.9" if checked else "R1.9"
    first, child = wager(action, code, board=board, frequency=frequency)
    params = postflop_params(base[parent])
    params["turn_actions" if turn else "flop_actions"] = action
    name = parent + "-vs-R1p9"
    public = {name: extract(first, params, parent)}
    raw[name] = first

    def read(node):
        return next(
            raw[k]
            for k, n in (base | public).items()
            if n["line"] == node["line"] and n["board"] == node["board"]
        )

    return base, public, read, name, child


@pytest.mark.parametrize(
    "checked,turn,code", [(False, False, "RAI"), (True, True, "R7.1")]
)
def test_exact_raise_after_bet_reopens_the_original_bettor(checked, turn, code):
    base, public, read, name, child = book(checked=checked, turn=turn, code=code)
    price = name + "=" + code
    picks, _ = reply_plan(base, read, published=public, prices=[price, price])
    assert [p.key for p in picks] == [name + "-vs-" + code.replace(".", "p"), name]
    quote = picks[0]
    assert quote.node["actor"] == ("LJ" if checked else "BB")
    assert quote.node["line"][1:] == (
        ["X-X", "X-R1.9-R7.1"] if turn else ["R1.9-RAI", ""]
    )
    # Only AhQh vs 4c3c can reach the BB lead. After a check only Tc9c vs
    # Ah2d can reach the LJ c-bet. Count each once before the 1/3 raise.
    numerator = 0.4 * 0.1 * 0.9 * 0.9 if checked else 0.6 * 0.9 * 0.1
    assert quote.weight == pytest.approx(numerator / 0.46 / 3)
    result = verify_reply(quote, child, read(public[name]))
    assert result["parent"] == name
    assert result["pot"] == (35.5 if code == "RAI" else 14.7)
    assert [a["code"] for a in result["actions"]] == (
        ["F", "C"] if code == "RAI" else ["F", "C", "RAI"]
    )


@pytest.mark.parametrize(
    "bad", ["invested", "price", "stack", "range", "caller", "initial"]
)
def test_no_silent_reset_of_the_price_or_hands_after_an_all_in(bad):
    base, public, read, name, child = book()
    (quote, _), _ = reply_plan(base, read, published=public, prices=[name + "=RAI"])
    before = read(public[name])
    seat = next(p for p in child["game"]["players"] if p["is_active"])
    if bad == "invested":
        seat["chips_on_table"] = 0
    if bad == "stack":
        seat["current_stack"] = 27.9
    if bad == "price":
        child["action_solutions"][1]["action"]["betsize"] = "26"
    if bad == "range":
        child["players_info"][1]["range"] = before["players_info"][1]["range"]
    if bad == "caller":
        child["game"]["active_position"] = "LJ"
    if bad == "initial":
        child["game"]["current_street"]["start_pot"] += 1.9
    with pytest.raises(ValueError):
        verify_reply(quote, child, before)


def test_dead_thin_and_wrong_raises_do_not_turn_into_new_opening_prices():
    base, public, read, name, _ = book(frequency=0)
    for bad in ("RAI", "R7.1", "C"):
        with pytest.raises(ValueError, match="Unknown or unreachable"):
            reply_plan(base, read, published=public, prices=[name + "=" + bad])
    base, public, read, name, _ = book(frequency=0.001)
    (quote, _), _ = reply_plan(base, read, published=public, prices=[name + "=RAI"])
    assert quote.thin == "bettor"
    picks, _ = reply_plan(
        base, read, published=public, tiers=["high", "rare", "alternate"]
    )
    assert all(p.node["parent"] != name for p in picks)


def test_existing_check_raise_id_is_reused_and_a_reraise_counts_only_added_chips():
    base, public, read, name, child = book(checked=True, code="R7.1")
    base.update(public)
    params = dict(postflop_params(public[name]), flop_actions="X-R1.9-R7.1")
    base["xr-call"] = extract(child, params, name)

    def legacy(node):
        return child if node is base["xr-call"] else read(node)

    picks, _ = reply_plan(base, legacy, prices=[name + "=R7.1", "xr-call=RAI"])
    assert len(picks) == 2
    check_raise, jam = sorted(picks, key=lambda p: p.node["pot"])
    assert check_raise.published and check_raise.key == "xr-call"
    # The 27.9bb shove replaces LJ's 1.9bb bet, not the BB's 7.1bb.
    assert jam.node["actor"] == "BB" and jam.node["pot"] == 40.7
    assert jam.node["line"][1] == "X-R1.9-R7.1-RAI"
    assert jam.weight == pytest.approx(check_raise.weight / 3)


def test_raise_must_be_compatible_with_at_least_one_actual_betting_hand():
    base, public, read, name, _ = book()
    prior = public[name]
    raw = read(prior)
    # The sole lead is AhQh. Give the jam only to Ah2d, never 4c3c.
    for a, p in zip(raw["action_solutions"], [0.05, 0.05, 0.9], strict=True):
        a["total_frequency"] = p
        a["strategy"][combo_index_for_hand("Ah2d")] = int(p == 0.9)
        a["strategy"][combo_index_for_hand("4c3c")] = 0 if p == 0.9 else 0.5
    public[name] = extract(raw, postflop_params(prior), prior["parent"])
    with pytest.raises(ValueError, match="Unknown or unreachable"):
        reply_plan(base, read, published=public, prices=[name + "=RAI"])


def test_unavailable_published_bet_rejects_its_entire_raised_branch():
    base, public, read, name, _ = book()

    def missing(node):
        if node is public[name]:
            raise FileNotFoundError
        return read(node)

    with pytest.raises(ValueError, match="Missing published"):
        reply_plan(base, missing, published=public, prices=[name + "=RAI"])


@pytest.mark.e2e
def test_raise_price_is_opt_in_then_discovered_on_offline_export_and_replayed(
    price_files,
):
    from scripts.study_priced_replies import main

    args, cache, stage, output = price_files
    _, public, read, name, child = book()
    output.write_text(json.dumps(public))
    _cache_path(cache, postflop_params(public[name])).write_text(
        json.dumps({"response": read(public[name]), "is_null": False})
    )
    requested = []

    def source(query):
        requested.append(query)
        return child

    choice = ["--street", "flop", "--price", name + "=RAI"]
    main(args + choice, provider=lambda: pytest.fail("offline"))
    assert not stage.exists()
    main(args + choice + ["--fill", "--limit", "1"], provider=lambda: source)
    expected = dict(postflop_params(public[name]), flop_actions="R1.9-RAI")
    assert requested == [expected]
    main(args + ["--output", str(output)])
    result = json.loads(output.read_text())
    assert list(result) == [name, name + "-vs-RAI"]
    assert result[name] == public[name]
    assert result[name + "-vs-RAI"]["parent"] == name
    before = output.read_bytes()
    main(args + ["--street", "turn", "--tier", "high", "--output", str(output)])
    assert output.read_bytes() == before
    _cache_path(cache, expected).unlink()
    with pytest.raises(ValueError, match="Missing published"):
        main(
            args + ["--tier", "high", "--fill", "--limit", "1"],
            provider=lambda: pytest.fail("missing parent"),
        )
