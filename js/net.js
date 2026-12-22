// Mehrspieler (Plan: werkzeug/mehrspieler.md). Der Gastgeber rechnet die Welt, der Gast schickt nur Befehle (cmd in befehle.js)
// und bekommt den Stand viermal pro Sekunde als Änderung zurück. Vermittler: vermittler.js (npm start) oder werkzeug/cloudflare-worker.js.
// Nachrichten zwischen den Spielern:
//  Gast → Gastgeber: cmd {n,a,k}, tempo {v}, aktiv, kampf {sid,on}, voll, komme {name,home}
//  Gastgeber → Gast: willkommen {pl,s}, stand {d,full}, antw {k,r}, takt {eff,w,pause}, enc {list}, ankunft {sid}, meld {text}
const MP={on:false,host:false,ws:null,id:0,room:"",name:"",pl:0,peers:new Map(),wish:new Map(),wait:new Map(),k:0,snap:{},hold:false,full:0,tick:0,eff:.1,act:0,pause:null,note:"",mode:"koop"};
// Fester Vermittler auf Cloudflare (werkzeug/cloudflare-worker.js)
const MPRELAY="wss://kenilzia-mp.kevin-friebel.workers.dev/mp";
const mpUrl=()=>{try{const u=localStorage.getItem("kz-mp-url");if(u)return u}catch{}return location.protocol==="http:"?"ws://"+location.host+"/mp":MPRELAY};
const mpCode=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
const mpSend=o=>{if(MP.ws?.readyState===1)MP.ws.send(JSON.stringify(o))};
const mpName=pl=>pl===MP.pl?"Du":S.players?.[pl]?.name||"Mitspieler";
const mpOwner=s=>s?.pl??0;
const mpGuest=()=>MP.on&&!MP.host;
// Zwei Familien: beim Gastgeber kurz die Familie eines Mitspielers einsetzen (famUse in logic.js), danach zurück
function mpRun(pl,fn){if(!S.fams||pl==null)return fn();const me=S.fi;famUse(pl);try{return fn()}finally{famUse(me)}}
// Sicht eines Mitspielers: seine Familie aktiv, von den anderen nur Name, Heimat, Schiffe, Bauplätze und Ämter (keine Kasse)
function mpAs(pl,fn){return mpRun(pl,()=>{if(!S.fams)return fn();const real=S.fams;S.fams=real.map(f=>f&&{lite:1,famName:f.famName,home:f.home,ships:f.ships,lots:f.lots,mayor:f.mayor});try{return fn()}finally{S.fams=real}})}
function mpTo(id,p,full){mpAs(p.pl,()=>{const d=mpDiff(full,p.snap);if(Object.keys(d).length)mpSend({an:id,typ:"stand",d,full:full?1:0})})}

// Stand als Änderung: je oberstem Feld nur geänderte Einträge (zwei Ebenen tief)
function mpDiff(full,snap=MP.snap){const d={};
 for(const k in S){const v=S[k];
  if(v&&typeof v==="object"){const cur={},ch={};let n=0,cnt=0;for(const i in v){const j=JSON.stringify(v[i]);cur[i]=j;cnt++;if(full||!snap[k]||typeof snap[k]!=="object"||snap[k][i]!==j){ch[i]=v[i];n++}}
   const prev=snap[k],rm=prev&&typeof prev==="object"?Object.keys(prev).filter(i=>!(i in cur)):[];snap[k]=cur;
   if(full||!prev||typeof prev!=="object"||Array.isArray(v)&&(rm.length||n>cnt/2))d[k]=v;else if(n||rm.length)d[k]={"~":1,ch,rm,len:Array.isArray(v)?v.length:undefined}}
  else{const j=JSON.stringify(v);if(full||snap[k]!==j){d[k]=v;snap[k]=j}}}
 for(const k in snap)if(!(k in S)){d[k]={"~del":1};delete snap[k]}
 return d}
