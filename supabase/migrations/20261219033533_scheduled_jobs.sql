-- Worker retries and the local fallback are independent producers of the same slot.
CREATE TABLE public.scheduled_jobs (
    job text NOT NULL,
    scheduled_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','done','failed')),
    started_at timestamptz,
    finished_at timestamptz,
    failure text,
    PRIMARY KEY (job, scheduled_at)
);
ALTER TABLE public.scheduled_jobs ENABLE ROW LEVEL SECURITY;
CREATE INDEX scheduled_jobs_open ON public.scheduled_jobs(scheduled_at)
    WHERE status IN ('pending','running');
