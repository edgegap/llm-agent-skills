# Build, containerize, register and deploy a FishNet server

Contents
1. Edgegap access and the MCP connection
2. Build the Linux dedicated server (and clients)
3. Docker image and registry push
4. App and app version
5. Direct test deployment
6. Free tier limits

## 1. Edgegap access and the MCP connection

- **Account**: free at https://app.edgegap.com/auth/register. Verify the email.
- **API token**: not needed for the hosted MCP, which signs in; the engine plugin, a backend, CI or the local MCP server (`npx -y @edgegap/mcp`) use one. Dashboard → User Settings → Tokens. Organization-wide and unscopable, so it is a password: never in project files, Dockerfiles, git, the game client, or chat. It is not the matchmaker Auth Token.
- **MCP**: if `edgegap_list_apps` already works, skip this. The `edgegap` Claude Code plugin already declares the server. Otherwise the developer runs, in their own terminal:
  ```bash
  claude mcp add --transport http edgegap https://mcp.edgegap.com/mcp --scope user
  ```
  then `/mcp` → `edgegap` → sign in with their Edgegap account (they pick the organization and approve what the connection may do; no API token is pasted anywhere). Claude Desktop and claude.ai: Settings → Connectors → add a custom connector with that URL, connect, sign in. An old entry that still sends an `Authorization` header is refused: `claude mcp remove edgegap --scope user`, add it again, sign in.
- Without MCP, the developer runs the API with their own token: HashGrid's `scripts/edgegap-setup.ps1` / `.sh` does registry, short-lived login, push, app, version and matchmaker in one idempotent run (raw calls: `edgegap-matchmaking` Step 5). The dashboard does the same by hand. Either way they paste only non-secret results.

## 2. Build the Linux dedicated server and clients

Prerequisites: Unity Hub modules **Linux Build Support (Mono)** and **Linux Dedicated Server Build Support** (the plugin's **Linux Server Build Requirements → Install** adds them), plus the client platform's module; Docker Desktop running; git. Every scene the game loads must be enabled in Build Settings.

**Plugin (Editor open):** **Tools → Edgegap Server Hosting → Build server** → `Builds/EdgegapServer/ServerBuild` (Linux, Dedicated Server subtarget, enabled scenes; Addressables rebuilt when present).

**Command line (Editor closed):** copy `assets/unity/Editor/EdgegapPluginBuild.cs` to an `Editor/` folder; it calls the plugin's build (the plugin's `EdgegapBuildUtils` is internal, so it uses reflection) and exits Unity itself:
```bash
"<Unity>" -batchmode -projectPath "<project>" -executeMethod EdgegapPluginBuild.BuildServer -logFile build-server.log
"<Unity>" -batchmode -projectPath "<project>" -executeMethod EdgegapClientBuild.Build -edgegapClientTarget webgl -logFile build-client.log
```
Don't replace it with `-standaloneBuildSubtarget Server -buildLinux64Player`: on Unity 6000.0 that produced a regular player twice the size of the Dedicated Server build. The first import takes minutes: run it in the background and read the log for `error CS`. Builds switch the active build target and can re-serialize settings assets; don't commit that churn.

Unity editor paths: Windows `C:\Program Files\Unity\Hub\Editor\<ver>\Editor\Unity.exe`, macOS `/Applications/Unity/Hub/Editor/<ver>/Unity.app/Contents/MacOS/Unity`, Linux `~/Unity/Hub/Editor/<ver>/Editor/Unity`.

## 3. Docker image, local test and registry push

The plugin's Dockerfile is `Library/PackageCache/com.edgegap.unity-servers-plugin@<hash>/Editor/Dockerfile`: Ubuntu 22.04 with CA certificates (for the HTTPS self-stop call), copies `Builds/EdgegapServer` and runs `exec ServerBuild -batchmode -nographics $UNITY_COMMANDLINE_ARGS`. Plugin 3.2.1 and older ran `env` first, which printed the injected variables, the self-stop token included, to the deployment logs; 3.2.2 (edgegap/buildtool-unity-plugin#62) does not. A project keeps the plugin commit locked in `Packages/packages-lock.json`: if the Dockerfile still has `env;`, remove the plugin's entry from that file (or press **Update** in the Package Manager) and rebuild the image. Its context is the project root: `assets/docker/.dockerignore` keeps it to `Builds/EdgegapServer`.

**Plugin:** **Containerize with Docker** (Image Name; empty Image Tag = `yy.MM.dd-HH.mm.ss-UTC`), then **Test Your Server Locally** with Optional Docker Run Parameters `-p 7770:7770` → **Deploy local container** (the default `-p 7777/udp` maps a random host port). It passes `EdgegapMock.env` (fake `ARBITRIUM_*` values, `gameport` 7777/UDP), so the self-stop timers run: the server quits 120 s after start with nobody connected, or 30 s after the last player leaves. **Terminate** removes the container before the next run. **Upload image and Create app version** pushes with the account's own registry login.

