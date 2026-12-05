# Poker solver MCP: personal post-session study

The Telegram bot and MCP server run as two supervised processes in the same
Docker container. The MCP exposes standard Streamable HTTP at `/mcp` and two
read-only tools: `query_next_actions` and `query_spot_solution`. Its name,
instructions, and tool descriptions refer to **poker solver data**, not a
particular provider. The current internal adapter uses the configured user's
GTO Wizard session. No local JSON review archive is required.

## Identity and data flow

1. The MCP client connects to `https://<review-host>/mcp` and completes OAuth
   through a broker with a verified Telegram OIDC upstream identity.
2. The broker copies the numeric Telegram user ID into the configured,
   namespaced access-token claim. The MCP verifies JWT signature, issuer,
   audience, expiry, `review:read`, client ID, and the allowed Telegram ID.
3. Each tool call looks up **that Telegram ID's** synchronized session from
   `users.gto_*`, then queries the solver. The access and refresh tokens are
   never sent to the MCP client. There is no owner-token fallback and no
   cross-user result cache on this path.

The one-ID allowlist is intentional for this personal rollout. To support more
users later, replace it with verified per-user authorization before widening
access. The server is for completed-hand study and answers solver lookups
directly. Do not use it during a live game.

For an unopened 8-handed MTT preflop spot, pass `first_in_position` rather than
encoding earlier folds manually. For example, BTN 20bb first-in uses
`{"spot":{"gametype":"MTTGeneral","effective_bb":20,"first_in_position":"BTN"}}`.
`query_next_actions` lists available actions; `query_spot_solution` returns the
strategy and exact per-hand frequencies in `action_ranges`, with optional
`hand` for one hand class. Use the action code marked `allin` in the available
actions (for this tree, `RAI`) to read the shove range. `MTTGeneral` is a
chip-EV tree with BB ante, so ICM or different ante structures need a matching
solver configuration. A `no_solution` response is not evidence for any range.

## One-time setup

1. Configure an OAuth/OIDC broker with verified Telegram login. Register its
   Telegram callback in BotFather. Use the immutable numeric Telegram user ID,
   not username or editable metadata. The broker must issue short-lived RS256
   RFC 9068 access tokens with `typ=at+jwt`, `client_id`, `review:read`, and
   audience exactly equal to the public `https://<review-host>/mcp` URL.
   Publish OAuth metadata with authorization-code + S256 PKCE support.
2. Register each client you want to use with the broker. Add all issued client
   IDs as a comma-separated list in `APW_OAUTH_CLIENT_IDS`; register each
   client's exact OAuth callback URL. ChatGPT and Claude can use separate
   registrations while sharing this MCP endpoint. Other clients can connect
   if they support Streamable HTTP MCP and the configured OAuth flow.

   The same endpoint is suitable for [ChatGPT custom MCP plugins](https://developers.openai.com/api/docs/guides/custom-mcp-server),
   [Claude custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp),
   and [Gemini CLI remote MCP](https://geminicli.com/docs/tools/mcp-server/).
   Each client still needs its own broker registration and real login smoke
   test; protocol support alone does not establish account-level access.
3. Copy `.env.mcp.example` to `.env.mcp` and set the broker issuer, JWKS URL,
   Telegram ID claim, allowed Telegram ID, public MCP resource URL, and client
   IDs. Keep `.env.mcp` private. The existing `.env` continues to provide bot
   and database settings. The browser extension must have synchronized this
   Telegram user's GTOW session into `users.gto_*`.
4. Terminate HTTPS at a host reverse proxy and forward `/mcp` and
   `/.well-known/oauth-protected-resource/mcp` to `127.0.0.1:8078`.
   Preserve `Host` and `Authorization`, allow POST, disable bearer/body logging,
   and cap request bodies at 32 KiB. The Compose port is loopback-only.

Deploy the combined bot/MCP image with the normal deployment command:

```sh
bash scripts/deploy.sh
docker compose ps
docker compose logs --tail=80 bot
```

`docker compose up -d --build` is sufficient for a container-only update when
no database migrations or Edge Function changes are involved. `.env.mcp` is
optional for the bot rollout: with no MCP settings, the container starts only
the bot; with all six settings, it starts both processes. Partial MCP settings
fail startup visibly. Once both run, either process exiting stops the other and
Docker restarts the container.

## Verify

Check protected-resource discovery and the unauthenticated challenge:

```sh
curl -fsS https://<review-host>/.well-known/oauth-protected-resource/mcp
curl -isS -X POST https://<review-host>/mcp
```

Then connect ChatGPT and Claude independently. For each, confirm Telegram
login, two advertised tools, a completed-hand solver query, expiry/sign-out,
and denial of a different Telegram account. A missing or expired synchronized
solver session should fail visibly and never borrow another user's credentials.

The node query accepts `effective_bb`, `gametype`, `stacks`, board, and
per-street action prefixes. The adapter maps effective depth to the nearest
available solver depth and returns `resolved_depth_bb` plus
`depth_approximation` so an approximate match is visible. `query_spot_solution` accepts an
optional hand (class or exact two-card combo); without one it returns a range
overview. Results identify missing solutions and denied access explicitly.

## Offline tests

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  python -m pytest -q tests/test_mcp_live_gtow.py tests/test_bot_mcp_runtime.py
```

Real broker, Telegram OAuth, HTTPS proxy, provider session, and client
installation require a separate staging smoke test.
