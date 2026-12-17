# Build, containerize, register and deploy an NGO server

Contents
1. Edgegap access and the MCP connection
2. Build the Linux dedicated server and clients (plugin or command line)
3. Docker image, local test and registry push
4. App and app version
5. Direct test deployment
6. Command-line test flags
7. Free tier limits

## 1. Edgegap access and the MCP connection

- **Account**: free at https://app.edgegap.com/auth/register.
- **API token**: not needed for the hosted MCP, which signs in; the engine plugin, a backend, CI or the local MCP server (`npx -y @edgegap/mcp`) use one. Dashboard → User Settings → Tokens. Organization-wide, so it is a password: never in project files, Dockerfiles, git, the game client or chat. It is not the matchmaker Auth Token.
- **MCP**: if `edgegap_list_apps` already works, skip this. The `edgegap` Claude Code plugin already declares the server. Otherwise the developer runs, in their own terminal:
  ```bash
  claude mcp add --transport http edgegap https://mcp.edgegap.com/mcp --scope user
  ```
  then `/mcp` → `edgegap` → sign in with their Edgegap account (they pick the organization and approve what the connection may do; no API token is pasted anywhere). Claude Desktop and claude.ai: Settings → Connectors → add a custom connector with that URL, connect, sign in. An old entry that still sends an `Authorization` header is refused: `claude mcp remove edgegap --scope user`, add it again, sign in.
- Without MCP, the developer runs the API with their own token: Boss Room's `scripts/edgegap-setup.ps1` / `.sh` does registry, short-lived login, push, app, version and matchmaker in one idempotent run (raw calls: `edgegap-matchmaking` Step 5). The dashboard does the same by hand. Either way they paste only non-secret results.

## 2. Build the Linux dedicated server and clients

