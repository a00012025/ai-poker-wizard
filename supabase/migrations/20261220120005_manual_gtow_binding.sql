-- RLS restricts the Worker to the current member. No raw token reads.
GRANT SELECT(gto_refresh_token_fingerprint, gto_access_token_exp, gto_backend_signing_keypair)
    ON public.users TO apw_member;
