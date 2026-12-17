# Troubleshooting

| Symptom | Cause → fix |
|---|---|
| Deployment errors right away, "image pull" / 424 | No registry login on the version (`registry_credentials_set: false`) or wrong tag. Create a new version without `registry_username`/`registry_token` so the tool sends `registry_profile: "Edgegap"`; `edgegap_list_registry_tags` for the tag. |
| Container exits at once, log says `Set GAME to one of...` | The version lacks the `GAME` env var (several-games image). |
| Browser: `WebSocket connection to 'wss://...' failed` once, then works | Fresh deployment not accepting yet. Expected: `net.js` retries. If it never works: port not WS + TLS Upgrade, or connecting by IP instead of FQDN (certificate mismatch). |
| Browser: mixed content / `ws://` blocked | `https` page with `ws://`. Use the `wss://<fqdn>:<external>` from the assignment; TLS Upgrade must be on. |
| Browser console: CORS error on `/groups` or `/monitor` | Page origin missing from `allowed_cors_origins` (scheme + host + port, no trailing slash). Edit the matchmaker config. |
| `/groups` → 401 | Wrong matchmaker Auth Token in `config.js` (the SDK sends it raw; never add a `Bearer`/`token ` prefix). |
| `/groups` → 400 | `profile` doesn't exist in the config, or attributes don't match the profile's rules. |
| `/groups` → 429 | Rate limit on bursts. The SDK retries with backoff; space out test players. |
| Browser: `Failed to resolve module specifier "@edgegap/sdk"` | The page's import map lacks the `@edgegap/sdk` entry (`client.md` §1), or a bundled project imports `matchmaking` from `@edgegap/sdk` (npm: `GroupAgent` from `@edgegap/sdk/matchmaking`). |
| Server log: `Edgegap Env | Missing variables ...` | Harmless. SDK 1.2.0 lists the private beacon variables only when `ARBITRIUM_BEACON_ENABLED` is `true`; on a local `docker run` with only `ARBITRIUM_REQUEST_ID` it lists the other `ARBITRIUM_*` variables (SDK 1.1.0 also listed the four beacon ones on Edgegap). Worry only if `ARBITRIUM_DELETE_URL`/`TOKEN` or `ARBITRIUM_PORTS_MAPPING` are listed on Edgegap. |
| Stuck `SEARCHING` | Not enough players for `min_team_size` × `team_count`. One-team profiles: add the 20 s expansion to 1. Team profiles: start at `min_team_size: 1` (expansions didn't trigger a partial team match, see `deploy.md` §4). |
| `MATCH_FOUND` ↔ `SEARCHING` flapping | Deployments can't start (free tier: one deployment at a time; a leftover test deployment blocks it), or the version can't pull. |
| Players of one test land on different servers | Stale `SEARCHING` tickets from an earlier run. `GET /inspect/tickets`; wait for expiry or restart the matchmaker. |
| Server waits 15 s before the countdown | A matched player never connected (closed tab); expected. With all players in, the countdown starts at once. |
| Deployment keeps running after the match | No self-stop: check the log for `self-stop: ...` and `self-stop request: HTTP 200`. Missing `ARBITRIUM_DELETE_URL` means it isn't on Edgegap. Node not PID 1 (an `sh -c` or `npm start` CMD) also loses SIGTERM. |
| Deployment keeps running minutes after the players closed their tabs | A closed or backgrounded tab (often on a phone) can keep its WebSocket open, so the room never looks empty. Set `IDLE_TIMEOUT_S=75` on the version (with the `net.js` heartbeat): silent clients are disconnected, then `EMPTY_TIMEOUT_S` stops the server (`server.md` §3). |
| Players are dropped with "away too long" while still in the game, then the server stops | `IDLE_TIMEOUT_S` without the client heartbeat: a hidden tab sends no input, so it looks idle. Use the template `net.js` (heartbeat every 5 s from a timer) or send `{t:"ping"}` yourself, and keep the timeout at 75 s or more. |
| A test says the deployment stopped, but it still runs | One failed request through the TLS proxy is not a stop: `tools/e2e.mjs` waits for three failures in a row. Confirm with `edgegap_get_deployment` (`TERMINATED`). |
| Deployment of a match nobody joined lingers ~2 min | `FIRST_JOIN_TIMEOUT_S` (120). Lower it if clients connect fast. |
| Teams wrong in a team game | The client didn't send its ticket ID in `hello`, so the server balanced teams itself. Check `welcome.team` and the log line `join #.. ticket=.. team=..`. |
| Movement jerky | Rendering snapshots directly. Ease toward them every frame (`client.md` §3) and keep `sendHz` ≥ 15. |
| Rounds never end with bots | Bots too good: shorter look-ahead, randomness, sudden death, end the round when every human is out (`server.md` §5). |
| A test match ends in about a minute, deployment gone | Not a crash: idle test clients (browser tabs nobody plays, headless players with a `makeInput` that doesn't play) let the bots reach the score limit. The tab shows "Match finished". Give headless players real inputs (`server.md` §9) and play the tabs, or raise the score limit for the test. |
| Browser automation: a solo or local game never advances, `requestAnimationFrame` never fires | The automated tab is hidden or in the background, and browsers pause animation frames there. Networked play still runs (state arrives over the WebSocket), but anything advanced per frame stops. Bring the tab to the front, or expose a test hook (`window.__game.tick(dt)`) that runs one frame, and drive it from the test. |
| `gh api .../pages` → 422 "plan does not support GitHub Pages" | Private repo on a free GitHub plan. Make the repo public after a secret scan, or host the page elsewhere (`deploy.md` §5). |
| `edgegap_get_registry_credentials` returns `manual_steps_required` | An MCP server older than 0.26.0. The developer issues a short-lived login with their token (`POST /v3/container-registry/short-lived-credentials`, then `docker login --password-stdin`, delete it after the push), or uses the dashboard's Container Registry login; don't retry the tool. |
| `edgegap_get_registry_credentials`: no registry | Call `edgegap_create_registry` once, then ask for the login again. |
