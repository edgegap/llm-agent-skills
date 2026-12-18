# Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Wrangler requires at least Node.js v22.19.0` | Older Node | Install Node 22.19+ (or a portable Node 24) and put it first on `PATH` for wrangler |
| Client's first request fails with HTTP code 0; `curl` hangs in the TLS handshake | The account's first `workers.dev` subdomain has no certificate yet | Wait: poll `curl https://<worker>/` (about 2 minutes in the verified run) |
| `POST /api/queue` answers 400 `no client location` | No public IPv4 and no `request.cf` geolocation (some local setups) | Run through the deployed Worker, or set a test location in `playerFrom()` |
| Ticket stays `matched`, `wrangler tail` shows `deploy retry status=422` | No capacity for those players, or vCPU/memory above the tier | The Durable Object retries 4 times; check the app version's resources |
| `deploy failed (400)` | `EDGEGAP_APP` / `EDGEGAP_VERSION` don't exist, or the body was refused | Fix the vars in `wrangler.jsonc` and `wrangler deploy` |
| `deploy failed (401)` | Secret missing, or stored with a `token ` prefix | `wrangler secret put EDGEGAP_API_TOKEN` with the bare token |
| Ticket stays `matched` in `wrangler dev` | Webhooks can't reach localhost | Expected: the Durable Object polls the status instead; ready arrives within a few seconds of the deployment |
| Clients get `ready` but can't connect for a while | The container is up but the engine is still loading | Clients retry for up to 60 s |
| Server log shows `rejected peer` for a real player | The client sent no token, an old one, or someone else's | Send `join_token` from this ticket as the first message, once per player |
| ENet `Unable to send packet on channel 0, max channels: 0` | Broadcasting with `rpc()` to peers not yet admitted, or being kicked | `rpc_id` to admitted players only |
| Results never reach the leaderboard | `RESULTS_URL` empty (dev), or a token mismatch | Deploy the Worker publicly; check the server log line for the POST's HTTP status |
| A deployment runs with no players | Clients gave up, or the server has no self-stop | Self-stop on no-join and empty timers; `max_duration` on the version as a backstop |
| Git Bash turns `/v1/app` into `C:/Program Files/Git/v1/app` in scripts | MSYS path conversion | `MSYS_NO_PATHCONV=1`, or call the API from Python/Node |
| `POST /v1/app` answers 400 `'image' is a required property` | The API wants the field even when unused | Send `"image": ""` |
