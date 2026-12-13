"""Read combo frequencies and render action and category cards for solved nodes."""
from dataclasses import dataclass, field

from src.coach.claims import CLASS_PATTERN, COMBO_PATTERN
from src.coach.ranges import as_float, pct as round_pct, players as _players
from src.solver import strategy as solver_strategy
from src.hands.card_display import cards_to_emoji


@dataclass
class Facts:
    title: str
    lines: list[str] = field(default_factory=list)
    chart: tuple[dict, str] | None = None
    node_street: str | None = None
    note: str | None = None

    def render(self) -> str:
        head = self.title
        body = "\n".join(self.lines)
        tail = f"\n⚠ {self.note}" if self.note else ""
        return f"{head}\n{body}{tail}"


def attach_chart(facts: "Facts", sol: dict | None, position: str | None) -> None:
    # Non-actors have no per-action frequencies and would get a blank grid.
    if sol is not None and position and position == acting_position(sol):
        facts.chart = (sol, position)


def pct(x) -> int:
    return round_pct(as_float(x))


def acting_position(sol: dict) -> str | None:
    return (sol.get("game") or {}).get("active_position")


def _category_action_table(sol: dict, pos: str, *, show_actions: bool = True) -> list[tuple[str, float, dict]]:
    """Acting player's hand categories with per-action freq splits, by frequency."""
    pi = _players(sol).get(pos) or {}
    rows = []
    for hc in pi.get("hand_categories") or []:
        freq = hc.get("total_frequency") or 0.0
        if freq <= 0.005:
            continue
        actions = {k: v for k, v in (hc.get("actions_total_frequencies") or {}).items()
                   if v and v > 0.005}
        if show_actions and not actions:
            continue
        rows.append((hc["name"], freq, actions))
    rows.sort(key=lambda r: -r[1])
    return rows[:5]


def _category_examples(sol: dict, position: str) -> dict[str, list[tuple[str, dict]]]:
    """Group each class by dominant combo mass and show the top two per category."""
    hcr = sol.get("hand_categories_range") or []
    if len(hcr) != len(solver_strategy._COMBO_INDEX):
        return {}
    pi = _players(sol).get(position) or {}
    idx_to_name = {hc["index"]: hc["name"]
                   for hc in (pi.get("hand_categories") or []) if "index" in hc}
    rng = pi.get("range") or []
    counters = pi.get("simple_hand_counters") or {}
    groups = {}
    for name, indices in solver_strategy._CLASS_INDICES.items():
        hand = counters.get(name) or {}
        weight = hand.get("total_frequency") or 0.0
        if weight <= 0.01:
            continue
        counts: dict[int, float] = {}
        for i in indices:
            if i < len(rng) and rng[i] and rng[i] > 0:
                counts[hcr[i]] = counts.get(hcr[i], 0.0) + rng[i]
        if counts:
            best = max(counts, key=counts.get)
            category = idx_to_name.get(best, str(best))
            groups.setdefault(category, []).append((name, weight, hand))
    result = {}
    for category, hands in groups.items():
        hands.sort(key=lambda item: -item[1])
        result[category] = [
            (name, {code: freq for code, freq in (hand.get("actions_total_frequencies") or {}).items()
                    if freq and freq > 0.01})
            for name, _, hand in hands[:2]
        ]
    return result


def hero_combo_facts(sol: dict, hero_pos: str, hero_hand: str) -> dict | None:
    """Hero combo's eq / percentile / per-action freq at this node.

    Sets ``low_weight`` when the combo has ~0 weight in this node's range: that
    means the hero reached this node via a line the solver almost never takes
    with this hand, so the per-combo equity/percentile are degenerate sentinels
    (eq=0, percentile=-1) and must NOT be reported as the hand's real strength.
    """
    pi = _players(sol).get(hero_pos)
    if not pi:
        return None
    exact_requested = bool(COMBO_PATTERN.fullmatch(hero_hand or ""))
    idx = solver_strategy.combo_index_for_hand(hero_hand) if hero_hand else None
    cls = solver_strategy.normalize_hand_name(hero_hand) if hero_hand else None
    out: dict = {"class": cls}
    if idx is not None:
        rng = pi.get("range") or []
        out["weight"] = rng[idx] if idx < len(rng) else None
        for k_src, k_dst in (("hand_eqs", "eq"),
                             ("eq_percentile", "percentile")):
            arr = pi.get(k_src) or []
            if idx < len(arr):
                out[k_dst] = arr[idx]
        exact_actions = {}
        for action_solution in sol.get("action_solutions") or []:
            strategy = action_solution.get("strategy") or []
            if idx >= len(strategy):
                continue
            frequency = as_float(strategy[idx])
            if frequency > 0.01:
                code = (action_solution.get("action") or {}).get("code")
                if code:
                    exact_actions[code] = frequency
        if exact_actions:
            out["actions"] = exact_actions
    # Degenerate when the combo is essentially not in range here.
    w = out.get("weight")
    pctile = out.get("percentile")
    out["low_weight"] = (
        (w is not None and w < 0.005)
        or (pctile is not None and pctile < 0)
    )
    if pctile is not None and pctile < 0:
        out["percentile"] = None  # drop the -1 sentinel
    shc = (pi.get("simple_hand_counters") or {}).get(cls or "")
    if shc:
        # A class average can disagree with an exact suit, even at zero reach.
        if not exact_requested and not out.get("actions"):
            out["actions"] = {
                k: v for k, v in (shc.get("actions_total_frequencies") or {}).items()
                if v and v > 0.01
            }
        if out.get("eq") is None:
            out["eq"] = shc.get("hand_eq")
    out["facing_bet"] = any(
        (row.get("action") or {}).get("code") == "F"
        for row in (sol.get("action_solutions") or [])
    )
    return out


