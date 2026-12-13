"""Compact, shared names for practice-queue spots and GTOW Drills."""
from __future__ import annotations

import re
from typing import Mapping
from urllib.parse import parse_qs, urlsplit

from src.ledger.action_bias import BIAS_LABELS


_STREET_ZH = {"flop": "翻牌", "turn": "轉牌", "river": "河牌"}
_FACING = {
    "first_to_act": "首動",
    "vs_check": "vs X",
    "vs_bet": "vs Bet",
    "vs_raise": "vs XR",
}

_STACK_SUFFIX = {
    "short": " (≤25bb)",
    "medium": " (30~50bb)",
    "large": " (≥60bb)",
}


def _depth_band_from_url(url: str) -> tuple[bool, str | None]:
    """Return whether the URL declares a depth scope and its stack band.

    ``None`` with ``recognized=True`` means the standard all-depth MTT drill,
    which intentionally carries no suffix.
    """
    if not url:
        return False, None
    query = parse_qs(urlsplit(url).query)
    raw = (query.get("depth_list") or query.get("depth") or [""])[0]
    try:
        depths = tuple(int(float(value)) for value in raw.split(",") if value)
    except (TypeError, ValueError):
        return False, None
    if not depths:
        return False, None

    from src.training.trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS

    if depths == tuple(MTT_DEPTHS):
        return True, None
    for band in ("short", "medium", "large"):
        if depths == tuple(DEPTH_BAND_DEPTHS[band]):
            return True, band

    # Exact custom spots use one solver depth rather than a band list.
    if len(depths) == 1:
        depth = depths[0]
        return True, "short" if depth <= 25 else ("medium" if depth <= 50 else "large")
    return False, None


def drill_depth_scope(row: Mapping) -> str:
    """Stable queue identity for a Drill's training depth scope."""
    recognized, band = _depth_band_from_url(str(row.get("drill_url") or ""))
    if not recognized:
        band = str(row.get("depth_scope") or row.get("eff_stack") or "")
    return band if band in _STACK_SUFFIX else "all"


def drill_stack_suffix(row: Mapping) -> str:
    """Short display suffix for a restricted Drill; all-depth stays blank."""
    return _STACK_SUFFIX.get(drill_depth_scope(row), "")


def _postflop_name(row: Mapping, leaf: str, category: str) -> str | None:
    parts = leaf.split(":")
    if len(parts) < 5:
        return None
    street = category if category in _STREET_ZH else parts[0]
    if street not in _STREET_ZH:
        return None
    pot = parts[1]
    positions = parts[2]
    hero_leaf = positions.split("v", 1)[0] if "v" in positions else positions
    hero = str(row.get("hero_cat") or hero_leaf or "").strip()
    rel = str(row.get("ip_oop") or parts[3] or "").strip()
    facing = _FACING.get(parts[-1], parts[-1])
    actor = " ".join(part for part in (hero, rel) if part and part != "?")
    name = f"{pot}｜{actor}｜{_STREET_ZH[street]} {facing}"

    match = re.search(r":\[([^\]]*)\]:", leaf)
    if match:
        seqs = match.group(1).split("|", 1)
        prior = []
        if seqs and seqs[0] not in {"", "-", "None", "null"}:
            prior.append(f"翻牌 {seqs[0]}")
        if (street == "river" and len(seqs) > 1
                and seqs[1] not in {"", "-", "None", "null"}):
            prior.append(f"轉牌 {seqs[1]}")
        if prior:
            name += "｜" + "／".join(prior)
    return name


def _preflop_parts(row: Mapping, leaf: str, marker: str) -> tuple[str, str, str]:
    token = f"_{marker}"
    if token not in leaf:
        return "", "", ""
    hero_leaf, suffix = leaf.split(token, 1)
    tail = [part for part in suffix.strip("_").split("_") if part]
    rel_leaf = tail.pop() if tail and tail[-1] in {"IP", "OOP"} else ""
    villain_leaf = tail[0].removeprefix("v") if tail else ""
    hero = str(row.get("hero_cat") or row.get("hero_pos") or hero_leaf or "")
    villain = str(row.get("villain_cat") or villain_leaf or "")
    rel = str(row.get("ip_oop") or rel_leaf or "")
    return hero, villain, rel


