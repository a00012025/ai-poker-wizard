"""Publish a small route map and one requested post-session procedure at a time."""
from functools import cache


@cache
def _pages(*, include_resources: bool) -> dict:
    """Generate discovery and read views from the same procedures in both transports."""
    evidence = _procedures()
    workflows = evidence.pop("workflows")
    if include_resources:
        from src.post_session.study_tools import RESOURCE_WORKFLOWS
        workflows.update(RESOURCE_WORKFLOWS)
        workflows["online_review"] = [
            {"tool": "list_online_sessions", "input": "Start with recent synced sessions. Use only after play."},
            {"tool": "list_online_hands", "input": "Choose session_id. Pass next_cursor unchanged until null. After a sync, refresh session IDs."},
            {"tool": "get_online_hand", "input": "Copy hand_id. For missing_detail retry with fetch_missing=true. Review actions and ask what the player was thinking before grading."},
            {"tool": "analyze_online_hand", "input": "Reuse hand_id for Single Size ChipEV. A missing detail may be fetched with the player’s access.",
             "read": "Check coverage per decision and show stack and sizing differences. Compare spot_leaf across hands. Never count missing, approximate or excluded losses in statistics."},
        ]
    overview = {
        "status": "ok",
        "usage": "Use the tool directly or pass one workflow name for its steps. "
                 "Use evidence for grading rules or spot_fields for manual node inputs.",
        "workflows": {
            name: [{"tool": step["tool"]} for step in steps]
            for name, steps in workflows.items()
        },
    }
    return {
        "overview": overview,
        "evidence": evidence,
        **{name: {"status": "ok", "workflows": {name: steps}} for name, steps in workflows.items()},
    }


@cache
def _spot_fields() -> dict:
    from src.post_session.live_gtow import SpotQuery
    return {
        "status": "ok",
        "fields": {name: field.description for name, field in SpotQuery.model_fields.items()},
    }


def guide_pages() -> dict:
    """Complete static bundle for the public HTTP service."""
    return {**_pages(include_resources=True), "spot_fields": _spot_fields()}


def guide_schema(*, include_resources=False) -> dict:
    """Advertise callable page names without loading procedures into the model."""
    choices = [*_pages(include_resources=include_resources), "spot_fields"]
    return {
        "type": "object",
        "properties": {"workflow": {"type": "string", "enum": choices, "default": "overview"}},
    }


def coaching_guide(workflow: str = "overview", *, include_resources: bool = False) -> dict:
    if workflow == "spot_fields":
        return _spot_fields()
    pages = _pages(include_resources=include_resources)
    if not isinstance(workflow, str) or workflow not in pages:
        from src.post_session.argument_errors import ToolHint
        raise ToolHint("Unknown workflow. Call get_coaching_guide with no arguments for available names.")
    return pages[workflow]


