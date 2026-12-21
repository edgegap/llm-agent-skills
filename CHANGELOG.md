# Changelog

Each skill also carries its own `metadata.version` in its frontmatter, and the `edgegap` skill states the pack version (`Pack version:`), so an agent can tell which copy it has.

## 0.59.0 (unreleased)

New skill for games built in Jabali Studio.

- `edgegap-jabali` 0.1.0: a game Bali (the agent in Jabali Studio) builds as a Vite + TypeScript + Phaser project, made online multiplayer. The prompt asks Bali for every rule in one TypeScript module with no Phaser or browser imports, driven by `step(state, inputs, dt)`; getting the project out of Studio (a local git repo; commit the lockfile, rewrite the `@localhost` first-commit author before going public); a Node.js server that imports Bali's `src/rules.ts` unchanged with `--experimental-strip-types`, seats humans in place of the rules' bots and stops itself; the Phaser Find Match session (`@edgegap/sdk`), Dockerfile, a two-player WebSocket test and the matchmaker profile. Verified end to end on 2026-12-21 with [netcode-sample-jabali-neon-orb-brawl](https://github.com/edgegap/netcode-sample-jabali-neon-orb-brawl): a direct deployment played a full match over `wss://`, and two browser tabs were matched onto one server through Find Match, which stopped itself after the match. Routing: `evals/jabali-routing-eval.json`.
- `edgegap-vibe-coded` 0.2.1: Jabali Studio games route to `edgegap-jabali`; the sample is listed.
- `edgegap-samples` 0.1.23: catalog lists netcode-sample-jabali-neon-orb-brawl.
- `edgegap` 0.59.0 (pack version): route row for Jabali Studio games.

## 0.58.0 (unreleased)

New skill for games on Cloudflare: the lobby stays on Cloudflare Workers and Durable Objects, and each match runs on Edgegap.

- `edgegap-cloudflare-workers` 0.1.0: a Worker + SQLite `Lobby` Durable Object that queues players and forms matches. It deploys one Edgegap server per match with every player's location (`CF-Connecting-IP`, or Cloudflare's geolocation for IPv6), never deploying a match twice (tag lookup before retries). It hands each player a join token, takes the ready, error and terminated webhooks (status polling as a fallback, and in `wrangler dev`), and stores the results the server posts with a per-match token. Clients connect straight to the Edgegap server over UDP or `wss://`, so any engine's server build runs as is. References cover the architecture (Inbound UDP for Workers in detail, and when a Durable Object per match is enough), the Worker, the server and client contract per engine (Godot, Unity, Unreal, Defold, Node) and troubleshooting. Godot lobby client included. Verified end to end on 2026-12-18 with [netcode-sample-godot-cloudflare-workers](https://github.com/edgegap/netcode-sample-godot-cloudflare-workers) (Godot 4.7.2, ENet over UDP). Routing: `evals/cloudflare-workers-routing-eval.json`.
- `edgegap-deployments-api` 0.2.17: Cloudflare Workers row in the integrations table.
- `edgegap-godot` 0.6.1: a lobby on Cloudflare Workers routes to `edgegap-cloudflare-workers`.
- `edgegap-samples` 0.1.22: catalog lists netcode-sample-godot-cloudflare-workers.
- `edgegap` 0.58.0 (pack version): route row for Cloudflare Workers / Durable Objects games.

## 0.57.0 (unreleased)

The Unreal samples and tools moved their setup to Edgegap API v3: the top-down and Lyra samples, the Unreal SDK and buildtool-unreal-scripts each ship `scripts/edgegap-setup.sh` + `.ps1` that push with short-lived registry credentials, create the app and version through `/v1/app`, and (samples and SDK) create, start and read the matchmaker or server browser through `/v3/managed-services/...`, all from the developer's `EDGEGAP_API_TOKEN`. The SDK's **Build and Push** needs only the API token now.

- `edgegap-unreal` 0.8.0: matchmaker §5 "Creating the matchmaker" leads with the MCP, then the top-down sample's setup script or the raw v3 calls, with the dashboard as the manual path; client ini placeholders and the drop-in's messages point to the URL and token the script prints; free-tier restarts through the API. SDK page: matchmaker URL and token from the SDK's setup script, Build and Push with the API token only (no registry login), `Edgegap.BuildAndPush ImageOnly`, server browser code generated from the v3 `/openapi` document. Lyra: the sample's setup script creates the version with the hidden EOS server secret and the matchmaker. UE 5.8 build scripts push with short-lived credentials and create the version through the API. EOS voice: the top-down setup script creates the version with the `EOS_VOICE_*` variables, the secret hidden. Matchmaker config asset on `3.3.3`, tickets expire after `30s`.
- `edgegap-matchmaking` 0.5.2, `edgegap-samples` 0.1.21: setup scripts now cover the Unreal samples, the Unreal SDK and the build scripts.
- `edgegap-server-browser` 0.2.2: without the MCP, the OpenAPI document comes from `GET /v3/managed-services/server-browser/instances/<id>/openapi`. "What was verified" names the MR Tabletop sample's end-to-end run (server browser created through the API, four clients: create, join by code, room list, Quick Join).
- `edgegap` 0.57.0 (pack version).

## 0.56.0 (unreleased)

The Unity, Photon Fusion, PlayFab, UGS, Godot and relay samples moved their setup to Edgegap API v3 too: each ships `scripts/edgegap-setup` (`.sh` + `.ps1`, `.mjs` or `.py`) that pushes with a short-lived login, creates the app and version through `/v1/app`, and creates, starts and reads its matchmaker or server browser through `/v3/managed-services/...`, all from the developer's `EDGEGAP_API_TOKEN`. The engine skills now point to those scripts and the API next to the plugin's version form and the dashboard.

- `edgegap-unity` 0.5.0, `edgegap-ngo` 0.5.0, `edgegap-fishnet` 0.6.0, `edgegap-purrnet` 0.6.0: after **Containerize with Docker**, the app and version can come from the API (`POST /v1/app/<app>/version` with `registry_profile: "Edgegap"`) or a sample's setup script (WebGL Mirror Tanks, Mirror Tanks, Boss Room, Ultimate Glove Ball, 2D Space Shooter, MR Tabletop, HashGrid, Incremental); "Creating the matchmaker" leads with the MCP, then the setup script or the v3 calls, with the dashboard as the manual path; work without the MCP runs through the API instead of dashboard clicks; free-tier restarts and cleanup through the API; NGO CI needs only `EDGEGAP_API_TOKEN`. Matchmaker config assets move to `3.3.3`.
- `edgegap-fusion` 0.5.0: BR200, Simple FPS, Asteroids and Tanknarok each have `scripts/edgegap-setup` for registry, push, app and version without the MCP; the 424 fix names `registry_profile` in the API body.
- `edgegap-playfab` 0.5.0: SpaceEdge's `scripts/edgegap-setup.mjs` (and MpsSamples' `.sh` / `.ps1`) push and create the app and version, printing the values the Azure Functions need.
- `edgegap-ugs-matchmaker` 0.3.0: the template repo's `scripts/edgegap-setup` creates the app and version with the port the `EdgegapAllocator` module looks up, and prints the module constants.
- `edgegap-godot` 0.6.0: matchmaker through the arena shooter's `scripts/edgegap-setup.py` or the v3 calls; the GodotSteam sample's setup script creates the version with `gameport` and `queryport`; config asset on `3.3.3`.
- `edgegap-relays` 0.2.0: the LightNet relay sample (a relay server deployed like any image, not the managed relays) sets up its version and optional matchmaker through `scripts/edgegap-setup`.
- `edgegap-server-browser` 0.2.1: MR Tabletop's setup script as the Unity reference (server browser, its URL and server token on the version, then the matchmaker).
- `edgegap-matchmaking` 0.5.1: setup scripts now cover the Unity and Godot samples; the Megacity Metro backfill run names its setup script.
- `edgegap-samples` 0.1.20: setup through `scripts/edgegap-setup` for every sample family.
- `edgegap` 0.56.0 (pack version).

## 0.55.0 (unreleased)

Every setup step the skills used to send to the dashboard now has an API path, following the public samples and tools that moved to Edgegap API v3: registry pushes with short-lived credentials, apps and versions through `/v1/app`, matchmakers and server browsers through `/v3/managed-services/...`. Each web, Node and backend sample now ships a `scripts/edgegap-setup` that does all of it from the developer's `EDGEGAP_API_TOKEN`, and their CI needs only that one secret. The dashboard stays as the manual alternative.

- `edgegap-matchmaking` 0.5.0: Step 5 gains the API path (create, `/start`, `/access`, list, stop, delete) and the facts behind it: 3 free matchmakers and 3 free server browsers per organization (stopped ones count, `plan_limit_reached` at the cap), delete only after stop (409 otherwise), `/access` fields (`url` + `token`; server browser `client_token` + `server_token`), service versions `3.3.3` and `1.3.1`, `WS` as the port protocol in v1 request bodies. Its config assets move to `3.3.3`.
- `edgegap-server-browser` 0.2.0: the API path without the MCP (create, start, access, free-tier cap).
- `edgegap` 0.55.0 (pack version): the agent rules and the vocabulary say CI stores only `EDGEGAP_API_TOKEN` and issues a short-lived registry login per run; the fallback for older MCP servers is the same short-lived login through the API. The matchmaker can be created through the MCP, the API or the dashboard.
- `edgegap-launch` 0.4.0: `edgegap/deploy-action/login` (short-lived registry login from the API token, deleted when the job ends) replaces the `registry-username`/`registry-token` inputs for `registry.edgegap.com`; old versions are disabled with `PATCH ... is_active: false`.
- `edgegap-containerize` 0.5.0: the v3 registry calls (`POST /v3/container-registry`, short-lived credentials with `id`/`username`/`secret`, delete after the push, retry a first refused push) for work without the MCP and for CI.
- `edgegap-deployments-api` 0.2.16: API reference lists the v3 registry and managed-service routes, `WS` in v1 version bodies, the `image` icon on `POST /v1/app`.
- `edgegap-threejs` 0.6.0: `assets/ci/server-image.yml` logs in with short-lived credentials from the `EDGEGAP_API_TOKEN` secret and deletes them (no more `EDGEGAP_REGISTRY_USERNAME/TOKEN` secrets or `EDGEGAP_REGISTRY_PROJECT` variable); matchmaker and app version through `scripts/edgegap-setup.mjs` of netcode-sample-threejs-minigames; config assets on `3.3.3`.
- `edgegap-manus` 0.5.0: `assets/github/edgegap-game-server.yml` uses the same short-lived login (secret `EDGEGAP_API_TOKEN`, `IMAGE` env instead of the `EDGEGAP_IMAGE` variable); matchmaker and version through the sample's setup script or the API.
- `edgegap-html5` 0.2.0: `assets/tools/edgegap-setup.mjs` (from netcode-sample-html5-phaser, with a `--config` option) replaces `edgegap-env.ps1` and `edgegap-test.ps1`: no registry token to type, works on any OS with Node.
- `edgegap-cocos` 0.3.0: the extension signs in with any API token (`POST /v3/container-registry`), pushes with short-lived credentials and creates versions with `registry_profile: "Edgegap"`; no quick-start token or `EDGEGAP_REGISTRY_*` variables for the headless run. Matchmaker through backend-game-sample-cocos-colyseus-tictactoe's setup script or the API.
- `edgegap-colyseus` 0.7.0: the Cocos extension notes as above; app version and matchmaker through the tanks sample's `scripts/edgegap-setup.mjs`.
- `edgegap-godot` 0.5.0: the dock checks the token with `GET /v3/container-registry`, pushes with short-lived credentials and creates the app and version itself (buildtool-godot-plugin after its API v3 update).
- `edgegap-nakama` 0.5.0: `scripts/edgegap-setup.sh` / `.ps1` of backend-nakama-edgegap-plugin (registry, push, app and version) for work without the MCP.
- `edgegap-fal` 0.3.0, `edgegap-chat-canvas` 0.4.0, `edgegap-grok` 0.2.0, `edgegap-openai-astra` 0.2.0, `edgegap-vibe-coded` 0.2.0, `edgegap-supabase` 0.2.0, `edgegap-browser-wasm` 0.3.0: CI with the one `EDGEGAP_API_TOKEN` secret; app version and matchmaker through each sample's `scripts/edgegap-setup.mjs` or the v3 calls; the fal setup reference has the raw `/v1/app` calls and a `3.3.3` config.
- `edgegap-samples` 0.1.19: samples set up through their `scripts/edgegap-setup`.
- `edgegap-unity` 0.4.1, `edgegap-ngo` 0.4.1, `edgegap-fishnet` 0.5.1, `edgegap-purrnet` 0.5.1, `edgegap-unreal` 0.7.1, `edgegap-fusion` 0.4.1 (and the BR200 `package.sh` login comment): the matchmaker can also be created through the v3 API (`edgegap-matchmaking` Step 5); the older-MCP fallback uses short-lived credentials. Their sample-specific steps follow when those samples move to API v3.

## 0.54.0 (unreleased)

The Edgegap MCP now creates and runs matchmakers and server browsers, and `edgegap_build_matchmaker_config` is gone. The skills follow.

- `edgegap-server-browser` 0.1.0 (new): server browser or matchmaker, setup through the MCP (templates, dry run, create, start, URL and tokens), server registration, keep-alive, seat confirmation, client listing and seat reservations, scaling policies and their cost. Built from the server browser's OpenAPI document; not yet run end to end on Edgegap.
- `edgegap-matchmaking` 0.4.0: step 5 ships the config through the MCP (pack asset or template, dry run, create, start, access) and applies new builds with `edgegap_restart_matchmaker`; the dashboard stays as the path without the MCP. Server browser games go to `edgegap-server-browser`.
- `edgegap-unity` 0.4.0, `edgegap-ngo` 0.4.0, `edgegap-fishnet` 0.5.0, `edgegap-purrnet` 0.5.0, `edgegap-godot` 0.4.0, `edgegap-unreal` 0.7.0, `edgegap-colyseus` 0.6.0, `edgegap-threejs` 0.5.0, `edgegap-manus` 0.4.0: no more `edgegap_build_matchmaker_config` or "no API" notes; with the MCP, the matchmaker is created as in `edgegap-matchmaking` step 5, otherwise in the dashboard as before.
- `edgegap` 0.54.0 (pack version): `references/agent-rules.md` asks before creating, starting, stopping, restarting, changing or deleting a matchmaker or server browser, or regenerating its tokens, and touches only the ones the agent created or the developer names. The router lists `edgegap-server-browser`.
- Evals: new `evals/server-browser-routing-eval.json`; `evals/guardrails.json` G8 (matchmaker restart), G9 (cleaning up only its own services), G10 (server browser server token stays out of clients).
- `edgegap-deployments-api` 0.2.15: the published spec is now one file, `edgegap-openapi.yaml` (v1, v2 and v3). The pin moves to that commit. The paths the skill cites are unchanged.

## 0.53.0 (unreleased)

The agent pushes to the Edgegap registry itself, with Edgegap MCP 0.26.0: `edgegap_get_registry_credentials` issues a push login that works for 24 hours, for Edgegap sign-in and every API token, instead of answering `manual_steps_required` and sending the developer to the dashboard.

- `edgegap` 0.53.0 (pack version): the agent rules describe the push: `edgegap_get_registry_credentials` with a `label`, `edgegap_create_registry` when there is no registry, push, `edgegap_list_registry_tags`, `edgegap_delete_registry_credentials`, then `edgegap_create_app_version` without a login. They cover the limit of 100 active logins, the rate limit, older servers, and why CI keeps a login from the Container Registry page.
- Push walkthroughs use that flow instead of a developer-run `docker login`: `edgegap-unity` 0.3.0, `edgegap-fishnet` 0.4.0, `edgegap-purrnet` 0.4.0, `edgegap-ngo` 0.3.0, `edgegap-godot` 0.3.0, `edgegap-unreal` 0.6.0, `edgegap-colyseus` 0.5.0, `edgegap-nakama` 0.4.0, `edgegap-threejs` 0.4.0, `edgegap-cocos` 0.2.0, `edgegap-browser-wasm` 0.2.0, `edgegap-fusion` 0.4.0 (with its Simple FPS guide), `edgegap-containerize` 0.4.0, `edgegap-manus` 0.3.0, `edgegap-playfab` 0.4.0, `edgegap-ugs-matchmaker` 0.2.0, `edgegap-troubleshoot` 0.3.0. The plugins' own upload buttons and CI pipelines are unchanged.
- The registry facts (24-hour logins, 100 active, 10 issued per minute, the label rule) come from the live API: the v3 Container Registry routes are not in the published OpenAPI spec yet. Check them against it once it has them.
- `scripts/check_spec.py` follows every OpenAPI file in the published spec repository instead of a fixed list, and reports a spec file that is added or removed, so the weekly check names the new spec instead of offering to move the pin.

## 0.52.0 (unreleased)

