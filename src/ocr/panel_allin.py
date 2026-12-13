"""Attribute Natural8 All-In stickers before assigning betting positions."""

import cv2
import numpy as np


def hero_ratio(hsv: np.ndarray) -> float:
    yellow = cv2.inRange(hsv, (15, 80, 150), (45, 255, 255))
    return cv2.countNonZero(yellow) / yellow.size


def _sticker_color_ratios(strip: np.ndarray) -> tuple[float, float]:
    if not strip.size:
        return 0.0, 0.0
    hsv = cv2.cvtColor(strip, cv2.COLOR_BGR2HSV)
    white = cv2.inRange(hsv, (0, 0, 170), (180, 55, 255))
    return hero_ratio(hsv), cv2.countNonZero(white) / white.size


def _infer_allin_badge_owner(entry: dict, column_region: np.ndarray | None) -> str | None:
    """Trust the color just above the red badge, falling back to its own row."""
    bbox = entry.get("_bbox")
    if not bbox or column_region is None or not column_region.size:
        return None

    ch, cw = column_region.shape[:2]
    x_min, y_min, x_max, y_max = (int(round(v)) for v in bbox)
    x_min = max(0, min(x_min, cw - 1))
    x_max = max(x_min + 1, min(x_max, cw))

    above = column_region[max(0, y_min - 22):max(0, y_min - 4), x_min:x_max]
    yellow, white = _sticker_color_ratios(above)
    if max(yellow, white) < 0.30:
        bottom = max(0, min(y_max, ch))
        row = column_region[max(0, y_min):bottom, x_min:x_max]
        yellow, white = _sticker_color_ratios(row)
    if max(yellow, white) < max(0.55, 2 * min(yellow, white)):
        return None
    return "hero" if yellow > white else "opponent"


def _collapse_preflop_raise_jam(entries: list[dict]) -> list[dict]:
    """Preflop only, a bare overlay always belongs to the prior sized wager (H2878)."""
    out: list[dict] = []
    for e in entries:
        if out:
            prev = out[-1]
            is_overlay = (
                (e.get("action") or "").lower() in ("all-in", "allin", "all in")
                and not e.get("player_name")
                and not e.get("position")
                and e.get("size") is None
            )
            prev_aggro_with_size = (
                (prev.get("action") or "").lower() in ("bet", "raise", "all-in")
                and prev.get("size") is not None
            )
            if is_overlay and prev_aggro_with_size:
                if (prev.get("action") or "").lower() in ("bet", "raise"):
                    prev["action"] = "All-In"
                continue
        out.append(e)
    return out



def _collapse_dup_allin_badge(entries: list[dict]) -> list[dict]:
    """Promote a same-side bet or raise to a jam. A short call stays a call (H3462)."""
    cleaned: list[dict] = []
    for e in entries:
        if cleaned:
            prev = cleaned[-1]
            same_side = e.get("type") and e.get("type") == prev.get("type")
            is_dup_allin = (
                (e.get("action") or "") == "All-In"
                and e.get("size") is None
                and not e.get("player_name")
                and (prev.get("action") or "").lower()
                in ("bet", "raise", "all-in", "call")
            )
            if same_side and is_dup_allin:
                if (prev.get("action") or "").lower() in ("bet", "raise"):
                    prev["action"] = "All-In"
                continue
        cleaned.append(e)
    return cleaned



def _resolve_allin_attribution(
    entries: list[dict], column_region: np.ndarray | None = None
) -> list[dict]:
    """Postflop only. A sized back-jam after a raise is a new action (H3442)."""
    collapsed: list[dict] = []
    for e in entries:
        is_nameless_positionless_allin = (
            (e.get("action") or "") == "All-In"
            and not e.get("player_name")
            and not e.get("position")
        )
        if is_nameless_positionless_allin and collapsed:
            prev = collapsed[-1]
            prev_act = (prev.get("action") or "").lower()
            is_sticker_only = e.get("size") is None
            is_duplicate_allin_badge = prev_act in ("bet", "all-in")
            if (
                (is_sticker_only or is_duplicate_allin_badge)
                and prev_act in ("bet", "raise", "all-in")
                and prev.get("size")
            ):
                owner = _infer_allin_badge_owner(e, column_region)
                prev_type = prev.get("type")
                if owner and prev_type and owner != prev_type:
                    e["type"] = owner
                    collapsed.append(e)
                    continue
                prev["action"] = "All-In"
                continue
        collapsed.append(e)
    entries = collapsed

    cleaned: list[dict] = []
    seen_sized_allin = False
    for e in entries:
        act = (e.get("action") or "").lower()
        prev_act = (cleaned[-1].get("action") or "").lower() if cleaned else ""
        is_trailing_call_allin_badge = (
            act == "all-in"
            and e.get("size") is not None
            and seen_sized_allin
            and prev_act == "call"
            and not (e.get("player_name") or "").strip()
            and not (e.get("position") or "")
        )
        if is_trailing_call_allin_badge:
            continue
        cleaned.append(e)
        if act == "all-in" and e.get("size") is not None:
            seen_sized_allin = True
    entries = cleaned

    # A showdown can produce several stickers for one responder (H2881).
    for index in reversed(range(len(entries))):
        shove = entries[index]
        if (shove.get("action") or "").lower() == "all-in" and shove.get("size"):
            break
    else:
        return entries
    post = entries[index + 1:]
    if not post:
        return entries

    responder = "opponent" if shove.get("type") == "hero" else "hero"
    matched = [row for row in post
               if (row.get("action") or "").lower() in ("call", "raise", "bet", "all-in")]
    folded = not matched and any((row.get("action") or "").lower() == "fold" for row in post)
    amount = next((row["size"] for row in matched if row.get("size") is not None), shove["size"])
    position = None
    if responder == "opponent":
        position = next((row["position"] for row in post
                         if row.get("position") and row["position"] != shove.get("position")), None)
    return entries[:index + 1] + [{
        "type": responder,
        "position": position,
        "action": "Fold" if folded else "Call",
        "size": None if folded else amount,
    }]


def resolve_badges(entries: list[dict], is_preflop: bool, column_region: np.ndarray) -> list[dict]:
    if is_preflop:
        entries = _collapse_preflop_raise_jam(entries)
    entries = _collapse_dup_allin_badge(entries)

    # A yellow sticker below hero's jam is the opponent's response (H2842).
    hero_allin_idx = None
    for i, entry in enumerate(entries):
        action = entry.get("action") or ""
        if entry.get("type") == "hero" and action == "All-In":
            hero_allin_idx = i
            continue
        if hero_allin_idx is not None and entry.get("type") == "hero":
            entry["type"] = "opponent"

    if hero_allin_idx is not None and entries[hero_allin_idx].get("size") is None:
        last_villain_to = 0.0
        for prev in entries[:hero_allin_idx]:
            if prev.get("type") == "opponent":
                act = (prev.get("action") or "").lower()
                if act in ("raise", "bet", "all-in"):
                    last_villain_to = prev.get("size") or last_villain_to
        next_call_size = 0.0
        if hero_allin_idx + 1 < len(entries):
            nxt = entries[hero_allin_idx + 1]
            if (nxt.get("type") == "opponent"
                    and (nxt.get("action") or "").lower() == "call"):
                next_call_size = nxt.get("size") or 0.0
        inferred = last_villain_to + next_call_size
        if next_call_size > 0 and inferred > 0:
            entries[hero_allin_idx]["size"] = inferred

    # A preflop jam can have many responders, each with their own seat.
    if is_preflop:
        return entries
    return _resolve_allin_attribution(entries, column_region)
