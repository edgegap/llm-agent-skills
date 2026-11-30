# Crown Keeper: from grok.com to a match on Edgegap

Sample: [netcode-sample-grok-crown-keeper](https://github.com/edgegap/netcode-sample-grok-crown-keeper).
Tag `before` = Grok's file, unchanged; `main` = the online version. Run on 2026-11-30, grok.com,
free account, model picker on Fast (the default).

## 1. What Grok produced

The §1 prompt in a new chat. Grok asked for sign-in first (the guest chat showed "Sign up to
continue"); once signed in, the same prompt was answered in well under a minute with one HTML code
block (548 lines) and a short "how to play". The block's **Preview** button opened a side pane
(**Preview** / **Source**, a reload and a mobile-view button) where the game played: four knights,
a crown in the middle, hold-time bars in the corner, bots chasing the crown and the holder.
**Copy code** put the exact file on the clipboard (`Get-Clipboard -Raw` on Windows).

The page is a classic `<script>`: the rules block (`var`-style functions) first, then one IIFE that
creates the world with ids `'you'`, `'bot1'`..`'bot3'`, reads the keyboard into `keys`, and runs one
`loop()` that sets the human's input, calls `step()` and draws everything (floor grid, crown,
knights with a facing dot and name, hold-time bars, results overlay, a `textContent` HUD).

Against the four server requirements in the prompt:

| Asked | Grok's code |
|---|---|
| `createWorld()` returns no players | yes (`players: []`, `holdTime: {}`) |
| `addPlayer()` uses its own free start spot | yes, the first free corner; it also picks the knight's color |
| `setInput()` works for every player | yes |
| `step()` drives the bots | yes, it calls `botInput()` for every bot first |

The world keeps per-player data in objects keyed by id (`holdTime`, `crown.freeUntil`); with the
server's numeric ids those become string keys in JSON, and `world.holdTime[p.id]` still finds them
in the page. The world is under 1 KB of JSON.

## 2. Split

`split-artifact.mjs --page` exported 6 names (`createWorld`, `addPlayer`, `removePlayer`,
`setInput`, `botInput`, `step`) with no edits to the block.

## 3. Online changes

| File | Notes |
|---|---|
| `server/game.js` (about 80 lines) | Four booleans in; players seated in join order; `step()` as is (it moves the bots); score = whole seconds holding the crown, read from `world.holdTime` every tick; result on `world.finished` / `world.winnerId`; the world as snapshot with positions rounded. |
| `client/index.html` (about +90 lines) | Import map; a Find match / Local server / Cancel bar with a status line above the canvas; restart keys guarded to solo; `loop()` steps only in solo and calls `onlineFrame()` online (send the four buttons, ease knights and the crown on the holder's head toward each update); the server's world replaces `world`, so Grok's drawing code renders it unchanged; your knight labelled "(you)"; waiting and countdown drawn over the arena; socket closed on `pagehide`. Colors live in the world and names are drawn on the canvas, so nothing to remap or escape. |
| `tests/headless-player.mjs` | `playLikeABot()` = `botInput({...snapshot}, me.id)` |

## 4. Edgegap

- Image `20261130-1839` from GitHub Actions (check:rules and the local match test passed in the
  job); app `crown-keeper`, version with port 7777 WS + TLS Upgrade, 256 units / 512 MB, restart
  never, 30 min max, `EMPTY_TIMEOUT_S=15`, `FIRST_JOIN_TIMEOUT_S=60`, `RESULTS_SECONDS=8`.
- Direct path: deployment in Toronto ready in about 5 s; two browser tabs on
  `?server=wss://<fqdn>:<port>` joined (`join #1`, `join #2`), countdown, playing with two bots; the
  deployment stopped itself.
- Headless check on a second deployment: `SERVER_URL=wss://<fqdn>:<port> node tests/local-match.mjs`
  printed `result: Zed (bot) keeps the crown!` and `PASS`; logs showed `match over`, `phase over
  (8s)`, then the deployment went to TERMINATING by itself about 20 s after the match.
- Matchmaker: profile `crown-keeper` added to the free-tier matchmaker shared with the other
  chat-game samples (24 profiles). `tests/e2e.mjs crown-keeper 2`: SEARCHING at 2 s, MATCH_FOUND at
  13 s, HOST_ASSIGNED at 15 s, a full match, self-stop 11 s after it, PASS. Two browser tabs with
  `?autoplay=1` were matched onto one deployment (`2 ticket(s)`, both joined, two bots); after both
  left, the match ended and the deployment stopped itself.