function mpApply(d){for(const k in d){const v=d[k];
  if(v&&v["~del"]){delete S[k];continue}
  if(v&&v["~"]&&S[k]&&typeof S[k]==="object"){const o=S[k];for(const i in v.ch)o[i]=v.ch[i];for(const i of v.rm)delete o[i];if(Array.isArray(o)&&v.len!=null)o.length=v.len}
  else S[k]=v}
 ownSync();
 // Alte Verweise der Oberfläche auf neue Gegenstände umbiegen
 const fix=e=>e&&{...e,s:byId(e.s?.id)||e.s,p:e.p&&(S.pir.find(x=>x.id===e.p.id)||e.p),n:e.n&&(S.nests.find(x=>x.id===e.n.id)||e.n),r:e.r&&(S.riv.find(x=>x.id===e.r.id)||e.r)};
 const was=encNow&&enc[0]===encNow;for(let i=0;i<enc.length;i++)enc[i]=fix(enc[i]);if(was)encNow=enc[0];
 if(cur>=S.ships.length)cur=0;dirty=true}

// Tempo: jeder wünscht, es gilt das kleinste. Wer 15 Sekunden nichts tut oder „mitgehen“ eingestellt hat, folgt.
// Wer mit Schnellreise angekommen ist, wartet (folgt), bis alle angekommen sind. Gefecht oder Begegnung: höchstens 1×.
const mpFollow=()=>{try{return localStorage.getItem("kz-mitgehen")==="1"}catch{return false}};
function mpEff(){const now=Date.now(),list=[...MP.wish.entries()];
 const pz=list.find(([,w])=>w.v===0);MP.pause=pz?{pl:pz[0],since:pz[1].since||now}:null;if(MP.pause)return 0;
 // Wartende zählen nicht. Wer folgt (Schalter oder 15 Sekunden still), bremst nicht, solange jemand anderes aktiv wünscht.
 const open=list.filter(([pl])=>!MP.wait.get(pl));let eff=.1;
 if(!open.length)MP.wait.clear();
 else{const lead=open.filter(([,w])=>!w.follow&&now-(w.t||0)<15000);eff=Math.min(...(lead.length?lead:open).map(([,w])=>w.v))}
 if(S.ships.some(s=>s.fight)||famShips().some(s=>s.fight)||enc.length||war)eff=Math.min(eff,.1);
 return eff}
function mpTakt(){if(!MP.host)return;const e=mpEff();if(e!==speed||e!==MP.eff){speed=e;MP.eff=e;draw()}
 const w=[...MP.wish.entries()].map(([pl,x])=>({pl,v:x.v,follow:!!x.follow||Date.now()-(x.t||0)>=15000,wait:!!MP.wait.get(pl)}));
 mpSend({typ:"takt",eff:e,w,pause:MP.pause,note:MP.note});mpBar()}
// Eigener Tempowunsch (aus setSpeed in main.js). true heißt: erledigt, setSpeed macht nichts weiter
function mpTempo(v){if(!MP.on)return false;MP.act=Date.now();if(v)last=v;
 if(MP.host){const w=MP.wish.get(0)||{};MP.wish.set(0,{...w,v,t:Date.now(),since:v===0?Date.now():0,follow:false});MP.wait.delete(0);mpTakt()}
 else{mpSend({typ:"tempo",v});MP.wish.set(MP.pl,{v,t:Date.now()})}
 mpBar();return true}
// Alle auf 1× (Begegnung), mit Hinweis wer sie ausgelöst hat
function mpSlow(text){for(const[pl,w]of MP.wish)MP.wish.set(pl,{...w,v:w.v===0?0:.1});MP.wait.clear();MP.note=text;mpSend({typ:"meld",text});toast(text);mpTakt()}

