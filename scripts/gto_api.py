#!/usr/bin/env python3
"""GTO Wizard API client.

Pure HTTP calls — no browser needed.
"""
import os
import threading
import time

import requests

# Allow importing gto_token from same directory
from gto_token import TokenExpiredError
from gto_credentials import (
    access_is_expired,
    invalidate_synced_credentials,
    reload_synced_credentials_if_changed,
    request_credentials,
)
from gto_cache import get as cache_get, put as cache_put, SENTINEL

API_BASE = "https://api.gtowizard.com"
ORIGIN = "https://app.gtowizard.com"
AVAILABLE_DEPTHS = [100, 80, 60, 50, 40, 35, 30, 25, 20, 17, 14, 12, 10, 9,
                    8, 7, 6, 5, 4, 3, 2, 1]
AVAILABLE_CASH_DEPTHS = [300, 200, 100, 60, 50, 40, 30, 25, 20]
_TIMEOUT = 15
_MAX_RETRIES = 2

# Reuse TCP connection across requests
_session = requests.Session()
_session.headers.update({"origin": ORIGIN})

# Thread-local storage for per-user token override
_thread_local = threading.local()


def set_user_token(
    token: str,
    client_id: str | None = None,
    user_id: int | None = None,
):
    """Set a per-user access token for the current thread."""
    _thread_local.access_token = token
    _thread_local.client_id = client_id
    _thread_local.user_id = user_id


def clear_user_token():
    """Clear the per-user access token for the current thread."""
    _thread_local.access_token = None
    _thread_local.client_id = None
    _thread_local.user_id = None


# Per-request token mode: production subprocesses provide GTOW_USER_ID and load
# the synchronized browser session from DB. GTOW_REFRESH_TOKEN remains only as
# an explicit legacy CLI/test fallback. Bot requests use thread-local per-user
# credentials and fail closed if a request forgot them.
_ENV_TOKEN_USER = -1     # sentinel user id for the env-provided token


def _get_token(force_remint: bool = False) -> str:
    if os.environ.get("POKER_BOT_PROCESS") == "1":
        raise TokenExpiredError(
            "Bot solver request 缺少 per-user GTO token；拒絕改用 owner token。"
        )
    refresh = os.environ.get("GTOW_REFRESH_TOKEN")
    if not refresh and not os.environ.get("GTOW_USER_ID"):
        from gto_owner_token import bootstrap_owner_db_token
        if not bootstrap_owner_db_token(verbose=False):
            raise TokenExpiredError(
                "找不到 owner DB GTO token；請先綁定 owner token，或設定 "
                "GTOW_REFRESH_TOKEN。"
            )
        refresh = os.environ.get("GTOW_REFRESH_TOKEN")
    return request_credentials(fallback_refresh=refresh).access_token


def _ensure_auth():
    credentials = request_credentials(
        fallback_refresh=os.environ.get("GTOW_REFRESH_TOKEN"))
    _session.headers["authorization"] = f"Bearer {credentials.access_token}"
    if credentials.client_id:
        _session.headers["gwclientid"] = credentials.client_id
    else:
        _session.headers.pop("gwclientid", None)


