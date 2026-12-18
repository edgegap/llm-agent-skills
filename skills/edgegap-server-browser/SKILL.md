---
name: edgegap-server-browser
description: 'Let players browse and pick a game server on Edgegap with its hosted Server Browser, any engine: set the server browser up through the Edgegap MCP (templates, dry run, create, start, URL and tokens), make each game server register, keep itself alive, publish its slots and seats and confirm players, make clients list and filter servers and reserve seats, and keep servers ready ahead of demand with scaling policies. Use for "server list", "let players pick a server", "persistent or always-on servers players can join", "seat reservations", "join a running server by mode or map", "keep N servers warm", or server browser config, token and scaling policy questions. Matchmaking (players are grouped and sent to a server they did not pick) is edgegap-matchmaking.'
metadata:
  version: "0.2.2"
---

# Server browser for games on Edgegap

A server browser lists running game servers so players can pick one, reserve a seat and join. Edgegap hosts it: the developer creates one, game servers register themselves on it, and clients read the list. It does not start servers by itself, except through scaling policies (step 5). Done means a server browser runs, every game server registers and stays listed while it runs, clients list servers and reserve seats, and nothing billed runs without a reason.

Three words that are easy to mix up:

- **Deployment**: a running game server on Edgegap. It is billed while it runs.
- **Server instance**: a deployment's listing on the server browser. A record, free; deleting it doesn't stop the deployment.
- **Slot** and **seat**: a listing holds slots (a team, a lobby), each with a number of seats.

When you act on Edgegap yourself, follow the `edgegap` skill's [references/agent-rules.md](../edgegap/references/agent-rules.md). Feature reference: https://docs.edgegap.com/learn/server-browser.

## Step 1: server browser or matchmaker

| The game | Use |
|---|---|
| Players pick a server from a list (mode, map, region, players online) | server browser |
| Servers outlive a match (persistent worlds, always-on lobbies, drop-in co-op) | server browser |
| Players press Play and get grouped by rules (teams, skill, latency) | `edgegap-matchmaking` |
| Players join a running match only through Play | `edgegap-matchmaking` (backfill) |

Ask when the game would fit both: the two are separate services, and a game rarely needs both for the same mode.

## Step 2: set it up

1. `edgegap_list_server_browser_templates` lists Edgegap's templates, each with its `service_version` and the placeholders to fill. Pick the one closest to the game and set:
   - `server_instances.indices`: the metadata fields clients filter or sort on, with their type (`string`, `int`, ...). A field left out is stored but can't be filtered on.
   - `server_instances.expiration_period`: how long a listing survives without a keep-alive (the templates use `15s` to `1m`).
   - `seat_reservations.expiration_period`: how long a reserved seat waits for the player to connect.
2. Check it with `edgegap_create_server_browser` and `dry_run: true`. Edgegap validates the config and returns its warnings; nothing is created.
3. Ask first, then `edgegap_create_server_browser` (created stopped), `edgegap_start_server_browser`, and `edgegap_get_server_browser` until it is `running`. The free tier stops on its own (`auto_stop_at`) and caps how many servers can be listed at once.
4. `edgegap_get_server_browser_access` returns the URL and two tokens. The **client token** may ship in game clients. The **server token** goes only to game servers: anyone holding it can list, change or delete every server. Neither is the Edgegap API token.
5. `edgegap_get_server_browser_openapi` returns the exact routes and shapes this server browser serves. Read it before writing client or server calls instead of guessing them. Without the MCP: `GET /v3/managed-services/server-browser/instances/<id>/openapi` with the API token (the instance URL serves no `/swagger/v1/swagger.json`).