// Gastgeber: Ereignisse aus advance() verteilen (statt sie selbst zu zeigen)
// Änderungen sofort schicken (vor Antworten und Begegnungen, damit der Gast alles schon kennt)
function mpPush(){for(const[id,p]of MP.peers)mpTo(id,p,false)}
function mpEvents(w){mpPush();
 for(const e of w){const s=e.s,pl=S.fams&&e.f!=null?e.f:mpOwner(s);
  if(e.p||e.n||e.r){mpRun(pl,()=>{for(const m of members(s))m.fight=true});const x=e.p||e.n||e.r;x.fight=true;
   const who=pl===0?(S.players?.[0]?.name||"Gastgeber"):S.players?.[pl]?.name||"Mitspieler";mpSlow(S.fams?`${who} hat eine Begegnung auf See. Alle segeln mit 1×.`:`${e.p?"Piraten":e.n?"Ein Versteck":"Eine Prise"} bei der ${s.name} (${who}). Alle segeln mit 1×.`);
   if(pl===0){enc.push(e);showEnc()}else mpSend({an:mpPeer(pl),typ:"enc",list:[{sid:s.id,typ:e.p?"p":e.n?"n":"r",fid:x.id,mine:!!e.mine}]})}
  else{if((MP.wish.get(pl)?.v||0)>.1)MP.wait.set(pl,true);
   if(pl===0){cur=Math.max(0,S.ships.indexOf(s));arrived(s)}else mpSend({an:mpPeer(pl),typ:"ankunft",sid:s.id})}}
 mpTakt()}
const mpPeer=pl=>[...MP.peers.entries()].find(([,p])=>p.pl===pl)?.[0];

// Gastgeber: jede Viertelsekunde Änderungen schicken, alle 5 Sekunden alles
function mpPump(){if(!MP.on||!MP.host||MP.ws?.readyState!==1)return;const now=Date.now();
 if(S.fnote?.length){for(const n of S.fnote){if(n.f===MP.pl)toast(n.text);else{const id=mpPeer(n.f);if(id)mpSend({an:id,typ:"meld",text:n.text})}}S.fnote=[]}
 if(MP.peers.size){const full=now-MP.full>5000;if(full)MP.full=now;for(const[id,p]of MP.peers)mpTo(id,p,full)}
 if(now-MP.tick>1000){MP.tick=now;mpTakt()}}
setInterval(mpPump,250);

function mpMsg(o){
 if(o.typ==="hallo"){MP.id=o.id;if(MP.host){mpStatus("Raum offen. Warte auf Mitspieler …")}else{if(!o.leute.length){mpStatus("Kein Gastgeber in diesem Raum. Code prüfen.");return mpClose(true)}mpSend({typ:"komme",name:MP.name,home:MP.home,col:MP.col});mpStatus("Verbunden. Warte auf den Spielstand …")}return}
 if(o.typ==="da"){if(MP.host)mpStatus(`${o.name} ist da.`);return}
 if(o.typ==="weg"){const p=MP.peers.get(o.id);
  if(MP.host&&p){MP.peers.delete(o.id);MP.wish.delete(p.pl);MP.wait.delete(p.pl);mpRun(p.pl,()=>{for(const s of S.ships)if(mpOwner(s)===p.pl)delete s.fight});toast(`${p.name} hat das Spiel verlassen. Du spielst allein weiter, ${p.name} kann mit demselben Code zurückkommen.`);setSpeed(0);mpBar()}
  else if(!MP.host&&o.id===MP.hostId){toast("Der Gastgeber hat das Spiel verlassen.");mpClose(true)}return}
 if(MP.host)return mpHostMsg(o);mpGuestMsg(o)}

// Jede Segelfarbe gibt es nur einmal. Wer eine vergebene wählt, bekommt die nächste freie; wer zurückkommt, behält seine.
function mpColor(pl,want){const me=S.players?.[pl];if(!me||me.col!=null)return;const used=new Set(Object.entries(S.players).filter(([k])=>+k!==pl).map(([,x])=>x.col).filter(x=>x!=null));
 let c=SEGEL[want]&&!used.has(+want)?+want:0;while(used.has(c)&&c<SEGEL.length)c++;me.col=c%SEGEL.length}
