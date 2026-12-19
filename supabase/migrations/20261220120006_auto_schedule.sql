-- An unbound account and an explicit /schedule off used to share the same flag.
ALTER TABLE public.users ADD COLUMN schedule_opted_out boolean NOT NULL DEFAULT false;
GRANT INSERT(schedule_opted_out), UPDATE(schedule_opted_out) ON public.users TO apw_member;

CREATE FUNCTION public.enable_schedule_on_sync()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
    IF NEW.gto_refresh_token <> '' AND NOT NEW.schedule_enabled AND NOT NEW.schedule_opted_out THEN
        NEW.schedule_enabled := true;
        -- UPDATE OF schedule_enabled does not fire for changes made by another trigger.
        NEW.schedule_enabled_since := now();
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER enable_schedule_on_sync
    BEFORE INSERT OR UPDATE OF gto_refresh_token ON public.users
    FOR EACH ROW EXECUTE FUNCTION public.enable_schedule_on_sync();
