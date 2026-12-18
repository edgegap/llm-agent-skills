# Architecture: Cloudflare control plane, Edgegap match servers

Contents
1. The split
2. Inbound UDP for Workers, in detail
3. When a Durable Object per match is enough
4. Why not relay match traffic through the Worker

## 1. The split

| Concern | Where | Why |
|---|---|---|
| Sign-in, profiles, queue, parties, match forming | Worker + Durable Object | Stateful, cheap, close to players, already part of a Cloudflare app |
| Leaderboard, match history | Durable Object SQLite (or D1) | The match server posts results with a per-match token |
| Static site, web build, downloads | Pages / Workers static assets | Unchanged |
| The match itself (simulation, physics, authority) | Edgegap deployment, one per match | The engine's headless build runs as is, placed with every player's location, started on demand and stopped by itself |
| Game traffic | Client ↔ Edgegap server directly | UDP (native) or `wss://` (browser), no extra hop |

Flow: queue → Durable Object forms a match → `POST /v2/deployments` with each player's location, join tokens and webhook URLs → ready webhook → each client reads `ip:port` and its join token from its ticket → connects → server posts results → self-stop → terminated webhook.

Both sides start on demand: a Durable Object wakes when the first player queues, and an Edgegap server starts when a match forms. Neither keeps an idle fleet.

## 2. Inbound UDP for Workers, in detail

Public beta since 2026-12-16 ([changelog](https://developers.cloudflare.com/changelog/post/2026-12-16-inbound-udp/), [connect handler](https://developers.cloudflare.com/workers/runtime-apis/handlers/connect/), [Spectrum to a Worker](https://developers.cloudflare.com/spectrum/how-to/route-traffic-to-a-worker/)). A Spectrum UDP application can use a Worker as its origin:
- `connect()` runs once per flow (client IP + source port), and each `socket.readable` chunk is one datagram.
- The Worker passes payload bytes to a Durable Object over RPC. The UDP socket itself can't be passed to the Durable Object.
- Replies go back only on the inbound flow. There is no outbound UDP.
- Plans: Pro and Business zones get one UDP and one TCP Worker-origin app per zone, each on a single port. Enterprise zones need the Spectrum Enterprise add-on with UDP.
- Spectrum drops fragmented UDP packets: keep payloads under ~1,200 bytes. It does no TLS/DTLS on UDP.
- Flows end after an idle timeout, and a NAT rebind starts a new flow: put a room or session ID in every packet.

A Cloudflare engineer's post on running each match as a Durable Object ([blog](https://blog.davebuilds.net/why-your-next-game-server-could-be-a-durable-object/), personal views) adds:
- each room runs on one thread, and rooms share an isolate's 128 MB;
- a room can restart mid-game, so state must be saved and players brought back;
- placement follows the first lookup, plus a best-effort location hint;
- an engine's headless build is "a port, not a configuration change".

## 3. When a Durable Object per match is enough

A Durable Object room suits small, turn-based or light real-time JavaScript games in one region, where a restart mid-game is acceptable. Recommend Edgegap for the match when any of these hold:
- the server is an engine build (Godot, Unity, Unreal, Defold) or another native binary;
- the simulation is heavy: physics, many entities, a fast tick;
- players in one match come from different regions, so placement must weigh all of them;
- the match must not restart, as in competitive or ranked play;
- the game wants UDP without Spectrum plan limits, or more than one port.

A game can start with Durable Object rooms and move only the match to Edgegap later: the lobby code stays.

## 4. Why not relay match traffic through the Worker

Without outbound UDP, a Worker can't forward client datagrams to an Edgegap server. Carrying them over the Worker's outbound TCP or WebSocket instead would add a hop and bring back TCP's head-of-line delays, which UDP was chosen to avoid. Clients connect to the Edgegap server directly, and the join token gives the same "only matched players" guarantee a proxy would.
