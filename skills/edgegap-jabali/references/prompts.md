# Prompts for Bali

## §1 A new game (verified)

Send in a new Jabali Studio project (Web engine, Phaser starter). The first paragraph is the game; replace it with the developer's idea. Keep the last three sentences word for word, adjusting only the list of rules in brackets to the game.

```text
Neon Orb Brawl: a top-down 2D arena game for 2 to 4 players. Each player flies a small hover drone in a square neon arena. Glowing orbs spawn at random spots; fly over one to collect it (+1 point). Press Space to dash forward, which knocks back any drone you hit and makes it drop one orb. Matches last 90 seconds; most orbs wins. One human player with WASD or arrow keys; empty seats are filled by simple bots. Show a start screen, a score bar with a countdown timer, and a results screen with Play again. Simple neon visual style, no external art needed. Keep all game rules (movement, dash, collisions, orb spawning, scoring, timer, bots) in one plain TypeScript module with no Phaser or browser imports, driven by a step(state, inputs, dt) function, so the rules can later run unchanged on an online game server. Phaser only renders the state and reads input.
```

With this prompt (Jabali Studio 0.30.3-beta), Bali wrote a game design document, `src/rules.ts` with `createMatch(count, seed)`, `step(state, inputs, dt)` and `standings(state)`, seeded randomness, bots decided inside `step`, the Phaser scene, and 8 rules tests, in about 4 minutes.

Why each sentence matters:

- "empty seats are filled by simple bots": the server fills seats nobody joined with the same bots, so a match can start with one human.
- "one plain TypeScript module with no Phaser or browser imports": the server imports the file as is.
- "driven by a step(state, inputs, dt) function": the server calls it at 60 Hz with every seat's input.
- "Phaser only renders the state and reads input": online, the scene draws the server's state instead of its own.

## §2 An existing game whose rules live in the scene

```text
Move every game rule (movement, actions, collisions, spawning, scoring, timer, bots) out of the Phaser scene into one plain TypeScript module, src/rules.ts, with no Phaser or browser imports. It should export createMatch(...) that returns plain-data state, and step(state, inputs, dt) that advances it, with one input per player slot and the bots decided inside step. The scene only renders the state and reads input. Keep the game playing exactly as it does now, and add tests for the rules module.
```

## §3 Fixes

- Rules import Phaser or touch the page: "src/rules.ts imports <name> on line <n>. Remove it: the rules must run on a server with no Phaser, window or document. Pass anything they need in as data."
- Bots move in the scene, not in the rules: "The bots are driven from the scene. Move their decisions into step() in src/rules.ts so a server running only the rules moves them too."
- State holds class instances or Phaser objects: "Keep the match state plain data (numbers, strings, arrays, plain objects) so it can be sent as JSON."
- Type stripping fails on the server (`enum`, `namespace`, parameter properties): "Replace the enum in src/rules.ts with a union of string literals and a const object; Node's type stripping can't run enums."

## §4 Later changes

```text
<the change>. Keep every rule in src/rules.ts with no Phaser or browser imports, and keep the createMatch and step signatures.
```
