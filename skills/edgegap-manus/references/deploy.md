# Image, Edgegap app version, matchmaker

Contents
1. Acting on Edgegap from Manus or another agent
2. Building and pushing the image
3. App and app version
4. A test deployment
5. The matchmaker
6. Shipping a new server build

## 1. Acting on Edgegap from Manus or another agent

The game's own code never calls the Edgegap API: the backend talks only to the matchmaker, and the server only to its self-stop URL. Edgegap access is needed only for setup, by whoever does it:
- **Claude Code, Cursor, Codex, claude.ai and other MCP clients**: the hosted Edgegap MCP server (`https://mcp.edgegap.com/mcp`) gives you `edgegap_*` tools; the developer signs in with their Edgegap account when the client asks, and no API token is pasted. (`npx @edgegap/mcp` runs it locally on an API token instead.) Check with `edgegap_list_apps`.
- **Manus**: if the workspace has a custom MCP connector for Edgegap (URL `https://mcp.edgegap.com/mcp`, signed in with Edgegap), use it. Otherwise guide the developer through the dashboard (https://app.edgegap.com) step by step and ask them to paste back non-secret results: app and version names, the deployment URL and external port, log lines. Don't ask for the API token to call the API from the Manus sandbox, and never store it in the project.

## 2. Building and pushing the image

The image must be `linux/amd64`.

**GitHub Actions (default for Manus projects).** Manus syncs the project to a GitHub repository (Manus → GitHub integration; the sync breaks if the repository is renamed or moved on GitHub). Then:
1. GitHub repository → Settings → Secrets and variables → Actions: secret `EDGEGAP_API_TOKEN` (an Edgegap API token; the value starts with `token `). The developer types it into GitHub; it never goes through chat.
2. Copy `assets/github/edgegap-game-server.yml` to `.github/workflows/` and set `IMAGE` to the image name. Each push that touches `game-server/` asks the API for the registry (`POST /v3/container-registry`) and a short-lived push login (`POST /v3/container-registry/short-lived-credentials`), pushes `registry.edgegap.com/<project>/<image>:<YYYYMMDD-HHMM>`, deletes the login, and shows the tag in the run summary.

**Docker on the developer's machine**, with a login from `edgegap_get_registry_credentials` that works for 24 hours (delete it with `edgegap_delete_registry_credentials` after the push):
```bash
printf '%s' "$EDGEGAP_REGISTRY_TOKEN" | docker login registry.edgegap.com -u '<username>' --password-stdin
docker build --platform linux/amd64 -t registry.edgegap.com/<project>/<image>:<tag> game-server
docker push registry.edgegap.com/<project>/<image>:<tag>
```

Never `latest`: a version must point at an exact build.

## 3. App and app version

Create the application once (e.g. `my-game`), then one version per server build (MCP `edgegap_create_app` / `edgegap_create_app_version`, or dashboard → Applications):

| Field | Value |
|---|---|
| Image | `registry.edgegap.com` / `<project>/<image>` / `<tag>` |
| Registry login | none for registry.edgegap.com: leave it out and `edgegap_create_app_version` sends `registry_profile: "Edgegap"` (MCP 0.17.0+); check `registry_credentials_set: true`. Pushes use short-lived logins that are deleted afterwards |
| vCPU / memory | 0.25 vCPU (256 units) / 512 MB to start; raise if the tick loop lags |
| Port | `7777`, name `gameport`, protocol **WS**, **TLS Upgrade on** |
| Env | `JOIN_TOKEN_PUBLIC_KEY` = the public key (not secret) |
| Max duration | the longest match plus margin, e.g. 60 minutes |

**TLS Upgrade is required.** The Manus site is served over https, and browsers block plain `ws://` from an https page. With TLS Upgrade, Edgegap terminates TLS and the browser connects to `wss://<request_id>.pr.edgegap.net:<external port>`; the server inside keeps serving plain ws. Always connect with the fqdn, not the IP: the certificate is for the fqdn.

With the MCP: `ports: [{ name: "gameport", port: 7777, protocol: "WS", tls_upgrade: true }]`, `verify_image: true` on the first version.

The port name must equal `gamePortName` in the backend config (`gameport`), because the backend reads `assignment.ports.gameport.external`.

## 4. A test deployment

Ask the developer first (free tier: one deployment at a time, and it's free; paid: billed per minute).
1. `edgegap_deploy` (tag `agent-test`) → `edgegap_wait_for_deployment` → note `request_id`, fqdn and the external port of `gameport`.
2. `JOIN_TOKEN_PRIVATE_KEY=<private> node dev-token.mjs 76561197960287930 <request_id>` (the test key pair must match the public key on the version).
3. In the browser console of the published site: `new WebSocket("wss://<fqdn>:<external>")`, send `{t:"join", token}`, expect `welcome`.
4. Logs: `edgegap_get_deployment_logs`. Close the socket: after 30 s the server stops itself; otherwise `edgegap_stop_deployment` with that exact `request_id`.

## 5. The matchmaker

1. Copy `assets/matchmaker/manus-modes-regions.json` to `matchmaker-config.json` in the project root. Set `application.name` and `application.version` in every profile. One profile per mode, named like the `modes` keys' `profile` in the backend config. Keep the `regions` rule in every profile, since the backend always sends `regions`.
2. Player counts: `team_count` and `min/max_team_size` per profile. The `casual` profile drops to 1 player after 30 s, so one person can test; remove that expansion for production if solo matches make no sense.
3. No `allowed_cors_origins`: only the backend calls the matchmaker.
4. Check: `python -m json.tool matchmaker-config.json`.
5. With the MCP, create and start it as in `edgegap-matchmaking` Step 5 (ask first). Otherwise `node scripts/edgegap-setup.mjs` from [netcode-sample-manus-orb-arena](https://github.com/edgegap/netcode-sample-manus-orb-arena) (v3 create, start, `/access`), or Dashboard → **Matchmaker** → Create Matchmaker → name → upload the file → **Create and Start**. "The application configuration is not valid for profile X" means the app name or version doesn't exist or isn't active.
6. When it's running, the **API URL** and **Auth Token** (from `/access`, the script's output or the dashboard) go into the Manus backend secrets `EDGEGAP_MATCHMAKER_URL` and `EDGEGAP_MATCHMAKER_TOKEN`.
7. `curl -s -H "Authorization: <auth token>" <API URL>/monitor` answers (DNS can take ~5 minutes after the first start).

Free tier: the matchmaker stops 3 hours after each start; restart it with `/start`, the MCP or the dashboard (URL and token stay the same). Paid tiers keep it running and raise rate limits.

## 6. Shipping a new server build

1. Push changes to `game-server/` → the workflow pushes a new tag, the UTC time `YYYYMMDD-HHMM` (e.g. `20261022-1430`).
2. New app version named with that same tag (`edgegap_create_app_version`, `POST /v1/app/<app>/version`, or Duplicate in the dashboard), so anyone can see when the server was last updated. To have the workflow do it, add Edgegap's GitHub Action `edgegap/deploy-action@v0` after the push step, with `api-token: ${{ secrets.EDGEGAP_API_TOKEN }}`, `image: ${{ vars.EDGEGAP_IMAGE }}`, `tag` and `version` both set to `${{ steps.tag.outputs.tag }}`, and `smoke-test: true` (no registry inputs: the version uses the `Edgegap` registry profile). It copies the previous version's settings into the new one. Creating it through the API or MCP instead, copy only the previous version's non-secret settings: its registry login and secret env values read back as `This value is set and encrypted`, so leave the registry login out (the tool sends `registry_profile: "Edgegap"`) and get secret env values from the developer.
3. Matchmaker: **Stop → Edit** `application.version` in every profile **→ Start**. Forgetting this keeps deploying the old build.
4. If the protocol changed, ship the browser change together with the matchmaker switch, or make the server accept both for a while.
