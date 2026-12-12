---
name: refresh-gto-token
description: Restore the owner's GTO Wizard browser session and sync to Supabase after expiry or FORCED_LOGOUT.
user_invocable: true
---

# Restore GTOW access

1. Use the owner's usual Chrome profile. If logged out, let the owner sign in at
   https://app.gtowizard.com/login. Avoid creating a competing session.
2. Open the paired extension and click **立即同步目前 GTOW token**. Verify the sync
   timestamp and retry the original operation. For DB checks use `db-query` and
   inspect only `gto_session_observed_at`, `gto_access_token_exp` and
   `gto_access_token_source` for the intended user.
3. If sync is unavailable, the owner can use the private bot command
   `/settoken <refresh>` as fallback. Never put credentials in files, group chats,
   logs or shell history.

The extension syncs access, refresh, expiry and GWCLIENTID. Production uses browser
access until expiry. On a 401 before expiry, check for a newer session and resync.
Running `scripts/gto_token.py` actively mints legacy access and cannot verify the
browser session. Owner CLI fallback uses `OWNER_CHAT_ID` or the sole active user.
