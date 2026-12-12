"""Action-line spot leaderboard: rank decision spots by avg EV loss (n>=min_n),
each with a precise GTOW Trainer drill link + sample hands. Pure query layer.

CLI: python scripts/spot_leaderboard.py [--min-n 50] [--top 5]
Emits data/scorecards/spot_leaderboard.md and prints it.
"""
from __future__ import annotations

import asyncio
import json
from datetime import datetime, timedelta, timezone
from urllib.parse import quote
from zoneinfo import ZoneInfo

from src.training.trainer_url import (MTT_DEPTHS, DEPTH_BAND_DEPTHS,
                              drill_url_for_spot)
from src.ledger.action_bias import LOSSY_MIN_BB, dominant_action_bias

TPE = ZoneInfo("Asia/Taipei")


def analyze_table_url(day_start_taipei: str, day_end_taipei: str) -> str:
    """GTOW Analyze table filtered to a Taipei day range (fallback review link)."""
    start = datetime.fromisoformat(day_start_taipei).replace(tzinfo=TPE)
    end = datetime.fromisoformat(day_end_taipei).replace(tzinfo=TPE) + timedelta(days=1)
    fmt = lambda d: d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    filters = json.dumps({"played_at__range": [fmt(start), fmt(end)]})
    return (f"https://app.gtowizard.com/analyze/v4/hands/table"
            f"?filters={quote(filters)}&preselectGamemode=TOURNAMENT")


BAND_ZH = {"short": "短籌(≤20)", "medium": "中籌(20-50)", "large": "深籌(>50)"}
MIN_TRAINING_CONFIDENCE = 0.8
FAMILY_PRIOR_N = 100

def _source(source: str) -> str:
    if source not in {"online", "live"}:
        raise ValueError(f"unsupported ledger source: {source}")
    return source


def eligible(source='online') -> str:
    """Only decisions backed by hands from the same source qualify for practice."""
    source = _source(source)
    return f"""NOT excluded AND NOT discarded AND source='{source}' AND strategy_context='chipev'
        AND confidence >= {MIN_TRAINING_CONFIDENCE}
        AND gtow_hand_id IN (SELECT gtow_hand_id FROM ledger_hands WHERE source='{source}')"""


def leader_sql(since=None, source="online") -> str:
    win = " AND played_at >= $3" if since else ""
    # n_clean/avg_ev_clean re-aggregate WITHOUT the off-tree-approximated rows
    # (sizing_snap / depth_snap_gap) — the honesty layer's soft flags get a
    # consumer: a spot whose avg moves a lot without them is `fragile`
    # (§5.2 敏感度旗標), i.e. its magnitude leans on approximation error.
    return f"""
SELECT spot_leaf, spot_category,
       count(*) n, sum(ev_loss_bb) total_ev, avg(ev_loss_bb) avg_ev,
       count(*) FILTER (WHERE NOT (approx_flags ?| array['sizing_snap','missing_solver_depth','analyzer_approximation'])) n_clean,
       avg(ev_loss_bb) FILTER (WHERE NOT (approx_flags ?| array['sizing_snap','missing_solver_depth','analyzer_approximation'])) avg_ev_clean,
       mode() WITHIN GROUP (ORDER BY hero_cat)   hero_cat,
       mode() WITHIN GROUP (ORDER BY villain_cat) villain_cat,
       mode() WITHIN GROUP (ORDER BY ip_oop)     ip_oop,
       mode() WITHIN GROUP (ORDER BY position)   hero_pos,
       mode() WITHIN GROUP (ORDER BY depth_band) depth_band,
       mode() WITHIN GROUP (ORDER BY street)     street
FROM ledger_decisions
WHERE {eligible(source)} AND spot_leaf IS NOT NULL{win}
GROUP BY spot_leaf, spot_category
HAVING count(*) >= $1
ORDER BY avg(ev_loss_bb) DESC
LIMIT $2
"""


async def grouped_evidence(conn, sql, keys, since):
    groups = {key: [] for key in keys if key}
    if groups:
        for row in await conn.fetch(sql, list(groups), *([since] if since else [])):
            item = dict(row)
            groups[item.pop("evidence_key")].append(item)
    return groups


