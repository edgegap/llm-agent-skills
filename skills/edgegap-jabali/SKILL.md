---
name: edgegap-jabali
description: 'Jabali Studio + Edgegap: make a game that Bali (the agent in Jabali Studio, jabali.ai) built online multiplayer, one authoritative server per match on Edgegap with Find Match through the matchmaker, while the solo mode keeps working. Load this when someone made, or wants to make, a game with Jabali Studio or Bali ("Bali built my game", "Jabali game", "FriendJam") and wants online play, friends joining, Find Match or real servers, or asks how to prompt Bali so the game can go online later. Has the prompt that makes Bali keep every rule in one TypeScript module driven by step(state, inputs, dt) (Bali got it right first time), getting the project out of Studio, a Node.js server that runs that module unchanged (node --experimental-strip-types), the server adapter, the Phaser Find Match session, Dockerfile, matchmaker profile and tests. Verified sample: netcode-sample-jabali-neon-orb-brawl. Other AI tools: edgegap-vibe-coded; Phaser games not made in Jabali: edgegap-html5.'
metadata:
  version: "0.1.0"
---

# Edgegap for Jabali Studio games: Bali writes the game, Edgegap runs the matches

**Jabali Studio** (jabali.ai) is a desktop app for Windows and macOS where an agent, **Bali**, builds a game from a chat. With the **Web** engine and the **Phaser** starter, Bali writes a Vite + TypeScript + Phaser project, runs its tests and build, and commits every step to a local git repository. The game is single-player with bots. To put it online, the server needs the rules without Phaser or the browser: ask Bali for that shape in the first prompt and the server can import Bali's rules file as it is.

```
Jabali Studio + Bali ──writes──> solo Phaser game                         (tag: before)
                                   src/rules.ts   every rule, no Phaser or browser imports,
                                   │              createMatch(), step(state, inputs, dt)
server/game.js ──imports──> src/rules.ts           node --experimental-strip-types: no copy, no build
server/ (room, self-stop) + Dockerfile ──> one Node.js server per match on Edgegap, port 7777 WebSocket
src/online.ts ──Find Match──> Edgegap matchmaker ──> wss://<id>.pr.edgegap.net:<port>
```

**Verified on Edgegap** with [netcode-sample-jabali-neon-orb-brawl](https://github.com/edgegap/netcode-sample-jabali-neon-orb-brawl) (2026-12-21; tag `before` = Bali's game unchanged): Bali (Jabali Studio 0.30.3-beta, Windows) built Neon Orb Brawl from one prompt in about 4 minutes, with the rules module, 8 rules tests and a production build passing. The server imports `src/rules.ts` with no edits. Two headless players played a full match on a direct deployment in Toronto over `wss://`; two browser tabs clicked **Find Match** on a free matchmaker, were matched onto one server with two bots, played the match out, and the server stopped itself. [references/neon-orb-brawl.md](references/neon-orb-brawl.md) has the run, file by file.

The server's room, lifecycle and self-stop come from `edgegap-threejs`. Read the links below when a phase points to them.

## Who you are talking to

Often someone who made a game by chatting with Bali and has never run a server. Speak in outcomes ("each match gets its own server near its players and shuts down when the match ends, so you pay only while people play"), do the engineering yourself, and hand over only the account steps (signing in to Jabali and Edgegap, registry secrets in GitHub). Keep the prompts in `PROMPTS.md`: they are how the game gets changed later in Studio.

## Phase 0: Get a Bali game whose rules can leave Phaser

1. **Game fit** (`edgegap-vibe-coded` Phase 0 table): drift, pushing, collecting, chasing and slow projectiles feel fine with no client prediction; precise platforming, rhythm and instant-hit aiming do not. Change the idea before Bali builds it.
2. **New project**: in Jabali Studio, create a project with the **Web** engine and the **Phaser** starter. Bali asks for approval before each shell command it runs (install, tests, build); approve them.
3. **Send the prompt** in [references/prompts.md](references/prompts.md) §1. The gameplay sentences are the developer's; keep the architecture sentences word for word: every rule (movement, actions, collisions, spawning, scoring, timer, bots) in one plain TypeScript module with no Phaser or browser imports, driven by `step(state, inputs, dt)`, so the rules can later run unchanged on a server; Phaser only renders and reads input.
4. **Existing Bali game** with rules inside the Phaser scene: send the restructure prompt §2 and play it again in Studio before going on.
5. **Check the module** before leaving Studio: `src/rules.ts` (or the file Bali named) imports nothing from `phaser`, `window` or `document`; it creates a match from plain data (Neon Orb Brawl: `createMatch(droneCount, seed)`); `step` takes one input per player slot and drives the bots itself; the state is plain data that serializes to JSON. If one fails, send fix prompt §3 rather than editing the module.
6. **Get the project out.** Studio keeps each project as a git repository in `~/.jabali/projects/<project id>` (Windows: `C:\Users\<you>\.jabali\projects\<project id>`), Bali's commits included. Clone it into a new folder, remove the `origin` remote (it points at Jabali's servers), and tag the untouched game `before`. Studio does not commit `package-lock.json`: copy the one from the Studio folder and commit it, or `npm ci` fails and a fresh `npm install` can stop on npm 10.9 with an `edgesOut` error. If the first commit's author is an id `@localhost`, rewrite it before the repo goes public (it is the Jabali account's user id). Record the Studio version and the prompt in `PROMPTS.md`.