def hero_eq_vs_range(sol: dict, hero_pos: str, hero_hand: str) -> tuple[int, int] | None:
    """(equity%, percentile%) for hero's combo vs the opponent range at this node.

    Returns None when the combo barely reaches this node (off-strategy line):
    the solver's per-combo equity is a degenerate sentinel there, so callers
    degrade gracefully rather than claim a misleading '0% / no chance'.
    """
    f = hero_combo_facts(sol, hero_pos, hero_hand)
    if not f or f.get("eq") is None or f.get("low_weight"):
        return None
    return pct(f["eq"]), pct(f.get("percentile") or 0.0)


# ── category display (Chinese) ──
_CAT_ZH = {
    "no_made_hand": "無對子", "king_high": "K高", "ace_high": "A高", "low_pair": "小對",
    "third_pair": "第三對", "second_pair": "中對", "top_pair": "頂對", "over_pair": "超對",
    "two_pair": "兩對", "set": "三條", "trips": "三條", "straight": "順子", "flush": "同花",
    "full_house": "葫蘆", "quads": "四條", "straight_flush": "同花順",
}


def category_lines(sol: dict, position: str, *, show_actions=True, facing_bet=False) -> list[str]:
    rows = _category_action_table(sol, position, show_actions=show_actions)
    if not rows:
        return []
    examples = _category_examples(sol, position)
    lines = []
    for name, freq, actions in rows:
        line = f"  {_CAT_ZH.get(name, name)} 佔 {pct(freq)}%"
        if show_actions:
            line += f" — {fmt_actions(actions, facing_bet=facing_bet)}"
        reps = examples.get(name)
        if reps and facing_bet:
            line += "   例：" + "，".join(
                f"{hand}({fmt_actions(mix, facing_bet=True)})" for hand, mix in reps
            )
        elif reps:
            line += "   例：" + "、".join(hand for hand, _ in reps)
        lines.append(line)
    return lines


def fmt_actions(actions: dict, *, facing_bet: bool = False,
                 open_limp: bool = False) -> str:
    parts = []
    for code, fr in sorted(actions.items(), key=lambda kv: -kv[1]):
        if code == "X":
            label = "過牌"
        elif code == "C":
            label = "Limp" if open_limp else "跟注"
        elif code == "F":
            label = "棄牌"
        elif code == "RAI":
            label = "全下"
        else:
            label = f"加注至{code[1:]}" if facing_bet else f"下注{code[1:]}"
        parts.append(f"{label} {pct(fr)}%")
    return " | ".join(parts)


def resolve_class_in_range(sol: dict, actor: str, token: str):
    """Resolve a question token to a hand the acting player actually holds.

    Tries the token as-is, then (for a bare two-rank class) suited & offsuit,
    picking the variant with the most in-range presence. Returns (name, hf) or
    (None, None) so we never fabricate a hand that isn't in the range.
    """
    pi = _players(sol).get(actor) or {}
    shc = pi.get("simple_hand_counters") or {}
    cands = [token]
    clm = CLASS_PATTERN.fullmatch(token or "")
    if clm and clm.group(1).upper() != clm.group(2).upper() and not clm.group(3):
        base = clm.group(1).upper() + clm.group(2).upper()
        cands += [base + "s", base + "o"]
    best = None
    for c in cands:
        hf = hero_combo_facts(sol, actor, c)
        if hf and (hf.get("eq") is not None or hf.get("actions")):
            hand_class = hf.get("class") or c
            name = c if COMBO_PATTERN.fullmatch(c or "") else hand_class
            f = (shc.get(hand_class, {}) or {}).get("total_frequency", 0.0) or 0.0
            if best is None or f > best[2]:
                best = (name, hf, f)
    return (best[0], best[1]) if best else (None, None)


def why_hand_lines(name: str, hf: dict, facts: Facts, *,
                    show_equity: bool = True, open_limp: bool = False) -> None:
    if COMBO_PATTERN.fullmatch(name or ""):
        display_name = cards_to_emoji(name)
        if hf.get("class"):
            display_name += f"（{hf['class']}）"
    else:
        display_name = name
    head = f"  {display_name}："
    actions = hf.get("actions")
    if actions:
        mix = fmt_actions(actions, facing_bet=hf["facing_bet"], open_limp=open_limp)
        if not show_equity:
            facts.lines.append(head + "solver 動作：" + mix)
            return
    if show_equity and hf.get("eq") is not None and not hf.get("low_weight"):
        head += f"equity {pct(hf['eq'])}%"
        if hf.get("percentile") is not None:
            head += f"、percentile {pct(hf['percentile'])}%"
    elif hf.get("low_weight"):
        head += "在 GTO 中此線極少出現（頻率近 0），數據參考性低"
        facts.note = "你的實際打法偏離 solver 建議，此節點數據僅供參考"
    facts.lines.append(head)
    if actions:
        facts.lines.append(f"      solver 動作：{mix}")