function mpHostMsg(o){const p=MP.peers.get(o.von);
 if(o.typ==="komme"){let pl;
  if(S.fams){pl=S.fams.findIndex((f,i)=>i&&f?.famName===o.name);if(pl<0){pl=famAdd(o.name,o.home??HOME);mpRun(pl,()=>{carJoin();carSkip()})}S.players??={};S.players[pl]={name:o.name,home:S.fams[pl].home,col:S.players[pl]?.col}}
  else{pl=Object.entries(S.players||{}).find(([,x])=>x.name===o.name)?.[0];pl=pl!=null?+pl:Math.max(0,...Object.keys(S.players||{}).map(Number),...[...MP.peers.values()].map(x=>x.pl))+1;if(!S.players?.[pl])runCmd("mitspieler",[pl,o.name,o.home??HOME],0)}
  mpColor(pl,o.col);const p={name:o.name,pl,snap:{}};MP.peers.set(o.von,p);const gm=games().find(x=>x.key===MP.key);if(gm){const m=new Set((gm.mit||"").split(", ").filter(Boolean));m.add(o.name);gm.mit=[...m].join(", ");gamesSet()}
  MP.wish.set(pl,{v:.1,t:Date.now()});mpAs(pl,()=>{mpDiff(true,p.snap);mpSend({an:o.von,typ:"willkommen",pl,mode:MP.mode,s:S})});save();draw(true);
  toast(`${o.name} spielt mit.`);sfx("bell",.5);mpTakt();return}
 if(!p)return;
 if(o.typ==="cmd"){const r=mpRun(p.pl,()=>runCmd(o.n,o.a||[],p.pl));mpPush();mpSend({an:o.von,typ:"antw",k:o.k,r:r??null});save();draw();return}
 if(o.typ==="tempo"){const w=MP.wish.get(p.pl)||{};MP.wish.set(p.pl,{...w,v:o.v,t:Date.now(),since:o.v===0?Date.now():0,follow:false});MP.wait.delete(p.pl);if(o.lift&&MP.pause)MP.wish.set(MP.pause.pl,{...MP.wish.get(MP.pause.pl),v:.1,follow:true});mpTakt();return}
 if(o.typ==="aktiv"){const w=MP.wish.get(p.pl);if(w)w.t=Date.now();w&&(w.follow=!!o.follow);return}
 if(o.typ==="kampf"){mpRun(p.pl,()=>{const s=byId(o.sid);if(s)for(const m of members(s))m.fight=!!o.on});mpTakt();return}
 if(o.typ==="voll"){mpAs(p.pl,()=>{p.snap={};mpDiff(true,p.snap);mpSend({an:o.von,typ:"stand",d:S,full:1})});return}}

function mpGuestMsg(o){
 if(o.typ==="willkommen"){MP.pl=o.pl;MP.mode=o.mode||"koop";MP.hostId=o.von;S=o.s;ownSync();resetDesk();enc=[];draft={};part="";const mine=S.ships.findIndex(s=>mpOwner(s)===MP.pl);cur=Math.max(0,mine);
  if(cityOn>=0)leaveTown();shut();centre(pos(ship()));mpStatus("");$("mpd")?.open&&$("mpd").close();{const gc=S.players?.[MP.pl]?.col;toast(`Du spielst mit ${S.players?.[0]?.name||"dem Gastgeber"}.${gc!=null&&gc!==MP.col?` ${SEGEL[MP.col]?.[0]||"Deine Farbe"} war schon vergeben, deine Segel sind ${SEGEL[gc][0]}.`:""}`)}sfx("bell",.5);draw(true);mpBar();return}
 if(o.typ==="stand"){if(MP.hold)return;if(o.full)S=o.d;else mpApply(o.d);if(o.full)mpApply({});draw();return}
 if(o.typ==="antw"){const f=MP.wait.get("k"+o.k);MP.wait.delete("k"+o.k);f?.(o.r??undefined);return}
 if(o.typ==="takt"){MP.eff=o.eff;speed=o.eff;MP.pause=o.pause;MP.note=o.note||"";MP.others=o.w;draw();mpBar();return}
 if(o.typ==="meld"){toast(o.text);return}
 if(o.typ==="enc"){for(const x of o.list){const s=byId(x.sid),f=x.typ==="p"?S.pir.find(p=>p.id===x.fid):x.typ==="n"?S.nests.find(n=>n.id===x.fid):S.riv.find(r=>r.id===x.fid);
   if(s&&f)enc.push({s,[x.typ]:f,mine:x.mine})}showEnc();return}
 if(o.typ==="ankunft"){const s=byId(o.sid);if(s){cur=Math.max(0,S.ships.indexOf(s));arrived(s)}}}

