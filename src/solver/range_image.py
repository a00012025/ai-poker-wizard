"""Generate 13x13 poker range grid images from solver data.

Each cell represents one of the 169 starting hands (AA top-left, 22 bottom-right).
Colors encode actions: fold=blue, call=green, raise=orange, big raise/all-in=red.
Mixed strategies shown as proportional color splits within each cell.
"""
from __future__ import annotations

from src.solver.range_png import Canvas

# Standard poker grid layout
RANKS = "AKQJT98765432"
CELL = 52          # cell size in pixels
PAD = 2            # padding between cells
HEADER = 20        # top/left header for rank labels


def _hand_name(row: int, col: int) -> str:
    """Return hand name for grid position."""
    r1, r2 = RANKS[row], RANKS[col]
    if row == col:
        return f"{r1}{r2}"
    elif row < col:
        return f"{r1}{r2}s"
    else:
        return f"{r2}{r1}o"


# Action colors (RGB)
COLOR_FOLD = (40, 60, 100)      # dark blue
COLOR_NOT_IN_RANGE = (50, 50, 50)  # dark gray — hand not in range at all
COLOR_CALL = (34, 139, 34)      # forest green
COLOR_RAISE = (220, 140, 30)    # orange
COLOR_BIG_RAISE = (200, 40, 40) # red
COLOR_BG = (25, 25, 25)         # background
COLOR_TEXT = (255, 255, 255)     # white text
COLOR_TEXT_DIM = (180, 180, 180) # dimmed text for fold
COLOR_HEADER = (200, 200, 200)  # header text


def _classify_actions(actions_freq: dict, action_solutions: list | None = None
                      ) -> list[tuple[float, tuple]]:
    """Classify actions into at most 4 categories with colors.

    Returns (frequency, color) pairs in left-to-right display order.
    Groups raise sizes into at most 2 buckets: raise and big_raise/all-in.
    """
    fold_f = actions_freq.get("F", 0)
    call_f = actions_freq.get("C", 0) + actions_freq.get("X", 0)

    # Collect all raise actions
    raise_actions = []
    for code, freq in actions_freq.items():
        if code in ("F", "C", "X"):
            continue
        if freq < 0.005:
            continue
        # Determine if this is a big raise (≥70% pot or all-in)
        is_big = code == "RAI"
        if not is_big and action_solutions:
            for asol in action_solutions:
                if asol["action"]["code"] == code:
                    pct = float(asol["action"].get("betsize_by_pot") or 0)
                    if pct >= 0.70 or asol["action"].get("allin"):
                        is_big = True
                    break
        raise_actions.append((code, freq, is_big))

    # Group into small raise and big raise
    small_raise_f = sum(f for _, f, big in raise_actions if not big)
    big_raise_f = sum(f for _, f, big in raise_actions if big)

    bars = ((big_raise_f, COLOR_BIG_RAISE), (small_raise_f, COLOR_RAISE),
            (call_f, COLOR_CALL), (fold_f, COLOR_FOLD))
    return [(frequency, color) for frequency, color in bars if frequency >= 0.005]


def _legend_labels(action_solutions: list | None, game: dict | None
                   ) -> tuple[str, str, bool]:
    """Pick legend labels (passive, aggressive, show_fold) for the node.

    A first-to-act spot (Check available, no Call) must read Check/Bet, while a
    spot facing a bet reads Call/Raise. Preflop aggression is conventionally a
    "raise" (over the forced blind), so it stays Raise even when first-in.
    Returns (passive_label, aggressive_label, show_fold).
    """
    codes = {
        a["action"]["code"]
        for a in (action_solutions or [])
        if a.get("action", {}).get("code")
    }
    can_check = "X" in codes
    has_fold = "F" in codes
    street = ((game or {}).get("current_street", {}) or {}).get("type", "") or ""
    is_preflop = street.lower() == "preflop"

    passive_label = "Check" if can_check else "Call"
    aggressive_label = "Bet" if (can_check and not is_preflop) else "Raise"
    return passive_label, aggressive_label, has_fold


def generate_range_grid(spot_solution: dict, position: str,
                        title: str = "") -> bytes:
    """Generate a 13x13 range grid image from solver data.

    Args:
        spot_solution: solver spot_solution dict with players_info
        position: position to show (e.g., "BB", "CO")
        title: optional title text above the grid

    Returns:
        PNG image as bytes
    """
    # Extract hand data
    player_info = None
    for pi in spot_solution["players_info"]:
        if pi["player"]["position"] == position:
            player_info = pi
            break
    if not player_info:
        raise ValueError(f"Position {position} not found in solution")

    shc = player_info.get("simple_hand_counters", {})
    action_solutions = spot_solution.get("action_solutions", [])

    # Image dimensions
    grid_size = 13 * CELL + 12 * PAD
    title_h = 30 if title else 0
    legend_h = 30
    img_w = HEADER + grid_size + 10
    img_h = title_h + HEADER + grid_size + legend_h + 5

    canvas = Canvas(img_w, img_h, COLOR_BG)
    if title:
        canvas.text(img_w // 2, 6, title, COLOR_HEADER, centered=True)

    for i, rank in enumerate(RANKS):
        center = HEADER + i * (CELL + PAD) + CELL // 2
        canvas.text(center, title_h+2, rank, COLOR_HEADER, centered=True)
        canvas.text(HEADER // 2, title_h+center-7, rank, COLOR_HEADER, centered=True)

    for row in range(13):
        y = title_h + HEADER + row * (CELL + PAD)
        for col in range(13):
            x = HEADER + col * (CELL + PAD)
            hand = _hand_name(row, col)
            frequencies = (shc.get(hand) or {}).get("actions_total_frequencies", {})
            categories = _classify_actions(frequencies, action_solutions)
            if not categories:
                canvas.rect(x, y, CELL, CELL, COLOR_NOT_IN_RANGE)
                canvas.text(x + CELL//2, y + CELL//2-7, hand, COLOR_TEXT_DIM,
                            hand=True, centered=True)
                continue

            drawn = 0
            for j, (freq, color) in enumerate(categories):
                remaining = CELL - drawn
                width = remaining if j == len(categories)-1 else min(round(freq * CELL), remaining)
                if width > 0:
                    canvas.rect(x+drawn, y, width, CELL, color)
                    drawn += width
            canvas.text(x+4, y+4, hand, COLOR_TEXT, hand=True, shadow=True)

    passive, aggressive, show_fold = _legend_labels(action_solutions, spot_solution.get("game"))
    legend = [("Fold", COLOR_FOLD)] if show_fold else []
    legend.extend([(passive, COLOR_CALL), (aggressive, COLOR_RAISE),
                   (f"Big {aggressive}/AI", COLOR_BIG_RAISE), ("N/A", COLOR_NOT_IN_RANGE)])
    x = HEADER
    y = title_h + HEADER + grid_size + 8
    for label, color in legend:
        canvas.rect(x, y, 14, 14, color)
        canvas.text(x+20, y, label, COLOR_HEADER)
        x += len(label)*12 + 44
    return canvas.png()
