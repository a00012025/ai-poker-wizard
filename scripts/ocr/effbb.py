"""Infer Natural8 effective stacks and abstain when seat layouts disagree."""

import os

from position_constants import POSITION_ORDERS
from solver_tree_policy import AVAILABLE_DEPTHS

from .n8_actions import _fuzzy_name_match
from .n8_investments import Investment, read_investment


_EFFBB_CONF_FLOOR = float(os.getenv("OCR_EFFBB_CONF_FLOOR", "0.7"))
_ENGINE_OPP_OVERRIDE_DISABLED = not bool(os.getenv("OCR_EFFBB_ENGINE_OPP"))
_EFFBB_STRUCTURAL_GATE = os.getenv("OCR_EFFBB_STRUCTURAL_GATE", "1") != "0"


def _clean_seat_geometry(named_stacks: list[dict] | None) -> list[dict]:
    """Drop center-region (pot/street-header) phantom rows from named_stacks.

    N8 sometimes OCRs the central pot chip stack and the Pre-Flop/Flop/Turn/River
    column headers as ``named_stacks`` entries (e.g. ``{name:'Flop', stack:67.0}``
    sitting near the table centre, or a small pot value at mid-table). Real seats
    sit on the table perimeter. We keep only seats whose normalised distance from
    the bounding-box centre exceeds a threshold — those are the actual chairs.
    """
    import math as _math

    _HEADER_NAMES = {"blinds", "blind", "pre-flop", "preflop", "pre", "flop",
                     "turn", "river"}
    ns = [
        s for s in (named_stacks or [])
        if s.get("x") is not None and s.get("y") is not None
        and isinstance(s.get("stack"), (int, float)) and s.get("stack")
        # Panel column headers (Pre-Flop/Flop/Turn/River) leak into
        # named_stacks as a bottom row; drop them by name.
        and (s.get("name") or "").strip().lower() not in _HEADER_NAMES
    ]
    if len(ns) <= 2:
        return ns
    xs = [s["x"] for s in ns]
    ys = [s["y"] for s in ns]
    cx = (min(xs) + max(xs)) / 2.0
    cy = (min(ys) + max(ys)) / 2.0
    hx = (max(xs) - min(xs)) or 1.0
    hy = (max(ys) - min(ys)) or 1.0
    # Hero is the bottom-centre seat. The street-header phantom row (and the
    # central pot stack) sit near the centre OR below hero; drop both.
    hero_y = max(s["y"] for s in ns)
    kept = [
        s for s in ns
        if _math.hypot((s["x"] - cx) / hx, (s["y"] - cy) / hy) > 0.18
        and s["y"] <= hero_y + 1
    ]
    return kept or ns


def _seat_ring(named_stacks: list[dict] | None) -> list[dict]:
    """Order the physical seats clockwise starting at the hero seat.

    Hero is the bottom-centre seat (largest y in N8 layout). Seats are returned
    starting at hero and proceeding around the table by polar angle about the
    table centre. The caller resolves which angular direction matches the
    position-action order using the panel folder positions.
    """
    import math as _math

    seats = _clean_seat_geometry(named_stacks)
    if not seats:
        return []
    hero = max(seats, key=lambda s: s["y"])
    xs = [s["x"] for s in seats]
    ys = [s["y"] for s in seats]
    cx = (min(xs) + max(xs)) / 2.0
    cy = (min(ys) + max(ys)) / 2.0
    ordered = sorted(seats, key=lambda s: _math.atan2(s["y"] - cy, s["x"] - cx))
    hi = ordered.index(hero)
    return ordered[hi:] + ordered[:hi]


def _panel_distinct_positions(columns: list[dict]) -> set:
    """Set of distinct table positions that appear anywhere in the panel.

    N8 assigns every acting seat (incl. folders) a position, so the count of
    distinct positions is a reliable estimate of the physical player count —
    far more robust than counting OCR'd seat stickers (which include bet/pot
    chip phantoms). The BB is occasionally omitted when the open folds through.
    """
    out = set()
    for col in columns:
        for e in col.get("entries", []):
            if e.get("position"):
                out.add(e["position"])
    return out


