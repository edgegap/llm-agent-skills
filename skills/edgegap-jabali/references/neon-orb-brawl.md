# Neon Orb Brawl: Jabali Studio to a verified Edgegap match

Repository: [netcode-sample-jabali-neon-orb-brawl](https://github.com/edgegap/netcode-sample-jabali-neon-orb-brawl). Tag `before` is Bali's project unchanged; `main` adds the online work. Verified 2026-12-21.

## 1. What Bali produced

Jabali Studio 0.30.3-beta on Windows, a new project with the Web engine and the Phaser starter, the prompt in [prompts.md](prompts.md) §1. Bali asked approval for each shell command, committed each step, and finished in about 4 minutes with the production build, `tsc` and 8 rules tests passing.

| File | What it holds |
|---|---|
| `GAME_DESIGN_DOCUMENT.md` | Scope, match rules, visual direction, acceptance criteria |
| `src/rules.ts` | Import-free rules: `createMatch(count, seed)`, `step(state, inputs, dt)` (subdivided into 1/60 s ticks), `standings(state)`, seeded randomness, bot decisions. Each drone has a `bot` flag; `MATCH_SECONDS` 90, `ARENA_SIZE` 580 |
| `src/arenaScene.ts` | Phaser scene: start screen with a 2/3/4-drone choice, match, results with Play again |
| `tests/rules.test.ts` | 8 Vitest tests on the rules |

All four checks of Phase 0 step 5 held on the first answer: no fix prompt.

## 2. Getting it out of Studio

The project lives in `~/.jabali/projects/<project id>` as a git repository whose `origin` is Jabali's git server. The sample is a clone of it with `origin` removed and `before` tagged on Bali's last commit. Studio had not committed `package-lock.json`, and `npm install` in the clone stopped with npm 10.9's `edgesOut` error; copying the lockfile from the Studio folder and running `npm ci` fixed it. The first commit's author was the Jabali account's user id `@localhost`; it was rewritten to "Jabali Studio" before the repo went public.

## 3. Server

- `server/main.js`, `room.js`, `edgegap.js`: the `edgegap-threejs` templates (one match per process).
- `server/game.js` ([assets/server/game.js](../assets/server/game.js)): imports `../src/rules.ts`. Four seats; humans take free ones, the rules' bots fly the others; a leaving human's drone goes back to a bot. Config: 60 Hz ticks, 20 Hz snapshots, `matchSeconds` = 95 as a backstop over the rules' 90 s.
- `Dockerfile` ([assets/Dockerfile](../assets/Dockerfile)): `node:22-slim`, `node --experimental-strip-types server/main.js`. Image 331 MB locally, 81 MB compressed in the registry.

## 4. Scene changes

`src/online.ts` ([assets/client/online.ts](../assets/client/online.ts)) and about 140 changed lines in `src/arenaScene.ts`: a FIND MATCH button under START MATCH, a waiting screen with Cancel, `startMatch()` split from `layoutMatch(mode)`, input sent every 33 ms online, snapshots eased between the last two, the player's own drone labelled YOU, and FIND ANOTHER on the results screen. `src/rules.ts` was not changed.

## 5. Tests and the Edgegap run

| Step | Result |
|---|---|
| Local server, `tools/e2e-ws.mjs` | PASS: both seated, held input moved drone 0 from x 291.6 to 15 |
| Two browser tabs on `?server=ws://127.0.0.1:7777` | Same match, two humans and two bots, timer running |
| Container on port 31777 | PASS: drone x 85 to 465.6 |
| Container, `MATCH_SECONDS=10` (the CI test) | PASS in 13 s with results |
| Edgegap direct deployment, Toronto, `wss://` | Ready in 2 s; full match with results; logs show join, countdown, playing, match over, over |
| Free matchmaker (profile in [assets](../assets/neon-orb-brawl-matchmaker.json)), two tabs click **Find Match** | Both on one deployment with two bots; match played out; the deployment stopped itself after the results screen |

App version: port 7777 WS with `tls_upgrade`, 256 vCPU units / 512 MB, restart `never`, max 30 minutes.
