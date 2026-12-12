"""Solve the requested node against an optional played hand."""

import logging
import json
from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import CHIPEV_TREES, SINGLE_SIZE_GAMETYPE, tree_params, unequal_stacks

logger = logging.getLogger(__name__)


def build_standalone_context(args: dict) -> dict | None:
    """Build a minimal hand context from tool args when no cached context exists.

    Requires effective_bb at minimum. preflop_actions_override defaults to ""
    (UTG first to act) if not provided.
    """
    from src.gtow.api import nearest_depth as _nearest_depth
    from src.solver.tree_policy import select_mtt_analysis_gametype

    effective_bb = args.get("effective_bb")
    if not effective_bb:
        return None

    preflop_override = args.get("preflop_actions_override") or ""

    # ICM support
    icm_phase = args.get("icm_phase")
    if icm_phase:
        from src.solver.icm_modes import find_icm_params

        num_players = args.get("num_players", 8)
        stacks_str = args.get("player_stacks", "")
        if stacks_str:
            player_stacks = [float(s.strip()) for s in stacks_str.split(",")]
        else:
            player_stacks = [float(effective_bb)] * num_players
        icm = find_icm_params(
            player_stacks=player_stacks,
            phase=icm_phase,
        )
        gametype, depth, stacks = icm["gametype"], icm["depth"], icm["stacks"]
    else:
        gametype = select_mtt_analysis_gametype(
            "MTTGeneral", effective_bb,
            preflop_actions=preflop_override,
            first_in_position=args.get("position"),
            players_at_table=int(args.get("num_players") or 8),
        )
        depth, stacks = _nearest_depth(effective_bb), ""

    return {
        "gametype": gametype,
        "depth": depth,
        "stacks": stacks,
        "preflop_actions": preflop_override,
        "hero_position": "",
        "hero_hand": "",
        "hero_spots": [],
        "solutions": [],
        "street_states": {},
        "final_actions": {},
    }


def _solver_context(context, args):
    """ICM requests always select their own tree, even with a cached hand."""
    from src.gtow.api import nearest_cash_depth, nearest_depth

    ctx = None if args.get("icm_phase") else context
    ctx = ctx or build_standalone_context(args)
    if not ctx:
        if args.get("icm_phase"):
            return None, None, "錯誤：ICM 查詢需要提供 effective_bb。"
        return None, None, "錯誤：沒有手牌 context 且未提供 effective_bb + preflop_actions_override。請先發送手牌描述，或同時指定 effective_bb 和 preflop_actions_override。"
    effective = args.get("effective_bb")
    if ctx.get("gametype") == SINGLE_SIZE_GAMETYPE and unequal_stacks(ctx.get("stacks", "")):
        # An asymmetric solution's provider depth identifies the whole distribution.
        original = (ctx.get("hand") or {}).get("effective_bb")
        if effective and effective not in (original, float(ctx["depth"]) - 0.125):
            return None, None, "錯誤：不等籌碼解無法只更改有效深度。請提供新的各位置籌碼並重新分析。"
        return ctx, ctx["depth"], None
    if not effective or args.get("icm_phase"):
        return ctx, None, None
    snap = nearest_cash_depth if ctx["gametype"].startswith("Cash") else nearest_depth
    return ctx, snap(effective), None


def _select_query_tree(params, args, street, actions_so_far=""):
    from src.solver.tree_policy import select_mtt_analysis_gametype

    if params["gametype"] == SINGLE_SIZE_GAMETYPE:
        if not unequal_stacks(params.get("stacks", "")):
            params.update(tree_params(SINGLE_SIZE_GAMETYPE, params["depth"]))
        return
    if args.get("icm_phase") or params.get("stacks"):
        return
    preflop = street == "preflop"
    params["gametype"] = select_mtt_analysis_gametype(
        params["gametype"], float(params["depth"]) - 0.125,
        preflop_actions=(actions_so_far if preflop and actions_so_far else params["preflop_actions"]),
        first_in_position=args.get("position") if preflop else None,
    )


