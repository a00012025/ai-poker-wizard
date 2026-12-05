# Poker solver MCP: personal post-session study

The Telegram bot and MCP server run as two supervised processes in the same
Docker container. The MCP exposes standard Streamable HTTP at `/mcp` and
read-only solver lookup, node navigation, hand analysis, and evaluation tools.
Its name,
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
`query_range_chart` returns the same 13×13 PNG grid used by the Telegram bot.
Its tool metadata points to a `text/html;profile=mcp-app` resource so ChatGPT
and other MCP Apps hosts can display the grid inline. Clients without MCP Apps
support still receive the PNG as ordinary MCP image content. The chart view
contains no external scripts or network calls.
On flop, turn, and river its cells aggregate suit-specific combos; inspect an
exact four-card combo with `query_spot_solution` before making a claim about
that combo's strategy.

`analyze_text_hand` reuses the Telegram live-text pipeline for **one completed
hand**: tokenization, deterministic replay and repair, poker-rules validation,
per-decision grading, one-depth off-range escalation, and marked multiway
projection. It does not persist the hand. It returns the parsed hand and
decision nodes so follow-up queries can carry explicit context across MCP
turns. `analyze_structured_hand` accepts an already parsed hand and reuses the
full multi-street analyzer. `validate_hand` and `evaluate_hand` expose the
existing deterministic rules and made-hand/draw evaluator. `evaluate_hand`
does not compute win probability; any equity in solver strategy output is
provider-reported and depends on the exact node and ranges.
For a follow-up about a hand returned by `analyze_text_hand`, send its
`parsed_hand` to `query_hand_decision` with the street and 1-based hero
decision index. That tool reuses the analyzer's exact solver node, including
ICM mode, depth, and marked multiway projection, and returns `followup_spot`
for subsequent action/size/chart queries. A missing solution stays explicit.

For ICM, call `resolve_icm_spot` with all seat stacks in position order and
tournament context. Only `status=ok` represents an actual ICM configuration;
copy `solver_gametype`, `solver_depth`, and `solver_stacks` to a node query's
`gametype`, `solver_depth`, and `stacks`. The solver's stack configuration and
approximation note remain visible. `no_icm_config` is not ICM evidence.
To ask what happens after a bet, call `advance_solver_node` on the current
spot, selecting one of `action_code`, `bet_size_bb`, or `pot_fraction`. It
reads `query_next_actions` first, follows an advertised branch, and reports
when the requested size was snapped. Pass its returned `spot` to
`query_spot_solution` or `query_range_chart`; do not invent action codes.
For a 2–8 player first-in spot, `normalize_preflop_node` pads the physical
table to the 8-seat MTT solver tree and returns a queryable spot with a padding
note. For 9-handed hands, pass the full text or structured hand through the
shared analyzer; it validates whether the 9-to-8 mapping is representable.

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
