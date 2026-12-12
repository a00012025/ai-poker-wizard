"""Build GTO Wizard custom-spot practice URLs from parsed hand data.

Honesty contract: any exception raised from build_custom_spot_url means the
caller must omit the Trainer link.  Falling back to a coarse bucket would point
at a different action line, which is worse than having no button.
"""
from __future__ import annotations

from typing import Literal
from urllib.parse import quote, urlencode

from src.training.trainer_url import (_TRAINER_UI_DEFAULTS, _BASE_URL,
                              _format_depth, trainer_solution_defaults)

_CUSTOM_DIALOGS = "trainer-advanced-filter-dialog_namespace-tra/alpha_tmpNamespace-tmp/primary"

_POT_TYPE_TO_FH_ACTIONS: dict[str, str] = {
    "SRP":      "SRP",
    "3bet":     "3bet",
    "4bet":     "3bet",
    "squeezed": "Squeeze",
    "limp":     "limp",
    "iso":      "iso",
}


class CustomSpotBuildError(ValueError):
    """Raised when the custom-spot URL can't be built faithfully."""


def _validate_action_sequence(name: str, sequence: str) -> None:
    """Reject resolver tokens the Trainer cannot preserve.

    CDP verification showed that generic ``B``/``R`` tokens make GTOW discard
    the custom history.  A faithful custom spot uses fold/call/check/all-in or
    a numeric raise code (``R2.3``).  Empty later-street sequences are valid.
    """
    if not sequence:
        return
    for token in sequence.split("-"):
        valid = token in {"F", "C", "X", "RAI"}
        if not valid and token.startswith("R") and token != "R":
            try:
                float(token[1:])
                valid = True
            except ValueError:
                valid = False
        if not valid:
            raise CustomSpotBuildError(
                f"{name} contains unsupported Trainer action token {token!r}")


def trainer_source_hand(hand_data: dict) -> dict:
    """Select the practice tree before action replay, retaining SB-open lines."""
    from src.solver.tree_policy import select_mtt_analysis_gametype

    game = hand_data.get("gametype") or "MTTGeneral"
    if game not in ("MTTGeneral", "MTTMRonlyGeneral") or hand_data.get("tournament_type") == "icm":
        return hand_data
    game = select_mtt_analysis_gametype(
        game, float(hand_data.get("effective_bb") or 30),
        preflop_actions=hand_data.get("preflop_actions") or "",
        first_in_position=hand_data.get("hero_position"),
        players_at_table=int(hand_data.get("players_at_table") or 8),
    )
    return {**hand_data, "gametype": game}


def build_custom_spot_url(
    hand_data: dict,
    street: str,
    action_index: int,
    pot_type: str,
    *,
    opponent_role: Literal["villain", "opener"] = "villain",
    depths: list[int] | None = None,
) -> str:
    """Build a GTOW custom-spot practice URL for a specific hand decision.

    Pin the action line. Future streets and board textures do not constrain practice.
    ChipEV preflop callers may pass ``depths`` after verifying that this exact
    action line exists at each depth. ICM and postflop URLs remain single-node.

    Raises CustomSpotBuildError when:
      - pot_type has no fh_actions mapping
      - villain can't be identified (multiway / RFI)
      - resolver fails (bubbles up from gtow_action_resolver as ValueError,
        converted to CustomSpotBuildError here for the caller's single-catch).
    """
    from src.gtow.action_resolver import resolve_actions_for_deviation

    fh_actions = _POT_TYPE_TO_FH_ACTIONS.get(pot_type or "")
    if not fh_actions:
        raise CustomSpotBuildError(f"pot_type {pot_type!r} has no fh_actions mapping")

    try:
        resolved = resolve_actions_for_deviation(trainer_source_hand(hand_data), street, action_index)
    except Exception as e:
        raise CustomSpotBuildError(f"resolver failed: {e}") from e

    opponent_pos = (resolved.get("opener_pos") if opponent_role == "opener"
                    else resolved.get("villain_pos"))
    if not opponent_pos:
        raise CustomSpotBuildError("could not identify HU villain (multiway or RFI)")

    for key in ("preflop_actions", "flop_actions", "turn_actions", "river_actions"):
        _validate_action_sequence(key, resolved.get(key) or "")

    stacks = resolved.get("stacks") or ""
    if str(resolved["gametype"]).startswith("MTTGeneral_ICM") and not stacks:
        raise CustomSpotBuildError(
            "ICM Trainer URL requires the solver stack distribution")
    depth_str = f"{float(resolved['depth']):g}"
    if resolved["gametype"] in ("MTTGeneral", "MTTMRonlyGeneral") and not depth_str.endswith(".125"):
        depth_str = f"{int(resolved['depth'])}.125"
    depth_list = depth_str
    if (depths and resolved["gametype"] == "MTTMRonlyGeneral"
            and any(depth > 25 for depth in depths)):
        raise CustomSpotBuildError(
            "custom spot crosses solution depth families")
    if street == "preflop" and resolved["gametype"] in ("MTTGeneral", "MTTMRonlyGeneral") and depths:
        valid = [_format_depth(depth) for depth in depths]
        depth_list = ",".join(valid)
        if depth_str not in valid:
            depth_str = valid[len(valid) // 2]

    params: list[tuple[str, str]] = []
    params.append(("solution_type", _TRAINER_UI_DEFAULTS["solution_type"]))
    params.append(("gametype", resolved["gametype"]))
    params.append(("depth", depth_str))
    params.append(("depth_list", depth_list))
    if stacks:
        params.append(("stacks", str(stacks)))
    params.extend(trainer_solution_defaults(resolved["gametype"]).items())
    # Trainer UI flags — skip solution_type (already emitted) and dialogs
    # (we set a custom value below).  All practice links intentionally use
    # GTOW Street mode (fh_trainer_mode=stop_end_of_street), including custom
    # spots, so one exercise stops at the end of its starting street.
    for k, v in _TRAINER_UI_DEFAULTS.items():
        if k in ("solution_type", "dialogs"):
            continue
        params.append((k, v))
    params.append(("fh_start_spot", "custom_spot"))
    params.append(("gmfs_solution_tab", "ai_sols"))
    params.append(("preflop_actions", resolved["preflop_actions"]))
    params.append(("history_spot", str(resolved["history_spot"])))
    params.append(("fh_actions", fh_actions))
    params.append(("dialogs", _CUSTOM_DIALOGS))
    params.append(("fh_hero", resolved["hero_pos"]))
    params.append(("fh_opponent", opponent_pos))
    if resolved["flop_actions"]:
        params.append(("flop_actions", resolved["flop_actions"]))
    if resolved["turn_actions"]:
        params.append(("turn_actions", resolved["turn_actions"]))
    if resolved["river_actions"]:
        params.append(("river_actions", resolved["river_actions"]))

    return f"{_BASE_URL}?{urlencode(params, quote_via=quote)}"
