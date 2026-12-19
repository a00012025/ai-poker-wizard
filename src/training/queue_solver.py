"""Resolve ledger decisions into faithful trainer targets and supported solver ranges."""
from __future__ import annotations

import json
import logging

from src.gtow import api
from src.gtow.reconstruct import load_archived_detail
from src.training.range_batch import RangePause

from src.training.queue_sources import (
    QueueGranularityError, depths_for_scope, resolve_sources, scope_for_depths,
    training_scope, training_scope_for_decision,
)

log = logging.getLogger(__name__)


def _decision_effective_depth(row: dict) -> float | None:
    """Depth to use when replaying/navigating a specific ledger decision.

    ``ledger_hands.preflop_depth_bb`` is the hero/list-row stack for audit.  The
    solver tree for a decision is bounded by the opponent that can contest hero
    (effectively ``min(hero stack, max remaining opponent stack)`` preflop, and
    GTOW records that as ``ledger_decisions.solver_depth_bb``).  Study/custom
    links must use the decision depth, falling back to the played/list depth only
    when the game point did not expose one.
    """
    for key in ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb"):
        value = row.get(key)
        try:
            depth = float(value)
        except (TypeError, ValueError):
            continue
        if depth > 0:
            return depth
    return None


_EXACT_SOURCE_CATEGORIES = {
    "flop", "turn", "river", "vsCold3bet", "vsCold4bet",
}


def _load_source_hand(dec: dict, detail_loader=None) -> dict:
    """Reconstruct the parsed-hand shape required by the custom URL builder."""
    source = dec.get("hand_source")
    if source == "live":
        parsed = dec.get("parsed_json")
        if isinstance(parsed, str):
            parsed = json.loads(parsed)
        if not isinstance(parsed, dict):
            raise ValueError("live ledger hand has no parsed_json")
        parsed = dict(parsed)
        if not parsed.get("preflop_actions_for_pot") and dec.get("raw_text"):
            from src.live.shorthand import preflop_actions_for_pot_from_raw
            pot_line = preflop_actions_for_pot_from_raw(dec["raw_text"], parsed)
            if pot_line:
                parsed["preflop_actions_for_pot"] = pot_line
        if dec.get("street") != "preflop" and parsed.get("_multiway_projection"):
            from src.live.grading import training_hand_for_postflop
            parsed = training_hand_for_postflop(parsed)
        return parsed

    raw_path = dec.get("raw_path")
    depth = _decision_effective_depth(dec)
    hero_pos = dec.get("hand_position") or dec.get("position")
    if depth is None or not hero_pos:
        raise ValueError("online ledger hand is missing archive/depth/position")
    from src.gtow.reconstruct import parsed_hand_from_analyze
    detail = load_archived_detail(raw_path)
    if detail is None:
        if detail_loader is None:
            from src.gtow.analyze_api import hand_detail
            detail_loader = hand_detail
        detail = detail_loader(dec.get("gtow_hand_id"))
        if not detail:
            raise ValueError("online ledger hand detail is unavailable")
    return parsed_hand_from_analyze(
        detail, hero_pos, float(depth), dec.get("gametype") or "MTTGeneral")


def _is_flat_vs_squeeze(dec: dict) -> bool:
    return "flat_vsSqueeze" in str(dec.get("spot_leaf") or "")


def _exact_pot_type(dec: dict) -> str:
    category = dec.get("spot_category")
    if _is_flat_vs_squeeze(dec) or category == "vsSqueeze":
        return "squeezed"
    if category == "vsCold3bet":  # legacy rows only; new taxonomy emits vs3bet
        return "3bet"
    if category == "vsCold4bet":
        return "4bet"
    return dec.get("pot_type") or ""


def decision_requires_exact_scope(dec: dict) -> bool:
    """Only ordinary ChipEV preflop decisions can use a category shortcut."""
    parsed = dec.get("_hand") or dec.get("parsed_json")
    if isinstance(parsed, str):
        try:
            parsed = json.loads(parsed)
        except ValueError:
            parsed = None
    hand = parsed if isinstance(parsed, dict) else {}
    return (
        dec.get("spot_category") in _EXACT_SOURCE_CATEGORIES
        or _is_flat_vs_squeeze(dec)
        or hand.get("tournament_type") == "icm"
        or hand.get("game_format") == "cash"
        or any(str(row.get("gametype")).startswith(("MTTGeneral_ICM", "Cash"))
               for row in (hand, dec))
    )