def sample_sql(since=None, source="online") -> str:
    source = _source(source)
    win = " AND d.played_at >= $2" if since else ""
    return f"""
SELECT keys.evidence_key, sample.*
FROM unnest($1::text[]) AS keys(evidence_key)
CROSS JOIN LATERAL (
  SELECT d.id, d.gtow_hand_id, d.street, d.decision_idx, d.spot_category,
         d.spot_leaf, d.hero_cat, d.villain_cat, d.ip_oop, d.position,
         d.pot_type, d.eff_stack, d.ev_loss_bb, d.correctness, d.gametype,
         d.played_depth_bb, d.solver_depth_bb,
         h.played_at, h.hero_hand, h.position hand_position, h.boards,
         h.total_ev_loss_bb, h.source hand_source, h.raw_path, h.parsed_json, h.preflop_depth_bb
  FROM ledger_decisions d JOIN ledger_hands h USING (gtow_hand_id)
  WHERE d.spot_leaf=keys.evidence_key AND d.ev_loss_bb > 0 AND NOT d.excluded AND NOT d.discarded
    AND d.source='{source}' AND h.source='{source}' AND d.strategy_context='chipev'
    AND d.confidence >= {MIN_TRAINING_CONFIDENCE}{win}
  ORDER BY d.ev_loss_bb DESC, d.id LIMIT 2
) sample
ORDER BY keys.evidence_key, sample.ev_loss_bb DESC, sample.id
"""


def band_sql(since=None, source="online", *, family=False) -> str:
    column = "spot_parent" if family else "spot_leaf"
    win = " AND played_at >= $2" if since else ""
    return f"""
SELECT {column} evidence_key, eff_stack, count(*) n, avg(ev_loss_bb) avg_ev
FROM ledger_decisions
WHERE {column}=ANY($1::text[]) AND eff_stack IS NOT NULL AND {eligible(source)}{win}
GROUP BY {column}, eff_stack
"""


def family_sql(since=None, source="online") -> str:
    """Stable parent-family diagnosis with one exact representative leaf.

    Parent aggregation recovers repeated skill errors split across exact action
    lines.  The representative is the member leaf with the greatest total EV
    loss, so the family diagnosis remains anchored to a concrete example/drill.
    """
    win = " AND played_at >= $2" if since else ""
    return f"""
WITH base AS (
  SELECT * FROM ledger_decisions
  WHERE {eligible(source)} AND spot_parent IS NOT NULL AND spot_leaf IS NOT NULL{win}
), parent_stats AS (
  SELECT spot_parent diagnosis_key, spot_category,
         count(*) n, sum(ev_loss_bb) total_ev, avg(ev_loss_bb) avg_ev,
         count(*) FILTER (WHERE NOT (approx_flags ? 'analyzer_approximation')) n_clean,
         avg(ev_loss_bb) FILTER (WHERE NOT (approx_flags ? 'analyzer_approximation')) avg_ev_clean
  FROM base GROUP BY spot_parent, spot_category
  HAVING count(*) >= $1 AND sum(ev_loss_bb) > 0
), leaf_stats AS (
  SELECT spot_parent, spot_leaf representative_leaf, sum(ev_loss_bb) leaf_total_ev,
         count(*) leaf_n,
         mode() WITHIN GROUP (ORDER BY hero_cat) hero_cat,
         mode() WITHIN GROUP (ORDER BY villain_cat) villain_cat,
         mode() WITHIN GROUP (ORDER BY ip_oop) ip_oop,
         mode() WITHIN GROUP (ORDER BY position) hero_pos,
         mode() WITHIN GROUP (ORDER BY depth_band) depth_band,
         mode() WITHIN GROUP (ORDER BY street) street,
         row_number() OVER (PARTITION BY spot_parent
                            ORDER BY sum(ev_loss_bb) DESC, count(*) DESC, spot_leaf) rn
  FROM base GROUP BY spot_parent, spot_leaf
)
SELECT p.*, l.representative_leaf, l.leaf_total_ev, l.leaf_n,
       l.hero_cat, l.villain_cat, l.ip_oop, l.hero_pos, l.depth_band, l.street
FROM parent_stats p JOIN leaf_stats l ON l.spot_parent=p.diagnosis_key AND l.rn=1
"""


def global_avg_sql(since=None, source="online") -> str:
    win = " AND played_at >= $1" if since else ""
    return f"""SELECT avg(ev_loss_bb) FROM ledger_decisions
WHERE spot_parent IS NOT NULL AND {eligible(source)}{win}"""


def action_bias_sql(since=None, source="online", *, family=False) -> str:
    column = "spot_parent" if family else "spot_leaf"
    win = " AND played_at >= $2" if since else ""
    return f"""SELECT {column} evidence_key, taken_code, best_code, ev_loss_bb
FROM ledger_decisions
WHERE {column}=ANY($1::text[]) AND {eligible(source)} AND ev_loss_bb >= {LOSSY_MIN_BB}{win}
ORDER BY ev_loss_bb DESC"""


