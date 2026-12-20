"""Plan runouts from complete, verified flop lines. No live adapter or private data."""

import json
from pathlib import Path

import pytest

from scripts.study_equity import _cache_path
from scripts.study_family_points import _reader_sources
from src.solver.strategy import combo_index_for_hand as index
from src.study.course import postflop_params
from src.study.family_points import family_plan
from src.study.nodes import extract
from src.study.turn_followups import routes, scan
from tests.test_study_priced_replies import raw_node, sample
from tests.test_study_turn_followups import (
    PAID,
    XX,
    decision,
    files as turn_files,
    source,
)


@pytest.mark.integration
def test_all_flop_families_start_with_btn_and_keep_each_legal_history_separate():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    base = _reader_sources(folder, include_families=True)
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