def _candidate_rings(named_stacks: list[dict] | None, target: int) -> list[list[dict]]:
    """Enumerate the plausible cleaned seat-rings of length ``target``.

    Phantom-trimming is not unique: when the ring is one or two seats too long,
    several name-less central stickers are equally plausible drops. We enumerate
    the small set of plausible trims (the canonical innermost-first trim plus a
    couple of near-tie alternatives) so the top-K layout search can reason about
    them. Each returned ring is hero-anchored (``_seat_ring`` order) and exactly
    ``target`` long; an empty list means we could not reconcile.
    """
    import math as _math
    ring = _seat_ring(named_stacks)
    if not ring or target is None or target < 2:
        return []
    if len(ring) == target:
        return [ring]
    if len(ring) < target:
        return []  # can't invent seats
    xs = [s["x"] for s in ring]; ys = [s["y"] for s in ring]
    cx = (min(xs) + max(xs)) / 2.0; cy = (min(ys) + max(ys)) / 2.0
    hx = (max(xs) - min(xs)) or 1.0; hy = (max(ys) - min(ys)) or 1.0

    def centrality(s):
        return _math.hypot((s["x"] - cx) / hx, (s["y"] - cy) / hy)

    extra = len(ring) - target
    hero = max(ring, key=lambda s: s["y"])
    # Drop pool: name-less seats first (chip-stickers), then innermost named.
    nameless = [s for s in ring if not (s.get("name") or "").strip() and s is not hero]
    named_inner = [s for s in ring if (s.get("name") or "").strip() and s is not hero]
    pool = sorted(nameless, key=centrality) + sorted(named_inner, key=centrality)
    if len(pool) < extra:
        return []
    out: list[list[dict]] = []
    seen: set = set()
    # Canonical: drop the ``extra`` most central pool seats.
    # Alternatives: substitute the (extra)-th drop with the next 1-2 candidates,
    # capturing the near-tie ambiguity in which central sticker is the phantom.
    import itertools
    horizon = min(len(pool), extra + 2)
    for combo in itertools.combinations(range(horizon), extra):
        drop = set(id(pool[i]) for i in combo)
        trimmed = [s for s in ring if id(s) not in drop]
        if len(trimmed) != target:
            continue
        # re-anchor at hero (largest y) preserving angular order
        hi = trimmed.index(hero) if hero in trimmed else 0
        cand = trimmed[hi:] + trimmed[:hi]
        key = tuple(round(s["x"], 1) for s in cand) + tuple(round(s["y"], 1) for s in cand)
        if key in seen:
            continue
        seen.add(key)
        out.append(cand)
        if len(out) >= 4:
            break
    return out


def _enumerate_layouts(
    named_stacks: list[dict] | None,
    panel_position_names: dict,
    hero_position: str | None,
    num_players: int | None,
    *,
    margin: int = 1,
    max_k: int = 6,
) -> list[dict]:
    """Top-K position→seat layouts, scored by panel-name agreement (weak).

    Enumerates over (candidate ring trim) × (both angular walk directions),
    scores each by confusable-normalized name agreement against the panel's
    position→name evidence, and returns the layouts within ``margin`` of the
    best score (capped at ``max_k``), best first. Names are WEAK evidence — the
    margin keeps near-tie layouts so the consensus gate can abstain when they
    straddle buckets. Each layout is ``{position: seat_dict}``.
    """
    order = POSITION_ORDERS.get(num_players)
    if not order or hero_position not in order:
        return []
    rings = _candidate_rings(named_stacks, len(order))
    if not rings:
        return []
    hi = order.index(hero_position)
    scored: list = []
    seen_maps: set = set()
    for ring in rings:
        if len(ring) != len(order):
            continue
        for direction in (1, -1):
            mapping = {
                order[(hi + direction * k) % len(order)]: ring[k]
                for k in range(len(ring))
            }
            sig = tuple(
                (p, round(mapping[p].get("stack") or 0, 2),
                 (mapping[p].get("name") or "")[:6])
                for p in order if p in mapping
            )
            if sig in seen_maps:
                continue
            seen_maps.add(sig)
            matches = mismatches = 0
            for pos, nm in (panel_position_names or {}).items():
                seat = mapping.get(pos)
                if seat and seat.get("name"):
                    if _fuzzy_name_match(nm, seat["name"]):
                        matches += 1
                    else:
                        mismatches += 1
            scored.append((matches - mismatches, mapping))
    if not scored:
        return []
    scored.sort(key=lambda t: -t[0])
    best = scored[0][0]
    kept = [m for s, m in scored if s >= best - margin][:max_k]
    return kept


