"""Replay each MTT line in its own tree. Only share lookups within one comparison."""

import re

from src.coach.ranges import category_shares
from src.post_session.action_ev import compare_action_ev
from src.post_session.live_gtow import LiveGTOW, SpotQuery
from src.solver.ev_units import ev_units
from src.solver.decision import _solver_actions
from src.post_session.node_navigation import advance_node


def _replay(source: LiveGTOW, owner: str, target: SpotQuery) -> dict:
    # Numeric sizes belong to the requested tree. Resolve them before using a later prefix.
    fields = {"preflop_actions": "", "flop_actions": "", "turn_actions": "", "river_actions": ""}
    node = target.model_copy(update={**fields, "board": ""})
    changes = []
    for field, length in zip(fields, (0, 6, 8, 10)):
        if len(target.board) < length:
            break
        node.board = target.board[:length]
        line = getattr(target, field)
        if not line:
            continue
        if target.first_in_position or len(line.split("-")) > 24:
            return {"status": "invalid_line"}
        for token in line.split("-"):
            if token in {"F", "X", "C"}:
                # The final solution checks the entire prefix. Only sizes need snapping.
                previous = getattr(node, field)
                setattr(node, field, f"{previous}-{token}" if previous else token)
                continue
            if token != "RAI" and not re.fullmatch(r"R[0-9]+(?:\.[0-9]+)?", token):
                return {"status": "invalid_line"}
            current = source.next_actions(owner, node)
            if current["status"] != "ok":
                return current
            selector = {"action_code": "AI"} if token == "RAI" else {"bet_size_bb": float(token[1:])}
            step = advance_node(node.model_dump(), current["actions"],
                                street=field.split("_")[0], **selector)
            if step["status"] != "ok":
                return step | {"spot": node.model_dump(), "requested": token}
            if step["sizing_approximation"]:
                changes.append({"street": field.split("_")[0], "requested": token,
                                "selected": step["chosen_action"]["code"]})
            node = SpotQuery.model_validate(step["spot"])
    return {"status": "ok", "node": node, "sizing_changes": changes}


def _snapshot(solution: dict, hand: str | None) -> dict:
    game = solution["game"]
    actions = _solver_actions(solution)
    if not actions:
        return {"status": "no_solution"}
    players = [{"position": p["player"]["position"], "hand_categories": category_shares(p),
                **{k: p.get(f"total_{k}") for k in ("eq", "ev", "eqr", "combos")}}
               for p in solution.get("players_info", [])]
    for player in players:
        units = ev_units(solution, player["position"])
        player.update(units.fields(player["ev"]))
    stacks = [float(p["current_stack"]) for p in game.get("players", [])
              if not p.get("is_folded") and p.get("current_stack") is not None]
    pot = float(game.get("pot") or 0)
    row = {**ev_units(solution).metadata, "status": "ok", "position": game["active_position"], "board": game["board"],
           "pot_bb": pot, "actions": actions, "players": players,
           "remaining_spr": min(stacks) / pot if len(stacks) == 2 and pot else None}
    if hand:
        combo = compare_action_ev(solution, actions[0]["code"], hand=hand, limit=1)
        row["hand"] = {"selection": hand, **{k: combo[k] for k in (
            "status", "actions", "granularity", "weighted_combos", "ev_unit") if k in combo}}
    return row


def compare_spots(source: LiveGTOW, owner: str, spots: list[SpotQuery], hand: str | None = None) -> dict:
    cache = {}

    def fetch(user_id, endpoint, params):
        key = (user_id, endpoint, tuple(sorted(params.items())))
        if key not in cache:
            cache[key] = source.fetch(user_id, endpoint, params)
        return cache[key]

    scoped = LiveGTOW(fetch)
    rows = []
    for target in spots:
        try:
            result = _replay(scoped, owner, target)
            if result["status"] == "ok":
                node = result.pop("node")
                result.update(scoped.study(owner, node, _snapshot, hand=hand))
        except (OSError, RuntimeError):
            result = {"status": "provider_error"}
        rows.append(result)
    solved = [row for row in rows if row["status"] == "ok"]
    units = {row["ev_unit"] for row in solved}
    return {
        "status": "ok" if len(solved) == len(rows) else "partial" if solved else "unavailable",
        "rows": rows,
        "same_actor": len(solved) > 1 and len({r["position"] for r in solved}) == 1,
        "ev_unit": next(iter(units)) if len(units) == 1 else "mixed",
    }
