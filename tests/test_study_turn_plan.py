"""Plan runouts from complete, verified flop lines. No live adapter or private data."""

import json
from pathlib import Path

import pytest

from scripts.study_equity import SELECT_INPUTS, _cache_path
from scripts.study_family_points import _reader_sources
from src.solver.strategy import combo_index_for_hand as index
from src.study.course import postflop_params
from src.study.family_points import family_plan
from src.study.nodes import extract
from src.study.turn_followups import scan
from src.study.turn_routes import routes
from tests.test_study_priced_replies import raw_node, sample
from tests.test_study_turn_followups import (
    PAID,
    PRE,
    XX,
    decision,
    files as turn_files,
    source,
)


@pytest.mark.integration
def test_all_flop_families_start_with_btn_and_keep_each_legal_history_separate():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    base = _reader_sources(folder, SELECT_INPUTS)
    public = {(p.label, p.node["board"]) for p, _ in family_plan(base)}
    plan = routes(tiers=["families"])
    assert {(p.label, p.board) for p in plan} == public
    assert len(plan) == len(set(plan)) == 12 * 13 * 2
    assert {p.label for p in plan[:26]} == {"c30-BTN"}
    for label, board in public:
        pair = [p for p in plan if (p.label, p.board) == (label, board)]
        assert len(pair) == 2 and sum(p.flop == XX for p in pair) == 1
        assert all(p.turn == "9c" and p.turn not in board for p in pair)

    teaching = routes(tiers=["compare", "compare"])
    assert len(teaching) == len(set(teaching))
    assert {p.label for p in teaching} == {"c30-BTN"}
    assert {p.board for p in teaching} == {b for _, b in public}
    boards = list(dict.fromkeys(p.board for p in teaching))
    assert boards[:2] == ["Ad6s2h", "7d6c5c"]
    for board in boards:
        turns = {p.turn for p in teaching if p.board == board}
        assert len(turns) >= 2 and "9c" not in turns
        for card in turns:
            pair = [p for p in teaching if (p.board, p.turn) == (board, card)]
            assert card not in board
            assert len(pair) == 2 and sum(p.flop == XX for p in pair) == 1


def _study(base, raw, **kwargs):
    def read(node):
        try:
            return raw[node["board"], *node["line"][1:]]
        except KeyError:
            raise FileNotFoundError from None

    return scan(base, read, lines=["c30-LJ"], **kwargs)


def test_selected_turns_use_the_named_public_pair_without_expanding_the_family_grid():
    base, raw = source()
    label = "srp30-lj-bb"
    keys = {k: k.replace("c30-LJ", label) for k in base}
    base = {
        keys[k]: dict(node, parent=keys.get(node.get("parent"), node.get("parent")))
        for k, node in base.items()
    }

    def read(node):
        if node["street"] == "turn":
            raise FileNotFoundError
        return raw[tuple(node["line"][1:])]

    options = {
        "tiers": ["selected"],
        "lines": [label],
        "boards": ["Ad6s2h"],
        "turns": ["9c", "Kd"],
        "flop_actions": [XX, PAID],
    }
    states, nodes = scan(base, read, **options)
    assert not nodes
    assert len(states) == 8
    assert {(s.actor, s.route.turn, s.route.flop) for s in states} == {
        (seat, card, path)
        for seat in ("LJ", "BB")
        for card in ("9c", "Kd")
        for path in (XX, PAID)
    }
    with pytest.raises(ValueError, match="Missing public flop pair"):
        scan(base, read, **(options | {"lines": ["srp50-co-bb"]}))


@pytest.mark.integration
def test_a_selected_training_board_is_replayable_without_becoming_a_family_default():
    base = {"defend": sample()[0]["defend"]}
    first = "srp30-lj-bb-As7d2c"

    def read(node):
        action = node["line"][2 if node["street"] == "turn" else 1]
        return raw_node(action, board=node["board"], check=1)

    for key, parent, action in [(first, "defend", ""), (first + "-X", first, "X")]:
        params = {
            "gametype": "MTTGeneral",
            "depth": 30.125,
            "board": "As7d2c",
            "preflop_actions": PRE,
            "flop_actions": action,
            "turn_actions": "",
        }
        base[key] = extract(raw_node(action, board="As7d2c", check=1), params, parent)

    options = {
        "tiers": ["selected"],
        "lines": ["srp30-lj-bb"],
        "boards": ["As7d2c"],
        "turns": ["4h"],
        "flop_actions": [XX],
    }
    _, published = scan(base, read, **options)
    assert [node["board"] for node in published.values()] == ["As7d2c4h"] * 2
    _, replayed = scan(
        base, read, published=published, replay_published=True, **options
    )
    assert replayed == published
    with pytest.raises(ValueError):
        routes(tiers=["families"], boards=["As7d2c"])