A config change needs `edgegap_stop_server_browser`, `edgegap_update_server_browser`, then `edgegap_start_server_browser`. Stopping and restarting drop every listing and reservation (servers must register again), so ask first; without `confirm: true` they only preview. Without the MCP, the same calls are on the API: `POST /v3/managed-services/server-browser/instances` (`"tier": "free"`, `"location": null`, `"service_version": "1.3.1"`, `config`), `/start`, then `/access` for `url`, `client_token` and `server_token`; stop before `DELETE`. Free tier: 3 server browsers per organization, stopped ones included. [sdk-js-sessions-matchmaker-server-browser](https://github.com/edgegap/sdk-js-sessions-matchmaker-server-browser) has a `scripts/edgegap-setup.mjs` that does it idempotently; for a Unity game server, [netcode-game-sample-unity-ngo-mr-tabletop](https://github.com/edgegap/netcode-game-sample-unity-ngo-mr-tabletop)'s `scripts/edgegap-setup.mjs` creates the server browser, puts its URL and server token on the app version, then creates the matchmaker. The dashboard is the manual alternative.

## Step 3: the game server registers itself

Pass the server browser URL and the server token to the deployment as environment variables, hidden (`is_hidden: true` on the app version or the deployment), never baked into the image. Then the server, once it accepts connections:

```
POST /server-instances           request_id, server (fqdn, public_ip, ports, location), slots, metadata
  -> POST /server-instances/{request_id}/keep-alive     well before expires_at, every few seconds
  -> PATCH  /server-instances/{request_id}/slots/{slot}  when seats or slot metadata change
  -> POST /server-instances/{request_id}/reservations/confirm   user_ids of players who connected
  -> DELETE /server-instances/{request_id}               on shutdown, before the process exits
```

- Use the deployment's own values: `request_id` from `ARBITRIUM_REQUEST_ID`, `fqdn` is `<ARBITRIUM_REQUEST_ID>.pr.edgegap.net`, `public_ip` from `ARBITRIUM_PUBLIC_IP`, external ports from the port mapping.
- Keep-alive is what keeps the listing: a server that misses it past `expiration_period` disappears from the list while it still runs, and players can't find it.
- Confirm a player when they connect. The response lists `accepted_user_ids`, `expired_user_ids` (the reservation timed out: free the seat or refuse them) and `unknown_user_ids` (no reservation: refuse them if seats must be reserved).
- Delete the listing when the server stops, including on SIGTERM, or players reserve seats on a dead server until the listing expires.

## Step 4: the client lists, reserves and connects

```
GET /locations/beacons                    ping them, to sort or filter by latency
  -> GET /server-instances?$filter=...&$orderby=...&cursor=...
  -> POST /server-instances/{request_id}/slots/{slot}/reservations   users: [{user_id}]
     or POST /server-instances/reservations (auto-assign: the fullest slot that fits, 409 when none)
  -> connect to server.fqdn and the external game port, send user_id
```

- Filters work on `request_id`, `created_at`, `updated_at`, seat totals (`total_joinable_seats`, `max_available_seats_per_slot`, ...) and the `metadata.<field>` declared in `indices`, e.g. `metadata.mode eq 'ctf' and total_joinable_seats ge 2`.
- Reserve seats for a whole party in one request: either every member gets a seat in the slot, or the request fails with 409.
- Lists are paged with `cursor`: follow `next_cursor`, don't assume one page holds every server.
- Clients use the client token only.

Unity: the Edgegap Unity SDK ([sdk-unity-sessions-matchmaker-server-browser](https://github.com/edgegap/sdk-unity-sessions-matchmaker-server-browser)) has a `ServerBrowser` module with a `ServerAgent` for the server and a `ClientAgent` for clients: prefer it over hand-written calls. Other engines call the routes over HTTP, with the shapes from step 2.5.

## Step 5: keep servers ready (scaling policies)

A scaling policy keeps a minimum number of listed servers matching a filter, and deploys more when there are fewer, so players never see an empty list or wait for a server to boot. The server token manages policies (`/scaling-policies`): a `name`, a `filter` on server instances, a `deployment_request` (application, version, players' locations, environment variables) and `minimum_active_instances`. Only `active` policies deploy; `draft` and `archived` don't.

- **Every server the policy keeps is a billed deployment**, running whether players come or not. Ask the developer for the number, and start low.
- The policy counts the listings that match its filter. Give the deployment request the metadata the server registers with (for example a `POLICY_NAME` environment variable the server copies into `metadata.policy_name`), and make the filter match it.
- **A server that never registers, or registers with metadata the filter doesn't match, makes the policy deploy again** after each registration period, and the earlier deployments keep running. Test one server's registration by hand before activating a policy, and watch the deployment count right after.
- Pass the server browser URL and server token in `deployment_request.environment_variables` with `is_hidden: true`.

## What was verified

The routes, token rules, expirations and scaling policy behaviour come from the server browser's OpenAPI document and Edgegap's templates. The flow has been run end to end on Edgegap with [netcode-game-sample-unity-ngo-mr-tabletop](https://github.com/edgegap/netcode-game-sample-unity-ngo-mr-tabletop): its setup script created and started the server browser through the API, put its URL and server token on the app version, and four clients created a room, joined by code, joined from the room list and used Quick Join. Check the routes for the developer's instance with `edgegap_get_server_browser_openapi`.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| A running server isn't in the list | it never registered, or its keep-alive stopped past `expiration_period` |
| `Field '...' is not searchable.` on a filter | the field isn't in `server_instances.indices` |
| 409 `Not enough available seats in the slot.` | the slot can't seat the whole party; list again or auto-assign |
| Players reach a server that is gone | the server didn't delete its listing on shutdown |
| Deployments keep piling up | an active scaling policy whose servers never register or don't match its filter |
| Registration refused with "Free tier limit reached" | the free tier's listing cap: delete stale listings or move to a paid tier |
| 401 or 403 from a client | no `Authorization` header, or a client calling a server-only route (register, keep-alive, confirm, policies) |