def _panel_position_names(columns: list[dict]) -> dict:
    """Extract {position -> player_name} for non-hero seats from the panel."""
    out = {}
    for col in columns:
        for e in col.get("entries", []):
            pos = e.get("position")
            nm = e.get("player_name")
            if pos and e.get("type") != "hero" and nm:
                out.setdefault(pos, nm)
    return out


def _engine_streets(columns: list[dict]) -> tuple:
    """Split panel columns into the engine's {street: entries} dict + pot map."""
    streets: dict = {}
    pot: dict = {}
    for col in columns:
        nm = (col.get("name") or "").lower()
        key = None
        if "blind" in nm:
            continue
        if "pre" in nm:
            key = "preflop"
        elif nm in ("flop", "turn", "river"):
            key = nm
        if key:
            streets[key] = col.get("entries", [])
            pot[key] = col.get("pot")
    # Recover a Pre-Flop column misnamed "Flop" (mirror of the main locator).
    if "preflop" not in streets and "flop" in streets:
        streets = {("preflop" if k == "flop" else k): v
                   for k, v in streets.items()}
        pot = {("preflop" if k == "flop" else k): v for k, v in pot.items()}
    return streets, pot


def _effective_bb_for_layout(
    columns, hero_stack_displayed, hero_position, all_stacks, named_stacks,
    num_players, seat_map, engine_result, panel_names, spent: Investment,
) -> tuple:
    """Return paired (effective, hero starting, confidence) estimates.

    The two estimates share the entire investment walk and seat mapping.
    Only the first applies the panel shove bounds at the final decision.
    """
    pot_bound = spent.pot_bound
    matched_allin_floor = spent.matched_shove
    hero_uncalled_shove = spent.hero_shove
    hero_starting = hero_uncalled_shove or (hero_stack_displayed + spent.hero)

    # With no remaining stack, trust the engine only if both estimates agree
    # on the solver depth. A disagreement caps confidence below emission.
    hero_allin_recon_disagree = False
    if (hero_stack_displayed <= 0.6 and hero_uncalled_shove is None
            and engine_result is not None and hero_position
            and (engine_result.hero_all_in or spent.hero_called_shove)):
        contribution = engine_result.contribution.get(hero_position)
        if contribution and contribution >= 1.0:
            if _depth_bucket(contribution) == _depth_bucket(hero_starting):
                hero_starting = contribution
            else:
                hero_allin_recon_disagree = True

    over_compute = pot_bound is not None and hero_starting - hero_stack_displayed > pot_bound + 0.5
    nameless_fallback = False
    geometry_pinned = False
    hero_start_rounded = round(hero_starting, 1) if hero_starting >= 1.0 else None
    if not spent.opponents:
        # Walkover: hero and the remaining seats behind determine the stack.
        if over_compute and not (
            matched_allin_floor is not None
            and matched_allin_floor <= (pot_bound or 0) + 0.5
        ):
            return ((None, hero_start_rounded, 0.0),) * 2

        walkover_eff = hero_start_rounded
        walkover_conf = 0.55  # hero-own-stack fallback is usually too deep
        if hero_position and num_players:
            order = POSITION_ORDERS.get(num_players)
            if seat_map and order and hero_position in order:
                behind = order[order.index(hero_position):]  # hero + later seats
                behind_stacks = [
                    seat_map[p]["stack"]
                    for p in behind
                    if p in seat_map and seat_map[p].get("stack")
                ]
                # Need to actually see the seats behind hero to bind the spot;
                # require >=1 opponent seat resolved (hero alone learns nothing).
                if len(behind_stacks) >= 2 and hero_start_rounded:
                    cand = min(behind_stacks + [hero_start_rounded])
                    walkover_eff = round(cand, 1)
                    # Confident: geometry resolved all seats behind hero.
                    walkover_conf = (
                        1.0 if len(behind_stacks) >= len(behind) else 0.85
                    )

        if matched_allin_floor is not None and walkover_eff:
            walkover_eff = round(min(walkover_eff, matched_allin_floor), 1)
            walkover_conf = 1.0
        return ((walkover_eff, hero_start_rounded, walkover_conf),) * 2

    name_matched_villain = False
    engine_pinned = False
    engine_opp_candidate = None
    if spent.opponent_allin is not None:
        opp_starting = spent.opponent_allin
    else:
        capped_invest = spent.per_opponent
        if pot_bound is not None and capped_invest > pot_bound + 0.5:
            capped_invest = pot_bound

        # Optional engine correction for a single live opponent after a hero fold.
        if (engine_result is not None
                and engine_result.hero_folded
                and len(engine_result.relevant_opponents) == 1
                and not over_compute and not _ENGINE_OPP_OVERRIDE_DISABLED):
            pos = engine_result.relevant_opponents[0]
            nm = panel_names.get(pos)
            seat = None
            if nm and named_stacks:
                for ns in named_stacks:
                    sn = ns.get("name")
                    if sn and _fuzzy_name_match(nm, sn) and ns.get("stack"):
                        seat = ns["stack"]
                        break
            if seat is not None:
                contrib = engine_result.contribution.get(pos, 0.0)
                if pot_bound is not None and contrib > pot_bound + 0.5:
                    contrib = pot_bound
                engine_opp_candidate = seat + contrib

        villain_starts = []
        if spent.names and named_stacks:
            for opp_name in spent.names:
                for ns in named_stacks:
                    nm = ns.get("name")
                    if nm and _fuzzy_name_match(opp_name, nm):
                        villain_starts.append(ns["stack"] + capped_invest)
                        break

        if villain_starts:
            opp_starting = min(villain_starts)
            name_matched_villain = True
        else:
            # Missing names: recover live seats from their physical positions.
            geo_starts = []
            if num_players and hero_position and seat_map:
                for position in spent.active:
                    seat = seat_map.get(position)
                    if seat and seat.get("stack"):
                        inv = capped_invest
                        if engine_result is not None:
                            inv = engine_result.contribution.get(position, inv)
                            if pot_bound is not None and inv > pot_bound + 0.5:
                                inv = pot_bound
                        geo_starts.append(seat["stack"] + inv)
            if geo_starts:
                opp_starting = min(geo_starts)
                geometry_pinned = True
            else:
                # Last resort — shortest plausible non-hero seat. A single
                # caller is usually the short one; picking the largest (old
                # code) collapsed to hero's own stack. Unreliable → low conf.
                nameless_fallback = True
                non_hero_stacks = list(all_stacks) if all_stacks else []
                if hero_stack_displayed is not None and hero_stack_displayed in non_hero_stacks:
                    non_hero_stacks.remove(hero_stack_displayed)
                if non_hero_stacks:
                    opp_starting = min(s + capped_invest for s in non_hero_stacks)
                else:
                    opp_starting = hero_starting

    # An uncalled hero shove binds at the shove size, unless a named player
    # still to act or an earlier participant had fewer chips.
    relevant = ()
    panel_positions = set()
    if hero_uncalled_shove is not None:
        opp_starting = hero_starting
        order = POSITION_ORDERS.get(num_players) or []
        if (os.getenv("OCR_EFFBB_BEHIND_BOUND_HEROJAM", "1") == "1"
                and hero_position in order):
            index = order.index(hero_position)
            relevant = set(order[index + 1:]) | spent.entered.intersection(order[:index])
    elif (not spent.postflop and matched_allin_floor is None and not spent.preflop_allin
            and os.getenv("OCR_EFFBB_BEHIND_BOUND", "1") != "0"
            and engine_result is not None and not engine_result.hero_folded
            and hero_position and num_players):
        relevant = engine_result.relevant_opponents
        panel_positions = _panel_distinct_positions(columns)

    if seat_map and relevant:
        candidates = []
        for pos in relevant:
            seat = seat_map.get(pos)
            if not seat or not seat.get("stack"):
                continue
            if not ((seat.get("name") or "").strip() or pos in panel_positions):
                continue
            invested = (engine_result.contribution.get(pos) or 0.0) if engine_result else 0.0
            if hero_uncalled_shove is None and pot_bound is not None and invested > pot_bound + 0.5:
                invested = pot_bound
            candidates.append(seat["stack"] + invested)
        if candidates and min(candidates) < opp_starting:
            opp_starting = round(min(candidates), 1)
            engine_pinned = True
            name_matched_villain = False
            geometry_pinned = True

    if (engine_opp_candidate is not None
            and engine_opp_candidate <= opp_starting + 0.05):
        opp_starting = engine_opp_candidate
        engine_pinned = True
        name_matched_villain = True

    # One evaluation per seat layout. A stack-only estimate tests whether
    # the panel's all-in sizes change the chosen solver bucket.
    single_villain = len(spent.active) == 1 or spent.opponents == 1
    suspect_fold = (
        spent.hero_folded and hero_starting > 0 and hero_starting - hero_stack_displayed < 3
        and any(stack >= 3 * hero_starting for stack in all_stacks or []
                if stack != hero_stack_displayed)
    )
    hero = round(hero_starting, 1)
    opponent = round(opp_starting, 1)

    def estimate(bounds):
        effective = round(min(hero_starting, opp_starting, *bounds), 1)
        hero_binds = hero <= effective + 0.05
        opp_binds = opponent <= effective + 0.05
        shove_binds = any(round(size, 1) <= effective + 0.05 for size in bounds)
        if over_compute:
            # Only a real shove within the pot can rescue an impossible stack.
            floor = min(bounds, default=None)
            if floor is None or floor > (pot_bound or 0) + 0.5 or floor >= hero_starting:
                return None, hero_start_rounded, 0.0
            effective = round(floor, 1)
        if effective < 1.0:
            if all_stacks:
                return round(min(all_stacks), 1), hero, 0.6
            return None, hero_start_rounded, 0.0

        if shove_binds or (hero_uncalled_shove is not None and hero_binds):
            confidence = 1.0
        elif (hero_binds and not opp_binds) or (opp_binds and name_matched_villain):
            confidence = 0.95
        elif opp_binds and engine_pinned:
            confidence = 0.85
        elif opp_binds and (geometry_pinned or single_villain):
            confidence = 0.8
        else:
            confidence = 0.5 if nameless_fallback else 0.85
        if hero_allin_recon_disagree or (suspect_fold and abs(effective - hero) < 0.6):
            confidence = min(confidence, 0.3)
        return effective if confidence >= _EFFBB_CONF_FLOOR else None, hero, confidence

    bounds = [size for size in (matched_allin_floor, spent.opponent_shove) if size is not None]
    if (not over_compute and engine_result is not None and engine_result.rule == "M1"
            and engine_result.rule_ceiling is not None):
        bounds.append(engine_result.rule_ceiling)
    stack_only = estimate([])
    return estimate(bounds) if bounds else stack_only, stack_only


