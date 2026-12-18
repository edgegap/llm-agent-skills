---
name: edgegap-cloudflare-workers
description: 'Cloudflare Workers + Edgegap: keep a game''s lobby, queue, matchmaking or leaderboard on Cloudflare Workers and Durable Objects, and run each match on an Edgegap dedicated server (the Godot, Unity, Unreal, Defold or Node build as is), with players connecting straight to it over UDP or WebSocket. Ships a Worker + SQLite Durable Object lobby verified end to end (queue, match forming, Deploy API call with every player''s location, ready/terminated webhooks with a status fallback, per-player join tokens, results) and a Godot client. Use when a game on Cloudflare needs multiplayer servers; when someone asks about running a match or game server on a Durable Object, Inbound UDP for Workers or Spectrum for games; when Durable Object rooms run short on CPU, memory, restarts or placement; when an engine server would have to be ported to JavaScript; or when a Worker should start Edgegap servers. A Node game server with no Cloudflare backend: edgegap-threejs.'
metadata:
  version: "0.1.0"
---

# Cloudflare Workers lobby + Edgegap match servers

Goal: players press **Find Match** in the game, a Cloudflare Worker queues them in a Durable Object, the Durable Object asks Edgegap for a match server placed for **all** of them, and every client connects **directly** to that server. The server checks each player's join token, plays the match, posts the results back to the Durable Object and stops itself. Done means that loop ran with real clients on a deployed Worker, not that the code typechecks.

