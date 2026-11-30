# Prompts for Grok games

## §1 A new game, ready to go online

Used verbatim for Crown Keeper on 2026-11-30 (grok.com, new chat, free account, model picker on
Fast). One message gave a file that played in the code block's **Preview** and met every server
requirement. Replace the sentences between "called" and "VERY IMPORTANT" with the developer's game;
keep the rest word for word.

> Build a small browser game as a single HTML file called "Crown Keeper" (plain Canvas 2D, no
> frameworks, no external libraries) and show it in a preview so I can play it here. Gameplay: 4
> round knights in a square arena (800x800 units) move with WASD/arrow keys with drift (velocity +
> friction). One crown starts in the middle; touching it picks it up. Ramming the crown holder at
> speed knocks the crown loose and it lands a short distance away (the old holder can't pick it
> back up for 1 s). The holder moves 15% slower. The first knight to hold the crown for 20 seconds
> in total wins, then a results screen and restart. The human plays against 3 simple bots. VERY
> IMPORTANT architecture: put ALL game rules in one block between the exact lines
> /* RULES:BEGIN */ and /* RULES:END */, with NO window, document, canvas, audio,
> requestAnimationFrame or timers inside, and no export keyword. The world is plain data
> (objects, arrays, numbers, strings; no classes or Maps). The block defines createWorld() that
> returns a world with no players, addPlayer(world, id, name, isBot) that places each new player
> at its own free start spot (up to 4 players, any ids), removePlayer(world, id), setInput(world,
> id, {up,down,left,right}) that works for every player, step(world, dt) that moves bot players
> itself with botInput() and returns an array of events ({type:'grab', id}, {type:'knock', by,
> from} and {type:'win', winner}), and botInput(world, id) using only positions and who holds the
> crown. Everything else (rendering, keyboard input, calling step() at 60 Hz) stays outside the
> block. Paste the complete HTML file in one code block.

Adapting it:
- Change the input object if the game needs more than four directions (`{..., fire}` for a shot,
  `{..., aimX, aimY}` for aiming). Keep it plain booleans and numbers: it is what goes over the
  network, and `server/game.js` clamps every field.
- Change the event list to the game's events (hit, fall, score). The server forwards them for effects.
- "The world is plain data" lets the server send the world as is and the page draw it with Grok's
  own renderer. Keep it.
- "no export keyword" keeps the file a classic script, so it plays in Grok's preview. The split
  script adds the exports.
- "Paste the complete HTML file in one code block" gives one block with **Preview** and **Copy
  code** buttons: the copy is the exact file.

## §2 An existing Grok game without markers

> Restructure this game without changing how it looks or plays: move ALL game rules (movement,
> collisions, scoring, spawning, bots, win condition) into one block between the exact lines
> /* RULES:BEGIN */ and /* RULES:END */, with NO window, document, canvas, audio,
> requestAnimationFrame or timers inside, and no export keyword. The world becomes plain data
> (objects, arrays, numbers, strings; no classes or Maps). The block defines createWorld() that
> returns a world with no players, addPlayer(world, id, name, isBot) that places each new player at
> its own free start spot, removePlayer(world, id), setInput(world, id, input) that works for every
> player, step(world, dt) that moves bot players itself with botInput() and returns an array of
> events, and botInput(world, id) using only positions. Rendering, input and the 60 Hz loop stay
> outside the block and only call those functions. Paste the complete HTML file in one code block.

Play the result in **Preview** before saving it: a restructure can change the feel (speeds,
friction) when constants move.

## §3 Fixing what the chat got wrong

Grok's Crown Keeper needed no fix. When a file fails a Phase 0 check, name the cause, not just the
symptom, so the chat changes one function instead of rewriting the game. The prompt that fixed
ChatGPT's first file in `edgegap-chat-canvas` (bots frozen, players created inside
`createWorld()`, every player spawned in the middle), with the Grok ending added:

> Two fixes, keep everything else and the RULES markers the same. 1) The bots never move: setInput
> ignores bot players, but the game loop feeds bots through setInput. Let setInput work for every
> player. 2) createWorld() should return a world with no players; the page then adds the 4 players
> with addPlayer, and addPlayer places each new player at its own free start spot (one per corner
> area), so any code can add up to 4 players with any ids. Paste the complete HTML file in one code
> block.

Other follow-ups:
- A split error (`the rules block uses browser-only or module code: line N ... "console"`): send it
  back as is, with "move that out of the rules block, keep everything else the same".
- Gameplay changes later: "Change X. Keep every rule between the /* RULES:BEGIN */ and
  /* RULES:END */ lines and keep the six functions' signatures. Paste the complete HTML file in one
  code block."
- Don't ask Grok for networking code: the online part comes from the templates, and Grok's
  preview can't run a server.

## §4 Starting the Edgegap work (coding agent with the Edgegap MCP)

> Make this game Grok wrote online multiplayer on Edgegap. Use the Edgegap MCP and its edgegap-grok
> skill. Keep the solo mode, add a Find match button, 2 to 4 players per match, bots fill empty
> seats. Ask me before you create anything in my Edgegap account.

For friends only, without a matchmaker: "...add a way to join one server by its address instead of
a Find match button."
