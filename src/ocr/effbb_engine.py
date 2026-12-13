"""Replay Natural8 actions in betting order to find effective-stack opponents."""

from dataclasses import dataclass

from src.hands.position_constants import POSITION_ORDERS

_STREETS = ("preflop", "flop", "turn", "river")
_BLINDS = {"SB": 0.5, "BB": 1.0}
_WAGERS = {"raise", "bet", "all-in"}
_VOLUNTARY = _WAGERS | {"call"}


@dataclass
class AssignedAction:
    street: str
    position: str | None
    is_hero: bool
    action: str
    size: float | None


@dataclass
class EngineResult:
    contribution: dict[str, float]
    relevant_opponents: list[str]
    rule: str | None
    rule_ceiling: float | None
    hero_folded: bool
    hero_all_in: bool


def _streets(columns):
    streets = {}
    for column in columns:
        name = (column.get("name") or "").lower()
        if "blind" in name:
            continue
        if "pre" in name:
            name = "preflop"
        if name in _STREETS:
            streets[name] = column.get("entries") or []
    if "preflop" not in streets and "flop" in streets:
        streets["preflop"] = streets.pop("flop")
    return streets


def _actions(entries, hero):
    """A conflicting hero tag is credible only when no better hero row exists."""
    has_hero = any(
        row.get("type") == "hero" and (not row.get("position") or row["position"] == hero)
        for row in entries
    )
    seen = set()
    voluntary = False
    for row in entries:
        pos = row.get("position")
        action = (row.get("action") or "").strip().lower()
        is_hero = row.get("type") == "hero"
        if is_hero and has_hero and pos and pos != hero:
            if pos in seen:
                continue  # duplicate opponent sticker (TM5873208532)
            is_hero = False
        if is_hero:
            if voluntary and action == "fold" and not pos:
                continue  # reaction sticker after hero acted (TM5863067496)
            voluntary |= action in _VOLUNTARY
        elif pos:
            seen.add(pos)
        yield is_hero, action, row.get("size")


def _assign(streets, order, hero):
    """Hero anchors a cyclic walk. Remove folds and all-ins between streets."""
    inactive = set()
    # Blinds are last in POSITION_ORDERS. Heads-up BB acts first postflop.
    postflop = order[::-1] if len(order) == 2 else order[-2:] + order[:-2]
    for street in _STREETS:
        sequence = order if street == "preflop" else postflop
        live = [pos for pos in sequence if pos not in inactive]
        cursor = 0
        for is_hero, action, size in _actions(streets.get(street, []), hero):
            pos = None
            if is_hero and hero in live:
                pos = hero
                cursor = live.index(hero) + 1
            else:
                for _ in live:
                    seat = live[cursor % len(live)]
                    cursor += 1
                    if seat != hero:
                        pos = seat
                        break
            if pos and action in ("fold", "all-in"):
                inactive.add(pos)
            yield AssignedAction(street, pos, is_hero, action, size)


def _contributions(rows):
    """Calls add chips. Raises replace the committed amount on that street."""
    totals = {p: blind for p, blind in _BLINDS.items() if any(r.position == p for r in rows)}
    for street in _STREETS:
        levels = {}
        for row in rows:
            pos = row.position
            if not pos or row.street != street:
                continue
            blind = _BLINDS.get(pos, 0.0) if street == "preflop" else 0.0
            current = levels.get(pos, blind)
            if row.action in _WAGERS:
                levels[pos] = max(row.size or 0.0, current)
            elif row.action == "call":
                levels[pos] = current + (row.size or 0.0)
            elif row.action in ("fold", "check"):
                levels[pos] = current
        for pos, amount in levels.items():
            prior = totals.get(pos, 0.0)
            totals[pos] = max(prior, amount) if street == "preflop" else prior + amount
    return totals


def _uncalled_shove_ceiling(rows, contributions):
    """Bound by total investment, including streets before the shove (TM5880480237)."""
    best = None
    for i, jam in enumerate(rows):
        if jam.action != "all-in" or not jam.size or not jam.position:
            continue
        if any(
            r.street == jam.street and r.position != jam.position and r.action in _VOLUNTARY
            for r in rows[i + 1:]
        ):
            continue
        # A short all-in that only calls the standing bet is not a shove.
        bets = {}
        for row in rows[:i]:
            if row.street != jam.street or row.position in (None, jam.position):
                continue
            if row.action in _WAGERS:
                bets[row.position] = row.size or 0.0
            elif row.action == "call":
                bets[row.position] = bets.get(row.position, 0.0) + (row.size or 0.0)
        if jam.size <= max(bets.values(), default=0.0) + 0.25:
            continue
        amount = contributions.get(jam.position, jam.size)
        if best is None or amount < best:
            best = amount
    return best


def analyze(columns, table_size, hero_position) -> EngineResult:
    order = POSITION_ORDERS.get(table_size, [])
    rows = list(_assign(_streets(columns), order, hero_position)) if hero_position in order else []
    contributions = _contributions(rows)
    # Stop at hero's last fold. All-in players still contest the pot.
    cutoff = max((i + 1 for i, r in enumerate(rows) if r.is_hero and r.action == "fold"), default=0)
    decision = rows[:cutoff] if cutoff else rows
    relevant = {r.position for r in decision if r.position and r.position != hero_position}
    relevant.difference_update(r.position for r in decision if r.action == "fold")
    hero_jam = any(r.is_hero and r.action == "all-in" for r in rows)
    walkover = False
    if not cutoff and hero_position in order and all(r.street == "preflop" for r in rows):
        if not any(r.action == "all-in" for r in rows):
            # Seats behind and earlier entrants bind even if they later fold.
            index = order.index(hero_position)
            relevant.update(order[index + 1:])
            first = {}
            for row in rows:
                if not row.is_hero and row.position in order[:index]:
                    first.setdefault(row.position, row.action)
            relevant.update(p for p, action in first.items() if action != "fold")
        walkover = (
            any(r.is_hero and r.action in ("raise", "bet") for r in rows)
            and not any(not r.is_hero and r.action in _VOLUNTARY for r in rows)
        )

    ceiling = None
    if walkover:
        rule = "M2"
        relevant = relevant or {"BB"}
    else:
        ceiling = _uncalled_shove_ceiling(rows, contributions)
        rule = "M3" if relevant else None
        if ceiling is not None:
            rule = "M1"
            ceiling = round(ceiling, 1)
    return EngineResult(contributions, sorted(relevant), rule, ceiling, bool(cutoff), hero_jam)
