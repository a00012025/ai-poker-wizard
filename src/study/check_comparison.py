"""Compare two verified reports on flops present at both IP decisions."""

from collections import defaultdict

from src.post_session.aggregate_report import _flop_key
from src.study.flops import family, index_checks, multiplicity, paired_frequencies


def common_flows(first, second):
    """OOP and IP inputs are check rates. Examples show checks at both seats."""
    pairs = []
    for direct, checked in (first, second):
        oop, ip = index_checks(direct), index_checks(checked)
        if not ip.keys() <= oop.keys():
            raise ValueError("IP flop has no OOP report")
        pairs.append((oop, ip))
    common = pairs[0][1].keys() & pairs[1][1].keys()
    if not common:
        raise ValueError("no shared IP flops")
    names = {_flop_key(board): board for board in first[0]}
    boards = {k: names[k] for k in sorted(common)}
    groups = defaultdict(list)
    for k, board in boards.items():
        groups[family(board)].append(k)
    groups["all"] = list(boards)
    flows = [
        paired_frequencies(
            {b: oop[k] for k, b in boards.items()},
            {b: ip[k] for k, b in boards.items()},
            include_all=True,
        )
        for oop, ip in pairs
    ]

    def delta(k):
        return pairs[1][0][k] * pairs[1][1][k] - pairs[0][0][k] * pairs[0][1][k]

    def example(k):
        return {
            "board": boards[k],
            "oop": [round(100 * oop[k], 5) for oop, _ in pairs],
            "ip": [round(100 * ip[k], 5) for _, ip in pairs],
        }

    return {
        label: {
            "n": len(keys),
            "count": sum(multiplicity(boards[k]) for k in keys),
            "rates": [flow[label] for flow in flows],
            "examples": [example(f(keys, key=delta)) for f in (min, max)],
        }
        for label, keys in groups.items()
    }
