"""Infer Natural8 seat order and carry it across streets."""

from src.hands.position_constants import POSITION_ORDERS

from .panel_entries import _estimate_table_size, _fuzzy_name_match


def assign_seats(entries, blinds, diagnostics):
    """Assign first-round seats in place. Later actions reuse an existing seat."""
    for entry in entries:
        if "_position_missing_before_order" not in entry:
            entry["_position_missing_before_order"] = not (entry.get("position") or "").strip()

    estimate, reaction = _estimate_table_size(entries)
    diagnostics["estimate_used_reaction_signal"] = reaction
    players = count = min(max(estimate, 2), 8)
    # A walk has no BB decision. Count that seat without appending a fold.
    if 2 <= len(entries) < 9 and all((e.get("action") or "").lower() == "fold" for e in entries):
        players = min(len(entries) + 1, 8)
        count = len(entries)

    order = POSITION_ORDERS[players]
    hero_index = None
    for i, entry in enumerate(entries[:count]):
        entry["position"] = order[i]
        if entry["type"] == "hero" and hero_index is None:
            hero_index = i
    for entry in entries[count:]:
        entry["_is_reaction"] = True

    hero = None
    if hero_index is not None:
        # Prefer a voluntary hero row over a false fold marker. A duplicate
        # badge can push the real BB check just past the first round.
        if (entries[hero_index].get("action") or "").lower() == "fold":
            hero_index = next((
                i for i, entry in enumerate(entries)
                if entry["type"] == "hero" and (entry.get("action") or "").lower() != "fold"
            ), hero_index)
        hero = order[min(hero_index, players - 1)]

    for entry in (blinds or {}).get("entries", []):
        if entry["type"] != "hero":
            continue
        action = (entry.get("action") or "").lower()
        if "sb" in action or entry.get("size") == 0.5:
            hero = "SB"
        elif "bb" in action or entry.get("size") == 1.0:
            hero = "BB"
    return order, count, hero, hero_index


def reconcile_positions(entries, count, hero, streets):
    """Use first-round names to fix drifting postflop badges (H2810)."""
    active = []
    opponents = []
    for entry in entries[:count]:
        pos = entry.get("position")
        if pos and (entry.get("action") or "").lower() != "fold":
            active.append(pos)
        name = (entry.get("player_name") or "").strip()
        if name and pos and entry.get("type") != "hero":
            opponents.append((name, pos))
    for entry in entries[count:]:
        pos = entry.get("position")
        if (entry.get("action") or "").lower() == "fold" and pos in active:
            active.remove(pos)

    if not opponents:
        return active
    for street in streets:
        for row in street.get("entries", []):
            if row.get("type") == "hero":
                continue
            name = (row.get("player_name") or "").strip()
            if not name:
                continue
            for canonical, pos in opponents:
                if _fuzzy_name_match(name, canonical):
                    row["position"] = pos
                    if hero in active and pos in active:
                        row["player_name"] = canonical
                    break
    return active