def _preflop_name(row: Mapping, leaf: str, category: str) -> str | None:
    if category == "RFI" or leaf.endswith("_RFI"):
        hero = str(row.get("hero_pos") or leaf.removesuffix("_RFI") or "")
        return f"{hero} RFI" if hero else None

    specs = {
        "vsOpen": ("vsOpen", "Open", False),
        "vsRaiseCall": ("vsRaiseCall", "Open+Call", False),
        "vsSqueeze": ("vsSqueeze", "Squeeze", False),
        "vs3bet": ("vs3bet", "3bet", False),
        "vsCold3bet": ("vsCold3bet", "3bet", True),
        "vs4bet": ("vs4bet", "4bet", False),
        "vsCold4bet": ("vsCold4bet", "4bet", True),
    }
    spec = specs.get(category)
    if not spec:
        return None
    marker, action, cold = spec
    hero, villain, rel = _preflop_parts(row, leaf, marker)
    flat = False
    if category == "vsSqueeze" and "flat_vsSqueeze" in leaf:
        m = re.match(r"([^_]+)flat_vsSqueeze(?:_v([^_]+))?(?:_([^_]+))?", leaf)
        if m:
            hero = str(row.get("hero_cat") or row.get("hero_pos") or m.group(1) or "")
            villain = str(row.get("villain_cat") or m.group(2) or "")
            rel = str(row.get("ip_oop") or m.group(3) or "")
        else:
            hero, villain, rel = _preflop_parts(row, leaf, "flat_vsSqueeze")
        flat = True
    actor = " ".join(part for part in (hero, rel) if part and part != "?")
    target = " ".join(part for part in (villain, action) if part)
    if flat:
        return f"{actor} flat vs {target}" if actor and target else None
    if cold:
        return f"{actor}｜Cold vs {target}" if actor and target else None
    return f"{actor} vs {target}" if actor and target else None


def compact_spot_name(row: Mapping) -> str:
    """Return one terse spot name shared by queue, detail, and GTOW Drill."""
    leaf = str(row.get("spot_leaf") or "").strip()
    category = str(row.get("spot_category") or row.get("street") or "").strip()
    name = (_postflop_name(row, leaf, category)
            if category in _STREET_ZH or leaf.split(":", 1)[0] in _STREET_ZH
            else _preflop_name(row, leaf, category))
    if not name:
        legacy = str(row.get("label") or leaf or "?").strip()
        name = legacy.split("｜", 1)[0].strip() or "?"
    suffix = drill_stack_suffix(row)
    return name if not suffix or name.endswith(suffix) else name + suffix


def telegram_bias_summary(row: Mapping) -> str:
    """Bias is Telegram coaching context, never part of the Drill name."""
    direction = row.get("bias_direction")
    label = BIAS_LABELS.get(direction)
    if not label:
        return ""
    n = int(row.get("bias_n") or 0)
    ev = float(row.get("bias_ev_loss_bb") or 0.0)
    if n and ev:
        return f"明顯傾向：{label}（{n} 手，共損失 {ev:.2f}bb）"
    return f"明顯傾向：{label}"


CAT_ZH = {
    "RFI": "開池", "vsOpen": "面對開池", "vsRaiseCall": "面對開池+跟注",
    "vsSqueeze": "被擠壓", "vs3bet": "被 3bet", "vsCold3bet": "冷面對 3bet",
    "vs4bet": "被 4bet", "vsCold4bet": "冷面對 4bet",
    **_STREET_ZH,
}
FACING_ZH = {"first_to_act": "首動", "vs_bet": "面對下注", "vs_check": "面對過牌",
             "vs_raise": "面對加注"}

_ACTION_ZH = {"x": "過牌", "b": "下注", "c": "跟注", "r": "加注", "f": "棄牌"}


def _actions_zh(raw: str) -> str:
    actions = []
    for token in str(raw or "").split("-"):
        key = token.strip().lower()[:1]
        actions.append(_ACTION_ZH.get(key, token))
    return "→".join(action for action in actions if action)


