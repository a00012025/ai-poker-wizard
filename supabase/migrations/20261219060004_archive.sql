-- Owner-only online ledger. Keep the two distinct GTOW detail sources separate.
CREATE TABLE public.ledger_archive (
    kind text NOT NULL CHECK (kind IN ('list', 'detail', 'icm_regrade')),
    hand_id text NOT NULL,
    payload bytea NOT NULL,
    PRIMARY KEY (kind, hand_id)
);
ALTER TABLE public.ledger_archive ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ledger_archive FROM anon, authenticated;
