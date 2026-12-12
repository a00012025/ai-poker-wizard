"""Reconstruct committed chips from panel actions before applying seat geometry."""

from dataclasses import dataclass

from .n8_actions import _fuzzy_name_match, _panel_columns


@dataclass(frozen=True)
class Investment:
    hero: float
    opponent_allin: float | None
    per_opponent: float
    opponents: int
    names: list[str]
    entered: set[str]
    active: set[str]
    pot_bound: float | None
    matched_shove: float | None
    hero_shove: float | None
    opponent_shove: float | None
    postflop: bool
    preflop_allin: bool
    hero_folded: bool
    hero_called_shove: bool


def _action(entry):
    return (entry.get("action") or "").lower()


def _totals(entries, *, known_only=False):
    """Calls add chips, while raises and shoves replace the street total."""
    hero = opponent = 0.0
    for entry in entries:
        action = _action(entry)
        if action in ("fold", "check"):
            continue
        size = entry.get("size") or 0.0
        replaces = action in ("raise", "all-in")
        if known_only and not replaces and action not in ("call", "bet"):
            continue
        if entry.get("type") == "hero":
            hero = size if replaces else hero + size
        else:
            opponent = size if replaces else opponent + size
    return hero, opponent


def _postflop_spend(entries, pot, next_pot):
    """Return hero, opponents combined, and the matched amount per opponent."""
    hero, opponent = _totals(entries, known_only=True)
    last = entries[-1]
    action = _action(last)
    hero_last = last.get("type") == "hero"
    if pot is not None and next_pot is not None:
        delta = next_pot - pot
        if action == "fold" and hero_last:
            hero = max(0.0, min(hero, delta))
        elif action in ("fold", "call") and not hero_last:
            hero = min(hero, opponent)
        return hero, max(0.0, delta - hero), hero

    # No next header. An unsized call matches the bet and folds return excess.
    if action == "fold" and hero_last:
        opponent = min(opponent, hero)
    elif action in ("fold", "call") and not hero_last:
        if action == "call" and last.get("size") is None:
            opponent = max(opponent, hero)
        hero = min(hero, opponent)
    return hero, opponent, min(hero, opponent)


def _opponent_allin_display(streets, all_stacks, hero_stack):
    """An all-in leaves zero displayed chips, except returned excess after a fold."""
    display = None
    for col in streets:
        entries = col.get("entries", [])
        if len(entries) < 2:
            continue
        hero, opponent = _totals(entries)
        last = entries[-1]
        hero_last = last.get("type") == "hero"
        if _action(last) == "call":
            short_call = opponent < hero - 0.5
            if (not hero_last and short_call) or (hero_last and not short_call and _opponent_jammed(entries)):
                display = display or 0.0
        elif _action(last) == "fold" and hero_last and opponent > hero:
            for stack in all_stacks or []:
                if stack != hero_stack and abs(stack - (opponent - hero)) < 0.5:
                    display = stack
                    break
    return display


def _opponent_jammed(entries):
    return any(e.get("type") != "hero" and _action(e) == "all-in" for e in entries)


def _pot_bound(pots, streets):
    """Headers omit the last street; include only its matched chips."""
    positive = [p for p in pots.values() if isinstance(p, (int, float)) and p > 0]
    if not positive:
        return None
    for street in reversed(streets):
        entries = street.get("entries", [])
        if any(_action(e) not in ("fold", "check") for e in entries):
            return max(positive) + 2 * max(0.0, min(_totals(entries)))
    return max(positive)


def _actor(entry):
    return entry.get("type"), entry.get("player_name")


def _later_actions(streets):
    """A player who acts on a later street cannot already have gone all-in."""
    last_action = {}
    last_shove = {}
    hero_street = -1
    for index, col in enumerate(streets):
        for entry in col.get("entries", []):
            action = _action(entry)
            if action in ("fold", "check"):
                continue
            actor = _actor(entry)
            if actor[0] == "hero":
                hero_street = index
            if actor[1] is not None:
                last_action[actor] = index
                if action == "all-in":
                    last_shove[actor] = index
    return hero_street, {actor for actor, index in last_shove.items() if last_action[actor] > index}


