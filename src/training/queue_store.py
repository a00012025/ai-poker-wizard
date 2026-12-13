"""Idempotent writes and scope reconciliation for the practice queue."""
import json

from src.ledger.spot_naming import compact_spot_name, drill_depth_scope
from src.training.queue_sources import (
    QueueGranularityError, dedupe_entries, depths_for_scope, diff_new_entries,
    json_list, resolve_sources, training_scope, validate_queue_sources,
)
from src.training.queue_solver import scoped_drill_url


class QueueBatch:
    """Ledger snapshot and successful solver lookups for one queue operation."""

    def __init__(self, build=scoped_drill_url):
        self.build = build
        self.hands = {}
        self.urls = {}
        self.shortcuts = {}

    async def decisions(self, conn, entries):
        pairs = await resolve_sources(conn, entries, hands=self.hands)
        return [d for _, d in pairs if d]

    async def url(self, decisions, depths):
        # The same hand can contain several decisions. Order picks the representative.
        key = tuple((d["gtow_hand_id"], d["street"], d["decision_idx"]) for d in decisions), tuple(depths)
        if key not in self.urls:
            url = await self.build(decisions, depths=depths, shortcut_cache=self.shortcuts)
            if not url:
                return None
            self.urls[key] = url
        return self.urls[key]


_SYNC_FIELDS = ("gtow_settings_hash", "gtow_drill_synced_at",
                "gtow_training_started_at", "gtow_baseline_totals")


def reset_if_changed(condition):
    return ", ".join(f"{field}=CASE WHEN {condition} THEN NULL ELSE {field} END"
                     for field in _SYNC_FIELDS)


_OPEN_DRILL_SQL = """
SELECT id, source_hands, n_sources, total_ev_loss_bb, depth_scope, status, spot_leaf
FROM drill_queue
WHERE spot_leaf = $1 AND depth_scope = $2
  AND kind = 'drill' AND status IN ('pending', 'prescribed')
ORDER BY (status = 'pending') DESC, last_added DESC LIMIT 1
"""

_MERGE_SQL = f"""
UPDATE drill_queue SET
  source_hands = $2::jsonb,
  n_sources = $3,
  total_ev_loss_bb = COALESCE(total_ev_loss_bb, 0) + $4,
  {reset_if_changed("$5::text IS NOT NULL AND drill_url IS DISTINCT FROM $5::text")},
  drill_url = COALESCE($5::text, drill_url),
  label = COALESCE($6, label),
  bias_key = CASE WHEN $7 THEN $8 ELSE bias_key END,
  bias_direction = CASE WHEN $7 THEN $9 ELSE bias_direction END,
  bias_n = CASE WHEN $7 THEN $10 ELSE bias_n END,
  bias_ev_loss_bb = CASE WHEN $7 THEN $11 ELSE bias_ev_loss_bb END,
  bias_share = CASE WHEN $7 THEN $12 ELSE bias_share END,
  last_added = NOW()
WHERE id = $1
"""

_INSERT_SQL = """
INSERT INTO drill_queue (spot_leaf, spot_category, label, drill_url,
                         review_anchor_url, review_anchor_street, source_hands,
                         n_sources, total_ev_loss_bb, kind, added_by, source,
                         ref_hand_id, bias_direction, bias_n, bias_ev_loss_bb,
                         bias_share, bias_key, depth_scope)
VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19)
"""

_REFRESH_BIAS_SQL = """
UPDATE drill_queue SET label=$2, bias_key=$3, bias_direction=$4, bias_n=$5,
  bias_ev_loss_bb=$6, bias_share=$7, last_added=NOW()
WHERE id=$1
"""


_RESET_SYNC = ", ".join(f"{field}=NULL" for field in _SYNC_FIELDS)


async def pending_collision(conn, row, scope):
    return await conn.fetchrow(
        "SELECT id, source_hands FROM drill_queue WHERE id<>$1 "
        "AND spot_leaf=$2 AND depth_scope=$3 AND kind='drill' "
        "AND status='pending' ORDER BY id LIMIT 1",
        row["id"], row["spot_leaf"], scope)


async def move_drill(conn, target, entries, url, scope, retiring, *, pending_only=False):
    """Retire duplicates before moving the target to preserve the pending unique index."""
    total = sum(float(entry.get("ev_loss_bb") or 0) for entry in entries)
    guard = " AND status='pending'" if pending_only else ""
    async with conn.transaction():
        for retired_id in retiring:
            await conn.execute(
                "UPDATE drill_queue SET status='cleared', cleared_at=NOW(), "
                f"clear_reason='scope_dedupe' WHERE id=$1{guard}", retired_id)
        await conn.execute(
            "UPDATE drill_queue SET source_hands=$2::jsonb, n_sources=$3, "
            f"total_ev_loss_bb=$4, drill_url=$5, depth_scope=$6, {_RESET_SYNC} WHERE id=$1",
            target, json.dumps(entries), len(entries), round(total, 4) if pending_only else total,
            url, scope)


async def replace_sources(conn, row, kept, url):
    """Preserve a working link on lookup failure and invalidate only changed bindings."""
    sql = "UPDATE drill_queue SET source_hands=$2::jsonb, total_ev_loss_bb=$3, n_sources=$4"
    args = [row["id"], json.dumps(kept), round(sum(float(s.get("ev_loss_bb") or 0) for s in kept), 4), len(kept)]
    if url is not None:
        sql += ", drill_url=$5"
        args.append(url)
        if url != row["drill_url"]:
            sql += f", depth_scope=$6, {_RESET_SYNC}"
            args.append(drill_depth_scope({"drill_url": url}))
    await conn.execute(sql + " WHERE id=$1", *args)