def _decision_target(dec, depths, load_hand, *, resolver=None, solution_loader=None):
    """Build a standard or exact Trainer target and its verified preflop nodes."""
    if not decision_requires_exact_scope(dec):
        from src.training.trainer_url import drill_url_for_spot
        url = drill_url_for_spot(
            dec.get("spot_category"), hero_pos=dec.get("position"), hero_cat=dec.get("hero_cat"),
            villain_cat=dec.get("villain_cat"), ip_oop=dec.get("ip_oop"), pot_type=dec.get("pot_type"),
            depths=depths if depths is not None else depths_for_scope(training_scope_for_decision(dec)),
        )
        return url, []

    try:
        from src.training.custom_url import build_custom_spot_url, trainer_source_hand

        hand = load_hand(dec)
        if hand is None or (hand.get("game_format") == "cash" and not
                            str(hand.get("gametype") or dec.get("gametype")).startswith("Cash")):
            return None, []
        idx = int(dec.get("decision_idx") or 0)
        street = dec.get("street") or "preflop"
        options = {"opponent_role": "opener"} if dec.get("spot_category") == "vsRaiseCall" else {}
        nodes = []
        if resolver is not None and dec.get("street") == "preflop":
            # Parent templates spanning the two tree families use the deep tree.
            if depths and min(depths) <= 25 < max(depths):
                hand = {**hand, "effective_bb": max(depths)}
            resolved = resolver(trainer_source_hand(hand), street, idx)
            nodes, options["depths"] = _verified_nodes(resolved, depths, solution_loader)
            if not nodes:
                return None, []
            options["resolved"] = resolved
        return build_custom_spot_url(hand, street, idx, _exact_pot_type(dec), **options), nodes
    except Exception as exc:
        log.warning("queue Trainer exact URL failed (%s %s[%s]): %s",
                    dec.get("gtow_hand_id"), dec.get("street"), dec.get("decision_idx"), exc)
        return None, []


def drill_url_for(dec: dict) -> str | None:
    """For in-memory Live and review hands, verify exact MTT preflop depths."""
    from src.training.trainer_url import DEPTH_BAND_DEPTHS
    from src.gtow.action_resolver import resolve_actions_for_deviation
    from src.gtow.api import get_spot_solution

    hand = dec.get("_hand")
    game = (hand or {}).get("gametype") or dec.get("gametype")
    url, _ = _decision_target(
        dec, DEPTH_BAND_DEPTHS.get(training_scope_for_decision(dec)), lambda _: hand,
        resolver=resolve_actions_for_deviation if game == "MTTGeneral" else None,
        solution_loader=get_spot_solution,
    )
    return url


def queue_drill_url_for_decision(dec: dict, depths: list[int] | None = None) -> str | None:
    """Leaderboard preview without the queue's solver-based hand narrowing."""
    url, _ = _decision_target(dec, depths, _load_source_hand)
    return url


def _user_detail_loader(user_id: int, refresh_token: str | None):
    """Authenticated Analyze detail loader for a Telegram worker thread."""
    if api.has_scoped_transport():
        def scoped(hand_id):
            from src.training.review_hand_drill import parse_shared_hand_id
            if api.current_identity()[2] != user_id:
                raise PermissionError("Mismatched solver identity")
            if not hand_id or parse_shared_hand_id(hand_id) != hand_id:
                return None
            response = api._get_with_retry(
                f"{api.API_BASE}/v4/hand-history/hands/{hand_id}/", {}, 30)
            if response.status_code in (204, 403, 404, 500):
                return None
            return response.json()
        return scoped

    import requests
    from src.gtow.credentials import get_user_credentials
    from src.gtow.analyze_api import hand_detail

    def load(hand_id: str):
        credentials = get_user_credentials(
            user_id, fallback_refresh=refresh_token)

        def request(method, url, **kwargs):
            headers = {
                "authorization": f"Bearer {credentials.access_token}",
                "origin": "https://app.gtowizard.com",
                "content-type": "application/json",
            }
            if credentials.client_id:
                headers["gwclientid"] = credentials.client_id
            return requests.request(
                method, url, headers=headers, timeout=30, **kwargs)

        return hand_detail(hand_id, request_fn=request)
    return load


def _verified_nodes(resolved, depths, solution_loader):
    """Verify the same action line that will be embedded in the custom URL."""
    multi_depth = resolved.get("gametype") in ("MTTGeneral", "MTTMRonlyGeneral") and bool(depths)
    candidates = list(depths) if multi_depth else [resolved["depth"]]
    nodes = []
    valid_depths = []
    for candidate in candidates:
        value = float(candidate)
        solver_depth = value + 0.125 if value.is_integer() else candidate
        solution = solution_loader(
            gametype=resolved.get("gametype") or "MTTGeneral",
            depth=solver_depth,
            stacks=resolved.get("stacks") or "",
            preflop_actions=resolved.get("preflop_actions") or "",
        )
        if solution:
            nodes.append((solution, resolved["hero_pos"]))
            if multi_depth:
                valid_depths.append(int(value))
    return nodes, valid_depths if multi_depth else None


