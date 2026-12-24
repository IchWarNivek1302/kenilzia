// Mehrspieler (Plan: werkzeug/mehrspieler.md). Der Gastgeber rechnet die Welt, der Gast schickt nur Befehle (cmd in befehle.js)
// und bekommt den Stand viermal pro Sekunde als Änderung zurück. Vermittler: vermittler.js (npm start) oder werkzeug/cloudflare-worker.js.
// Nachrichten zwischen den Spielern:
//  Gast → Gastgeber: cmd {n,a,k}, tempo {v}, aktiv {follow,wo}, kampf {sid,on}, voll, komme {name,home,tief}, hab {n}
//  Gastgeber → Gast: willkommen {pl,s}, stand {d,full,n}, antw {k,r}, takt {eff,w,pause,g}, enc {list}, ankunft {sid}, meld {text}, fertig {list}
//  Beide: ende (beendet das Spiel mit Absicht, sonst gilt eine fehlende Verbindung als Abriss und wird neu aufgebaut)
const MP={on:false,host:false,ws:null,id:0,room:"",name:"",pl:0,peers:new Map(),wish:new Map(),wait:new Map(),k:0,hold:false,nr:0,tick:0,eff:.1,act:0,actF:0,los:0,offen:0,wo:null,woT:0,sanft:0,pause:null,grund:null,mode:"koop",ab:0,dabei:false};
// Fester Vermittler auf Cloudflare (werkzeug/cloudflare-worker.js)
const MPRELAY="wss://kenilzia-mp.kevin-friebel.workers.dev/mp";
const mpUrl=()=>{try{const u=localStorage.getItem("kz-mp-url");if(u)return u}catch{}return location.protocol==="http:"?"ws://"+location.host+"/mp":MPRELAY};
const mpCode=()=>Array.from({length:5},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
// Kommazahlen gehen mit fünf Stellen raus, das reicht zum Anzeigen und spart fast die Hälfte
const mpSend=o=>{if(MP.ws?.readyState===1)MP.ws.send(o.typ==="stand"?JSON.stringify(o,(k,v)=>typeof v==="number"&&v%1?Math.round(v*1e5)/1e5:v):JSON.stringify(o))};
const mpName=pl=>pl===MP.pl?"Du":S.players?.[pl]?.name||"Mitspieler";
const mpOwner=s=>s?.pl??0;
const mpGuest=()=>MP.on&&!MP.host;
// Zwei Familien: beim Gastgeber kurz die Familie eines Mitspielers einsetzen (famUse in logic.js), danach zurück
function mpRun(pl,fn){if(!S.fams||pl==null)return fn();const me=S.fi;famUse(pl);try{return fn()}finally{famUse(me)}}
// Sicht eines Mitspielers: seine Familie aktiv, von den anderen nur Name, Heimat, Schiffe, Bauplätze und Ämter (keine Kasse)
function mpAs(pl,fn){return mpRun(pl,()=>{if(!S.fams)return fn();const real=S.fams;S.fams=real.map(f=>f&&{lite:1,famName:f.famName,home:f.home,ships:f.ships,lots:f.lots,mayor:f.mayor,found:f.found,fwork:f.fwork});try{return fn()}finally{S.fams=real}})}
// takt: Zähler von mpPump. Große Felder, die sich dauernd ein wenig ändern, gehen nur jedes achte Mal mit (alle zwei Sekunden), ohne takt (vor Antworten) sofort.
// Dazu reihum ein paar Felder ganz, auch wenn sich nichts geändert hat: So gleicht sich eine Abweichung beim Gast von allein aus
const MPRUHIG=new Set(["stock","known","phoch","hist","log","box","bit","cash","pop","kas","pb"]);
function mpTo(id,p,takt){mpAs(p.pl,()=>{if(takt){const K=Object.keys(S);delete p.snap[K[p.reihe=((p.reihe??-1)+1)%K.length]]}
 const d=mpDiff(p.snap,p.tief,takt%8);if(Object.keys(d).length)mpSend({an:id,typ:"stand",d,n:p.n=(p.n||0)+1})})}

// Stand als Änderung. p.snap ist die Kopie dessen, was der Gast schon weiß. mpDelta vergleicht a (Kopie) mit b (jetzt) in die Tiefe, zieht die Kopie nach
// und gibt nur zurück, was anders ist: {"~":1,ch:{Feld: neuer Wert oder wieder {"~":1,…}},rm:[weg],len}. undefined heißt gleich
const mpKopie=o=>JSON.parse(JSON.stringify(o));
function mpDelta(a,b,tief){const L=Array.isArray(b),ch={},rm=[];let n=0,z=0;
 for(const k in b){const v=b[k],w=a[k];if(v===w||v===undefined||v!==v&&w!==w)continue;
  if(v&&typeof v==="object"){if(tief>1&&w&&typeof w==="object"&&Array.isArray(v)===Array.isArray(w)){const d=mpDelta(w,v,tief-1);if(!d)continue;ch[k]=d}
   else{const j=JSON.stringify(v);if(w&&typeof w==="object"&&JSON.stringify(w)===j)continue;a[k]=JSON.parse(j);ch[k]=v}}
  else{a[k]=v;ch[k]=v;z++}n++}
 for(const k in a)if(b[k]===undefined){delete a[k];if(!L||+k<b.length)rm.push(k)}
 if(L&&a.length!==b.length){a.length=b.length;n++}
 if(!n&&!rm.length)return;
 return L&&z>b.length/2?b:{"~":1,ch,rm,len:L?b.length:undefined}}
// Was auf der Karte ein- und ausgeblendet ist (layers), stellt jeder für sich ein
function mpDiff(snap,tief=1,ruhig=0){const d={};
 for(const k in S){if(ruhig&&MPRUHIG.has(k)||k==="layers")continue;const a={x:snap[k]},q=mpDelta(a,{x:S[k]},tief+1);snap[k]=a.x;if(q&&"x"in q.ch)d[k]=q.ch.x}
 for(const k in snap)if(S[k]===undefined){d[k]={"~del":1};delete snap[k]}
 return d}
// Gast: Änderung einspielen. Passt sie nicht zum eigenen Stand (dürfte nie vorkommen), holt er sich alles neu
const mpPatch=(o,v)=>{for(const i in v.ch){const w=v.ch[i];if(!w||!w["~"])o[i]=w;else if(o[i]&&typeof o[i]==="object")mpPatch(o[i],w);else MP.krumm=true}for(const i of v.rm||[])delete o[i];if(Array.isArray(o)&&v.len!=null)o.length=v.len};
function mpApply(d){for(const k in d){const v=d[k];
  if(v&&v["~del"]){delete S[k];continue}
  if(!v||!v["~"])S[k]=v;else if(S[k]&&typeof S[k]==="object")mpPatch(S[k],v);else MP.krumm=true}
 if(MP.krumm&&Date.now()-(MP.vollT||0)>3000){MP.vollT=Date.now();MP.krumm=false;mpSend({typ:"voll"})}
 ownSync();
 // Alte Verweise der Oberfläche auf neue Gegenstände umbiegen
 const fix=e=>e&&{...e,s:byId(e.s?.id)||e.s,p:e.p&&(S.pir.find(x=>x.id===e.p.id)||e.p),n:e.n&&(S.nests.find(x=>x.id===e.n.id)||e.n),r:e.r&&(S.riv.find(x=>x.id===e.r.id)||e.r)};
 const was=encNow&&enc[0]===encNow;for(let i=0;i<enc.length;i++)enc[i]=fix(enc[i]);if(was)encNow=enc[0];
 if(cur>=S.ships.length)cur=0;dirty=true}

// Tempo: Die Regeln stehen in befehle.js (tempoGilt). Der Gastgeber rechnet einmal in der Sekunde und nach jeder Änderung, alle bekommen das Ergebnis mit dem Grund
const mpFollow=()=>{try{return localStorage.getItem("kz-mitgehen")==="1"}catch{return false}};
let ruheT=0;
function mpEff(){const now=Date.now(),ich=MP.wish.get(0);if(ich)ich.follow=mpFollow();const W=[...MP.wish.entries()],k=S.ships.find(s=>s.fight)||famShips().find(s=>s.fight);tempoRuhe(W,MP.grund,Math.min(2,(now-ruheT)/1000),now);ruheT=now;
 const r=tempoGilt(W,now,{kampf:enc.length||war?0:k?k.pl??0:null,sanft:now<MP.sanft});MP.pause=r.pause;MP.grund=r.grund;return r.eff}
function mpTakt(){if(!MP.host)return;const e=mpEff();if(e!==speed||e!==MP.eff){speed=e;MP.eff=e;draw()}
 const w=[...MP.wish.entries()].map(([pl,x])=>({pl,v:x.v,follow:!!x.follow}));
 mpSend({typ:"takt",eff:e,w,pause:MP.pause,g:MP.grund});mpBar()}
// Eigener Tempowunsch (aus setSpeed in main.js). true heißt: erledigt, setSpeed macht nichts weiter
function mpTempo(v){if(!MP.on)return false;const now=MP.act=Date.now();
 // Wer trotz Haken langsamer stellt, will wieder selbst bestimmen
 if(v&&v<speed&&mpFollow()&&MP.wish.get(MP.pl)?.v!==0){mpImmer(false);toast("Der Haken „Immer mitgehen“ ist raus, du bestimmst wieder mit.")}
 if(v)last=v;MP.los=now+50;mpTut(now+60);
 if(MP.host){MP.halt=false;const w=MP.wish.get(0)||{};MP.wish.set(0,{...w,v,t:now,vt:now,since:v===0?now:0});mpTakt()}
 else{mpSend({typ:"tempo",v,follow:mpFollow()});MP.wish.set(MP.pl,{...MP.wish.get(MP.pl),v,t:now})}
 mpBar();return true}
// Haken „Immer mitgehen“ in der Leiste und im Mehrspieler-Fenster
function mpImmer(an){try{localStorage.setItem("kz-mitgehen",an?"1":"0")}catch{}if(MP.host)mpTakt();else{mpSend({typ:"aktiv",follow:an});mpBar()}const c=$("mpfollow");if(c)c.checked=an}
const mpOthers=()=>MP.host?[...MP.wish.entries()].filter(([pl])=>pl!==0).map(([pl,w])=>({pl,v:w.v,follow:w.follow})):(MP.others||[]).filter(w=>w.pl!==MP.pl);
/* Der eine Tempo-Knopf (in #mpbar, Pause-Knopf in der Pause, Taste „tempo“, sonst B): Möchte ein Mitspieler schneller als ich, nimmt er den Wunsch an.
   Sonst Pause, und in der Pause zurück zum letzten Tempo. Eine fremde Pause löst er erst nach einer Minute */
function tempoAkt(){const g=MP.on?MP.grund:null,ich=MP.wish.get(MP.pl)?.v??speed,m=g?.art==="wunsch"&&g.pl===MP.pl?mpOthers().filter(w=>w.v>ich):[];
 if(m.length)return{art:"an",v:Math.max(...m.map(w=>w.v)),von:m.map(w=>w.pl)};return speed?{art:"halt",v:0}:{art:"weiter",v:last||.1}}
function tempoKnopf(){const a=tempoAkt(),z=MP.on&&a.art==="weiter"?MP.pause:null;if(!z||z.pl===MP.pl)return setSpeed(a.v);
 if(Date.now()-z.since<=6e4)return toast(`${mpName(z.pl)} macht Pause. Nach einer Minute kannst du von hier aus weiterspielen.`);
 mpSend({typ:"tempo",v:last||.1,lift:1,follow:mpFollow()});if(MP.host){MP.wish.set(z.pl,{...MP.wish.get(z.pl),v:.1});mpTakt()}}
// Losgeschickt: fertig in der Stadt, die Welt läuft gleich wieder schnell. Ein Tippen lässt den eigenen Wunsch, wie er ist, Zeitraffer (doppelt getippt) hebt ihn
function mpLos(v){MP.los=Date.now()+50;if(v>.1||MP.wish.get(MP.pl)?.v===0)mpTempo(v);else mpTut(Date.now()+60)}
// Was tue ich gerade? Ein Fenster oder eine Stadt ist offen und dort kam in den letzten 15 Sekunden eine Eingabe, nach dem Schließen noch vier Sekunden
const mpWo=()=>document.querySelector("dialog[open]")||war?"beim Lesen":sheet&&mode==="book"?"im Kontorbuch":cityOn>=0||sheet&&view>=0?"in "+T[cityOn>=0?cityOn:view][0]:sheet?"auf der "+ship().name:"noch dabei";
function mpTut(now){const auf=cityOn>=0||sheet||!!document.querySelector("dialog[open]");if(auf||war)MP.offen=now;const seit=now-MP.actF,an=MP.actF>MP.los&&(auf?seit<15e3:seit<4e3&&now-MP.offen<4e3),wo=an?mpWo():null;
 if(wo===MP.wo&&(wo==null||now-MP.woT<5e3))return;MP.wo=wo;MP.woT=now;if(!MP.host)return mpSend({typ:"aktiv",follow:mpFollow(),wo});const w=MP.wish.get(0);if(w){w.wo=wo;w.woT=now;mpTakt()}}
// Ein eigenes Schiff ist da. Hat man gerade nichts anderes zu tun, geht wie im Einzelspiel der Markt auf, sonst nur eine Karte am Rand (mpKarten), damit einem nichts unter dem Finger weggenommen wird
const mpDa=new Map();
function mpAnkunft(s){const now=Date.now(),frei=!war&&!enc.length&&!document.querySelector("dialog[open]")&&now-MP.actF>4e3&&(cityOn<0||cityOn===s.at);
 if(frei&&(convLead(ship())===convLead(s)||now-MP.act>4e3)){cur=Math.max(0,S.ships.indexOf(s));return arrived(s)}mpDa.set(s.id,{at:s.at,t:now});sfx("bell",.4)}
function mpKarten(){if(!MP.on)return"";const now=Date.now();for(const[id,x]of mpDa){const s=byId(id);if(!s||s.at!==x.at||now-x.t>2e4)mpDa.delete(id)}
 return[...mpDa.keys()].slice(-3).map(id=>{const s=byId(id);return`<div class="karte gut" data-k="mp${id}"><button class="kx" data-mpweg="${id}" aria-label="Schließen">×</button><div class="kinfo"><b>⚓ Die ${s.name} ist ${s.at>=0?"in "+T[s.at][0]:"am Ziel"}</b></div><button class="go" data-mpda="${id}">${s.at>=0?"Zum Markt":"Hinschauen"}</button></div>`}).join("")}

// Gastgeber: Ereignisse aus advance() verteilen (statt sie selbst zu zeigen)
// Änderungen sofort schicken (vor Antworten und Begegnungen, damit der Gast alles schon kennt)
function mpPush(){for(const[id,p]of MP.peers)mpTo(id,p)}
function mpEvents(w){mpPush();
 for(const e of w){const s=e.s,pl=S.fams&&e.f!=null?e.f:mpOwner(s);
  if(e.p||e.n||e.r){mpRun(pl,()=>{for(const m of members(s))m.fight=true});const x=e.p||e.n||e.r;x.fight=pl+1;
   const who=pl===0?(S.players?.[0]?.name||"Gastgeber"):S.players?.[pl]?.name||"Mitspieler",tx=`${S.fams?`${who} hat eine Begegnung auf See`:`${e.p?"Piraten":e.n?"Ein Versteck":"Eine Prise"} bei der ${s.name} (${who})`}. So lange läuft alles mit 1×.`;mpSend({typ:"meld",text:tx});toast(tx);
   if(pl===0){enc.push(e);showEnc()}else mpSend({an:mpPeer(pl),typ:"enc",list:[{sid:s.id,typ:e.p?"p":e.n?"n":"r",fid:x.id,mine:!!e.mine}]})}
  // Ankunft: Gefragt ist nur, wem das Schiff gehört. Für alle läuft es drei Sekunden höchstens mit 5×, je Spieler einmal in zehn Sekunden
  else{const w=MP.wish.get(pl),now=Date.now();if(w&&!w.follow&&now-(w.daT||0)>1e4){w.daT=now;MP.sanft=now+3e3}if(pl===0)mpAnkunft(s);else mpSend({an:mpPeer(pl),typ:"ankunft",sid:s.id})}
  // Allein im Raum ist es wie im Einzelspiel: Passiert etwas, geht es mit 1× weiter
  if(MP.wish.size<2&&MP.wish.get(0)?.v>.1)MP.wish.get(0).v=.1}
 mpTakt()}
const mpPeer=pl=>[...MP.peers.entries()].find(([,p])=>p.pl===pl)?.[0];

// Gastgeber: jede Viertelsekunde Änderungen schicken. Der Gast meldet mit hab, was bei ihm angekommen ist: Hängt er mehr als 12 Nachrichten
// zurück oder stockt die Leitung, wartet der Gastgeber und schickt danach alles in einem. So hinkt niemand minutenlang hinterher.
// Einmal in der Sekunde prüft er auch die Aufgaben der anderen Familien (carStep), die eigene macht carTick in carui.js
function mpPump(){if(!MP.on)return;const now=Date.now();mpTut(now);
 if(!MP.host){const still=MP.dabei&&!MP.ab&&now-MP.puls>8000;if(still!==!!MP.still){MP.still=still;mpBar()}return}
 if(document.hidden)weltLauf(now);if(MP.ws?.readyState!==1)return;
 if(S.fnote?.length){for(const n of S.fnote){if(n.f===MP.pl)n.fertig?DONE.push(n.text):toast(n.text);else{const id=mpPeer(n.f);if(id)mpSend({an:id,typ:n.fertig?"fertig":"meld",text:n.text,list:[n.text]})}}S.fnote=[]}
 MP.nr++;for(const[id,p]of MP.peers)if(MP.ws.bufferedAmount<5e5&&!(p.hab!=null&&p.n-p.hab>12))mpTo(id,p,MP.nr);
 if(now-MP.tick>1000){MP.tick=now;famEach(()=>carStep());mpTakt()}}
setInterval(mpPump,250);

function mpMsg(o){
 MP.puls=Date.now();
 if(o.typ==="hallo"){MP.id=o.id;if(MP.host){MP.dabei=true;if(MP.ab){MP.ab=0;toast("Die Verbindung ist wieder da.");mpBar()}else mpStatus("Raum offen. Warte auf Mitspieler …")}
  else if(o.leute.length)mpKomme();else if(!MP.dabei){mpStatus("Kein Gastgeber in diesem Raum. Code prüfen.");return mpClose()}return}
 if(o.typ==="da"){if(MP.host)mpStatus(`${o.name} ist da.`);else if(MP.ab)mpKomme();return}
 if(o.typ==="weg"||o.typ==="ende"){const id=o.typ==="ende"?o.von:o.id;
  if(MP.host)mpFort(id,o.typ==="ende");else if(id===MP.hostId){if(o.typ==="ende"){toast("Der Gastgeber hat das Spiel beendet.");mpClose()}else mpWeg()}return}
 if(MP.host)return mpHostMsg(o);mpGuestMsg(o)}
const mpKomme=()=>{mpSend({typ:"komme",name:MP.name,home:MP.home,col:MP.col,tief:6});if(!MP.dabei)mpStatus("Verbunden. Warte auf den Spielstand …")};
// Gastgeber: ein Mitspieler ist weg. Mit Absicht (ende) oder abgerissen, dann hält das Spiel an und läuft weiter, sobald er wieder da ist
function mpFort(id,absicht){const p=MP.peers.get(id);if(!p)return;MP.peers.delete(id);MP.wish.delete(p.pl);MP.vor=MP.wish.get(0)?.v||MP.vor;mpRun(p.pl,()=>{for(const s of S.ships)if(mpOwner(s)===p.pl)delete s.fight});kampfFrei(p.pl);
 toast(absicht?`${p.name} hat das Spiel verlassen. Du spielst allein weiter, ${p.name} kann mit demselben Code zurückkommen.`:`Die Verbindung zu ${p.name} ist weg. Das Spiel hält an und läuft weiter, sobald ${p.name} wieder da ist. Du kannst auch allein weiterspielen.`);setSpeed(0);MP.halt=!absicht;mpBar()}
// Verbindung abgerissen (Handy gesperrt, WLAN gewechselt): alle drei Sekunden im selben Raum neu anklopfen.
// Der Gastgeber versucht es ohne Ende und kann allein weiterspielen, der Gast gibt nach drei Minuten auf
function mpWeg(){if(!MP.on)return;if(!MP.ab){MP.ab=Date.now();if(MP.host)for(const id of[...MP.peers.keys()])mpFort(id);toast(MP.host?"Die Verbindung ist weg. Ich verbinde neu …":"Die Verbindung zum Gastgeber ist weg. Ich verbinde neu …")}
 if(!MP.host&&Date.now()-MP.ab>18e4){toast("Der Gastgeber ist nicht mehr da. Mit demselben Raum-Code kommst du später zurück.");return mpClose()}
 mpBar();clearTimeout(MP.uhr);MP.uhr=setTimeout(()=>{if(!MP.on||!MP.ab)return;if(MP.ws?.readyState>1)mpLeitung();mpWeg()},3000)}

// Jede Segelfarbe gibt es nur einmal. Wer eine vergebene wählt, bekommt die nächste freie; wer zurückkommt, behält seine.
function mpColor(pl,want){const me=S.players?.[pl];if(!me||me.col!=null)return;const used=new Set(Object.entries(S.players).filter(([k])=>+k!==pl).map(([,x])=>x.col).filter(x=>x!=null));
 let c=SEGEL[want]&&!used.has(+want)?+want:0;while(used.has(c)&&c<SEGEL.length)c++;me.col=c%SEGEL.length}
function mpHostMsg(o){const p=MP.peers.get(o.von);
 if(o.typ==="komme"){let pl;
  // Der Name erkennt Rückkehrer wieder. Heißt der Gast wie der Gastgeber, bekommt er eine 2, sonst wären beide im Koop derselbe Spieler
  o.name=reinName(o.name)||"Mitspieler";if(o.name===(S.players?.[0]?.name||MP.name))o.name=o.name.slice(0,22)+" 2";o.home=T[+o.home]?+o.home:HOME;
  if(S.fams){pl=S.fams.findIndex((f,i)=>i&&f?.famName===o.name);if(pl<0){pl=famAdd(o.name,o.home);mpRun(pl,()=>{carJoin();carSkip()})}S.players??={};S.players[pl]={name:o.name,home:S.fams[pl].home,col:S.players[pl]?.col}}
  else{pl=Object.entries(S.players||{}).find(([,x])=>x.name===o.name)?.[0];pl=pl!=null?+pl:Math.max(0,...Object.keys(S.players||{}).map(Number),...[...MP.peers.values()].map(x=>x.pl))+1;if(!S.players?.[pl])runCmd("mitspieler",[pl,o.name,o.home],0)}
  // Zurück nach einem Abriss: die alte Leitung zählt nicht mehr, auch wenn der Vermittler sie noch nicht abgemeldet hat
  for(const[id,q]of MP.peers)if(q.pl===pl)MP.peers.delete(id);
  mpColor(pl,o.col);const p={name:o.name,pl,snap:{},n:0,tief:o.tief||1};MP.peers.set(o.von,p);const gm=games().find(x=>x.key===MP.key);if(gm){const m=new Set((gm.mit||"").split(", ").filter(Boolean));m.add(o.name);gm.mit=[...m].join(", ");gamesSet()}
  MP.wish.set(pl,{v:.1,t:Date.now()});mpAs(pl,()=>{p.snap=mpKopie(S);mpSend({an:o.von,typ:"willkommen",pl,mode:MP.mode,s:S})});save();draw(true);
  toast(`${o.name} spielt mit.`);sfx("bell",.5);if(MP.halt&&MP.wish.get(0)?.v===0)MP.wish.set(0,{v:MP.vor||.1,t:Date.now()});MP.halt=false;mpTakt();return}
 if(!p)return;
 if(o.typ==="hab"){p.hab=o.n;return}
 // Auch wenn ein Befehl schiefgeht, bekommt der Gast eine Antwort, sonst wartet sein Knopf ewig
 if(o.typ==="cmd"){const n0=DONE.length;let r;try{r=mpRun(p.pl,()=>runCmd(o.n,o.a||[],p.pl))}catch(e){console.error(e)}const neu=DONE.splice(n0);mpPush();if(neu.length)mpSend({an:o.von,typ:"fertig",list:neu});mpSend({an:o.von,typ:"antw",k:o.k,r:r??null});save();draw();return}
 if(o.typ==="tempo"){const w=MP.wish.get(p.pl)||{};MP.wish.set(p.pl,{...w,v:o.v,t:Date.now(),vt:Date.now(),since:o.v===0?Date.now():0,follow:!!o.follow});if(o.lift&&MP.pause)MP.wish.set(MP.pause.pl,{...MP.wish.get(MP.pause.pl),v:.1});mpTakt();return}
 if(o.typ==="aktiv"){const w=MP.wish.get(p.pl);if(!w)return;const now=Date.now(),neu=(w.wo??null)!==(o.wo??null);if(o.wo||!("wo"in o))w.t=now;w.follow=!!o.follow;if("wo"in o){w.wo=o.wo;w.woT=now}if(neu)mpTakt();return}
 if(o.typ==="kampf"){mpRun(p.pl,()=>{const s=byId(o.sid);for(const m of Array.isArray(o.ids)?o.ids.map(byId).filter(Boolean):s?members(s):[]){m.fight=!!o.on;if(o.on)m.pl=p.pl}});mpTakt();return}
 if(o.typ==="voll"){mpAs(p.pl,()=>{p.snap=mpKopie(S);mpSend({an:o.von,typ:"stand",d:S,full:1})});return}}

// Gemalt wird höchstens einmal je Bild, egal wie viele Nachrichten kommen. Sonst staut sich auf einem langsamen Handy alles auf
let mpMalt=0;const mpMal=()=>{mpMalt||=requestAnimationFrame(()=>{mpMalt=0;if(MP.on)draw()})};
function mpGuestMsg(o){
 if(o.typ==="willkommen"){MP.pl=o.pl;MP.mode=o.mode||"koop";MP.hostId=o.von;S=o.s;ownSync();
  // Wieder da nach einem Abriss: Stadt und Blätter bleiben offen. Offene Antworten kommen nicht mehr, ein laufendes Gefecht meldet sich neu an
  if(MP.dabei){MP.ab=0;for(const k of[...MP.wait.keys()])if(typeof k==="string")MP.wait.delete(k);enc=[];mpApply({});if(war&&!war.over)mpSend({typ:"kampf",sid:war.units?.find(u=>u.me)?.ref?.id,on:true,...(war.kind==="wehr"?{ids:war.units.filter(u=>!u.side&&!u.ally&&u.ref).map(u=>u.ref.id)}:{})});MP.wo=null;mpSend({typ:"tempo",v:MP.wish.get(MP.pl)?.v||.1,follow:mpFollow()});toast("Die Verbindung ist wieder da.");draw(true);mpBar();return}
  MP.dabei=true;mpSend({typ:"aktiv",follow:mpFollow()});try{localStorage.setItem("kz-mp-raum",MP.room)}catch{}resetDesk();enc=[];draft={};part="";const mine=S.ships.findIndex(s=>mpOwner(s)===MP.pl);cur=Math.max(0,mine);
  if(cityOn>=0)leaveTown();shut();centre(pos(ship()));mpStatus("");$("mpd")?.open&&$("mpd").close();{const gc=S.players?.[MP.pl]?.col;toast(`Du spielst mit ${S.players?.[0]?.name||"dem Gastgeber"}.${gc!=null&&gc!==MP.col?` ${SEGEL[MP.col]?.[0]||"Deine Farbe"} war schon vergeben, deine Segel sind ${SEGEL[gc][0]}.`:""}`)}sfx("bell",.5);draw(true);mpBar();return}
 if(o.typ==="stand"){if(o.n%4===0)mpSend({typ:"hab",n:o.n});if(MP.hold)return;if(o.full){S=o.d;mpApply({})}else mpApply(o.d);mpMal();return}
 if(o.typ==="antw"){const f=MP.wait.get("k"+o.k);MP.wait.delete("k"+o.k);f?.(o.r??undefined);return}
 if(o.typ==="takt"){MP.eff=o.eff;speed=o.eff;MP.pause=o.pause;MP.grund=o.g;MP.others=o.w;
  {const m=o.w?.find(x=>x.pl===MP.pl);if(m)MP.wish.set(MP.pl,{...MP.wish.get(MP.pl),v:m.v})}mpMal();mpBar();return}
 if(o.typ==="meld"){toast(o.text);return}
 if(o.typ==="fertig"){DONE.push(...o.list);return}
 if(o.typ==="enc"){for(const x of o.list){const s=byId(x.sid),f=x.typ==="p"?S.pir.find(p=>p.id===x.fid):x.typ==="n"?S.nests.find(n=>n.id===x.fid):S.riv.find(r=>r.id===x.fid);
   if(s&&f)enc.push({s,[x.typ]:f,mine:x.mine})}showEnc();return}
 if(o.typ==="ankunft"){const s=byId(o.sid);if(s)mpAnkunft(s)}}

// Gast: Befehl an den Gastgeber, Antwort kommt mit fertig(ergebnis)
function mpCmd(n,a,done){const k=++MP.k;if(done)MP.wait.set("k"+k,done);mpSend({typ:"cmd",n,a,k})}
// Gast im Gefecht: Stand anhalten, damit die Schiffe im Gefecht dieselben bleiben; danach alles neu holen
// L: alle Schiffe, die mitkämpfen, wenn es nicht nur der Konvoi ist (Verteidigung der Stadt)
function mpWar(on,s,L){if(!mpGuest()){if(MP.on&&s)for(const m of L||members(s)){m.fight=on;if(on)m.pl=MP.pl||0}return}MP.hold=on;mpSend({typ:"kampf",sid:s?.id,on,...(L?{ids:L.map(x=>x.id)}:{})});if(!on)mpSend({typ:"voll"})}

function mpOpen(host,url,room,name,home,col=0){
 if(!url)return mpStatus("Keine Vermittler-Adresse. Spiel über „npm start“ öffnen oder die Cloudflare-Adresse eintragen.");
 try{localStorage.setItem("kz-mp-name",name);if(!/^wss?:\/\/(localhost|127\.|\d+\.\d+\.\d+\.\d+)/.test(url)||location.protocol!=="http:")localStorage.setItem("kz-mp-url",url)}catch{}
 Object.assign(MP,{url,host,room,name,home,col,pl:0,peers:new Map(),wish:new Map(),wait:new Map(),hold:false,pause:null,grund:null,wo:null,actF:0,los:0,sanft:0,ab:0,dabei:false,halt:false,still:false,puls:Date.now()});
 if(!mpLeitung())return mpStatus("Diese Adresse geht nicht.");MP.on=true;
 if(host){S.players??={};S.players[0]={name,home:S.players[0]?.home??HOME,col:S.players[0]?.col??col};if(S.fams)S.famName=name;kampfFrei();for(const s of S.ships)s.pl??=0;MP.wish.set(0,{v:speed||.1,t:Date.now()});
  NET={host:true,did:()=>{},da:()=>new Set([0,...[...MP.peers.values()].map(p=>p.pl)])}}
 else NET={host:false,send:mpCmd};
 mpStatus("Verbinde …");mpBar()}
function mpLeitung(){let ws;try{ws=new WebSocket(MP.url+(MP.url.includes("?")?"&":"?")+"raum="+encodeURIComponent(MP.room)+"&name="+encodeURIComponent(MP.name))}catch{return false}
 MP.ws=ws;ws.onmessage=e=>{if(MP.ws!==ws)return;let o;try{o=JSON.parse(e.data)}catch{return}mpMsg(o)};
 ws.onclose=()=>{if(MP.ws!==ws)return;if(MP.dabei)return mpWeg();toast("Die Verbindung ist weg.");mpClose()};
 ws.onerror=()=>{if(!MP.dabei)mpStatus("Keine Verbindung zum Vermittler.")};return true}
// Ende: der Gastgeber sichert sein Mehrspieler-Spiel (MP.key, Liste in state.js), dann laden beide ihr Einzelspiel neu
function mpClose(){if(!MP.on)return;clearTimeout(MP.uhr);mpSend({typ:"ende"});const ws=MP.ws;MP.ws=null;if(MP.host){kampfFrei();save()}MP.on=false;NET=null;try{ws?.close()}catch{}mpBar();setTimeout(()=>location.reload(),2500)}

// Leiste oben: welches Tempo warum gilt, Haken „Immer mitgehen“, der eine Tempo-Knopf und das Mehrspieler-Fenster
function mpBar(){let b=$("mpbar");if(!MP.on){if(b)b.hidden=true;return}
 if(!b){b=document.createElement("div");b.id="mpbar";$("rcol").after(b);b.onclick=e=>{if(e.target.closest("[data-mpk]"))tempoKnopf();else if(e.target.closest("[data-mpi]")){sfx("click",.4);mpImmer(!mpFollow())}else if(e.target.closest("[data-mpx]"))mpBox()}}
 b.hidden=false;const nm=v=>v===0?"Pause":v===.1?"1×":v===.5?"5×":v===2?"20×":v===5?"50×":v+"×";
 const others=mpOthers(),akt=tempoAkt(),mit=mpFollow(),tN=TOUCH?"":`<kbd>${tasteN("tempo")}</kbd>`;
 // Der eigene Wunsch bekommt einen goldenen Rand auf den Tempoknöpfen, wenn gerade etwas anderes gilt
 const mine=MP.wish.get(MP.pl)?.v??speed,g=MP.grund,ich=g?.pl===MP.pl,wer=g&&(ich?"du bist":mpName(g.pl)+" ist"),geht=others.filter(w=>w.follow);
 for(const x of $("speed").querySelectorAll("button"))x.classList.toggle("wunsch",+x.dataset.s===mine&&mine!==speed);
 const pz=MP.pause,pzOther=pz&&pz.pl!==MP.pl,tx=pz?pzOther?`Pause von ${mpName(pz.pl)}`:"Du machst Pause":akt.art==="an"?`${akt.von.map(mpName).join(" und ")} ${akt.von.length>1?"möchten":"möchte"} ${nm(akt.v)}`:nm(speed)+(!g?others.length?geht.length===others.length&&!mit?`, ${geht.map(w=>mpName(w.pl)).join(" und ")} ${geht.length>1?"gehen":"geht"} mit`:` mit ${others.map(w=>mpName(w.pl)).join(", ")}`:`, allein in Raum ${MP.room}`
  :g.art==="kampf"?ich?": deine Begegnung":`: Begegnung bei ${mpName(g.pl)}`:g.art==="tut"?`: ${g.s==null&&others.length?"ihr habt beide zu tun":`${wer} ${g.wo}${g.s!=null?` (${g.s} s)`:""}`}`:g.art==="noch"?`: ${wer} noch ${g.wo.replace(/^noch /,"")}`:g.art==="da"?": ein Schiff ist da":ich?"":`: Wunsch von ${mpName(g.pl)}`);
 if(MP.ab||MP.still){b.innerHTML=`<span class="mpdot" style="background:#d8382a"></span><b>${MP.ab?"Verbindung weg, ich verbinde neu …":"Der Gastgeber antwortet gerade nicht."}</b> <button data-mpx aria-label="Mehrspieler">☰</button>`;return}
 const kn=akt.art==="an"?`✓ ${nm(akt.v)}`:akt.art==="halt"?"❚❚":`▶ ${nm(akt.v)}`,was=akt.art==="an"?`Wunsch annehmen: ${nm(akt.v)}`:akt.art==="halt"?"Pause":"Weiter mit "+nm(akt.v);
 put(b,`<span class="mpdot" style="background:${plCol(MP.pl)}"></span><b>${tx}</b><button class="mpi" data-mpi role="checkbox" aria-checked="${mit}" title="Solange der Haken drin ist, gilt für dich immer das Tempo der anderen, auch wenn du gerade etwas tust"><i aria-hidden="true">${mit?"✓":""}</i>Immer mitgehen</button><button class="mpk${akt.art==="an"?" an":""}" data-mpk aria-label="${was}" title="${was}">${kn}${tN}</button><button data-mpx aria-label="Mehrspieler" title="Mehrspieler">☰</button>`)}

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
 let nm="",mcol=0,raum="";try{nm=reinName(localStorage.getItem("kz-mp-name")||"");mcol=+(localStorage.getItem("kz-mp-col")||0);raum=(localStorage.getItem("kz-mp-raum")||"").replace(/[^A-Z0-9]/g,"")}catch{}
 const homes=T.map(([n],i)=>[n,i]).sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([n,i])=>`<option value="${i}" ${i===HOME?"selected":""}>${n}</option>`).join("");
 const mpGames=games().filter(g=>g.art!=="allein");
 d.innerHTML=MP.on?`<h2>Mehrspieler</h2><p>Raum <b class="mpcode">${MP.room}</b> · ${MP.host?"Du bist Gastgeber.":"Du bist Gast."}</p><p>${[...(MP.host?MP.peers.values():[])].map(p=>p.name).join(", ")||""}</p>
${famPactHtml()}
  <label class="ph" style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" id="mpfollow" ${mpFollow()?"checked":""}> <span>Immer mitgehen<small>Es gilt das Tempo der anderen, auch wenn du gerade etwas tust. Pause machen kannst du trotzdem.</small></span></label>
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
  <h3>Beitreten</h3><label class="ph">Raum-Code <input id="mproom" maxlength="12" value="${raum}" style="width:100%;text-transform:uppercase"></label>
  <label class="homepick">Deine Heimat <select id="mphome">${homes}</select></label><div class="row"><button class="go" id="mpjoin">Beitreten</button><button id="mpok">Abbrechen</button></div><p id="mpst"></p>`;
 if(!d.open)d.showModal();
 $("mpok").onclick=()=>d.close();
 if(MP.on){d.querySelectorAll("[data-pakt]").forEach(x=>x.onclick=()=>{const[f,act]=x.dataset.pakt.split(":");const go=()=>cmd("pakt",[+f,act],r=>{toast(r);save();draw(true);mpBox()});act==="krieg"?askBox("Wirklich Krieg erklären? Dann dürft ihr euch unter Piratenflagge überfallen.",go):go()});$("mpfollow").onchange=e=>mpImmer(e.target.checked);$("mpend").onclick=()=>{d.close();if(MP.host)toast("Mehrspieler beendet. Das Spiel liegt unter „Letztes fortsetzen“.");mpClose()};return}
 const who=()=>reinName($("mpname").value)||"Spieler",url=()=>$("mpurl").value.trim(),col=()=>{const v=+(d.querySelector("[name=mpcol]:checked")?.value||0);try{localStorage.setItem("kz-mp-col",v)}catch{}return v};
 // Jedes Mehrspieler-Spiel behält seinen Raum-Code, dann muss ihn der Mitspieler nur einmal eintippen
 const host=(prep,mode,g)=>{const code=g.code||=mpCode();gamesSet();MP.on=true;MP.host=true;MP.key=g.key;prep();MP.mode=mode??S.fmode??"koop";if(MP.mode==="zwei")famInit();mpOpen(true,url(),code,who(),undefined,col());save();draw(true);
  d.innerHTML=`<h2>Raum-Code</h2><p class="mpcode">${code}</p><div class="row"><button id="mpcopy">Code kopieren</button></div><p>Sag deinem Mitspieler diesen Code. Er öffnet Kenilzia, wählt Mehrspieler → Beitreten und gibt ihn ein.</p><p id="mpst">Verbinde …</p><div class="row"><button id="mpok">Schließen</button></div>`;$("mpok").onclick=()=>d.close();$("mpcopy").onclick=()=>navigator.clipboard?.writeText(code).then(()=>toast("Code kopiert."),()=>toast("Bitte den Code markieren und kopieren."))};
 const md=()=>$("mpmode").value,gname=m=>$("mpgname").value.trim()||`${m==="zwei"?"Zwei Familien":"Koop"} ${games().filter(g=>g.art!=="allein").length+1}`;
 $("mphnew").onclick=()=>host(()=>{const h=+($("mphhome").value||HOME);resetDesk();if(cityOn>=0)leaveTown();fresh(h);S.gold=10000;S.cash=[];carJoin();carSkip();cur=0;enc=[];draft={};part=""},md(),gameNew(md(),gname(md())));
 d.querySelectorAll("[data-mpg]").forEach(b=>b.onclick=()=>{const g=games().find(x=>x.id===+b.dataset.mpg);let o=null;try{o=JSON.parse(localStorage.getItem(g.key))}catch{}if(!o)return mpStatus("Dieses Spiel ist leer oder kaputt.");
  host(()=>{resetDesk();if(cityOn>=0)leaveTown();S=o;upgrade(o);cur=0;enc=[];draft={};part=""},o.fmode??g.art,g)});
 $("mphcur").onclick=()=>{const m=S.fams?"zwei":md();host(()=>{S=JSON.parse(JSON.stringify(S))},m,gameNew(m,gname(m)))};
 $("mpjoin").onclick=()=>{const r=$("mproom").value.trim().toUpperCase();if(!r)return mpStatus("Bitte den Raum-Code eingeben.");mpOpen(false,url(),r,who(),+$("mphome").value,col())}}

// Aktivität melden (wer 15 Sekunden nichts tut, folgt dem Tempo der anderen)
// Eingaben in Fenstern und Städten zählen dazu als „hat zu tun“ (mpTut), Ziehen und Tippen auf der Karte nicht
const mpEin=e=>{if(!MP.on)return;const now=Date.now();if(e.target.closest?.("#sheet,#town,#karten,#war,dialog"))MP.actF=now;if(MP.host){const w=MP.wish.get(0);if(w)w.t=now}else if(now-(MP.actS||0)>4e3){MP.actS=now;mpSend({typ:"aktiv",follow:mpFollow()})}MP.act=now};
addEventListener("pointerdown",mpEin,true);addEventListener("keydown",mpEin,true);