def query_gto(context: dict | None, args: dict, *, queue_chart=None) -> str:
    from src.gtow.api import get_spot_solution

    ctx, depth_override, error = _solver_context(context, args)
    if error:
        return error
    street = args.get("street", "flop")
    decision_index = args.get("decision_index")
    position = args.get("position")
    hand = args.get("hand")
    include_range = bool(args.get("include_range") or (position and not hand))
    board_override = args.get("board_override")
    flop_override = args.get("flop_actions_override")
    turn_override = args.get("turn_actions_override")
    river_override = args.get("river_actions_override")
    preflop_override = args.get("preflop_actions_override")
    if preflop_override is not None:
        preflop_override = _query_preflop_line(ctx, args, preflop_override)
    if preflop_override:
        parts = preflop_override.split("-")
        if street == "preflop" and position in POSITION_ORDER:
            # Ignore trailing placeholder folds after the requested actor.
            index = POSITION_ORDER.index(position)
            if all(code == "F" for code in parts[index:]):
                preflop_override = "-".join(parts[:index])
        elif street != "preflop":
            # H2643: a 7-max echo needs the solver's leading 8-max fold.
            width = len(list(filter(None, (ctx.get("preflop_actions") or "").split("-"))))
            parts = list(filter(None, parts))
            if 0 < len(parts) < width:
                preflop_override = "-".join(["F"] * (width - len(parts)) + parts)

    def render(solution):
        text = format_solution(solution, position, hand, include_range=include_range)
        if position and include_range and queue_chart:
            queue_chart(solution, position)
        return text

    cached = _cached_query(
        ctx, street, decision_index, depth_override, board_override,
        preflop_override, flop_override, turn_override, river_override,
    )
    if cached:
        return render(cached)

    # Build API params from context + overrides
    params = build_query_params(
        ctx,
        street,
        board_override,
        flop_override,
        turn_override,
        river_override,
        preflop_override=preflop_override,
    )
    if not params:
        return f"無法建構 {street} 的查詢參數。"

    if street == "preflop" and preflop_override is None:
        params["preflop_actions"] = _query_preflop_line(ctx, args, None)

    # Apply depth override
    if depth_override:
        params["depth"] = depth_override

    _select_query_tree(params, args, street)

    # Normalize any raise codes in override actions
    normalize_override_actions(
        params,
        flop_override,
        turn_override,
        river_override,
        preflop_override=preflop_override,
    )

    logger.debug(
        f"query_gto API params: {json.dumps(params, ensure_ascii=False)}"
    )

    try:
        solution = get_spot_solution(**params)
    except Exception as e:
        logger.warning(
            f"query_gto API exception: {e} "
            f"params={json.dumps(params, ensure_ascii=False)}"
        )
        return f"API 查詢失敗：{e}"

    if not solution:
        logger.warning(
            f"query_gto empty result. "
            f"params={json.dumps(params, ensure_ascii=False)}"
        )
        # Include the resolved params in the error so the LLM can
        # self-correct (e.g. realize preflop length was wrong).
        debug_params = {
            k: params.get(k)
            for k in (
                "preflop_actions",
                "board",
                "flop_actions",
                "turn_actions",
                "river_actions",
                "depth",
            )
            if params.get(k) not in (None, "")
        }
        return (
            f"{street} 沒有 solver 數據（可能是無效的 board 或 actions 組合）。"
            f"已發送的參數：{json.dumps(debug_params, ensure_ascii=False)}。"
            f"請檢查 preflop_actions 是否為 8 個位置（MTTGeneral 8-max），"
            f"board 花色是否合理，以及 action codes 是否符合 solver 格式。"
        )

    # Some preflop requests end before the desired actor enters the node.
    if street == "preflop" and position and not any(
        pi["player"]["position"] == position for pi in solution.get("players_info", [])
    ):
        parts = list(filter(None, params.get("preflop_actions", "").split("-")))
        if len(parts) < 8:
            index = POSITION_ORDER.index(position) if position in POSITION_ORDER else -1
            width = index if index >= len(parts) else 8
            params["preflop_actions"] = "-".join(parts + ["F"] * (width - len(parts)))
            try:
                solution = get_spot_solution(**params)
            except Exception as e:
                return f"API 查詢失敗：{e}"
            if not solution:
                return f"{street} 沒有 solver 數據（可能是無效的 board 或 actions 組合）。"

    return render(solution)