def _get_with_retry(url: str, params: dict, timeout: int = _TIMEOUT) -> requests.Response:
    """GET with automatic retry on timeout/connection errors.

    Uses per-user token from thread-local if set, otherwise falls back to
    global session token.
    """
    user_token = getattr(_thread_local, "access_token", None)
    if user_token:
        headers = {"authorization": f"Bearer {user_token}"}
        client_id = getattr(_thread_local, "client_id", None)
        if client_id:
            headers["gwclientid"] = client_id
    else:
        _ensure_auth()
        headers = None  # use session defaults

    auth_retried = False
    for attempt in range(_MAX_RETRIES + 1):
        try:
            response = _session.get(
                url, params=params, timeout=timeout, headers=headers)
            if response.status_code == 401 and not auth_retried:
                token = (
                    user_token
                    or _session.headers.get(
                        "authorization", "").removeprefix("Bearer ")
                )
                credential_user = (
                    getattr(_thread_local, "user_id", None)
                    if user_token
                    else os.environ.get("GTOW_USER_ID")
                )
                if access_is_expired(token):
                    auth_retried = True
                    if credential_user is not None:
                        invalidate_synced_credentials(int(credential_user))
                    if user_token:
                        if credential_user is None:
                            return response
                        replacement = request_credentials(
                            user_id=int(credential_user)
                        )
                        user_token = replacement.access_token
                        set_user_token(
                            replacement.access_token,
                            replacement.client_id,
                            int(credential_user),
                        )
                        headers = {
                            "authorization":
                                f"Bearer {replacement.access_token}"
                        }
                        if replacement.client_id:
                            headers["gwclientid"] = replacement.client_id
                        continue
                    _ensure_auth()
                    continue
                if credential_user is not None:
                    replacement = reload_synced_credentials_if_changed(
                        int(credential_user),
                        token,
                    )
                    if replacement:
                        auth_retried = True
                        if user_token:
                            user_token = replacement.access_token
                            set_user_token(
                                replacement.access_token,
                                replacement.client_id,
                                int(credential_user),
                            )
                            headers = {
                                "authorization":
                                    f"Bearer {replacement.access_token}"
                            }
                            if replacement.client_id:
                                headers["gwclientid"] = replacement.client_id
                        else:
                            _session.headers["authorization"] = (
                                f"Bearer {replacement.access_token}"
                            )
                            if replacement.client_id:
                                _session.headers["gwclientid"] = (
                                    replacement.client_id
                                )
                            else:
                                _session.headers.pop("gwclientid", None)
                        continue
            return response
        except (requests.exceptions.Timeout, requests.exceptions.ConnectionError):
            if attempt == _MAX_RETRIES:
                raise
            time.sleep(1 * (attempt + 1))


def nearest_depth(bb: float) -> float:
    """Find the nearest available depth and return as depth.125 format."""
    best = min(AVAILABLE_DEPTHS, key=lambda d: abs(d - bb))
    return best + 0.125


def nearest_cash_depth(bb: float) -> float:
    """Find the nearest available cash game depth (no .125 suffix)."""
    best = min(AVAILABLE_CASH_DEPTHS, key=lambda d: abs(d - bb))
    return float(best)


def get_next_actions(
    gametype: str = "MTTGeneral",
    depth: float = 30.125,
    stacks: str = "",
    preflop_actions: str = "",
    board: str = "",
    flop_actions: str = "",
    turn_actions: str = "",
    river_actions: str = "",
) -> dict:
    """Get available actions for a spot."""
    params = {
        "gametype": gametype, "depth": depth, "stacks": stacks,
        "preflop_actions": preflop_actions, "board": board,
        "flop_actions": flop_actions, "turn_actions": turn_actions,
        "river_actions": river_actions,
    }
    cached = cache_get("next_actions", params)
    if cached is not SENTINEL:
        return cached
    r = _get_with_retry(
        f"{API_BASE}/v4/game-points/next-actions/",
        params=params,
    )
    r.raise_for_status()
    result = r.json()
    cache_put("next_actions", params, result)
    return result


def get_spot_solution(
    gametype: str = "MTTGeneral",
    depth: float = 30.125,
    stacks: str = "",
    preflop_actions: str = "",
    board: str = "",
    flop_actions: str = "",
    turn_actions: str = "",
    river_actions: str = "",
    bypass_cache: bool = False,
) -> dict | None:
    """Get full strategy solution for a spot. Returns None if no solution (204)."""
    params = {
        "gametype": gametype, "depth": depth, "stacks": stacks,
        "preflop_actions": preflop_actions, "board": board,
        "flop_actions": flop_actions, "turn_actions": turn_actions,
        "river_actions": river_actions,
    }
    if not bypass_cache:
        cached = cache_get("spot_solution", params)
        if cached is not SENTINEL:
            return cached
    r = _get_with_retry(
        f"{API_BASE}/v4/solutions/spot-solution/",
        params=params,
    )
    if r.status_code == 403:
        # Access/auth state is not an immutable property of a solver node.
        # Returning None keeps the established soft-skip contract, but never
        # persist it as evidence that the node does not exist.
        return None
    if r.status_code in (204, 404):
        cache_put("spot_solution", params, None)
        return None
    r.raise_for_status()
    result = r.json()
    cache_put("spot_solution", params, result)
    return result


