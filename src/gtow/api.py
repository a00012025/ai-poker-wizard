"""GTO Wizard API client.

Pure HTTP calls — no browser needed.
"""
from contextlib import contextmanager
import sys
import threading
import time

from contextvars import ContextVar
from functools import cache

from src.solver.tree_policy import AVAILABLE_DEPTHS as AVAILABLE_DEPTHS, SINGLE_SIZE_GAMETYPE, nearest_mtt_depth
from src.gtow.cache import operation_cache, get as cache_get, put as cache_put, SENTINEL

API_BASE = "https://api.gtowizard.com"
ORIGIN = "https://app.gtowizard.com"
AVAILABLE_CASH_DEPTHS = [300, 200, 100, 60, 50, 40, 30, 25, 20]
_TIMEOUT = 15
_MAX_RETRIES = 2


@cache
def _session():
    import requests
    session = requests.Session()
    session.headers.update({"origin": ORIGIN})
    return session


_transport = ContextVar("gtow_transport", default=None)


@contextmanager
def request_scope(user_id, request):
    """Bind a synchronous provider adapter and a fresh in-memory cache to this operation."""
    if type(user_id) is not int or user_id <= 0 or not callable(request):
        raise ValueError("Expected authenticated solver request")
    marker = _transport.set((user_id, request))
    try:
        with operation_cache():
            yield
    finally:
        _transport.reset(marker)


def scoped_provider():
    """Return the delivery-bound provider for practice calls, never process credentials."""
    scoped = _transport.get()
    return getattr(scoped[1], "__self__", None) if scoped else None


async def provider_call(fn, *args, **kwargs):
    if has_scoped_transport() or sys.platform == "emscripten":
        return fn(*args, **kwargs)
    import asyncio
    return await asyncio.to_thread(fn, *args, **kwargs)


def has_scoped_transport():
    return _transport.get() is not None


# Thread-local storage for per-user token override
_thread_local = threading.local()


def set_user_token(
    token: str | None,
    client_id: str | None = None,
    user_id: int | None = None,
):
    """Set a per-user access token for the current thread."""
    if scoped := _transport.get():
        if user_id != scoped[0] or token or client_id:
            raise ValueError("Cannot rebind solver identity")
        return
    _thread_local.access_token = token
    _thread_local.client_id = client_id
    _thread_local.user_id = user_id


def clear_user_token():
    """Clear the per-user access token for the current thread."""
    set_user_token(None)


def current_identity():
    if scoped := _transport.get():
        return None, None, scoped[0]
    return (getattr(_thread_local, "access_token", None),
            getattr(_thread_local, "client_id", None),
            getattr(_thread_local, "user_id", None))


@contextmanager
def token_scope(access_token, client_id=None, user_id=None):
    """Bind GTOW credentials until the call returns, including nested requests."""
    previous = current_identity()

    set_user_token(access_token, client_id, user_id)
    try:
        yield
    finally:
        set_user_token(*previous)


async def run_with_user_token(user_id, refresh_token, operation, *args, **kwargs):
    """Bind the solver identity on its worker thread, including anonymous offline work."""
    if scoped := _transport.get():
        if user_id != scoped[0]:
            raise ValueError("Mismatched solver identity")
        return operation(*args, **kwargs)

    import asyncio
    from src.gtow.credentials import get_user_credentials

    def run():
        with token_scope(None):
            if user_id and refresh_token:
                credentials = get_user_credentials(user_id, fallback_refresh=refresh_token)
                set_user_token(credentials.access_token, credentials.client_id, user_id)
            return operation(*args, **kwargs)

    return await asyncio.to_thread(run)


def _get_with_retry(
    url: str, params: dict, timeout: int = _TIMEOUT, *, post_json: bool = False,
    retry: bool = True,
):
    """Use request-local headers so a shared HTTP session never retains an identity."""
    if scoped := _transport.get():
        return scoped[1](url, params, timeout, post_json)

    import requests
    from src.gtow.credentials import request_credentials, retry_after_unauthorized

    token, client_id, user_id = current_identity()
    scoped = bool(token)
    if not scoped:
        credentials = request_credentials()
        token, client_id = credentials.access_token, credentials.client_id
        user_id = credentials.user_id if credentials.user_id != -1 else None

    auth_retried = False
    retries = _MAX_RETRIES if retry else 0
    for attempt in range(retries + 1):
        headers = {"authorization": f"Bearer {token}"}
        if client_id:
            headers["gwclientid"] = client_id
        try:
            if post_json:
                response = _session().post(url, params=params, json=params, timeout=timeout, headers=headers)
            else:
                response = _session().get(url, params=params, timeout=timeout, headers=headers)
            if response.status_code != 401 or auth_retried or attempt == retries:
                return response
            if scoped and user_id is None:
                return response
            if not retry_after_unauthorized(user_id, token):
                return response
            auth_retried = True
            credentials = request_credentials(user_id=user_id)
            token, client_id = credentials.access_token, credentials.client_id
            if scoped:
                set_user_token(token, client_id, user_id)
        except (requests.exceptions.Timeout, requests.exceptions.ConnectionError):
            if attempt == retries:
                raise
            time.sleep(1 * (attempt + 1))


def nearest_depth(bb: float) -> float:
    """Find the nearest available depth and return as depth.125 format."""
    return nearest_mtt_depth(bb) + 0.125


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
    def usable(solution):
        if gametype == SINGLE_SIZE_GAMETYPE and solution and solution.get("warning") == "ZERO_RANGE":
            return None
        return solution

    cached = cache_get("spot_solution", params, bypass_cache)
    if cached is not SENTINEL:
        return usable(cached)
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
    result = usable(r.json())
    cache_put("spot_solution", params, result)
    return result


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