// Gast: Befehl an den Gastgeber, Antwort kommt mit fertig(ergebnis)
function mpCmd(n,a,done){const k=++MP.k;if(done)MP.wait.set("k"+k,done);mpSend({typ:"cmd",n,a,k})}
// Gast im Gefecht: Stand anhalten, damit die Schiffe im Gefecht dieselben bleiben; danach alles neu holen
function mpWar(on,s){if(!mpGuest()){if(MP.on&&s)for(const m of members(s))m.fight=on;return}MP.hold=on;mpSend({typ:"kampf",sid:s?.id,on});if(!on)mpSend({typ:"voll"})}

function mpOpen(host,url,room,name,home,col=0){
 if(!url)return mpStatus("Keine Vermittler-Adresse. Spiel über „npm start“ öffnen oder die Cloudflare-Adresse eintragen.");
 try{localStorage.setItem("kz-mp-name",name);if(!/^wss?:\/\/(localhost|127\.|\d+\.\d+\.\d+\.\d+)/.test(url)||location.protocol!=="http:")localStorage.setItem("kz-mp-url",url)}catch{}
 let ws;try{ws=new WebSocket(url+(url.includes("?")?"&":"?")+"raum="+encodeURIComponent(room)+"&name="+encodeURIComponent(name))}catch{return mpStatus("Diese Adresse geht nicht.")}
 Object.assign(MP,{ws,host,room,name,home,col,on:true,pl:0,peers:new Map(),wish:new Map(),wait:new Map(),snap:{},full:0,hold:false,pause:null,note:""});
 if(host){S.players??={};S.players[0]={name,home:S.players[0]?.home??HOME,col:S.players[0]?.col??col};if(S.fams)S.famName=name;for(const s of S.ships){delete s.fight;s.pl??=0}MP.wish.set(0,{v:speed||.1,t:Date.now()});
  NET={host:true,did:()=>{}}}
 else NET={host:false,send:mpCmd};
 ws.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}mpMsg(o)};
 ws.onclose=()=>{if(MP.ws!==ws)return;toast("Die Verbindung ist weg.");mpClose(!MP.host)};
 ws.onerror=()=>mpStatus("Keine Verbindung zum Vermittler.");
 mpStatus("Verbinde …");mpBar()}
// Ende: der Gastgeber sichert sein Mehrspieler-Spiel (MP.key, Liste in state.js), dann laden beide ihr Einzelspiel neu
function mpClose(){if(!MP.on)return;const ws=MP.ws;MP.ws=null;if(MP.host){for(const s of [...S.ships,...famShips()])delete s.fight;save()}MP.on=false;NET=null;try{ws?.close()}catch{}mpBar();setTimeout(()=>location.reload(),2500)}