def _covering_player_folds(shover, size, committed, remaining):
    """A player already covering this jam cannot fold to it (TM5878838751)."""
    for row in remaining:
        if _action(row) != "fold":
            continue
        hero = row.get("type") == "hero"
        name = row.get("player_name")
        if size <= 0.25:
            return True
        for key, amount in committed.items():
            if key == shover or amount < size - 0.25 or hero != (key[0] == "hero"):
                continue
            if hero or (key[1] and name and _fuzzy_name_match(key[1], name)):
                return True
    return False


def _matched_shove(blinds_col, preflop_col, streets):
    """Cap depth at the smallest legal called all-in, including earlier investments."""
    hero_street, false_shoves = _later_actions(streets)
    prior = {}
    for entry in (blinds_col or {}).get("entries", []):
        action = _action(entry)
        size = entry.get("size")
        if size and any(label in action for label in ("sb", "bb", "ante", "blind")):
            actor = _actor(entry)
            prior[actor] = max(prior.get(actor, 0.0), size)

    floors = []
    for index, col in enumerate(streets):
        entries = col.get("entries", [])
        committed = {}
        blinds = {}
        shoves = []
        for i, entry in enumerate(entries):
            action = _action(entry)
            if action in ("fold", "check"):
                continue
            actor = _actor(entry)
            # Unnamed opponents cannot be linked reliably. Hero is a single
            # stream even when unnamed, so raises and calls still add up.
            key = (*actor, i if actor[1] is None and actor[0] != "hero" else None)
            size = entry.get("size") or 0.0
            if col is preflop_col and entry.get("position"):
                credit = {"BB": 1.0, "SB": 0.5}.get(entry["position"], 0.0)
                blinds.setdefault(key, credit)
            if (action == "all-in" and size > 0 and actor not in false_shoves
                    and (actor[0] != "hero" or index == hero_street)
                    and not _covering_player_folds(key, size, committed, entries[i + 1:])):
                shoves.append((key, size))
            if action in ("raise", "all-in", "bet"):
                committed[key] = size
            elif action == "call":
                committed[key] = committed.get(key, 0.0) + size

        # A blind caller's displayed amount excludes the posted chips.
        for key, size in shoves:
            if any(other != key and total + blinds.get(other, 0.0) >= size - 0.5
                   for other, total in committed.items()):
                floors.append(size + prior.get(key[:2], 0.0))
        for key, total in committed.items():
            actor = key[:2]
            prior[actor] = prior.get(actor, 0.0) + total

    return min(floors, default=None)


def _uncalled_shoves(entries, postflop):
    """An uncalled jam reveals the shover's starting stack directly."""
    hero_actions = {_action(e) for e in entries if e.get("type") == "hero"}
    jams = [(i, e) for i, e in enumerate(entries) if _action(e) == "all-in" and e.get("size")]
    if not jams:
        return None, None
    i, last = jams[-1]
    if any(_action(e) != "fold" for e in entries[i + 1:]):
        return None, None
    if last.get("type") == "hero" and not postflop:
        return last["size"], None
    if "all-in" not in hero_actions and hero_actions.intersection({"raise", "call", "bet"}):
        return None, min(e["size"] for _, e in jams)
    return None, None


