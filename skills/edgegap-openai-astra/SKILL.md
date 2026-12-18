---
name: edgegap-openai-astra
description: 'OpenAI Astra + Edgegap: make a browser game that OpenAI''s Astra model (GPT-6.3 Astra in ChatGPT) wrote as one HTML file, often 3D with Three.js, online multiplayer, one authoritative server per match on Edgegap with an optional matchmaker, while the file still plays in ChatGPT. Load this when someone made, or wants to make, a game with Astra ("Astra built me a game", "ChatGPT Work mode game") and wants online play, friends joining, Find Match or real servers, or asks how to prompt Astra so the game can go online later. Has the prompt that keeps every rule between /* RULES:BEGIN */ and /* RULES:END */ markers with Three.js outside them (Astra got it right first time), getting the exact file out of ChatGPT, the split script for module scripts, the server game adapter, the online block for a Three.js page, a direct ?server= path, CI image build and tests. Verified sample: netcode-sample-astra-lantern-drift. Codex or Vite projects: edgegap-threejs; Claude, ChatGPT Canvas, Gemini chat games: edgegap-chat-canvas.'
metadata:
  version: "0.2.0"
---

# Edgegap for OpenAI Astra games: Astra writes one HTML file, Edgegap runs the matches

On **chatgpt.com**, OpenAI's Astra model (**GPT-6.3 Astra** in the model picker) is offered in **Work** mode, the Chat/Work switch at the top; Chat mode uses another model. Asked for a game, Astra works on its own for a few minutes (it writes the file, runs code and checks the page in a headless browser) and answers with an HTML output that plays in a side panel, typically a 3D Three.js game loaded through an import map. That shape is the whole problem: the server needs the rules as a module of their own, and the page needs everything in one file. The answer is to ask Astra for the rules between two exact marker lines, with Three.js and the browser outside them, and copy that block out with a script. The file keeps playing in ChatGPT and can go back to Astra for more changes; the server runs the identical rules.

```
ChatGPT Work mode, GPT-6.3 Astra ──writes──> artifact/<game>.html  (one file, Three.js via import map,
                        │  /* RULES:BEGIN */ ... /* RULES:END */   solo vs bots, plays in ChatGPT)
   tools/split-artifact.mjs ──copies the block──> client/rules.js  (ES module, generated, checked in CI)
                                                     │
page ──?server= or Find match──> Edgegap ──> one Node.js server per match: runs rules.js at 60 Hz,
     <──────────── wss://<id>.pr.edgegap.net:<port> ── fills seats with bots, stops itself after the match
```

