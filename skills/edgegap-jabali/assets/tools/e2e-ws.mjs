// Two headless players on one server: both are seated, held input moves a drone, Space dashes,
// and (with --full) the match ends with results. Usage: node tools/e2e-ws.mjs wss://host:port [--full]
import WebSocket from "ws";
const url = process.argv[2] ?? "ws://127.0.0.1:7777";
const full = process.argv.includes("--full");
const join = (name) => new Promise((ok, fail) => {
  const ws = new WebSocket(url); const p = { ws, name, last: null };
  ws.on("open", () => ws.send(JSON.stringify({ t: "hello", name })));
  ws.on("message", (b) => { const m = JSON.parse(b); if (m.t === "welcome") { p.id = m.id; ok(p); } if (m.t === "state") p.last = m; });
  ws.on("error", fail);
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (p, fn, s) => { for (let i = 0; i < s * 10; i++) { if (p.last && fn(p.last)) return p.last; await wait(100); } throw new Error("timeout"); };
const a = await join("ALPHA"), b = await join("BRAVO");
const st = await until(a, (m) => m.phase === "playing" && m.s.drones, 40);
const seat = st.s.seats[a.id]; console.log("seats", st.s.seats, "humans:", st.s.drones.filter((d) => !d.bot).map((d) => d.id));
const x0 = st.s.drones[seat].x;
const send = (p, x, y, dash = false) => p.ws.send(JSON.stringify({ t: "input", x, y, dash }));
const dir = x0 < 290 ? 1 : -1;
for (let i = 0; i < 30; i++) { send(a, dir, 0, i === 20); await wait(33); }
const x1 = a.last.s.drones[seat].x; console.log(`drone ${seat} x ${x0} -> ${x1}`);
if (Math.abs(x1 - x0) < 100) throw new Error("input did not move the drone");
if (full) {
  const over = await until(b, (m) => m.phase === "over" && m.result, 120);
  console.log("result:", over.result.winner, JSON.stringify(over.result.ranking));
}
console.log("PASS"); process.exit(0);