def find_closest_action_from_solutions(action_solutions: list[dict], target_size: float) -> str:
    """Find the closest action code from spot_solution's action_solutions.

    This avoids an extra next_actions API call.
    """
    best_code = None
    best_diff = float("inf")

    for sol in action_solutions:
        action = sol["action"]
        code = action["code"]
        if code == "X":
            if target_size == 0:
                return "X"
            continue
        if code in ("F", "C"):
            continue
        size = float(action["betsize"])
        diff = abs(size - target_size)
        if diff < best_diff:
            best_diff = diff
            best_code = code

    return best_code or "X"


def find_closest_action(available_actions: list[dict], target_size: float) -> str:
    """Find the action code closest to target bet size.

    Args:
        available_actions: list from next_actions response
        target_size: the bet size used in the actual hand

    Returns:
        action code string (e.g., "R1.9", "X", "RAI")
    """
    best_code = None
    best_diff = float("inf")

    for entry in available_actions:
        action = entry["action"]
        code = action["code"]
        if code == "X":
            if target_size == 0:
                return "X"
            continue
        if code == "F":
            continue
        size = float(action["betsize"])
        diff = abs(size - target_size)
        if diff < best_diff:
            best_diff = diff
            best_code = code

    return best_code or "X"


def find_closest_nonallin_preflop_action(
        available_actions: list[dict], target_size: float) -> str | None:
    """Match a recorded raise without changing it into an all-in branch."""
    choices = [entry for entry in available_actions
               if str(entry.get("action", {}).get("code", "")).startswith("R")
               and entry["action"].get("code") != "RAI"
               and not entry["action"].get("allin")]
    return find_closest_action(choices, target_size) if choices else None


def find_unique_nonallin_raise(available_actions: list[dict]) -> str | None:
    """Return the sole non-all-in raise code, otherwise abstain."""
    raises = [
        entry["action"]["code"]
        for entry in available_actions
        if str(entry.get("action", {}).get("code", "")).startswith("R")
        and not entry.get("action", {}).get("allin")
    ]
    return raises[0] if len(raises) == 1 else None


def find_closest_action_by_pot_pct(available_actions: list[dict], target_size: float) -> str:
    """Find closest action using pot-percentage matching.

    More robust than absolute matching when pot size is slightly off
    (e.g., LLM forgot antes). Computes the target's pot percentage and
    matches against each action's known pot percentage.

    Falls back to absolute matching if pot percentage can't be determined.
    """
    # Compute solver pot from any action with betsize_by_pot
    solver_pot = None
    for entry in available_actions:
        pct = entry["action"].get("betsize_by_pot")
        bs = entry["action"].get("betsize")
        if pct and float(pct) > 0 and bs:
            solver_pot = float(bs) / float(pct)
            break

    if not solver_pot or solver_pot <= 0:
        return find_closest_action(available_actions, target_size)

    target_pct = target_size / solver_pot

    best_code = None
    best_diff = float("inf")
    for entry in available_actions:
        action = entry["action"]
        code = action["code"]
        if code in ("X", "F"):
            continue
        action_pct = float(action.get("betsize_by_pot") or 0)
        diff = abs(action_pct - target_pct)
        if diff < best_diff:
            best_diff = diff
            best_code = code

    return best_code or find_closest_action(available_actions, target_size)


