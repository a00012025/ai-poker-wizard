-- One row per assigned exercise. Numbers count training days, including across cycles.
CREATE TABLE public.daily_training (
    user_id bigint NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    number integer NOT NULL CHECK (number >= 1),
    slot smallint NOT NULL CHECK (slot IN (0, 1)),
    node text NOT NULL,
    drill_id text,
    url text,
    scope text,
    started_at timestamptz,
    hands integer NOT NULL DEFAULT 0 CHECK (hands >= 0),
    score double precision CHECK (score BETWEEN 0 AND 1),
    finished_at timestamptz,
    PRIMARY KEY (user_id, number, slot)
);

ALTER TABLE public.daily_training ENABLE ROW LEVEL SECURITY;
