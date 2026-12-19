"""Canonical filters shared by offline classification and both MCP transports."""

SITES = (
    "upswing", "gtowizard", "pokercoaching", "crushlivepoker", "redchip",
    "pokerstars", "blackrain79", "pokercode", "bbz", "hand2note",
)

DEPTHS = tuple(f"{bb}bb" for bb in (5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 75, 80, 100, 150, 200))
STUDY_TAGS = (
    "live", "online", "zoom", "micro-stakes", "low-stakes", "mid-stakes", "high-stakes",
    "nlhe", "plo", "mixed-games", "spin-and-go", "sit-and-go", "heads-up", "6-max", "full-ring",
    "fundamentals", "theory", "solver-based", "population-data", "exploitative", "hand-analysis", "range-analysis",
    "short-stack", "mid-stack", "deep-stack", "big-stack", *DEPTHS,
    "early-stage", "middle-stage", "late-stage", "bubble", "in-the-money", "final-table",
    "pko", "mystery-bounty", "satellite", "icm", "chip-ev", "risk-premium", "pay-jumps",
    "utg", "lj", "hj", "co", "btn", "sb", "bb", "ip", "oop", "blind-vs-blind",
    "preflop", "flop", "turn", "river", "multiway", "srp", "3bet-pot", "4bet-pot", "limped-pot",
    "rfi", "blind-defense", "3bet", "4bet", "5bet", "squeeze", "cold-call", "limp", "isolation",
    "push-fold", "reshove", "c-bet", "probe-bet", "donk-bet", "check-raise", "delayed-c-bet",
    "overbet", "block-bet", "bet-sizing", "double-barrel", "triple-barrel", "slowplay",
    "value-bet", "thin-value", "bluffing", "semi-bluff", "bluff-catching", "fold-equity",
    "board-texture", "paired-board", "monotone", "draws", "blockers", "polarization",
    "range-advantage", "nut-advantage", "capped-range", "mixed-strategy", "node-locking",
    "equity-realization", "pot-odds", "implied-odds", "spr", "mdf", "ev", "rake",
    "hand-reading", "tells", "hud", "database-review", "study-methods",
    "mental-game", "tilt", "bankroll", "variance", "game-selection",
)