Prerequisites: Unity Hub modules **Linux Build Support (Mono)** and **Linux Dedicated Server Build Support** (the plugin's **Linux Server Build Requirements → Install** adds them), plus the client platform's module; Docker Desktop running; git (the plugin and SDK are git packages). Every scene the game loads (including the one with the `NetworkManager`) must be enabled in Build Settings.

**Plugin (Editor open):** **Tools → Edgegap Server Hosting → Build server** → `Builds/EdgegapServer/ServerBuild` (Linux, Dedicated Server subtarget, enabled scenes). It switches the active build target to Linux.

**Command line (Editor closed):** `assets/unity/Editor/EdgegapPluginBuild.cs` in `Assets/Edgegap/Editor/` calls the plugin's build (its `EdgegapBuildUtils` is internal, so the wrapper uses reflection). Clients use Unity's built-in flags:
```bash
"<Unity>" -batchmode -projectPath "<project>" -executeMethod EdgegapPluginBuild.BuildServer -logFile build-server.log
"<Unity>" -batchmode -quit -projectPath "<project>" -buildTarget Win64 -buildWindows64Player Builds/Client/win64/Game.exe -logFile build-client.log
```
After a server build the project's active Standalone subtarget stays on Dedicated Server, so a client build in the same project fails with `Dedicated Server support for Win is not installed`: set `EditorUserBuildSettings.standaloneBuildSubtarget = StandaloneBuildSubtarget.Player` and switch to the client platform first (File → Build Profiles in the Editor, or a small `-executeMethod` that does both and calls `BuildPipeline.BuildPlayer`). The wrapper exits Unity itself (no `-quit`) with code 1 on failure. Unity's `-standaloneBuildSubtarget Server -buildLinux64Player` is not a substitute: on Unity 6000.0.54f1 it produced a regular player (196 MB vs 103 MB for the Dedicated Server build).
Success: `Build Finished, Result: Success.` in the log; read it for `error CS` otherwise. The first import takes minutes: run in the background. Unity can't open one project twice, so run builds one after the other.

Unity editor paths: Windows `C:\Program Files\Unity\Hub\Editor\<ver>\Editor\Unity.exe`, macOS `/Applications/Unity/Hub/Editor/<ver>/Unity.app/Contents/MacOS/Unity`, Linux `~/Unity/Hub/Editor/<ver>/Editor/Unity`. On Windows, Unity 6 Linux builds may need the `com.unity.toolchain.win-x86_64-linux-x86_64` package.

Builds switch the active build target and can re-serialize URP and package settings assets. Don't commit that churn with the Edgegap changes; opening the project in a newer Unity does the same.

## 3. Docker image and registry push

The plugin's Dockerfile lives at `Library/PackageCache/com.edgegap.unity-servers-plugin@<hash>/Editor/Dockerfile`: Ubuntu 22.04 with CA certificates (for the HTTPS self-stop call), copies `Builds/EdgegapServer` and runs `exec ServerBuild -batchmode -nographics $UNITY_COMMANDLINE_ARGS`. Plugin 3.2.1 and older ran `env` first, which printed the injected variables, the self-stop token included, to the deployment logs; 3.2.2 (edgegap/buildtool-unity-plugin#62) does not. A project keeps the plugin commit locked in `Packages/packages-lock.json`: if the Dockerfile still has `env;`, remove the plugin's entry from that file (or press **Update** in the Package Manager) and rebuild the image. The build context is the project root: copy `assets/docker/.dockerignore` there so only `Builds/EdgegapServer` (minus `*_DoNotShip`) is sent.

**Plugin:** **Containerize with Docker** (Image Name; empty Image Tag = UTC timestamp `yy.MM.dd-HH.mm.ss-UTC`), then **Test Your Server Locally** with Optional Docker Run Parameters `-p 7777:7777/udp` → **Deploy local container**. The plugin's default `-p 7777/udp` maps a random host port; set it explicitly. It passes `EdgegapMock.env` (`gameport` 7777/UDP and fake self-stop values), so the server behaves as on Edgegap: it quits 120 s after start with no player, or 30 s after the last one leaves (the self-stop call to the mock URL fails). **Terminate** removes the test container before the next run.

**Command line:**
```bash
docker build --platform linux/amd64 -f "<plugin>/Editor/Dockerfile" -t registry.edgegap.com/<project>/<image>:<tag> .
docker run --rm -p 7777:7777/udp --env-file "<plugin>/Editor/EdgegapMock.env" registry.edgegap.com/<project>/<image>:<tag>
```
Tags: never `latest`, never reuse a tag (Edgegap caches by tag). Use a UTC timestamp `YYYYMMDD-HHMM` (`date -u +%Y%m%d-%H%M`), the same string for the image tag and the app version name.

**Push:** the plugin's **Upload image and Create app version** logs in to the registry with the plugin's own credentials and pushes. From the command line, `edgegap_get_registry_credentials` (`image_name`, `tag`, a `label` naming your session) issues a login that works for 24 hours with the exact `docker login` and `docker push` commands (`edgegap_create_registry` first if it says there is none). Confirm with `edgegap_list_registry_tags` (image name only), then delete the login with `edgegap_delete_registry_credentials` and its `credentials_id`. Details, and what older MCP servers answer: [the edgegap skill's agent rules](../../edgegap/references/agent-rules.md).

Building and pushing yourself, add `assets/unity/Editor/EdgegapPluginBuild.cs` to `Assets/Edgegap/Editor/` for §2.

## 4. App and app version

**Plugin (preferred):** after the push, **Upload image and Create app version** creates the application if needed and opens the dashboard's version form with the version name, image and tag filled in. The developer replaces the default port with `gameport` / `7777` / **UDP**, makes sure the registry login is set (a Registry Profile, or the Container Registry username and token), and saves. Later builds: **Rebuild from Source** does build, image, push and opens the form again.

**API (no MCP, or no form):** `POST /v1/app` once, then `POST /v1/app/<app>/version` with the fields in the table below, `"registry_profile": "Edgegap"` and no registry login. The NGO samples ship this as `scripts/edgegap-setup.ps1` / `.sh` (Boss Room: `./scripts/edgegap-setup.ps1 -Image ngo-bossroom:<tag>` after **Containerize with Docker**): registry, short-lived login, push (credentials deleted after), app, version named after the tag, then the matchmaker from `matchmaker-config.json`. It reads `EDGEGAP_API_TOKEN` from the shell and reuses what exists; `-App` / `--app` and `-Name` / `--name` rename the app and matchmaker for another game; set the port in its version body to the game's first.

**MCP:** `edgegap_list_apps` first (free tier: 2 apps, 2 versions). `edgegap_create_app` if needed, then `edgegap_create_app_version`. For registry.edgegap.com it needs no registry login from the developer (see the table); only another private registry needs its pull login in the call:

| Field | Value |
|---|---|
| docker_repository | `registry.edgegap.com` |
| docker_image / docker_tag | `<project>/<image>` / the pushed tag (push first: the dashboard checks the tag exists) |
| cpu_units / memory_mb | `1024` / `2048` to start (free tier max 1536 / 3072) |
| ports | `[{"port": 7777, "protocol": "UDP", "name": "gameport"}]` (the server reads `ARBITRIUM_PORT_GAMEPORT_INTERNAL`, so the name must be `gameport` or match `PortName`) |
| registry_username / registry_token | leave them out for registry.edgegap.com: the tool sends `registry_profile: "Edgegap"` and Edgegap pulls with the organization's registry login (MCP 0.17.0+; older servers need them). Only other private registries (Docker Hub, GHCR…) need a pull login |

Verify with `edgegap_list_app_versions`: `registry_credentials_set: true`. A registry.edgegap.com version created without `registry_profile: "Edgegap"` and without credentials fails every deploy with `Unable to pull image from registry`: create a new one. A duplicated version keeps its own registry fields; check them on the copy too. Registry tokens get rotated: pointing an old version at a new tag with `verify_image` can fail with `Unable to login with the given credentials`, meaning its stored login is stale; create a new version with `registry_profile: "Edgegap"` instead (the tool's default without a login), or the developer re-enters it (version → Edit → Private registry).

## 5. Direct test deployment

1. The plugin's **Deploy to cloud** (deploys near the developer's IP, tag `quickstart`; **Stop last deployment** stops it), or `edgegap_deploy` with the app, version, the developer's public IP (`curl -s https://api.ipify.org`) and `tags: ["mcp-test"]`.
2. `edgegap_wait_for_deployment` → `fqdn`, `public_ip`, external port of `gameport`. `edgegap_get_deployment_logs`: `Edgegap Server | Starting server on 0.0.0.0:7777.` and `Deployment '<id>' started ... 0 matched player(s)`.
3. Two clients connect to `<public_ip>:<external>` (the game's own connect UI, or the flags in §6). UnityTransport over UDP needs the IP, not the fqdn. Logs: `Edgegap Server | 2 player(s) connected.`
4. `edgegap_stop_deployment`, or close both clients and watch the server stop itself 30 s later. Nobody joining within 120 s also stops it.

UDP has no handshake you can probe with curl: prove the port with a real client.

## 6. Command-line test flags

Read by `EdgegapBootstrap` in builds; they override the settings asset. Useful for scripted two-client tests and for Edgegap's `UNITY_COMMANDLINE_ARGS` variable.

| Flag | Effect |
|---|---|
| `-edgegapConnect -edgegapAddress <ip> -edgegapPort <port>` | Connect directly on startup (plain `NetworkManager.StartClient`) |
| `-edgegapMatchmaker true\|false` | Matchmaker mode |
| `-edgegapMatchmakerUrl <url> -edgegapAuthToken <token>` | Matchmaker URL and Auth Token |
| `-edgegapProfile <name>` | Matchmaker profile |
| `-edgegapFindMatch` | Find a match as soon as the matchmaker is healthy |
| `-edgegapListenPort <port>` | Server listen port when not on Edgegap |
| `-edgegapQuitAfter <seconds>` | Quit after this long |

Example, two clients through the matchmaker with no clicks:
```bash
Game.exe -screen-fullscreen 0 -logFile c1.log -edgegapMatchmaker true -edgegapMatchmakerUrl <url> -edgegapAuthToken <token> -edgegapFindMatch -edgegapQuitAfter 150
```
Run it twice (games that key players on a saved id need a per-instance profile, `ngo.md` §6). Grep the logs for `Group.changed`, `Connecting to` and the game's connected state. Games with their own connection flow need the connect step in their terms; Boss Room's `Examples/BossRoom/EdgegapTestDriver.cs` adds `-edgegapConnect` through `ConnectionManager`, `-edgegapAutoReady <seat>` (pick a hero and lock in) and `-edgegapScreenshots <folder>` (a PNG every 10 s, which you can read to check the game really renders the match).

## 7. Free tier limits

One deployment at a time, 60-minute deployments, 2 apps, 2 versions, 10 GB registry, 1.5 vCPU / 3 GB per deployment, and the matchmaker stops 3 hours after each start.
