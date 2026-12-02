# ChatGPT / Telegram: post-session review sidecar

## What exists today

- The extension's URL is in `chrome-extension/config.js`: it uses the
  Supabase `gtow-sync` Edge Function. No inbound port on the bot's Docker host
  is needed for that sync. The bot's `users.user_id` is the Telegram numeric ID.
- The existing `scripts/gto_credentials.py` stores and refreshes website
  credentials independently of Telegram and of any future MCP login. Neither
  those credentials nor that client are used by this sidecar.
- Existing `scripts/ledger_service.py` is owner-oriented; its aggregate queries
  have no tenant filter. Do not expose it directly to shared MCP users. A
  future ledger adapter needs verified row ownership and separate DB grants.

The MCP reads solver outputs from a per-Telegram-user archive, from a local
solver or a source authorized for this use. It does not compute a new solve,
capture browser sessions, call a consumer website endpoint, write to the bot
DB, inspect live hands, or send Telegram messages. The existing bot and
extension are unchanged. For future GTOW integration, ask for authorized API
access covering strategy, third-party display and an explicitly allowed
authentication model. The general [GTO Wizard terms](https://gtowizard.com/terms/)
restrict automated requests and live assistance; a consumer login is not
permission for this integration.

## Intended login UX and deployment

**Player**: connect the ChatGPT plugin → **Login with Telegram** → approve
read-only reviews → use it in chat. Same Telegram numeric ID as the bot. This release only accepts the one Telegram
ID configured by the operator. No pasted browser token is needed. The
completed archive must exist separately. Friend access is outside this release.

**Operator, one time**:

1. Configure an OAuth/OIDC broker that supports a verified upstream
   [Telegram OIDC](https://core.telegram.org/bots/telegram-login) connection.
   Register the broker's callback in BotFather. Keep the OIDC client secret
   at the broker; do not grant the MCP container bot credentials. Fetch the
   numeric Telegram user ID from the verified provider identity (confirm the
   exact claim and that it equals the bot ID on both accounts in staging);
   never take a username, client query parameter, or user-editable metadata
   as account identity. Copy the verified ID as a decimal **string** into the
   dedicated namespaced access token claim. Reject identities without it;
   prohibit unverified account linking or user edits to this claim.
2. Register the ChatGPT OAuth client and exact callback(s) shown by the
   [ChatGPT authentication setup](https://developers.openai.com/plugins/build/auth).
   Prefer a preregistered public client with authorization code + S256 PKCE for
   this rollout. Require the `review:read` scope, a short-lived RS256 RFC 9068
   access token with `typ=at+jwt` and `client_id`, and audience equal to
   the exact URL `https://<review-host>/mcp`. The broker handles redirect URI
   validation, PKCE, consent, and token issuance. Serve the OAuth metadata
   ChatGPT needs, including S256 and the scopes/endpoints. The MCP provides
   `/.well-known/oauth-protected-resource/mcp` and the 401 discovery challenge.
   [Auth0 access token profiles](https://auth0.com/blog/jwt-access-tokens-profiles-now-in-ga/)
   document one compatible JWT profile; broker setup must still be verified.
3. Copy `.env.mcp.example` to `.env.mcp` and fill in the broker values plus
   `APW_ALLOWED_TELEGRAM_ID` with your numeric Telegram user ID. Keep the
   real ID in local deployment configuration, not in the repository. Put
   the archive under `./review-archive/<telegram-user-id>/<spot-id>.json`,
   readable by container UID 10001; only the trusted importer should have
   write access. For the first smoke test, use
   [the synthetic fixture](examples/mcp-local-review.json) as `demo-turn.json`.
4. Run `docker compose -f docker-compose.mcp.yml up -d --build`.
   Terminate HTTPS at your host reverse proxy and forward `/mcp` and
   `/.well-known/oauth-protected-resource/mcp` to `127.0.0.1:8078`,
   preserving the public Host and Authorization headers. Disable body and
   bearer logging, rate-limit requests, and cap the proxy body at 32 KiB.
   Use a distinct subdomain if the bot has an existing ingress. The sidecar
   receives no bot environment, DB password, or GTOW credentials.
5. Add the HTTPS MCP URL with OAuth in ChatGPT's custom-plugin controls,
   where the client's account/workspace permits it. Test a real Telegram
   login with your account, then verify a second account cannot connect even
   if its broker token is valid. A review of another account's archived spot
   must also result in `no_match`. Test sign-out/expired access and
   remove broker grants if disconnecting. An already issued JWT remains valid
   until it expires; for emergency revocation also remove that user's archive.
   ChatGPT workspace permissions and public distribution eligibility are
   separate from broker login. Adding a custom plugin in your own account
   does not automatically enable it for other users.

## Quick smoke test on the Docker host

After configuring the broker, copy the synthetic records into your own
private folder. These contain invented values; never use them for advice.

```sh
# Set this to the *same* numeric Telegram ID configured in .env.mcp.
OWNER_ID=123456789
mkdir -p "review-archive/$OWNER_ID"
chmod 0755 review-archive "review-archive/$OWNER_ID"
install -m 0644 docs/examples/demo-btn10.json "review-archive/$OWNER_ID/demo-btn10.json"
install -m 0644 docs/examples/demo-sb20.json "review-archive/$OWNER_ID/demo-sb20.json"
install -m 0644 docs/examples/mcp-local-review.json "review-archive/$OWNER_ID/demo-turn.json"
docker compose -f docker-compose.mcp.yml up -d --build
```

Example Caddy site block for a **host-native** reverse proxy (replace hostname;
make the firewall expose HTTPS, not the container's raw port). If the proxy is
itself containerized, place it on a shared private Docker network instead of
addressing its own loopback. In either case keep the public hostname as the
upstream Host header and let POSTs through.

```caddyfile
review.example.com {
    @review path /mcp /.well-known/oauth-protected-resource/mcp
    handle @review {
        reverse_proxy 127.0.0.1:8078
    }
    handle {
        respond 404
    }
}
```

Check protected-resource metadata, then verify an unauthenticated POST gives a
401 with a resource-metadata challenge:

```sh
curl -fsS https://review.example.com/.well-known/oauth-protected-resource/mcp
curl -isS -X POST https://review.example.com/mcp
```

Connect in ChatGPT, log in with Telegram, and ask for the following synthetic
nodes. The examples intentionally choose **8-max MTT, chip EV, total ante 1bb**;
these aren't universal defaults for the questions. Tell ChatGPT when the
actual stack vector, payout model, or sizings differ.

| Question | Normalized request |
| --- | --- |
| 10bb BTN, folded to me: which hands shove? | `query_spot_solution` with `spot={tree:mtt, model:chip_ev, players:8, effective_bb:10, actor:BTN, preflop:F-F-F-F-F, ante_total_bb:1}`, omit `hand`, use `action=RAI` from `query_next_actions`. |
| 20bb, BTN opens 2.1bb: is SB jamming 33 reasonable? | Same tree, `effective_bb=20`, `actor=SB`, `preflop=F-F-F-F-F-R2.1`; `hand=33`. Compare its action EVs, not just which action is most frequent. |

## Tool and data contract

- `analyze_hand(request)` is for a **completed, Hero-specific hand**. Supply
  only one of standard live shorthand, the normalized `hand_json`, or an ID.
  IDs read `<owner>/hands/<hand-id>.json` (a normalized hand object, not a
  lookup against bot DB). JSON with preflop continuations requires explicit
  `preflop_events=[{position, action}, ...]`. It reuses the live replay and
  rule validator; ambiguity is returned as a clarification, without sending
  hand data to any parser API. Outputs include pot before each decision,
  outstanding wager, actual cards and actions, requested node, matched data,
  taken frequency and EV loss when the complete action EV vector is present.
  Closing an unrecorded river or short-stack action is not assumed.
- `query_next_actions` finds the actual available branches on a stored node.
  Use `target_action={kind:raise,value:20,unit:bb}` for raise-to 20bb and
  supply real pot, outstanding bet and call cost when converting to a pot
  fraction. Unit may also be `pot_fraction` (0.5) or `pot_percent` (50).
  The result identifies nearest and adjacent candidates and returns an
  imported `child_node_ref` if present. `exact_only` refuses a sizing snap.
  All-in is an explicit action kind, not a match candidate for ordinary raises.
- `query_spot_solution` is a **standalone strategy query**. Pass a saved
  reference or full `spot` key. Omit `hand` for range; use a class such as
  `33` or `QJo`, or exact cards such as `QcJd`, to see strategy and EV for
  those combos. `include_range=true` retrieves both. `grid=true` emits
  hand-class grid data, `category` and `draw` filter, and `offset`/
  `next_offset` paginate combo rows. Exact combo does not alter the node's
  opponent ranges or imply what opponents hold. A non-actor's supplemental
  `position_ranges`, when present, is a reach range, not that player's strategy.
  To ask how that player responds, navigate to their decision node.
- `evaluate_hand` gives made hand and draws with no solver. Use exact suits
  postflop. `aggregate_strategy` covers one node by hand class, made hand,
  draw signature or equity bucket. It distinguishes
  `P(action | group)` from `P(group | action)`: the denominator is group
  reach mass in the former and total action mass in the latter.
- `list_completed_spots` and `review_completed_spot` provide simple access
  by file ID, including imports without an exact node key.

For a new record, follow the [keyed fixture](examples/demo-sb20.json). Set
`key` to the requested tree, model, table size, effective depth, actor, board
and per-street **action prefixes before the actor acts**; include total ante
and SB size. Order stack vector by seat for ICM, and provide its exact phase.
Flop order is canonicalized, but turn and river order is retained. To
map to a precomputed approximation (e.g. ICM to chip EV, multiway to HU, or
another depth), set `match=approximate`, the explanation in `limitations`, and
`solver_key` to the actual solved tree. There is **no automatic nearest-tree,
HU projection or ICM fallback** in this archive adapter, and no supplier-specific
live API client. Off-tree continuation lookups need an imported parent and
child, a normalized target key, or an explicit approximation mapping.

Action conditioning returns `filtered_mass = reach_weight × frequency`; a
normal range query returns the original reach mass. EV and equity are optional
and actions are never invented from a missing row. Enable
`action_range_supported` only for the complete acting range. Use optional
`position_ranges` for non-actor combo rows with no strategy actions. Use
`solver`, `source`, `confidence`, `ev_unit` and optionally an HTTPS
`strategy_link` for provenance. Responses call the data **solver output**.
Archive nodes are JSON, ≤4 MiB each. For a personal pilot, standalone lookup
scans up to 1,000 node files. Results are never written to the bot DB.

## Offline check

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  python -m pytest -q tests/test_post_session_mcp.py
```

The tests use local fixture data and signed test tokens. A deployed broker,
Telegram OAuth callback, ChatGPT installation and real data import are
separate staging acceptance tests. No partial rollout of the GTOW adapter
is implied by passing these tests.
