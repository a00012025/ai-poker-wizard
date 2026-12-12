"""Shared accuracy metrics for local OCR and end-to-end image parsing."""

_RANK = {r: i for i, r in enumerate("23456789TJQKA")}
_SUIT = {s: i for i, s in enumerate("cdhs")}


def _cards(s: str) -> list[str]:
    """Split a card string like '9cTh' / 'Js6h5s' into ['9c','Th']."""
    s = (s or "").replace(" ", "")
    return [s[i : i + 2] for i in range(0, len(s) - 1, 2)]


def _canon_cardset(s: str) -> tuple:
    """Order-independent canonical form of a set of cards."""
    return tuple(sorted(_cards(s),
                        key=lambda c: (_RANK.get(c[0], -1), _SUIT.get(c[1], -1))))


def _canon_action(tok: str) -> str:
    """F/X/C unchanged; R2.0->R2, R2.50->R2.5; AI/RAI->AI."""
    tok = (tok or "").strip().upper()
    if tok in ("AI", "RAI") or tok.startswith("AI"):
        return "AI"
    if tok.startswith("R"):
        try:
            return f"R{float(tok[1:]):g}"
        except ValueError:
            return tok
    return tok


def _action_types(s: str) -> list[str]:
    out = []
    for t in (s or "").split("-"):
        c = _canon_action(t)
        out.append("R" if c.startswith("R") else c)  # type only, size dropped
    return out


def _actions_sized(s: str) -> list[str]:
    return [_canon_action(t) for t in (s or "").split("-") if t]


def _streets(hand: dict) -> list[tuple]:
    """[(canon flop set,), (turn,), (river,)] from a parsed/gt hand."""
    res = []
    for st in hand.get("streets") or []:
        if "board" in st:
            res.append(_canon_cardset(st["board"]))
        elif "card" in st:
            res.append(_canon_cardset(st["card"]))
    return res


def compare(parsed: dict, gt: dict) -> dict:
    """Return per-field booleans + the canonical values for diffing."""
    f = {}
    players = gt.get("num_players") or gt.get("table_size")
    f["table_size"] = bool(players and parsed.get("players_at_table") == players)
    f["hero_hand"] = _canon_cardset(parsed.get("hero_hand", "")) == \
        _canon_cardset(gt.get("hero_hand", ""))
    f["hero_position"] = (str(parsed.get("hero_position", "")).upper()
                          == str(gt.get("hero_position", "")).upper())
    f["board"] = _streets(parsed) == _streets(gt)
    f["preflop_types"] = _action_types(parsed.get("preflop_actions", "")) == \
        _action_types(gt.get("preflop_actions", ""))
    f["preflop_sized"] = _actions_sized(parsed.get("preflop_actions", "")) == \
        _actions_sized(gt.get("preflop_actions", ""))
    pe, ge = parsed.get("effective_bb"), gt.get("effective_bb")
    if isinstance(pe, (int, float)) and isinstance(ge, (int, float)):
        f["effective_bb_tol"] = abs(pe - ge) <= max(1.0, 0.12 * ge)
    else:
        f["effective_bb_tol"] = pe == ge
    # Headline: critical fields, action *types* (sizes are a softer signal).
    f["hand_exact"] = (f["hero_hand"] and f["hero_position"]
                       and f["board"] and f["preflop_types"])
    f["hand_exact_sized"] = f["hand_exact"] and f["preflop_sized"]
    f["critical_error"] = (not f["hero_hand"]) or (not f["board"])
    return f