// Leiste unter dem Tempo: was der andere möchte, Pause, Mitgehen
function mpBar(){let b=$("mpbar");if(!MP.on){if(b)b.hidden=true;return}
 if(!b){b=document.createElement("div");b.id="mpbar";$("rcol").after(b);b.onclick=e=>{const x=e.target.closest("[data-mpv]");if(x){const v=+x.dataset.mpv;if(x.dataset.lift){mpSend({typ:"tempo",v:last||.1,lift:1});if(MP.host){MP.wish.set(MP.pause.pl,{...MP.wish.get(MP.pause.pl),v:.1,follow:true});mpTakt()}}else setSpeed(v)}if(e.target.closest("[data-mpx]"))mpBox()}}
 b.hidden=false;const nm=v=>v===0?"Pause":v===.1?"1×":v===.5?"5×":v===2?"20×":v===5?"50×":v+"×";
 const others=MP.host?[...MP.wish.entries()].filter(([pl])=>pl!==0).map(([pl,w])=>({pl,v:w.v,wait:MP.wait.get(pl),follow:w.follow||Date.now()-(w.t||0)>=15000})):(MP.others||[]).filter(w=>w.pl!==MP.pl);
 const mine=MP.wish.get(MP.pl)?.v??speed;
 const ask=others.filter(w=>w.v>mine&&!w.follow&&!w.wait);
 const pz=MP.pause,pzOther=pz&&pz.pl!==MP.pl,long=pz&&Date.now()-pz.since>60000;
 b.innerHTML=`<span class="mpdot" style="background:${plCol(MP.pl)}"></span><b>${MP.host?"Gastgeber":"Gast"}</b> · ${others.length?others.map(w=>`${mpName(w.pl)}: ${w.wait?"wartet":w.follow?"folgt":nm(w.v)}`).join(", "):"allein"}
 ${pzOther?` · <b>Pause von ${mpName(pz.pl)}</b>${long?` <button data-mpv="0" data-lift="1">Weiter</button>`:""}`:""}
 ${ask.map(w=>` · ${mpName(w.pl)} möchte ${nm(w.v)} <button data-mpv="${w.v}">Mitgehen</button>`).join("")}
 <button data-mpv="5" title="Schnell, bis irgendwo etwas passiert">Bis zum Ereignis</button><button data-mpx aria-label="Mehrspieler">☰</button>`}

// Spielerzeichen auf der Karte (mapview.js ruft das für eigene Schiffe auf)
function mpMark(cx,v,p){if(!MP.on||v.pl==null||!S.players)return;const c=plCol(v.pl);cx.save();cx.fillStyle=c;cx.strokeStyle="#0008";cx.lineWidth=3;cx.font="bold 13px sans-serif";cx.textAlign="center";
 const t=v.pl===MP.pl?"":S.players[v.pl]?.name||"";cx.beginPath();cx.arc(p.x,p.y-30,4,0,7);cx.fill();if(t){cx.strokeText(t,p.x,p.y-38);cx.fillText(t,p.x,p.y-38)}cx.restore()}

// Schiffe anderer Familien: kleiner, halb durchsichtiger Punkt in ihrer Farbe; bei Partnern dazu klein der Name
function famMark(cx,v,p){const c=plCol(v.pl);cx.save();cx.globalAlpha=.8;cx.fillStyle=c;cx.strokeStyle="#0009";cx.lineWidth=1.5;cx.beginPath();cx.arc(p.x,p.y-28,3.5,0,7);cx.fill();cx.stroke();
 if(pactOf(v.pl).st==="partner"){const t=S.fams?.[v.pl]?.famName||"";cx.font="600 11px sans-serif";cx.textAlign="center";cx.lineWidth=3;cx.strokeStyle="#0008";cx.strokeText(t,p.x,p.y-35);cx.fillStyle="#fff";cx.fillText(t,p.x,p.y-35)}cx.restore()}
function mpStatus(t){const e=$("mpst");if(e)e.textContent=t;else if(t)toast(t)}
// Fenster: eröffnen oder beitreten
// Beziehung zu den anderen Familien: Partnerschaft (sieht Namen und Heimat), Krieg (Überfall unter Piratenflagge), Frieden
function famPactHtml(){if(!S.fams)return"";const me=S.fi||0;return S.fams.map((f,i)=>{if(!f||i===me)return"";const p=pactOf(i),ask=p.ask&&p.ask.from!==me?p.ask.k:null,mine=p.ask&&p.ask.from===me,b=(act,t,cls="")=>`<button class="${cls}" data-pakt="${i}:${act}">${t}</button>`;
 const st=p.st==="partner"?`Partner · Heimat ${T[f.home]?.[0]||"?"}`:p.st==="krieg"?"Krieg":"Neutral";
 const btn=p.st==="neutral"?(ask==="partner"?b("partner","Partnerschaft annehmen","go"):mine?"<small>Angebot gemacht</small>":b("partner","Partnerschaft anbieten"))+b("krieg","Krieg erklären","danger")
  :p.st==="partner"?b("loesen","Partnerschaft lösen"):ask==="frieden"?b("frieden","Frieden annehmen","go"):mine?"<small>Frieden angeboten</small>":b("frieden","Frieden anbieten");
 return`<h3>${f.famName||"Andere Familie"}</h3><p>${st}</p><div class="row">${btn}</div>`}).join("")}
