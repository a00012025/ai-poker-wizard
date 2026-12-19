// Match queue_sources.entry_key. Use the first grade of each decision.
const decisionsSQL=`WITH entries AS (
  SELECT src->>'hand_id' AS hand_id,src->>'street' AS street,src->>'decision_idx' AS idx,
         (src->>'ev_loss_bb')::numeric AS ev,ord
  FROM jsonb_array_elements(q.source_hands) WITH ORDINALITY AS s(src,ord)
), decisions AS (
  SELECT DISTINCT ON (hand_id,street,idx,CASE WHEN idx IS NULL THEN round(ev,4) END)
         hand_id,ev,ord
  FROM entries
  ORDER BY hand_id,street,idx,CASE WHEN idx IS NULL THEN round(ev,4) END,ord
)`;

const menuColumns=`id,spot_leaf,label,drill_url,review_anchor_url,review_anchor_street,
         status,n_sources,added_by,total_ev_loss_bb,kind,spot_category,
         bias_direction,bias_n,bias_ev_loss_bb,depth_scope`;

// Keep the full queue evidence in Postgres. Match plan_scheduler.track_evidence:
// one vote per decision plus the reference hand, with live winning ties.
export function queueSQL(clear=false) {
  return `
WITH active_queue AS (
  SELECT ${menuColumns},source_hands,ref_hand_id
  FROM public.drill_queue
  WHERE user_id=$3 AND status IN ('pending','prescribed')
    ${clear?"AND id<>$4":""}
), ranked AS (
  SELECT q.*,coalesce(e.loss,q.total_ev_loss_bb,0) AS track_loss
  FROM active_queue q
  LEFT JOIN LATERAL (
    ${decisionsSQL}, evidence AS (
      SELECT hand_id,coalesce(ev,0) AS ev FROM decisions
      UNION ALL SELECT q.ref_hand_id,NULL::numeric
    )
    SELECT CASE WHEN sum(count(ev)) OVER ()>0 THEN round(coalesce(sum(ev),0),4) END AS loss
    FROM evidence JOIN public.ledger_hands h ON h.user_id=$3 AND h.gtow_hand_id=evidence.hand_id
    WHERE h.source IN ('online','live')
    GROUP BY h.source
    ORDER BY count(*) DESC,(h.source='live') DESC LIMIT 1
  ) e ON true
), page AS (
  SELECT ${menuColumns},track_loss FROM ranked
  ORDER BY track_loss DESC,(status='pending') DESC,id
  LIMIT 10 OFFSET 10*least(greatest(${clear?"$6":"$4"}::bigint,0),(SELECT (count(*)-1)/10 FROM active_queue))
)
SELECT jsonb_build_object(
  'total',(SELECT count(*) FROM active_queue),
  'rows',coalesce((SELECT jsonb_agg((to_jsonb(p)-'track_loss')
                       || jsonb_build_object('id',p.id::text)
                       ORDER BY track_loss DESC,(status='pending') DESC,id) FROM page p),'[]'::jsonb)
)`;
}

export const clearQueueSQL=`
  UPDATE public.drill_queue SET status='cleared', cleared_at=now(), clear_reason=$5
  WHERE user_id=$3 AND id=$4 AND status IN ('pending','prescribed')
    AND EXISTS (SELECT FROM claim WHERE claimed)
  RETURNING id`;

// CTEs share the pre-update snapshot. Exclude the changed row from the page,
// and allow a failed Telegram edit to retry only the same user's same action.
export function afterClearSQL(plan) {
  return `SELECT CASE WHEN EXISTS (SELECT FROM saved) OR EXISTS (
    SELECT FROM public.drill_queue WHERE user_id=$3 AND id=$4 AND status='cleared' AND clear_reason=$5
  ) THEN ${plan?'true':'('+queueSQL(true)+')'} END`;
}

// Retain the first input position for ties. A reference outside the decision
// list contributes a zero-loss hand and follows all other zero-loss hands.
export const sourcesSQL=`
SELECT jsonb_build_object(
  'kind',q.kind,'spot_leaf',q.spot_leaf,'spot_category',q.spot_category,
  'label',q.label,'depth_scope',q.depth_scope,'drill_url',q.drill_url,
  'sources',(
    ${decisionsSQL}, hands AS (
      SELECT hand_id,round(coalesce(sum(ev),0),4) AS loss,min(ord) AS first_seen
      FROM (
        SELECT hand_id,ev,ord FROM decisions
        UNION ALL SELECT q.ref_hand_id,NULL::numeric,NULL::bigint
      ) entries_by_hand
      WHERE hand_id<>''
      GROUP BY hand_id
    )
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'hand_id',r.hand_id,'ev_loss_bb',r.loss,'source',coalesce(h.source,'missing'),
      'played_at',h.played_at,'position',h.position,'hero_hand',h.hero_hand
    ) ORDER BY r.loss DESC,r.first_seen NULLS LAST),'[]'::jsonb)
    FROM hands r LEFT JOIN public.ledger_hands h
      ON h.user_id=$3 AND h.gtow_hand_id=r.hand_id AND h.source IN ('online','live')
  )
)
FROM public.drill_queue q WHERE q.user_id=$3 AND q.id=$4`;
