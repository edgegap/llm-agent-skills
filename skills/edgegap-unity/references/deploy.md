# Build, containerize, register and deploy on Edgegap

Contents
1. Edgegap access: account, MCP sign-in, API token
2. Prerequisites check
3. Build the Linux dedicated server
4. Docker image and registry push
5. App and app version
6. Direct test deployment
7. MCP tool caveats
8. Free tier limits

## 1. Edgegap access

**Account:** free at https://app.edgegap.com/auth/register (verify the email, or registry/plugin steps fail). No credit card for testing.

**API token**: not needed for the hosted MCP, which signs in with the Edgegap account. The Edgegap Unity plugin, a backend, CI and the local MCP server (`npx -y @edgegap/mcp`) use one: Dashboard → User Settings → Tokens, https://app.edgegap.com/user-settings?tab=tokens. It is organization-wide and can't be scoped, so treat it like a password:
- Never write it into project files, scripts, Dockerfiles, git, or the game client.
- Never echo it back in chat or logs.
- It is *not* the matchmaker Auth Token (that one is client-safe).

**Connect the Edgegap MCP server** (hosted, `https://mcp.edgegap.com/mcp`). First check whether tools named like `edgegap_list_apps` are already available and work; if so, skip this.

If this skill was installed through the `edgegap` Claude Code plugin, the plugin already declares the MCP server. Otherwise ask the developer to run this in their own terminal:

```bash
claude mcp add --transport http edgegap https://mcp.edgegap.com/mcp --scope user
```

Then `/mcp` → `edgegap` → sign in. The developer signs in with their Edgegap account in the browser, picks the organization and approves what the connection may do; no API token is pasted anywhere. Skills, `edgegap_context`, `edgegap_generate_dockerfile` and `edgegap_validate_server_config` work before sign-in; the first tool that needs the account starts it.