✅ Check: `npm ci && npm test && npm run build` pass in the clone, and `grep -n "phaser\|window\|document" src/rules.ts` prints nothing.

## Phase 1: Server, Find Match, local tests

1. **Server.** Copy `edgegap-threejs` [server templates](../edgegap-threejs/assets/server/) `main.js`, `room.js` and `edgegap.js` into `server/`, with a `server/package.json` holding `ws` and `@edgegap/sdk`. Add `server/game.js` from [assets/server/game.js](assets/server/game.js): it imports Bali's module straight from `../src/rules.ts`, keeps a fixed number of seats, gives each joining human a free seat and lets the rules' bots fly the rest (`botsNeeded: () => 0`), hands a leaving human's seat back to a bot, clamps inputs, ends on the rules' result and sends a rounded snapshot. Adapt the imports, the seat count, `result()` and the snapshot fields to your rules; set `matchSeconds` a few seconds above the game's own timer as a backstop.
2. **Node runs TypeScript directly**: start the server with `node --experimental-strip-types --disable-warning=ExperimentalWarning server/main.js` (Node 22.6 or later). Type stripping needs plain annotations: if `tsc` reports `enum`, `namespace` or parameter properties in the rules, ask Bali to replace them. The [Dockerfile](assets/Dockerfile) copies `server/` and only `src/rules.ts`, runs as `node`, exposes 7777.
3. **Find Match.** Add `@edgegap/sdk` to the page's dependencies and [assets/client/online.ts](assets/client/online.ts) as `src/online.ts`: a `GroupAgent` ticket on the game's profile, `getConnectionUrl(assignment, 'gameport')`, a WebSocket that retries for 20 s while the server starts, a 5 s heartbeat, and `?server=wss://...` to join a server directly. The matchmaker URL and Auth Token come from `src/config.local.ts` (git-ignored) or `?mm=&token=`. In Bali's scene:
   - add a **FIND MATCH** button next to the solo start, and a waiting screen with Cancel;
   - online, stop stepping the rules locally: send input about every 33 ms and draw the server's snapshots (20 Hz), easing positions between the last two;
   - label the player's own drone from `seat()`, and on the results screen offer **Find another** instead of the solo replay;
   - keep the solo path untouched, so the game still plays offline.
4. **Tests.** [assets/tools/e2e-ws.mjs](assets/tools/e2e-ws.mjs) joins two headless players, checks both are seated, that held input moves a drone and that dash is accepted; `--full` waits for the results. Run it against `node ... server/main.js` locally, then against the container on a random port (`docker run -p 31777:7777 -e WAIT_SECONDS=2 -e COUNTDOWN_SECONDS=1 <image>`). Then two browser tabs on `?server=ws://127.0.0.1:7777` see the same match.

✅ Check: `node tools/e2e-ws.mjs ws://127.0.0.1:7777 --full` prints `PASS`, and `npx tsc --noEmit`, the rules tests and the Vite build still pass.

## Phase 2: Image, app version, a direct match