**Verified on Edgegap** with [netcode-sample-astra-lantern-drift](https://github.com/edgegap/netcode-sample-astra-lantern-drift) (2026-12-15; tag `before` = Astra's file unchanged, then the online work on `main`): Astra (effort Light, the default) wrote Lantern Drift, a 3D hover-boat race, from one prompt in 3 min 49 s, and its first answer met every server requirement, so no fix prompt. The split script produced the server's rules with no edits to the block. The image was built by GitHub Actions; two browser tabs joined one Edgegap deployment in Toronto through `?server=` and raced the full 90 s with two bots; the server ended on Astra's own `win` event, showed the standings and stopped itself. Through a free-tier matchmaker (profile `lantern-drift`), two headless players were matched onto one deployment in 15 s, raced the full 90 s and it stopped itself 11 s after; two browser tabs clicking **Find match** landed in one race with two bots, and it stopped itself after both left. [references/lantern-drift.md](references/lantern-drift.md) has the run, file by file.

This skill shares the server, client and test templates with `edgegap-threejs` and the workflow with `edgegap-grok` and `edgegap-chat-canvas` (the same marker approach for Grok, Claude artifacts, ChatGPT Canvas and Gemini Canvas). Read the links below when a phase points to them.

## Who you are talking to

Often someone who made a game by chatting with Astra and has never run a server. Speak in outcomes ("each match gets its own server near its players and shuts down when the match ends, so you pay only while people play"), do the engineering yourself, and hand over only the account steps (signing in to ChatGPT, registry secrets in GitHub, creating the matchmaker). Keep the prompts in `PROMPTS.md`: they are how the game gets changed later with Astra.

If the game is a Vite/TypeScript project Astra built in Codex (several files, `npm run dev`) rather than one HTML file, use `edgegap-threejs`: a project already has modules, so the rules move into their own module there instead of being split out of a file.

## Phase 0: Get an Astra game whose rules can leave the file

1. **Game fit** (`edgegap-vibe-coded` Phase 0 table): drift, pushing, collecting, chasing, slow projectiles and turn-based play feel fine with no client prediction; precise platforming, rhythm and instant-hit aiming do not. Change the idea before Astra writes it. A 3D look is fine: ask for rules on the ground plane (x, z) and keep heights, bobbing and the camera in the page.
2. **Pick the model.** On chatgpt.com, switch to **Work**, check the picker says GPT-6.3 Astra. If you drive ChatGPT from a browser tool, the developer signs in themselves.
3. **New game: send the prompt** in [references/prompts.md](references/prompts.md) §1 in a new Work chat. The gameplay sentences are the developer's; the architecture part stays word for word: every rule between the exact lines `/* RULES:BEGIN */` and `/* RULES:END */`, nothing from the browser or `THREE` inside, no `import`/`export`, rules on the (x, z) plane, a plain-data world, the six functions (`createWorld` with no players, `addPlayer` with its own free start spot, `removePlayer`, `setInput` for every player, `step` that drives the bots and returns events, `botInput` from positions only), and a `window.__<GAME>__` test hook.
4. **Type the markers in backticks.** The ChatGPT composer turns `/* RULES:BEGIN */ and /* RULES:END */` typed as plain text into italics and drops the asterisks. Zoom on the composer before sending.
5. **Existing Astra game without markers:** continue the chat with the restructure prompt §3. Check the game still plays in the output panel before going on.
6. **Play it, then check three things** before saving: the bots move; `createWorld()` returns a world with no players and `addPlayer()` gives each new player its own start spot; `step()` drives the bots itself (Lantern Drift did all three). If one fails, send fix prompt §4 rather than editing the block.
7. **Get the file out.** The output panel is a sandboxed frame on another origin: its code can't be read or copied from the page. Send "Paste the complete <Game>.html file, unchanged, in one code block.", click **Copy code** and save the clipboard unchanged as `artifact/<game>.html` in a new git repo (on Windows, `Get-Clipboard -Raw` written as UTF-8 without BOM keeps it exact; `.gitattributes` with `* text=auto eol=lf`). Commit, tag `before`. Record the model, effort and every prompt verbatim in `PROMPTS.md`.

✅ Check: the file plays solo with moving bots, and `grep -c "RULES:BEGIN\|RULES:END" artifact/<game>.html` prints `2`.

## Phase 1: Split, server, online page, local tests

1. **Split.** Copy [assets/split-artifact.mjs](assets/split-artifact.mjs) to `tools/`, then `node tools/split-artifact.mjs artifact/<game>.html --page`. It writes `client/rules.js` (the block + `export { ...every top-level name }`) and, once, `client/index.html` (Astra's page with the block removed and an import of the rules as the first line of its `<script type="module">`; Astra's Three.js import map stays). It refuses missing or doubled markers, browser-only names in the block (with the line) and a missing function: send that message back to Astra as a fix request. Add `"split"` and `"check:rules"` (`--check`) scripts to `package.json`.
2. **Server.** `edgegap-threejs` [server templates](../edgegap-threejs/assets/server/) (`main.js`, `room.js`, `edgegap.js`, `util.js`, `Dockerfile` copying `server/` and only `client/rules.js`), plus `server/game.js` from [assets/server-game.js](assets/server-game.js): it wraps the rules, accepts only the four booleans, seats the room's players in join order, lets `step()` drive the bots, takes each player's score from the world (Lantern Drift: lanterns held), ends on the rules' `win` event and sends the world as the snapshot (rounded positions, angle, slot, score). Adapt the score, `result()` and the snapshot fields to your rules; set `matchSeconds` above the game's own length as a backstop (Lantern Drift: 120 for a 90 s race).
3. **Online page.** Astra's page keeps a global `world`, steps it in a fixed-step loop and renders it with its Three.js scene, so the online block swaps in the server's world and Astra's scene draws it. Paste [assets/page-online.js](assets/page-online.js) (about 65 lines) at the end of Astra's module script; its header lists the edits to Astra's code. Add `client/online.js`, `client/net.js`, `client/config.js` from `edgegap-threejs`, put `@edgegap/sdk` with its SRI hash into Astra's existing import map (a page has one), and set `PROFILE` in `online.js`. Check every time:
   - The human is a constant id (`0` in Lantern Drift) and the chase camera follows `world.players[0]`: keep that for solo, and online follow the server's id (`mine()`). Between online races the world can have no players yet: the camera needs a fallback.
   - Start keys (Enter, the Start button) start a solo race from any screen: guard them to solo mode, and hide the menu buttons online.
   - The loop steps the world every frame: step only in solo mode; online, ease boats toward each update.
   - Astra keyed boat colors and meshes by `p.slot`, which `addPlayer()` sets: keep `slot` in the snapshot. Astra's score board builds rows with `innerHTML`: online the names come from other players, so escape them (`esc(p.name)`; the server only trims names to 16 characters).
4. **Tests.** `edgegap-threejs` `tests/headless-player.mjs`, `local-match.mjs`, `e2e.mjs`; `playLikeABot()` feeds the snapshot straight to the rules' `botInput` (the snapshot is the world). Run `check:rules` before the local match in `test:local` and in CI.

✅ Check: `npm run test:local` prints `PASS`, and two tabs on `http://localhost:8080/?autoplay=local` (with `npm run server` running) see the same race with two bots.

## Phase 2: Image, app version, a direct match

1. **Image from GitHub Actions**: `edgegap-threejs` [`server-image.yml`](../edgegap-threejs/assets/ci/server-image.yml) with `IMAGE` set, `artifact/**` and `tools/**` in its `paths`, `npm run check:rules` and `MATCH_SECONDS=120 node tests/local-match.mjs` before the build. Keep `provenance: false` and `sbom: false`. The developer sets one repository secret, `EDGEGAP_API_TOKEN`; the workflow gets a short-lived registry login per run and deletes it. Confirm the tag with `edgegap_list_registry_tags`.
2. **App version**: `edgegap_create_app_version` with port 7777 WS `gameport`, `tls_upgrade: true`, 256 vCPU units / 512 MB, restart `never`, max 30 minutes, env `EMPTY_TIMEOUT_S=15`, `FIRST_JOIN_TIMEOUT_S=60`, `RESULTS_SECONDS=8`.
3. **Direct match, no matchmaker**: `edgegap_deploy` near the players, `edgegap_wait_for_deployment`, then everyone opens `<page>?server=wss://<fqdn>:<external port>`. Enough for playing with friends. Without a browser: `SERVER_URL=wss://<fqdn>:<external port> node tests/local-match.mjs`.

✅ Check: two windows on the `?server=` URL race together; the standings show at the end, and the deployment reaches `TERMINATED` by itself.

## Phase 3: Optional matchmaker, end to end, clean-up

Verified with Lantern Drift (profile `lantern-drift`). `matchmaker/<game>.json` with one profile named after the game: 2 to 4 players, a lone player matched after 20 s with bots, `ticket_expiration_period` 30s, the version name, every page origin in `allowed_cors_origins`; several games can share one matchmaker with a profile each. Create and start it with the MCP (`edgegap-matchmaking` Step 5, ask first) or with `node scripts/edgegap-setup.mjs` from [netcode-sample-astra-lantern-drift](https://github.com/edgegap/netcode-sample-astra-lantern-drift), which runs the v3 calls (`/v3/managed-services/matchmaking/instances`, `/start`, `/access`) and prints the API URL and Auth Token; the dashboard (Matchmaker → Create → upload → **Create and Start**) is the manual alternative; on the free tier it stops by itself about 3 hours after each start, and "image is not cached" warnings are informational. Its API URL and Auth Token go in `client/config.local.js` (git-ignored) or `client/config.js` (client-safe; never the Edgegap API token). Adding a profile to a matchmaker someone else also uses: read its live configuration (`edgegap_get_matchmaker`, the v3 instance, or **Configuration > Copy code** in the dashboard) and add to that.

Then `MM_URL=... MM_TOKEN=... node tests/e2e.mjs <profile> 2` (Lantern Drift: HOST_ASSIGNED at 15 s, a full race, self-stop 11 s after, PASS), and two tabs click **Find match** within 20 s (`?autoplay=1` clicks it on load). Clean up: stop direct deployments nobody joined, stop or delete the matchmaker after testing, confirm with `edgegap_list_deployments` that nothing of the app is running.

## Phase 4: Changing the game later

The file Astra wrote stays the source of the rules. Continue the Work chat (or paste `artifact/<game>.html` into a new one), ask for the change "keeping every rule between the `/* RULES:BEGIN */` and `/* RULES:END */` lines and the six functions' signatures", get the file out as in Phase 0 step 7, copy it over `artifact/<game>.html`, run `npm run split`, commit both files. CI fails if `client/rules.js` no longer matches. Carry scene or input changes into `client/index.html` by hand (diff Astra's script against the page's); the online block stays as it is. A new build means a new tag on the app version (`edgegap_update_app_version`); the matchmaker keeps working.

## Phase 5: Hand-off

Tell the developer: the prompts, model and effort used, what the split script checks, what was added to the page, the app, version and matchmaker names, how to play without the matchmaker (`?server=`), how to change the game later (Phase 4), what was tested, and what keeps costing money (only a running matchmaker, and any deployment that didn't stop). If the repo becomes a public example, blank the matchmaker URL and token in `client/config.js`.

## Reference files

- [references/prompts.md](references/prompts.md): the Astra game prompt with markers, getting the file out, the restructure prompt, fix and follow-up prompts, the prompt that starts the Edgegap work.
- [references/lantern-drift.md](references/lantern-drift.md): Lantern Drift from ChatGPT to a verified Edgegap match: what Astra produced, the checks, the page and server changes, the Edgegap run.
- [assets/split-artifact.mjs](assets/split-artifact.mjs): the split script, accepting a `<script type="module">`.
- [assets/server-game.js](assets/server-game.js): `server/game.js` for a plain-data world whose `step()` drives the bots and ends with a `win` event.
- [assets/page-online.js](assets/page-online.js): the online block for a Three.js page, with the edits it needs.
- `edgegap-threejs`: server, client, CI and test templates, troubleshooting. `edgegap-grok`, `edgegap-chat-canvas`: the same workflow for other chat tools. `edgegap-vibe-coded`: game fit, public demo.
