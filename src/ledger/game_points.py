"""GTOW game-point fields shared by grading, spot classification and review."""

STREET_ORDER = ["preflop", "flop", "turn", "river"]


def depth_band(bb: float) -> str:
    if bb < 15: return "le15"
    if bb < 25: return "15_25"
    if bb < 40: return "25_40"
    return "40plus"


def decode_gtow_depth(value) -> float | None:
    """Decode GTOW's canonical ``bb + 0.125`` tree identifier to human bb.

    Decision-local effective depths can also be non-canonical decimals (for
    example 34.692); those are already real bb and must remain untouched.
    """
    try:
        depth = float(value) if value not in (None, "") else None
    except (TypeError, ValueError):
        return None
    if depth is None:
        return None
    whole = round(depth - 0.125)
    if abs(depth - (whole + 0.125)) < 1e-6:
        return float(whole)
    return depth


def street_of(gp: dict) -> str:
    t = ((gp.get("real_game") or {}).get("current_street") or {}).get("type")
    t = (t or "").lower()
    return t if t in STREET_ORDER else "preflop"


def _norm_code(code: str) -> str:
    """Normalize GTOW action code to spot_categorizer token vocabulary."""
    if not code: return ""
    if code == "RAI": return "AI"
    if code.startswith("B"):          # defensive: bets appear as R{n} in solved codes
        return "R" + code[1:] if len(code) > 1 else "R2"
    return code                        # F / C / X / R{n} pass through


def selected_action(gp: dict, hero: str) -> dict | None:
    """Only a selected hero move consumes a decision index."""
    if (gp.get("real_game_action") or {}).get("position", "") != hero:
        return None
    actions = (gp.get("analysis_solved") or {}).get("available_actions") or []
    return next((a for a in actions if a.get("selected")), None)


def best_action(gp: dict) -> dict:
    """Prefer GTOW's explicit verdict, falling back to max EV for unlabelled moves."""
    actions = gp["analysis_solved"]["available_actions"]
    best = next((a for a in actions if a.get("correctness") == "BEST_MOVE"), None)
    return best or max(actions, key=lambda a: float(a.get("ev") or 0))