@pytest.mark.parametrize(
    "override",
    [
        {"lines": []},
        {"boards": []},
        {"boards": ["As7d7d"]},
        {"boards": ["As7d2x"]},
        {"boards": ["Ks7d2h", "Ks7s2s"]},
        {"tiers": ["selected", "families"]},
        {"flop_actions": []},
        {"turns": ["7d"]},
    ],
)
def test_a_selected_turn_requires_one_board_and_explicit_histories(override):
    options = {
        "tiers": ["selected"],
        "lines": ["srp50-co-bb"],
        "boards": ["Ks7d2h"],
        "flop_actions": [XX],
    }
    with pytest.raises(ValueError):
        routes(**(options | override))


def _competing_bets(check, *, shove=False):
    base, parents = sample(check=check, shove=shove)
    raw = {("Ks7s2s", base[key]["line"][1], ""): r for key, r in parents.items()}
    for line in ("R1.9", "RAI" if shove else "R3.15", "X-R1.9"):
        parent = "c30-LJ-Ks7s2s" + ("-X" if line.startswith("X") else "")
        result = raw_node(line, check=check, shove=shove)
        if line == "R3.15":
            for row, freq in zip(
                result["action_solutions"], (0.89, 0.01, 0.1), strict=True
            ):
                row["total_frequency"] = freq
                for hand in ("Ah2d", "4c3c"):
                    row["strategy"][index(hand)] = freq
        params = postflop_params(base[parent]) | {"flop_actions": line}
        base["reply-" + line] = extract(result, params, parent)
        raw["Ks7s2s", line, ""] = result
    return base, raw


@pytest.mark.parametrize(
    "check,shove,winning,mass",
    [
        (0.4, False, "X-R1.9", 0.4 * 0.4 * 0.9 * 0.6 / 3),
        (0.1, False, "R1.9", 0.6 * 0.1 * 0.9 / 3),
        (0.4, True, "X-R1.9", 0.4 * 0.4 * 0.9 * 0.6 / 3),
    ],
)
def test_rank_actual_calls_after_blockers_and_prior_check_but_never_a_shove(
    check, shove, winning, mass
):
    # AhQh blocks Ah2d. The only deals are .6*.1, .4*.9 and .4*.1.
    # The large lead gets few calls. The same small bet can win from either seat.
    base, raw = _competing_bets(check, shove=shove)
    states, nodes = _study(base, raw, tiers=["families"], boards=["Ks7s2s"])
    assert not nodes and len(states) == 4
    assert states[0].flop_weight == pytest.approx(check**2)
    winner = states[2]
    assert winner.key.startswith("reply-" + winning + "-C-")
    assert winner.flop_weight == pytest.approx(mass / 0.46)
    # With a prior check, the winning line needs Tc9c and Ah2d. The 9c
    # makes that deal impossible, so keep the line and reject the runout.
    assert winner.status == ("unreachable" if winning.startswith("X") else "missing")


def test_no_ranked_call_when_only_the_shove_is_published():
    base, raw = _competing_bets(0.4, shove=True)
    del base["reply-R1.9"], base["reply-X-R1.9"]
    scope = dict(tiers=["families"], boards=["Ks7s2s"], branch="call")
    with pytest.raises(ValueError, match="non-all-in"):
        _study(base, raw, **scope)
    # A manual request identifies the missing parent without substituting it.
    states, nodes = _study(base, raw, **scope, flop_actions=[PAID])
    assert not nodes
    assert [(s.status, s.key) for s in states] == [
        ("needs-price", "c30-LJ-Ks7s2s-X=R1.9")
    ]


def test_an_unverified_lower_ranked_price_cannot_be_skipped_in_a_comparison():
    base, raw = _competing_bets(0.4)
    raw["Ks7s2s", "R3.15", ""]["game"]["is_hand_spot_substitute"] = True
    with pytest.raises(ValueError, match="reply-R3.15"):
        _study(base, raw, tiers=["families"], boards=["Ks7s2s"], branch="call")
    # Selecting the exact wager does not claim to compare other paths.
    states, _ = _study(
        base,
        raw,
        tiers=["families"],
        boards=["Ks7s2s"],
        flop_actions=["R1.9-C"],
        turns=["As", "Ad", "As"],
    )
    assert [s.key for s in states[::2]] == ["reply-R1.9-C-As", "reply-R1.9-C-Ad"]


def test_legacy_and_ranked_routes_share_public_ids_and_replay_each_action_once():
    base, original = source()
    raw = {("Ad6s2h", *k): v for k, v in original.items()}
    for path in (XX, PAID):
        for prior in ("", "X"):
            raw["Ad6s2h9c", path, prior] = decision(path, turn=prior)
    scope = dict(boards=["Ad6s2h"], tiers=["first", "families"])
    states, nodes = _study(base, raw, **scope)
    assert len(nodes) == len(states) == 4
    base["other-slug"] = nodes.pop("legacy-C-9c")
    after = nodes.pop("legacy-C-9c-X")
    nodes["other-child"] = dict(after, parent="other-slug")
    states, extra = _study(base, raw, published=nodes, **scope)
    assert len(states) == 4 and extra == nodes
    assert {s.status for s in states} == {"published"}