def rank_hierarchical_rows(rows, global_avg: float, prior_n: int = FAMILY_PRIOR_N):
    """Empirical-Bayes partial pooling toward the honest global EV-loss mean."""
    ranked = []
    for raw in rows:
        r = dict(raw)
        n, total = int(r.get("n") or 0), float(r.get("total_ev") or 0)
        r["shrunk_avg_ev"] = ((total + prior_n * float(global_avg or 0)) /
                              (n + prior_n))
        ranked.append(r)
    return sorted(ranked, key=lambda r: (-r["shrunk_avg_ev"], -float(r.get("total_ev") or 0),
                                         str(r.get("diagnosis_key") or "")))


def choose_depths(bands) -> tuple[str | None, list[int]]:
    """Default = all MTT depths. Restrict to one stack band ONLY when that band
    (n>=25) has avg EV loss >= 1.5x the next-highest band (n>=25) — i.e. the
    leak clearly concentrates in one stack depth."""
    sig = sorted([b for b in bands if b["n"] >= 25 and b["eff_stack"] in DEPTH_BAND_DEPTHS],
                 key=lambda b: -b["avg_ev"])
    if len(sig) >= 2 and sig[0]["avg_ev"] >= 1.5 * max(sig[1]["avg_ev"], 1e-9):
        return sig[0]["eff_stack"], DEPTH_BAND_DEPTHS[sig[0]["eff_stack"]]
    return None, list(MTT_DEPTHS)


def _drill_url(r, depths) -> str | None:
    if "flat_vsSqueeze" in str(r.get("spot_leaf") or ""):
        return None
    parts = r["spot_leaf"].split(":")
    return drill_url_for_spot(
        r["spot_category"], hero_pos=r.get("hero_pos"), hero_cat=r.get("hero_cat"),
        villain_cat=r.get("villain_cat"), ip_oop=r.get("ip_oop"),
        pot_type=parts[1] if len(parts) > 1 else None, depths=depths)


def drill_url_for_item(row: dict, depths: list[int], samples,
                       exact_builder=None) -> str | None:
    """Build the safest available Trainer link for one ranked item.

    Preflop families use the verified multi-depth shortcuts.  Postflop has no
    faithful shortcut, so use the highest-loss source hand from the exact
    representative action line to build a GTOW Custom Trainer URL.  Failure is
    still honest ``None``; never substitute a nearby but different spot.
    """
    url = _drill_url(row, depths)
    if url or not samples:
        return url
    if exact_builder is None:
        from src.training.queue_solver import queue_drill_url_for_decision
        exact_builder = queue_drill_url_for_decision
    try:
        return exact_builder(dict(samples[0]))
    except Exception:
        return None


def drill_urls_for_item(row: dict, depths: list[int], samples,
                        exact_builder=None) -> list[str]:
    """Keep each solution segment of one prescription visible."""
    from src.training.trainer_url import drill_urls_for_spot
    if "flat_vsSqueeze" not in str(row.get("spot_leaf") or ""):
        parts = row["spot_leaf"].split(":")
        urls = drill_urls_for_spot(
            row["spot_category"], hero_pos=row.get("hero_pos"),
            hero_cat=row.get("hero_cat"), villain_cat=row.get("villain_cat"),
            ip_oop=row.get("ip_oop"),
            pot_type=parts[1] if len(parts) > 1 else None, depths=depths)
        if urls:
            return urls
    url = drill_url_for_item(row, depths, samples, exact_builder=exact_builder)
    return [url] if url else []


def is_fragile(row: dict, rel_threshold: float = 0.30, min_clean_n: int = 10) -> bool:
    """§5.2 sensitivity flag: the spot's avg EV loss moves >30% once the
    off-tree-approximated samples (sizing_snap/depth_snap_gap) are removed —
    its magnitude leans on approximation error; read it conservatively."""
    n_clean = row.get("n_clean") or 0
    avg_clean, avg_all = row.get("avg_ev_clean"), row.get("avg_ev")
    if n_clean < min_clean_n or avg_clean is None or not avg_all or avg_all <= 1e-9:
        return False
    return abs(float(avg_clean) - float(avg_all)) / float(avg_all) > rel_threshold


