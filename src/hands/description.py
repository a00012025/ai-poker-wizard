"""Describe one already-parsed hand without inferring new actions or cards."""
from src.hands.card_display import cards_to_emoji


def describe_hand(hand: dict, *, hand_id: str | None = None, live: bool = False) -> str:
    """Snapshots omit player count. Live reviews preserve raw sizes and repair notes."""
    cards = cards_to_emoji(hand.get("hero_hand"))
    depth = hand.get("effective_bb")
    lines = []
    if hand_id:
        lines.append(f"Hand ID: {hand_id}")
        players = hand.get("players_at_table") or hand.get("num_players") or 8
        stack = str(depth) if live else f"{depth:.0f}"
        details = f"({stack}bb, {players}人)"
    else:
        details = f"({depth:.0f}bb)" if depth else ""
    if hand.get("no_hero_hand") and not live:
        cards = "範圍" if hand_id else ""
    lines.append(" ".join(filter(None, ("Hero", hand.get("hero_position"), cards, details))))
    lines.append(f"Preflop: {hand.get('preflop_actions')}")
    for street in hand.get("streets") or []:
        board = street.get("board") or street.get("card") or street.get("cards")
        actions = []
        for action in street.get("actions") or []:
            text = f"{action.get('position')}:{action.get('action')}"
            if live and action.get("size") is not None:
                text += f"({action['size']}bb)"
            actions.append(text)
        lines.append(f"{cards_to_emoji(board)} → {' '.join(actions)}".rstrip())
    if live and hand.get("_repairs"):
        lines.append("Live parse repairs: " + "；".join(map(str, hand["_repairs"])))
    return "\n".join(lines)
