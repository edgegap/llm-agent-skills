# Engine servers and clients for the Cloudflare lobby

The Worker and the Edgegap flow are engine-agnostic. Per engine only two pieces change: the match server in the container, and the client's three lobby calls.

Contents
1. The server contract
2. Godot (verified)
3. Unity, Unreal, Defold, Node and others
4. The client contract
5. Transports and app version ports

## 1. The server contract

Environment the lobby sets on each deployment:

| Variable | Hidden | Use |
|---|---|---|
| `MATCH_ID` | no | Logs, results |
| `JOIN_TOKENS` | yes | JSON `[{"t": "<token>", "n": "<name>"}]`, one per matched player |
| `RESULTS_URL` | no | `POST` the results here (empty in local dev) |
| `RESULTS_TOKEN` | yes | `Authorization: Bearer <token>` on that POST |
| `EDGEGAP_START_GRACE` | no | Seconds to wait for missing players (Godot template) |

Edgegap injects `ARBITRIUM_REQUEST_ID`, `ARBITRIUM_DELETE_URL` and `ARBITRIUM_DELETE_TOKEN` (self-stop), and `ARBITRIUM_PORT_GAMEPORT_*`.

The server must:
1. Accept a connection, and count it as a player only when its first message carries a token from `JOIN_TOKENS` that no other peer used. Otherwise disconnect it, and send it nothing before that.
2. Start the match once every token is in, or after the start grace.
3. Send snapshots only to admitted players.
4. At the end, `POST RESULTS_URL` with `{"scores": [{"name": ..., "score": ...}]}`. Winners are derived from the highest score. Then self-stop: `DELETE $ARBITRIUM_DELETE_URL` with `Authorization: $ARBITRIUM_DELETE_TOKEN` (raw, no prefix).
5. Self-stop as well when nobody joins within a couple of minutes, or everyone leaves.

## 2. Godot (verified)

Use `edgegap-godot`'s `EdgegapServer` autoload for the lifecycle. Then, in the sample:
- `count_registered_only = true`, and `EdgegapServer.player_registered(peer)` is called only after the token check;
- `EdgegapServer.expected_players = <tokens>` is set right after `host()`.

The join check, from the sample's `game/arena.gd`:

```gdscript
@rpc("any_peer", "call_remote", "reliable")
func hello(join_token: String, player_name: String) -> void:
	var peer := multiplayer.get_remote_sender_id()
	if not _join_tokens.is_empty():                       # empty only in local tests
		if not _join_tokens.has(join_token) or _used_tokens.has(join_token):
			multiplayer.multiplayer_peer.disconnect_peer(peer)
			return
		_used_tokens[join_token] = peer
		player_name = _join_tokens[join_token]            # the name the lobby queued
	players[peer] = {...}
	EdgegapServer.player_registered(peer)
```

Send snapshots with `rpc_id` to each admitted player, not `rpc()` to every peer. Otherwise a peer that hasn't sent its token yet, or is being kicked, gets game state, and ENet logs `Unable to send packet on channel`. On the client, connect, then call `arena.hello.rpc_id(1, join_token, name)` from `connected_to_server`. Results go out through an `HTTPRequest` to `RESULTS_URL`.

Build with the Edgegap Godot plugin (preset `Edgegap Linux Server`, the plugin's Dockerfile). The app version takes port 7777/UDP for ENet.

## 3. Unity, Unreal, Defold, Node and others

| Engine | Server build | Join check hook | Results POST |
|---|---|---|---|
| Unity (NGO) | Linux Dedicated Server (`edgegap-unity` / `edgegap-ngo`) | `NetworkManager.ConnectionApprovalCallback`: the token travels in `ConnectionData` | `UnityWebRequest.Post` |
| Unity (Mirror, FishNet, PurrNet) | same, netcode skill | Mirror: a custom `NetworkAuthenticator`; FishNet: an `Authenticator` | `UnityWebRequest` |
| Unreal Engine | Linux server target (`edgegap-unreal`) | `AGameModeBase::PreLogin`: read the token from the login `Options` (`?token=...` on the client's `open` URL) | `FHttpModule` |
| Defold | Headless Linux bundle (`dmengine_headless`), or the game's own server | first message on the socket | `http.request` |
| Node.js | `edgegap-threejs` / `edgegap-html5` server | first WebSocket message | `fetch` |
| Custom C++/Rust/Go | any Linux binary in an image (`edgegap-containerize`) | first packet | any HTTP client |

Each engine skill covers the build, the Dockerfile, the app version and its own self-stop code. Add only the token check and the results POST.

## 4. The client contract

```
POST {LOBBY}/api/queue                {"name": "Ash"}          → 201 {"ticket_id", "ticket_secret"}
GET  {LOBBY}/api/tickets/{ticket_id}  X-Ticket-Secret: ...     → {"status": "queued", "queued": 1}
                                                               → {"status": "matched", "match_id": ...}
                                                               → {"status": "ready", "server": {"ip", "host", "port", "location", "request_id"}, "join_token": "..."}
DELETE {LOBBY}/api/tickets/{ticket_id}                         → 204 (cancel while queued)
```

Then:
1. Connect, retrying every second for up to 60 s while the engine loads.
2. Send the join token first.
3. Stop retrying once the server answered: a drop after that means the token was refused.

The Godot client is `assets/godot/cloudflare_lobby.gd`: `find_match(name)`, `cancel()`, and the signals `status_changed`, `match_found(server, join_token)` and `failed(reason)`.

## 5. Transports and app version ports

| Clients | Port on the app version | Client connects to |
|---|---|---|
| Native (desktop, mobile, console), UDP netcode | `gameport`, `UDP` | `server.ip:server.port` |
| Browser (web export, WebGL, JS) | `gameport`, `WS`, TLS Upgrade on | `wss://server.host:server.port` |
| Native over TCP/WebSocket | `gameport`, `TCP` or `WS` | `server.ip:server.port` |

The lobby returns both `host` (the deployment FQDN) and `ip`, so one Worker serves either kind of client.