Where this comes from: [netcode-sample-godot-cloudflare-workers](https://github.com/edgegap/netcode-sample-godot-cloudflare-workers) (Ember Rush, Godot 4.7.2, ENet over UDP). On 2026-12-18 two headless clients ran the whole loop against the deployed Worker:
1. Queue, match formed.
2. The Durable Object deployed with both players' IPs. The ready webhook came 4.7 s later, from Toronto.
3. Both clients joined over UDP with their join tokens and played a 60 s round.
4. The results were stored in the Durable Object, and the server stopped itself.
5. The terminated webhook closed the match.

A client with a wrong token was disconnected and received no game state. `assets/worker/` is that sample's Worker with the game name taken out; `assets/godot/cloudflare_lobby.gd` is its lobby client.

## Why the match runs on Edgegap, not in the Worker

Read `references/architecture.md` when the developer is weighing a Durable Object per match. In short:
- A Worker can receive UDP (Spectrum, Inbound UDP for Workers, public beta since 2026-12-16), but it can't send UDP onward. So the Worker can't relay match traffic to an engine server.
- An engine's headless server would have to be rewritten in JavaScript to run in a Durable Object.
- Edgegap runs the build as is, starts it on demand (no idle fleet, like a Durable Object), and places it with every player's location.

So Cloudflare keeps what it does well (lobby, accounts, queues, leaderboards, static hosting), and the match goes to Edgegap.

## How to work

- **Be the engineer.** Write the Worker and the game code, run `wrangler`, Godot/Unity/Unreal exports, Docker and the Edgegap MCP or API. Hand the developer only browser sign-ins (`wrangler login`, Edgegap), secrets and playtesting.
- **Secrets.** The Edgegap API token goes only into the Worker as a secret (`wrangler secret put EDGEGAP_API_TOKEN`), piped from the environment, never printed, never in `wrangler.jsonc`, `.dev.vars` committed to git, the client or the game server. The edgegap skill's [agent rules](../edgegap/references/agent-rules.md) apply to everything you do on the account.
- **One layer at a time**, with a check each: game server locally → container → Edgegap app version → Worker deployed → two clients end to end.
- **Money.** Each match is a billed deployment. Stop what you started; the server's self-stop and the version's max duration are the backstops.

## Phase 0: Read the project

- Cloudflare side: `wrangler.jsonc` / `wrangler.toml`, existing Durable Objects (`durable_objects.bindings`, `migrations`), how players sign in, whether a lobby or queue already exists. Reuse it: the Durable Object in `assets/worker/src/lobby.ts` can be merged into an existing class.
- Game server: engine and how it starts a server today (Godot `ENetMultiplayerPeer` / `WebSocketMultiplayerPeer`, Unity NGO/Mirror/FishNet, Unreal, Defold, Node). Host/client or peer-to-peer games need a dedicated-server path first: the engine skill does that.
- Clients: desktop/mobile (UDP is fine) or browser (WebSocket with `wss://`).

Ask only what you couldn't read: players per match, platforms, and which Cloudflare and Edgegap accounts to use.

## Phase 1: The match server on Edgegap

Follow the engine skill to make the server dedicated, containerized and deployed once by hand: `edgegap-godot`, `edgegap-unity` (`edgegap-ngo`, `edgegap-fishnet`, `edgegap-purrnet`), `edgegap-unreal`, or `edgegap-threejs` / `edgegap-html5` for a Node server. Then add the lobby contract (`references/engine-servers.md`):
1. Read `JOIN_TOKENS` (JSON `[{"t": token, "n": name}]`, a hidden env var the lobby sets). Count a peer as a player only after its first message carries a token from that list. Disconnect it otherwise, and send it nothing before that.
2. Start the match when every token holder is in (or after a short grace), and stop through `ARBITRIUM_DELETE_URL` when it ends.
3. Post `{"scores": [...]}` to `RESULTS_URL` with `Authorization: Bearer $RESULTS_TOKEN`.

App version: the engine's port named `gameport`, `UDP` for native clients or `WS` with TLS Upgrade for browsers. Use `restart_policy` `never` (one match per deployment) and a max duration as a backstop. The sample's `scripts/edgegap-setup.py` shows the API calls: registry, short-lived push login, app, version.

✅ Check: a container run with `-e 'JOIN_TOKENS=[{"t":"a","n":"A"},{"t":"b","n":"B"}]'`; two clients with tokens `a` and `b` play; a third with a wrong token is disconnected.

## Phase 2: The lobby on Cloudflare

Read `references/lobby-worker.md`. Copy `assets/worker/` (or merge `src/lobby.ts` into the existing Worker), then:
1. `wrangler.jsonc`: `EDGEGAP_APP`, `EDGEGAP_VERSION` (the pinned app version), `MATCH_MIN_PLAYERS`, `MATCH_MAX_PLAYERS`, `FILL_WAIT_SECONDS`. The Durable Object is SQLite-backed (`new_sqlite_classes`), which Workers Free covers.
2. Node.js 22.19 or newer for wrangler 4. `npm install`, `npx tsc`, `npx wrangler login` (the developer approves in the browser), `npx wrangler deploy`, then `printf '%s' "$EDGEGAP_API_TOKEN" | npx wrangler secret put EDGEGAP_API_TOKEN`.
3. A first `workers.dev` subdomain can take a couple of minutes to get its certificate: poll `curl https://<worker>/` until it answers before testing clients.

✅ Check: `curl -X POST https://<worker>/api/queue -d '{"name":"t"}'` returns a ticket; `npx wrangler tail` shows `match ... formed`, `deploying request_id=...`, then the ready webhook.

## Phase 3: The client

Godot: copy `assets/godot/cloudflare_lobby.gd` (`CloudflareLobby`): `find_match(name)`, then `match_found(server, join_token)`. Other engines call the same three endpoints (`references/engine-servers.md` has the contract):
1. `POST /api/queue` `{name}` returns `{ticket_id, ticket_secret}`.
2. `GET /api/tickets/:id` with `X-Ticket-Secret`, every 1–2 s. The answer moves from `queued` to `matched` to `ready`, then holds `server` (`ip`, `host`, `port`, `location`) and `join_token`.
3. Connect to `server.ip:server.port` (UDP) or `wss://server.host:server.port` (WebSocket). Retry for up to a minute (Ready means the container started, not that the engine finished loading). Send the join token as the first message. Stop retrying once the server answered: being dropped after that means the token was refused.

✅ Check: two clients press Find Match, land on one server, play, and see results; `GET /api/leaderboard` lists them; `edgegap_list_deployments` shows nothing left running.

## Phase 4: Hand-off

Tell the developer:
- what runs where: the Worker URL, the app and version, and which account holds each;
- how to ship a new server build: new tag, new version, change `EDGEGAP_VERSION`, then `wrangler deploy`;
- the knobs: match size, fill wait, ticket time-out;
- next steps: sign-in before queueing (the Worker already sees the request), parties, skill-based queues in the Durable Object, a staging Worker.

## Reference files

- `references/architecture.md`: what stays on Cloudflare and what goes on Edgegap, Inbound UDP for Workers in detail, when a Durable Object alone is enough.
- `references/lobby-worker.md`: the Worker's API, the Durable Object's tables and alarm loop, the Edgegap calls (deploy without duplicates, webhooks, status fallback), player location, local dev, configuration.
- `references/engine-servers.md`: the server and client contract per engine (Godot code, Unity, Unreal, Defold, Node), transports and ports.
- `references/troubleshooting.md`: symptom → cause → fix.
- `assets/worker/`: `wrangler.jsonc`, `package.json`, `tsconfig.json`, `src/index.ts` (routes), `src/lobby.ts` (`Lobby` Durable Object), `src/edgegap.ts` (Deploy API client).
- `assets/godot/cloudflare_lobby.gd`: the Godot lobby client.

Related: `edgegap-deployments-api` (the API rules this Worker follows), `edgegap-matchmaking` (when Edgegap's hosted matchmaker fits better than a custom queue), `edgegap-godot` and the other engine skills (the server build).