def resolve_training_node(hand: dict, decision_idx: int, trainer_url: str, resolver):
    """Resolve source actions again when the training solution differs."""
    from urllib.parse import parse_qs, urlsplit
    from src.training.trainer_url import split_trainer_url
    resolved = resolver(hand, "preflop", decision_idx)
    source_depth = float(resolved["depth"])
    children = split_trainer_url(trainer_url)
    selected = None
    for child in children:
        params = parse_qs(urlsplit(child).query)
        depths = [float(d) for d in params.get("depth_list", params.get("depth", []))[0].split(",")]
        if len(children) == 1 or any((d < 26) == (source_depth < 26) for d in depths):
            selected = params.get("gametype", [resolved.get("gametype")])[0]
            break
    if selected and selected != resolved.get("gametype"):
        return resolver({**hand, "gametype": selected}, "preflop", decision_idx)
    return resolved


def queue_drill_url_for_decisions(
    decisions: list[dict],
    depths: list[int] | None = None,
    *,
    hand_loader=None,
    resolver=None,
    solution_loader=None,
    next_actions_loader=None,
    shortcut_cache=None,
    range_batch=None,
    solver_user_id: int | None = None,
    solver_refresh_token: str | None = None,
) -> str | None:
    """Build one source-faithful URL and narrow preflop hands dynamically."""
    if not decisions:
        return None
    hand_loader = hand_loader or _load_source_hand
    if resolver is None:
        from src.gtow.action_resolver import resolve_actions_for_deviation
        resolver = resolve_actions_for_deviation
    if solution_loader is None:
        from src.gtow.api import get_spot_solution
        solution_loader = get_spot_solution

    token_bound = False
    detail_loader = None
    if api.has_scoped_transport():
        uid = api.current_identity()[2]
        if solver_user_id is not None and solver_user_id != uid:
            raise PermissionError("Mismatched solver identity")
        solver_user_id = uid
        detail_loader = _user_detail_loader(uid, None)
    elif solver_user_id is not None:
        try:
            from src.gtow.api import set_user_token
            from src.gtow.credentials import get_user_credentials
            credentials = get_user_credentials(
                solver_user_id, fallback_refresh=solver_refresh_token)
            set_user_token(
                credentials.access_token, credentials.client_id, solver_user_id)
            token_bound = True
            detail_loader = _user_detail_loader(
                solver_user_id, solver_refresh_token)
        except Exception as exc:
            log.warning("queue solver credentials unavailable: %s", exc)
            return None

    hands: dict[tuple[str, str, int], dict] = {}

    def load_hand(dec: dict) -> dict:
        key = (str(dec.get("gtow_hand_id")), str(dec.get("street")),
               int(dec.get("decision_idx") or 0))
        if key not in hands:
            hands[key] = hand_loader(dec, detail_loader=detail_loader)
        return hands[key]

    try:
        for base_decision in reversed(decisions):
            base_url, base_nodes = _decision_target(
                base_decision, depths, load_hand, resolver=resolver, solution_loader=solution_loader)
            if base_url:
                break
        else:
            return None

        # Exact targets retain only the verified source action line.
        preflop = [base_decision] if base_nodes else [
            dec for dec in decisions if dec.get("street") == "preflop"
        ]
        if not preflop:
            return base_url

        from urllib.parse import parse_qs, urlsplit
        from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups, SUPPORTED_SHORTCUTS
        from src.training.trainer_url import split_trainer_url, with_trainer_hand_groups
        params = parse_qs(urlsplit(base_url).query)
        if (params.get("fh_start_spot") == ["preflop"]
                and params.get("fh_actions", [""])[0] in SUPPORTED_SHORTCUTS):
            required = [dec.get("hero_hand") or load_hand(dec).get("hero_hand") or ""
                        for dec in preflop]
            from src.training.drill_hand_selector import required_groups

            groups = required_groups(required)
            ranges = shortcut_cache if shortcut_cache is not None else {}
            for child in split_trainer_url(base_url):
                key = solver_user_id, child
                if key not in ranges:
                    restricted = apply_shortcut_hand_groups(
                        child, solution_loader=solution_loader, next_actions_loader=next_actions_loader,
                        batch=range_batch)
                    ranges[key] = parse_qs(urlsplit(restricted).query)["fh_groups"][0].split(",")
                groups.update(ranges[key])
            return with_trainer_hand_groups(base_url, sorted(groups))

        nodes = list(base_nodes)
        required_hands = [
            base_decision.get("hero_hand")
            or load_hand(base_decision).get("hero_hand") or ""
        ] if base_nodes else []
        seen_params = set()
        for dec in ([] if base_nodes else preflop):
            hand = load_hand(dec)
            resolved = resolve_training_node(
                hand, int(dec.get("decision_idx") or 0), base_url, resolver)
            params = {
                "gametype": resolved.get("gametype") or "MTTGeneral",
                "depth": resolved["depth"],
                "stacks": resolved.get("stacks") or "",
                "preflop_actions": resolved.get("preflop_actions") or "",
            }
            key = json.dumps(params, sort_keys=True, default=str)
            if key not in seen_params:
                solution = solution_loader(**params)
                if not solution:
                    return None
                nodes.append((solution, resolved["hero_pos"]))
                seen_params.add(key)
            required_hands.append(dec.get("hero_hand") or hand.get("hero_hand") or "")

        from src.training.drill_hand_selector import select_preflop_hand_groups
        groups = select_preflop_hand_groups(nodes, required_hands=required_hands)
        return with_trainer_hand_groups(base_url, groups) if groups else None
    except RangePause:
        raise
    except Exception as exc:
        log.warning("queue dynamic hand range unavailable: %s", exc)
        return None
    finally:
        if token_bound:
            from src.gtow.api import clear_user_token
            clear_user_token()