**Command line:**
```bash
docker build --platform linux/amd64 -f "<plugin>/Editor/Dockerfile" -t registry.edgegap.com/<project>/<image>:<tag> .
docker run --rm -p 7770:7770 --env-file "<plugin>/Editor/EdgegapMock.env" registry.edgegap.com/<project>/<image>:<tag>
```
Push: `edgegap_get_registry_credentials` (`image_name`, `tag`, a `label` naming your session) issues a login that works for 24 hours with the exact `docker login` and `docker push` commands (`edgegap_create_registry` first if it says there is none). Tags: never `latest`, never reused; UTC `YYYYMMDD-HHMM` (`date -u +%Y%m%d-%H%M`), the same string as the app version name. Confirm with `edgegap_list_registry_tags` (image name only), then delete the login with `edgegap_delete_registry_credentials` and its `credentials_id`. Details, and what older MCP servers answer: [the edgegap skill's agent rules](../../edgegap/references/agent-rules.md).

## 4. App and app version

**Plugin (preferred):** **Upload image and Create app version** creates the application if needed and opens the dashboard's version form with the version name, image and tag filled in. The developer replaces the default port with `gameport` and the game's port and protocol, makes sure the registry login is set (a Registry Profile, or the Container Registry username and token), and saves. **Rebuild from Source** later does build, image, push and opens the form again. Registry tokens get rotated: if saving or `verify_image` fails with `Unable to login with the given credentials`, the stored login is stale; create a new version through `edgegap_create_app_version` without a login (it sends `registry_profile: "Edgegap"`), or re-enter it from the Container Registry page.

**API (no MCP, or no form):** `POST /v1/app` once, then `POST /v1/app/<app>/version` with the fields in the table below, `"registry_profile": "Edgegap"` and no registry login (a Bayou port is `WS` in the request body, with `tls_upgrade: true`). [netcode-game-sample-unity-fishnet-hashgrid](https://github.com/edgegap/netcode-game-sample-unity-fishnet-hashgrid) ships this as `scripts/edgegap-setup.ps1` / `.sh` (`-Image fishnet-server:<tag>` after **Containerize with Docker**): registry, short-lived login, push (credentials deleted after), app, version named after the tag, then the matchmaker from `matchmaker-config.json`. It reads `EDGEGAP_API_TOKEN` from the shell and reuses what exists; `-App` / `--app` and `-Name` / `--name` rename the app and matchmaker for another game; set the port in its version body to the game's first.

**MCP:** `edgegap_list_apps` first; the free tier allows 2 apps and 2 versions. `edgegap_create_app` if needed, then `edgegap_create_app_version`:

| Field | Value |
|---|---|
| docker_repository | `registry.edgegap.com` |
| docker_image / docker_tag | `<project>/<image>` / the pushed tag |
| cpu_units / memory_mb | `1024` / `2048` to start (free tier max 1536 / 3072) |
| ports | Bayou: `[{"port": 7770, "protocol": "WS", "name": "gameport", "tls_upgrade": true}]`. Tugboat: `[{"port": 7770, "protocol": "UDP", "name": "gameport"}]` |
| registry_username / registry_token | leave them out for registry.edgegap.com: the tool sends `registry_profile: "Edgegap"` and Edgegap pulls with the organization's registry login (MCP 0.17.0+; older servers need them). Only other private registries (Docker Hub, GHCR…) need a pull login |

Verify with `edgegap_list_app_versions`: `registry_credentials_set: true`, and `tls_upgrade: true` on the WS port. A registry.edgegap.com version created without `registry_profile: "Edgegap"` and without credentials fails with `Unable to pull image from registry`: create a new one. MCP servers older than 0.3.3 have no `tls_upgrade` field; tick **TLS Upgrade** on the port in the dashboard. Restart policy "Never" is recommended.

## 5. Direct test deployment

1. `edgegap_deploy` with the app, version, the developer's public IP (`curl -s https://api.ipify.org`) and `tags: ["mcp-test"]`.
2. `edgegap_wait_for_deployment` → `fqdn`, `public_ip`, external port. `edgegap_get_deployment_logs`: expect `Edgegap Server | Starting server on 0.0.0.0:7770.` and `Deployment '<id>' started ... 0 matched player(s)`.
3. Bayou port check:
   ```bash
   curl --http1.1 -H "Connection: Upgrade" -H "Upgrade: websocket" -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" --max-time 5 https://<fqdn>:<external>/
   ```
   HTTP 101 proves the port and TLS Upgrade. FishNet counts each successful probe as a client connection, so probes reset the empty-server timer: probe once, then don't use probes to judge self-stop.
4. Connect a real client: `<fqdn>` + external port with Use WSS on (Bayou), or `public_ip` + external port (Tugboat). The example bridge's direct mode does this.
5. `edgegap_stop_deployment`. With the defaults, the lifecycle stops a deployment nobody joins within 120 s by itself.

## 6. Free tier limits

One deployment at a time, 60-minute deployments, 2 apps, 2 versions, 10 GB registry, 1.5 vCPU / 3 GB per deployment, and the matchmaker stops 3 hours after each start.
