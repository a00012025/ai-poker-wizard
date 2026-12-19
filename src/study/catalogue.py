"""Public inventory of available trees. A catalogue row does not imply saved decisions."""

from math import isfinite

from src.post_session.solution_search import _visible_modes, mode_spot, mode_stacks_bb


def _solution(family, mode):
    # The provider orders stacks from UTG to BB and includes each player's ante.
    stacks = list(mode_stacks_bb(family, mode).values())
    if any(not isfinite(s) or s <= 0 for s in stacks):
        raise ValueError(f"Invalid stack for mode {mode['id']}")
    config = mode["info"]
    shape = config.get("stacks_type")
    if not shape and len(set(stacks)) == 1:
        shape = "SYMMETRIC"
    result = {
        "id": mode["id"],
        "shape": shape,
        "stacks": [int(s) if s.is_integer() else s for s in stacks],
    }
    variant = config.get("variant", family["info"].get("variant"))
    if variant in ("with_limps", "no_limps"):
        result["limps"] = variant == "with_limps"
    return result


def _tree(family, size):
    info = family["info"]
    mode = "ChipEV"
    if info.get("format") == "icm":
        mode = "PKO" if info.get("tournament_type", "").lower() == "pko" else "ICM"
    tree = {
        "gametype": family["name"],
        "mode": mode,
        "size": size,
        "field": info.get("tournament_players"),
        "remaining": info.get("players_remaining"),
        "stage": info.get("tournament_phase"),
        "solutions": [],
    }
    if info.get("tournament_name"):
        tree["event"] = info["tournament_name"]
    return tree


def build_catalogue(catalog):
    """Keep exact subscribed eight-seat NLHE MTT trees and only public table parameters."""
    trees = {}
    ids = set()
    for family in catalog:
        if family.get("players") != 8:
            continue
        for mode in _visible_modes(family):
            spot = mode_spot(family, mode)
            name, size = spot["gametype"], spot["solution_size"]
            if mode["id"] in ids:
                raise ValueError(f"Duplicate mode id {mode['id']}")
            ids.add(mode["id"])
            if name not in trees:
                trees[name] = _tree(family, size)
            elif size != trees[name]["size"]:
                raise ValueError(f"Mixed sizing trees for {name}")
            trees[name]["solutions"].append(_solution(family, mode))
    for tree in trees.values():
        tree["solutions"].sort(key=lambda s: s["id"])
    return [trees[name] for name in sorted(trees)]