@pytest.mark.parametrize(
    "options",
    [
        {"turns": ["7s"]},
        {"turns": ["9x"]},
        {"turns": ["9c9h"]},
        {"flop_actions": ["R1.90-C"]},
        {"flop_actions": ["RAI-C"]},
        {"flop_actions": ["X-R1.9-R6-C"]},
        {"flop_actions": [XX], "branch": "call"},
        {"tiers": ["first"], "turns": ["As"]},
        {"tiers": ["compare"]},  # The teaching set is BTN only.
    ],
)
def test_exact_controls_refuse_wrong_cards_prices_or_scope(options):
    base, raw = _competing_bets(0.4)
    settings = {"boards": ["Ks7s2s"], "tiers": ["families"]} | options
    with pytest.raises(ValueError):
        _study(base, raw, **settings)


def test_unreviewed_turn_cannot_reuse_the_k72_monotone_nine_of_clubs_exception():
    base, raw = _competing_bets(0.4)
    # A single swap c <-> h maps these ranges perfectly, but it has never
    # been validated on the 9d. That is a different physical board.
    turn = raw_node(board="Ks7s2s9d", check=0.4)
    bb, ip = turn["players_info"]
    for seat in (bb, ip):
        seat["range"] = [0.0] * 1326
    for seat, hand, reach in (
        (bb, "AcQc", 0.24),
        (bb, "Th9h", 0.16),
        (ip, "Ac2d", 0.36),
        (ip, "4h3h", 0.04),
    ):
        seat["range"][index(hand)] = reach
        seat["hand_eqs"][index(hand)] = 0.5
    for row in turn["action_solutions"]:
        for before, after in [("AhQh", "AcQc"), ("Tc9c", "Th9h")]:
            row["strategy"][index(after)] = row["strategy"][index(before)]
    raw["Ks7s2s9d", XX, ""] = turn
    with pytest.raises(ValueError, match="turn holding"):
        _study(
            base,
            raw,
            boards=["Ks7s2s"],
            tiers=["families"],
            branch="xx",
            turns=["9d"],
        )


@pytest.mark.integration
def test_filtered_export_revalidates_unselected_cards_and_never_contacts_a_provider(
    turn_files,
):
    from scripts.study_turn_followups import main

    args, cache, output = turn_files
    args.extend(["--tier", "families", "--flop-actions", PAID, "--output", str(output)])
    base, _ = source()
    for card in ("9c", "Tc"):
        params = postflop_params(base["legacy"]) | {
            "board": "Ad6s2h" + card,
            "flop_actions": PAID,
        }
        raw = decision(PAID, turn="")
        raw["game"]["board"] = params["board"]
        _cache_path(cache, params).write_text(
            json.dumps({"is_null": False, "response": raw})
        )
        main(args + ["--turn", card], provider=lambda: pytest.fail("online"))
        if card == "9c":
            # The cache subsequently gains an unselected sibling. A Tc export
            # must retain the 9c root without publishing its checked child.
            other = params | {"turn_actions": "X"}
            _cache_path(cache, other).write_text(
                json.dumps({"is_null": False, "response": decision(PAID, turn="X")})
            )
    saved = output.read_text()
    # Appending a new card must not reorder the choices already in the reader.
    assert [n["board"] for n in json.loads(saved).values()] == ["Ad6s2h9c", "Ad6s2hTc"]
    _cache_path(cache, params).unlink()
    with pytest.raises(ValueError, match="Missing published"):
        main(args + ["--turn", "9c"], provider=lambda: pytest.fail("online"))
    assert saved == output.read_text() and not (cache / ".turn-followups").exists()


def test_check_raise_tier_holds_board_and_prices_fixed_for_depth_and_position():
    planned = routes(tiers=["check-raise"])
    assert {(r.board, r.turn) for r in planned} == {("Ks7d2h", "9c")}
    assert {r.label: r.flop for r in planned} == {
        "c20-BTN": "X-R1.1-R3.65-C",
        "c30-BTN": "X-R1.15-R3.8-C",
        "c50-BTN": "X-R1.2-R4-C",
        "c30-LJ": "X-R1.15-R3.8-C",
        "iso": "X-R2-R5.95-C",
        "hj3": "X-R3.8-R11.3-C",
    }
    contrast = routes(tiers=["check-raise"], turns=["7c", "Ac"], lines=["iso"])
    assert [(r.flop, r.turn) for r in contrast] == [
        ("X-R2-R5.95-C", "7c"),
        ("X-R2-R5.95-C", "Ac"),
    ]
    with pytest.raises(ValueError):
        routes(tiers=["check-raise"], flop_actions=[PAID])


