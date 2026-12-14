-- Previous settings' contribution stays fixed while the new drill totals grow.
ALTER TABLE public.daily_training
    ADD COLUMN carried_hands integer NOT NULL DEFAULT 0 CHECK (carried_hands BETWEEN 0 AND hands),
    ADD COLUMN carried_points double precision NOT NULL DEFAULT 0;

UPDATE public.daily_training SET node = 'bvb_preflop' WHERE node = 'limp';