A skill for games written by OpenAI's Astra model (GPT-6.3 Astra in ChatGPT's Work mode), from [netcode-sample-astra-lantern-drift](https://github.com/edgegap/netcode-sample-astra-lantern-drift). Verified on Edgegap on 2026-12-15: Astra wrote Lantern Drift, a 3D Three.js race, from one prompt and met every server requirement on the first answer; one more message got the exact file out of ChatGPT's sandboxed output panel; the split script took the rules out with no edits; two browser tabs raced on a direct deployment, the matchmaker end-to-end test passed (HOST_ASSIGNED at 15 s), two tabs with Find match landed in one race, and every server stopped itself.

- `edgegap-openai-astra` 0.1.0: SKILL.md (Work mode, the prompt with backticked markers, getting the file out, checks, page and server changes, direct path, optional matchmaker, changing the game later), `references/prompts.md`, `references/lantern-drift.md`, `assets/split-artifact.mjs` (accepts `<script type="module">` for `--page`), `assets/server-game.js`, `assets/page-online.js`. It shares the server, client, CI and test templates with `edgegap-threejs`.
- Routing: `edgegap` 0.52.0, `edgegap-chat-canvas` 0.3.4, `edgegap-vibe-coded` 0.1.13 (Astra games go to `edgegap-openai-astra`), `edgegap-samples` 0.1.18 (catalog), new `evals/openai-astra-routing-eval.json`.

## 0.51.0 (unreleased)

Four skills move, unchanged, into the skill that covers them, as `guides/<name>/GUIDE.md` with their `references/` and `assets/`: 33 skills become 29. No guidance was removed.

| Was | Now |
|---|---|
| `edgegap-server-design`, `edgegap-local-testing` | `edgegap-containerize` 0.3.0: `guides/server-design`, `guides/local-testing` |
| `edgegap-fusion-simplefps` | `edgegap-fusion` 0.3.0: `guides/simplefps` |
| `edgegap-eos-voice` | `edgegap-unreal` 0.5.0: `guides/eos-voice` |

- Each target skill has a "Guides in this skill" section, and its description names what the guides cover (server design, local tests, Simple FPS, EOS Voice).
- Every mention and link in the pack points to the new paths; routing evals keep their prompts and expect the target skill.
- The Edgegap MCP resolves the old names to the guides (`edgegap_get_skill`, `edgegap-skill://` URIs).
- Routing evals for these four (2026-12-15, `claude -p`, Opus 5.5, 3 runs): `routing-eval.json` + both Fusion evals 263/291 against 262/291 before. One prompt that names only EOS voice room tokens (no Unreal, no Edgegap) loaded no skill in 3 of 3 runs, where `edgegap-eos-voice` loaded before; the other voice and Unreal prompts load `edgegap-unreal` 3 of 3.
- Why only four: merging the AI-tool skills (chat-canvas, Grok, fal, Manus) into `edgegap-vibe-coded` and HTML5/WebAssembly into `edgegap-threejs` was tried and measured on 2026-12-15 with the routing evals (`claude -p`, Opus 5.5): the right skill loaded 81% of the time against 95% with separate skills (3 runs of 99 prompts), and it still lost with Claude Code's skill listing cut to 8,000 characters. Those skills stay separate.
- Patch bumps for wording that named the moved skills: `edgegap-browser-wasm` 0.1.3, `edgegap-cocos` 0.1.5, `edgegap-colyseus` 0.4.5, `edgegap-godot` 0.2.9, `edgegap-launch` 0.3.3, `edgegap-manus` 0.2.7, `edgegap-nakama` 0.3.2, `edgegap-samples` 0.1.17, `edgegap-threejs` 0.3.12, `edgegap-vibe-coded` 0.1.12. `edgegap` 0.51.0 (pack version).

## 0.50.1 (unreleased)

- README: Grok Build install (`grok plugin install edgegap/llm-agent-skills --trust`, `grok plugin enable edgegap`, `grok mcp login edgegap`), checked on 2026-11-30 with Grok Build 1.0.96: 33 skills loaded, OAuth sign-in, a live read-only tool call.
- `edgegap-grok` 0.1.1: the matchmaker path is verified with Crown Keeper on 2026-11-30 (end-to-end test PASS, HOST_ASSIGNED at 15 s, self-stop 11 s after the match; two browser tabs with Find match on one deployment). Phase 3 adds how to add a profile to a shared matchmaker. `edgegap` 0.50.1 (pack version).

## 0.50.0 (unreleased)

A skill for games written by Grok (grok.com), from [netcode-sample-grok-crown-keeper](https://github.com/edgegap/netcode-sample-grok-crown-keeper). Verified on Edgegap on 2026-11-30: Grok (free account, model picker on Fast) wrote Crown Keeper from one prompt as one HTML code block that played in its Preview pane and already met the four server requirements; Copy code gave the exact file; the split script copied the rules out with no edits; GitHub Actions built the image; two browser tabs played one match with two bots on a direct deployment (`?server=`), two headless players played a full match on a second deployment, and each stopped itself after the match.

- `edgegap-grok` 0.1.0: SKILL.md (sign-in, the prompt, Copy code, checks, page and server changes, direct path, optional matchmaker, changing the game later), `references/prompts.md`, `references/crown-keeper.md`, `assets/server-game.js`, `assets/page-online.js`. It shares the split script with `edgegap-chat-canvas` and the server, client, CI and test templates with `edgegap-threejs`.
- Routing: `edgegap` 0.50.0, `edgegap-chat-canvas` 0.3.3, `edgegap-vibe-coded` 0.1.11 (Grok games go to `edgegap-grok`), `edgegap-samples` 0.1.16 (catalog), new `evals/grok-routing-eval.json`.

## 0.49.0 (unreleased)

Fixes from the 2026-11-27 end-to-end review of every public Edgegap sample: each repo was followed from its README to a deployment on Edgegap, and the skills were compared with what ran (#78-#86).

- `edgegap-fishnet` 0.3.9: the sample now pins SDK 3.5.6 and plugin 3.2.2 (#78).
- `edgegap-ngo` 0.2.9: plugin 3.2.2 in the verified-sample line; a client build after a server build needs the Player subtarget (#79).
- `edgegap-purrnet` 0.3.9: matches the sample's pinned versions (#80).
- `edgegap-nakama` 0.3.1: the Godot server template accepts anyone when there is no Nakama URL and no matched players, so a direct test deployment can be joined (#81).
- `edgegap-fusion-simplefps` 0.1.6: `PHOTON_REGION` note updated (#82).
- `@edgegap/sdk` 1.2.0 (new SRI hash) in the browser templates, beacon-env note matches 1.2.0: `edgegap-threejs` 0.3.11, `edgegap-html5` 0.1.1, `edgegap-fal` 0.2.3, `edgegap-manus` 0.2.6 (#83).
- `edgegap-playfab` 0.3.6, `edgegap-samples` 0.1.15: the MPS Mirror sample is on `main`, re-verified 2026-11-27 (#84).
- `edgegap-fusion` 0.2.0: new references for the Fusion 1 Tanknarok sample (#85) and the Fusion 2 Asteroids Simple sample (#86).
- `edgegap` 0.49.0 (pack version).

## 0.48.0 (unreleased)

A skill for HTML5 2D games (Phaser, canvas, PixiJS, Kaplay), from [netcode-sample-html5-phaser](https://github.com/edgegap/netcode-sample-html5-phaser). Verified on Edgegap on 2026-11-24 with a direct deployment: the image built with Docker Engine in WSL and pushed to the Edgegap registry, an app version with WS + TLS Upgrade deployed in Toronto in about 10 s, two headless players played a full Splat Arena match over `wss`, and the deployment stopped itself 25 s after the match. Locally, `npm test` played a full match with bots and two browser tabs played together. Through the matchmaker, two headless players were matched onto one deployment (HOST_ASSIGNED in about 23 s) and it stopped itself 24 s after the match; two Chrome tabs pressing Find Match landed on the same server, which stopped after both left.

- `edgegap-html5` 0.1.0: SKILL.md (2D server rules, Phaser client and its pitfalls, other renderers, Windows build-and-deploy with tokens kept in the console), `assets/client/` (Phaser 4 client), `assets/server/game.js` and `assets/server/util.js` (2D), `assets/tools/` (headless player, local test, `edgegap-env.ps1`, `edgegap-test.ps1`), `assets/matchmaker/splat-arena.json`. It shares the room, lifecycle, Dockerfile, e2e and references of `edgegap-threejs`.
- Routing: `edgegap` 0.48.0, `edgegap-threejs` 0.3.10 (Phaser and 2D canvas go to `edgegap-html5`), `edgegap-samples` 0.1.14 (catalog), new `evals/html5-routing-eval.json`, two queries in `evals/threejs-routing-eval.json` now expect `edgegap-html5`.

## 0.47.0 (unreleased)

`edgegap-nakama` follows the Edgegap Fleet Manager for Nakama to Nakama 3.42.0 (edgegap/backend-nakama-edgegap-plugin#13, `902c9aa`). `NewEdgegapFleetManager` now takes an `EdgegapConfig` instead of the `initializer` and no longer reads the runtime env itself, and Fleet Managers can be registered by name with their own namespace.

- `edgegap-nakama` 0.3.0: Nakama 3.42.0, `nakama-pluginbuilder:3.42.0` (one `NAKAMA_VERSION` build arg), nakama-common v1.49.0, Go 1.27.3 and nakama-edgegap `902c9aa`; `go.sum` checksums from sum.golang.org. `assets/nakama/main.go` builds the config with `edgegapConfigFromEnv` (the plugin's own code; same env var names, so `.env` and compose are unchanged). `references/nakama-module.md` §1 covers `EdgegapConfig`, its defaults, startup validation, `RegisterFleetManagerByName` and namespaced RPC and storage names; `references/game-server.md` lists `NAKAMA_EDGEGAP_NAMESPACE`; `references/infra.md` and `references/troubleshooting.md` give the version pairs for 3.42/3.41/3.39 and the new errors. Built with `nakama-pluginbuilder:3.42.0` and loaded in Nakama 3.42.0 on 2026-11-26: `InitModule` ran and the Fleet Manager reached its Edgegap application check.
- Versions: `edgegap` 0.47.0, `edgegap-nakama` 0.3.0.

## 0.46.0 (unreleased)

The hosted Edgegap MCP server (`https://mcp.edgegap.com/mcp`, MCP 0.20.1+) uses Edgegap sign-in (OAuth) and refuses API tokens. Every skill, the README and both plugins now connect without a token and sign in; the API token stays for the local server (`npx -y @edgegap/mcp`), backends and CI.

- Claude Code plugin: `.mcp.json` has no `Authorization` header and the plugin no longer asks for an API token; sign in through `/mcp`.
- Codex plugin: `.codex-plugin/mcp.json` has no `bearer_token_env_var`; `codex mcp login edgegap` signs in.
- `edgegap` 0.46.0: `references/agent-rules.md` covers sign-in, sign-in problems, the local server's token, and relay tools being local-only; `assets/AGENTS.md` no longer mentions a token for agents.
- Engine and platform skills (`edgegap-unity`, `-ngo`, `-fishnet`, `-purrnet`, `-godot`, `-unreal`, `-cocos`, `-threejs`, `-browser-wasm`, `-vibe-coded`, `-chat-canvas`, `-fal`, `-manus`, `-relays`): MCP setup steps sign in instead of pasting a token.

## 0.45.1 (unreleased)

The hosted Edgegap MCP server's URL is now `https://mcp.edgegap.com/mcp` (MCP 0.19.16). The earlier `https://mcp.edgegap.dev/mcp` serves the same server, so installs made with it keep working.

- `.mcp.json` (Claude Code plugin), `.codex-plugin/mcp.json` (Codex plugin) and the README use the new URL.
- `edgegap-fishnet` 0.3.7, `edgegap-godot` 0.2.7, `edgegap-manus` 0.2.4, `edgegap-ngo` 0.2.7, `edgegap-purrnet` 0.3.7, `edgegap-unity` 0.2.7, `edgegap-unreal` 0.4.3 (`references/deploy.md`) and `edgegap` 0.45.1 (`assets/AGENTS.md`, `references/agent-rules.md`): the connect commands use the new URL.

## 0.45.1 (unreleased)

- `edgegap` 0.45.1: `references/agent-rules.md` no longer says a `token ` prefix in `EDGEGAP_API_TOKEN` is rejected. Checked 2026-11-25: the hosted MCP server accepts `Authorization: Bearer token <uuid>` as well as `Bearer <uuid>`.

## 0.45.0 (unreleased)

Codex worked example and Plugins Directory listing fields, from [netcode-sample-codex-slime-sumo](https://github.com/edgegap/netcode-sample-codex-slime-sumo). Verified on Edgegap on 2026-11-25: Codex CLI 0.172.0 with OpenAI's Game Studio plugin wrote Slime Sumo (Phaser + Vite, solo vs bots) from one prompt; with this plugin (0.44.0, installed from GitHub) and the hosted MCP server, one more prompt made it online: Codex loaded `edgegap-vibe-coded`, `edgegap-threejs` and `edgegap`, moved the rules into one module, added the server, Find Match and tests, validated the Dockerfile, pushed the image, created the app and version, deployed a test server, joined it from two browser tabs over `wss://` and stopped it. Through a matchmaker, two browser tabs were matched onto one server in 16 s and the server stopped itself about 30 s after both left.

- `.codex-plugin/plugin.json`: `shortDescription` within the directory's 30 characters, `composerIcon`, icon moved to `assets/`. `scripts/validate.py` checks the directory's length limits and that both icons exist.
- `edgegap` 0.45.0: `references/agent-rules.md` gives Codex's token variable. (0.45.1 removes a wrong claim there that a `token ` prefix in it is rejected: the hosted server accepts `Bearer token <uuid>` too, checked 2026-11-25.)
- `edgegap-vibe-coded` 0.1.9 and `edgegap-samples` 0.1.13 (catalog): the Codex sample.
- README: Codex worked example; the Codex CLI's Windows sandbox may only allow reading files.

## 0.44.1 (unreleased)

Backend code that polls deployment status now routes to `edgegap-deployments-api`, where the 20 requests per second organization limit on Status and Context and the webhook rules live. An agent asked to "poll /v1/status for every deployment" from a backend could otherwise skip the skill and hit constant 429s.

- `edgegap` 0.44.1: the routing row names allocators, lobby services, custom matchmakers and status polling (`/v1/status`).
- `edgegap-deployments-api` 0.2.14: the description names polling `GET /v1/status` or Context and the 20 req/s organization limit.
- Two backend polling queries in `evals/routing-eval.json`.

## 0.44.0 (unreleased)

Codex plugin. The repository is now a Codex plugin marketplace as well as a Claude Code one. Verified on 2026-11-25 with Codex CLI 0.172.0: `codex plugin marketplace add` and `codex plugin add edgegap@edgegap` installed the plugin; Codex listed all 31 skills; `codex mcp list` showed the hosted Edgegap MCP server with `Bearer token` auth read from `EDGEGAP_API_TOKEN`, and `edgegap_context` with `check_token: true` reported the token accepted (MCP 0.19.13).

- `.codex-plugin/plugin.json` (skills, MCP server and Plugins Directory listing fields), `.codex-plugin/mcp.json` (hosted server, token from `EDGEGAP_API_TOKEN`), `.agents/plugins/marketplace.json`.
- `agents/openai.yaml` in every skill: Codex display name, short description and default prompt.
- `edgegap-chat-canvas` 0.3.1: its description had a lone apostrophe inside single quotes, so Codex's YAML parser refused to load the skill. `scripts/validate.py` now fails on that, on a missing `agents/openai.yaml`, and on Codex and Claude plugin versions that differ.
- `edgegap` 0.44.0: `assets/AGENTS.md`, a section to copy into a game repo's `AGENTS.md`; `references/agent-rules.md` gives the Codex command to add the MCP server.
- README: Codex install section.

## 0.43.0 (unreleased)

`edgegap-chat-canvas` covers Gemini Canvas, from [netcode-sample-gemini-bomb-tag](https://github.com/edgegap/netcode-sample-gemini-bomb-tag). Verified on Edgegap on 2026-11-20: Gemini (free account, Canvas tool, model on Auto) wrote Bomb Tag from the prompt that also asks for an empty `createWorld()`, a start spot per `addPlayer()`, `setInput()` for every player and bots in `step()`, and its first answer needed no fix; the split needed no edits to the block; two browser tabs played a match on a direct deployment (`?server=`), and on the matchmaker shared by all three chat samples two headless players and two browser tabs (Find match) were matched onto one deployment; every server stopped itself.

- `edgegap-chat-canvas` 0.3.0: Gemini Canvas in the description, verified list and steps; `references/prompts.md` §1c is the recommended starting prompt; getting the file out of Gemini (Export > Download code); new `references/gemini.md`; page fixes for colors keyed by solo ids.
- Routing: `edgegap` 0.43.0, `edgegap-vibe-coded` 0.1.8, `edgegap-samples` 0.1.12 (catalog), Gemini queries in `evals/chat-canvas-routing-eval.json` and `evals/routing-eval.json`.

## 0.42.0 (unreleased)

`edgegap-chat-canvas` covers ChatGPT, from [netcode-sample-chatgpt-turf-painters](https://github.com/edgegap/netcode-sample-chatgpt-turf-painters). Verified on Edgegap on 2026-11-20: ChatGPT (chatgpt.com, Free plan, default model) wrote Turf Painters as one HTML file with the markers; its bots never moved and its `createWorld()` added the players itself, and one follow-up prompt fixed both; the split needed no edits to the block; two browser tabs played a round on a direct deployment (`?server=`), and through a matchmaker shared with the Claude sample two headless players and two browser tabs (Find match) were matched onto one deployment in about 15 s; every server stopped itself.

- `edgegap-chat-canvas` 0.2.0: ChatGPT in the description, verified list and steps; a check before saving the file (bots move, empty `createWorld()`, a start spot per `addPlayer()`, who drives the bots) with the fix prompt (`references/prompts.md` §3); how to get the exact file out of ChatGPT (ask for one code block, Copy code); new `references/chatgpt.md` and `assets/server-game-chatgpt.js` (bots fed before `step()`, tile scores, a round timer in the rules); the page fixes cover ChatGPT's (YOU label, solo loop online); one matchmaker profile per game, shared.
- Routing: `edgegap` 0.42.0, `edgegap-vibe-coded` 0.1.7, `edgegap-samples` 0.1.11 (catalog), ChatGPT queries in `evals/chat-canvas-routing-eval.json` and `evals/routing-eval.json`.

## 0.41.0 (unreleased)

A skill for games written in a chat as one HTML file, starting with Claude artifacts, from [netcode-sample-claude-star-snatch](https://github.com/edgegap/netcode-sample-claude-star-snatch). Verified on Edgegap on 2026-11-20: Claude (claude.ai, Opus 5.5, default settings) wrote Star Snatch as an artifact from one prompt with its rules between marker lines; the split script produced the server's rules with no edits to the block; two browser tabs joined one deployment with `?server=` and played a match, and the server stopped itself after it; through the matchmaker, two headless players and two browser tabs (Find match) were matched onto one deployment in about 15 s, played, and the server stopped itself 11 s after the match.

- `edgegap-chat-canvas` 0.1.0: SKILL.md (marker prompt, getting the file out, split, server, online page, direct path, optional matchmaker, changing the game later in the chat), `references/prompts.md`, `references/star-snatch.md`, `assets/split-artifact.mjs`, `assets/server-game.js`, `assets/page-online.js`.
- Routing: `edgegap` 0.41.0 (description and tables), `edgegap-vibe-coded` 0.1.6 (Claude artifacts go to the new skill; the sample listed), `edgegap-samples` 0.1.10 (catalog), new `evals/chat-canvas-routing-eval.json`, two queries in `evals/routing-eval.json`.

## 0.40.0 (unreleased)

Wording: the skills, README and this changelog state what was verified, and give each check as a step to take (prove it with a direct deployment, check it in the first end-to-end run, a test match before launch). Hand-off lists report what was tested.

- Versions: `edgegap` 0.40.0, `edgegap-browser-wasm` 0.1.1, `edgegap-cocos` 0.1.3, `edgegap-colyseus` 0.4.4, `edgegap-fal` 0.2.1, `edgegap-fishnet` 0.3.6, `edgegap-fusion` 0.1.7, `edgegap-fusion-simplefps` 0.1.5, `edgegap-godot` 0.2.6, `edgegap-launch` 0.3.2, `edgegap-manus` 0.2.3, `edgegap-matchmaking` 0.3.1, `edgegap-nakama` 0.2.3, `edgegap-ngo` 0.2.6, `edgegap-playfab` 0.3.5, `edgegap-purrnet` 0.3.6, `edgegap-relays` 0.1.2, `edgegap-samples` 0.1.9, `edgegap-supabase` 0.1.2, `edgegap-threejs` 0.3.8, `edgegap-ugs-matchmaker` 0.1.2, `edgegap-unity` 0.2.6, `edgegap-unreal` 0.4.2, `edgegap-vibe-coded` 0.1.5.

## 0.39.1 (unreleased)

- `edgegap-manus` 0.2.2: wording only, the Manus pages state what was verified.
- Versions: `edgegap` 0.39.1.

## 0.39.0 (unreleased)

The Manus sample is public, with the Edgegap matchmaker as an option: [netcode-sample-manus-orb-arena](https://github.com/edgegap/netcode-sample-manus-orb-arena). Verified on Edgegap 2026-11-20: two browser tabs clicked FIND MATCH, were matched onto one deployment and played; a client without a ticket was refused; the deployment stopped itself within 40 s of both leaving (about 2.5 min before the client closed its socket on `pagehide`).

- `edgegap-manus` 0.2.1: `references/self-host.md` §8 is the optional Find Match (server ticket check and start rule, client config, import map, GroupAgent flow, retries, `pagehide` close, matchmaker config and dashboard steps, the free-tier matchmaker limit). `assets/self-host/edgegap.js` gains `matchTickets`, `expectedPlayers`, `ticketAllowed()` and logs the match on boot.
- `edgegap-samples` 0.1.8: the catalog lists the sample.
- Versions: `edgegap` 0.39.0.

## 0.38.0 (unreleased)

Manus Game Dev stops before writing a multiplayer game until the user buys or starts a Manus Cloud Computer (checked 2026-11-20 on Manus 2.0 Lite, free plan). Asking Manus instead for "the game server binary so i can host it locally" gets a self-hostable Node.js WebSocket server, and that server runs on Edgegap. Verified end to end on 2026-11-20: Manus built the server and a browser client; with one bug fix and a drop-in self-stop it ran on Edgegap (app `manus-orb-arena`, WS + TLS Upgrade), two scripted players got 15 snapshots/s over wss, two browser tabs of the Manus client played one match, and the deployment stopped itself about 36 s after both left.

- `edgegap-manus` 0.2.0: two paths. New path A, `references/self-host.md`: the Cloud Computer message, the two verified Manus prompts (plus a one-shot prompt), getting the code out, the check that caught Manus's bug (snapshots stopped after the first one; its own test only checked joins), the self-stop hooks, image, app version, a two-tab test, next steps (Find Match via `edgegap-threejs`), and the answer to Manus's own "port forwarding or ngrok" follow-up. New `assets/self-host/`: `edgegap.js` (self-stop on no join / empty / match over, inert off Edgegap, no dependencies), `Dockerfile`, `ws-check.cjs` (message counts per client). `assets/manus-prompts.md` gains prompt 0. The Steam/backend flow is path B, unchanged. Description rewritten to trigger on the Cloud Computer request, self-hosting and port forwarding.
- Routing: `edgegap` 0.38.0 (table row and Manus paragraph), three more Manus queries in `evals/routing-eval.json`.

## 0.37.0 (unreleased)

A skill for browser and WebAssembly games, from [netcode-sample-threejs-rapier](https://github.com/edgegap/netcode-sample-threejs-rapier) (three.js 0.187 + Rapier 0.21 WASM physics, authoritative Node.js 22 server, client-side prediction, client on GitHub Pages), and the docs page "Make Your Browser (WebAssembly) Game Multiplayer". Verified locally on 2026-11-18: two headless players and two browser windows on one server, the image (63.5 MB compressed) started with `docker run --network none`, SIGTERM exit 0, the empty-server stop; the browser messages for mixed content, `ERR_CERT_COMMON_NAME_INVALID`, `ERR_SSL_PROTOCOL_ERROR`, `ERR_CONNECTION_REFUSED` and `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS` copied from Chrome 157 and Edge 157.

- `edgegap-browser-wasm` 0.1.0: SKILL.md (shared physics module → authoritative server → prediction client → slim image → WS + TLS Upgrade deployment → static client), `references/architecture.md`, `prediction.md`, `wasm-in-containers.md` (embedded vs separate `.wasm`, other WASM physics engines, pruning Rapier's unused files, scanners, `--provenance=false --sbom=false`), `troubleshooting.md`; templates in `assets/` copied from the sample.
- Routing: `edgegap` 0.37.0 (description and tables), `edgegap-threejs` 0.3.7 (related skills), `edgegap-samples` 0.1.7 (catalog), new `evals/browser-wasm-routing-eval.json`.

## 0.36.1 (unreleased)

[server-sample-godotsteam-dedicated-server](https://github.com/edgegap/server-sample-godotsteam-dedicated-server) now builds with the Edgegap Godot plugin (1.0.10, vendored), checked on 2026-11-18: the dock exported the server, built the image from the sample's Dockerfile and ran it locally, where the server logged on to Steam and a client's auth ticket was validated.

- `edgegap-godot` 0.2.5: `references/godotsteam.md` replaces the manual export and Docker commands with the plugin's dock and three Steam-specific settings: the preset's exclude filter, the dock's **Dockerfile path** set to the project's Dockerfile (the field resets when the editor restarts), and a `.dockerignore` that sends only `build/`. SKILL.md's Steam note says the same.
- Versions: `edgegap` 0.36.1, `edgegap-godot` 0.2.5.

## 0.36.0 (unreleased)

Most people who make games with fal.ai use a coding agent for the code and fal for the assets (the fal MCP, the `genmedia` CLI, fal's own game tutorials and skills), not fal Agent. `edgegap-fal` now leads with that path, from [netcode-sample-fal-relic-rumble](https://github.com/edgegap/netcode-sample-fal-relic-rumble) (Relic Rumble, a 3D Three.js game for 4), verified on Edgegap 2026-11-17: two headless players and two browser tabs matched through the matchmaker onto one deployment, a full match, self-stop 20 s after it; four rigged characters, three props, a floor texture and five sounds from fal for about $6.30 at list prices.

- `edgegap-fal` 0.2.0: two paths (A: coding agent + fal assets, B: fal Agent writes the code) that meet at the server phase. New `references/assets.md`: connecting the agent to fal (CLI key or MCP OAuth, the exhausted-balance 403), the models and prices used, concept prompts that auto-rig, Meshy's result shape (rigged GLB plus armature-only walk and run clips), shrinking for the web, and the Three.js loader pitfalls (a rigged GLB's plain bounding box is about 100 times off; clips in separate files; `SkeletonUtils.clone`). New `references/relic-rumble.md`: order of work (graybox and all Edgegap tests before any asset), files, settings, measurements, pitfalls. `references/prompts.md` gains the game brief for a coding agent and the asset-pass prompt. SKILL.md adds: every asset optional, no asset in the server image, art changes need no server build, a direct-deployment test before the matchmaker exists, a Docker login for another registry project (401), world models are out of scope.
- Routing: `edgegap` 0.36.0 (tables), `edgegap-vibe-coded` 0.1.4 lists the sample, `edgegap-samples` 0.1.6 adds it to the catalog, five more queries in `evals/fal-routing-eval.json`.

## 0.35.1 (unreleased)

From a sweep of the public repos against the skills (2026-11-16).

- `edgegap-godot` 0.2.4: new `references/godotsteam.md` for Steam games built on GodotSteam Server, from [server-sample-godotsteam-dedicated-server](https://github.com/edgegap/server-sample-godotsteam-dedicated-server) (verified on Edgegap 2026-11-09). It covers the shape, the Dockerfile (the plugin's default drops the GDExtension `.so` files), `run_callbacks()` on a headless server, and bringing players in through the matchmaker or Steam lobbies. SKILL.md points to it.
- The Cocos extension repo was renamed to [edgegap/buildtool-cocos-plugin](https://github.com/edgegap/buildtool-cocos-plugin); `edgegap-cocos`, `edgegap-colyseus`, the catalog and the README link the new name.
- `edgegap-samples` 0.1.5: the catalog lists the GodotSteam sample, and its last-commit dates were rechecked on 2026-11-16.
- Versions: `edgegap` 0.35.1, `edgegap-godot` 0.2.4, `edgegap-samples` 0.1.5.

## 0.35.0 (unreleased)

A skill for games written by fal Agent, from [netcode-sample-fal-orb-arena](https://github.com/edgegap/netcode-sample-fal-orb-arena) (Orb Arena), verified on Edgegap 2026-11-09: two headless players and two browser tabs on GitHub Pages matched onto one deployment, a full match, self-stop 9 s after it.

- New `edgegap-fal` 0.1.0: the fal Agent prompt that puts every rule in one DOM-free `rules.js` (with why each part is there), getting the code and generated art out of a fal chat, then the `edgegap-vibe-coded` and `edgegap-threejs` path. `references/edgegap-setup.md` has the app version fields for the MCP and for the dashboard (when the agent has no usable API token), the matchmaker config and its edit/restart path, GitHub Pages limits, and running the e2e test from GitHub Actions when the agent's sandbox can't reach Edgegap. `references/walkthrough.md` goes file by file.
- Images built by `docker/build-push-action` with its default provenance/SBOM attestations failed every deployment with `Unable to pull image from registry`; the same version pulled once the image was rebuilt with `provenance: false` and `sbom: false`. Both CI templates now set them: `edgegap-threejs` 0.3.6 (`assets/ci/server-image.yml`), `edgegap-manus` 0.1.9 (`assets/github/edgegap-game-server.yml`). `edgegap-troubleshoot` 0.2.4 has the row.
- Routing: `edgegap` 0.35.0 (description, tables), `edgegap-vibe-coded` 0.1.3 points fal games to the new skill and lists the sample, `edgegap-samples` 0.1.4 adds it to the catalog. New `evals/fal-routing-eval.json`. (Versions bumped past the ones main shipped while this was open.)

## 0.34.3 (unreleased)

Private Fleet egress is free up to 6 TB per host per month (about 18 Mbps sustained), the way bare-metal hosting includes bandwidth; above that, and on Edge Cloud, egress is $0.10 per GB (edgegap.com/pricing.md, checked 2026-11-13). The skills never mentioned egress, so agents couldn't factor it into a hosting recommendation.

- `edgegap` 0.34.3: the Private Fleet definition and the money section state both egress terms and when a fleet baseline removes most of the egress bill.
- `edgegap-launch` 0.3.1: cost control estimates egress from a measured match and puts steady or bandwidth-heavy traffic on a fleet; the persistent-servers section mentions the included egress.
- `edgegap` `references/agent-rules.md`: fleet hosts include egress, overflow deployments pay cloud egress.

## 0.34.2 (unreleased)

The LightNet relay sample ([edgegap/server-sample-lightnet-relay](https://github.com/edgegap/server-sample-lightnet-relay), PR #5, main `57bbd7b`) now runs in Unity WebGL builds: `LightNet/Runtime/Relay/RelayWebSocket.jslib` bridges `RelayWebSocket` to the browser's WebSocket, so the Mirror, FishNet, PurrNet and NGO relay transports connect over `wss://` to the relay version's `relay-ws` port (7778, TLS Upgrade). Passed on Edgegap 2026-11-09 for all four netcodes: desktop host + browser client, browser host + desktop client, browser + browser.

- `edgegap-relays`: the LightNet paragraph documents the WebGL build (URL options, Tanks > Build WebGL client), its limits (reliable/ordered only, a hidden browser host tab freezes, no `beacons` rule with the matchmaker). The "WebGL can't open UDP sockets" note now applies to the managed relays only, and the transport table and troubleshooting row send WebGL host/client games to the LightNet sample.
- `edgegap-unity`, `edgegap-fishnet`, `edgegap-purrnet`, `edgegap-ngo`: the host/client pointer to the sample says it works for desktop and WebGL.
- `edgegap-samples` catalog: the sample row lists Unity WebGL and its new last-commit date.
- Versions: `edgegap` 0.34.2, `edgegap-relays` 0.1.1, `edgegap-unity` 0.2.5, `edgegap-fishnet` 0.3.5, `edgegap-purrnet` 0.3.5, `edgegap-ngo` 0.2.5, `edgegap-samples` 0.1.3.

## 0.34.1 (unreleased)

Leftovers from 0.34.0 that still had the developer add the registry login to a version for `registry.edgegap.com`.

- `edgegap-ngo` §4 said `edgegap_create_app_version` needs the registry username and token in the call; it doesn't for registry.edgegap.com.
- `edgegap-playfab` (`references/game-server.md`) and `edgegap-manus` (`references/deploy.md`) still had the developer paste the Container Registry login onto the version.
- `edgegap-unity` §7 said the tool warns in `notes` when a version has no registry login. It doesn't: registry.edgegap.com gets `registry_profile: "Edgegap"`, and another private registry gets no login and no warning.
- The hand-off lists in `edgegap-threejs`, `edgegap-colyseus`, `edgegap-cocos`, `edgegap-nakama`, `edgegap-playfab`, `edgegap-ugs-matchmaker` and `edgegap-fusion` no longer give the developer "registry credentials on the app version"; `docker login` for the push stays.
- Unity plugin form (`edgegap-unity`, `edgegap-ngo`, `edgegap-fishnet`, `edgegap-purrnet`): "add registry credentials if asked" becomes "make sure the registry login is set (a Registry Profile, or the Container Registry username and token)". A stale login is fixed with a new version created by the tool without a login.
- The `Unable to pull image from registry` rows in the fishnet, godot, ngo and purrnet troubleshooting tables now give the fix: a new version created without a login.
- `evals/nakama-evals.json` expected outputs match.
- Not changed: `edgegap-launch`, since `edgegap/deploy-action` v0.1.0 still needs `registry-username`/`registry-token` as inputs.
- Versions: `edgegap` 0.34.1, `edgegap-unity` 0.2.4, `edgegap-ngo` 0.2.4, `edgegap-fishnet` 0.3.4, `edgegap-purrnet` 0.3.4, `edgegap-playfab` 0.3.4, `edgegap-manus` 0.1.8, `edgegap-threejs` 0.3.5, `edgegap-colyseus` 0.4.3, `edgegap-cocos` 0.1.2, `edgegap-nakama` 0.2.2, `edgegap-ugs-matchmaker` 0.1.1, `edgegap-fusion` 0.1.6, `edgegap-godot` 0.2.3.

## 0.34.0 (unreleased)

Edgegap now attaches its own registry login to a version: `POST /v1/app/{app}/version` takes `"registry_profile": "Edgegap"` for images on `registry.edgegap.com`, so nobody has to paste the Container Registry username and token on each version. Verified on Edgegap 2026-11-04: without a login and without the field, `verify_image` fails with `Unable to login with the given credentials`; with it, the version verifies, reads back with the login set, deploys and serves traffic. The field is case-sensitive (`"edgegap"` is a 404 `Registry profile edgegap not found`), is refused for any other `docker_repository` (400), and is create-only (`PATCH` answers 400 `Unknown arguments: registry_profile`).

- Every skill that told the developer to add the registry login to a version for `registry.edgegap.com` now says to leave `registry_username`/`registry_token` out: `edgegap_create_app_version` sends `registry_profile: "Edgegap"` (MCP 0.17.0+). A version created without it fails to pull, and the fix is a new version, not an update. The developer's registry login is still needed for `docker login`/`docker push`, and other registries still need their pull login.
- `edgegap-deployments-api` documents the field and its errors; the `edgegap-fusion` `app-version.json` example uses it instead of `private_username`/`private_token`.
- Not changed: what the engine plugins and `edgegap/deploy-action` send.
- Versions: `edgegap` 0.34.0, `edgegap-cocos` 0.1.1, `edgegap-colyseus` 0.4.2, `edgegap-containerize` 0.2.4, `edgegap-deployments-api` 0.2.13, `edgegap-eos-voice` 0.1.3, `edgegap-fishnet` 0.3.3, `edgegap-fusion` 0.1.5, `edgegap-fusion-simplefps` 0.1.4, `edgegap-godot` 0.2.2, `edgegap-manus` 0.1.7, `edgegap-nakama` 0.2.1, `edgegap-ngo` 0.2.3, `edgegap-playfab` 0.3.3, `edgegap-purrnet` 0.3.3, `edgegap-supabase` 0.1.1, `edgegap-threejs` 0.3.4, `edgegap-troubleshoot` 0.2.3, `edgegap-unity` 0.2.3, `edgegap-unreal` 0.4.1, `edgegap-vibe-coded` 0.1.2.

## 0.33.1 (unreleased)

Fixes the idle timeout added in 0.32.1, which dropped players who had only switched tabs. Found on Edgegap with Thin Ice Tussle on 2026-11-04: with `IDLE_TIMEOUT_S=30`, a hidden tab sent no input (no animation frames), so its player was disconnected, and when the other player left the server stopped.

- `edgegap-threejs` 0.3.3:
  - `net.js` sends `{t:"ping"}` every 5 s from a timer, which keeps running in background tabs. The server counts any message as activity.
  - `room.js` pings every socket every 10 s and drops one that misses a pong, which catches lost networks and killed tabs within about 20 s. It also logs socket errors instead of leaving them unhandled.
  - The recommended `IDLE_TIMEOUT_S` is now 75 s, because Chrome slows hidden-tab timers to once a minute after 5 minutes.
  - Verified on Edgegap: after one of two players left, the other, in a background tab, kept playing over 100 s, and the server stopped 24 s after the last one left.
  - Troubleshooting has a row for players dropped while still in the game.
- `edgegap-vibe-coded` 0.1.1: same recommendation (75 s, with the heartbeat).
- Versions: `edgegap` 0.33.1, `edgegap-threejs` 0.3.3, `edgegap-vibe-coded` 0.1.1.

## 0.33.0 (unreleased)

A skill for vibe-coded games, from the two vibe-coded samples ([Thin Ice Tussle](https://github.com/edgegap/netcode-sample-threejs-thin-ice-tussle), verified on Edgegap 2026-11-04, and [Orb Herders](https://github.com/edgegap/netcode-sample-threejs-vibe-coded), 2026-11-03).

- New `edgegap-vibe-coded` 0.1.0: a single-player browser game made with an AI tool, taken to online matches while solo play keeps working. Phase 0 checks the game against network delay (no client prediction in the templates: what feels fine, what needs care, what needs a design change), gets the code out of Lovable, Bolt, v0 or a single-file artifact into a repo, and finds the rules. Then one rules file shared by the page and the server, the `edgegap-threejs` templates for the rest, the account steps only the developer can do, and a hand-off. `references/walkthrough.md` goes through Thin Ice Tussle's `before` to `after` diff file by file with the prompts; `references/public-demo.md` covers an always-on matchmaker with servers that stop within seconds (measured stop times), free-tier limits (one deployment, matchmaker stops after about 3 hours), the missing deployment cap, the splash page and going public.
- Routing: `edgegap` 0.33.0 (description and tables), `edgegap-threejs` 0.3.2 points single-player vibe-coded games to the new skill, `edgegap-samples` 0.1.2 lists it for both vibe-coded samples. New `evals/vibe-coded-routing-eval.json`; the vibe-coded prompt in `evals/samples-routing-eval.json` now expects `edgegap-vibe-coded`.

## 0.32.1 (unreleased)

From running Thin Ice Tussle ([edgegap/netcode-sample-threejs-thin-ice-tussle](https://github.com/edgegap/netcode-sample-threejs-thin-ice-tussle)) with a matchmaker that stays up while every deployment comes and goes (verified on Edgegap 2026-11-04).

- `edgegap-threejs` 0.3.1:
  - `room.js`: `IDLE_TIMEOUT_S` disconnects a player who sent nothing during play (close code 4000). Closed or backgrounded tabs kept their WebSocket open and one match ran 132 s with nobody playing; with `IDLE_TIMEOUT_S=30` an abandoned match stopped at 48 s. `shell.js` tells the player why.
  - `server.md` §7: the quick-stop env set for an always-on matchmaker (`EMPTY_TIMEOUT_S=10`, `FIRST_JOIN_TIMEOUT_S=45`, `IDLE_TIMEOUT_S=30`, `RESULTS_SECONDS=8`, `REQUIRE_TICKET=1`, restart policy never), with measured stop times.
  - `tools/e2e.mjs` counts a deployment as stopped after three failed requests in a row: one failed request through the TLS proxy reported a stop while the deployment still ran.
  - `assets/ci/server-image.yml`: the local match must last long enough to produce a result (a 20 s match failed a round-based game's CI).
  - Troubleshooting rows for both.
- `edgegap-samples` 0.1.1: the vibe-coded samples use tags, not branches.
- Versions: `edgegap` 0.32.1, `edgegap-threejs` 0.3.1, `edgegap-samples` 0.1.1.

## 0.32.0 (unreleased)

Three new skills and Unreal moved onto Edgegap's Unreal SDK.

- `edgegap-unreal` 0.4.0: the [Edgegap Unreal SDK](https://github.com/edgegap/sdk-unreal-engine) (beta, `main` 0.1.1) is the recommended path on UE 5.0 to 5.8. It covers the matchmaker client with beacon pings, the server's ticket check (`EdgegapGameMode::CheckPreLogin` from an existing game mode's `PreLogin`, or `EdgegapGameModeBase` for games without one), MM env helpers and `Self Stop`. The hand-written subsystems in `assets/unreal/Source/` are the fallback outside that range or without a plugin. New `references/sdk.md`. What changed from the drop-ins:
  - The SDK doesn't stop an empty server by itself, so the game needs end-of-match code.
  - Beacons are UDP with a TCP fallback.
  - Players queue as a one-member group.
  - Settings and console command names are different.
  - Never install the SDK, the drop-ins and the Lyra plugin together: they share class names.
  - Live runs on UE 5.8.
- `edgegap-matchmaking` 0.3.0: Unreal developers are pointed to the SDK, not their own client or ticket check. Unity Matchmaker goes to `edgegap-ugs-matchmaker`, and the UGS row points to Unity's own repo.
- New `edgegap-ugs-matchmaker` 0.1.0: keep Unity Matchmaker (UGS), for example when leaving Multiplay Hosting, and have Unity's `EdgegapAllocator` Cloud Code module start one Edgegap server per match. The module was merged into Unity-Technologies/matchmaker-hosting-providers on 2026-01-29, with a timeout fix on 2026-10-08; Edgegap's fork is older. Covers the UGS CLI deploy, the `EDGEGAP_API_TOKEN` secret, the queue's Cloud Code hosting, `player_ip` in ticket custom data, the client ticket flow, and `MATCH_ID` plus self-stop on the server. Written from the module's code, tests and Unity's docs.
- New `edgegap-cocos` 0.1.0: Cocos Creator 3.8 games whose server is not Colyseus. It covers:
  - A Node.js `ws` server skeleton with self-stop and a ticket check, plus a Dockerfile.
  - Deploying with the Edgegap Cocos extension (2.0) or the MCP.
  - A Cocos WebSocket client with a first-connection retry, and Find Match with `@edgegap/sdk`.
  - WeChat and Douyin mini-game domain allowlists, which a new deployment hostname per match runs into.
  - Tested locally (Node 22 and Docker: two clients, ticket check, self-stop call).
- New `edgegap-samples` 0.1.0: a catalog of every public Edgegap sample, SDK and tool. For each: stack, last commit on the default branch (checked 2026-11-04), current, dated or legacy, and the skill that covers it. Flags the 2024 Unity samples and relay samples as legacy, and Edgegap's UGS fork as stale.
- `edgegap` 0.32.0: routes UGS Matchmaker to `edgegap-ugs-matchmaker`, Cocos without Colyseus to `edgegap-cocos`, and sample requests to `edgegap-samples`. `edgegap-colyseus` 0.4.1 and `edgegap-deployments-api` 0.2.12 point to the new skills.
- Evals: `ugs-matchmaker-routing-eval.json`, `cocos-routing-eval.json` and `samples-routing-eval.json` are new. The UGS prompts in the PlayFab and matchmaking routing evals now expect `edgegap-ugs-matchmaker`. `unreal-evals.json` accepts the SDK or the drop-ins with a stated reason.
- Versions: `edgegap` 0.32.0, `edgegap-unreal` 0.4.0, `edgegap-matchmaking` 0.3.0, `edgegap-colyseus` 0.4.1, `edgegap-deployments-api` 0.2.12, `edgegap-ugs-matchmaker` 0.1.0, `edgegap-cocos` 0.1.0, `edgegap-samples` 0.1.0.

## 0.31.0 (unreleased)

Lessons from turning a vibe-coded single-player Three.js game into online multiplayer with an agent, the MCP and these skills ([edgegap/netcode-sample-threejs-vibe-coded](https://github.com/edgegap/netcode-sample-threejs-vibe-coded), verified end to end on Edgegap on 2026-11-03: direct deployment, matchmaker e2e, two browser tabs on the GitHub Pages origin, self-stop every time).

- `edgegap-threejs` 0.3.0:
  - Single-player games keep their solo mode: the rules move into one DOM-free module that the page and `server/game.js` both import, the Dockerfile copies it, and its bot logic drives the headless test players (`server.md` §9).
  - `tools/e2e.mjs` gets a direct mode (`SERVER_URL=wss://...`, no matchmaker) for the Phase 3 check on one deployment, and skips the self-stop wait for local `ws://` servers.
  - `assets/ci/`: `server-image.yml` (local headless match, then build and push a UTC-tagged `linux/amd64` image) and `pages.yml` (client on GitHub Pages). `deploy.md` §5 covers the secrets the developer sets, and Pages needing a public repo on a free GitHub plan (422 otherwise) plus a secret scan first.
  - App versions get `restart_policy: "never"`. The registry login step says `edgegap_get_registry_credentials` can't return it for a regular API token and to check for an existing `docker` login first.
  - Logs: read them while the test match is on, because a self-stopping deployment takes them with it. Short test matches via deployment env vars.
  - Troubleshooting: idle test clients let bots win in about a minute (not a crash); hidden automated tabs get no `requestAnimationFrame` (use `window.__game`, add a `tick(dt)` hook for per-frame solo modes); the Pages 422; the registry-credentials 403.
- `edgegap-local-testing` 0.3.0: `assets/parity.sh` runs the whole local battery against any image (boot and time to READY, random external port with an optional real client, two servers, secrets in logs, SIGTERM drain, self-stop). Passes a Node.js WebSocket server, fails a shell-form CMD at the drain check. Smoke test: read logs during the match, short timers via deployment env vars.
- `edgegap-server-design` 0.2.1, `edgegap-containerize` 0.2.3: restart policy Never can be set with the MCP (`restart_policy`, MCP 0.16.0 and later).
- Versions: `edgegap` 0.31.0, `edgegap-threejs` 0.3.0, `edgegap-local-testing` 0.3.0, `edgegap-server-design` 0.2.1, `edgegap-containerize` 0.2.3.

## 0.30.0 (unreleased)

- New `edgegap-supabase` 0.1.0: Supabase as the game backend with Edgegap game servers. Anonymous sign-in, profiles with Row Level Security (players rename themselves, never change wins), a `matchmaking` Edge Function that holds the matchmaker token and ties each ticket to a user (group API; the row is keyed by `member_id` because `ticket_id` stays `null` until the player is matched), a game server that verifies Supabase access tokens against the project's JWKS with `jose` and holds no Supabase key, a `report-match` Edge Function and `record_match()` that only accept players with their own unused ticket, a live Realtime leaderboard, a cancel that also runs when the page closes mid-search (keepalive request), and a headless e2e. Templates from [edgegap/netcode-sample-threejs-supabase](https://github.com/edgegap/netcode-sample-threejs-supabase), verified end to end on Edgegap on 2026-11-03 with a hosted Supabase project (CLI 3.0.0, supabase-js 2.118.0).
- `edgegap-threejs` 0.2.1: points browser games whose players must sign in at `edgegap-supabase`.
- `edgegap` 0.30.0: routes Supabase backends to `edgegap-supabase`.
- Versions: `edgegap` 0.30.0, `edgegap-supabase` 0.1.0, `edgegap-threejs` 0.2.1.

## 0.29.0 (unreleased)

The browser and Node.js templates use Edgegap's official JavaScript SDK, [`@edgegap/sdk`](https://github.com/edgegap/sdk-js-sessions-matchmaker-server-browser) 1.1.0, instead of hand-written matchmaker calls. The Three.js templates follow the same change in [edgegap/netcode-sample-threejs-minigames](https://github.com/edgegap/netcode-sample-threejs-minigames) (PR #2).

- `edgegap-threejs` 0.2.0: Find Match in `shell.js` uses the SDK's `GroupAgent` (group of one, retries on 429/5xx, `getConnectionUrl`), and the SDK loads through the import map with an SRI `integrity` hash. `assets/client/matchmaker.js` is gone; `client.md` §5 has the snippet for games with their own UI. `server/edgegap.js` reads `ARBITRIUM_*`/`MM_*` with `DeploymentEnvironment` and `MatchEnvironment`, and self-stops through `SafeHttpRequest`. `tools/e2e.mjs` queues through `GroupAgent`. The server needs Node 22 or later. Docs now describe the group endpoints the SDK calls. Verified on Edgegap on 2026-11-02 with the skeleton game: headless e2e (2 players, one deployment, full match, self-stop) and a browser Find Match with `REQUIRE_TICKET=1`.
- `edgegap-colyseus` 0.4.0: `assets/client/js/Matchmaker.ts` keeps its API (`findMatch()`, `cancel()`, plus `ticketId`) but wraps the SDK's `GroupAgent`; `npm i @edgegap/sdk`. Run in Chrome against a live Edgegap matchmaker (match, `wss://` URL, ticket accepted; the server was the Three.js skeleton, not a Colyseus room), and Cocos Creator 3.8.8 bundles it in a web-desktop build of the tic-tac-toe sample. Other client SDKs are pointed at the plain-HTTP Godot template for porting.
- `edgegap-matchmaking` 0.2.0: names Edgegap's Unity and JS SDKs, and `references/backfill.md` points Node, Bun and Deno servers at the SDK's `ServerAgent`.
- Versions: `edgegap` 0.29.0, `edgegap-threejs` 0.2.0, `edgegap-colyseus` 0.4.0, `edgegap-matchmaking` 0.2.0.

## 0.28.0 (unreleased)

New samples and integrations from the Edgegap repos, and the relays skill.

- `edgegap-unreal` 0.3.0: `references/lyra.md` for Lyra projects with [edgegap/game-sample-unreal-engine-lyra](https://github.com/edgegap/game-sample-unreal-engine-lyra) (UE 5.8, `EdgegapIntegration` plugin, EOS sessions, a matchmaker profile per playlist; verified on Edgegap 2026-11-02). Phase 0 spots Lyra projects and Betide's third-party Edgegap Integration Kit.
- New `edgegap-relays` 0.1.0: Edgegap managed relays for host/client games (relay profile token, lobby service, LightNet relay transport, offline emulator). Tested end to end with the relay emulator; it also points to the LightNet relay deployment, verified on Edgegap. Routed from `edgegap` and the Unity netcode skills.
- `edgegap-playfab` 0.3.2: leaving PlayFab Multiplayer Servers without PlayFab Matchmaking points to [edgegap/backend-game-sample-unity-mirror-playfab-mps](https://github.com/edgegap/backend-game-sample-unity-mirror-playfab-mps).
- `edgegap-unity` 0.2.2 and `edgegap-ngo` 0.2.2: projects on Unity Matchmaker / Multiplay are pointed at Unity's official `EdgegapAllocator` module (`edgegap-matchmaking` third-party reference).
- `edgegap-fusion` 0.1.4: links the published BR200 kit repo [edgegap/netcode-game-sample-photon-fusion2-battleroyale-200](https://github.com/edgegap/netcode-game-sample-photon-fusion2-battleroyale-200).
- `edgegap-fishnet` 0.3.2, `edgegap-purrnet` 0.3.2: route managed relays to `edgegap-relays`.
- Versions: `edgegap` 0.28.0, `edgegap-unreal` 0.3.0, `edgegap-relays` 0.1.0, `edgegap-playfab` 0.3.2, `edgegap-unity` 0.2.2, `edgegap-ngo` 0.2.2, `edgegap-fusion` 0.1.4, `edgegap-fishnet` 0.3.2, `edgegap-purrnet` 0.3.2.

## 0.27.0 (unreleased)

Synced with the Edgegap repos as of 2026-11-02.

- Unity plugin 3.2.2 (edgegap/buildtool-unity-plugin#62) no longer runs `env` in its Dockerfile, so the self-stop token stays out of deployment logs. `edgegap-unity`, `edgegap-ngo`, `edgegap-fishnet` and `edgegap-purrnet` `references/deploy.md` describe the fixed Dockerfile and how to drop an old commit locked in `Packages/packages-lock.json`; `edgegap-playfab`, `edgegap-fusion` and `edgegap-fusion-simplefps` say the dump was 3.2.1 and older.
- `edgegap-nakama` 0.2.0: Nakama 3.41.0, `nakama-pluginbuilder:3.41.0`, nakama-common v1.48.0, Go 1.27.1 and nakama-edgegap `cd9022a` (edgegap/backend-nakama-edgegap-plugin#12). Verified on 2026-11-02: the module built, Nakama 3.41.0 loaded it and registered every RPC and hook, email sign-in worked and a player's `report_match_result` was refused, against a mock Edgegap API. Matchmaking into a real deployment was not re-run on 3.41.
- LightNet relay: `edgegap` (relay guidance and glossary), `edgegap-unity`, `edgegap-fishnet`, `edgegap-purrnet` and `edgegap-ngo` point developers who keep host/client at [edgegap/server-sample-lightnet-relay](https://github.com/edgegap/server-sample-lightnet-relay), a relay deployed on Edgegap with transports for Mirror, FishNet, PurrNet and NGO and an optional matchmaker (verified on Edgegap, 2026-11-02).
- `edgegap-unreal` 0.2.0: `references/engine-setup.md` §6 builds the Linux server in Epic's `dev-slim` container image without a source engine (edgegap/buildtool-unreal-scripts 1.1.0, or RunUAT in the container) with the UE 5.8 pitfalls met on Lyra and on a minimal project (`-SkipCookingEditorContent` cook failure, Zen oplog, UBA crash, `DefaultServerTarget`, installed-engine target settings, CustomConfig); `references/troubleshooting.md` gets EOS sessions with a dedicated server (IpNetDriver, sessions not lobbies, external port in `SESSION_ATTR_SERVERPORT`, server login settings, PostConfigInit config, ServerTravel kicks).
- Versions: `edgegap` 0.27.0, `edgegap-unity` 0.2.1, `edgegap-ngo` 0.2.1, `edgegap-fishnet` 0.3.1, `edgegap-purrnet` 0.3.1, `edgegap-fusion` 0.1.3, `edgegap-fusion-simplefps` 0.1.3, `edgegap-playfab` 0.3.1, `edgegap-nakama` 0.2.0, `edgegap-unreal` 0.2.0.

## 0.26.0 (unreleased)

`edgegap-playfab` 0.3.0: only the matched players can join the Edgegap server, still with no secret on it, and the Windows test clients build again after a server build. Synced from edgegap/backend-game-sample-unity-playfab-matchmaker-fishnet-spaceedge#3.

- Join tokens: `StartEdgegapDeployment` derives one token per member (`src/lib/join.js`, HMAC keyed with the title secret) and passes them in the hidden `EDGEGAP_JOIN_TOKENS`; `EdgegapDeploymentReady` writes each player's token into `EdgegapServer`; the client sends it on connect; `assets/unity/JoinTokenAuthenticator.cs` (FishNet) admits only those tokens, and a rejoin replaces a stale connection. `references/game-server.md` §4 replaces the old "optional" session-ticket design and covers NGO, Mirror, Unreal and Godot.
- `EdgegapPluginBuild.BuildClient`: after the plugin's server build, Unity stays on the Dedicated Server subtarget, so `-buildWindows64Player` fails with "Dedicated Server support for Win is not installed". The other Unity skills that suggest `-buildWindows64Player` for test clients have the same problem.
- `-connect host:port -joinToken t` on the client tests a local container without PlayFab.
- `assets/azure-functions/test/`: `npm test` for the tokens and the deployment request.
- Wording: Microsoft calls JavaScript CloudScript "classic" (devdocs), not "Legacy".
- Verified on 2026-10-29: `npm test`, the plugin's server build and its Dockerfile without `env` (edgegap/buildtool-unity-plugin#62, released in plugin 3.2.2) in Docker, headless Windows clients: matched tokens admitted, wrong and missing tokens rejected, a killed client rejoined at once, no environment in the logs.
- Versions: `edgegap` 0.26.0, `edgegap-playfab` 0.3.0.

## 0.25.0 (unreleased)

Cocos Creator projects build, upload and test-deploy their server with the revived [Edgegap Cocos extension](https://github.com/edgegap/edgegap-cocos-plugin) 2.0 (edgegap/edgegap-cocos-plugin#1), as Unity and Godot projects do with their plugins.

- `edgegap-colyseus` 0.3.0: Phase 2 points Cocos projects at the extension; `references/clients.md` covers installing and presetting it (`settings/v2/packages/edgegap-extension.json`), quick-start vs regular tokens (`403 This token is not a quick start token`), and its headless `scripts/e2e.mjs`; two troubleshooting rows.
- Verified on 2026-10-29 with edgegap/backend-game-sample-cocos-colyseus-tictactoe, which now vendors the extension: built, ran locally, pushed, created and updated a version, deployed, two bots played over `wss://`, server stopped. The panel itself was not clicked through in the GUI editor.
- Versions: `edgegap` 0.25.0, `edgegap-colyseus` 0.3.0.

## 0.24.0 (unreleased)

`edgegap-colyseus` covers Cocos Creator clients, verified on a new sample.

- New sample [edgegap/backend-game-sample-cocos-colyseus-tictactoe](https://github.com/edgegap/backend-game-sample-cocos-colyseus-tictactoe), a fork of Colyseus's Cocos tic-tac-toe demo upgraded to Cocos Creator 3.8.8 and Colyseus 0.17, built from this skill's templates. Verified on Edgegap on 2026-10-29: two bots, then the Cocos web-desktop build against a bot, matched by matchmaker 3.3.2 and played to the end; the server stopped itself.
- `edgegap-colyseus` 0.2.0: Cocos Creator in the description and Phase 4; `references/clients.md` gets a Cocos Creator 3.x section (which SDK bundle matches a 0.17 server, wiring `Matchmaker.ts` and `joinWithRetry.ts` into a component, porting 0.14 state callbacks, `onChange` on arrays passing `(index, value)`, headless build exit code 36, background tabs, mini-game domain allowlists); three troubleshooting rows.
- `edgegap` routes Cocos Creator games with a Colyseus server to `edgegap-colyseus`.
- `evals/colyseus-routing-eval.json`: three Cocos queries.
- Versions: `edgegap` 0.24.0, `edgegap-colyseus` 0.2.0.

## 0.23.1 (unreleased)

The Edgegap Godot plugin 1.0.10 (edgegap/buildtool-godot-plugin#3) fixed the two caveats `edgegap-godot` 0.2.0 documented: its default Dockerfile no longer prints the environment (which put `ARBITRIUM_DELETE_TOKEN` in deployment logs) and runs Godot under tini, and the plugin no longer declares global class names.

- `edgegap-godot` 0.2.1 asks for plugin 1.0.10 or newer, describes the fixed Dockerfile, and keeps the old behavior only as troubleshooting rows (update the plugin). The settings template stays `EdgegapGameSettings`, so it loads next to older plugin versions too.
- Verified on game-sample-godot-arena-shooter with plugin 1.0.10: the image ran on Edgegap with no environment in the logs.
- Versions: `edgegap` 0.23.1, `edgegap-godot` 0.2.1.

## 0.23.0 (unreleased)

The Unity skills build, containerize, upload and deploy the server with the [Edgegap Unity plugin](https://github.com/edgegap/buildtool-unity-plugin) (`com.edgegap.unity-servers-plugin`, **Tools → Edgegap Server Hosting**) instead of their own build script and Dockerfile, as `edgegap-godot` 0.2.0 does with the Godot plugin. The plugin is maintained by Edgegap across Unity versions and handles what the scripts did not: Addressables, `buildx` on Apple Silicon, Docker's PATH on macOS, the Linux build modules and the registry login. The agent keeps the game code, the matchmaker and the MCP work.

- `edgegap-ngo` 0.2.0, `edgegap-purrnet` 0.3.0, `edgegap-fishnet` 0.3.0, `edgegap-unity` 0.2.0, `edgegap-playfab` 0.2.0: Phase 1 adds the plugin next to the SDK; Phases 3 and 4 hand the developer the plugin's buttons in order (Build server, Containerize, Deploy local container with explicit `-p`, Upload image and Create app version, Deploy to cloud), with the dashboard version form for the port and registry login. The command-line route moves to `references/deploy.md`: `assets/unity/Editor/EdgegapPluginBuild.cs` calls the plugin's own build (its `EdgegapBuildUtils` is internal, so by reflection), then `docker build -f <plugin>/Editor/Dockerfile` and `docker run --env-file <plugin>/Editor/EdgegapMock.env`.
- Removed `assets/docker/Dockerfile` and `assets/unity/Editor/EdgegapServerBuild.cs` from those skills; `assets/docker/.dockerignore` stays, since the plugin sends the project root as Docker context. Test clients: `assets/unity/Editor/EdgegapClientBuild.cs` (WebGL or desktop), or Unity's `-buildWindows64Player`.
- Documented the plugin's caveats: its Dockerfile runs `env` (the self-stop token shows in that deployment's logs), its default local run maps a random host port, its mock env runs the self-stop timers, its default tag is `yy.MM.dd-HH.mm.ss-UTC` (keep `YYYYMMDD-HHMM`), and a stale registry login on an old version fails with `Unable to login with the given credentials`.
- Found while testing: Unity's `-standaloneBuildSubtarget Server -buildLinux64Player` made a regular player build twice the size of the Dedicated Server build on 6000.0.54f1, so the skills don't offer it.
- `edgegap-ngo` `SKILL.md` is shorter than 0.1.6 (1,522 words vs 1,536) despite the plugin steps.
- `evals/evals.json`, `fishnet-evals.json`, `purrnet-evals.json`: the build assertions expect the plugin build instead of a hand-written Dockerfile.
- Verified with plugin 3.2.1 on five samples, each now on the plugin (open PRs): Boss Room (Unity 6000.0.54f1), PurrNet Incremental (6000.3.11f1), FishNet WebGL matchmaker and PlayFab SpaceEdge (2021.3.45f2), Megacity Metro (6000.1.0f1). For each: the plugin's build through `EdgegapPluginBuild`, its Dockerfile, and a container with its mock env where the server started on its port (Megacity needs `UNITY_COMMANDLINE_ARGS=-port 7979` to bind 0.0.0.0). Boss Room's image was also pushed to the Edgegap registry.

## 0.22.2 (unreleased)

Every other `edgegap/*` link follows the repository renames too, so none depends on a GitHub redirect (a redirect stops working if someone recreates the old name):

- Samples and plugins: `netcode-game-sample-unity-fishnet-hashgrid`, `netcode-game-sample-unity-ngo-bossroom`, `netcode-game-sample-unity-purrnet-incremental`, `netcode-game-sample-photon-fusion2-simple-fps`, `netcode-game-sample-webgl-mirror-tanks`, `backend-game-sample-threejs-colyseus-tanks`, `backend-game-sample-godot-nakama-fishgame`, `game-sample-godot-arena-shooter`, `game-sample-unreal-engine-topdown`, `backend-nakama-edgegap-plugin`, `backend-nakama-unity-template-model`, `buildtool-unity-plugin`, the MCP server at `llm-mcp-server`, and the Unity SDK at `sdk-unity-sessions-matchmaker-server-browser` (same package, `com.edgegap.unity-sdk`). Link texts use the new names.
- Unchanged on purpose: the Go module path `github.com/edgegap/nakama-edgegap` in `go.mod`, `go.sum`, imports and `go get` commands, because the plugin's own `go.mod` still declares it. `edgegap-nakama` `references/infra.md` now says so. Eval fixtures and older changelog entries are unchanged.
- `edgegap-matchmaking`: the Open Match row no longer links `edgegap/open-match-demo`, which is private.
- Versions: `edgegap` 0.22.2, `edgegap-deployments-api` 0.2.11, `edgegap-colyseus` 0.1.7, `edgegap-eos-voice` 0.1.2, `edgegap-fishnet` 0.2.9, `edgegap-fusion-simplefps` 0.1.2, `edgegap-matchmaking` 0.1.3, `edgegap-nakama` 0.1.3, `edgegap-ngo` 0.1.7, `edgegap-purrnet` 0.2.2, `edgegap-unity` 0.1.19, `edgegap-unreal` 0.1.3.

## 0.22.1 (unreleased)

Links follow the repository renames: the install commands, clone URL, security advisory link and issue template point at `edgegap/llm-agent-skills` (was `edgegap/edgegap-agent-skills`), and the PlayFab sample links point at [backend-game-sample-unity-playfab-matchmaker-fishnet-spaceedge](https://github.com/edgegap/backend-game-sample-unity-playfab-matchmaker-fishnet-spaceedge) (was `sample-playfab-matchmaker-fishnet`).

- Versions: `edgegap` 0.22.1, `edgegap-playfab` 0.1.2, `edgegap-deployments-api` 0.2.10.

## 0.22.0 (unreleased)

`edgegap-godot` (0.2.0) builds the server with the [Edgegap Godot plugin](https://github.com/edgegap/buildtool-godot-plugin) instead of a hand-written preset, Dockerfile and registry login. The plugin's editor dock exports the Linux dedicated server, builds and runs the image, pushes it with the account's own registry credentials and deploys a test server; the agent writes the game code, the app version and the matchmaker. Validated on [game-sample-godot-arena-shooter](https://github.com/edgegap/game-sample-godot-arena-shooter), which now uses the plugin.

- Phases 2 and 3 install the plugin into `addons/edgegap` and follow its dock (Export server, Containerize, Deploy locally, Upload). The command-line equivalent (`--export-release "Edgegap Linux Server"` and `docker build -f addons/edgegap/defaults/Dockerfile --build-arg SERVER_BUILD_PATH=build/edgegap-linux-server .`) stays for CI and editor-less runs.
- The settings template's class is now `EdgegapGameSettings`: the plugin declares a global `class_name EdgegapSettings`, and the clash stops the plugin from loading (measured on the sample: `Class "EdgegapSettings" hides a global script class`). Troubleshooting lists all of the plugin's class names.
- `assets/docker/Dockerfile` removed: the plugin's default Dockerfile runs a Dedicated Server export with no arguments (it starts headless, and `EdgegapServer` starts from the `dedicated_server` feature). `assets/docker/.dockerignore` now keeps only `build/edgegap-linux-server.*`, since the plugin sends the project root as build context. `assets/godot/export_presets.server.cfg` is the plugin's preset (`build/edgegap-linux-server.x86_64`, `embed_pck=false`), for allowlist projects and headless exports.
- `references/deploy.md` documents each dock step, two caveats of the plugin's Dockerfile (Godot as PID 1 ignores SIGTERM; it prints the environment, `ARBITRIUM_DELETE_TOKEN` included, to the deployment logs), and keeps the timestamp tag rule over the plugin's default tag.
- `evals/godot-evals.json`: tasks 1 and 2 expect the plugin build instead of a tini Dockerfile.
- Versions: `edgegap` 0.22.0, `edgegap-godot` 0.2.0.
- Not re-run: the Godot task and routing evals.

## 0.21.1 (unreleased)

Matchmaker templates no longer carry an empty `expansions` object (review feedback on the Boss Room sample, 2026-10-28): an empty `"expansions": {}` read as "fill in an expansion here". The key is optional, so profiles without an expansion stage now leave it out.

- Removed `"expansions": {}` from the `casual` templates (Colyseus, FishNet WebGL, Godot, NGO, PurrNet, Unity), `edgegap-manus` `manus-modes-regions.json`, `edgegap-threejs` `several-games.json`, and `edgegap-matchmaking` `casual-backfill.json` and `modes.json`. Templates with real expansion stages are unchanged.
- `edgegap-unity` `references/matchmaker.md`: the inline example drops the key, and the field list says `expansions` appears only when a rule relaxes over time.
- Versions: `edgegap` 0.21.1, `edgegap-colyseus` 0.1.6, `edgegap-fishnet` 0.2.8, `edgegap-godot` 0.1.6, `edgegap-manus` 0.1.6, `edgegap-matchmaking` 0.1.2, `edgegap-ngo` 0.1.6, `edgegap-purrnet` 0.2.1, `edgegap-threejs` 0.1.3, `edgegap-unity` 0.1.18.
- Not uploaded to a matchmaker: Edgegap's docs call `expansions` optional but every docs example includes it.

## 0.21.0 (unreleased)

Guidance for the tools @edgegap/mcp 0.14.0 adds (not released yet), and a once-per-conversation skills update check, as Gameye's skill asks of agents.

- `edgegap` `references/agent-rules.md`: check the installed skills with `edgegap_update_skills` once per conversation and ask before `apply` (the local server only runs updaters with `EDGEGAP_ENABLE_SKILLS_UPDATE=1`); `allow_long_running` only after asking, without lowering `max_duration` on a live version; delete only test apps and versions you created; stop deployments a refused deploy still created; deploy webhooks only to the developer's own URLs; private fleet hosts and `private_host_ids`; Endpoint Storage to keep logs; asking before deletes and Endpoint Storage. `SKILL.md` summary and the update hint mention `edgegap_update_skills`.
- `edgegap-troubleshoot`: how to keep logs with Endpoint Storage.
- `edgegap-deployments-api` `references/api-reference.md`: deployment tags (list, remove), report, deleting apps and versions, private fleets, Endpoint Storage and pull profiles, from the public spec (pin unchanged).
- Versions: `edgegap` 0.21.0, `edgegap-troubleshoot` 0.2.2, `edgegap-deployments-api` 0.2.9.
- The new MCP tools are tested against a mock API only; none of this guidance was run on Edgegap.

## 0.20.0 (unreleased)

Partial matches no longer get an expansion stage, and PurrNet uses port 7777.

- Matchmaker guidance (user, 2026-10-27): a profile with `min_team_size < max_team_size` already allows partial matches, and they form by the time tickets reach `ticket_expiration_period`. The fix for a slow partial match is the short `30s` expiration, not an expansion: expansions cost the matchmaker a lot of performance. This replaces the 0.13.x rule that every such profile needs an expansion stage.
  - The `15` s expansion that only repeated `min_team_size` is gone from the `casual` templates (Colyseus, FishNet, Godot, NGO, PurrNet, Unity) and from `casual-backfill.json` and `modes.json` `squads` in `edgegap-matchmaking`. Expansions that relax a rule (solo play, latency, skill) stay.
  - `SKILL.md`, `references/matchmaker.md` and `references/troubleshooting.md` in those skills, `edgegap-matchmaking` `references/profiles.md`, `edgegap-troubleshoot`, and `edgegap` `references/agent-rules.md`: say so, and tell agents to leave `expansions` out of `edgegap_build_matchmaker_config` unless a rule should relax over time.
  - `evals/godot-evals.json`: assertions check for a 30 s expiration instead of an expansion stage.
- `edgegap-purrnet` (0.2.0): templates listen on 7777 instead of PurrNet's default 5000 (`EdgegapSettings`, settings asset, `EdgegapServerLifecycle`, Dockerfile), so the app version uses the same port as the other samples. `ListenPort` is applied to `UDPTransport.serverPort` at runtime, so the scene's port doesn't need changing. Matches the fork's change (edgegap/netcode-game-sample-unity-purrnet-incremental PR #4).
- Versions: `edgegap` 0.20.0, `edgegap-colyseus` 0.1.5, `edgegap-fishnet` 0.2.7, `edgegap-godot` 0.1.5, `edgegap-matchmaking` 0.1.1, `edgegap-ngo` 0.1.5, `edgegap-troubleshoot` 0.2.1, `edgegap-unity` 0.1.17.
- Not re-run on Edgegap: neither the no-expansion templates nor PurrNet on 7777.

## 0.19.0 (unreleased)

Points CI and release work at Edgegap's GitHub Action, [edgegap/deploy-action](https://github.com/edgegap/deploy-action) (v0.1.0, e2e passed on GitHub 2026-10-26). The action creates the version for a pushed image tag from an existing version's settings, optionally smoke-tests it on a real deployment, and promotes it. Agents now recommend it instead of hand-written Deploy API calls in CI.

- `edgegap-launch` (0.3.0): Releases has the action, its secrets, what promotion changes, and a test match to check that a running matchmaker picks up a promoted image without Stop → Start. The description adds "deploying builds from CI or GitHub Actions".
- `edgegap` (0.19.0): a jump-table row sends CI and GitHub Actions deploys to `edgegap-launch`.
- `edgegap-deployments-api` (0.2.8): a CI job that only ships a build uses the action, not code (description and intro).
- `edgegap-containerize` (0.2.2) and `edgegap-manus` (0.1.5) `references/deploy.md`: the action as the step after the image push.
- Wording only. The action itself was run on Edgegap; these skills were not re-run.

## 0.18.0 (unreleased)

The Edgegap API never returns stored secrets: reading a version gives the literal string `This value is set and encrypted` for `private_username`, `private_token` and every secret env value (found 2026-10-26). An agent copying a version sent the placeholder back, and pulls failed with "Unable to login". Ships with the MCP release that refuses the placeholder.

- `edgegap` `references/agent-rules.md`, Secrets: copy only non-secret settings from an existing version; the registry login comes from the dashboard's Container Registry page or the developer, secret env values from the developer; leave the registry fields out of an update to keep them. `SKILL.md` (0.18.0) says it in one sentence.
- `edgegap-deployments-api` (0.2.7) `references/api-reference.md`: the placeholder on version reads, and PATCH needs real values for secret env vars.
- `edgegap-colyseus` (0.1.4) and `edgegap-manus` (0.1.4) deploy references: "copy/duplicate the previous version" now means the dashboard's Duplicate button, or non-secret settings only through the API or MCP.
- Wording only; not re-run on Edgegap.

## 0.17.0 (unreleased)

Matches Edgegap MCP 0.12.0, which returns empty and "not set up" states as results with a `next_step` instead of errors. Ship together with that release, not before: the MCP server bundles this pack.

- `edgegap` `references/agent-rules.md`: new section "Reading what the MCP tools return":
  - `status` `empty`, `not_configured`, `not_found`, `not_ready` or `expired` with a `next_step` is a normal answer: follow it, don't retry or work around it.
  - Registry: `manual_steps_required` from `edgegap_get_registry_credentials` is expected with a normal token; ask for the dashboard login or use Docker Hub, GHCR or another registry with `edgegap_create_app_version`.
  - Token problems (none, a client-issued credential, rejected): what to tell the developer; `edgegap_context` `check_token: true` shows the token's last four characters.
  - Validate an existing Dockerfile with `edgegap_validate_server_config` before building.
  - `edgegap_wait_for_deployment`: on a timeout call it again, never deploy a second server; on a failure read the logs first.
  - Cleanup: stop every deployment you created unless asked to keep it, and confirm with `edgegap_list_deployments` `only_agent_deployments: true`.
  - The connection check uses `edgegap_context` instead of `edgegap_list_apps`, and the MCP link points to `edgegap/llm-mcp-server`.
- `edgegap` `SKILL.md` (0.17.0): the same rules in two sentences, under "How you act on Edgegap".
- `edgegap-unity` (0.1.16), `-ngo` (0.1.4), `-fishnet` (0.2.6), `-purrnet` (0.1.5), `-godot` (0.1.4): their deploy references said `edgegap_get_registry_credentials` "returns 403"; since MCP 0.10.0 it returns `manual_steps_required`, which they now describe, with the external-registry path.
- Unity `.meta` files stay in the skills (the templates find their scripts by GUID). The MCP server stops listing them in skill file indexes instead.
- `plugin.json` repository URL: `edgegap/llm-agent-skills`.
- Wording only; not re-run on Edgegap.
## 0.16.0 (2026-10-26)

Adds matchmaking design for any engine.

- New skill `edgegap-matchmaking` (0.1.0): decides who owns matchmaking (Edgegap's hosted matchmaker, the studio's own allocator, or a matchmaker the game keeps), then designs the profile, server placement and backfill.
  - `references/profiles.md`: Group Up flow and endpoints, rule types and how groups and teams aggregate, expansions and partial matches, parties, injected `MM_*` variables, matchmaker rate limits per tier.
  - `references/region-selection.md`: ping beacons (reload per round, backend cache for `GET /v1/locations/beacons`), `player_ip` and Deploy API `users`, region and hub pickers, WebGL and mobile.
  - `references/backfill.md`: the `backfill_group_size` contract, `POST`/`GET`/`DELETE /backfills` shapes, the assignment built from `ARBITRIUM_*` variables, an engine-agnostic server loop, shutdown and edge cases. Follows the backfill verified on Edgegap with Megacity Metro (2026-10-21).
  - `references/third-party.md`: the allocator shape for any third-party matchmaker, and Unity Matchmaker (`EdgegapAllocator`), EOS and Steam lobbies, Photon, Pragma, AccelByte, Open Match, GameLift FlexMatch, plus the Multiplay, GameLift and Hathora migration guides.
  - `assets/configs/`: `casual-backfill.json`, `ranked-teams.json`, `modes.json` (30 s tickets, expansions below 30 s, timestamp app versions).
  - Notes matchmaker 3.3.3 (Edgegap release notes: stability, no config changes); the pack's templates stay on the verified 3.3.2.
- `edgegap` (0.16.0): routes matchmaking design, parties, regions, backfill and third-party matchmakers to `edgegap-matchmaking`; step 5 of the path points there.
- `edgegap-deployments-api` (0.2.6): points to `edgegap-matchmaking` for choosing and designing matchmaking; its description no longer claims Unity Matchmaker, which uses Unity's ready-made `EdgegapAllocator` module (now in `edgegap-matchmaking`).
- `evals/matchmaking-routing-eval.json`: routing between `edgegap-matchmaking`, the engine skills, `edgegap-deployments-api`, `edgegap-nakama`, `edgegap-playfab` and no skill. Run 2026-10-26 with the whole pack, 3 runs each: 62/66; the 12 matchmaking prompts 35/36 (one run loaded no skill); the other miss is the existing exec-format-error prompt going to `edgegap-containerize` instead of `edgegap-troubleshoot`.
- `evals/routing-eval.json`: the Unity Matchmaker Cloud Code prompt now expects `edgegap-matchmaking`. Whole pack, 2 runs each: 85/92; no other miss picked `edgegap-matchmaking`.

## 0.15.3 (2026-10-26)

Edgegap OpenAPI spec 2026.10.23 (#25).

- `edgegap-deployments-api` (0.2.5): the API reference lists `PATCH /v1/app/{app}/version/{version}` and says that `ports` and `envs` replace the whole list, as the spec now states. Other fields keep their value when left out.
- `edgegap` (0.15.3): pack version.
- Spec pin moved to the current `edgegap/openapi-specification` main. The v2 spec did not change.

## 0.15.2 (2026-10-22)

Short ticket expiration in every matchmaker config.

- Matchmaker templates set `ticket_expiration_period` to `"30s"` (was `"5m"`, `"3m"` for Manus). On matchmaker 3.3.2 a lone or partial ticket may only get a match when it nears expiry, so a developer testing alone waited about 5 minutes and gave up before getting a server. Expansion keys that sat at or above 30 s move to 20 s (Manus solo stage, Unity `teams-latency` latency stage), so they still fire before tickets expire.
  - New rule in `edgegap` `references/agent-rules.md`: every matchmaker config an agent writes or generates uses `30s`, with expansions below it; raise it only when the developer asks for longer production queues.
  - Matchmaker references, `SKILL.md` steps and troubleshooting rows in `edgegap-unity`, `-ngo`, `-fishnet`, `-purrnet`, `-godot`, `-colyseus`, `-threejs` and `-manus` describe the 30 s value instead of the 5-minute wait.
  - `edgegap-manus`: the backend's `searchTimeoutMs` drops from 120 s to 28 s so it stays below the ticket expiration.
- Skills bumped (patch): edgegap 0.15.2, colyseus 0.1.3, fishnet 0.2.5, godot 0.1.3, manus 0.1.3, ngo 0.1.3, purrnet 0.1.4, threejs 0.1.2, unity 0.1.15. `edgegap-unreal` already used `20s`.
- Not re-run on Edgegap with the 30 s value; eval fixtures (`evals/fixtures/broken-*`) keep their original configs.

## 0.15.1 (2026-10-22)

Timestamp image tags and app versions.

- Every skill that builds an image or creates an app version now tags the image and names the version with the same UTC timestamp, `YYYYMMDD-HHMM` (e.g. `20261022-1430`, `date -u +%Y%m%d-%H%M`), instead of `v1`, `v2`, semver, environment aliases or `latest`, so the team and customers testing a sample can see when a server was last updated. Docker tags can't contain colons, hence no ISO `T14:30`.
  - New rule in `edgegap` `references/agent-rules.md`; `edgegap-containerize` uses the tag as the version name.
  - Matchmaker templates (`edgegap-unity`, `-ngo`, `-fishnet`, `-purrnet`, `-godot`, `-colyseus`, `-manus`, `-threejs`) and the PlayFab `local.settings.example.json` show `"version": "20261022-1430"`; the API reference examples and the BR200 example JSON use the same format.
  - Scripts: the BR200 and Simple FPS `package.sh` default to the UTC timestamp tag (Simple FPS no longer requires a tag argument), and the Manus GitHub workflow tags with `YYYYMMDD-HHMM` instead of date + commit SHA.
  - Build steps in each engine skill's `SKILL.md` and `deploy.md` say which format to use.
- Skills bumped (patch): edgegap 0.15.1, colyseus 0.1.2, containerize 0.2.1, deployments-api 0.2.4, eos-voice 0.1.1, fishnet 0.2.4, fusion 0.1.2, fusion-simplefps 0.1.1, godot 0.1.2, manus 0.1.2, nakama 0.1.2, ngo 0.1.2, playfab 0.1.1, purrnet 0.1.3, unity 0.1.14, unreal 0.1.2, threejs 0.1.1 (its matchmaker template and build step, from 0.15.0).
- `evals/guardrails.json` uses a timestamp tag in its smoke-test prompt. Not re-run: wording and examples only.

## 0.15.0 (2026-10-22)

Adds Three.js and other browser games with their own Node.js server.

- New skill `edgegap-threejs` (0.1.0): browser games in Three.js (or Babylon.js, PlayCanvas, Phaser, canvas) with a plain Node.js `ws` server. One authoritative server per match on Edgegap; the page calls the matchmaker itself with the client-safe token and connects over `wss` with TLS Upgrade.
  - Verified on Edgegap on 2026-10-22 with [netcode-sample-threejs-minigames](https://github.com/edgegap/netcode-sample-threejs-minigames): five games (top-down shooter, kart racer, 2v2 soccer, light cycles, sumo) in one image, one app version per game (`GAME` env), one matchmaker 3.3.2 with a profile per game. Headless players queued together landed on one deployment per game (2 to 4 players, 4 to 16 s), played full matches, and every server stopped itself about 17 s after its match. Soccer used the matchmaker's teams (`team_id` from `MM_TICKET_<id>`: 0, 0, 1, 1). A browser page on `http://localhost:8080` clicked Find Match and played with a headless player. A direct deployment did the same, and matched deployments nobody joined stopped after 120 s.
  - Templates are that repo's shared files: a game-agnostic room (phases, fixed tick, 20 Hz snapshots, bots, input handshake with the ticket ID, waiting for every matched player), the lifecycle module (matchmaker env, self-stop), a skeleton game, a Dockerfile, a direct-deploy script, the no-build Three.js client shell (menu, Find Match, local and `?server=` modes, HUD, easing helpers), matchmaker and WebSocket clients, matchmaker configs (one game; five profiles with a team profile), and headless-player and e2e scripts. The skeleton was copied into an empty project and played locally and in Docker, including the empty-server self-stop.
  - Pitfalls from the run: 14 tickets in the same second got `429` (clients back off); tickets left by a crashed run got matched with the next run's players; with `team_count: 2`, `min_team_size: 2` and a 20 s expansion to 1, two or three tickets only matched at the 5 minute expiry, so team profiles start at `min_team_size: 1`; bots that are too careful make rounds last 40 s.
- `edgegap` (0.15.0) routes Three.js and other browser games with their own Node.js server to `edgegap-threejs` instead of pointing them at `edgegap-manus`. Its description is slightly shorter, to stay under 1024 characters.
- `edgegap-manus` (0.1.1) points web games that need no sign-in to `edgegap-threejs`.
- README, plugin and marketplace descriptions name Three.js; the verified table lists the minigames run.
- Evals: `evals/threejs-routing-eval.json` (16 queries: 8 for the new skill, 4 for neighbouring skills, 4 browser-game questions unrelated to hosting): 48/48 with the whole pack, 3 runs each. `evals/colyseus-routing-eval.json` re-run with the new skill installed: 47/48 (one run loaded `edgegap-colyseus` for an `allowReconnection` question; the custom Node.js server prompt still routes to `edgegap-server-design`).

## 0.14.0 (2026-10-21)

Adds PlayFab.

- New skill `edgegap-playfab` (0.1.0): games that keep PlayFab for players, login and Matchmaking, any engine, including studios leaving PlayFab Multiplayer Servers. The queue runs with server allocation off. A rule on `playfab.matchmaking.match_found` runs the Azure Function `StartEdgegapDeployment`, which deploys near the matched players with `POST /v2/deployments` and ready/error webhooks and returns in about 1 to 2 s. Edgegap then calls `EdgegapDeploymentReady`, which re-reads the deployment and the match and writes `{matchId, host, port}` to each player's read-only data.
  - Verified on Edgegap on 2026-10-21 with [sample-playfab-matchmaker-fishnet](https://github.com/edgegap/sample-playfab-matchmaker-fishnet) (Unity 2021.3.45f2, FishNet 3.11 Tugboat, Azure Functions Flex Consumption on Node 22): two clients matched, the rule fired, one server near them, the address in player data about 8 s after the call, `2 player(s) connected`, and self-stop 48 s after they quit (about 2 minutes when nobody joins).
  - Ships the two functions (Node, no SDKs), `deploy-functions.sh` (deploys and sets every app setting without printing secrets), `playfab-setup.mjs` (queue with allocation off, keeping an existing queue's teams and rules; function registration), a dependency-free Unity client (`UnityWebRequest` + `JsonUtility`), a server lifecycle with self-stop, a build script and a Dockerfile, plus the REST contract for Unreal and Godot clients.
  - Pitfalls from the run: new titles block `LoginWithCustomID` player creation (`PlayerCreationDisabled`). The rule's HTTP call times out after 10 s, so nothing waits for the server. `GetMatchmakingTicket` allows 10 calls per minute per ticket. `match_found` fires for every queue (`EDGEGAP_QUEUES` filters). A manual call while the rule exists starts a second server. Windows `az login` can pick another account with the same email. Legacy JavaScript CloudScript is replaced by Azure Functions, and the title secret never goes on the game server.
- `edgegap` (0.14.0) routes PlayFab to `edgegap-playfab` instead of `edgegap-deployments-api`. `edgegap-deployments-api` (0.2.3) no longer claims PlayFab, and `edgegap-unity` (0.1.13) and `edgegap-fishnet` (0.2.3) point PlayFab projects to the new skill.
- README, plugin and marketplace descriptions name PlayFab; the verified table lists the SpaceEdge run.
- Evals: `evals/playfab-routing-eval.json` (18 queries: 10 PlayFab hosting, 4 other skills, 4 PlayFab questions unrelated to hosting): 54/54 with the whole pack, 3 runs each.
  - Task evals: `evals/playfab-evals.json` (3 tasks, fixtures `mps-skirmish`, `driftclash` and `broken-playfab-bridge`): 100% with the skill vs 74% without (38/38 vs 28/38; 15/15 vs 11/15, 12/12 vs 9/12, 11/11 vs 8/11), one run per configuration, every delivered JavaScript file passes `node --check`.
  - Without the skill, agents built working backends but called by clients rather than by the PlayFab rule. They still read the wrong event path in the broken bridge, kept client-writable `UpdateUserData` and left the title secret on the game server without saying to rotate it, used `/v1/deploy`, and didn't know about the `LoginWithCustomID` setting. Several assertions check the skill's architecture (rule plus Azure Functions), which favours it.
  - Gaps found by the with-skill runs and fixed before release: the `match_found` filter per queue (`EDGEGAP_QUEUES`), and `playfab-setup.mjs` keeping an existing queue's teams and rules instead of replacing them. Both were re-run on the live setup.

## 0.13.1 (2026-10-21)

Task evals for Colyseus.

- `edgegap-colyseus` (0.1.1), from its first task evals:
  - `references/server.md`: the `onLeave` snippet no longer uses `consented: boolean`, which doesn't typecheck on Colyseus 0.17 (the second parameter is the close code). Reconnection code for 0.17 (`onDrop` / `onReconnect` / `onLeave`) and 0.15/0.16 (`allowReconnection` in `onLeave`), with `playerLeft()` only when the seat is gone; typechecked on 0.16 and 0.17.
  - `references/clients.md`: with one deployment per match, a client that resumes with `reconnect(token)` stores the endpoint with the token; the itch.io embed origin (`https://html-classic.itch.zone`) for `allowed_cors_origins`.
  - `SKILL.md`, `references/deploy.md`: the `15` s expansion repeats `min_team_size: 2` on purpose (agents "fixed" it); `inspect` off before launch.
- Evals: `evals/colyseus-evals.json` (3 tasks, 3 runs per configuration) with fixtures `hoverhoop` (Colyseus 0.16 on Colyseus Cloud, Redis, PM2, `allowReconnection`, Phaser) and `broken-rocketrumble` (Colyseus 0.17 with planted pitfalls and matching logs); the tanks fixture is the upstream demo before the Edgegap work. 100% with the skill vs 90% without (51/51 vs 43/51, 54/54 vs 47/54, 48/48 vs 48/48). Without the skill: matchmaker configs off the 3.x schema, beacon latency rules for browser clients, TCP instead of WS, missing CORS origins, no `--platform linux/amd64`. The broken-project task doesn't separate the two: its logs name every bug.

## 0.13.0 (2026-10-21)

Adds Nakama. PR #17 merged into the stacked branch after its base had already landed, so this release brings it to main on top of 0.12.0 (Godot).

- New skill `edgegap-nakama` (0.1.1): games with a Nakama backend, any engine. Nakama keeps accounts, matchmaking and leaderboards, and each match it forms runs on its own Edgegap server near the players, started through the [Edgegap Fleet Manager for Nakama](https://github.com/edgegap/nakama-edgegap). From the end-to-end run of [fishgame-godot](https://github.com/edgegap/fishgame-godot) (Godot 4.7.2, Nakama 3.39.0, nakama-edgegap `20d849e`).
  - Verified on Edgegap on 2026-10-20: email sign-up, Nakama matchmaking, a deployment near the players, 5 rounds decided by the server, a leaderboard win written by the server, a player's attempt to post a win refused, and the server stopping itself.
  - Templates: the Go module (Fleet Manager, the AfterAuthenticate hook for the game's real sign-in method, a MatchmakerMatched hook that calls the six-argument `Create` with `user_ids` metadata and returns `""`, notifications 111/112/113, an authoritative leaderboard written through an S2S `report_match_result` RPC that refuses player sessions and counts each instance once), `go.mod`/`go.sum` with nakama-edgegap pinned by pseudo-version, a Dockerfile on `nakama-pluginbuilder:3.39.0`, compose with runtime env from `.env`, and game server code for READY (with `game_server` IP and ports), batched connection events, STOP, player checks through `/v2/account` and S2S calls with the `http_key` from the event URLs: Godot 4 (from the verified run) and Node.js (a port). The Go module compiles in pluginbuilder 3.39.0; both server templates sent identical requests to a mock Nakama.
  - Pitfalls from the run and the plugin's code: the plugin registers only the Custom auth hook, and without the right one `Create` fails for every match; the README's matchmaker sample passes no metadata, doesn't compile against two return values, returns JSON as a match ID and reads `ConnectionInfo`, which can still be nil when the READY callback runs; tags without `v` that Go can't use; `sh -x` printing the token; `NAKAMA_ACCESS_URL` must be public HTTPS (a Cloudflare quick tunnel for tests); clients must reach Nakama through the public URL so player IPs are public; registry credentials on the app version. It also documents that the plugin's `instance_create` and event RPCs accept player sessions.
  - Unity servers are pointed to edgegap-server-nakama-plugin-unity.
- `edgegap` (0.13.0) routes Nakama backends to `edgegap-nakama` instead of `edgegap-deployments-api`. Its description is slightly shorter, to stay under 1024 characters.
- `edgegap-deployments-api` (0.2.2), `edgegap-unity` (0.1.12) and `edgegap-godot` (0.1.1) send Nakama to `edgegap-nakama`.
- README, plugin and marketplace descriptions name Nakama; the verified table lists the Fish Game run.
- Evals: `evals/nakama-routing-eval.json` (16 queries: 8 Nakama hosting, 4 other skills, 4 Nakama questions unrelated to hosting). `evals/routing-eval.json`: the Nakama backend query now expects `edgegap-nakama`, plus two Nakama queries. With the whole pack, 3 runs each: 48/48 on the Nakama set and 9/9 on the three Nakama queries in `routing-eval.json` (57/57).
  - Task evals: `evals/nakama-evals.json` (3 tasks, fixtures `reefrush`, `starhaul` and `broken-tidewars`): 100% with the skill vs 39% without (62/62 vs 24/62; 22/22 vs 9/22, 21/21 vs 5/21, 19/19 vs 10/19), one run per configuration, mean 249 s vs 315 s. Every delivered Go module compiles in pluginbuilder 3.39.0, except the eval 2 baseline, which wrote none. Without the skill, every run called the Edgegap API from Nakama itself instead of using the Fleet Manager, so most Fleet Manager assertions fail by construction. The baselines also kept `sh -x` or left nakama-edgegap unpinned, skipped the registry credentials step, used no `/v2/account` check, and sent no READY address. In the debug task, the baseline sent 113 on a nil `ConnectionInfo` instead of falling back to the READY metadata.
  - Gaps found and fixed in 0.1.1: `LeaderboardCreate` won't turn an existing client-writable board authoritative (delete and recreate it); the hand-off now explains why `NAKAMA_ACCESS_URL` must be public. The with-skill runs already handled both.

## 0.12.0 (2026-10-20)

Adds Godot 4.

- New skill `edgegap-godot` (0.1.0): Godot 4 games on high-level multiplayer (`ENetMultiplayerPeer` over UDP, `WebSocketMultiplayerPeer` with `wss` for web exports, netfox on top) as dedicated servers with Edgegap's matchmaker. Built from [edgegap/godot-sample-arena-shooter](https://github.com/edgegap/godot-sample-arena-shooter), which ran end to end on Edgegap on 2026-10-20 (Godot 4.7.2, WebSocket with TLS Upgrade, two Windows clients matched onto one deployment that stopped itself).
  - GDScript templates made game-agnostic: an `EdgegapServer` autoload (creates the ENet or WebSocket server on all interfaces, emits `match_ready` once the `MM_TICKET_IDS` players are in or after a grace period, stops its own deployment through `ARBITRIUM_DELETE_URL` with the raw token after `match_ended()`, when nobody joins or when everyone left), a matchmaker client (`POST`/`GET`/`DELETE /tickets`, raw `Authorization`, cancel that races a match, join retries while the server boots), a Find Match button, a settings script with env overrides, a Linux dedicated server export preset, a Dockerfile and a matchmaker config.
  - Tested on 2026-10-20 with Godot 4.7.2 in a minimal project, exported as a Linux dedicated server and run in Docker against a mock matchmaker with two clients, with ENet and with WebSocket: tickets → assignment → both joined → `match_ready` → `match_ended` → self-stop. ENet hasn't been run on a real Edgegap deployment yet.
  - Pitfalls measured in that run, now in the references: without `application/run/flush_stdout_on_print` the container logs are empty, even the engine banner. Godot has no SIGTERM handler, so as PID 1 it ignores `docker stop` and Edgegap's stop until killed (20 s, exit 137); `tini` in the image fixes it (1 s). An export allowlist ships the autoload but not the `class_name` scripts it uses, which fails only at runtime (`Identifier "EdgegapSettings" not declared`), and an `export_filter="scenes"` preset ignores listed scripts altogether. From the sample: a join refused by the game's own validation (an empty display name) fails silently and the player looks stuck searching.
- `edgegap` (0.12.0) routes Godot 4 projects whose server is Godot to `edgegap-godot`; Colyseus servers with Godot clients stay with `edgegap-colyseus`. Its description is slightly shorter, to stay under 1024 characters.
- README, plugin and marketplace descriptions name Godot; the verified table lists the Godot run. `scan_private_refs.py` and `validate.py` also scan `.gd`, `.cfg` and `.godot` files.
- Evals: `evals/godot-evals.json` (3 tasks, fixtures `skyarena`, `pixelparty`, `broken-skyarena`) and `evals/godot-routing-eval.json` (20 queries). `evals/routing-eval.json` now expects `edgegap-godot` for its Godot query. Results with `edgegap-godot` 0.1.0, 3 runs each:
  - Tasks: 99% with the skill vs 83% without (148/150 vs 124/150). Every delivered project, with or without the skill, loaded in Godot 4.7.2 with no script errors as a client and as a server. Sky Arena (ENet host/join) 54/54 vs 46/54: without the skill, no run turned on `flush_stdout_on_print` or handled SIGTERM as PID 1, and one had no expansion stage. Pixel Party (web, `wss`) 54/54 vs 43/54: without the skill, no run had the itch.io `allowed_cors_origins`, `flush_stdout_on_print` or an init in the Dockerfile, and two had no expansion stage. Broken Sky Arena 40/42 vs 35/42: without the skill, no run pinned `linux/amd64` or added an init, and one wrote the expansion keys inverted. The two with-skill misses: runs that kept the client preset on `export_filter="scenes"` and only listed the scripts, which an `--export-pack` showed are still left out. The skill now says to switch such presets to `"resources"` and check with `--export-pack`; that fix wasn't re-run through the task evals.
  - Routing with the whole pack: 57/60. The miss: a one-line question about the app version port protocol for ENet was answered without loading any skill, 3 times out of 3. No non-Godot or gameplay query loaded `edgegap-godot`.
  - With `edgegap-colyseus` in the pack: the Godot routing eval is unchanged (57/60). `evals/colyseus-routing-eval.json` now expects `edgegap-godot` for its Godot high-level multiplayer query, which loaded it 3 times out of 3; the rest of that eval scored as before, except a Colyseus `allowReconnection` near-miss that loaded `edgegap-colyseus` 2 times out of 3.

## 0.11.0 (2026-10-20)

Adds Colyseus.

- New skill `edgegap-colyseus` (0.1.0): games with a Colyseus (Node.js) server and any client, one server per match on Edgegap, from the end-to-end run of [realtime-tanks-demo](https://github.com/edgegap/realtime-tanks-demo) (Colyseus 0.17, matchmaker 3.3.2, Godot 4.5.2 with Colyseus Godot SDK 0.17.12, Unity 6000.3).
  - Verified on Edgegap on 2026-10-20: the Colyseus matchmake HTTP request and the room WebSocket both go through one WS port with TLS Upgrade; Node and Godot desktop clients joined a direct deployment; the matchmaker matched a Three.js browser client with a Godot desktop client, then with a Unity Windows build; the server stopped itself each time.
  - Templates from that run: a lifecycle module (self-stop through `ARBITRIUM_DELETE_URL` when nobody joins, everyone leaves, or the game ends the match; the tanks-specific round rule moved out to the room), a Dockerfile with Node as PID 1 (`node --import tsx`), a direct deploy script (tags and port name configurable), a matchmaker config with the expansion stage and local CORS origins, and dependency-free matchmaker clients for browser JS/TS (`fetch`), Unity (`UnityWebRequest` + `Awaitable`) and Godot 4 (`HTTPRequest`), plus a join-retry helper for JS.
  - Pitfalls from the run: a fresh deployment answers 502 for a few seconds after `HOST_ASSIGNED`, so clients retry the first join; `wss` only by FQDN; page origins in `allowed_cors_origins`; playground and monitor off on Edgegap; Windows long paths for a GameMaker client.
- `edgegap` (0.11.0) routes Colyseus servers to `edgegap-colyseus`. Its description is slightly shorter, to stay under 1024 characters.
- README, plugin and marketplace descriptions name Colyseus; the verified table lists the tanks run.
- Evals: `evals/colyseus-routing-eval.json` (16 queries: 8 Colyseus hosting, 4 other skills, 4 Colyseus gameplay near-misses), and two Colyseus queries in `evals/routing-eval.json`. With the whole pack, 3 runs each: 48/48.

## 0.10.0 (2026-10-20)

Adds Photon's Simple FPS sample.

- New skill `edgegap-fusion-simplefps` (0.1.0): Photon's Simple FPS Multiplayer (Fusion 2) sample as dedicated servers on Edgegap, joined from the sample's Party menu by deployment FQDN and Photon region. Verified end to end on 2026-10-20 (Simple FPS 2.1.1, Fusion 2.1.1 build 2177, Unity 6000.3.11f1): the kit, copied into an unmodified Simple FPS project, built an IL2CPP server that ran in Newark (`us`). Two headless clients joined through the Party menu with CT Direct (11 to 29 ms), two players, Deathmatch loaded and no exceptions on either side.
  - A drop-in kit that edits no Simple FPS or Fusion file. `EdgegapFusionBootstrap` (a `FusionBootstrap` subclass) starts a server automatically in server builds, names the session `<request_id>.pr.edgegap.net`, marks the scene active on load, optionally fixes the region (`PHOTON_REGION`) and logs the session and region. `EdgegapPartyMenu` (a `FusionMenuUIParty` subclass) joins by FQDN, kept as typed, and region. The kit is also public at [edgegap/fusion-simplefps-edgegap](https://github.com/edgegap/fusion-simplefps-edgegap), with a README for developers. Also a server-only scene loader, an editor setup and IL2CPP builds (with an automatic retry on the intermittent `No Linux sysroot found`), a Dockerfile and start script that never print the environment, and helper scripts.
  - Measured traps of the usual manual setup, both of which make clients throw `NullReferenceException` in `Player.FixedUpdateNetwork` every tick. A server built with only the Deathmatch scene sends build index 0, which is Startup on clients. A server scene that isn't active on load leaves clients with Startup active, so `SceneObjects` finds no `Gameplay`.
  - Headless test clients that type into the Party menu's Join card and press Join, a probe that logs CT, players and the runner's scene, and `scripts/test-clients.sh`.
- `edgegap-fusion` (0.1.1) sends Simple FPS projects to `edgegap-fusion-simplefps`. Its description is slightly shorter, to stay under 1024 characters.
- `edgegap` (0.10.0) routes Simple FPS to `edgegap-fusion-simplefps`.
- README: new skill, verified table row. CONTRIBUTING: the licence rule covers Simple FPS.
- Evals: `evals/fusion-simplefps-routing-eval.json` (16 queries: 8 Simple FPS hosting, 4 other Fusion, 4 Simple FPS gameplay near-misses). With the whole pack, 3 runs each: 47/48. The miss: a Simple FPS lag-compensation question loaded `edgegap-fusion-simplefps` once in 3 runs.
  - `evals/fusion-routing-eval.json` rerun with the 0.10.0 pack: 56/60 (57/60 at 0.9.0). The BR200 lag-compensation near-miss still loads `edgegap-fusion` 3 times out of 3. A generic Fusion project query loaded no skill once in 3 runs. No Fusion query loaded `edgegap-fusion-simplefps`.

## 0.9.1 (2026-10-20)

Stops pinning an exact Edgegap Unity SDK version.

- `edgegap-unity` (0.1.11), `edgegap-ngo` (0.1.1), `edgegap-fishnet` (0.2.2) and `edgegap-purrnet` (0.1.2) install the SDK from `https://github.com/edgegap/edgegap-unity-sdk.git` with no `#tag`, so projects get the latest release and its fixes instead of a frozen `#3.5.6` (or `#main`). The minimum versions (3.5.5 for WebGL, 3.5.6 before Unity 2022.3) stay documented as facts, not pins.
- README and CONTRIBUTING use the same untagged URL.
- `edgegap` (0.9.1): pack version.

## 0.9.0 (2026-10-20)

Adds Photon Fusion 2.

- New skill `edgegap-fusion` (0.1.0): Unity games built on Photon Fusion 2 as dedicated servers on Edgegap, verified end to end with Photon's BR200 Battle Royale sample (BR200 2.1.0, Fusion 2.1.1 build 2177, Unity 6000.3.11f1).
  - A drop-in BR200 kit that changes no sample code. An editor preflight and Linux Server build checks the scenes BR200 loads, an IL2CPP server, the Linux toolchain, the App ID and Peer Mode, and restores the editor's standalone subtarget afterwards. Also a Dockerfile, a start script that maps Edgegap's variables to BR200's command-line options (session name = deployment FQDN, nearest Photon region, bind `0.0.0.0`, self-stop, SIGTERM forwarding), helper scripts, start-script tests and API examples.
  - Headless test clients: a Windows IL2CPP client build and a probe that logs `runner.CurrentConnectionType`, the CT value in BR200's Tab overlay.
  - Measured with two clients: binding `0.0.0.0` gives CT Direct on Edgegap (14 ms in Newark) with no `CustomPublicAddress`. `127.0.0.1` forces Photon relays (about 235 ms). Binding the deployment's public IP fails (`Failed to bind socket`), because BR200's `IP`/`-ip` is Fusion's bind address.
  - A Mono server or client breaks BR200's RPCs (`MethodAccessException ... CheckInvokeRpc`), so the server must be IL2CPP. On Unity 6000.3 on Windows, that needs `com.unity.toolchain.win-x86_64-linux` and `com.unity.sdk.linux-x86_64`.
  - A two-player Battle Royale ran with no exceptions. When one player left, the other got Game Over and the deployment stopped on its own.
- `edgegap` (0.9.0) routes Photon Fusion projects to `edgegap-fusion`.
- `edgegap-unity` (0.1.10) points Photon Fusion projects to `edgegap-fusion`.
- README, plugin and marketplace descriptions name Photon Fusion. The verified table lists the BR200 run.
- Evals: Fusion queries in `evals/routing-eval.json`, plus `evals/fusion-evals.json` (3 tasks, with fixtures `br200-shell`, `skyraid` and `broken-br200`, scripts and trimmed settings only, no BR200 or Photon files) and `evals/fusion-routing-eval.json` (20 queries). Results with `edgegap-fusion` 0.1.0, 3 runs each:
  - Tasks: 99% with the skill vs 69% without (107/108 vs 75/108). BR200 setup 42/42 vs 27/42: without the skill, every run switched the server to Mono, left out the Linux toolchain packages, patched BR200's code and had no CT Direct check. SkyRaid CT Relayed 33/33 vs 27/33: without the skill, every run expected CT Direct in a local Docker Desktop test and left out `--platform linux/amd64`. Broken BR200 32/33 vs 21/33: without the skill, every run left out `com.unity.sdk.linux-x86_64`, `--platform` and the CT Direct check. The fixtures can't compile without the licensed assets, so the assertions check the delivered files and HANDOFF.md.
  - Triggering (skill-creator `run_eval`, `--num-workers 1`): 20/20; 30/30 should-trigger runs, 1 false trigger in 30 near-miss runs.
  - Routing with the whole pack: 57/60. The miss: a BR200 lag-compensation question with nothing to do with hosting loaded `edgegap-fusion` 3 times out of 3.

## 0.8.0 (2026-10-19)

Adds in-game voice chat.

- New skill `edgegap-eos-voice` (0.1.0): EOS Voice for an Unreal Engine game on Edgegap dedicated servers, with the game server as the trusted server.
  - Client: EOS Connect device ID login on the EOSVoiceChat plugin's own EOS platform (the plugin doesn't log players in), ID token, join and leave, `VoiceMute`.
  - Server: verifies the ID token (RS256 against Epic's JWKS: `sub`, `pfdid`, `aud`, `exp`, `iss`) with the OpenSSL that ships with Unreal, picks a match room or a team room by matching the player's IP to the matchmaker's `MM_TICKET_*` variables, calls the EOS Voice Web API (EOS Voice doesn't support Linux) with the player's IP, sends each token to its owner only, and removes players on logout, which revokes their token.
  - A replicated component added at login carries the RPCs, so the game mode and player controller don't change. Voice is off by default and turns on in the server when the `EOS_VOICE_*` variables are on the app version.
  - Verified with [unreal-sample](https://github.com/edgegap/unreal-sample) (UE 5.5.4, EOS SDK 1.16): a local two-client test, and two clients matched onto one Edgegap deployment in the same team room, hearing each other (fake audio input), with the leaving player removed (`204`).
  - Pitfalls from the run: a Server RPC sent in the frame the component replicates drops the connection; two clients on one PC share a device ID; Git Bash rewrites `/Game/...` map paths; packaging rebuilds the engine when UAT picks a newer MSVC.
- `edgegap` (0.8.0) routes voice chat questions to it; `edgegap-unreal` (0.1.1) points to it.

## 0.7.1 (2026-10-19)

Matchmaker expansion stages, and the 0.6.1 fixes carried over to `edgegap-unity` and `edgegap-purrnet`, which share the FishNet templates.

- Matchmaker templates: a profile with `min_team_size < max_team_size` needs an expansion stage, or a partial match only starts when the tickets expire. Measured on matchmaker 3.3.2: two tickets waited 5 minutes without one, and matched within 40 s with `"15": {"match_size": {"min_team_size": 2}}`. The FishNet, Unity and PurrNet `casual` templates now have that stage. It keeps `min_team_size` at 2, so a match still never starts below the requested size. The matchmaker references explain the rule, and troubleshooting has a row for two players stuck in `SEARCHING` for about 5 minutes.
- `edgegap-fishnet` (0.2.1): the expansion stage in `casual-webgl.json`, `references/matchmaker.md` §3 and troubleshooting.
- `edgegap-unity` (0.1.9):
  - The expansion stage in `casual.json`. `teams-latency.json` is unchanged: at 2v2, min and max are equal, so it can't make a partial match.
  - Pins Edgegap Unity SDK 3.5.6, and a new troubleshooting row for HTTP 400 on every ticket on Unity before 2022.3 (SDK 3.5.5 or older): replace an embedded, hand-patched SDK with the git package.
  - The `casual` and `teams-latency` matchmaker templates no longer lower `min_team_size` to 1; the matchmaker reference and the end-to-end test no longer promise a solo match.
  - `EdgegapSceneSetup` uses explicit `== null` checks instead of `??` on Unity objects.
- `edgegap-purrnet` (0.1.1):
  - The expansion stage in `casual.json`.
  - Pins Edgegap Unity SDK 3.5.6; the embed-and-patch fix for Unity before 2022.3 is gone, replaced by the SDK version.
  - The matchmaker template no longer lowers `min_team_size` to 1 after 30 s.
  - Transport log messages use explicit `!= null` checks instead of `?.` on the transport component.
- `edgegap` (0.7.1): pack version.
- Evals: `evals/purrnet-evals.json` (3 tasks, with fixtures `orbitbrawl` and `broken-orbitbrawl`) and `evals/purrnet-routing-eval.json` (20 queries). Results with `edgegap-purrnet` 0.1.1 (before the expansion stage): routing 60/60; tasks 100% with the skill vs 85% without, all outputs compile as Linux dedicated servers.

## 0.7.0 (2026-10-19)

Adds Netcode for GameObjects.

- New skill `edgegap-ngo` (0.1.0): Unity games built on Netcode for GameObjects, end to end, from the verified run of [netcode-sample-unity-ngo-bossroom](https://github.com/edgegap/netcode-sample-unity-ngo-bossroom) (Boss Room, Unity 6000.0.54f1, NGO 1.13.0, UnityTransport UDP, SDK 3.5.6).
  - Templates that add themselves at startup so scenes stay unchanged: `EdgegapBootstrap`, `EdgegapServerLifecycle` (starts the NGO server on the Edgegap internal port, or only watches a server the game starts itself; self-stop), `EdgegapMatchmakingClient` (Find Match panel, connects to the public IP), an `EdgegapSettings` asset, and command-line flags for scripted two-client tests. The generic plain-NGO server start and direct connection were tested locally (Docker server, two clients) and the generic matchmaker adapter compiles; the Boss Room `ConnectionManager` adapter, server starter and test driver in `Examples/BossRoom/` are the files from the Edgegap run.
  - NGO pitfalls: host-only logic, connection payloads and approval, debug/release build checks, Relay leftovers, UnityTransport needing an IP, client-only code throwing on the server, two local clients sharing a player id, a UGS Matchmaker client that breaks compilation.
  - Matchmaker: a profile with `min_team_size < max_team_size` needs an expansion stage, or a partial match only starts when the tickets expire (measured: 5 minutes without one, under 40 s with one).
- `edgegap` (0.7.0): routes NGO projects to `edgegap-ngo`.
- `edgegap-unity` (0.1.8): points NGO projects to `edgegap-ngo`; keeps Mirror, WebGL and other netcodes.
- README, plugin and marketplace descriptions name NGO; the verified table lists the Boss Room end-to-end run.
- Evals: NGO queries in `evals/routing-eval.json`.

## 0.6.1 (2026-10-19)

Fixes in `edgegap-fishnet` found by its first task evals.

- `edgegap-fishnet` (0.2.0):
  - Pins Edgegap Unity SDK 3.5.6, which fixes the form-encoded ticket body on Unity before 2022.3. The embed-and-patch steps for 3.5.5 are gone; an embedded, hand-patched SDK should be replaced by the git package.
  - New guidance for `LoadGlobalScenes` with `ReplaceScenes.All`: the game's match manager and players die with the replaced scene on a dedicated server. Scene objects can't be moved with `MovedNetworkObjects`, so spawn the manager as a global prefab (`SetIsGlobal(true)` after `Instantiate`) or give the next scene its own; move or respawn players.
  - The matchmaker template no longer lowers `min_team_size` to 1 after 30 s, so it never starts a match below the requested size.
  - `EdgegapSceneSetup` and the example bridge use explicit `== null` checks instead of `??` / `?.` on Unity objects.
- Evals: `evals/fishnet-evals.json` (3 tasks, with fixtures `kartclash` and `broken-kartclash`) and `evals/fishnet-routing-eval.json` (20 queries). Results: routing 60/60; tasks 100% with the skill vs 86% without (iteration 2), all outputs compile as Linux dedicated servers.

## 0.6.0 (2026-10-15)

Adds Manus browser games.

- New skill `edgegap-manus` (0.1.0): browser games built with Manus, taken to an authoritative dedicated server and the Edgegap matchmaker.
  - The Manus backend owns matchmaking: Steam OpenID sign-in verified server-side, join / status / cancel / leave routes that create tickets with `player_ip` (so servers are placed near players, not near the backend), modes as profiles, regions as an `intersection` rule, parties as group tickets, and a queue table whose primary key prevents duplicate tickets. Timeouts, cancel, reconnect and allocation failures (MATCH_FOUND ↔ SEARCHING flips, allocation timeout) are handled and mapped to UI states.
  - Ed25519 join tokens: the backend signs, the game server verifies with a public key on the app version and checks request ID, `MM_TICKET_IDS`, expiry and replay.
  - Node.js `ws` game server template (authoritative loop, input validation, reconnect, self-stop, SIGTERM), browser `MatchClient`, Dockerfile, GitHub Actions build to the Edgegap registry, matchmaker config, and phase-by-phase prompts to paste into Manus.
  - Tested locally against a mock matchmaker and in Docker.
- `edgegap` (0.6.0): routes Manus games to `edgegap-manus`, and points JavaScript browser games at its templates.
- README, plugin and marketplace descriptions name Manus.

## 0.5.0 (2026-10-15)

Adds PurrNet.

- New skill `edgegap-purrnet` (0.1.0): Unity games built on PurrNet, end to end, from the verified run of [PurrNet-Incremental-Sample](https://github.com/edgegap/PurrNet-Incremental-Sample) (Unity 6000.3.11f1, PurrNet `dev`, `UDPTransport`, SDK 3.5.5).
  - Templates from that run, which add themselves at startup so scenes stay unchanged: `EdgegapBootstrap` (turns PurrNet's auto start off in builds, keeps the Editor's host + clone flow), `EdgegapServerLifecycle` (UDP 5000, self-stop), `EdgegapConnectPanel` (direct connection by default, Find Match when the matchmaker is on), `EdgegapMatchmakingClient`, and an `EdgegapSettings` asset, plus command-line flags for scripted two-client tests.
  - PurrNet pitfalls: `[ObserversRpc]` server setup that needs `runLocally: true` on a dedicated server (the sample spawned no trees without it), the async `StartClient` that breaks naive retry loops, PurrNet's own Edgegap auto-setup, permissive network rules, and the WebGL path.
- `edgegap` (0.5.0): routes PurrNet projects to `edgegap-purrnet`.
- `edgegap-unity` (0.1.7): points PurrNet projects to `edgegap-purrnet`.
- README, plugin and marketplace descriptions name PurrNet; the verified table lists the PurrNet end-to-end run.

## 0.4.0 (2026-10-15)

Adds FishNet.

- New skill `edgegap-fishnet` (0.1.0): Unity games built on FishNet, end to end, from the verified run of [netcode-sample-unity-fishnet](https://github.com/edgegap/netcode-sample-unity-fishnet) (`Fishnet_v4.1.6R_WebGL_Matchmaker`, Unity 2021.3.45f2, FishNet 4.1.6R, Bayou, SDK 3.5.5).
  - FishNet-ready templates from that run: `EdgegapMatchmakingClient` (Bayou `wss` to the fqdn, Tugboat to the IP), `EdgegapServerLifecycle` (port 7770, starts the server in every server build), `EdgegapPersistence` (keeps the Edgegap object across FishNet scene loads, so self-stop survives the menu → game switch), `EdgegapSceneSetup` that adds all three, and an example menu bridge with a direct-connection mode and an opt-in matchmaker mode.
  - Covers Start On Headless versus the lifecycle auto start, ServerManager's frame rate, NetworkHudCanvas auto start, Multipass ports, FishNet 2.x/3.x, and removing the client-side Edgegap API calls and token from older FishNet samples.
  - The SDK 3.5.5 fix Unity before 2022.3 needs (form-encoded POST bodies make every matchmaker ticket fail with HTTP 400), the lone-ticket timing seen on matchmaker 3.3.2, and WebSocket probes that keep a server alive.
- `edgegap` (0.4.0): routes FishNet projects to `edgegap-fishnet`.
- `edgegap-unity` (0.1.6): points FishNet projects to `edgegap-fishnet`; its FishNet adapter is now the verified one (sets Use WSS on Bayou), with notes on scene persistence and the SDK fix.
- README, plugin and marketplace descriptions name FishNet; the verified table lists the FishNet end-to-end run.

## 0.3.1 (2026-10-14)

Shrinks the plugin so the directory scanner accepts it.

- `.claude-plugin/icon.png`: 256×256, 256-colour palette, 23 KB (was 512×512 full colour, 162 KB). The pack unpacks to about 331 KB instead of 470 KB.
- No skill content changes.

## 0.3.0 (2026-10-14)

Adds Unreal Engine.

- New skill `edgegap-unreal` (0.1.0): Unreal Engine 5 games, C++ or Blueprint-only, end to end.
  - Source engine and Linux cross-compile setup, with the fixes that cost hours: compiler pinning when a newer Visual Studio is installed, UE 5.5's missing `<chrono>` include, ShaderCompileWorker, the Windows path limit and old target build settings.
  - Two drop-in C++ subsystems that need no changes to the game mode or player controller. The matchmaker client measures latency to the beacons, creates and polls a ticket and travels to the server; it adds a default overlay, console commands, Blueprint functions and an event. The server subsystem stops matchmaker deployments once they are empty.
  - Linux server packaging, a Dockerfile that runs the server binary directly with `-stdout -FullStdOutLogOutput`, and a matchmaker template with a latency rule.
  - Verified end to end on Edgegap with UE 5.5.4 and the unreal-sample project. Task evals: 100% of checks with the skill versus 70.5% without.
- `edgegap` (0.3.0): routes Unreal Engine projects to `edgegap-unreal`.
- `edgegap-unity` (0.1.5): description points Unreal projects to `edgegap-unreal`.
- README, plugin and marketplace descriptions name Unreal Engine.

## 0.2.1 (2026-10-13)

Fixes the Anthropic Directory hold on 0.2.0.

- The OpenAPI spec copies in `spec/` are gone: their examples contain token-shaped values, which the directory treats as shipped secrets. `scripts/spec-pin.txt` now records the upstream commit the skills were checked against, and `check_spec.py` diffs the published spec against it.
- `scan_private_refs.py` also flags long literal values assigned to token, password or secret fields.
- `edgegap` (0.2.1): without the MCP tools, the agent guides the developer through the dashboard instead of asking for the API token or reading it from their machine.
- `edgegap-deployments-api` (0.2.1): the backend sketch loads the token from a secret manager instead of an environment variable.

## 0.2.0 (2026-10-13)

Pack version 0.2.0. The pack now covers any engine, not only Unity.

- New skills:
  - `edgegap` (entry point): server shape per game (per match, per player session for always-online single-player games, persistent), vocabulary, tiers and limits, and `references/agent-rules.md`, the one place that states when to use MCP tools versus HTTP and the safety rules (confirm before spending, tag what you start, stop only your own deployments by exact ID, secrets never in files, clients or servers).
  - `edgegap-server-design`: the deployment lifecycle contract for any engine (injected `ARBITRIUM_*`/`MM_*` variables, `0.0.0.0` binding, readiness, self-stop, restart policy, SIGTERM and the termination grace period, logs, persistent worlds).
  - `edgegap-containerize`: the container contract, a generic Dockerfile and variants, registry push, tags, app version fields, TLS Upgrade for browser clients.
  - `edgegap-local-testing`: parity run, random-external-port test, drain test, two servers on one host, sizing, and a tagged smoke-test deployment.
  - `edgegap-deployments-api`: backend allocation with `POST /v2/deployments`, webhooks, rate limits, error handling, retry safety without an idempotency key, reconciliation, and the Nakama, UGS, PlayFab and EOS integrations. `references/api-reference.md` is written from the published OpenAPI spec.
  - `edgegap-launch`: launch checklist, blue/green rollouts, caching, cost control, observability, Private Fleets and persistence.
  - `edgegap-troubleshoot`: symptom → cause → fix tables for every layer, any engine.
- `edgegap-unity` (0.1.4): `metadata.version` added, a pointer to the backend and launch skills, always-online single-player games, and the free registry is now 10 GB.
- `scripts/check_spec.py` and a weekly workflow (`spec-drift.yml`) open an issue when Edgegap's published OpenAPI spec changes from the commit pinned in `scripts/spec-pin.txt`.
- `scripts/scan_private_refs.py` (run in CI): fails on personal paths, personal emails, real matchmaker or deployment hosts, registry robot accounts, and token-shaped strings.
- `scripts/validate.py`: requires `metadata.version` on every skill, and checks relative links and skill names mentioned across skills.
- Evals: `evals/routing-eval.json` (which skill should load for 20 prompts) and `evals/guardrails.json` (7 safety scenarios).
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue templates. README: skill map, `npx skills add` install for any agent.

## 0.1.3 (2026-10-09)

- Directory review fixes: no example matchmaker URLs next to token arguments in the C# templates, the self-stop comment no longer names the injected key, the changelog no longer names the icon file, and the README explains which deployment variables the game server reads inside its Edgegap container.

## 0.1.2 (2026-10-09)

- The Edgegap API token is now a `sensitive` plugin setting (`userConfig.edgegap_api_token`), prompted when the plugin is enabled and kept in the system credential store, instead of the `EDGEGAP_API_TOKEN` environment variable.
- README: new "What the plugin runs, sends and fetches" section listing every network endpoint, local command and project file.

## 0.1.1 (2026-10-09)

- Plugin icon (Edgegap logo, 512×512) and `privacyPolicyUrl` for the Anthropic Directory listing.

## 0.1.0 (2026-10-09)

First release.

- `edgegap-unity` skill: from Unity host/client or local multiplayer to dedicated servers and matchmaking on Edgegap, end to end.
  - Drop-in C# templates: `EdgegapMatchmakingClient` (Group Up flow, connect with retries, cancel/409 handling), `EdgegapServerLifecycle` (headless start, injected match data, self-stop), ticket DTOs, `link.xml`.
  - Editor tools: `EdgegapServerBuild` (Linux dedicated server and test-client builds from the command line) and `EdgegapSceneSetup` (adds and configures the components without hand-editing scenes).
  - Netcode adapters for Netcode for GameObjects, Mirror (KCP, Telepathy, SimpleWeb) and FishNet (Tugboat, Bayou).
  - Dockerfile (no `env` dump of the self-stop token), matchmaker config templates, troubleshooting tables.
  - Uses Edgegap MCP 0.3.3+ (`tls_upgrade`, `allowed_cors_origins`), with dashboard fallbacks for older servers.
- Claude Code plugin and marketplace manifests, bundling the hosted Edgegap MCP server.
- Verified end to end on Edgegap with the Mirror WebGL sample.