def action_line_zh(row: dict) -> str:
    """Translate one exact taxonomy leaf into a table-readable action line."""
    leaf = str(row.get("representative_leaf") or row.get("spot_leaf") or "")
    cat = str(row.get("spot_category") or "")
    if cat not in _STREET_ZH:
        hero = row.get("hero_pos") or row.get("hero_cat") or "Hero"
        villain = row.get("villain_cat")
        rel = row.get("ip_oop")
        where = f"（{rel}）" if rel else ""
        target = f"{villain} " if villain else ""
        wording = {
            "RFI": "率先開池",
            "vsOpen": f"面對 {target}開池",
            "vsRaiseCall": f"面對 {target}開池及一人跟注",
            "vsSqueeze": f"面對 {target}squeeze",
            "vs3bet": f"面對 {target}3bet",
            "vsCold3bet": f"cold call 前面對 {target}3bet",
            "vs4bet": f"面對 {target}4bet",
            "vsCold4bet": f"cold call 前面對 {target}4bet",
        }.get(cat, CAT_ZH.get(cat, cat or "這個情境"))
        return f"Hero {hero}{where}，{wording}"

    parts = leaf.split(":")
    pot = parts[1] if len(parts) > 1 else "?"
    matchup = parts[2] if len(parts) > 2 else ""
    leaf_hero, _, leaf_villain = matchup.partition("v")
    hero = row.get("hero_pos") or row.get("hero_cat") or leaf_hero or "Hero"
    villain = row.get("villain_cat") or leaf_villain
    rel = row.get("ip_oop") or (parts[3] if len(parts) > 3 else "")
    chunks = [f"{pot}｜Hero {hero}" + (f" 對 {villain}" if villain else "")
              + (f"，{rel}" if rel else "")]
    match = re.search(r":\[([^\]]*)\]:", leaf)
    if match:
        histories = match.group(1).split("|")
        if histories and histories[0] not in {"", "-", "None", "null"}:
            chunks.append(f"翻牌 {_actions_zh(histories[0])}")
        if cat == "river" and len(histories) > 1 and histories[1] not in {
                "", "-", "None", "null"}:
            chunks.append(f"轉牌 {_actions_zh(histories[1])}")
    facing = parts[-1] if parts else ""
    node = {
        "first_to_act": f"{CAT_ZH[cat]}輪到 Hero 先行動",
        "vs_bet": f"{CAT_ZH[cat]} Hero 面對下注",
        "vs_check": f"{CAT_ZH[cat]}對手過牌到 Hero",
        "vs_raise": f"{CAT_ZH[cat]} Hero 面對加注",
    }.get(facing, f"{CAT_ZH[cat]} {FACING_ZH.get(facing, facing)}")
    chunks.append(node)
    return "；".join(chunks)


# ── human-readable spot description (pure) ─────────────────────────────────
def spot_desc_zh(row: dict) -> str:
    """Describe a leaderboard family or a single action line."""
    cat = row.get("spot_category")
    if cat in _STREET_ZH:
        return action_line_zh(row)

    parent = row.get("diagnosis_level") == "parent"
    key = row.get("diagnosis_key" if parent else "spot_leaf") or ""
    hero_cat = row.get("hero_cat")
    hero = row.get("hero_pos") or hero_cat
    villain = row.get("villain_cat")
    rel = row.get("ip_oop")
    if parent:
        hero = f"Hero {hero or '?'}"
        villain = villain or "?"
    if cat == "RFI":
        return f"{hero} 開池"
    if cat == "vsOpen":
        return f"{hero} 面對 {villain} 開池"
    if cat in ("vs3bet", "vsCold3bet", "vs4bet", "vsCold4bet", "vsSqueeze"):
        flat = cat == "vsSqueeze" and "flat_vsSqueeze" in key
        if parent:
            matchup = f"{hero} flat 後對 {villain} squeeze" if flat else f"{hero} 對 {villain}"
            if rel:
                matchup += f"、處於 {rel}"
            return matchup if flat else f"{matchup}，{CAT_ZH[cat]}"
        label = "flat 後面對 squeeze" if flat else CAT_ZH[cat]
        return f"{hero_cat} {label}（對手 {villain}，你 {rel or '?'}）"
    if parent:
        return action_line_zh(row)
    return f"{hero_cat} {CAT_ZH.get(cat, cat)}（對手 {villain}）"
