"""Compact distributions for previously verified heads-up flop reports."""

from collections import defaultdict
from decimal import Decimal

from src.post_session.aggregate_report import _flop_key, report_view
from src.study.flops import RANKS, family, multiplicity, paired_frequencies, summarize
from src.study.matchups import order


def _changes(board):
    """Replace exactly one rank, keeping its suit and the other two cards."""
    for i in (0, 2, 4):
        for rank in RANKS:
            if rank == board[i]:
                continue
            other = board[:i] + rank + board[i + 1 :]
            cards = [other[j : j + 2] for j in (0, 2, 4)]
            if len(set(cards)) == 3:
                yield "".join(
                    sorted(cards, key=lambda c: RANKS.index(c[0]), reverse=True)
                )


def family_spread(rows, actor, pot, remaining):
    """Use the same tie order and price cut as the published family summary."""
    group = summarize(rows, actor, pot, remaining)
    bins = [0] * 10
    prices = {}
    index = {}
    for row in rows:
        board = row["board"]
        # 1 - 0.9 as a float can land on the wrong side of 10%. Never
        # bin the rounded public percentages or weight IP by OOP's check.
        bet = 1 - Decimal(str(row["frequencies"]["X"]))
        bins[min(9, int(10 * bet))] += multiplicity(board)
        prices[board] = bet
        index[_flop_key(board)] = row

    def example(board):
        row = index[_flop_key(board)]
        one = summarize([row], actor, pot, remaining)
        # A weighted mean of one board can still round differently at
        # halfway values. Match the board label used by the report.
        bet = one["exampleBet"]
        return {
            "board": board,
            "bet": bet,
            "small": min(one["small"], bet),
            "eq": one["eq"],
        }

    anchors = [group["min"]["board"], group["board"], group["max"]["board"]]
    result = {"bins": bins, "examples": [example(b) for b in anchors]}
    # A contrast below one percentage point adds noise. In a tie prefer
    # the lower-frequency anchor and keep replacement order deterministic.
    best = 0
    for i in (0, 2):
        source = anchors[i]
        for changed in _changes(source):
            candidate = index.get(_flop_key(changed))
            if candidate is None:
                continue
            delta = abs(prices[source] - prices[candidate["board"]])
            if delta >= Decimal("0.01") and delta > best:
                best = delta
                result["matched"] = {"anchor": i, **example(changed)}
    return result


def _route(line, role):
    return "/".join(
        (
            format(line["depth"], "g"),
            line["pot"],
            line["opener"],
            line["defender"],
            role,
        )
    )


def _verify_entry(entry):
    if len(entry) != 13 or sum(sum(g["bins"]) for g in entry.values()) != 22100:
        raise ValueError("incomplete spread")


class SpreadBatch:
    """Receive only replay's verified sides and emit those on published routes."""

    def __init__(self, initial=None, *, matchups=()):
        self._entries = {} if initial is None else dict(initial)
        self._waiting = {}
        if initial is not None:
            for entry in self._entries.values():
                _verify_entry(entry)
            if self.published(matchups) != initial:
                raise ValueError("spread baseline does not match report baseline")

    def add(self, line, checked, raw):
        actor = order(line["opener"], line["defender"])[checked]
        key = _route(line, "ip" if checked else "oop")
        data = report_view(raw, "", None, None, {}, None, None, True, 0, 1755)
        if (
            data.get("position") != actor
            or data.get("board_count") != 1755
            or key in self._entries
        ):
            raise ValueError("incomplete, mismatched or duplicate report")
        groups = defaultdict(list)
        for row in data["rows"]:
            groups[family(row["board"])].append(row)
        prices = (float(a[1:]) for a in line["line"].split("-") if a.startswith("R"))
        remaining = line["depth"] - max(prices)
        entry = {
            name: family_spread(rows, actor, line["potBb"], remaining)
            for name, rows in groups.items()
        }
        _verify_entry(entry)
        self._entries[key] = entry
        # Joining averages loses which flops were actually checked. Keep
        # just the check rates until the other side has passed replay.
        checks = {r["board"]: r["frequencies"]["X"] for r in data["rows"]}
        prior = self._waiting.pop(_route(line, "oop" if checked else "ip"), None)
        if prior is None:
            self._waiting[key] = (line, entry, checks)
            return
        parent, saved, other = prior
        if parent != line:
            raise ValueError("different preflop paths")
        flows = paired_frequencies(other, checks) if checked else paired_frequencies(checks, other)
        for groups, peer in ((entry, other), (saved, checks)):
            by_key = {_flop_key(board): round(100 * (1 - p), 3) for board, p in peer.items()}
            for name, group in groups.items():
                group["flow"] = flows[name]
                examples = group["examples"] + ([group["matched"]] if "matched" in group else [])
                for e in examples:
                    e["other"] = by_key[_flop_key(e["board"])]

    def published(self, matchups):
        result = {}
        for line in matchups:
            for role in ("oop", "ip"):
                key = _route(line, role)
                if key not in self._entries:
                    continue
                entry = self._entries[key]
                known = line[role].get("groups", {})
                for name, values in entry.items():
                    center = values["examples"][1]
                    expected = known.get(name, {})
                    if (center["board"], center["bet"]) != (
                        expected.get("board"),
                        expected.get("exampleBet"),
                    ):
                        raise ValueError("unmatched report example")
                result[key] = entry
        return result
