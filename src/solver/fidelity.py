"""Compare local strategies with GTOW Analyzer only at equivalent decision nodes."""
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from src.solver.analyze_hand import analyze_hand_full
from src.gtow.reconstruct import STREETS, STREET_FROM_GTOW, _float, reconstruct_analyze_hand
from src.solver.gto_formatter import (
    _combo_idx_in_player_range,
    _get_action_strategy_frequencies,
    combo_index_for_hand,
    normalize_hand_name,
)
from src.gtow.api import nearest_cash_depth, nearest_depth
from src.gtow.solution_url import _canonical_board_str
from src.hands.hh_deviation_check import _get_action_evs_postflop, _get_action_evs_preflop


@dataclass(frozen=True)
class Thresholds:
    ev_bb: float = 0.05
    frequency: float = 0.05
    depth_bb: float = 0.01
    sizing_relative: float = 0.15


def normalize_code(code: str | None) -> str:
    """Normalize action aliases without hiding meaningful sizing differences."""
    code = (code or "").strip()
    if code == "RAI":
        return "AI"
    if code.startswith("B"):
        return "R" + code[1:] if len(code) > 1 else "R"
    return code


def _codes_compatible(a: str | None, b: str | None,
                      sizing_relative: float) -> bool:
    a, b = normalize_code(a), normalize_code(b)
    if a == b:
        return True
    if not (a.startswith("R") and b.startswith("R")):
        return False
    try:
        av, bv = float(a[1:]), float(b[1:])
    except ValueError:
        return False
    return abs(av - bv) / max(av, bv, 1e-9) <= sizing_relative


def _action_lines_compatible(a: str | None, b: str | None,
                             sizing_relative: float) -> bool:
    aa = [x for x in str(a or "").split("-") if x]
    bb = [x for x in str(b or "").split("-") if x]
    return len(aa) == len(bb) and all(
        _codes_compatible(x, y, sizing_relative) for x, y in zip(aa, bb)
    )


def _has_allin_numeric_drift(gtow: dict, own: dict) -> bool:
    """True when one tree stores a numeric raise where the other stores AI.

    This intentionally compares the archived solved sequence as stored. Blindly
    rewriting historical numeric codes to AI changed otherwise matching nodes;
    a remaining numeric/AI split is therefore treated as a versioned-tree
    semantic boundary, not parity evidence that local reconstruction can repair.
    """
    for field in ("preflop_actions", "flop_actions", "turn_actions", "river_actions"):
        ga = [normalize_code(x) for x in str(gtow.get(field) or "").split("-") if x]
        oa = [normalize_code(x) for x in str(own.get(field) or "").split("-") if x]
        if len(ga) != len(oa):
            continue
        for left, right in zip(ga, oa):
            if (left == "AI" and right.startswith("R")) or (
                    right == "AI" and left.startswith("R")):
                return True
    return False


def _joined(value: Any) -> str:
    if isinstance(value, list):
        return "-".join(str(x) for x in value)
    return str(value or "")