# The OCR calibration features use an 8bb floor even for shorter stacks.
_DEPTH_BUCKETS = [d for d in AVAILABLE_DEPTHS if d >= 8]


def _depth_bucket(bb) -> int | None:
    """Snap a bb value to its nearest solver depth bucket (matches the metric)."""
    try:
        bb = float(bb)
    except (TypeError, ValueError):
        return None
    return min(_DEPTH_BUCKETS, key=lambda d: abs(d - bb))


def _engine_relevant_bucket(columns, er, hero_start, seat_map):
    """Cross-check the seat estimate using opponents live at hero's decision."""
    if not (er and er.relevant_opponents and hero_start and seat_map):
        return None, False
    pot_vals = [c.get("pot") for c in columns
                if isinstance(c.get("pot"), (int, float)) and c.get("pot") > 0]
    pot_bound = max(pot_vals) if pot_vals else None
    if pot_bound is not None:
        # Pot headers are measured at the START of each street.  The final
        # street's matched chips enter the pot after its header, so include
        # them before capping the engine's cumulative contribution (H3967:
        # river bet/call 15bb each on a 13.1bb header).
        last_header = next(
            (col for col in reversed(columns)
             if isinstance(col.get("pot"), (int, float)) and col["pot"] > 0),
            None,
        )
        sized = [e for e in (last_header.get("entries") or []) if e.get("size")] \
            if last_header else []
        # A simple bet/call pair in the last header's OWN street has an
        # unambiguous matched amount.  Earlier streets are already included
        # in that header; raises and partial calls need a richer reconstruction.
        if (len(sized) == 2
                and sized[0].get("type") == "hero"
                and (sized[0].get("action") or "").lower() == "bet"
                and sized[1].get("type") != "hero"
                and (sized[1].get("action") or "").lower() == "call"
                and abs(float(sized[0]["size"]) - float(sized[1]["size"])) <= 0.1):
            pot_bound += 2 * float(sized[1]["size"])
    vals = [hero_start]
    found_seat = False
    for pos in er.relevant_opponents:
        seat = seat_map.get(pos)
        if seat and seat.get("stack"):
            inv = er.contribution.get(pos, 0.0)
            if pot_bound is not None and inv > pot_bound + 0.5:
                inv = pot_bound
            vals.append(seat["stack"] + inv)
            found_seat = True
    if er.rule == "M1" and er.rule_ceiling:
        vals.append(er.rule_ceiling)
    if not found_seat and not (er.rule == "M1" and er.rule_ceiling):
        return None, False
    singleton = len(er.relevant_opponents) == 1
    return _depth_bucket(min(vals)), singleton