def find_closest_action_by_pot_fraction(
        available_actions: list[dict], target_fraction: float) -> str:
    """Match an explicit pot fraction directly to GTOW's closest branch.

    Unlike :func:`find_closest_action_by_pot_pct`, this does not reconstruct a
    BB pot.  It is for source data that explicitly says ``1/4`` or ``50%`` and
    therefore already lives in the same dimension as ``betsize_by_pot``.
    Exact midpoint ties snap upward, matching GTOW's action-tree behavior.
    """
    target = float(target_fraction)
    candidates = [
        entry for entry in available_actions
        if entry.get("action", {}).get("code") not in ("X", "C", "F")
        and entry.get("action", {}).get("betsize_by_pot") not in (None, "")
    ]
    if candidates:
        return min(
            candidates,
            key=lambda entry: (
                round(abs(
                    float(entry["action"]["betsize_by_pot"]) - target), 12),
                -float(entry["action"]["betsize_by_pot"]),
            ),
        )["action"]["code"]

    # Old/partial API responses may omit betsize_by_pot.  Preserve the prior
    # percentage-input fallback rather than pretending the fraction is BB.
    return find_closest_action_postflop(available_actions, target * 100.0)


def find_closest_nonallin_postflop_action(
        available_actions: list[dict], target_size: float,
        pot_fraction: float | None = None) -> str | None:
    """Map an explicitly non-all-in bet without changing its terminal state.

    A pot-fraction match may be numerically closer to the tree's all-in branch
    even though the recorded hand continues to another street. A non-all-in
    source action can only use non-all-in raise/bet branches; if none exists,
    the caller must mark the node off tree instead of inventing an all-in.
    """
    choices = [entry for entry in available_actions
               if str(entry.get("action", {}).get("code", "")).startswith("R")
               and not entry.get("action", {}).get("allin")]
    if not choices:
        return None
    if pot_fraction is not None:
        return find_closest_action_by_pot_fraction(choices, pot_fraction)
    return find_closest_action_postflop(choices, target_size)


def find_closest_action_postflop(available_actions: list[dict], target_size: float) -> str:
    """Find closest postflop action, auto-detecting percentage-based sizes.

    LLM parsers sometimes output pot percentages (e.g. 40 for 40% pot)
    instead of absolute bb amounts. When the absolute match lands on
    all-in but the target doesn't look like an all-in, try interpreting
    it as a pot percentage and pick the better fit.
    """
    abs_code = find_closest_action(available_actions, target_size)

    # If absolute match is NOT all-in, it's almost certainly correct
    abs_action = next(
        (a for a in available_actions if a["action"]["code"] == abs_code), None
    )
    if not abs_action or not abs_action["action"].get("allin"):
        return abs_code

    # Matched all-in — check if target_size is actually a percentage
    # But if target is close to the all-in size, it's clearly an absolute amount
    allin_size = float(abs_action["action"]["betsize"])
    if allin_size > 0 and abs(allin_size - target_size) / max(target_size, 1) < 0.15:
        return abs_code

    # Target with a non-trivial fractional part is almost always an absolute bb
    # amount from OCR (e.g. 26.6, 17.1) — percentage-style inputs from LLMs are
    # virtually always whole numbers (40, 50, 75, 100). If target exceeds
    # solver's all-in (hero's real stack > solver-modeled effective stack, an
    # overbet clamped to all-in in the solver context), keep the all-in match.
    if abs(target_size - round(target_size)) > 0.05 and target_size > allin_size:
        return abs_code

    # Compute solver pot from any action with betsize_by_pot
    solver_pot = None
    for entry in available_actions:
        pct = entry["action"].get("betsize_by_pot")
        if pct and float(pct) > 0:
            solver_pot = float(entry["action"]["betsize"]) / float(pct)
            break

    if not solver_pot or target_size < 5:
        return abs_code

    # Compare pot-percentage errors:
    # Absolute interpretation: target_size bb = what % of pot?
    abs_pct = target_size / solver_pot * 100
    abs_matched_pct = float(abs_action["action"].get("betsize_by_pot") or 0) * 100
    abs_err = abs(abs_pct - abs_matched_pct)

    # Percentage interpretation: target_size = X% of pot
    pct_bb = target_size / 100 * solver_pot
    pct_code = find_closest_action(available_actions, pct_bb)
    pct_action = next(
        (a for a in available_actions if a["action"]["code"] == pct_code), None
    )
    pct_matched_pct = float(pct_action["action"].get("betsize_by_pot") or 0) * 100 if pct_action else 0
    pct_err = abs(target_size - pct_matched_pct)

    if pct_err < abs_err:
        return pct_code
    return abs_code