def _cached_query(ctx, street, decision_index, depth, board, *overrides):
    """Match the requested street decision, including explicit resets to empty lines."""
    matches = [(spot, sol) for spot, sol in zip(ctx.get("hero_spots", []), ctx.get("solutions", []))
               if spot.get("street") == street and sol is not None]
    index = max(1, int(decision_index or 1)) - 1
    if index >= len(matches):
        return None
    spot, solution = matches[index]
    params = spot.get("params") or {}
    single = ctx.get("gametype") == SINGLE_SIZE_GAMETYPE
    if (params.get("gametype") == SINGLE_SIZE_GAMETYPE) != single:
        return None
    # Symmetric preflop decisions may intentionally use different opening and call depths.
    if single and params.get("stacks") != ctx.get("stacks") and (
        unequal_stacks(params.get("stacks", "")) or unequal_stacks(ctx.get("stacks", ""))
    ):
        return None
    if depth is not None:
        try:
            if float(depth) != float(params.get("depth", 0)):
                return None
        except (ValueError, TypeError):
            return None
    if board is not None and board.lower() != (params.get("board") or "").lower():
        return None

    def actions(line):
        return list(filter(None, (line or "").split("-")))

    for stage, line in zip(("preflop", "flop", "turn", "river"), overrides, strict=True):
        if line is not None and actions(line) != actions(params.get(f"{stage}_actions")):
            return None
    return solution


def _query_preflop_line(ctx: dict, args: dict, line: str | None) -> str:
    """Map physical seats to the eight-seat MTT tree before selecting a family."""
    if ctx["gametype"] not in CHIPEV_TREES:
        return line if line is not None else ctx["preflop_actions"]
    position = args.get("position")
    if line is None:
        position = position or ctx.get("hero_position")
        line = ctx["preflop_actions"]
    elif line:
        players = int(args.get("num_players") or 8)
        parts = line.split("-")
        if 3 <= players < 8 and len(parts) <= players:
            line = "-".join(["F"] * (8 - players) + parts)
    if (args.get("street") == "preflop" and position == "SB"
            and (not line or set(line.split("-")) == {"F"})):
        return "-".join(["F"] * POSITION_ORDER.index("SB"))
    return line


def build_query_params(
    ctx: dict,
    street: str,
    board_override: str | None,
    flop_override: str | None,
    turn_override: str | None,
    river_override: str | None,
    preflop_override: str | None = None,
    *, allow_missing_board=False,
) -> dict | None:
    """Build API params for a query, using context + optional overrides."""
    params = dict(
        gametype=ctx["gametype"], depth=ctx["depth"], stacks=ctx.get("stacks", ""),
        preflop_actions=ctx["preflop_actions"] if preflop_override is None else preflop_override,
    )
    if street == "preflop":
        return params

    states = ctx.get("street_states", {})
    base = states.get(street) or {}
    if not base and not board_override and not allow_missing_board:
        if street != "turn" or "flop" not in states:
            return None
        base = states["flop"]
        flop_override = flop_override or base["flop_actions"]
        turn_override = turn_override or ""
        river_override = ""
    params["board"] = board_override or base.get("board", "")
    for stage, line in (("flop", flop_override), ("turn", turn_override), ("river", river_override)):
        key = f"{stage}_actions"
        params[key] = line if line is not None else base.get(key, "")
    return params