def gtow_decisions(detail: dict, hero_pos: str, *, solution_status: str | None = None) -> list[dict]:
    """Extract per-hero-decision GTOW truth keyed like ledger decisions."""
    counts: dict[str, int] = defaultdict(int)
    out: list[dict] = []
    analysis = detail.get("game_analysis") or {}
    gps = analysis.get("game_points") or []
    warning_status = analysis.get("warning_status")
    hand_exclusion_reasons = []
    if solution_status and solution_status != "OK":
        hand_exclusion_reasons.append(f"solution:{solution_status}")
    if warning_status and warning_status != "OK":
        hand_exclusion_reasons.append(f"warning:{warning_status}")
    for gp in gps:
        action = gp.get("real_game_action") or {}
        if action.get("position") != hero_pos:
            continue
        street_type = ((gp.get("real_game") or {}).get("current_street") or {}).get("type", "")
        street = STREET_FROM_GTOW.get(str(street_type).upper(), "preflop")
        idx = counts[street]
        counts[street] += 1
        available = (gp.get("analysis_solved") or {}).get("available_actions") or []
        selected = next((a for a in available if a.get("selected")), None)
        if selected is None:
            out.append({
                "street": street, "decision_idx": idx, "key": f"{street}:{idx}",
                "gtow_ungraded": True, "has_solution": bool(gp.get("has_solution")),
                "gtow_excluded": bool(hand_exclusion_reasons),
                "gtow_exclusion_reasons": list(hand_exclusion_reasons),
            })
            continue
        best = next((a for a in available if a.get("correctness") == "BEST_MOVE"), None)
        if best is None:
            numeric = [a for a in available if _float(a.get("ev")) is not None]
            best = max(numeric, key=lambda a: float(a["ev"])) if numeric else None
        acceptable = {
            normalize_code((a.get("action") or {}).get("code"))
            for a in available
            if a.get("correctness") in ("BEST_MOVE", "CORRECT_MOVE")
            and (_float(a.get("ev_loss")) or 0.0) <= 1e-9
        }
        seq = gp.get("solved_action_sequence") or {}
        real_game = gp.get("real_game") or {}
        selected_ev = _float(selected.get("ev"))
        best_ev = _float(best.get("ev")) if best else None
        solver_ev_loss = (
            max(0.0, best_ev - selected_ev)
            if selected_ev is not None and best_ev is not None else None
        )
        out.append({
            "street": street,
            "decision_idx": idx,
            "key": f"{street}:{idx}",
            "gametype": gp.get("gametype") or "",
            "depth": _float(gp.get("depth")),
            "board": _canonical_board_str(real_game.get("board") or "", street),
            "preflop_actions": _joined(seq.get("preflop_actions")),
            "flop_actions": _joined(seq.get("flop_actions")),
            "turn_actions": _joined(seq.get("turn_actions")),
            "river_actions": _joined(seq.get("river_actions")),
            "taken_code": normalize_code((selected.get("action") or {}).get("code")),
            "taken_pot_pct": _float((selected.get("action") or {}).get("betsize_by_pot")),
            "best_code": normalize_code((best.get("action") or {}).get("code")) if best else "",
            "acceptable_codes": sorted(c for c in acceptable if c),
            "correctness": selected.get("correctness"),
            "ev_loss_bb": _float(selected.get("ev_loss")),
            # Analyze's ``ev_loss`` is product-policy output and can be zero
            # even when available-action EVs differ (e.g. INACCURACY rows).
            # The local analyzer computes the raw best-minus-taken delta, so
            # parity must compare against the same raw GTOW solver values.
            "solver_ev_loss_bb": solver_ev_loss,
            "taken_freq": _float(selected.get("frequency")),
            "pot_bb": _float(real_game.get("pot")),
            "has_solution": bool(gp.get("has_solution")),
            "gtow_ungraded": (
                _float(selected.get("ev")) is None
                and _float(selected.get("ev_loss")) is None
                and selected.get("correctness") is None
            ),
            # Match ledger honesty: GTOW unknown/no-solution hands are useful
            # evidence that a fallback was needed, but they are not an oracle
            # against which the fallback's EV can be graded.
            "gtow_excluded": bool(hand_exclusion_reasons),
            "gtow_exclusion_reasons": list(hand_exclusion_reasons),
        })
    return out


