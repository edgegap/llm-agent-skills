// The online block for a 3D page OpenAI Astra wrote (Three.js through an import map, one
// <script type="module">). From netcode-sample-astra-lantern-drift (Lantern Drift), verified on Edgegap.
// Paste it at the end of Astra's module script, after its render loop. It reuses Astra's names:
// $ (querySelector), btn (Start race), panel (<main>), world, running, keys, yaw, notice, hud(),
// reset(), player() from the rules. Rename to match your page.
//
// Edits to Astra's code that go with it (Lantern Drift; about ten lines):
//  1. Import map: add "@edgegap/sdk" with its integrity hash next to "three" (one map per page).
//  2. After the rules import: import { LOCAL_PORT, autoplay, cancelMatchmaking, directServer,
//     findMatch, joinServer, loadConfig } from "./online.js";
//  3. Next to Astra's state:  let online=false,net=null,me=0
//     const mine=()=>player(world,me)||world.players[0]||{x:0,z:0,angle:0}
//     (solo keeps Astra's human id 0; between online races the world can have no boats yet)
//  4. Everything that followed world.players[0] (chase camera, camera yaw) uses mine() instead.
//  5. Render loop: if(online)onlineFrame(dt) else if(running){...Astra's fixed-step tick...}
//  6. The Enter key starts a solo race only when !online; the score board adds " (you)" to p.id===me.
//  7. Astra's score board builds its rows with innerHTML: online the names come from other players,
//     so wrap them: esc(p.name), with const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
//  8. Markup in the start panel: <nav id="online"> with Find match / Local server / Cancel buttons and
//     <span id="status">; style #online as flex and hide it with style.display (not [hidden]).

// ---- Online (added for Edgegap) ----
// The server runs the same rules (./rules.js) and sends its world 20 times a second. This page sends
// the four buttons, draws the server's world with Astra's scene above, and eases boats toward the
// server's positions so 20 updates a second still look smooth.
const status=s=>$('#status').textContent=s
const findBtn=$('#find-btn'),localBtn=$('#local-btn'),cancelBtn=$('#cancel-btn')
if(['localhost','127.0.0.1'].includes(location.hostname))localBtn.hidden=false
const myName='Boat'+Math.floor(Math.random()*900+100)
function busy(b){findBtn.disabled=localBtn.disabled=btn.disabled=b}
async function playOnline(how){
 if(net)return
 busy(true)
 try{
  let url=how==='direct'?directServer:how==='local'?'ws://'+location.hostname+':'+LOCAL_PORT:null,ticket
  if(how==='find'){
   const cfg=await loadConfig()
   if(!cfg.matchmakerUrl||!cfg.matchmakerToken)throw new Error('No matchmaker set: fill in client/config.js, or add ?mm=<url>&token=<token> to the page URL')
   cancelBtn.hidden=false
   const found=await findMatch(cfg,status)
   url=found.url;ticket=found.ticketId
  }
  cancelBtn.hidden=true;status('Connecting...')
  net=await joinServer(url,myName,ticket,{onState,onClose,onStatus:status})
  online=true;me=net.myId;running=false
  btn.hidden=true;$('#online').style.display='none' // the server runs the race: no solo/menu buttons
  $('#label').textContent='ONLINE RACE';$('h1').textContent='Waiting for players';$('p').textContent='Bots fill the empty seats.';status('')
 }catch(err){net=null;cancelBtn.hidden=true;busy(false);status(err?.message||'Could not find a match')}
}
function onState(msg){
 const s=msg.s,prev={}
 if(online)for(const p of world.players)prev[p.id]=p
 for(const p of s.players){p.tx=p.x;p.tz=p.z;const o=prev[p.id];if(o){p.x=o.x;p.z=o.z}}
 for(const e of s.ev||[])if(e.id===me||e.by===me||e.target===me){
  $('#toast').textContent=e.type==='collect'?'+1 lantern':e.type==='ram'?(e.by===me?'Ram!  '+e.dropped+' dropped':'Hit!  −'+e.dropped):'';notice=1
 }
 world=s;hud()
 if(msg.phase==='waiting'){panel.hidden=false;$('h1').textContent='Waiting for players';$('p').textContent=msg.waitingFor?msg.waitingFor+' more on the way.':'Bots fill the empty seats.'}
 else if(msg.phase==='countdown'){panel.hidden=false;$('h1').textContent=String(msg.timer||'Go');$('p').textContent='Your boat has (you) on the board.'}
 else if(msg.phase==='playing')panel.hidden=true
 else if(msg.phase==='over'&&msg.result){
  panel.hidden=false;$('#label').textContent='FINAL STANDINGS';$('h1').textContent=msg.result.winner
  $('p').textContent=msg.result.ranking.map(p=>p.name+' '+p.score).join('  ·  ')
 }
}
function onlineFrame(dt){
 net.sendInput({up:!!(keys.KeyW||keys.ArrowUp),down:!!(keys.KeyS||keys.ArrowDown),left:!!(keys.KeyA||keys.ArrowLeft),right:!!(keys.KeyD||keys.ArrowRight)}) // throttled in online.js
 const k=Math.min(1,dt*12)
 for(const p of world.players)if(p.tx!==undefined){p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k}
 yaw+=(mine().angle-yaw)*.19
 if((notice-=dt)<=0)$('#toast').textContent=''
}
function onClose(){
 net=null;online=false;me=0;busy(false);reset()
 btn.hidden=false;$('#online').style.display=''
 $('#label').textContent='MOONLIGHT REGATTA';$('h1').textContent='Lantern Drift';btn.textContent='Start race'
 panel.hidden=false;status('Race over. Thanks for playing!')
}
findBtn.onclick=()=>playOnline('find')
localBtn.onclick=()=>playOnline('local')
cancelBtn.onclick=()=>cancelMatchmaking()
// Close the socket when the tab goes away, so an empty server stops itself quickly.
addEventListener('pagehide',()=>net?.close())
// ?server=wss://<fqdn>:<port> joins one deployment directly; ?autoplay=1 clicks Find match.
if(directServer)playOnline('direct');else if(autoplay==='1')playOnline('find');else if(autoplay==='local')playOnline('local')
