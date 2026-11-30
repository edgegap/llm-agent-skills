// Online mode for a Grok game page, from netcode-sample-grok-crown-keeper (verified on Edgegap
// 2026-11-30). Paste it at the end of the page script Grok wrote (inside its IIFE), replacing the
// final requestAnimationFrame(loop) call. Names below are Crown Keeper's: map them to the page's own
// (`world`, `keys`, `restart()`, `loop`).
//
// Needs at the top of the module script (after the rules import split-artifact.mjs --page wrote):
//   import { LOCAL_PORT, autoplay, cancelMatchmaking, directServer, findMatch, joinServer, loadConfig } from "./online.js";
// the @edgegap/sdk import map in <head> (see edgegap-threejs assets/client/index.html), and above
// the canvas:
//   <div id="net"><button id="find-btn">Find match</button><button id="local-btn" hidden>Local server :7777</button>
//   <button id="cancel-btn" hidden>Cancel</button><span id="net-status"></span></div>
//
// Changes to Grok's own code besides pasting this (all small, see references/crown-keeper.md):
//  - the frame loop: `if (mode === "online" && net) onlineFrame(dt);` first, and step the world
//    only when `mode === "solo"`.
//  - restart keys (Space / R / Enter) only when `mode === "solo"`.
//  - the player label: append " (you)" when `mode === "online" && p.id === HUMAN`.
//  - draw `netMessage` (waiting, countdown) over the arena when it is set, and change the
//    "Press Space / R to restart" text online.

  // ---- Online (added for Edgegap) ----
  // The server runs the same rules (./rules.js) and sends its world 20 times a second. This page
  // sends the four buttons, draws the server's world with Grok's renderer above, and eases knights
  // toward the server's positions so 20 updates a second still look smooth.
  var mode = 'solo', net = null, netMessage = null;
  var HUMAN = 'you'; // online: the server's player id
  var myName = 'Knight' + Math.floor(Math.random() * 900 + 100);
  var findBtn = document.getElementById('find-btn'), localBtn = document.getElementById('local-btn');
  var cancelBtn = document.getElementById('cancel-btn'), netStatus = document.getElementById('net-status');
  if (['localhost', '127.0.0.1'].includes(location.hostname)) localBtn.hidden = false;
  function setStatus(t) { netStatus.textContent = t; }
  function setBusy(busy) { findBtn.disabled = busy; localBtn.disabled = busy; }

  async function playOnline(how) {
    if (net) return;
    setBusy(true);
    try {
      var url = how === 'direct' ? directServer : how === 'local' ? 'ws://' + location.hostname + ':' + LOCAL_PORT : null, ticket;
      if (how === 'find') {
        var cfg = await loadConfig();
        if (!cfg.matchmakerUrl || !cfg.matchmakerToken) throw new Error('No matchmaker set: fill in client/config.js, or add ?mm=<url>&token=<token> to the page URL');
        cancelBtn.hidden = false;
        var found = await findMatch(cfg, setStatus);
        url = found.url; ticket = found.ticketId;
      }
      cancelBtn.hidden = true;
      setStatus('Connecting...');
      net = await joinServer(url, myName, ticket, { onState: onServerState, onClose: onServerClose, onStatus: setStatus });
      mode = 'online'; HUMAN = net.myId; setStatus('');
      netMessage = ['Waiting for players', 'Bots fill the empty seats.'];
    } catch (err) {
      net = null; cancelBtn.hidden = true; setBusy(false);
      setStatus((err && err.message) || 'Could not find a match');
    }
  }
  function onServerState(msg) {
    var s = msg.s, prev = {};
    if (mode === 'online') world.players.forEach(function (p) { prev[p.id] = p; });
    s.players.forEach(function (p) { p.tx = p.x; p.ty = p.y; if (prev[p.id]) { p.x = prev[p.id].x; p.y = prev[p.id].y; } });
    delete s.ev;
    world = s;
    if (msg.phase === 'waiting') netMessage = ['Waiting for players', msg.waitingFor ? msg.waitingFor + ' more on the way.' : 'Bots fill the empty seats.'];
    else if (msg.phase === 'countdown') netMessage = [String(msg.timer || 'Go'), 'Your knight is labelled (you).'];
    else if (msg.phase === 'playing') { netMessage = null; setStatus(''); }
    else if (msg.phase === 'over') { netMessage = null; if (msg.result) setStatus(msg.result.winner); }
  }
  function onlineFrame(dt) {
    net.sendInput({ // throttled in online.js
      up: !!(keys['ArrowUp'] || keys['KeyW']),
      down: !!(keys['ArrowDown'] || keys['KeyS']),
      left: !!(keys['ArrowLeft'] || keys['KeyA']),
      right: !!(keys['ArrowRight'] || keys['KeyD'])
    });
    var k = Math.min(1, dt * 12);
    world.players.forEach(function (p) {
      if (p.tx === undefined) return;
      p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k;
      if (world.crown.holderId === p.id) { world.crown.x = p.x; world.crown.y = p.y - p.radius - 6; }
    });
  }
  function onServerClose() {
    net = null; mode = 'solo'; HUMAN = 'you'; netMessage = null; setBusy(false);
    restart();
    setStatus('Match over. Thanks for playing!');
  }
  findBtn.addEventListener('click', function () { playOnline('find'); });
  localBtn.addEventListener('click', function () { playOnline('local'); });
  cancelBtn.addEventListener('click', function () { cancelMatchmaking(); });
  // Close the socket when the tab goes away, so an empty server stops itself quickly.
  addEventListener('pagehide', function () { if (net) net.close(); });

  requestAnimationFrame(loop);
  // ?server=wss://<fqdn>:<port> joins one deployment directly; ?autoplay=1 clicks Find match.
  if (directServer) playOnline('direct'); else if (autoplay === '1') playOnline('find'); else if (autoplay === 'local') playOnline('local');