def own_decisions(result: dict, hero_hand_raw: str) -> list[dict]:
    """Extract comparable metrics from structured ``analyze_hand_full`` output."""
    counts: dict[str, int] = defaultdict(int)
    out: list[dict] = []
    hero_hand = normalize_hand_name(hero_hand_raw)
    combo_idx = combo_index_for_hand(hero_hand_raw)
    spots = result.get("hero_spots") or []
    solutions = result.get("solutions") or []
    normalized_full_preflop = [
        p for p in str(result.get("preflop_actions") or "").split("-") if p
    ]
    for spot_i, spot in enumerate(spots):
        street = spot.get("street") or "preflop"
        idx = counts[street]
        counts[street] += 1
        key = f"{street}:{idx}"
        params = spot.get("params") or {}
        solution = solutions[spot_i] if spot_i < len(solutions) else None
        taken = normalize_code(spot.get("taken_code"))
        # analyze_hand historically omits taken_code on the initial preflop
        # spot.  Its params are the prefix immediately BEFORE hero acts, so the
        # next token in the normalized full line is the exact action evaluated.
        if not taken and street == "preflop":
            prefix_len = len([p for p in str(params.get("preflop_actions") or "").split("-") if p])
            if prefix_len < len(normalized_full_preflop):
                taken = normalize_code(normalized_full_preflop[prefix_len])
        hero_pos = spot.get("solver_hero_pos") or result.get("hero_position") or ""
        is_preflop = street == "preflop"
        action_evs = None
        frequencies = None
        in_range = None
        if solution:
            if is_preflop:
                action_evs = _get_action_evs_preflop(solution, hero_hand, hero_pos)
            else:
                in_range = (
                    _combo_idx_in_player_range(solution, hero_pos, combo_idx)
                    if combo_idx is not None else None
                )
                action_evs = _get_action_evs_postflop(
                    solution, hero_hand, hero_pos, combo_idx=combo_idx)
            frequencies = _get_action_strategy_frequencies(
                solution, hero_hand, hero_pos, is_preflop, None if is_preflop else combo_idx
            )
        action_evs = {normalize_code(k): float(v) for k, v in (action_evs or {}).items()}
        frequencies = {normalize_code(k): float(v) for k, v in (frequencies or {}).items()}
        # GTOW's displayed/recommended action is strategy-led. Raw EV arrays
        # on tiny/unused branches can contain solve noise (e.g. a 98.7%-check
        # combo whose rare bet EV is numerically 0.12bb higher). Match the
        # product's dominant strategy action; keep raw EVs only for loss math.
        best_code = max(frequencies, key=frequencies.get) if frequencies else ""
        taken_pot_pct = None
        if solution and taken:
            selected_solution = next(
                (a for a in solution.get("action_solutions", [])
                 if normalize_code((a.get("action") or {}).get("code")) == taken),
                None,
            )
            taken_pot_pct = _float(
                ((selected_solution or {}).get("action") or {}).get("betsize_by_pot"))
        ev_loss = None
        if taken and taken in action_evs and best_code:
            ev_loss = max(0.0, action_evs[best_code] - action_evs[taken])
        # A BB walk is N-1 folds and contains no hero decision. analyze_hand
        # can retain a root placeholder for presentation, but it is not a
        # comparable decision and GTOW correctly emits none.
        if not taken and solution is None:
            continue
        out.append({
            "street": street,
            "decision_idx": idx,
            "key": key,
            "gametype": params.get("gametype") or "",
            "depth": _float(params.get("depth")),
            "board": params.get("board") or "",
            "preflop_actions": params.get("preflop_actions") or "",
            "flop_actions": params.get("flop_actions") or "",
            "turn_actions": params.get("turn_actions") or "",
            "river_actions": params.get("river_actions") or "",
            "taken_code": taken,
            "taken_pot_pct": taken_pot_pct,
            "best_code": best_code,
            "ev_loss_bb": ev_loss,
            "taken_freq": frequencies.get(taken) if taken else None,
            "has_solution": solution is not None,
            "in_range": in_range,
            "spot_index": spot_i,
        })
    return out


def _node_differences(gtow: dict, own: dict, thresholds: Thresholds) -> list[str]:
    diffs: list[str] = []
    if gtow.get("gametype") != own.get("gametype"):
        diffs.append("gametype")
    gd, od = gtow.get("depth"), own.get("depth")
    gametype = str(gtow.get("gametype") or own.get("gametype") or "")
    nearest = nearest_cash_depth if gametype.startswith("Cash") else nearest_depth
    if gd is None or od is None or abs(nearest(gd) - nearest(od)) > thresholds.depth_bb:
        diffs.append("depth")
    if (gtow.get("board") or "") != (own.get("board") or ""):
        diffs.append("board")
    for field in ("preflop_actions", "flop_actions", "turn_actions", "river_actions"):
        if not _action_lines_compatible(
                gtow.get(field), own.get(field), thresholds.sizing_relative):
            diffs.append(field)
    return diffs