async def _source_decisions(conn, entries):
    return [decision for _, decision in await resolve_sources(conn, entries) if decision]


async def queue_training_scope_from_sources(conn, entries: list[dict]) -> str:
    """Runtime practice scope; mixed source bands stay together as all-depth."""
    decisions = await _source_decisions(conn, entries)
    return training_scope(decisions)


def _check_leaf(decisions):
    leaves = {decision.get("spot_leaf") for decision in decisions}
    if len(leaves) > 1:
        raise QueueGranularityError(
            f"cannot build one drill from source spot_leaf values {sorted(leaves, key=str)!r}")


async def queue_drill_url_from_sources(conn, entries: list[dict],
                                       depths: list[int] | None = None,
                                       *, solver_user_id: int | None = None,
                                       solver_refresh_token: str | None = None) -> str | None:
    """Use the newest source decision that can produce a faithful URL.

    ``source_hands`` is persisted chronologically.  New evidence should own
    the representative depth and bet sizes; older hands are fallback only
    when the latest source cannot be reconstructed exactly.
    """
    decisions = await _source_decisions(conn, entries)
    return await scoped_drill_url(decisions, depths, solver_user_id, solver_refresh_token)


async def scoped_drill_url(decisions, depths, solver_user_id=None, solver_refresh_token=None,
                           *, shortcut_cache=None):
    _check_leaf(decisions)
    if decisions:
        declared_scope = scope_for_depths(depths)
        if declared_scope not in {None, "all"}:
            source_scopes = {training_scope_for_decision(decision) for decision in decisions}
            if source_scopes != {declared_scope}:
                raise QueueGranularityError(
                    f"{declared_scope} drill has source scopes "
                    f"{sorted(str(scope) for scope in source_scopes)!r}")
        if depths is None and len({training_scope_for_decision(decision) for decision in decisions}) > 1:
            raise QueueGranularityError(
                "multi-source drill must declare an explicit all-depth or stack-band scope")
    # Source loading plus solver queries are blocking.  One worker call also
    # lets Telegram bind its per-user credentials inside the same thread.
    return await api.provider_call(
        queue_drill_url_for_decisions, decisions, depths, shortcut_cache=shortcut_cache,
        solver_user_id=solver_user_id,
        solver_refresh_token=solver_refresh_token)


async def queue_drill_urls_from_sources(conn, entries: list[dict],
                                        depths: list[int] | None = None,
                                        *, solver_user_id: int | None = None,
                                        solver_refresh_token: str | None = None) -> list[str]:
    """Resolve runtime child drills without changing the parent queue identity."""
    from src.training.trainer_url import MTT_DEPTHS, split_trainer_url
    decisions = await _source_decisions(conn, entries)
    _check_leaf(decisions)
    if not decisions:
        return []
    selected = list(depths or MTT_DEPTHS)
    preflop = all(dec.get("street") == "preflop" for dec in decisions)
    groups = ([g for g in ([d for d in selected if d <= 25],
                           [d for d in selected if d > 25]) if g]
              if preflop else [None])
    def build():
        urls = []
        for group in groups:
            def loader(dec, **kwargs):
                hand = _load_source_hand(dec, **kwargs)
                if group and dec.get("street") == "preflop" and decision_requires_exact_scope(dec):
                    hand = {**hand, "effective_bb": group[len(group) // 2]}
                return hand
            url = queue_drill_url_for_decisions(
                decisions, group, hand_loader=loader,
                solver_user_id=solver_user_id,
                solver_refresh_token=solver_refresh_token)
            if not url:
                raise QueueGranularityError(
                    f"Cannot build a faithful drill for depths {group}")
            urls.extend(split_trainer_url(url))
        return list(dict.fromkeys(urls))
    return await api.provider_call(build)
