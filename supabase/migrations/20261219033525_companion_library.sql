CREATE TABLE public.companion_library (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id bigint NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    label text NOT NULL CHECK (length(label) BETWEEN 1 AND 120),
    note text NOT NULL DEFAULT '' CHECK (length(note) <= 2000),
    kind text NOT NULL CHECK (kind IN ('drill', 'study')),
    url text NOT NULL DEFAULT '',
    hand_text text NOT NULL DEFAULT '',
    done boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.companion_library ENABLE ROW LEVEL SECURITY;
CREATE INDEX companion_library_owner ON public.companion_library(user_id, updated_at DESC);