def compare_decisions(gtow: list[dict], own: list[dict],
                      thresholds: Thresholds = Thresholds(), *,
                      gtow_hand_unknown: bool = False) -> list[dict]:
    """Compare decisions without treating different solver nodes as EV failures."""
    gtow_by = {d["key"]: d for d in gtow}
    own_by = {d["key"]: d for d in own}
    rows: list[dict] = []
    prior_zero_frequency_action = False
    for key in sorted(set(gtow_by) | set(own_by), key=_decision_sort_key):
        g, o = gtow_by.get(key), own_by.get(key)
        if g is None:
            status = "skipped_gtow_unknown" if gtow_hand_unknown else "extra_own_decision"
            rows.append({"key": key, "status": status, "gtow": None, "own": o})
            continue
        if o is None:
            if g.get("gtow_excluded"):
                status = "skipped_gtow_unknown"
            elif g.get("gtow_ungraded"):
                status = "skipped_gtow_ungraded"
            else:
                status = "missing_own_decision"
            rows.append({"key": key, "status": status, "gtow": g, "own": None})
            continue
        if g.get("gtow_excluded"):
            rows.append({
                "key": key, "status": "skipped_gtow_unknown",
                "gtow": g, "own": o,
            })
            continue
        if g.get("gtow_ungraded"):
            rows.append({
                "key": key, "status": "skipped_gtow_ungraded",
                "gtow": g, "own": o,
            })
            continue
        node_diffs = _node_differences(g, o, thresholds)
        taken_match = _codes_compatible(
            g.get("taken_code"), o.get("taken_code"), thresholds.sizing_relative)
        if not taken_match:
            gpct, opct = g.get("taken_pot_pct"), o.get("taken_pot_pct")
            taken_match = (
                gpct is not None and opct is not None
                and abs(float(gpct) - float(opct)) <= thresholds.sizing_relative
            )
        acceptable = set(g.get("acceptable_codes") or [])
        ev_delta = None
        gtow_solver_loss = g.get("solver_ev_loss_bb", g.get("ev_loss_bb"))
        if gtow_solver_loss is not None and o.get("ev_loss_bb") is not None:
            ev_delta = o["ev_loss_bb"] - gtow_solver_loss
        freq_delta = None
        if g.get("taken_freq") is not None and o.get("taken_freq") is not None:
            freq_delta = o["taken_freq"] - g["taken_freq"]
        best_compatible = (
            (bool(o.get("best_code")) and any(
                _codes_compatible(o.get("best_code"), code, thresholds.sizing_relative)
                for code in acceptable
            ))
            or (not g.get("best_code") and not acceptable)
            or (
                g.get("taken_code") in acceptable
                and o.get("ev_loss_bb") is not None
                and o["ev_loss_bb"] <= thresholds.ev_bb
            )
        )

        if g.get("gtow_excluded"):
            status = "skipped_gtow_unknown"
        elif not o.get("has_solution"):
            status = "missing_own_solution"
        elif not taken_match:
            status = "taken_action_mismatch"
        elif o.get("in_range") is False:
            status = (
                "skipped_own_offtree_continuation"
                if prior_zero_frequency_action else "own_combo_off_range"
            )
        elif (
            node_diffs
            and set(node_diffs) <= {
                "preflop_actions", "flop_actions", "turn_actions", "river_actions"
            }
            and _has_allin_numeric_drift(g, o)
        ):
            status = "skipped_solver_tree_semantic_drift"
        elif node_diffs:
            status = "node_mismatch"
        elif not best_compatible:
            status = "best_action_mismatch"
        elif ev_delta is None:
            status = "ev_unavailable"
        elif abs(ev_delta) > thresholds.ev_bb:
            status = "ev_mismatch"
        elif freq_delta is not None and abs(freq_delta) > thresholds.frequency:
            status = "frequency_mismatch"
        else:
            status = "match"
        rows.append({
            "key": key, "status": status, "node_differences": node_diffs,
            "taken_match": taken_match, "best_compatible": best_compatible,
            "ev_delta_bb": ev_delta, "frequency_delta": freq_delta,
            "gtow": g, "own": o,
        })
        taken_freq = o.get("taken_freq")
        if taken_freq is not None and float(taken_freq) <= 1e-12:
            prior_zero_frequency_action = True
    return rows


def _decision_sort_key(key: str) -> tuple[int, int]:
    street, _, idx = key.partition(":")
    return (STREETS.index(street) if street in STREETS else 99, int(idx or 0))


def compare_hand(hand_row: dict, detail: dict, analyze_fn=analyze_hand_full,
                 thresholds: Thresholds = Thresholds()) -> dict:
    """Pure orchestration boundary; ``analyze_fn`` is injectable for tests."""
    hand = reconstruct_analyze_hand(hand_row, detail)
    gtow = gtow_decisions(
        detail, hand["hero_position"], solution_status=hand_row.get("solution_status")
    )
    analysis = detail.get("game_analysis") or {}
    solution_status = hand_row.get("solution_status")
    gtow_hand_unknown = bool(
        (solution_status and solution_status != "OK")
        or (analysis.get("warning_status") and analysis.get("warning_status") != "OK")
    )
    # GTOW explicitly has no oracle here. Preserve the repository's multiway
    # fallback, but do not waste solver calls or grade that approximation as if
    # GTOW had produced a comparable answer.
    if gtow_hand_unknown:
        result = {"validation": None}
        own: list[dict] = []
    else:
        result = analyze_fn(hand)
        own = own_decisions(result, hand["hero_hand"])
    comparisons = compare_decisions(
        gtow, own, thresholds, gtow_hand_unknown=gtow_hand_unknown
    )
    counts = Counter(r["status"] for r in comparisons)
    played_at = hand_row.get("played_at")
    return {
        "gtow_hand_id": hand["hand_id"],
        "played_at": played_at.isoformat() if isinstance(played_at, datetime) else played_at,
        "position": hand["hero_position"],
        "hero_hand": hand["hero_hand"],
        "total_players": hand["num_players"],
        "pot_type": hand_row.get("pot_type"),
        "gtow_total_ev_loss_bb": _float(hand_row.get("total_ev_loss_bb")),
        "reconstructed_hand": hand,
        "validation": result.get("validation"),
        "summary": dict(counts),
        "decisions": comparisons,
    }
