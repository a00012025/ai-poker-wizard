"""Recovery instructions for solver results across MCP transports."""

_HINTS = {
    "invalid_identity": "Reconnect MCP with your own verified Telegram account.",
    "access_denied": "Check solver access and subscription coverage for this account and tree.",
    "provider_error": "Retry this spot later. No solver evidence was returned.",
    "mode_mismatch": "Run search_solver_solutions again and copy the returned spot including mode_id unchanged.",
    "unsupported_solution": "Check solution_size and tree coverage with search_solver_solutions.",
    "invalid_icm_stage": "Confirm the stage and copy a fresh spot from resolve_icm_spot.",
    "no_solution": "Check tree coverage and replay the line with advance_solver_node using the advertised actions.",
    "offrange": "Check the line and hand. Omit hand to study the range without inferring a combo EV.",
    "invalid_hand": "Use a class such as AKo or two distinct cards such as AsKd that do not overlap the board.",
    "invalid_action": "Choose a code from available_actions.",
    "incomplete_data": "The solver lacks complete action EVs or weights. Do not infer a comparison.",
    "invalid_line": "Use up to 24 dash-separated actions per street: F, X, C, RAI or a raise such as R2.",
    "action_unavailable": "Choose an action_code from available_action_codes or check the preceding line.",
    "no_actions": "Check whether this node is terminal or needs the next board card.",
    "postflop_required": "Provide a postflop spot with board and the preceding action line.",
    "invalid_position": "Choose position from available_positions.",
    "not_actor": "Use active_position for an action breakdown or omit action for another seat.",
    "invalid_filter": "Choose values from available_names for the indicated field.",
    "missing_data": "The solver lacks this field. Check node coverage before using the breakdown.",
    "no_matches": "Remove filters to inspect the available categories before narrowing the range.",
    "invalid_group": "Use SUITS or PAIRING on either street. CARD_RANKS requires a turn report.",
    "invalid_selection": "With group use group_values and omit cards. Without group omit group_values.",
    "invalid_filters": "Omit filters for turn reports. Flop filters require an empty spot.board.",
    "invalid_cards": "Use three-card flops or single turns without duplicating any fixed board or hand card.",
    "report_unavailable": "The report is not ready. Retry later or query a single board with query_spot_solution.",
    "invalid_report": "The report was incomplete. Retry later before drawing conclusions.",
    "filters_unavailable": "Retry without filters and label the results as unfiltered.",
    "hand_unavailable": "Omit hand for a range report. Do not infer the missing combo's strategy.",
    "invalid_solution": "Use search_solver_solutions to select a resolved ICM or PKO spot with stacks.",
    "stack_mismatch": "Reselect the ICM or PKO solution and confirm its stack order before using pressure data.",
    "bounty_mismatch": "Reselect the PKO solution and verify the bounty distribution.",
}


def guided(result: dict, **overrides: str) -> dict:
    """Keep status and provider evidence intact, including machine-readable reasons."""
    status = result.get("status")
    hint = overrides.get(status) or _HINTS.get(status)
    return result | {"hint": hint} if hint else result