async def _reclassify_open_drill(conn, row: dict, scope: str, batch: QueueBatch) -> None:
    """Move legacy training identity without dropping colliding evidence."""
    entries = json_list(row["source_hands"])
    collision = await pending_collision(conn, row, scope)
    retiring = [row["id"]] if collision else []
    target_id = collision["id"] if collision else row["id"]
    if collision:
        entries = dedupe_entries(json_list(collision["source_hands"]) + entries)
        combined_scope = training_scope(await batch.decisions(conn, entries))
        if combined_scope != scope:
            # Two stale identities can swap bands. Keep their complete
            # evidence in an all-depth parent instead of recursive moves.
            scope = "all"
            all_row = await conn.fetchrow(
                "SELECT id, source_hands FROM drill_queue WHERE id<>ALL($1::bigint[]) "
                "AND spot_leaf=$2 AND depth_scope='all' AND kind='drill' "
                "AND status='pending' ORDER BY id LIMIT 1",
                [row["id"], collision["id"]], row["spot_leaf"])
            if all_row:
                entries = dedupe_entries(json_list(all_row["source_hands"]) + entries)
                retiring.append(collision["id"])
                target_id = all_row["id"]
    url = await batch.url(await batch.decisions(conn, entries), depths_for_scope(scope))
    if not url:
        raise QueueGranularityError("Cannot reclassify a legacy drill without a faithful URL")
    await move_drill(conn, target_id, entries, url, scope, retiring)


async def enqueue_one(conn, it: dict, *, batch=None) -> str:
    """Idempotent upsert of one queue item. Returns 'merged' | 'inserted' |
    'noop'. Drill items merge into an OPEN row of the same leaf (dedupe-aware);
    review items always insert (the scan guards ref_hand_id uniqueness)."""
    kind = it.get("kind", "drill")
    incoming = dedupe_entries(it.get("source_hands") or [])
    bias = it.get("action_bias") or {}
    bias_values = (bias.get("direction"), bias.get("n"), bias.get("ev_loss_bb"), bias.get("share"))
    if kind == "drill":
        batch = batch or QueueBatch()
        it = dict(it, depth_scope=drill_depth_scope(it))
        pairs = await resolve_sources(conn, incoming, hands=batch.hands)
        incoming = [entry for entry, _ in pairs]
        decisions = [decision for _, decision in pairs if decision]
        if len(decisions) != len(incoming):
            raise QueueGranularityError(
                f"resolved {len(decisions)}/{len(incoming)} queue source decisions")
        actual_scope = training_scope(decisions)
        numeric_sources = all(any(dec.get(key) is not None for key in
            ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb", "effective_bb"))
            or (dec.get("_hand") or {}).get("effective_bb") is not None for dec in decisions)
        if decisions and numeric_sources and it["depth_scope"] != "all" and actual_scope != it["depth_scope"]:
            it.update(depth_scope=actual_scope, drill_url=None)
        it["label"] = compact_spot_name(it)
        validate_queue_sources(it, decisions)
        refresh_bias = "action_bias" in it
        open_row = await conn.fetchrow(
            _OPEN_DRILL_SQL, it["spot_leaf"], it["depth_scope"])
        if open_row and open_row.get("depth_scope") not in (None, "all"):
            actual = training_scope(await batch.decisions(conn, json_list(open_row["source_hands"])))
            if actual != open_row["depth_scope"]:
                await _reclassify_open_drill(conn, open_row, actual, batch)
                open_row = await conn.fetchrow(
                    _OPEN_DRILL_SQL, it["spot_leaf"], it["depth_scope"])
        if open_row:
            existing = json_list(open_row["source_hands"])
            fresh, add_ev = diff_new_entries(existing, incoming)
            if not fresh:
                if refresh_bias:
                    await conn.execute(
                        _REFRESH_BIAS_SQL, open_row["id"], it.get("label"),
                        it.get("bias_key"), *bias_values)
                return "noop"
            merged = existing + fresh
            decisions = await batch.decisions(conn, merged)
        url = await batch.url(decisions, depths_for_scope(it["depth_scope"]))
        it["drill_url"] = url or it.get("drill_url")
        if open_row:
            await conn.execute(
                _MERGE_SQL, open_row["id"], json.dumps(merged),
                (open_row["n_sources"] or 0) + len(fresh), add_ev,
                it.get("drill_url"), it.get("label"), refresh_bias,
                it.get("bias_key"), *bias_values)
            return "merged"
    await conn.execute(
        _INSERT_SQL, it.get("spot_leaf"), it.get("spot_category"), it.get("label"),
        it.get("drill_url"), it.get("review_anchor_url"),
        it.get("review_anchor_street"), json.dumps(incoming), len(incoming),
        it.get("total_ev_loss_bb"), kind, it.get("added_by", "auto"),
        it.get("source", "online"), it.get("ref_hand_id"),
        *bias_values, it.get("bias_key"), it.get("depth_scope", "all"))
    return "inserted"


async def enqueue(conn, items: list[dict], *, batch=None) -> dict:
    """Upsert every item; returns a small {merged,inserted,noop} tally."""
    tally = {"merged": 0, "inserted": 0, "noop": 0}
    batch = batch or QueueBatch()
    for it in items:
        tally[await enqueue_one(conn, it, batch=batch)] += 1
    return tally