RAISED = "X-R1.9-R7.1-C"
XR = dict(tiers=["families"], boards=["Ks7s2s"], flop_actions=[RAISED])


def _raised():
    from tests.test_study_raise_prices import book

    # 80% raise then a 1/3 call reaches more deals than the immediate 10% call.
    base, bets, read, key, facing = book(checked=True, code="R7.1", frequency=0.8)
    base.update(bets)
    raw = {(n["board"], *n["line"][1:]): read(n) for n in base.values() if n["board"]}
    params = postflop_params(base[key]) | {"flop_actions": RAISED[:-2]}
    base["facing"] = extract(facing, params, key)
    raw["Ks7s2s", RAISED[:-2], ""] = facing
    return base, raw


def test_check_raise_conditions_both_hands_and_calls_only_the_difference():
    base, raw = _raised()
    for action in ("", "X"):
        turn = raw_node(action, board="Ks7s2s5h")
        game = turn["game"]
        game["pot"] = 19.9
        game["current_street"].update(start_pot=19.9, end_pot=19.9)
        for seat in game["players"]:
            seat["current_stack"] = 20.8
        bb, ip = turn["players_info"]
        bb["range"][index("AhQh")] = 0.6 * 0.1 * 0.8 * (0.1 if action else 1)
        bb["range"][index("Tc9c")] = 0.4 * 0.1 * 0.8 * (0.1 if action else 1)
        ip["range"][index("Ah2d")] = 0.9 * 0.9 / 3
        ip["range"][index("4c3c")] = 0
        if action:
            for row in turn["action_solutions"]:
                row["total_frequency"] = row["strategy"][index("Ah2d")]
        raw["Ks7s2s5h", RAISED, action] = turn
    states, nodes = _study(base, raw, turns=["5h", "9c"], **XR)
    # AhQh blocks Ah2d. Only Tc9c vs Ah2d follows X, B, R, C, and 9c kills it.
    assert [s.status for s in states] == [
        "cached",
        "cached",
        "unreachable",
        "conditional",
    ]
    assert states[0].flop_weight == pytest.approx(
        0.4 * 0.9 * 0.1 * 0.9 * 0.8 / 3 / 0.46
    )
    root, after = nodes.values()
    assert (root["parent"], root["actor"], root["pot"]) == ("facing", "BB", 19.9)
    assert (after["parent"], after["actor"], after["pot"]) == (
        states[0].key,
        "LJ",
        19.9,
    )
    assert after["line"][1:] == [RAISED, "X"]
    # Replaying a prior check-raise never makes it a ranked opening bet.
    replay, exported = _study(
        base,
        raw,
        tiers=["families"],
        boards=["Ks7s2s"],
        branch="call",
        turns=["5h"],
        published=nodes,
        replay_published=True,
    )
    assert [s.route.flop for s in replay[::2]] == [PAID, RAISED]
    assert exported == nodes


def test_missing_check_raise_price_reports_the_next_dependency_without_fetching():
    base, raw = _raised()
    bet = base.pop("facing")["parent"]
    for pending in (bet + "=R7.1", base[bet]["parent"] + "=R1.9"):
        states, nodes = _study(
            base, raw, **XR, fetch=lambda _: pytest.fail("unverified previous action")
        )
        assert not nodes
        assert [(s.status, s.key) for s in states] == [("needs-price", pending)]
        base.pop(bet, None)


@pytest.mark.parametrize("bad", ["substitute", "invested", "parent", "range"])
def test_replay_rejects_corrupt_flop_check_raise_before_requesting_turn(bad):
    base, raw = _raised()
    response = raw["Ks7s2s", RAISED[:-2], ""]
    game = response["game"]
    if bad == "substitute":
        game["is_hand_spot_substitute"] = True
    if bad == "invested":
        next(p for p in game["players"] if p["is_active"])["chips_on_table"] = 0
    if bad == "parent":
        base["facing"]["parent"] = "c30-LJ-Ks7s2s-X"
    if bad == "range":
        response["players_info"][0]["range"][index("Tc9c")] = 0.04
    with pytest.raises(ValueError, match="facing"):
        _study(base, raw, **XR, fetch=lambda _: pytest.fail("corrupt prior action"))


@pytest.mark.integration
def test_turn_reader_includes_selected_fourbet_parents_of_public_prices():
    from scripts.study_turn_followups import _sources

    folder = Path(__file__).parents[1] / "cloudflare/study"
    base, turns = _sources(folder)
    history = base | turns
    assert {n["parent"] for n in history.values() if n["board"]} <= history.keys()