def read_investment(columns, hero_position, hero_stack, all_stacks):
    blinds_col, preflop_col, street_cols, _ = _panel_columns(columns)
    # ---- Determine hero blind ----
    hero_blind = 0.0

    if blinds_col:
        for entry in blinds_col.get("entries", []):
            action_text = _action(entry)
            size = entry.get("size")
            if entry.get("type") == "hero":
                if "sb" in action_text or size == 0.5:
                    hero_blind = 0.5
                elif "bb" in action_text or size == 1.0:
                    hero_blind = 1.0

    if not hero_blind:
        hero_blind = {"BB": 1.0, "SB": 0.5}.get(hero_position, 0.0)

    pot_by_street = {col["name"].lower(): col["pot"] for col in columns if col.get("pot") is not None}
    preflop_pot = pot_by_street.get("pre-flop") or pot_by_street.get("preflop")
    flop_pot = pot_by_street.get("flop")
    n_opp_preflop = 0
    hero_preflop_total = 0.0
    opp_names_entered = []
    opp_entered_positions = set()
    opp_folded_positions = set()
    current_bet = 1.0
    if preflop_col:
        entries = preflop_col.get("entries", [])
        hero_rows = [e for e in entries if e.get("type") == "hero"]
        trusted_sb_limp = (
            hero_position == "SB"
            and len(hero_rows) == 1
            and hero_rows[0].get("position") == "SB"
            and _action(hero_rows[0]) == "call"
            and hero_rows[0].get("_position_missing_before_order") is False
        )

        for entry in entries:
            action = _action(entry)
            size = entry.get("size") or 0.0
            is_hero = entry.get("type") == "hero"

            if action == "fold":
                if not is_hero and entry.get("position"):
                    opp_folded_positions.add(entry["position"])
                continue

            if is_hero:
                if action in ("raise", "all-in"):
                    hero_preflop_total = size
                    current_bet = size
                elif action == "call":
                    hero_preflop_total = max(hero_blind + size, current_bet)
            else:
                # A BB check after Hero limps exercises the free option and
                # still contests the pot. Leaving BB out makes the later
                # streets look like a walkover and can bind Hero's uninvested
                # displayed stack instead of either player's starting stack.
                bb_checked_hero_limp = (
                    trusted_sb_limp and not n_opp_preflop
                    and action == "check" and entry.get("position") == "BB"
                    and entry.get("_position_missing_before_order") is False
                    and hero_preflop_total >= 1.0 and current_bet <= 1.05
                )
                if action in ("call", "raise", "bet", "all-in") or bb_checked_hero_limp:
                    n_opp_preflop += 1
                    opp_name = entry.get("player_name")
                    if opp_name:
                        opp_names_entered.append(opp_name)
                    if entry.get("position"):
                        opp_entered_positions.add(entry["position"])
                    if action in ("raise", "all-in"):
                        current_bet = size

        if hero_preflop_total == 0.0 and hero_blind > 0:
            hero_preflop_total = hero_blind

    opp_preflop_total = current_bet if n_opp_preflop else 0.0
    if flop_pot is not None and preflop_pot is not None and n_opp_preflop == 1:
        total_opp_new = flop_pot - preflop_pot - (hero_preflop_total - hero_blind)
        if opp_preflop_total - total_opp_new < -0.3:
            opp_preflop_total = total_opp_new

    hero = hero_preflop_total
    opponents = opp_preflop_total
    matched = 0.0
    pots = [pot_by_street.get(c["name"].lower()) for c in street_cols] + [None]
    for i, col in enumerate(street_cols):
        entries = col.get("entries", [])
        if entries:
            own, other, shared = _postflop_spend(entries, pots[i], pots[i + 1])
            hero += own
            opponents += other
            matched += shared

    all_cols = [col for col in [preflop_col, *street_cols] if col]
    preflop = preflop_col.get("entries", []) if preflop_col else []
    postflop = any(_street.get("entries") and _street["name"].lower() in ("flop", "turn", "river")
                   for _street in columns)
    hero_jam, other_jam = _uncalled_shoves(preflop, postflop)
    display = _opponent_allin_display(street_cols, all_stacks, hero_stack)
    actions = [col.get("entries", []) for col in all_cols]
    return Investment(
        hero=hero,
        opponent_allin=display + opponents if display is not None else None,
        per_opponent=opp_preflop_total + matched,
        opponents=n_opp_preflop,
        names=opp_names_entered,
        entered=opp_entered_positions,
        active=opp_entered_positions - opp_folded_positions,
        pot_bound=_pot_bound(pot_by_street, all_cols),
        matched_shove=_matched_shove(blinds_col, preflop_col, all_cols),
        hero_shove=hero_jam,
        opponent_shove=other_jam,
        postflop=postflop,
        preflop_allin=any(_action(e) == "all-in" for e in preflop),
        hero_folded=any(e.get("type") == "hero" and _action(e) == "fold"
                        for entries in actions for e in entries),
        hero_called_shove=any(
            _opponent_jammed(entries) and any(
                e.get("type") == "hero" and _action(e) == "call" for e in entries
            ) for entries in actions
        ),
    )