function mpBox(){let d=$("mpd");if(!d){d=document.createElement("dialog");d.id="mpd";document.body.append(d)}
 let nm="",mcol=0;try{nm=localStorage.getItem("kz-mp-name")||"";mcol=+(localStorage.getItem("kz-mp-col")||0)}catch{}
 const homes=T.map(([n],i)=>[n,i]).sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([n,i])=>`<option value="${i}" ${i===HOME?"selected":""}>${n}</option>`).join("");
 const mpGames=games().filter(g=>g.art!=="allein");
 d.innerHTML=MP.on?`<h2>Mehrspieler</h2><p>Raum <b class="mpcode">${MP.room}</b> · ${MP.host?"Du bist Gastgeber.":"Du bist Gast."}</p><p>${[...(MP.host?MP.peers.values():[])].map(p=>p.name).join(", ")||""}</p>
${famPactHtml()}
  <label class="ph" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" id="mpfollow" ${mpFollow()?"checked":""}> Mitspieler darf mich beschleunigen</label>
  <p id="mpst"></p><div class="row"><button class="danger" id="mpend">Mehrspieler beenden</button><button id="mpok">Schließen</button></div>`
 :`<h2>Mehrspieler</h2><p>Zu zweit in derselben Welt. Einer ist Gastgeber und rechnet die Welt, der andere tritt mit dem Raum-Code bei.</p>
  <label class="ph">Dein Name <input id="mpname" maxlength="24" value="${nm}" style="width:100%"></label>
  <p class="ph">Deine Segelfarbe <small>(jede Farbe gibt es nur einmal im Spiel)</small></p><div class="colpick">${SEGEL.map(([n,c],i)=>`<label title="${n}"><input type="radio" name="mpcol" value="${i}" ${i===mcol?"checked":""}><span style="background:${c}"></span><small>${n}</small></label>`).join("")}</div>
  <details><summary>Technik</summary><label class="ph">Vermittler <input id="mpurl" value="${mpUrl()}" placeholder="wss://…/mp" style="width:100%"></label></details>
  <h3>Eröffnen</h3><label class="ph">Spielart <select id="mpmode"><option value="zwei">Zwei Familien: jeder mit eigener Kasse</option><option value="koop">Koop: eine Familie, eine Kasse</option></select></label>
  <p><small>Dein Mitspieler bekommt eine eigene Heimat mit Kontor und Schiff. Bei zwei Familien hat er dazu eigene 10.000 Taler, eigene Aufgaben und eigenen Ruf. Lernaufgaben gibt es im Mehrspieler nicht.</small></p>
  <label class="homepick">Deine Heimat (neues Spiel) <select id="mphhome">${homes}</select></label>
  <label class="ph">Name des Spiels <input id="mpgname" maxlength="30" placeholder="z. B. Mit Tom" style="width:100%"></label>
  <div class="row"><button class="go" id="mphnew">Neues Spiel</button><button id="mphcur">Mit meinem Spielstand</button></div>
  ${mpGames.length?`<h3>Fortsetzen</h3>${mpGames.map(g=>`<div class="biz"><div><b>${esc(g.name)}</b><small>${g.art==="zwei"?"Zwei Familien":"Koop"}${g.mit?" mit "+esc(g.mit):""}${g.info?" · "+g.info:""}</small></div><button class="go" data-mpg="${g.id}">Fortsetzen</button></div>`).join("")}`:""}
  <h3>Beitreten</h3><label class="ph">Raum-Code <input id="mproom" maxlength="12" style="width:100%;text-transform:uppercase"></label>
  <label class="homepick">Deine Heimat <select id="mphome">${homes}</select></label><div class="row"><button class="go" id="mpjoin">Beitreten</button><button id="mpok">Abbrechen</button></div><p id="mpst"></p>`;
 if(!d.open)d.showModal();
 $("mpok").onclick=()=>d.close();
 if(MP.on){d.querySelectorAll("[data-pakt]").forEach(x=>x.onclick=()=>{const[f,act]=x.dataset.pakt.split(":");const go=()=>cmd("pakt",[+f,act],r=>{toast(r);save();draw(true);mpBox()});act==="krieg"?askBox("Wirklich Krieg erklären? Dann dürft ihr euch unter Piratenflagge überfallen.",go):go()});$("mpfollow").onchange=e=>{try{localStorage.setItem("kz-mitgehen",e.target.checked?"1":"0")}catch{}mpSend({typ:"aktiv",follow:e.target.checked})};$("mpend").onclick=()=>{d.close();if(MP.host)toast("Mehrspieler beendet. Das Spiel liegt unter „Letztes fortsetzen“.");mpClose()};return}
 const who=()=>($("mpname").value.trim()||"Spieler").slice(0,24),url=()=>$("mpurl").value.trim(),col=()=>{const v=+(d.querySelector("[name=mpcol]:checked")?.value||0);try{localStorage.setItem("kz-mp-col",v)}catch{}return v};
 const host=(prep,mode,g)=>{const code=mpCode();MP.on=true;MP.host=true;MP.key=g.key;prep();MP.mode=mode??S.fmode??"koop";if(MP.mode==="zwei")famInit();mpOpen(true,url(),code,who(),undefined,col());save();draw(true);
  d.innerHTML=`<h2>Raum-Code</h2><p class="mpcode">${code}</p><div class="row"><button id="mpcopy">Code kopieren</button></div><p>Sag deinem Mitspieler diesen Code. Er öffnet Kenilzia, wählt Mehrspieler → Beitreten und gibt ihn ein.</p><p id="mpst">Verbinde …</p><div class="row"><button id="mpok">Schließen</button></div>`;$("mpok").onclick=()=>d.close();$("mpcopy").onclick=()=>navigator.clipboard?.writeText(code).then(()=>toast("Code kopiert."),()=>toast("Bitte den Code markieren und kopieren."))};
 const md=()=>$("mpmode").value,gname=m=>$("mpgname").value.trim()||`${m==="zwei"?"Zwei Familien":"Koop"} ${games().filter(g=>g.art!=="allein").length+1}`;
 $("mphnew").onclick=()=>host(()=>{const h=+($("mphhome").value||HOME);resetDesk();if(cityOn>=0)leaveTown();fresh(h);S.gold=10000;S.cash=[];carJoin();carSkip();cur=0;enc=[];draft={};part=""},md(),gameNew(md(),gname(md())));
 d.querySelectorAll("[data-mpg]").forEach(b=>b.onclick=()=>{const g=games().find(x=>x.id===+b.dataset.mpg);let o=null;try{o=JSON.parse(localStorage.getItem(g.key))}catch{}if(!o)return mpStatus("Dieses Spiel ist leer oder kaputt.");
  host(()=>{resetDesk();if(cityOn>=0)leaveTown();S=o;upgrade(o);cur=0;enc=[];draft={};part=""},o.fmode??g.art,g)});
 $("mphcur").onclick=()=>{const m=S.fams?"zwei":md();host(()=>{S=JSON.parse(JSON.stringify(S))},m,gameNew(m,gname(m)))};
 $("mpjoin").onclick=()=>{const r=$("mproom").value.trim().toUpperCase();if(!r)return mpStatus("Bitte den Raum-Code eingeben.");mpOpen(false,url(),r,who(),+$("mphome").value,col())}}

// Aktivität melden (wer 15 Sekunden nichts tut, folgt dem Tempo der anderen)
addEventListener("pointerdown",()=>{if(!MP.on)return;const now=Date.now();if(MP.host){const w=MP.wish.get(0);if(w)w.t=now}else if(now-MP.act>5000)mpSend({typ:"aktiv",follow:mpFollow()});MP.act=now},true);
addEventListener("keydown",()=>{if(MP.on&&MP.host){const w=MP.wish.get(0);if(w)w.t=Date.now()}},true);
