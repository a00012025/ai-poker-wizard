---
name: restore-gtow-session
description: Restore the owner’s GTO Wizard session through the paired extension after expiry, forced logout or failed sync.
user_invocable: true
---

# Restore GTOW access

1. Use the owner's usual Chrome profile. If logged out, let the owner sign in at
   https://app.gtowizard.com/login. Avoid creating a competing session.
2. Open the paired extension and click **立即同步目前 GTOW token**. Verify the sync
   timestamp and retry the original operation. For DB checks use `query-supabase-readonly` and
   inspect only `gto_session_observed_at`, `gto_access_token_exp` and
   `gto_access_token_source` for the intended user.
3. If the device was revoked, pair again via private `/pair`. The production
   bot redirects `/settoken` to pairing. Never paste credentials into chat.

The extension syncs access, refresh, expiry and GWCLIENTID. Production uses browser
access until expiry. On a 401 before expiry, check for a newer session and resync.
Local CLI tools resolve the owner via `src/gtow/owner_token.py`. Set
OWNER_CHAT_ID when there is more than one active user.
