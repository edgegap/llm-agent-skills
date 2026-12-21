// Neon Orb Brawl on the server: runs Bali's src/rules.ts unchanged (Node strips the TypeScript
// types, see the Dockerfile) and plugs it into room.js.
//
// Seats: the match always has 4 drones. Each human who joins takes a free seat (drone 0-3); the
// rules' own bots fly the empty seats. A human who leaves hands the drone back to a bot, and a
// late human takes a bot's drone over.

import { MATCH_SECONDS, createMatch, standings, step } from "../src/rules.ts";

const SEATS = 4;
const BOT_NAMES = ["NOVA", "VIPER", "VOLT", "ECHO"];
const axis = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
const r1 = (v) => Math.round(v * 10) / 10;

export function createGame() {
  let match = null;
  const seatOf = new Map(); // player id -> drone id
  const names = [...BOT_NAMES];
  let inputs = [];

  const seatTaken = (s) => [...seatOf.values()].includes(s);
  const ranking = () =>
    standings(match).map((d) => ({ id: d.id, name: names[d.id], score: d.score }));

  return {
    name: "neon-orb-brawl",
    // The rules keep their own 90 s clock; the room's timer is only a backstop.
    config: { tickHz: 60, sendHz: 20, maxPlayers: SEATS, minPlayers: 1, matchSeconds: MATCH_SECONDS + 5 },
    botsNeeded: () => 0, // the rules fill empty seats with their own bots
    addPlayer(p) {
      if (p.bot) return;
      let seat = 0;
      while (seatTaken(seat) && seat < SEATS - 1) seat++;
      seatOf.set(p.id, seat);
      names[seat] = p.name.toUpperCase().slice(0, 10);
      if (match) match.drones[seat].bot = false;
    },
    removePlayer(p) {
      const seat = seatOf.get(p.id);
      if (seat === undefined) return;
      seatOf.delete(p.id);
      names[seat] = BOT_NAMES[seat];
      inputs[seat] = undefined;
      if (match) match.drones[seat].bot = true;
    },
    input(p, msg) {
      const seat = seatOf.get(p.id);
      if (seat !== undefined) inputs[seat] = { x: axis(msg.x), y: axis(msg.y), dash: msg.dash === true };
    },
    start() {
      match = createMatch(SEATS, Math.floor(Math.random() * 2 ** 32));
      for (const d of match.drones) d.bot = !seatTaken(d.id);
      inputs = [];
    },
    update(dt) {
      step(match, inputs, dt);
    },
    result() {
      if (!match || match.remaining > 0) return null;
      const w = match.winners;
      return { winner: w.length > 1 ? "Shared victory" : `${names[w[0]]} wins`, ranking: ranking(), winners: w };
    },
    timeUp() {
      return { winner: "Time", ranking: ranking(), winners: match.winners };
    },
    reset() {
      match = null;
    },
    snapshot() {
      if (!match) return { seats: Object.fromEntries(seatOf), names };
      return {
        seats: Object.fromEntries(seatOf),
        names,
        remaining: r1(match.remaining),
        winners: match.winners,
        drones: match.drones.map((d) => ({
          id: d.id, bot: d.bot, x: r1(d.x), y: r1(d.y), fx: r1(d.fx * 100) / 100, fy: r1(d.fy * 100) / 100,
          score: d.score, dash: d.dashLeft > 0, hit: d.hitFlash > 0, cooldown: r1(d.cooldown),
        })),
        orbs: match.orbs.map((o) => ({ id: o.id, x: r1(o.x), y: r1(o.y), dropped: o.dropped, grace: o.grace > 0 })),
      };
    },
  };
}
