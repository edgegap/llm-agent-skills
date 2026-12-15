# Prompts for OpenAI Astra games

## §1 A new game, ready to go online

Used verbatim for Lantern Drift on 2026-12-15 (chatgpt.com, new chat in **Work** mode, model picker
on GPT-6.3 Astra, effort Light, the default). One message gave a 3D file that played in the output
panel and met every server requirement. Replace the sentences between "called" and "VERY IMPORTANT"
with the developer's game; keep the rest word for word, backticks included.

> Build a small 3D browser game as a single HTML file called "Lantern Drift", using Three.js loaded
> from a CDN with an import map (no build step, no other libraries), and let me play it here.
> Gameplay: 4 hover boats on a round night-time lake (radius 40 units) steer with WASD/arrow keys
> with drift (velocity + friction). 12 glowing lanterns float on the water; touching one collects it
> and a new one appears at a random spot 3 s later. Ramming another boat at speed makes it drop half
> of its lanterns (rounded down), which reappear on the water nearby; a boat that was just rammed
> can't be rammed again for 1 s. Boats bounce off the lake edge. After 90 seconds the boat with the
> most lanterns wins, then a results screen and restart. The human plays against 3 simple bots.
> Chase camera behind the player's boat, score board for all 4 boats, timer. VERY IMPORTANT
> architecture: put ALL game rules in one block between the exact lines `/* RULES:BEGIN */` and
> `/* RULES:END */`, with NO window, document, THREE, canvas, audio, requestAnimationFrame or timers
> inside, and no import or export keyword. The rules work on the flat lake plane (x, z) only. The
> world is plain data (objects, arrays, numbers, strings; no classes or Maps). The block defines
> createWorld() that returns a world with no players, addPlayer(world, id, name, isBot) that places
> each new player at its own free start spot (up to 4 players, any ids), removePlayer(world, id),
> setInput(world, id, {up,down,left,right}) that works for every player, step(world, dt) that moves
> bot players itself with botInput() and returns an array of events ({type:'collect', id},
> {type:'ram', by, target, dropped} and {type:'win', winner}), and botInput(world, id) using only
> positions and lanterns. Everything else (Three.js rendering, keyboard input, calling step() at
> 60 Hz) stays outside the block. Also expose `window.__LANTERN_DRIFT__` with the current world for
> testing. Give me the complete HTML file.

Adapting it:
- **Keep the markers in backticks.** Typed as plain text, the ChatGPT composer turns
  `/* RULES:BEGIN */ and /* RULES:END */` into italics and drops the asterisks, so Astra never sees
  the exact lines. Zoom on the composer before sending.
- "The rules work on the flat plane (x, z) only" keeps the 3D game's rules 2D: the server never
  needs Three.js, and heights, bobbing and camera stay in the page. A game that really needs
  height (jumps, ramps) adds `y` and `vy` to the world as plain numbers, still without `THREE`.
- "NO ... THREE" and "no import" keep Three.js out of the block. Astra writes a
  `<script type="module">` with an import map; the split script handles that.
- Change the input object if the game needs more than four directions (`{..., fire}`,
  `{..., aimX, aimY}`). Keep it plain booleans and numbers: `server/game.js` checks every field.
- The test hook (`window.__<GAME>__`) follows OpenAI's own game guide: browser tests
  can read the world without screenshots.

## §2 Getting the file out of ChatGPT

Work mode answers with an output file (`<Game>.html`) that plays in a side panel. The panel is a
sandboxed frame on another origin, so its code can't be read or copied from the page. Ask:

> Paste the complete <Game>.html file, unchanged, in one code block.

then click **Copy code** on that block and save the clipboard unchanged as `artifact/<game>.html`.
Lantern Drift: 295 lines, the file that played in the panel.

## §3 An existing Astra game without markers

> Restructure this game without changing how it looks or plays: move ALL game rules (movement,
> collisions, scoring, spawning, bots, win condition) into one block between the exact lines
> `/* RULES:BEGIN */` and `/* RULES:END */`, with NO window, document, THREE, canvas, audio,
> requestAnimationFrame or timers inside, and no import or export keyword. The rules work on the
> ground plane (x, z) only. The world becomes plain data (objects, arrays, numbers, strings; no
> classes or Maps). The block defines createWorld() that returns a world with no players,
> addPlayer(world, id, name, isBot) that places each new player at its own free start spot,
> removePlayer(world, id), setInput(world, id, input) that works for every player, step(world, dt)
> that moves bot players itself with botInput() and returns an array of events, and
> botInput(world, id) using only positions. Rendering, input and the 60 Hz loop stay outside the
> block and only call those functions. Give me the complete HTML file.

Play the new output before saving it: a restructure can change the feel when constants move.

## §4 Fixing what Astra got wrong

Lantern Drift needed no fix. When a file fails a Phase 0 check, name the cause, not just the
symptom, so Astra changes one function instead of rewriting the game:

> Two fixes, keep everything else and the RULES markers the same. 1) The bots never move: setInput
> ignores bot players, but the game loop feeds bots through setInput. Let setInput work for every
> player. 2) createWorld() should return a world with no players; the page then adds the 4 players
> with addPlayer, and addPlayer places each new player at its own free start spot. Give me the
> complete HTML file.

Other follow-ups:
- A split error (`the rules block uses browser-only or module code: line N ... "THREE"`): send it
  back as is, with "move that out of the rules block, keep everything else the same".
- Gameplay changes later: "Change X. Keep every rule between the `/* RULES:BEGIN */` and
  `/* RULES:END */` lines and keep the six functions' signatures. Give me the complete HTML file."
- Don't ask Astra for the networking: the online part comes from the templates, and ChatGPT's
  output panel can't reach a game server you haven't deployed yet.

## §5 Starting the Edgegap work (coding agent with the Edgegap MCP)

> Make this game OpenAI Astra wrote online multiplayer on Edgegap. Use the Edgegap MCP and its
> edgegap-openai-astra skill. Keep the solo mode, add a Find match button, 2 to 4 players per match,
> bots fill empty seats. Ask me before you create anything in my Edgegap account.
