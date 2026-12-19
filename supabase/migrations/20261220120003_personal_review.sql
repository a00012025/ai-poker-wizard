CREATE FUNCTION public.daily_review_losses(p_user bigint,p_short integer)
RETURNS TABLE(node text,per100 double precision,n bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
WITH classified AS (
    SELECT ev_loss_bb, CASE spot_category
      WHEN 'RFI' THEN CASE
        WHEN hero_cat='SB' THEN 'bvb_preflop'
        WHEN hero_cat IN ('EP','MP','LP') AND played_depth_bb BETWEEN 10 AND p_short THEN 'short_rfi'
        WHEN hero_cat IN ('EP','MP','LP') AND played_depth_bb > p_short THEN 'rfi' END
      WHEN 'vsOpen' THEN CASE
        WHEN hero_cat='BB' AND villain_cat='SB' THEN 'bvb_preflop'
        WHEN villain_cat IN ('EP','MP','LP') AND hero_cat='BB' THEN 'bb'
        WHEN villain_cat IN ('EP','MP','LP') AND hero_cat IN ('EP','MP','LP','SB') THEN 'open' END
      WHEN 'vsRaiseCall' THEN CASE WHEN hero_cat IN ('MP','LP','SB','BB') THEN 'squeeze' END
      WHEN 'vs3bet' THEN CASE WHEN hero_cat IN ('EP','MP','LP') THEN 'threebet' END
      WHEN 'flop' THEN CASE
        WHEN pot_type='3bet' AND ip_oop='IP' THEN 'three_ip'
        WHEN pot_type='3bet' AND ip_oop='OOP' THEN 'three_oop'
        WHEN pot_type='SRP' AND hero_cat IN ('SB','BB') AND villain_cat IN ('SB','BB') THEN 'bvb'
        WHEN pot_type='SRP' AND ip_oop='IP' AND villain_cat IN ('SB','BB') THEN 'ip_blinds'
        WHEN pot_type='SRP' AND ip_oop='OOP' AND hero_cat IN ('SB','BB') THEN 'blinds_ip'
        WHEN pot_type='SRP' AND hero_cat IN ('EP','MP','LP') AND villain_cat IN ('EP','MP','LP')
          THEN CASE ip_oop WHEN 'IP' THEN 'ip_field' WHEN 'OOP' THEN 'oop_field' END END
      WHEN 'turn' THEN CASE WHEN pot_type='SRP' THEN CASE flop_seq
        WHEN 'x-x' THEN 'turn_xx'
        WHEN 'b-c' THEN 'turn_bc'
        WHEN 'x-b-c' THEN 'turn_bc'
        WHEN 'x-b-r-c' THEN 'turn_xrc' END END
    END AS node
    FROM public.ledger_decisions
    WHERE user_id=p_user
      AND NOT excluded AND NOT discarded AND source='online' AND strategy_context='chipev'
      AND confidence >= 0.8
      AND gtow_hand_id IN (
          SELECT gtow_hand_id FROM public.ledger_hands WHERE user_id=p_user AND source='online'
      )
      AND spot_leaf IS NOT NULL AND ev_loss_bb IS NOT NULL
      AND played_at >= now() - interval '90 days'
)
SELECT node, avg(ev_loss_bb)*100 AS per100, count(*) AS n
FROM classified WHERE node IS NOT NULL GROUP BY node HAVING count(*) >= 50
$$;

REVOKE ALL ON FUNCTION public.daily_review_losses(bigint,integer)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.daily_review_losses(bigint,integer)
    TO service_role, apw_member;

-- Existing workers pass both IDs until the new worker is deployed.
CREATE OR REPLACE FUNCTION public.daily_review_losses(p_user bigint,p_owner bigint,p_short integer)
RETURNS TABLE(node text,per100 double precision,n bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
    SELECT * FROM public.daily_review_losses(p_user,p_short) WHERE p_user=p_owner
$$;

-- Telegram uses these invoker RPCs under the same member role and RLS as its reads.
GRANT EXECUTE ON FUNCTION public.create_training_day(bigint,integer,text[]),
    public.replace_training_slot(bigint,integer,integer,text,text),
    public.bind_training_slot(bigint,integer,integer,text,text,text,text,timestamptz),
    public.record_training_attempt(bigint,integer,integer,timestamptz,integer,double precision,integer)
    TO apw_member;