def _infer_num_players(columns, named_stacks):
    """Physical table size from panel positions (robust) → seat-ring fallback."""
    panel_pos = _panel_distinct_positions(columns)
    if panel_pos:
        for sz in range(2, 10):
            order = POSITION_ORDERS.get(sz)
            if order and panel_pos.issubset(set(order)):
                return sz
    ring = _seat_ring(named_stacks)
    if ring:
        n = min(max(len(ring), 2), 9)
        return n if n in POSITION_ORDERS else None
    return None


def _compute_effective_bb(
    columns: list[dict],
    hero_stack_displayed: float | None,
    hero_position: str | None,
    all_stacks: list[float] | None,
    named_stacks: list[dict] | None = None,
    num_players: int | None = None,
) -> tuple:
    """Estimate depth across plausible seat layouts, abstaining on weak evidence."""
    if hero_stack_displayed is None:
        return None, None, 0.0

    if num_players is None:
        num_players = _infer_num_players(columns, named_stacks)

    # Action order and player identities are independent of seat geometry.
    try:
        from . import effbb_engine
        streets, pots = _engine_streets(columns)
        engine = effbb_engine.analyze(streets, num_players, hero_position, pots.get("preflop"))
    except Exception:
        engine = None

    panel_names = _panel_position_names(columns)
    layouts = _enumerate_layouts(
        named_stacks, panel_names, hero_position, num_players,
        margin=max(0, int(os.getenv("OCR_EFFBB_LAYOUT_MARGIN", "1"))), max_k=8,
    ) or [None]
    try:
        spent = read_investment(columns, hero_position, hero_stack_displayed, all_stacks)
    except (TypeError, KeyError, ValueError, IndexError, AttributeError):
        return None, None, 0.0
    results, stack_only, scored_layouts = [], [], []
    for layout in layouts:
        try:
            full, simple = _effective_bb_for_layout(
                columns, hero_stack_displayed, hero_position, all_stacks, named_stacks,
                num_players, layout, engine if hero_position and num_players else None,
                panel_names, spent,
            )
        except Exception:
            continue
        results.append(full)
        stack_only.append(simple)
        scored_layouts.append(layout)

    if not results:
        return None, None, 0.0

    # hero_starting is layout-independent (hero's own seat).
    hero_start = next((hs for _, hs, _ in results if hs is not None), None)

    emitted = [(eff, conf) for eff, _, conf in results if eff is not None]
    n_total = len(results)
    n_emit = len(emitted)

    if not emitted:
        return None, hero_start, 0.3

    # Representative value = highest internal-confidence layout (floors on).
    emitted.sort(key=lambda t: -t[1])
    rep_eff = emitted[0][0]
    base_conf = emitted[0][1]
    emit_frac = n_emit / n_total

    best_idx = max(range(len(results)), key=lambda i: results[i][2] if results[i][0] is not None else -1)
    eng_bucket, eng_singleton = _engine_relevant_bucket(
        columns, engine, hero_start, scored_layouts[best_idx])
    layout_buckets = {_depth_bucket(eff) for eff, _ in emitted}
    if len(layout_buckets) != 1:
        if eng_bucket is None or eng_bucket not in layout_buckets:
            return None, hero_start, 0.4
        rep_eff, confidence = next((eff, conf) for eff, conf in emitted if _depth_bucket(eff) == eng_bucket)
        base_conf = max(confidence, 0.9)

    rep_bucket = _depth_bucket(rep_eff)
    engine_disagrees = eng_bucket is not None and eng_bucket != rep_bucket
    engine_agrees = eng_bucket is not None and eng_bucket == rep_bucket
    simple_buckets = {_depth_bucket(eff) for eff, _, _ in stack_only if eff is not None}
    method_straddle = bool(simple_buckets) and layout_buckets != simple_buckets
    x_agree = any(
        eff is not None and simple is not None and _depth_bucket(eff) == _depth_bucket(simple)
        for (eff, _, _), (simple, _, _) in zip(results, stack_only)
    )
    consensus_conf = base_conf * (0.85 + 0.15 * emit_frac)
    if x_agree:
        consensus_conf += 0.03
    # Geometry-only estimates require engine confirmation.
    engine_eligible = base_conf <= 0.86
    if engine_eligible:
        # A geometry/heuristic binding (base_conf <= ~0.85) is only ~28% precise
        # on its own (corpus) — it MUST earn independent betting-logic
        # confirmation to be emitted. If the engine disagrees OR can't supply a
        # relevant seat to vouch for it, abstain.
        if engine_agrees:
            # Confirmed. A SINGLETON relevant set is the engine's cleanest
            # signal — lift just over the abstain floor; multiway earns a nudge.
            consensus_conf = max(consensus_conf, 0.72) if eng_singleton \
                else consensus_conf + 0.03
        else:
            consensus_conf = min(consensus_conf, 0.45)
    elif engine_disagrees:
        # Strong-evidence binding (all-in size / hero / name) but the engine
        # dissents — moderate penalty, not a full abstain (that tier is ~75%
        # precise and includes the explicit-shove goldens the engine misreads).
        # Held below the 0.9 top band so the top band stays the cleanest slice.
        consensus_conf = min(consensus_conf, 0.85)
    elif engine_agrees:
        consensus_conf += 0.03
    consensus_conf = min(1.0, round(consensus_conf, 3))

    if consensus_conf < _EFFBB_CONF_FLOOR:
        return None, hero_start, consensus_conf

    # Explicit shove bounds and clean M1/M2 reads outweigh noisy geometry.
    if _EFFBB_STRUCTURAL_GATE:
        strong_panel_read = (
            (getattr(engine, "rule", None) in ("M1", "M2") and base_conf >= 0.95)
            or base_conf >= 0.999
        )
        if ((engine_eligible and not engine_agrees)
                or (not strong_panel_read and (engine_disagrees or method_straddle))):
            return None, hero_start, min(consensus_conf, 0.69)

    return round(rep_eff, 1), hero_start, consensus_conf