def _procedures() -> dict:
    """Provider-neutral, evidence-first routing for post-session coaching."""
    return {
        "status": "ok",
        "purpose": "Post-session poker study: reconstruct the decision, inspect solver evidence, then explain the difference between the played and available actions.",
        "parse_contract": [
            {"name": "extract_facts", "rule": "Copy stated cards, seats, stacks, action verbs and sizes from the original text. The language model may tokenize words but must not assign an unstated bet size or fabricate an actor."},
            {"name": "replay_rules", "rule": "A deterministic betting state machine assigns actor order and builds the action line. Unspoken blind folds needed to reach the next stated actor are provisional and recorded as assumptions."},
            {"name": "validate", "rule": "Check card identity, raise order and amount, remaining players, and each street before any solver claim. Return trace, hard errors, soft uncertainty, and assumptions."},
            {"name": "match_solver", "rule": "Normalize legal actions to available solver branches without changing a non-all-in into all-in. Record every depth, stack and size proxy; exclude dependent proxy EV loss from exact statistics."},
        ],
        "workflows": {
            "native_table_and_tournament": [
                {"tool": "search_solver_solutions",
                 "when": "Use first for native HU or 3–9 handed tables, alternative stack distributions, sizing trees, events and ICM/PKO research.",
                 "input": "For HU use query={players:2,effective_bb:20}. For nine seats use players:9. For PKO set format:pko, phase:near_bubble, tournament_players:1000, and target_stacks by position. Confirm the actual stage before using a candidate for a hand.",
                 "read": "Choose solutions[].spot with its mode_id. Report stack_delta_bb, depth_delta_bb, bounty and cover differences. Respect coverage. Do not replace a missing solution with a padded eight-handed or chip-EV node."},
                {"tool": "query_next_actions",
                 "input": "Pass the returned spot unchanged at the root. Count only native seats in positions. HU opens from SB. Never run normalize_preflop_node or first_in_position on a mode_id."},
                {"tool": "advance_solver_node",
                 "input": "Follow each advertised action, preserving the returned spot. Add the exact board before postflop actions. Keep any size proxy visible."},
                {"tool": "query_spot_solution",
                 "input": "Use the resulting spot and optional hand for strategy. Confirm position, actual depth and coverage."},
                {"tool": "query_icm_pressure",
                 "when": "Explain tournament pressure in a selected ICM or PKO configuration.",
                 "input": "Pass that spot with hero and villain for both directions, hero alone for one row or neither for the table. Report coverage, missing_pairs and negative premiums. These are all-in reference values, not universal call thresholds."},
            ],
            "partial_icm_stacks": [
                {"tool": "search_solver_solutions",
                 "when": "ICM or PKO with some known stacks. Confirm table size and stage. Match field size when known.",
                 "input": "For example query={players:8,format:icm,phase:near_bubble,tournament_players:1000,target_stacks:{CO:31,BTN:24,SB:19,BB:46},limit:5}. Leave unknown seats out.",
                 "read": "Prefer matching coverage between key players. Report stack_delta_bb (solver minus input), stack_fit known seat count, mean/max absolute bb error, mean_absolute_fraction and unknown_positions. Unknown stacks do not contribute to error. Never call a partial fit exact."},
                {"tool": "compare_solver_spots",
                 "input": "Use 2–3 closest plausible solutions[].spot with the same native action line, board and optional hand. Inspect sizing changes and failures separately.",
                 "read": "Report the spread of hand frequencies or whether the preferred action changes. A close stack fit does not guarantee strategy agreement. Do not average away conflicting results."},
                {"tool": "query_icm_pressure",
                 "when": "Coverage or strategy changes among candidates. Compare the same hero/villain pair in each configuration."},
            ],
            "decision_research": [
                {"tool": "compare_action_ev",
                 "when": "Compare specific moves, measure the cost of simplifying a range or find close decisions.",
                 "input": "Use exact action codes from query_spot_solution, e.g. action=R1.8, compare_to=X, hand=KsQh. Omit hand to weight all reachable combos.",
                 "read": "delta_ev = action minus reference. best is the raw maximum even for zero-frequency sizes. Rare branches can be noisy. Use grading for played-hand verdicts."},
                {"tool": "query_range_breakdown",
                 "when": "Explain a postflop range advantage or the composition of a size.",
                 "input": "Group by hand_category, draw_category or equity buckets. Query unfiltered first for names. Pass an action to isolate one size. Repeat for the opponent without action.",
                 "read": "action_given_group is the decision mix within a category. group_given_action describes the chosen action's composition. Both condition on filters. Report matched_combos and keep full player totals separate."},
                {"tool": "compare_solver_spots",
                 "when": "Study sensitivity to stacks, sizing trees, format or stage.",
                 "input": "Supply 2–6 spots, one per scenario. Copy each selected root and add that table's line and board. Numeric raises are requested in bb. Use RAI for all-in.",
                 "read": "Rows follow input order. Check row and hand statuses, same_actor, sizing_changes, depth and pot. Compare strategies and composition. Different ranges and stacks can change together. Never subtract EV across formats or infer a causal effect."},
            ],
            "board_comparison": [
                {"tool": "query_aggregate_report",
                 "input": "Keep the normalized tree and preflop line. For all flops omit board and use e.g. flop_actions=X. For turns fix board=Jd7h4d and flop_actions=X-R1.8-C. Clear later actions. Pass cards to compare specific flops or turn cards.",
                 "read": "Use group=HIGH_CARD or PAIRING for texture comparisons, filters.flop_paired=['paired'] for paired flops only. Cite position, solved_action_count per action and depth approximation. Use filtered_action_totals for filters. Group ratio is a fraction within the subset when present. Turn only: pass exact hand for the acting player after turn_actions, otherwise rows describe the range. Never infer hero EV loss. Respect missing_cards and next_offset."},
                {"tool": "query_spot_solution", "when": "Checking a particular hand on one board.",
                 "input": "Use the original exact suits and normalized actions for that board."},
            ],
            "natural_language_debug": [
                {"tool": "parse_hand_text", "input": "Pass one completed free-form hand narrative verbatim.",
                 "read": "Confirm hero cards, effective stack, seat order, each preflop/street action, parse_trace, validation, and assumptions before a solver claim."},
                {"tool": "analyze_text_hand", "when": "After checking the action order and any missing size with the user or accepting a clearly labelled proxy.",
                 "input": "Pass the original or corrected narrative. Compare the newly parsed line with parse_hand_text; use solver_coverage for grading."},
            ],
            "preflop_spot_or_range_question": [
                {"tool": "parse_hand_text", "input": "Pass the natural-language preflop spot verbatim; hero cards may be omitted for a whole-range question.",
                 "read": "Confirm pending_decision.actor, raw_preflop_actions, hand if supplied, open-size assumptions, and tournament_context. Never treat an unspoken response as a played action."},
                {"tool": "resolve_icm_spot", "when": "If tournament_context is ICM, before any node query or chip-EV fallback.",
                 "input": "Pass the parsed phase or players_remaining_percent, tournament_size, ordered player_stacks with null for unknown seats, and action prefix. Near bubble means 15.2% unless the user gave a more precise percent.",
                 "read": "The tournament phase is selected before stack distribution. Copy solver_gametype, solver_depth, solver_stacks and icm_requested_percent into the spot; stop on needs_tournament_stage or no_icm_config."},
                {"tool": "normalize_preflop_node", "when": "A shorter chip-EV table needs the default eight-seat tree.",
                 "input": "Pass actual players_at_table, effective_bb, actor and actions. Never pad a native mode_id."},
                {"tool": "query_next_actions", "input": "For native seat counts follow native_table_and_tournament. For default eight-handed chip EV, start at the unopened position with first_in_position and effective_bb. For ICM, start with the resolved gametype, solver_depth, solver_stacks, icm_requested_percent and the folded-seat action prefix.",
                 "read": "For ICM use the resolved gametype, depth, stacks, and icm_requested_percent from resolve_icm_spot; first_in_position is chip EV only. Discover actual solver open size instead of sending raw R2 or R6 as provider codes."},
                {"tool": "advance_solver_node", "input": "Replay each stated action and provisionally assumed blind fold in order, selecting each numeric size from the provider's advertised branches; preserve every sizing_approximation.",
                 "read": "Stop exactly before pending_decision.actor acts; the returned spot is the range decision node."},
                {"tool": "query_spot_solution", "input": "Use the returned solver spot. Pass hand only if the user supplied cards; omit hand for the entire range.",
                 "read": "Report available actions, sizes and depth/size proxies. For action_ranges omit hand or set include_ranges=true. If query_range_chart is available, use it on the same spot for a grid. Otherwise give text ranges."},
            ],
            "completed_hand": [
                {"tool": "analyze_text_hand", "input": "Pass the entire completed hand narrative as text, including all streets and any stated tournament context.",
                 "read": "parsed_hand, solver_context, stack_context, grading_status, and every solver_coverage entry."},
                {"tool": "analyze_structured_hand", "when": "Instead of text, a completed structured hand is available."},
                {"tool": "validate_hand", "when": "The parse has contradictions or uncertain action order.",
                 "input": "Use parsed_hand; resolve hard poker-rule errors before interpreting a solver node."},
                {"tool": "query_spot_solution", "when": "For each solved or approximate hero decision with solver_spot.",
                 "input": "Pass that entry's solver_spot unchanged and hand=parsed_hand.hero_hand.",
                 "read": "Read actions and hand_strategy for this hand. Set include_ranges=true only for all hand classes. Keep solver_coverage flags."},
                {"tool": "query_range_chart", "when": "A grid is requested and this tool is available. Otherwise use query_spot_solution for text.",
                 "input": "Pass the same solver_spot. Postflop grid cells aggregate suits; use query_spot_solution for exact combo strategy."},
            ],
            "isolated_range_or_strategy": [
                {"tool": "query_spot_solution", "input": "Use search_solver_solutions for native seat counts. Set effective_bb and first_in_position for default eight-handed first-in preflop; otherwise pass a normalized spot.",
                 "read": "Omit hand for the full range. Use actions and action_ranges for frequencies and hand membership. A shove range is the all-in action's hand list."},
                {"tool": "query_range_chart", "when": "A grid is requested and this tool is available. Otherwise report text ranges.",
                 "input": "Use the same spot; report its resolved depth and any approximation."},
            ],
            "played_hand_followup": [
                {"tool": "query_hand_decision", "input": "Pass parsed_hand from analyze_text_hand, street, 1-based decision_index, and optional exact two-card hand.",
                 "read": "Use normalized followup_spot and strategy. Check the original solver_coverage flags. With hand, request include_ranges=true only for range composition."},
            ],
            "followup_bet_size": [
                {"tool": "query_next_actions", "input": "Pass the current normalized spot to inspect real branches."},
                {"tool": "advance_solver_node", "input": "Pass that spot, street, and exactly one action_code, bet_size_bb, or pot_fraction.",
                 "read": "State the selected solver size and sizing_approximation before following the returned spot."},
                {"tool": "query_spot_solution", "input": "Pass the returned spot and optional exact hand to inspect the next node."},
            ],
            "icm_tournament": [
                {"tool": "resolve_icm_spot", "when": "The hand explicitly supplies ICM context, including a range-only spot or partially known stacks.",
                 "input": "Provide tournament phase first, or exact percent/players remaining; then ordered seat stacks, using null for unknown seats. Never infer the phase from who covers whom.",
                 "read": "Match the closest real tournament phase before stack distribution. Copy icm_requested_percent into subsequent ICM spots; report matched stacks, game type and approximation note. Stop on needs_tournament_stage or no_icm_config."},
                {"tool": "analyze_text_hand", "when": "A complete hand is available.",
                 "input": "Include the ICM context in the original text and inspect stack_context. ICM solutions can be preflop only."},
            ],
            "cards_and_draws": [
                {"tool": "evaluate_hand", "when": "Asked only for made-hand or draw classification, or verifying a street's label.",
                 "input": "Pass exact two cards and cumulative board. A completed-hand analysis already returns hero_hand_eval on each street."},
            ],
        },
        "coaching_sequence": [
            "Confirm the parsed hero cards, board, positions, stacks, action order, and chip EV versus ICM context.",
            "For each hero decision, describe the actual action and size, the solver node, available actions and sizes, whole range, and hero-hand frequency.",
            "Use hero_hand_eval for made hand and draw type; separate card facts from solver strategy and from EV.",
            "Explain the played-versus-solver difference only at the evidence level supported by that node.",
            "Show depth, stack-distribution, multiway, and bet-size approximations alongside affected conclusions.",
        ],
        "evidence_rules": {
            "solution_size": "Omit solution_size on analyze_text_hand unless the user explicitly requests single or multi. Unequal tournament chip-EV stacks can automatically use single. Report stack_context.approximation_note and use solver_stacks_bb by seat. For unequal stacks, resolved_depth_bb identifies the tree and may differ from hero's or the effective stack. Reuse parsed_hand and solver_spot unchanged. Switch trees by rerunning the original hand or replaying from preflop. Never copy bet codes across trees or silently substitute multi for unsupported_solution.",
            "solved": "A solver verdict is available at this node; still report any approximation flags.",
            "approximate": "A proxy node was solved. Report original versus snapped depth/size and do not present proxy EV loss as exact played-hand EV loss.",
            "offrange": "The played hand or action path has no reachable strategy at this node. Whole-node ranges may be shown as context, not as a hero verdict.",
            "no_solution": "No solver solution was found at the attempted node/depths. Do not invent a frequency, preferred size, or EV judgment.",
            "hand_class": "Preflop 169-class data applies to the class (for example Kh8s maps to K8o); postflop use exact suit combo when available.",
            "equity": "evaluate_hand classifies hands and draws; it does not calculate showdown win probability. Do not invent an equity percentage.",
            "context": "No explicit ICM context means chip EV. For multiway recasts, keep the multiway approximation visible. Study only after the hand is complete.",
            "needs_tournament_stage": "ICM was stated but no phase, field percentage, or players remaining was supplied. Ask for that stage; do not substitute the default PCT25 or chip EV as an ICM answer.",
            "open_size_assumed_2bb": "An unspecified first-in open was provisionally mapped to 2bb to form a queryable action line. Name the assumption and exclude all dependent EV loss from exact statistics; ask for the actual open size if precision matters.",
            "fold_assumed": "An unspoken fold after the first raise is provisional, including SB/BB folds before an opener responds to a button 3-bet. State the assumed seats and do not present the resulting range as an exact multiway answer.",
            "pending_preflop_decision": "parse_hand_text can inspect a pending preflop node, including a whole-range query without hero cards. Its raw action line is not a provider node: follow advertised branches with advance_solver_node and stop before the pending actor; never grade an action the user has not taken.",
        },
    }
