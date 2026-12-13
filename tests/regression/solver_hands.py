"""Construct parsed solver hands while leaving street and action choices explicit."""

def street(cards, *actions, key=None):
    key = key or ("board" if len(cards) == 6 else "card")
    return {key: cards, "actions": [
        dict(position=seat, action=code, **({"size": size[0]} if size else {}))
        for seat, code, *size in actions
    ]}


def hand(hero, depth, line, *streets, players=8, game="MTTGeneral", **fields):
    result = dict(gametype=game, hero_position=hero, preflop_actions=line, streets=list(streets), **fields)
    if players is not None:
        result["players_at_table"] = players
    if depth is not None:
        result["effective_bb"] = depth
    return result


def offline_analyzer(monkeypatch):
    """Exercise analysis and report assembly with an unavailable solver."""
    from src.solver import analyze_hand

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: None)
    return analyze_hand.analyze_hand_full


def options(*rows):
    return [{"action": {"code": code, "betsize": str(size), "allin": code == "RAI",
                        "betsize_by_pot": str(ratio) if ratio is not None else None}}
            for code, size, ratio in rows]


def analyze(seat, cards, depth, line, *streets, players=None, **extra):
    from src.solver.analyze_hand import analyze_hand_full

    return analyze_hand_full(hand(seat, depth, line, *streets, hero_hand=cards, players=players, **extra))
