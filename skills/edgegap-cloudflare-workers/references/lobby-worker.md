# The lobby Worker and its Durable Object

Contents
1. HTTP API
2. The Lobby Durable Object
3. Calling Edgegap from the Durable Object
4. Player location
5. Trust: who holds which secret
6. Configuration and deploy
7. Local development

## 1. HTTP API (`assets/worker/src/index.ts`)

| Method and path | Caller | Body / headers | Answer |
|---|---|---|---|
| `POST /api/queue` | client | `{"name": "..."}` | `201 {ticket_id, ticket_secret}` |
| `GET /api/tickets/:id` | client | `X-Ticket-Secret` | `{status, queued?, match_id?, server?, join_token?, error?}` |
| `DELETE /api/tickets/:id` | client | `X-Ticket-Secret` | `204` while queued, else `409` |
| `POST /api/matches/:id/results` | game server | `Authorization: Bearer <results token>`, `{"scores": [{name, score}]}` | `200` or `403` |
| `GET /api/leaderboard` | anyone | | `{top, recent}` |
| `POST /edgegap/:match/:hookToken/ready\|error\|terminated` | Edgegap | webhook payload | always `200` |

Ticket status: `queued` → `matched` (a server is starting) → `ready` (`server` and `join_token` present) or `failed` (`error`). A queued ticket nobody polls for 30 s becomes `expired`, so clients poll every 1–2 s.

## 2. The Lobby Durable Object (`assets/worker/src/lobby.ts`)

One instance (`idFromName("global")`). For regional or per-mode queues, name more (`idFromName("eu-ranked")`). SQLite tables:
- `tickets`: id, secret, name, ip / lat / lon, status, match_id, join_token, timestamps.
- `matches`: id, status (`deploying`, `ready`, `ended`, `failed`), request_id, hook_token, results_token, fqdn / ip / port / location, attempts, public_url.
- `scores`: match_id, name, score, won.

Match forming (`formMatches`, run on every enqueue and alarm): take queued tickets oldest first. A match forms at `MATCH_MAX_PLAYERS`, or at `MATCH_MIN_PLAYERS` once the oldest ticket waited `FILL_WAIT_SECONDS`. Each ticket gets a fresh join token.

Alarm loop (every 2 s while anything is queued or live):
- expire stale tickets;
- form matches;
- retry deploys that got 422/429/5xx (4 attempts);
- poll `GET /v1/status` for a match still deploying when its ready webhook is 20 s late (or at once when the Worker has no public URL);
- fail a match not ready after 180 s and stop its deployment;
- end matches older than an hour.

Webhooks are the main path; polling only covers a lost webhook, because Status and Context share 20 requests/s for the whole organization.

## 3. Calling Edgegap from the Durable Object (`assets/worker/src/edgegap.ts`)

`POST /v2/deployments` with:
- `application` and `version` from config, pinned;
- `users`: one entry per player (§4);
- `environment_variables`:
  - `MATCH_ID`;
  - `JOIN_TOKENS` (hidden) as `[{"t": token, "n": name}]`;
  - `RESULTS_URL` and `RESULTS_TOKEN` (hidden);
  - `EDGEGAP_START_GRACE` (read by the Godot lifecycle template; harmless elsewhere);
- `tags`: `match-<id>` and `cloudflare-lobby`;
- `webhook_on_ready` / `_error` / `_terminated`: `<worker>/edgegap/<match>/<hook token>/<kind>`.

No duplicate deployments: there is no idempotency key, so the `request_id` is stored as soon as the 202 arrives. Before any retry, the Durable Object looks for a deployment tagged `match-<id>`. A call that timed out may have started one, and deploying again would split the match across two servers.

Webhooks are not signed and not retried. The hook token in the URL proves the caller, the payload's `request_id` must match the record, and the handler always answers 200. The ready payload gives `fqdn`, `public_ip`, `ports.gameport.external` and `location`.

## 4. Player location

The Worker reads each player's address itself; clients never send it:
- `CF-Connecting-IP` when it's a public IPv4 → `{"user_type": "ip_address", "user_data": {"ip_address": ...}}`;
- otherwise (IPv6, or a private address in `wrangler dev`) Cloudflare's geolocation `request.cf.latitude/longitude` → `{"user_type": "geo_coordinates", ...}`.

Edgegap then picks the location with the best, fairest ping for the whole group. In the verified run, two players in Montreal got Toronto.

## 5. Trust: who holds which secret

| Secret | Holder | Purpose |
|---|---|---|
| Edgegap API token | Worker secret only | Start and stop servers |
| Ticket secret | the client that queued | Read its own ticket (server address, join token) |
| Join token | that player and the server (hidden env var) | Only matched players play; the server sends nothing to a peer before its token checks out |
| Results token | the server (hidden env var) | Only this match's server posts its results |
| Webhook token | the webhook URL | The webhook comes from this match's deployment |

To require sign-in, check the session in `POST /api/queue` before `enqueue()` and queue the account's display name.

## 6. Configuration and deploy

`wrangler.jsonc` vars: `EDGEGAP_APP`, `EDGEGAP_VERSION`, `EDGEGAP_API_URL`, `MATCH_MIN_PLAYERS`, `MATCH_MAX_PLAYERS`, `FILL_WAIT_SECONDS`. Secret: `EDGEGAP_API_TOKEN`, without the `token ` prefix (the code adds it).

```bash
npm install && npx tsc
npx wrangler login                    # the developer approves in the browser
npx wrangler deploy
printf '%s' "$EDGEGAP_API_TOKEN" | npx wrangler secret put EDGEGAP_API_TOKEN
npx wrangler tail --format pretty     # match formed, deploying, ready, results
```

A new server build: push a new tag and create its app version, change `EDGEGAP_VERSION`, then `wrangler deploy`. Matches already running keep their version.

## 7. Local development

`npx wrangler dev` runs the Worker and the Durable Object locally against the real Edgegap API. Put the token in `.dev.vars` (`EDGEGAP_API_TOKEN=...`, gitignored), written from the environment.
- Edgegap can't reach localhost, so the Durable Object sends no webhook URLs and polls the status instead.
- `RESULTS_URL` is left empty, so results aren't posted.

Clients point at `http://127.0.0.1:8787`.