async def enrich_drill_ranges(items: list[dict], *, conn=None,
                              solution_loader=None, next_actions_loader=None,
                              exact_loader=None) -> list[dict]:
    """Provider boundary: every emitted preflop prescription has a grounded range."""
    import logging
    from urllib.parse import parse_qs, urlsplit
    from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups, SUPPORTED_SHORTCUTS
    if solution_loader is None:
        from src.gtow.api import get_spot_solution
        solution_loader = get_spot_solution
    if next_actions_loader is None:
        from src.gtow.api import get_next_actions
        next_actions_loader = get_next_actions
    for item in items:
        row = item["row"]
        category = row.get("spot_category") or row.get("street")
        if category in {"flop", "turn", "river"}:
            continue
        urls = item.get("urls") or ([item["url"]] if item.get("url") else [])
        samples = [dict(sample) for sample in item.get("samples", [])]
        try:
            shortcut = bool(urls) and all(
                parse_qs(urlsplit(url).query).get("fh_start_spot") == ["preflop"]
                and set(parse_qs(urlsplit(url).query).get("fh_actions", [""])[0].split(",")) <= SUPPORTED_SHORTCUTS
                for url in urls)
            if shortcut:
                required = [sample.get("hero_hand") for sample in samples if sample.get("hero_hand")]
                enriched = []
                for url in urls:
                    enriched.append(await asyncio.to_thread(
                        apply_shortcut_hand_groups, url,
                        solution_loader=solution_loader,
                        next_actions_loader=next_actions_loader,
                        required_hands=required))
            else:
                if exact_loader is None:
                    from src.training.queue_solver import queue_drill_urls_from_sources
                    loader = queue_drill_urls_from_sources
                else:
                    loader = exact_loader
                entries = [{"hand_id": sample["gtow_hand_id"],
                            "street": sample["street"],
                            "decision_idx": sample.get("decision_idx"),
                            "ev_loss_bb": sample.get("ev_loss_bb")}
                           for sample in samples]
                if not entries:
                    raise ValueError("No source decisions for exact preflop range")
                enriched = await loader(conn, entries, item.get("training_depths"))
                if not enriched:
                    raise ValueError("Exact preflop range unavailable")
            item["urls"] = enriched
            item["url"] = enriched[0] if len(enriched) == 1 else None
            item.pop("drill_error", None)
        except Exception as exc:
            logging.getLogger(__name__).warning("Leaderboard drill range unavailable: %s", exc)
            item["urls"], item["url"] = [], None
            item["drill_error"] = "無法取得完整翻前訓練範圍，請從 Analyze 樣本複習。"
    return items


async def leaderboard(conn, min_n=50, top=5, since=None, source="online", *,
                      solution_loader=None, next_actions_loader=None, exact_loader=None):
    """since=None → all-history (CLI/preview); a datetime restricts every
    aggregate (ranking, bands, samples) to that window."""
    extra = [since] if since else []
    rows = await conn.fetch(leader_sql(since, source), min_n, top, *extra)
    items = await _evidence_items(conn, [dict(r) for r in rows], since, source)
    return await enrich_drill_ranges(
        items, conn=conn, solution_loader=solution_loader,
        next_actions_loader=next_actions_loader, exact_loader=exact_loader)


async def hierarchical_leaderboard(conn, min_n=25, top=5, since=None,
                                   source="online", prior_n=FAMILY_PRIOR_N, *,
                                   solution_loader=None, next_actions_loader=None, exact_loader=None):
    """Parent-family focus ranking + exact representative evidence."""
    extra = [since] if since else []
    rows = await conn.fetch(family_sql(since, source), min_n, *extra)
    global_avg = await conn.fetchval(global_avg_sql(since, source), *extra)
    ranked = rank_hierarchical_rows(rows, float(global_avg or 0), prior_n=prior_n)[:top]
    for row in ranked:
        row.update(spot_leaf=row["representative_leaf"], diagnosis_level="parent")
    items = await _evidence_items(conn, ranked, since, source, family=True)
    return await enrich_drill_ranges(
        items, conn=conn, solution_loader=solution_loader,
        next_actions_loader=next_actions_loader, exact_loader=exact_loader)


async def _evidence_items(conn, rows, since, source, *, family=False):
    leaves = [r["spot_leaf"] for r in rows]
    keys = [r["diagnosis_key"] for r in rows] if family else leaves
    samples = await grouped_evidence(conn, sample_sql(since, source), leaves, since)
    bands = await grouped_evidence(conn, band_sql(since, source), leaves, since)
    bias = await grouped_evidence(conn, action_bias_sql(since, source, family=family), keys, since)
    # Family bands explain the diagnosis. Only the exact leaf can constrain a prescription.
    diagnosis = (await grouped_evidence(conn, band_sql(since, source, family=True), keys, since)
                 if family else bands)
    out = []
    for row, key, leaf in zip(rows, keys, leaves, strict=True):
        row["action_bias"] = dominant_action_bias(bias[key])
        restrict, depths = choose_depths(bands[leaf])
        urls = drill_urls_for_item(row, depths, samples[leaf])
        item = dict(row=row, url=urls[0] if len(urls) == 1 else None, urls=urls,
                    samples=samples[leaf], training_depths=depths, bands=diagnosis[key],
                    restrict=restrict, fragile=is_fragile(row))
        if family:
            item["prescription_bands"] = bands[leaf]
        out.append(item)
    return out