1. **Image**: `docker build --platform linux/amd64`, tag it with the UTC time (`YYYYMMDD-HHMM`), push to the Edgegap registry with `edgegap_get_registry_credentials`, confirm with `edgegap_list_registry_tags`, delete the push credentials. In CI, `edgegap-threejs` [`server-image.yml`](../edgegap-threejs/assets/ci/server-image.yml) with `IMAGE` set, `src/rules.ts` in its `paths`, and the container test above (`MATCH_SECONDS=10` makes it a 13-second run). Keep `provenance: false` and `sbom: false`.
2. **App version**: `edgegap_create_app_version` with port 7777 WS `gameport`, `tls_upgrade: true`, 256 vCPU units / 512 MB, restart `never`, max 30 minutes, `verify_image: true`.
3. **Direct match, no matchmaker**: `edgegap_deploy` near the players, `edgegap_wait_for_deployment`, then `node tools/e2e-ws.mjs wss://<fqdn>:<external port> --full`, or everyone opens `<page>?server=wss://<fqdn>:<external port>`. Enough for playing with friends.

✅ Check: the deployment logs show both joins, `phase playing`, `match over` and `phase over`, and the deployment leaves the list by itself after the results screen.

## Phase 3: Matchmaker, Find Match end to end, clean-up

1. **Profile**: [assets/neon-orb-brawl-matchmaker.json](assets/neon-orb-brawl-matchmaker.json) is the verified shape: one profile named after the game, 2 to 4 players, a lone player matched after 20 s (bots fill the seats), `ticket_expiration_period` 30s, the app version name, and every page origin in `allowed_cors_origins` (Vite's dev port included). Create and start it with `edgegap_create_matchmaker` (free tier: it stops 3 hours after each start) or in the dashboard; read its URL and Auth Token with `edgegap_get_matchmaker_access` into `src/config.local.ts`. The Auth Token is made for game clients; the Edgegap API token never goes in the page.
2. **End to end**: two tabs click **Find Match** within 20 s; both should land on one deployment with bots in the empty seats, play the match out, and the server stops itself after the results.
3. **Clean up**: stop direct deployments nobody joined, confirm `edgegap_list_deployments` shows none of yours, and stop or delete the matchmaker when testing is over.

## Phase 4: Changing the game later

Bali stays the author of the game. Open the project in Studio and ask for the change "keeping every rule in src/rules.ts with no Phaser or browser imports, and the createMatch and step signatures". Pull Bali's new commits into your repo (add the Studio folder as a remote and cherry-pick them; if you rewrote the first commit's author, a merge would bring the old history back), rerun the rules tests and `e2e-ws.mjs` locally, then push: CI builds a new image tag, and a new app version (`edgegap_update_app_version` or a new version name) carries it; update the matchmaker profile's version. If Bali changed the scene, check the online path (Find Match, snapshot drawing) still works in two tabs.

## Phase 5: Hand-off

Tell the developer: the prompt used, where the rules module is and what the server imports, what was added to the scene, the app, version and matchmaker names, how to play without the matchmaker (`?server=`), how to change the game later (Phase 4), what was tested, and what keeps costing money (a running matchmaker, and any deployment that didn't stop).

## Reference files

- [references/prompts.md](references/prompts.md): the Bali game prompt, the restructure prompt, fix prompts.
- [references/neon-orb-brawl.md](references/neon-orb-brawl.md): Neon Orb Brawl from Jabali Studio to a verified Edgegap match: what Bali produced, the server and scene changes, the Edgegap run.
- [assets/server/game.js](assets/server/game.js): `server/game.js` for a rules module with `createMatch`, `step` and `standings`, seats taken over from the rules' bots.
- [assets/client/online.ts](assets/client/online.ts): the Find Match and WebSocket session for the Phaser scene.
- [assets/Dockerfile](assets/Dockerfile): Node 22 image that runs `src/rules.ts` with type stripping.
- [assets/tools/e2e-ws.mjs](assets/tools/e2e-ws.mjs): two headless players against any `ws://` or `wss://` address.
- [assets/neon-orb-brawl-matchmaker.json](assets/neon-orb-brawl-matchmaker.json): the matchmaker configuration used in the run.
- `edgegap-threejs`: server templates, CI, troubleshooting. `edgegap-html5`: Phaser client patterns. `edgegap-vibe-coded`: game fit, public demo.
