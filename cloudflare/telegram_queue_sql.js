// Keep the full queue evidence in Postgres. Match plan_scheduler.track_evidence:
// one vote per decision plus the reference hand, with live winning ties.
export function queueSQL(clear=false) {
  return `
WITH active_queue AS (
  SELECT id,spot_leaf,label,drill_url,review_anchor_url,review_anchor_street,
         status,n_sources,added_by,total_ev_loss_bb,kind,spot_category,
         bias_direction,bias_n,bias_ev_loss_bb,depth_scope,source_hands,ref_hand_id
  FROM public.drill_queue
  WHERE user_id=$3 AND status IN ('pending','prescribed')
    ${clear?"AND id<>$4":""}
), ranked AS (
  SELECT q.*,coalesce(e.loss,q.total_ev_loss_bb,0) AS track_loss
  FROM active_queue q
  LEFT JOIN LATERAL (
    WITH entries AS (
      SELECT src->>'hand_id' AS hand_id,src->>'street' AS street,src->>'decision_idx' AS idx,
             (src->>'ev_loss_bb')::numeric AS ev,ord
      FROM jsonb_array_elements(q.source_hands) WITH ORDINALITY AS s(src,ord)
    ), decisions AS (
      SELECT DISTINCT ON (hand_id,street,idx,CASE WHEN idx IS NULL THEN round(ev,4) END)
             hand_id,ev
      FROM entries
      ORDER BY hand_id,street,idx,CASE WHEN idx IS NULL THEN round(ev,4) END,ord
    ), evidence AS (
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
  SELECT * FROM ranked
  ORDER BY track_loss DESC,(status='pending') DESC,id
  LIMIT 10 OFFSET 10*least(greatest(${clear?"$6":"$4"}::bigint,0),(SELECT (count(*)-1)/10 FROM active_queue))
)
SELECT jsonb_build_object(
  'total',(SELECT count(*) FROM active_queue),
  'rows',coalesce((SELECT jsonb_agg((to_jsonb(p)-'source_hands'-'ref_hand_id'-'track_loss')
                       || jsonb_build_object('id',p.id::text)
                       ORDER BY track_loss DESC,(status='pending') DESC,id) FROM page p),'[]'::jsonb)
)`;
}

export function queueAction(name) {
  const match=/^qcl:([1-9]\d{0,18})(?::(\d{1,9})(?::(completed|mistake|skipped)(:plan)?)?)?$/.exec(name);
  if(!match || BigInt(match[1])>9223372036854775807n || (match[4] && match[3]!=='completed')) return null;
  return {id:match[1],page:Number(match[2]??0),reason:match[3]??'completed',plan:!!match[4]};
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
