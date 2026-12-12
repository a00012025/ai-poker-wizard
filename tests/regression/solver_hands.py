"""Construct parsed solver hands while leaving street and action choices explicit."""

def street(cards, *actions):
    key = "board" if len(cards) == 6 else "card"
    return {key: cards, "actions": [
        dict(position=seat, action=code, **({"size": size[0]} if size else {}))
        for seat, code, *size in actions
    ]}


def hand(hero, depth, line, *streets, players=8, game="MTTGeneral"):
    return dict(gametype=game, effective_bb=depth, hero_position=hero,
                players_at_table=players, preflop_actions=line, streets=list(streets))
