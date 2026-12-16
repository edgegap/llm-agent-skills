# Lantern Drift: from ChatGPT (Astra) to a race on Edgegap

Sample: [netcode-sample-astra-lantern-drift](https://github.com/edgegap/netcode-sample-astra-lantern-drift).
Tag `before` = Astra's file, unchanged; `main` = the online version. Run on 2026-12-15, chatgpt.com,
**Work** mode, model picker on GPT-6.3 Astra, effort Light (the default).

## 1. What Astra produced

The §1 prompt in a new Work chat. Astra announced its plan ("build the single-file game, then test
the rules independently and check that the browser preview runs"), ran commands (Node, Chromium,
downloading Three.js), wrote the rules first, then the lake and chase camera, and finished after
3 min 49 s with a `Lantern Drift.html` output and a short "how to play". The output opened in a side
panel and played: a night lake under a moon, 12 floating lanterns, four hover boats with glowing
jets, a score board and a 1:30 clock; **Start race** started it, the bots went for the nearest
lanterns.

The panel is a sandboxed frame on another origin (`*.web-sandbox.oaiusercontent.com`), so the page
can't read its code. "Paste the complete Lantern Drift.html file, unchanged, in one code block."
gave the file as text in about a minute; **Copy code** put it on the clipboard (295 lines,
13,854 characters, `Get-Clipboard -Raw` on Windows).

The page: one import map for `three@0.170.0` from jsDelivr, a `<script type="module">` with the rules
block first, then `await import('three')`, the scene (shader sky and water, cone mountains, lake-edge
poles, sprite glows), one boat mesh per slot and lantern meshes reused from a pool, a fixed-step
`tick()` at 60 Hz that sets the human's input (id `0`) and calls `step()`, and `frame()` that
renders `world` with a chase camera on `world.players[0]`. HUD and panel are HTML: the score board is
built with `innerHTML`, the results with `textContent`.

Against the server requirements in the prompt:

| Asked | Astra's code |
|---|---|
| `createWorld()` returns no players | yes (`players: []`, 12 lanterns, `time: 90`) |
| `addPlayer()` uses its own free start spot | yes, the first free `slot` on a ring of radius 22; the slot is also the boat's color |
| `setInput()` works for every player | yes |
| `step()` drives the bots | yes, `botInput()` for every `isBot` player first |
| `step()` ends the game | yes, a `win` event with the winner's id (`null` on a tie) at 0:00 |

Astra gave bots less thrust than humans (18 vs 31), so humans out-collect bots once they drive.
Lantern respawns are kept as times on the world's own countdown (`pending`), with no timers, so the
block runs on the server unchanged.

## 2. Split

`split-artifact.mjs --page` exported 10 names (`createWorld`, `spawn`, `dist`, `player`,
`addPlayer`, `removePlayer`, `setInput`, `botInput`, `shore`, `step`) with no edits to the block.
The page's script was already `type="module"`, which the first split script refused for `--page`;
the script now accepts it and adds the rules import as the script's first line.

## 3. Online changes

| File | Notes |
|---|---|
| `server/game.js` (about 80 lines) | Four booleans in; players seated in join order; `step()` as is (it moves the bots and ends the race); score = each boat's `score` from the world; result on `world.over` / `world.winner`; snapshot = radius, clock, lanterns and players (position, velocity, angle, slot, score, immune) rounded to 0.01. `matchSeconds` 120 as a backstop for the 90 s race. |
| `client/index.html` (about +90 lines) | `@edgegap/sdk` with SRI in Astra's import map; Find match / Local server / Cancel and a status line on Astra's start panel, hidden during online races; `frame()` runs Astra's fixed-step loop only in solo and `onlineFrame()` online (send the four buttons, ease boats toward each update); the server's world replaces `world`, so Astra's scene renders it unchanged; camera and "(you)" follow the server's id via `mine()`, which falls back to the lake centre when the world has no boats (between races); waiting, countdown and standings on Astra's panel; names escaped on the score board; socket closed on `pagehide`. |
| `tests/headless-player.mjs` | `playLikeABot()` = `botInput({...snapshot}, me.id)` |

Local checks: `npm run test:local` PASS (2 headless players + 2 bots); a 120 s run ended on Astra's
`win` event (`local-2 wins!`); two browser tabs on the local server raced together and saw the
standings.

## 4. Edgegap

- Image `20261215-2036` from GitHub Actions (check:rules and a full local race passed in the job);
  app `lantern-drift`, version with port 7777 WS + TLS Upgrade, 256 units / 512 MB, restart never,
  30 min max, `EMPTY_TIMEOUT_S=15`, `FIRST_JOIN_TIMEOUT_S=60`, `RESULTS_SECONDS=8`.
- Direct path: deployment in Toronto ready in about 5 s; two browser tabs on
  `?server=wss://<fqdn>:<port>` joined, countdown, the full 90 s race with two bots, standings
  ("Rusty (bot) wins!"), and the deployment was `TERMINATED` by itself.
- Matchmaker: a free-tier matchmaker with profile `lantern-drift` (2 to 4 players, a lone player
  matched after 20 s with bots, `ticket_expiration_period` 30s). `tests/e2e.mjs lantern-drift 2`:
  SEARCHING at 3 s, MATCH_FOUND at 13 s, HOST_ASSIGNED at 15 s, a full race
  (`e2e-1 wins!`, 67 lanterns), self-stop 11 s after it, PASS. Two browser tabs with `?autoplay=1`
  landed in one race with two bots, each with its own boat marked "(you)"; after both left, no
  `lantern-drift` deployment was running.
- Cost of a race: one 0.25 vCPU server for about two minutes.
