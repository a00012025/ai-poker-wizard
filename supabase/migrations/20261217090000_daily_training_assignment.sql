-- Keep the pair's original Taipei date through swaps and drill upgrades.
ALTER TABLE public.daily_training ADD COLUMN assigned_on date;

WITH pairs AS (
    SELECT user_id, number, min(started_at) AS first_start
    FROM public.daily_training
    GROUP BY user_id, number
)
UPDATE public.daily_training AS d
SET assigned_on = (coalesce(p.first_start, now()) AT TIME ZONE 'Asia/Taipei')::date
FROM pairs AS p
WHERE d.user_id = p.user_id AND d.number = p.number;

ALTER TABLE public.daily_training
    ALTER COLUMN assigned_on SET DEFAULT ((now() AT TIME ZONE 'Asia/Taipei')::date),
    ALTER COLUMN assigned_on SET NOT NULL;