Checks if the tools fail:
- "Edgegap no longer accepts this sign-in" (revoked or expired, or the developer's access to the organization changed): reconnect from `/mcp` and sign in again. Don't retry before then.
- A tool asks for access the developer didn't approve: the client asks again; if they decline, stop and say which step needed it.
- An old entry that sends an `Authorization: token ...` header is refused by the hosted server: `claude mcp remove edgegap --scope user`, add it again without the header, sign in.
- In the Claude desktop app, a newly added user-scope server may only appear after the app or session fully restarts.

Other clients:
- **Claude Desktop / claude.ai**: Settings → Connectors → add a custom connector with the URL `https://mcp.edgegap.com/mcp`, then connect and sign in.
- **Codex**: `codex mcp add edgegap --url https://mcp.edgegap.com/mcp`, then `codex mcp login edgegap`.
- **Cursor / VS Code**: the same URL in their MCP config, no header; sign in when the client asks.
- **API token instead of sign-in** (and for relay tools): the local server, `{ "mcpServers": { "edgegap": { "command": "npx", "args": ["-y", "@edgegap/mcp"] } } }`. It asks for the token on first use (or set `"env": {"EDGEGAP_API_TOKEN": "..."}`). Needs Node 18+.

If MCP is impossible, everything below runs through the API with the developer's own token: the Unity samples' `scripts/edgegap-setup.ps1` / `.sh` do registry, short-lived login, push, app, version and matchmaker in one idempotent run (raw calls: `edgegap-matchmaking` Step 5), and `POST /v1/deploy` starts a deployment (`edgegap-deployments-api`). The dashboard does the same by hand (apps at https://app.edgegap.com/application-management/applications/list, deploy button on the version). Either way the developer pastes only non-secret results (deployment URL, external port, logs).

## 2. Prerequisites check

Verify instead of asking where possible:
- **Unity version**: `ProjectSettings/ProjectVersion.txt` (`m_EditorVersion`). SDK needs 2021.3+.
- **Unity Linux modules**: Unity Hub → Installs → (version) → Add Modules → **Linux Build Support (Mono and/or IL2CPP)** + **Linux Dedicated Server Build Support**, then restart Unity. Check on disk: the editor folder contains `PlaybackEngines/LinuxStandaloneSupport` (Windows: `<Editor>\Data\PlaybackEngines\LinuxStandaloneSupport`; macOS: `/Applications/Unity/Hub/Editor/<ver>/PlaybackEngines/LinuxStandaloneSupport`), and its `Variations` folder has `*server*` entries for Dedicated Server. On Windows, Unity 6 projects also need the `com.unity.toolchain.win-x86_64-linux` toolchain package. Unity usually prompts, or add it if the build complains about the Linux toolchain/sysroot.
- **Docker**: `docker version` (client and server both answer). If the server part fails, start Docker Desktop.
- **git** (for UPM git packages): `git --version`.

## 3. Build the Linux dedicated server and clients

Prerequisites: Unity Hub modules **Linux Build Support (Mono)** and **Linux Dedicated Server Build Support** (the plugin's **Linux Server Build Requirements → Install** adds them), plus the client platform's module; Docker Desktop running; git. Every scene the game loads must be enabled in Build Settings.

**Plugin (Editor open):** **Tools → Edgegap Server Hosting → Build server** → `Builds/EdgegapServer/ServerBuild` (Linux, Dedicated Server subtarget, enabled scenes; Addressables rebuilt when present).

**Command line (Editor closed):** copy `assets/unity/Editor/EdgegapPluginBuild.cs` to an `Editor/` folder; it calls the plugin's build (the plugin's `EdgegapBuildUtils` is internal, so it uses reflection) and exits Unity itself:
```bash
"<Unity>" -batchmode -projectPath "<project>" -executeMethod EdgegapPluginBuild.BuildServer -logFile build-server.log
"<Unity>" -batchmode -projectPath "<project>" -executeMethod EdgegapClientBuild.Build -edgegapClientTarget webgl -logFile build-client.log
```
Don't replace it with `-standaloneBuildSubtarget Server -buildLinux64Player`: on Unity 6000.0 that produced a regular player twice the size of the Dedicated Server build. The first import takes minutes: run it in the background and read the log for `error CS`. Builds switch the active build target and can re-serialize settings assets; don't commit that churn.

Unity editor paths: Windows `C:\Program Files\Unity\Hub\Editor\<ver>\Editor\Unity.exe`, macOS `/Applications/Unity/Hub/Editor/<ver>/Unity.app/Contents/MacOS/Unity`, Linux `~/Unity/Hub/Editor/<ver>/Editor/Unity`.

## 4. Docker image, local test and registry push

The plugin's Dockerfile is `Library/PackageCache/com.edgegap.unity-servers-plugin@<hash>/Editor/Dockerfile`: Ubuntu 22.04 with CA certificates (for the HTTPS self-stop call), copies `Builds/EdgegapServer` and runs `exec ServerBuild -batchmode -nographics $UNITY_COMMANDLINE_ARGS`. Plugin 3.2.1 and older ran `env` first, which printed the injected variables, the self-stop token included, to the deployment logs; 3.2.2 (edgegap/buildtool-unity-plugin#62) does not. A project keeps the plugin commit locked in `Packages/packages-lock.json`: if the Dockerfile still has `env;`, remove the plugin's entry from that file (or press **Update** in the Package Manager) and rebuild the image. Its context is the project root: `assets/docker/.dockerignore` keeps it to `Builds/EdgegapServer`.

**Plugin:** **Containerize with Docker** (Image Name; empty Image Tag = `yy.MM.dd-HH.mm.ss-UTC`), then **Test Your Server Locally** with Optional Docker Run Parameters `-p <port>:<port>/udp` → **Deploy local container** (the default `-p 7777/udp` maps a random host port). It passes `EdgegapMock.env` (fake `ARBITRIUM_*` values, `gameport` 7777/UDP), so the self-stop timers run: the server quits 120 s after start with nobody connected, or 30 s after the last player leaves. **Terminate** removes the container before the next run. **Upload image and Create app version** pushes with the account's own registry login.

**Command line:**
```bash
docker build --platform linux/amd64 -f "<plugin>/Editor/Dockerfile" -t registry.edgegap.com/<project>/<image>:<tag> .
docker run --rm -p <port>:<port>/udp --env-file "<plugin>/Editor/EdgegapMock.env" registry.edgegap.com/<project>/<image>:<tag>
```
Push: `edgegap_get_registry_credentials` (`image_name`, `tag`, a `label` naming your session) issues a login that works for 24 hours with the exact `docker login` and `docker push` commands (`edgegap_create_registry` first if it says there is none). Tags: never `latest`, never reused; UTC `YYYYMMDD-HHMM` (`date -u +%Y%m%d-%H%M`), the same string as the app version name. Confirm with `edgegap_list_registry_tags` (image name only), then delete the login with `edgegap_delete_registry_credentials` and its `credentials_id`. Details, and what older MCP servers answer: [the edgegap skill's agent rules](../../edgegap/references/agent-rules.md).

## 5. App and app version

**Plugin (preferred):** **Upload image and Create app version** creates the application if needed and opens the dashboard's version form with the version name, image and tag filled in. The developer replaces the default port with `gameport` and the game's port and protocol, makes sure the registry login is set (a Registry Profile, or the Container Registry username and token), and saves. **Rebuild from Source** later does build, image, push and opens the form again. Registry tokens get rotated: if saving or `verify_image` fails with `Unable to login with the given credentials`, the stored login is stale; create a new version through `edgegap_create_app_version` without a login (it sends `registry_profile: "Edgegap"`), or re-enter it from the Container Registry page.

**API (no MCP, or no form):** `POST /v1/app` once, then `POST /v1/app/<app>/version` with the fields in the table below, `"registry_profile": "Edgegap"` and no registry login (a WebSocket port is `WS` in the request body, with `tls_upgrade: true`). The Unity samples ship this as `scripts/edgegap-setup.ps1` / `.sh`: WebGL Mirror Tanks (`./scripts/edgegap-setup.ps1 -Image tanks-server:<tag>` after **Containerize with Docker**) does registry, short-lived login, push (credentials deleted after), app, version named after the tag, then the matchmaker; desktop Mirror Tanks stops at the version. They read `EDGEGAP_API_TOKEN` from the shell and reuse what exists; `-App` / `--app` and `-Name` / `--name` rename the app and matchmaker for another game; set the port in its version body to the game's first.

**MCP:** `edgegap_list_apps` first (avoid duplicates; free tier allows 2 apps and 2 versions). Then `edgegap_create_app` (`name`, e.g. the game name in kebab-case) if needed.

`edgegap_create_app_version`:
| Field | Value |
|---|---|
| application | the app |
| name | the image tag, e.g. `20261022-1430` |
| docker_repository | `registry.edgegap.com` (host only, no scheme) |
| docker_image | `<project>/<image>` |
| docker_tag | the pushed tag |
| cpu_units / memory_mb | start with `1024` / `2048` (1 vCPU, 2 GB). Free tier max 1536 / 3072. memory ≤ 2 × cpu |
| ports | `[{"port": <internal listen port>, "protocol": "UDP"|"TCP"|"WS", "name": "gameport"}]`; add `"tls_upgrade": true` on WS ports for WebGL/wss clients |
| registry_username / registry_token | leave them out for registry.edgegap.com: the tool sends `registry_profile: "Edgegap"` and Edgegap pulls with the organization's registry login (MCP 0.17.0+; older servers need them). Only other private registries (Docker Hub, GHCR…) need a pull login |
| max_duration_minutes | leave default (60 on hosted MCP) |
| verify_image | `true` |

For registry.edgegap.com there is no secret to handle: the version gets Edgegap's registry login through `registry_profile: "Edgegap"`, so `edgegap_list_app_versions` shows `registry_credentials_set: true` (presence only) right away, with `tls_upgrade` per port. Verified on Edgegap 2026-11-04: without a login and without the profile, `verify_image` fails with `Unable to login with the given credentials`; with the profile the version verifies and deploys. A version created earlier (or by an MCP server older than 0.17.0) with no login fails to pull: create a new one, since `edgegap_update_app_version` can't add the profile. For another private registry, the developer pastes its username/token for this call (don't repeat them or write them anywhere) or adds them in the dashboard (version → Edit → **Private registry**).

**WebGL / WebSocket transport**: the port must be `WS` with `"tls_upgrade": true` (Edgegap terminates TLS for `*.pr.edgegap.net`, so the server stays plain ws). `edgegap_generate_dockerfile` with a WS netcode already returns `ports_for_create_app_version` with it set. If the connected MCP is older than 0.3.3 and has no `tls_upgrade` field, the developer ticks **TLS Upgrade** on the port in the dashboard instead.

Dashboard version settings worth knowing: **Restart policy** "Never" is recommended (process exit stops the deployment); env vars (mark secrets hidden); Duplicate button to change ports/resources without rebuilding.

## 6. Direct test deployment

Do this before the matchmaker. It proves image, ports, and netcode work, and isolates later matchmaker issues.

1. `edgegap_deploy` with `application`, `version`, `users: {"ip_addresses": ["<developer public IP>"]}` (ask, or get it from `curl -s https://api.ipify.org`), `tags: ["mcp-test"]`. Costs a little (free tier: free, 1 at a time).
2. `edgegap_wait_for_deployment` → `fqdn`, `public_ip`, `ports[].external`.
3. `edgegap_get_deployment_logs`: expect the server startup lines, transport listening, and `Edgegap Server | Deployment '...' started`. A crash loop or OOM shows here.
4. Connect a client to it directly: Editor play mode with the transport address/port set to `public_ip`/`fqdn` + external port (WS + TLS: `wss://fqdn:external`). The server may need up to ~1 min after Ready before it accepts connections. Optionally write a temporary "Direct Connect" field in the client for this.
5. `edgegap_stop_deployment` when done. **Free tier allows one deployment at a time; a leftover test deployment blocks matchmaker deployments.**

With `FirstPlayerTimeoutSeconds = 120`, the lifecycle script stops a direct deployment that nobody joins within 2 minutes. Raise it temporarily while debugging, or connect quickly.

## 7. MCP tool caveats (@edgegap/mcp 0.3.3+, hosted and npm)

- `edgegap_get_registry_credentials` (0.26.0+): a push login that works for 24 hours, for Edgegap sign-in and any API token; delete it with `edgegap_delete_registry_credentials` after the push. Older servers answer `status: "manual_steps_required"`: the developer issues the same short-lived login with their token (`POST /v3/container-registry/short-lived-credentials`, deleted after the push) or uses the dashboard's Container Registry login.
- `edgegap_list_registry_tags`: image name only.
- `edgegap_create_app_version`: accepts `tls_upgrade` per WS/HTTP port. Without a registry login it sends `registry_profile: "Edgegap"` for registry.edgegap.com (0.17.0+); for any other private registry it creates the version without a login and gives no warning, so pass that registry's pull login.
- `edgegap_list_app_versions`: shows `registry_credentials_set` and per-port `tls_upgrade`. Use it to verify the version before deploying.
- Error texts carry per-tool hints (404/400/429). An unknown `request_id` is a 400 on the live API.
- Older servers (0.3.2 and earlier) lack `tls_upgrade`/`allowed_cors_origins`. If the tool schema doesn't list them, set TLS Upgrade in the dashboard and add `allowed_cors_origins` to the JSON by hand.
- Logs exist only while a deployment runs (unless Endpoint Storage is configured). Read them before stopping a failed deployment.
- Deployments cost money outside the free tier. Tag test deployments, and stop every deployment you started before ending.
- Don't enumerate or modify apps the developer didn't mention. The token is org-wide.

## 8. Free tier limits

1 concurrent deployment; deployments stop after 60 min; 2 apps; 2 app versions; 10 GB registry; 1.5 vCPU / 3 GB per deployment; matchmaker stops 3 h after each start (start it again with `edgegap_start_matchmaker`, `POST /v3/managed-services/matchmaking/instances/<id>/start` or the dashboard). Errors: `You have reached you Application limit of 2`, `... Application Version limit of 2` → delete or reuse an old version (`edgegap_delete_app_version`, `DELETE /v1/app/<app>/version/<version>` or the dashboard), or upgrade.
