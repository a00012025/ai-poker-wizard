"""Store live coaching decisions with optional attribution metadata."""
from collections import Counter

from src.hands.hh_deviation_check import HAND_TO_169
from src.solver.gto_formatter import _player_info


def decision_frequencies(solution, position, hand, taken, preflop, combo_idx):
    """Keep rare preflop actions. Postflop excludes frequencies at or below 0.5%."""
    rows = solution["action_solutions"]
    weights = _player_info(solution, position).get("range", [])
    size, idx = (169, HAND_TO_169.get(hand)) if preflop else (1326, combo_idx)
    frequencies = {}
    if len(weights) == size and idx is not None and idx < size and weights[idx] >= .005:
        frequencies = {
            row["action"]["code"]: row["strategy"][idx]
            for row in rows if len(row.get("strategy", [])) == size
            and (preflop or row["strategy"][idx] > .005)
        }
        if taken in frequencies or not preflop:
            best = max(frequencies, key=frequencies.get, default="")
            return frequencies.get(taken, 0.), best, frequencies.get(best)

    totals = {row["action"]["code"]: row.get("total_frequency") for row in rows}
    recommendations = frequencies or totals
    best = max(recommendations, key=lambda code: recommendations[code] or 0, default="")
    return totals.get(taken), best, recommendations.get(best)


def _optional(fn, *args, **kwargs):
    """A missing attribution must not discard the rest of the decision."""
    try:
        return fn(*args, **kwargs)
    except Exception:
        return None


async def extract_deviations(db, logger, chat_id: int, hand_id: str | None,
                             hand_json: dict, context: dict):
    """Record each graded decision. Unavailable optional metadata does not block inserts."""
    if hand_json.get("no_hero_hand") or not db or not db.pool:
        return
    try:
        from src.ledger.spot_categorizer import (
            categorize_spot,
            classify_board_texture,
            compute_preflop_line_key,
            compute_pot_type_from_preflop,
            identify_primary_villain,
            map_spot_to_gtow,
            _identify_preflop_aggressor,
        )
        from src.solver.gto_formatter import combo_index_for_hand
        from src.hands.hh_deviation_check import (
            _get_action_evs_preflop,
            _get_action_evs_postflop,
        )
        from src.ledger.leak_service import (
            insert_deviation,
            DeviationMeta,
            compute_ev_loss,
            pick_best_ev_action,
            classify_aggression_direction,
        )

        hero_spots = context.get("hero_spots", [])
        solutions = context.get("solutions", [])
        hero_pos = context.get("hero_position", "")
        hero_hand = context.get("hero_hand", "")
        hero_hand_raw = hand_json.get("hero_hand", "")
        effective_bb = hand_json.get("effective_bb")
        combo_idx = combo_index_for_hand(hero_hand_raw)

        hh_id = _optional(int, hand_id[1:]) if hand_id and hand_id.startswith("H") else None
        indices = Counter()
        preflop = hand_json.get("preflop_actions") or ""
        players = hand_json.get("players_at_table", 8)
        pot_type = _optional(compute_pot_type_from_preflop, preflop, num_players=players)
        aggressor = _optional(_identify_preflop_aggressor, preflop, players)
        for spot, sol in zip(hero_spots, solutions):
            street = spot.get("street", "")
            is_preflop = street == "preflop"
            solved = sol and "action_solutions" in sol
            action_idx = indices[street]
            if solved or not is_preflop:
                indices[street] += 1
            taken_code = spot.get("taken_code")
            if not solved or not taken_code:
                continue

            street_actions_before = None if is_preflop else spot.get("street_actions_before_hero", [])
            cat, texture = categorize_spot(
                hand_json, street, action_index=action_idx if is_preflop else 0,
                street_actions_before_hero=street_actions_before,
            )

            # Get board texture for postflop
            if not is_preflop and not texture:
                board = spot.get("params", {}).get("board", "")
                texture = classify_board_texture(board)

            hero_freq, gto_action, gto_freq = decision_frequencies(
                sol, hero_pos, hero_hand, taken_code, is_preflop, combo_idx,
            )
            if is_preflop:
                action_evs = _optional(_get_action_evs_preflop, sol, hero_hand, hero_pos)
            else:
                action_evs = _optional(
                    _get_action_evs_postflop, sol, hero_hand, hero_pos, combo_idx=combo_idx,
                )
            ev_loss = compute_ev_loss(action_evs, taken_code)
            gto_best_ev_code = pick_best_ev_action(action_evs)
            line_key = _optional(
                compute_preflop_line_key, preflop, hero_pos, num_players=players,
                action_index=action_idx if is_preflop else None,
            )
            villain_pos = _optional(
                identify_primary_villain, hand_json, hero_pos, street, street_actions_before,
            )
            gtow_type, gtow_hero_role = map_spot_to_gtow(cat, pot_type, street, aggressor == hero_pos)
            dm = DeviationMeta(
                villain_pos=villain_pos,
                preflop_line_key=line_key or None,
                pot_type=pot_type,
                aggression_direction=classify_aggression_direction(taken_code, gto_best_ev_code),
                gtow_type=gtow_type,
                gtow_hero_role=gtow_hero_role,
                gto_dominant_action=gto_action or None,
                gto_best_ev_action=gto_best_ev_code,
            )

            await insert_deviation(
                pool=db.pool,
                chat_id=chat_id,
                hand_history_id=hh_id,
                street=street,
                action_index=action_idx,
                spot_category=cat,
                position=hero_pos,
                hero_action=taken_code,
                gto_action=gto_action or taken_code,
                hero_freq=hero_freq * 100 if hero_freq is not None else None,
                gto_freq=gto_freq * 100 if gto_freq is not None else None,
                ev_loss_estimate=ev_loss,
                board_texture=texture,
                effective_bb=effective_bb,
                is_deviation=hero_freq is not None and hero_freq < .10,
                meta=dm.to_jsonb() or None,
            )

    except Exception as e:
        logger.warning(f"[chat={chat_id}] Failed to extract deviations: {e}")
