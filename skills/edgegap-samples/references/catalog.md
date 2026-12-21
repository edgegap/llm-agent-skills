# Edgegap public samples, SDKs and tools

Last commit on each repo's default branch, checked 2026-11-16. **Current** = updated in late 2026 and run end to end on Edgegap by the skill that links it. **Dated** = updated in 2026 but not re-verified since. **Legacy** = 2024 or older: use for the idea only. "Fork" means the repo keeps its upstream licence. Status follows the code, not the date: README-only commits (the sample cards added on 2026-11-04) moved many dates without changing what the sample does.

## Unity

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [netcode-game-sample-unity-ngo-bossroom](https://github.com/edgegap/netcode-game-sample-unity-ngo-bossroom) | Netcode for GameObjects (Boss Room) | 2026-11-09 | Current | `edgegap-ngo` |
| [netcode-game-sample-unity-fishnet-hashgrid](https://github.com/edgegap/netcode-game-sample-unity-fishnet-hashgrid) | FishNet, matchmaker | 2026-11-09 | Current | `edgegap-fishnet` |
| [netcode-game-sample-unity-purrnet-incremental](https://github.com/edgegap/netcode-game-sample-unity-purrnet-incremental) (fork) | PurrNet | 2026-11-09 | Current | `edgegap-purrnet` |
| [netcode-game-sample-webgl-mirror-tanks](https://github.com/edgegap/netcode-game-sample-webgl-mirror-tanks) | Mirror, WebGL client, matchmaker | 2026-11-09 | Current | `edgegap-unity` |
| [netcode-game-sample-unity-dots-ecs-mobile-megacity-metro](https://github.com/edgegap/netcode-game-sample-unity-dots-ecs-mobile-megacity-metro) (fork) | Netcode for Entities, mobile, matchmaker with backfill | 2026-11-09 | Current | `edgegap-matchmaking` |
| [netcode-game-sample-photon-fusion2-battleroyale-200](https://github.com/edgegap/netcode-game-sample-photon-fusion2-battleroyale-200) | Photon Fusion 2 (BR200 kit, Edgegap files only) | 2026-11-09 | Current | `edgegap-fusion` |
| [netcode-game-sample-photon-fusion2-simple-fps](https://github.com/edgegap/netcode-game-sample-photon-fusion2-simple-fps) | Photon Fusion 2 (Simple FPS kit, Edgegap files only) | 2026-11-04 | Current | `edgegap-fusion` (Simple FPS guide) |
| [backend-game-sample-unity-playfab-matchmaker-fishnet-spaceedge](https://github.com/edgegap/backend-game-sample-unity-playfab-matchmaker-fishnet-spaceedge) | FishNet + PlayFab Matchmaking + Azure Functions | 2026-11-09 | Current | `edgegap-playfab` |
| [backend-game-sample-unity-mirror-playfab-mps](https://github.com/edgegap/backend-game-sample-unity-mirror-playfab-mps) (fork) | Mirror, PlayFab Multiplayer Servers samples moved to Edgegap (on `main`) | 2026-11-27 | Current | `edgegap-playfab` |
| [backend-nakama-unity-template-model](https://github.com/edgegap/backend-nakama-unity-template-model) | Unity + Nakama | 2026-03-26 | Dated | `edgegap-nakama` |
| [backend-unity-ugs-matchmaker-template-model](https://github.com/edgegap/backend-unity-ugs-matchmaker-template-model) (fork) | Unity Gaming Services Matchmaker, Cloud Code allocators. Stale: 34 commits behind upstream, and its `edgagap-allocator-integration` branch (2026-01-28) lacks the later timeout fix. Use the `EdgegapAllocator` module in Unity's own [matchmaker-hosting-providers](https://github.com/Unity-Technologies/matchmaker-hosting-providers) instead (merged 2026-01-29, updated 2026-10-08) | 2026-01-23 | Dated | `edgegap-ugs-matchmaker` |
| [netcode-game-sample-photon-fusion2-asteroid](https://github.com/edgegap/netcode-game-sample-photon-fusion2-asteroid) | Photon Fusion 2 (Asteroids Simple, host mode) | 2026-11-04 | Dated | none; follow `edgegap-fusion` |
| [netcode-game-sample-unity-mirror-tanks](https://github.com/edgegap/netcode-game-sample-unity-mirror-tanks) | Mirror (Tanks), desktop | 2026-11-04 | Legacy | none; use the WebGL Mirror sample and `edgegap-unity` |
| [netcode-game-sample-unity-ngo-3d-spaceshooter](https://github.com/edgegap/netcode-game-sample-unity-ngo-3d-spaceshooter) | NGO (2D Space Shooter), Unity 2021.3 | 2026-11-04 | Legacy | none; use Boss Room and `edgegap-ngo` |
| [netcode-game-sample-unity-photon-fusion-tanknarok](https://github.com/edgegap/netcode-game-sample-unity-photon-fusion-tanknarok) | Photon Fusion 1 (Tanknarok) | 2026-11-04 | Legacy | none; `edgegap-fusion` for Fusion 2 |
| [netcode-game-sample-unity-photon-bolt-demo](https://github.com/edgegap/netcode-game-sample-unity-photon-bolt-demo) | Photon Bolt | 2024-06-05 | Legacy | none; for new work use Photon Fusion 2 and `edgegap-fusion` |

## Unreal Engine

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [game-sample-unreal-engine-lyra](https://github.com/edgegap/game-sample-unreal-engine-lyra) | Lyra (UE 5.8) + EOS sessions + Edgegap matchmaker; Edgegap files only, Lyra comes from Epic | 2026-11-04 | Current | `edgegap-unreal` |
| [game-sample-unreal-engine-topdown](https://github.com/edgegap/game-sample-unreal-engine-topdown) | Top-down template, matchmaker, EOS voice | 2026-11-04 | Current | `edgegap-unreal`, `edgegap-unreal` (EOS voice guide) |

## Godot

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [game-sample-godot-arena-shooter](https://github.com/edgegap/game-sample-godot-arena-shooter) (fork) | Godot 4, Godot server, matchmaker | 2026-11-04 | Current | `edgegap-godot` |
| [backend-game-sample-godot-nakama-fishgame](https://github.com/edgegap/backend-game-sample-godot-nakama-fishgame) (fork) | Godot 4 + Nakama | 2026-11-04 | Current | `edgegap-nakama` |
| [netcode-sample-godot-cloudflare-workers](https://github.com/edgegap/netcode-sample-godot-cloudflare-workers) | Godot 4 ENet (UDP) server on Edgegap, lobby on Cloudflare Workers + a SQLite Durable Object (queue, deploy with every player's location, join tokens, webhooks, results); same setup for any engine | 2026-12-18 | Current | `edgegap-cloudflare-workers` |
| [server-sample-godotsteam-dedicated-server](https://github.com/edgegap/server-sample-godotsteam-dedicated-server) | Godot 4 + GodotSteam Server: Steam logon and auth tickets on the server | 2026-11-16 | Current | `edgegap-godot` |

## Web, Node.js and other engines

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [netcode-sample-threejs-rapier](https://github.com/edgegap/netcode-sample-threejs-rapier) | three.js + Rapier WASM physics, authoritative Node.js server, client prediction, slim server image, client on GitHub Pages; reference for browser/WebAssembly games (no matchmaker) | 2026-11-18 | Current | `edgegap-browser-wasm` |
| [netcode-sample-html5-phaser](https://github.com/edgegap/netcode-sample-html5-phaser) | HTML5 2D game (Phaser 4, Splat Arena), authoritative Node.js server with projectiles and bots, Find Match, Windows build-and-deploy script; README is an HTML5 multiplayer tutorial | 2026-11-24 | Current | `edgegap-html5` |
| [netcode-sample-threejs-minigames](https://github.com/edgegap/netcode-sample-threejs-minigames) | Three.js, five minigames, Node.js server, matchmaker | 2026-11-02 | Current | `edgegap-threejs` |
| [netcode-sample-threejs-supabase](https://github.com/edgegap/netcode-sample-threejs-supabase) | Three.js + Supabase auth, profiles, leaderboard | 2026-11-04 | Current | `edgegap-supabase` |
| [netcode-sample-threejs-vibe-coded](https://github.com/edgegap/netcode-sample-threejs-vibe-coded) | A vibe-coded single-player Three.js game made online multiplayer; tags `before` and `after` | 2026-11-04 | Current | `edgegap-vibe-coded`, `edgegap-threejs` |
| [netcode-sample-threejs-thin-ice-tussle](https://github.com/edgegap/netcode-sample-threejs-thin-ice-tussle) | A second vibe-coded game (ice brawler), same `before`/`after` tags, live on GitHub Pages with a splash page and a matchmaker that stays up | 2026-11-04 | Current | `edgegap-vibe-coded`, `edgegap-threejs` |
| [netcode-sample-codex-slime-sumo](https://github.com/edgegap/netcode-sample-codex-slime-sumo) | A Phaser + Vite game written by OpenAI Codex (Game Studio plugin, tag `before`), then made online multiplayer by Codex with the Edgegap plugin and MCP from one prompt: shared rules module, authoritative Node.js server with bots, Find Match, CI image build. Every prompt in `PROMPTS.md`. Verified on Edgegap 2026-11-25 (direct and matchmaker). |
| [netcode-sample-astra-lantern-drift](https://github.com/edgegap/netcode-sample-astra-lantern-drift) | An OpenAI Astra game (Lantern Drift, 3D with Three.js, one HTML file written in ChatGPT Work mode, tag `before`) made online multiplayer: rules split out of the file by marker lines, direct `?server=` play and an optional matchmaker; README is a step-by-step recipe, no live demo | 2026-12-15 | Current | `edgegap-openai-astra`, `edgegap-threejs` |
| [netcode-sample-grok-crown-keeper](https://github.com/edgegap/netcode-sample-grok-crown-keeper) | A Grok game (Crown Keeper, Canvas 2D, one HTML file written on grok.com, tag `before`) made online multiplayer: rules split out of the file by marker lines, direct `?server=` play and an optional matchmaker; README is a step-by-step recipe, no live demo | 2026-11-30 | Current | `edgegap-grok`, `edgegap-threejs` |
| [netcode-sample-jabali-neon-orb-brawl](https://github.com/edgegap/netcode-sample-jabali-neon-orb-brawl) | A Jabali Studio game (Neon Orb Brawl, Phaser 4 + TypeScript, built by Bali from one prompt, tag `before`) made online multiplayer: authoritative Node.js server that imports Bali's `src/rules.ts` unchanged, Find Match through the matchmaker, direct `?server=` play; README is a step-by-step recipe, no live demo | 2026-12-21 | Current | `edgegap-jabali` |
| [netcode-sample-gemini-bomb-tag](https://github.com/edgegap/netcode-sample-gemini-bomb-tag) | A Gemini Canvas game (Bomb Tag, Canvas 2D, one HTML file, tag `before`) made online multiplayer: rules split out of the file by marker lines, direct `?server=` play and an optional matchmaker; README is a step-by-step recipe, no live demo | 2026-11-20 | Current | `edgegap-chat-canvas`, `edgegap-threejs` |
| [netcode-sample-chatgpt-turf-painters](https://github.com/edgegap/netcode-sample-chatgpt-turf-painters) | A ChatGPT game (Turf Painters, Canvas 2D, one HTML file written on chatgpt.com, tag `before`) made online multiplayer: rules split out of the file by marker lines, direct `?server=` play and an optional matchmaker; README is a step-by-step recipe, no live demo | 2026-11-20 | Current | `edgegap-chat-canvas`, `edgegap-threejs` |
| [netcode-sample-claude-star-snatch](https://github.com/edgegap/netcode-sample-claude-star-snatch) | A Claude artifact game (Star Snatch, Canvas 2D, one HTML file written on claude.ai, tag `before`) made online multiplayer: rules split out of the artifact by marker lines, direct `?server=` play and an optional matchmaker; README is a step-by-step recipe, no live demo | 2026-11-20 | Current | `edgegap-chat-canvas`, `edgegap-threejs` |
| [netcode-sample-manus-orb-arena](https://github.com/edgegap/netcode-sample-manus-orb-arena) | A Manus Game Dev drone arena (Node.js ws server + canvas client written by Manus, tag `manus-original`) hosted on Edgegap without a Manus Cloud Computer: self-stop adapter, Dockerfile, optional matchmaker (Find Match) with a ticket check | 2026-11-20 | Current | `edgegap-manus` |
| [netcode-sample-fal-relic-rumble](https://github.com/edgegap/netcode-sample-fal-relic-rumble) | A 3D Three.js game written by a coding agent with fal.ai assets (rigged characters, props, floor, sounds), made online multiplayer; README is a step-by-step recipe, no live demo | 2026-11-17 | Current | `edgegap-fal`, `edgegap-threejs` |
| [netcode-sample-fal-orb-arena](https://github.com/edgegap/netcode-sample-fal-orb-arena) | A game written by fal Agent (fal.ai) from one prompt, Canvas 2D arena shooter, made online multiplayer; README is a step-by-step recipe, no live demo | 2026-11-09 | Current | `edgegap-fal`, `edgegap-vibe-coded` |
| [backend-game-sample-threejs-colyseus-tanks](https://github.com/edgegap/backend-game-sample-threejs-colyseus-tanks) (fork) | Colyseus 0.17 tanks | 2026-11-04 | Current | `edgegap-colyseus` |
| [backend-game-sample-cocos-colyseus-tictactoe](https://github.com/edgegap/backend-game-sample-cocos-colyseus-tictactoe) (fork) | Cocos Creator 3.8 + Colyseus, vendors the Cocos extension | 2026-10-29 | Current | `edgegap-colyseus` |
| [backend-game-sample-colyseus-phaser](https://github.com/edgegap/backend-game-sample-colyseus-phaser) | Colyseus + Phaser, client and server in one container; archived | 2026-06-12 | Dated (older Colyseus; its README notes a wrong clone URL) | none; follow `edgegap-colyseus`, or `edgegap-html5` for Phaser without Colyseus |

## Relays (host-client games)

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [server-sample-lightnet-relay](https://github.com/edgegap/server-sample-lightnet-relay) | A relay you host on Edgegap, for Mirror, FishNet, PurrNet and NGO, desktop and Unity WebGL (`wss://`) | 2026-11-09 | Current | `edgegap-relays`, `edgegap-unity` |
| [relay-sample-unity-mirror-](https://github.com/edgegap/relay-sample-unity-mirror-) | Edgegap managed relays, Mirror | 2024-05-16 | Legacy | `edgegap-relays` |
| [relay-sample-unity-fishnet-](https://github.com/edgegap/relay-sample-unity-fishnet-) | Edgegap managed relays, FishNet | 2024-05-16 | Legacy | `edgegap-relays` |
| [relay-sample-unity-ngo-helloworld](https://github.com/edgegap/relay-sample-unity-ngo-helloworld) | Edgegap managed relays, NGO | 2024-04-25 | Legacy | `edgegap-relays` |
| [relay-transport-template-model](https://github.com/edgegap/relay-transport-template-model) | Managed-relay manual and transport integrations | 2024-11-04 | Legacy | none; follow `edgegap-relays` |
| [server-sample-unity-smart-relays](https://github.com/edgegap/server-sample-unity-smart-relays) (fork) | LightNet library (upstream of the LightNet relay) | 2021-08-17 | Legacy | `edgegap-relays` |

## Backends

| Repo | Stack | Last commit | Status | Skill |
|---|---|---|---|---|
| [backend-nakama-edgegap-plugin](https://github.com/edgegap/backend-nakama-edgegap-plugin) | Nakama Fleet Manager plugin | 2026-10-30 | Current | `edgegap-nakama` |

## SDKs and build tools

| Repo | What it is | Last commit | Skill |
|---|---|---|---|
| [sdk-unity-sessions-matchmaker-server-browser](https://github.com/edgegap/sdk-unity-sessions-matchmaker-server-browser) | Unity SDK: matchmaker, deployments, server browser | 2026-10-22 | `edgegap-unity` and the Unity netcode skills |
| [sdk-js-sessions-matchmaker-server-browser](https://github.com/edgegap/sdk-js-sessions-matchmaker-server-browser) | JavaScript SDK (`@edgegap/sdk`) | 2026-11-02 | `edgegap-threejs`, `edgegap-html5`, `edgegap-colyseus`, `edgegap-matchmaking` |
| [sdk-unreal-engine](https://github.com/edgegap/sdk-unreal-engine) | Unreal SDK (UE 5.0 to 5.8, beta): matchmaker client, server ticket check | 2026-11-03 | `edgegap-unreal` |
| [buildtool-unity-plugin](https://github.com/edgegap/buildtool-unity-plugin) | Unity editor plugin: build, push, deploy | 2026-11-02 | `edgegap-unity` and the Unity netcode skills |
| [buildtool-unreal-scripts](https://github.com/edgegap/buildtool-unreal-scripts) | Unreal build scripts | 2026-11-02 | `edgegap-unreal` |
| [buildtool-godot-plugin](https://github.com/edgegap/buildtool-godot-plugin) | Godot editor plugin | 2026-10-28 | `edgegap-godot` |
| [buildtool-cocos-plugin](https://github.com/edgegap/buildtool-cocos-plugin) | Cocos Creator 3.8 extension | 2026-10-29 | `edgegap-cocos`, `edgegap-colyseus` |
| [deploy-action](https://github.com/edgegap/deploy-action) | GitHub Action: new app version from CI | 2026-10-27 | `edgegap-containerize`, `edgegap-launch` |
| [openapi-specification](https://github.com/edgegap/openapi-specification) | Edgegap API spec | 2026-10-23 | `edgegap-deployments-api` |
| [llm-mcp-server](https://github.com/edgegap/llm-mcp-server) | Edgegap MCP server | 2026-11-13 | `edgegap` |
