-- The member role has no direct SELECT on the raw credentials. Expose just
-- the caller's current access token, or their refresh token after expiry.
CREATE FUNCTION private.gtow_renewal()
RETURNS TABLE(access_token text, client_id text, refresh_token text)
LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog AS $$
    WITH session AS MATERIALIZED (
        SELECT gto_access_token, gto_client_id, gto_refresh_token,
               coalesce(gto_access_token <> '' AND gto_access_token_exp > clock_timestamp(), false) AS active
        FROM public.users
        WHERE user_id = public.apw_user_id() AND gto_refresh_token <> ''
        FOR UPDATE
    )
    SELECT CASE WHEN active THEN gto_access_token END,
           CASE WHEN active THEN gto_client_id END,
           CASE WHEN NOT active THEN gto_refresh_token END
    FROM session
$$;
REVOKE ALL ON FUNCTION private.gtow_renewal() FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA private TO apw_member;
GRANT EXECUTE ON FUNCTION private.gtow_renewal() TO apw_member;
