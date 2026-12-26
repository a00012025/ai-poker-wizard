"""Small teaching contrasts over full GTOW flop reports, never raw solution dumps."""

from collections import defaultdict
from functools import cache
from itertools import permutations

from src.gtow.solution_url import build_solution_url
from src.hands.position_constants import POSITION_ORDERS
from src.post_session.aggregate_report import _flop_key
from src.post_session.live_gtow import ProviderAccessDenied, ReportSpot

RANKS = "23456789TJQKA"


@cache
def multiplicity(board: str) -> int:
    # Paired boards may be fixed by non-identity permutations.
    return len(
        {
            frozenset(
                zip(
                    board[::2], board[1::2].translate(str.maketrans("cdhs", "".join(p)))
                )
            )
            for p in permutations("cdhs")
        }
    )


def _span(ranks: list[int]) -> int:
    span = max(ranks) - min(ranks)
    return min(span, sorted(ranks)[1] - 1) if 14 in ranks else span


def family(board: str) -> str:
    """Exclusive teaching partition, with the wheel also counted as a straight."""
    ranks = [RANKS.index(rank) + 2 for rank in board[::2]]
    if len(set(ranks)) == 1:
        return "trips"
    if len(set(ranks)) == 2:
        return "pairHigh" if sorted(ranks)[1] >= 10 else "pairLow"
    suits = len(set(board[1::2]))
    if suits == 1:
        return "mono"
    span = _span(ranks)
    if span <= 4:
        return {2: "run", 3: "gap1", 4: "gap2"}[span]
    if sorted(ranks)[1] >= 10:
        return "broad"
    if max(ranks) == 14:
        return "aceDry" if suits == 3 else "aceWet"
    if max(ranks) >= 12:
        return "king"
    return "jack" if max(ranks) >= 10 else "small"


def index_checks(checks):
    out = {_flop_key(board): rate for board, rate in checks.items()}
    if len(out) != len(checks):
        raise ValueError("duplicate suit-equivalent boards")
    return out


def paired_frequencies(oop_checks, ip_checks, *, include_all=False):
    """Per 100 uniformly dealt flops, with each seat playing its own node.

    The IP report averages every flop, even where OOP checks very rarely.
    Only the paths starting with a check use the OOP check weight. This is
    not card-removal-weighted for a player's particular starting hand.
    """

    ip = index_checks(ip_checks)
    if ip.keys() != index_checks(oop_checks).keys():
        raise ValueError("different flop sets")
    groups = defaultdict(list)
    for board, check in oop_checks.items():
        ip_bet = 1 - ip[_flop_key(board)]
        row = (multiplicity(board), 1 - check, ip_bet, check * ip_bet)
        groups[family(board)].append(row)
        if include_all:
            groups["all"].append(row)

    out = {}
    for name, rows in groups.items():
        n = sum(row[0] for row in rows)
        out[name] = {
            label: round(100 * sum(r[0] * r[i] for r in rows) / n, 6)
            for i, label in enumerate(("lead", "ip", "after"), 1)
        }
    return out


def labels(board: str) -> list[str]:
    ranks = set(board[::2])
    suits = len(set(board[1::2]))
    groups = ["all", ("mono", "two", "rainbow")[suits - 1]]
    high = max(ranks, key=RANKS.index)
    groups.append(
        "A"
        if high == "A"
        else "KQ"
        if high in "KQ"
        else "JT"
        if high in "JT"
        else "low"
    )
    if len(ranks) < 3:
        groups.append("paired" if len(ranks) == 2 else "trips")
    elif _span([RANKS.index(rank) + 2 for rank in ranks]) <= 4:
        groups.append("straight")
    else:
        groups.append("other")
    return groups


def summarize(rows, actor, pot, remaining=float("inf"), *, exclude_examples=()):
    values = []
    for row in rows:
        freq = row["frequencies"]
        if (
            freq.get("X") is None
            or None in freq.values()
            or abs(sum(freq.values()) - 1) > 0.001
        ):
            raise ValueError("Unsolved action on " + row["board"])
        player = next(p for p in row["players"] if p["position"] == actor)
        small = sum(
            f
            for k, f in freq.items()
            if k != "X" and (remaining if k == "RAI" else float(k[1:])) <= 0.4 * pot
        )
        values.append(
            (
                row["board"],
                multiplicity(row["board"]),
                1 - freq["X"],
                small,
                player["eq"],
                player["ev"],
            )
        )
    count = sum(t[1] for t in values)
    bet, small, eq, ev = (sum(t[1] * t[i] for t in values) / count for i in range(2, 6))
    # Rounded solver frequencies may sum a few units above one.
    small = min(small, bet)
    example = min(
        (t for t in values if t[0] not in exclude_examples),
        key=lambda t: abs(t[2] - bet),
    )

    def endpoint(pick):
        item = pick(values, key=lambda t: t[2])
        return {"board": item[0], "bet": round(100 * item[2], 2)}

    return {
        "n": len(rows),
        "count": count,
        "bet": round(100 * bet, 2),
        "small": round(100 * small, 2),
        "eq": round(100 * eq, 2),
        "ev": round(ev, 3),
        "board": example[0],
        "exampleBet": round(100 * example[2], 2),
        "min": endpoint(min),
        "max": endpoint(max),
    }


def comparison_groups(rows, actor, pot, remaining):
    """Overlapping feature cuts and 13 disjoint families from the same 1,755 flops."""
    groups = defaultdict(list)
    for row in rows:
        for label in dict.fromkeys([*labels(row["board"]), family(row["board"])]):
            groups[label].append(row)
    summaries = {
        key: summarize(items, actor, pot, remaining) for key, items in groups.items()
    }
    if summaries["all"]["count"] != 22100:
        raise ValueError("Incomplete flop space")
    return summaries


def report(source, owner, depth, position, checked):
    size = {20: 2, 30: 2.1, 50: 2.3}[depth]
    line = ["F"] * 7 + ["C"]
    line[POSITION_ORDERS[8].index(position)] = f"R{size}"
    spot = ReportSpot(
        effective_bb=depth,
        preflop_actions="-".join(line),
        flop_actions="X" if checked else "",
    )
    data = source.aggregate_report(owner, spot, limit=1755)
    if data["status"] == "access_denied":
        raise ProviderAccessDenied()
    actor = position if checked else "BB"
    if (
        data["status"] != "ok"
        or data["position"] != actor
        or data["depth_approximation"]
        or data["board_count"] != 1755
        or len({row["board"] for row in data["rows"]}) != 1755
    ):
        raise ValueError(
            f"{position} {depth} {actor}: {data['status']} missing or mismatched"
        )
    summaries = comparison_groups(data["rows"], actor, 2 * size + 1.5, depth - size)
    params, _ = spot.provider_params()
    url = build_solution_url(
        dict(params, history_spot=len(line) + int(checked)), "BOARD"
    )
    return {"size": size, "url": url, "tree": params["gametype"], "groups": summaries}


def family_lookup():
    """Coarse browser lookup. Family depends only on rank multiset and suit count."""
    from itertools import combinations

    return {
        "".join(c[0] for c in cards) + str(len({c[1] for c in cards})): family(
            "".join(cards)
        )
        for cards in combinations([r + s for r in RANKS for s in "cdhs"], 3)
    }
