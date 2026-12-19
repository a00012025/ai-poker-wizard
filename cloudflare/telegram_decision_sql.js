// Keep the hand ID separate from the individual decisions. A failed live hand
// returns a null ID, distinct from a missing session or a hand with no grades.
function decisionSQL(target,live=false) {
  return `
    SELECT jsonb_build_object('hand_id',t.hand_id,'label',t.label,'decisions',ARRAY(
      SELECT to_jsonb(d) FROM (
        SELECT street,decision_idx,spot_category,spot_leaf,hero_cat,villain_cat,
               position,ip_oop,ev_loss_bb
        FROM public.ledger_decisions
        WHERE user_id=$3 AND gtow_hand_id=t.hand_id AND NOT excluded AND NOT discarded
          ${live?"AND source='live'":""}
      ) d
    ))
    FROM (${target}) t`;
}

export const reviewDecisionsSQL=decisionSQL(`
  SELECT ref_hand_id AS hand_id,label FROM public.drill_queue
  WHERE user_id=$3 AND id=$4 AND kind='review'`);

export const liveDecisionsSQL=decisionSQL(`
  SELECT CASE WHEN $5::int>=0 AND hand->'ok'='true'::jsonb
              THEN hand->>'hand_id' END AS hand_id,NULL::text AS label
  FROM (
    SELECT result_json->'hands'->($5::int) AS hand FROM public.live_sessions
    WHERE user_id=$3 AND chat_id=$3 AND id=$4
  ) session_hand`,true);