def normalize_override_actions(
    params: dict,
    flop_override: str | None,
    turn_override: str | None,
    river_override: str | None,
    preflop_override: str | None = None,
) -> dict:
    """Normalize raise codes in overridden action strings."""
    from src.gtow.api import (
        get_next_actions,
        find_closest_action,
        find_closest_action_by_pot_pct,
    )

    # Walk each street prefix once. A missing node preserves the caller's code.
    for stage, line in (("preflop", preflop_override), ("flop", flop_override),
                        ("turn", turn_override), ("river", river_override)):
        preflop = stage == "preflop"
        if line is None or (preflop and not line):
            continue
        key = f"{stage}_actions"
        prefix = (dict(gametype=params["gametype"], depth=params["depth"],
                       stacks=params.get("stacks", "")) if preflop else dict(params))
        corrected = []
        for code in line.split("-"):
            if code.startswith(("R", "AI")):
                prefix[key] = "-".join(corrected)
                try:
                    node = get_next_actions(**prefix)["next_actions"]
                    available = node["available_actions"]
                    if not available:
                        corrected.append(code)
                        continue
                    if code == "AI" or (not preflop and code == "RAI"):
                        code = next((a["action"]["code"] for a in available
                                     if a["action"].get("allin")), code)
                    elif code.startswith("AI"):
                        code = find_closest_action(available, float(code[2:]))
                    elif preflop:
                        code = find_closest_action(available, float(code[1:]))
                    else:
                        target = (float(code[1:-1]) / 100 * float(node["game"]["pot"])
                                  if code.endswith("%") else float(code[1:]))
                        code = find_closest_action_by_pot_pct(available, target)
                except Exception:
                    pass
            corrected.append(code)
        params[key] = "-".join(corrected)
    return params


def format_solution(
    solution: dict,
    position: str | None,
    hand: str | None,
    *,
    include_range: bool = False,
) -> str:
    """Format a spot-solution based on what was requested."""
    from src.solver.gto_formatter import (
        format_action_summary,
        format_hand_detail,
        format_range_by_action,
    )
    from src.coach.evidence import suppress_exhaustive_hand_lists

    parts = [format_action_summary(solution)]
    if position and (include_range or not hand):
        parts.append(suppress_exhaustive_hand_lists(format_range_by_action(solution, position)))
    if hand:
        parts.append(format_hand_detail(solution, hand, position or solution["game"]["active_position"]))
    return "\n\n".join(parts)


def query_next_actions(context: dict | None, args: dict) -> str:
    from src.gtow.api import get_next_actions

    ctx, depth_override, error = _solver_context(context, args)
    if error:
        return error
    street = args.get("street", "flop")
    actions_so_far = args.get("actions_so_far", "")
    preflop_override = args.get("preflop_actions_override")
    board_override = args.get("board_override")
    flop_override = args.get("flop_actions_override")
    turn_override = args.get("turn_actions_override")

    line = _query_preflop_line(ctx, args, preflop_override)
    if street == "preflop" and actions_so_far:
        actions_so_far = _query_preflop_line(ctx, args, actions_so_far)

    params = build_query_params(
        ctx, street, board_override, flop_override, turn_override,
        river_override="", preflop_override=line, allow_missing_board=True,
    )
    params["depth"] = depth_override or ctx["depth"]
    _select_query_tree(params, args, street, actions_so_far)

    # Normalize raise codes (R2 → R2.1, AI → correct code)
    if preflop_override is not None and line:
        normalize_override_actions(params, flop_override, turn_override, None, line)

    # If actions_so_far provided, set it on the target street
    if actions_so_far:
        params[f"{street}_actions"] = actions_so_far

    try:
        resp = get_next_actions(**params)
    except Exception as e:
        return f"API 查詢失敗：{e}"

    avail = resp.get("next_actions", {}).get("available_actions", [])
    if not avail:
        return "此決策點沒有可用動作。"

    lines = [f"【{street} 可用動作】"]
    for entry in avail:
        action = entry["action"]
        code = action["code"]
        if code in ("X", "F", "C"):
            lines.append(f"  {code}")
        else:
            betsize = action.get("betsize", "?")
            pct = float(action.get("betsize_by_pot", 0)) * 100
            allin = " (all-in)" if action.get("allin") else ""
            lines.append(f"  {code} — betsize={betsize}bb（{pct:.0f}% pot）{allin}")

    return "\n".join(lines)
