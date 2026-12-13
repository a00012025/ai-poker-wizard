"""Build follow-up solver nodes for preflop decisions."""

from src.hands.preflop import continuation_turns, is_all_in
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE, tree_params
from src.gtow.api import find_closest_action, find_closest_nonallin_preflop_action, find_unique_nonallin_raise
from src.solver.strategy import _player_info, normalize_hand_name


def preflop_code(code, gametype, options):
    """Preserve action family when mapping a recorded wager to a solver menu."""
    if not options:
        return code
    if code == "R":
        return find_unique_nonallin_raise(options) or code
    if code.startswith("AI"):
        # Single's remapped stack can have a different shove size.
        if code == "AI" or gametype == SINGLE_SIZE_GAMETYPE:
            allin = next((r["action"]["code"] for r in options if r["action"].get("allin")), None)
            if allin or code == "AI":
                return allin or code
        raises = [r for r in options if r["action"]["code"].startswith("R") or r["action"].get("allin")]
        return find_closest_action(raises, float(code[2:])) if raises else code
    if code.startswith("R") and code != "RAI":
        return find_closest_nonallin_preflop_action(options, float(code[1:])) or code
    return code


def _preflop_omitted_response_prefix(pf_parts, num_players, hero_idx):
    """Return the provided prefix only when the next unresolved actor is Hero."""
    for index, actor, _ in continuation_turns(pf_parts, num_players, skip_shoves=True):
        if index == len(pf_parts) and actor == hero_idx:
            return "-".join(pf_parts)
    return None


def preflop_continuations(
    pf_parts, num_players, hero_idx, solver_hero_pos, display_hero_pos, gametype, depth, solver_stacks,
):
    """Replay explicit continuations, then check for an omitted hero response."""
    if len(pf_parts) < num_players:
        return [], False

    spots = []
    base = {"stacks": solver_stacks, **tree_params(gametype, depth, solver_stacks)}
    for index, actor, active in continuation_turns(pf_parts, num_players):
        if index == len(pf_parts):
            break
        code = pf_parts[index]
        if actor == hero_idx:
            prefix = pf_parts[:index]
            raises = [i for i, token in enumerate(prefix) if token.startswith(("R", "AI"))]
            label = "Continuation"
            if len(raises) >= 2:
                label = "Facing 4-bet" if len(raises) >= 3 else "Facing 3-bet"

            # Keep the real line first. Retry without cold callers only if unavailable.
            fallback = None
            if raises:
                callers = set(active) - {hero_idx, raises[-1]}
                if callers:
                    reduced = ["F" if i in callers else token for i, token in enumerate(prefix)]
                    fallback = dict(base, preflop_actions="-".join(reduced))
            spots.append({
                "street": "preflop", "header": f"【Preflop — {label}】",
                "params": dict(base, preflop_actions="-".join(prefix)),
                "solver_hero_pos": solver_hero_pos,
                "action_desc": f"  → 實際行動: {display_hero_pos} {code}（solver code: {code}）",
                "taken_code": code, "depth_caveat": None, "hu_fallback_params": fallback,
            })

    if spots:
        return spots, True
    # H3428: replay all-in actors before assuming a missing response belongs to hero.
    prefix = _preflop_omitted_response_prefix(pf_parts, num_players, hero_idx)
    raises = [i for i, token in enumerate(pf_parts) if token.startswith(("R", "AI"))]
    if prefix and raises and raises[-1] > hero_idx:
        label = "Facing 4-bet" if len(raises) >= 3 else "Facing 3-bet"
        if is_all_in(pf_parts[raises[-1]]):
            label = "Facing all-in"
        spots.append({
            "street": "preflop", "header": f"【Preflop — {label}】",
            "params": dict(base, preflop_actions=prefix),
            "solver_hero_pos": solver_hero_pos, "action_desc": None, "depth_caveat": None,
        })
    return spots, False


def grade_first_raise(first, solution, verdict_pf_parts, hero_idx, hero_hand,
                       solver_hero_pos, display_hero_pos, hero_continuation_seen):
    # Explicitly grade an open misrepresented as a limp (H3471) and a
    # terminal re-raise where the hero has no continuation decision (H3510).
    actual = verdict_pf_parts[hero_idx] if hero_idx < len(verdict_pf_parts) else ""
    code = "RAI" if actual.startswith("AI") else actual
    prior = verdict_pf_parts[:hero_idx]
    counters = _player_info(solution, solver_hero_pos).get("simple_hand_counters", {})
    hand_data = counters.get(normalize_hand_name(hero_hand)) or {}
    freqs = hand_data.get("actions_total_frequencies", {})
    open_vs_limp = (all(p == "F" for p in prior) and freqs
                    and max(freqs, key=freqs.get) == "C" and float(freqs["C"] or 0) >= .80)
    terminal_raise = ("taken_code" not in first and not hero_continuation_seen
                      and any(p.startswith(("R", "AI")) for p in prior))
    if (actual.startswith(("R", "AI")) and (open_vs_limp or terminal_raise)
            and any(a.get("action", {}).get("code") == code for a in solution.get("action_solutions", []))):
        first["taken_code"] = code
        first["action_desc"] = f"  → 實際行動: {display_hero_pos} {actual}（solver code: {code}）"
