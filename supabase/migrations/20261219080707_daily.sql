-- One JSON array avoids truncation at the PostgREST row limit.
CREATE FUNCTION public.daily_training_history(p_user bigint)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
    SELECT coalesce(jsonb_agg(jsonb_build_object(
        'number',number,'node',node,'assigned_on',assigned_on,'drill_id',drill_id,
        'started_at',started_at,'hands',hands,'score',score,'finished_at',finished_at,
        'carried_hands',carried_hands,'url',CASE WHEN number=latest THEN url END,
        'scope',CASE WHEN number=latest THEN scope END
    ) ORDER BY number,slot), '[]'::jsonb)
    FROM (SELECT *, max(number) OVER () AS latest FROM public.daily_training WHERE user_id=p_user) d;
$$;

CREATE FUNCTION public.create_training_day(p_user bigint, p_number integer, p_nodes text[])
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $$
    INSERT INTO public.daily_training (user_id,number,slot,node)
    SELECT p_user,p_number,slot,node
    FROM (VALUES (0,p_nodes[1]),(1,p_nodes[2])) AS pair(slot,node)
    WHERE p_number=1 OR (
        SELECT count(finished_at)=2 AND max(assigned_on) < (now() AT TIME ZONE 'Asia/Taipei')::date
        FROM public.daily_training WHERE user_id=p_user AND number=p_number-1
    ) ON CONFLICT DO NOTHING;
$$;

CREATE FUNCTION public.replace_training_slot(p_user bigint,p_number integer,p_slot integer,p_old text,p_new text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
BEGIN
    UPDATE public.daily_training
    SET node=p_new,drill_id=NULL,url=NULL,scope=NULL,started_at=NULL
    WHERE user_id=p_user AND number=p_number AND slot=p_slot AND node=p_old AND hands=0;
    RETURN FOUND;
END;
$$;

CREATE FUNCTION public.bind_training_slot(p_user bigint,p_number integer,p_slot integer,p_drill text,
    p_url text,p_scope text,p_node text,p_started timestamptz)
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $$
    UPDATE public.daily_training
    SET drill_id=p_drill,url=p_url,scope=p_scope,started_at=clock_timestamp(),
        carried_hands=hands,carried_points=hands*coalesce(score,0)
    WHERE user_id=p_user AND number=p_number AND slot=p_slot AND node=p_node
      AND started_at IS NOT DISTINCT FROM p_started AND finished_at IS NULL;
$$;

CREATE FUNCTION public.daily_review_losses(p_user bigint,p_owner bigint,p_short integer)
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
    WHERE p_user=coalesce(p_owner,(SELECT min(user_id) FROM public.users WHERE is_active HAVING count(*)=1))
      AND NOT excluded AND NOT discarded AND source='online' AND strategy_context='chipev'
      AND confidence >= 0.8 AND gtow_hand_id IN (SELECT gtow_hand_id FROM public.ledger_hands WHERE source='online')
      AND spot_leaf IS NOT NULL AND ev_loss_bb IS NOT NULL
      AND played_at >= now() - interval '90 days'
)
SELECT node, avg(ev_loss_bb)*100 AS per100, count(*) AS n
FROM classified WHERE node IS NOT NULL GROUP BY node HAVING count(*) >= 50
$$;

REVOKE ALL ON FUNCTION public.daily_training_history(bigint),
    public.create_training_day(bigint,integer,text[]),
    public.replace_training_slot(bigint,integer,integer,text,text),
    public.bind_training_slot(bigint,integer,integer,text,text,text,text,timestamptz),
    public.daily_review_losses(bigint,bigint,integer)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.daily_training_history(bigint),
    public.create_training_day(bigint,integer,text[]),
    public.replace_training_slot(bigint,integer,integer,text,text),
    public.bind_training_slot(bigint,integer,integer,text,text,text,text,timestamptz),
    public.daily_review_losses(bigint,bigint,integer)
    TO service_role;
