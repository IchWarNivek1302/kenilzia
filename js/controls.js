// Tippen, lange drücken, Ziehen, Zoomen
/* Steuerung auf der Karte */
// Zuletzt mit dem Finger (oder Stift) bedient, nicht mit der Maus
let finger=TOUCH;addEventListener("pointerdown",e=>finger=e.pointerType!=="mouse",true);
/* Eigenes Schiff angetippt. Mit dem Finger wählt das erste Antippen nur aus, sonst springt am Handy beim Zielen ständig das Blatt auf: Erst das gewählte Schiff noch einmal
   antippen öffnet es. Mit der Maus öffnet der erste Klick, und ein offenes Blatt zeigt gleich das neue Schiff */
const nurWahl=i=>finger&&!sheet&&!(cur>=0&&convLead(ship())===convLead(S.ships[i]));
function wahlSagt(s){let n=0;try{n=+localStorage.getItem("kz-tipp2")||0;if(n<3)localStorage.setItem("kz-tipp2",n+1)}catch{}const L=convLead(s),k=members(L).length;sfx("click",.4);toast(`${L.name}${k>1?` (Konvoi, ${k} Schiffe)`:""}: ${status(L)}${n<3?". Noch einmal antippen öffnet das Schiffsblatt.":""}`);draw(true)}
function schiffTipp(i,tab){const nur=nurWahl(i);mehrAus();waehle(i);if(nur)return wahlSagt(S.ships[i]);open(-1,tab)}
const HOLD=480;let hold=null,moved=0,lastTap=[0,0,0],mouse=false;const pts=new Map;
const open=(v,t)=>{if(v>=0&&t&&t!=="markt"&&cityOn!==v){enterTown(v);toast(`Du bist in ${T[v][0]}. Tippe auf das Gebäude, das du brauchst.`);return}mark=null;const was=sheet;sheet=true;subReset();tip(-1);
 if(v>=0){mode="town";view=v;tab=t||"markt"}else{mode="ship";view=-1;tab=t||"ladung"}carUI(v<0?"schiffblatt":cityOn===v?"gebaeude":"stadtblatt");
 draw(true);if(!was||v>=0)$("body").scrollTop=0;if(v>=0)near({x:T[v][1],y:T[v][2]-20});else limit()};
const book=(t,band)=>{sfx("page",.6);mode="book";postSide=!!band;view=-1;tab=t||"lage";carUI("buch");carUI("buch."+tab);mark=null;sheet=true;tip(-1);draw(true);$("body").scrollTop=0;limit()};
const shut=()=>{sheet=false;rDuoAuf=-1;view=-1;draw(true);limit()};
// Segeln auf Befehl, auch aus einer Route heraus (die Route wartet dann); schnell = Zeitraffer
// Nur zum Lesen: ein Knopf zum Schließen
// Fenster schließen erst mit etwas Abstand: 19 px sind etwa 5 mm
const NEBEN=19,nearSheet=e=>{const r=$("sheet").getBoundingClientRect();return e.clientX>r.left-NEBEN&&e.clientX<r.right+NEBEN&&e.clientY>r.top-NEBEN&&e.clientY<r.bottom+NEBEN};
function infoBox(html){const g=$("ask");g.innerHTML=`<p>${html}</p><div class="row"><button class="go" id="askok">Verstanden</button></div>`;g.showModal();$("askok").onclick=()=>g.close();$("askok").focus()}
// Namen eingeben im eigenen Fenster statt im Fenster des Browsers
function nameBox(frage,wert,fertig,max=24){const g=$("ask");g.innerHTML=`<form><label for="askin">${frage}</label><input id="askin" type="text" autocomplete="off" maxlength="${max}"><div class="row"><button type="button" id="askno">Abbrechen</button><button class="go">Speichern</button></div></form>`;const e=$("askin");e.value=wert||"";
 g.querySelector("form").onsubmit=x=>{x.preventDefault();const n=e.value.trim().slice(0,max);if(!n)return e.focus();g.close();fertig(n)};$("askno").onclick=()=>g.close();if(!g.open)g.showModal();e.focus();e.select()}
function askBox(html,yes,no="Nein",ok="Ja"){const g=$("ask");g.innerHTML=`<p>${html}</p><div class="row"><button id="askno">${no}</button><button class="go" id="askok">${ok}</button></div>`;g.showModal();$("askno").onclick=()=>g.close();$("askok").onclick=()=>{g.close();yes()};$("askok").focus()}
// Fährt ein Schiff eine Handelsroute, fragt das Spiel nach, bevor ein Klick es davon abbringt
const wegVonRoute=(L,yes)=>{const n=L.length,X=L.slice(0,4).map(s=>`<b>${s.name}</b>`).join(", ")+(n>4?" und "+(n-4)+" weitere":"");askBox(n===1?`Die ${X} fährt gerade ihre Handelsroute.<br><br>Soll sie die Route wirklich verlassen?`:`Diese Schiffe fahren gerade ihre Handelsroute: ${X}.<br><br>Sollen sie die Route wirklich verlassen?`,yes,"Auf der Route bleiben","Route verlassen");$("askno").focus()};
function sailTo(d,fast,weg){if(ohneWahl())return;const s=ship();if(s.lead){cur=S.ships.indexOf(convLead(s));if(ship()===s)return;return sailTo(d,fast,weg)}const bl=s.at>=0&&!(d.t>=0&&d.t===s.at)&&blocker(s);if(bl&&bl!==s){askBox(`Der Konvoi kann mit der <b>${bl.name}</b> nicht auslaufen: ${stuck(s)}<br><br>Soll die ${bl.name} aus dem Konvoi ausgegliedert werden? Sie bleibt dann im Hafen.`,()=>cmd("ausgliedern",[bl.id],()=>{save();sailTo(d,fast);draw(true)}),"Nein, warten","Ausgliedern und los");return}if(s.at>=0&&stuck(s)&&!(d.t>=0&&d.t===s.at)){toast(stuck(s));sfx("ground",.4);return}if(s.work&&!(d.t>=0&&d.t===s.at)){toast(`Die ${s.name} liegt in der Werft (${workName(s)}) bis zum ${dstr(s.work.end)}.`);return}if(d.t>=0&&d.t===s.at){open(d.t,"markt");return}if(s.route&&!weg)return wegVonRoute([s],()=>{cur=S.ships.indexOf(s);sailTo(d,fast,true)});cmd("segeln",[s.id,d],r=>{if(r!=="ok"&&r!=="route")return toast(r);const off=r==="route"?" Die Route wartet, bis du sie wieder aufnimmst.":"";
 mark=null;learned();carUI(fast?"segeln10":"segeln1");sfx("sail",.6);toast(`${d.t>=0?"Nach "+T[d.t][0]:"Aufs Meer"} · ${trip(wayOf(s),s)}.${stormLen(s,wayOf(s),s.dist)>30?" Achtung, auf dem Weg steht ein Gewitter.":""}${off}${s.jolly&&d.t>=0?" Unter der Piratenflagge lässt dich die Stadt nicht ein: angreifen oder Flagge einholen.":""}`);shut();save();(MP.on?mpLos:setSpeed)(fast===20?2:fast?5:.1)})}
/* Mehrere Schiffe wählen: Strg oder Umschalt und Klick, Kästchen ziehen, am Handy der Knopf „Mehrere“. multi = Schiffs-ids (nur Führungsschiffe), nur Oberfläche */
const multi=new Set();let multiAn=false,mBox=null;
const mehrTaste=e=>e.ctrlKey||e.shiftKey||e.metaKey,mehrS=()=>S.ships.filter(s=>!s.lead&&!s.away&&multi.has(s.id));
const mehrAus=()=>{multi.clear();multiAn=false;mBox=null;boxMal()};
function mehrTog(i){const s=convLead(S.ships[i]);if(!mehrS().length&&cur>=0)multi.add(convLead(ship()).id);if(convLead(ship())===s&&cur>=0&&multi.size===1)cur=S.ships.indexOf(s);else if(multi.has(s.id)){multi.delete(s.id);const n=mehrS()[0];if(n&&convLead(ship())===s)cur=S.ships.indexOf(n)}else{multi.add(s.id);cur=S.ships.indexOf(s)}sfx("click",.4);draw(true)}
// Rahmen beim Ziehen, für Karte und Gefecht. b = [x0,y0,x1,y1] im Fenster, ohne b verschwindet er
let boxEl=null;function boxMal(b){if(!b){if(boxEl)boxEl.hidden=true;return}if(!boxEl){boxEl=document.createElement("div");boxEl.id="mbox";document.body.append(boxEl)}boxEl.hidden=false;boxEl.style.cssText=`left:${Math.min(b[0],b[2])}px;top:${Math.min(b[1],b[3])}px;width:${Math.abs(b[2]-b[0])}px;height:${Math.abs(b[3]-b[1])}px`}
function mehrBox(b){const r=cv.getBoundingClientRect(),[x0,y0]=world(Math.min(b[0],b[2])-r.left,Math.min(b[1],b[3])-r.top),[x1,y1]=world(Math.max(b[0],b[2])-r.left,Math.max(b[1],b[3])-r.top),P=spots();
 const L=S.ships.filter((s,i)=>{if(s.away)return false;if(s.at<0)return P[i].x>=x0&&P[i].x<=x1&&P[i].y-10>=y0&&P[i].y-10<=y1;const[,x,y]=T[s.at];return x>=x0&&x<=x1&&y>=y0&&y<=y1}).map(convLead);
 if(!L.length)return toast("In dem Kästchen ist keins deiner Schiffe.");multi.clear();for(const s of L)multi.add(s.id);if(cur<0||!multi.has(convLead(ship()).id))cur=S.ships.indexOf(L[0]);sfx("click",.4);draw(true)}
// Alle gewählten Schiffe zum selben Ziel. Auf See stellen sie sich im Kreis auf, dicht genug für einen Konvoi
function sailAll(d,fast,weg){const L=mehrS(),nein=[],R=weg?[]:L.filter(s=>s.route&&!(d.t>=0&&d.t===s.at));if(R.length)return wegVonRoute(R,()=>sailAll(d,fast,true));let offen=L.length,ok=0;multiAn=false;
 const fertig=()=>{if(--offen)return;mark=null;if(ok){sfx("sail",.6);if(sheet)shut();(MP.on?mpLos:setSpeed)(fast===20?2:fast?5:.1)}toast(`${ok?`${ok} Schiff${ok>1?"e":""} ${d.t>=0?"nach "+T[d.t][0]:"aufs Meer"}.`:"Kein Schiff kann los."}${nein.length?" "+nein.join(" "):""}`);save();draw(true)};
 L.forEach((s,i)=>{if(d.t>=0&&d.t===s.at){nein.push(`Die ${s.name} ist schon da.`);return fertig()}const bl=s.at>=0&&blocker(s);if(bl){nein.push(bl===s?stuck(s):`Der Konvoi der ${s.name} wartet auf die ${bl.name}.`);return fertig()}
  let z=d;if(d.p){const a=i*2*Math.PI/L.length,p=[d.p[0]+Math.cos(a)*17,d.p[1]+Math.sin(a)*17];z={p:isFree(p)?p:d.p}}
  cmd("segeln",[s.id,z],r=>{r==="ok"||r==="route"?ok++:nein.push(r);fertig()})})}
const fahr=(d,fast)=>mehrS().length>1?sailAll(d,fast):sailTo(d,fast);
const dotAt=(X,Y)=>T.findIndex(([,x,y])=>Math.hypot((x-V.x)*V.z-X,(y-V.y)*V.z-Y)<13);
const rivName=r=>{const i=r.id??S.riv.indexOf(r);return CVN[(i*7+3)%CVN.length]+" "+CNN[(i*5+1)%CNN.length]};
// Kleines Fenster für fremde Schiffe: wer, wie stark, wie viel Ladung (nicht welche)
// Schiff einer anderen Familie (zwei Familien): wie ein fremder Händler, Überfall nur im Krieg und unter Piratenflagge
function famAtkHtml(v){const st=pactOf(v.pl).st,s=ship();if(st==="krieg"&&cur<0)return"<small>Zum Angreifen wähle erst ein Schiff.</small>";if(st!=="krieg")return`<small>${st==="partner"?"Euer Partner.":"Angreifen geht nur im Krieg (Mehrspieler-Fenster ☰)."}</small>`;const w=famAttackWhy(s,v.pl,v);return w?`<small>${w}</small>`:`<button class="go" data-famatk="${v.pl}:${v.id}">Überfallen: ${s.name} greift an</button>`}
function famShipBox(X,Y,v){const all=famShips().filter(o=>o.id===v.id||o.lead===v.id),f=S.fams?.[v.pl],cap=sum(all.map(o=>o.cap||KINDS[o.k][1])),ld=sum(all.map(o=>sum(o.hold||[])));
 put($("foe"),`<button class="x" aria-label="Schließen" data-foex>×</button><h4>${v.name}</h4><small>${pactOf(v.pl).st==="partner"?`Partner · Familie ${f?.famName||""} aus ${T[f?.home]?.[0]||"?"}`:`Handelshaus ${f?.famName||""}${pactOf(v.pl).st==="krieg"?" · im Krieg mit dir":""}`}</small>
 <dl><dt>Güte</dt><dd>${gradeTag(grade(v))}</dd><dt>Schiff</dt><dd>${KINDS[v.k][0]}${all.length>1?`, Verband aus ${all.length} Schiffen`:""}</dd><dt>Mannschaft</dt><dd>${sum(all.map(o=>o.crew||0))} Mann</dd></dl>${rumpfBar(ld/Math.max(1,cap)*100,ld<=0?"leer":`etwa ${Math.round(ld/10)*10||Math.round(ld)} von ${Math.round(cap)} Fass`,"Ladung")}
 ${all.length>1?`<ol class="conv">${all.map(o=>`<li><b>${KINDS[o.k][0]}</b> <span class="grade ${grade(o)>100?"good":grade(o)<100?"bad":""}">${grade(o)}</span><br>${guns(kLv(armPow(o)+(o.crew||0)),"foe")}</li>`).join("")}</ol>`:""}${famAtkHtml(v)}`);
 const el=$("foe"),W=innerWidth,H=innerHeight,r=cv.getBoundingClientRect();el.hidden=false;el.style.left=Math.min(W-260,Math.max(8,r.left+X+16))+"px";el.style.top=Math.min(H-el.offsetHeight-8,Math.max(60,r.top+Y-40))+"px";clearTimeout(foeBox.t);foeBox.t=setTimeout(()=>el.hidden=true,9000)}
// Was ein fremdes Schiff geladen hat, sieht man von außen nicht, nur wie viel. Sonst könnte man gezielt die teure Fracht entern
// Fremder Verband: jedes Schiff einzeln mit Art, Güte, Stärke als Kanonen und geschätzter Ladung
function convList(o){const all=[o,...o.esc],hold=rivHold(o),ld=rivPlatz(o);
 return`<ol class="conv">${all.map((e,i)=>{const role=i===0?"Führung":e.cargo?"Frachter":"Wache",c=i===0||e.cargo?escHold(e):0,fass=hold&&ld>0&&c?Math.round(ld*c/hold/5)*5||1:0;
  return`<li><b>${KINDS[e.k??1][0]}</b> · ${role} <span class="grade ${grade(e)>=150?"epic":grade(e)>100?"good":grade(e)<100?"bad":""}">${grade(e)}</span>${(e.dmg||0)>=25?" · beschädigt":""}<br>${guns(kLv(escStr(e)),"foe")}<small>${e.crew} Mann${c?` · ${fass?`etwa ${fass} Fass`:"leer"} (Platz ${c})`:""}</small></li>`}).join("")}</ol>`}
function foeBox(X,Y,o,pir){carUI("feindinfo");const s=ship(),a=fleetStr(s),b=pir?pstr(o):rstr(o),n=pir?o.n||1:1+(o.esc?.length||0),cap=pir?0:rivHold(o),ld=pir?null:rivPlatz(o);
 put($("foe"),`<button class="x" aria-label="Schließen" data-foex>×</button><h4>${pir?"☠ "+o.name:(o.rich?"⚜ ":"")+"Kapitän "+rivName(o)}</h4><small>${pir?"Pirat":`${o.rich?"Reicher Kauffahrer, schwer bewacht · ":""}${hausSvg(o.house||0,18)} ${S.houses[o.house]?.n||"Handelshaus"}`}</small>
 ${o.legend?`<p class="legend">✦ Legende der See: die ${o.legend}. Nur durch Entern zu gewinnen, versenkt ist sie verloren.</p>`:grade(o)>=PRACHT?`<p class="legend">✦ Prachtschiff</p>`:""}<dl><dt>Güte</dt><dd>${gradeTag(grade(o),(pir?"p":"r")+o.id)}</dd><dt>Schiff</dt><dd>${KINDS[o.k??1][0]}${n>1?`, Verband aus ${n} Schiffen`:""}${!pir&&o.work>S.t?", liegt zum Reparieren":""}</dd><dt>Mannschaft</dt><dd>${pir?o.crew:o.crew+sum((o.esc||[]).map(e=>e.crew))} Mann · deine: ${sum([s,...flock(s)].map(v=>v.crew))}${s.knives?` (${s.knives} Messer)`:""}</dd>${pir?`<dt>Zustand</dt><dd>${Math.round(o.hp??70)} %${o.mend?", läuft zum Reparieren":""}</dd><dt>Kopfgeld</dt><dd>${f(o.bounty)} Taler</dd>`:`${o.to>=0&&T[o.to]?`<dt>Ziel</dt><dd>${T[o.to][0]}</dd>`:""}`}</dl>${pir?"":rumpfBar(ld/Math.max(1,cap)*100,ld<=0?"leer":`etwa ${Math.round(ld/10)*10||Math.round(ld)} von ${Math.round(cap)} Fass`,"Ladung")}${!pir&&n>1?convList(o):""}
 ${pir&&kaptOf(o).length?`<p class="why">Hat gekapert: ${kaptOf(o).map(e=>`deine ${e.s.name}`).join(", ")}. Besiegst du ihn, bekommst du sie zurück.</p>`:""}${pir&&o.flot?`<p class="why">Will nach ${T[o.flot.t][0]}, ${o.flot.bis?`Sturm in ${flotTage(o.flot.bis)}`:`noch ${flotNoch(o.flot.an)}`}. <button data-flot="fenster">Verteidigung</button></p>`:""}${dangerLine(a,b)}<small>Verglichen mit der ${s.name}${flock(s).length?" und ihrem Konvoi":""}.</small>${!pir&&warOn(o.house||0)?`<small>Krieg mit ${S.houses[o.house||0].n}: Angriff ohne Flagge und ohne Klage.</small>`:""}${cur<0?"<small>Zum Angreifen wähle erst ein Schiff.</small>":!pir&&!s.jolly&&!warOn(o.house||0)?`<small>Händler angreifen geht nur unter Piratenflagge (Schiffsblatt: mit Kapitän und ungesehen hissen).</small>`:s.guns||s.arms?.some(x=>x)?`<button class="go" data-chase="${pir?"p:"+o.id:"r:"+o.id}">Angreifen: ${s.name} jagt hinterher</button>`:`<small>Die ${s.name} hat keine Geschütze.</small>`}`);
 const el=$("foe"),W=innerWidth,H=innerHeight,r=cv.getBoundingClientRect();el.hidden=false;el.style.left=Math.min(W-260,Math.max(8,r.left+X+16))+"px";el.style.top=Math.min(H-el.offsetHeight-8,Math.max(60,r.top+Y-40))+"px";clearTimeout(foeBox.t);foeBox.t=setTimeout(()=>el.hidden=true,9000)}
$("foe").addEventListener("click",e=>{if(e.target.closest("[data-foex]"))$("foe").hidden=true;const fa=e.target.closest("[data-famatk]");if(fa){const[f,id]=fa.dataset.famatk.split(":").map(Number);$("foe").hidden=true;cmd("famAngriff",[ship().id,f,id],r=>{toast(r);sfx("boom",.6);save();draw(true)});return}const gi=e.target.closest("[data-gi]");if(gi){const k=gi.dataset.gi[0],o=(k==="r"?S.riv:S.pir).find(x=>x.id===+gi.dataset.gi.slice(1));$("foe").hidden=true;if(o)infoBox((o.legend?`<p><b>Die ${o.legend}</b>: eine Legende der See.</p>`:"")+gradeInfo(grade(o),o.q||0,o.tr,o.up||{},true));return}const c=e.target.closest("[data-chase]");if(!c)return;
 const[k,v]=c.dataset.chase.split(":"),o=k==="p"?S.pir.find(x=>x.id===+v):S.riv.find(x=>x.id===+v),s=ship();if(!o||s.at>=0&&false)return;
 if(s.work){toast(`Die ${s.name} liegt in der Werft.`);return}cmd("verfolgen",[s.id,k,o.id]);sfx("horn",.5);$("foe").hidden=true;toast(`Die ${s.name} nimmt die Verfolgung auf. Nach ${CHASEDAYS} Tagen gibt sie auf.`);if(!speed)setSpeed(last);save();draw(true)});
const world=(x,y)=>[V.x+x/V.z,V.y+y/V.z];
const seaAt=(x,y)=>{const p=world(x,y),l=S.loot.find(l=>lootSeen(l)&&Math.hypot(l.x-p[0],l.y-p[1])<Math.max(26,24/V.z));if(l)return[l.x,l.y];const c=xy(nearFree(p));return Math.hypot(c[0]-p[0],c[1]-p[1])<45?(isFree(p)?p:c):null};
let touchTown=null;
const readTravelSpeed=()=>{try{return localStorage.getItem("bk-schnellreise")==="50"?50:20}catch{return 20}};
let travelSpeed=readTravelSpeed();
function setTravelSpeed(value){
 travelSpeed=value===50?50:20;
 try{localStorage.setItem("bk-schnellreise",String(travelSpeed))}catch{}
}
const townTarget=(x,y)=>{const dot=dotAt(x,y);return dot>=0?dot:labHits.find(([a,b,w])=>x>=a&&x<=a+w&&y>=b&&y<=b+20)?.[3]??townHit(x,y)};
function clearTownTap(){if(touchTown)clearTimeout(touchTown.timer);touchTown=null}
function touchPort(t,dot){
 const dbl=touchTown?.t===t;clearTownTap();
 if(dbl){lastTap[0]=0;return fahr({t},travelSpeed)}
 touchTown={t,timer:setTimeout(()=>{touchTown=null;if(dot)fahr({t},false);else{if(sheet)shut();enterTown(t)}},320)}
}
const press=(x,y)=>{const d0=dotAt(x,y),t=d0>=0?d0:townHit(x,y);if(t>=0)return fahr({t},true);const p=seaAt(x,y);p?fahr({p},true):toast("Dort ist Land. Wähle eine Stadt oder das Meer.")};
const drop=()=>{if(hold){clearTimeout(hold.id);hold=null;dirty=true}};
cv.onpointerdown=e=>{mouse=e.pointerType==="mouse";if(e.button)return;cv.setPointerCapture(e.pointerId);if(!pts.size)moved=0;else{drop();clearTownTap();moved=99}pts.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(pts.size>1&&mBox){mBox=null;boxMal()}if(pts.size===1&&(multiAn||mehrTaste(e))){mBox=[e.clientX,e.clientY,e.clientX,e.clientY];return}
 if(pts.size===1){const x=e.offsetX,y=e.offsetY;if(!mouse&&touchTown){const t=townTarget(x,y);clearTimeout(touchTown.timer);if(touchTown.t!==t)clearTownTap()}hold={x,y,t:performance.now(),id:setTimeout(()=>{hold=null;moved=99;try{navigator.vibrate?.(25)}catch{}if(!mouse){const t=townTarget(x,y);if(t>=0){clearTownTap();if(sheet)shut();enterTown(t);return}}press(x,y)},HOLD)}}};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o){if(e.pointerType==="mouse"){const X=e.offsetX,Y=e.offsetY,d=dotAt(X,Y),lb=labHits.find(([a,b,w])=>X>=a&&X<=a+w&&Y>=b&&Y<=b+20),t=d>=0?d:lb?lb[3]:townHit(X,Y);cv.style.cursor=t>=0?"pointer":"";if(t!==tipT)tip(t)}return}const n=[e.offsetX,e.offsetY];
 if(pts.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(mBox){mBox[2]=e.clientX;mBox[3]=e.clientY;if(moved>9){tip(-1);boxMal(mBox)}}else if(moved>9){drop();clearTownTap();tip(-1);carUI("ziehen");V.x-=(n[0]-o[0])/V.z;V.y-=(n[1]-o[1])/V.z;limit()}}
 else{tip(-1);const m=[...pts].find(p=>p[0]!==e.pointerId)[1];zoom(Math.hypot(n[0]-m[0],n[1]-m[1])/(Math.hypot(o[0]-m[0],o[1]-m[1])||1),(n[0]+m[0])/2,(n[1]+m[1])/2)}pts.set(e.pointerId,n)};
cv.onpointerleave=()=>{if(mouse)tip(-1)};cv.onpointercancel=e=>{mBox=null;boxMal();clearTownTap();drop();pts.delete(e.pointerId)};
cv.oncontextmenu=e=>{e.preventDefault();if(mouse&&!mehrTaste(e))press(e.offsetX,e.offsetY)};
cv.onpointerup=e=>{drop();$("foe").hidden=true;const mb=mBox;mBox=null;boxMal();if(!pts.delete(e.pointerId))return;if(mb&&moved>9)return mehrBox(mb);if(moved>9)return;const X=e.offsetX,Y=e.offsetY,[x,y]=world(X,Y),now=performance.now(),dbl=now-lastTap[0]<320&&Math.hypot(X-lastTap[1],Y-lastTap[2])<40;lastTap=[dbl?0:now,X,Y];
 // Der sichtbare Zielpunkt liegt vor Schiffen und der überlappenden Stadtgrafik.
 if(mb){const P=spots(),h=portHits.find(h=>Math.hypot(h[0]-X,h[1]-Y)<15),n=h&&h[2]>=0?h[2]:P.findIndex((p,k)=>S.ships[k].at<0&&Math.hypot(p.x-x,p.y-10-y)<Math.max(20,18/V.z));if(n>=0)return mehrTog(n);if(mehrTaste(e))return}
 const d0=dotAt(X,Y);if(!mouse){const dest=townTarget(X,Y);if(dest>=0)return touchPort(dest,d0>=0);clearTownTap()}if(d0>=0)return fahr({t:d0},false);
 const fh=famHits.find(h=>Math.hypot(h[0]-X,h[1]-Y)<12);if(fh){famShipBox(X,Y,fh[2]);return}
 const ph=portHits.find(h=>Math.hypot(h[0]-X,h[1]-Y)<15);if(ph&&ph[2]>=0)return schiffTipp(ph[2]);
 const lb=labHits.find(([a,b,w])=>X>=a&&X<=a+w&&Y>=b&&Y<=b+20);
 const t=lb?lb[3]:townHit(X,Y),P=spots(),i=P.findIndex((p,k)=>S.ships[k].at<0&&Math.hypot(p.x-x,p.y-10-y)<Math.max(20,18/V.z));
 if(!lb&&i>=0){carUI("sichtkreis");return schiffTipp(i)}
 const pi=S.pir.find(p=>sighted(p)&&Math.hypot(p.x-x,p.y-14-y)<Math.max(30,24/V.z));if(pi&&t<0){foeBox(X,Y,pi,true);seeShow={id:pi.id,until:performance.now()+7000};dirty=true;return}
 const rv=S.riv.find(r=>{if(r.at>=0)return false;const p=pos(r);return !verhuellt(p.x,p.y)&&Math.hypot(p.x-x,p.y-10-y)<Math.max(20,18/V.z)});if(rv&&t<0){foeBox(X,Y,rv,false);return}
 const fv=famShips().find(v=>{if(v.at>=0||v.away||v.lead!=null)return false;const p=pos(v);return Math.hypot(p.x-x,p.y-10-y)<Math.max(20,18/V.z)});if(fv&&t<0){famShipBox(X,Y,fv);return}
 if(t<0&&mapSign(x,y))return;
 if(t>=0){const own=S.ships.findIndex(v=>v.at===t);if(own>=0&&ship().at!==t)waehle(own);else if(cur>=0)waehle(cur);if(sheet)shut();enterTown(t);return}
 // Offenes Blatt: ein Klick daneben schließt es nur, ganz knapp daneben passiert nichts
 if(sheet){if(!nearSheet(e))shut();return}
 if(dbl){mark=null;zoom(1.7,X,Y);draw(true);return}
 const sp=seaAt(X,Y);
 if(sp){if(moving(ship()))carUI("umlenken");return fahr({p:sp},false)}
 toast("Dort ist Land. Wähle einen Hafenpunkt oder das Meer.")};
cv.addEventListener("wheel",e=>{e.preventDefault();tip(-1);zoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?300:1)*.002,-.7,.7)),e.offsetX,e.offsetY)},{passive:false});
$("zi").onclick=()=>zoom(1.35);$("zo").onclick=()=>zoom(1/1.35);
let placed=false;
const size=new ResizeObserver(()=>{const b=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!b.width)return;V.w=b.width;V.h=b.height;cv.width=b.width*d;cv.height=b.height*d;if(!placed){placed=true;V.z=b.width<800?.72:Math.max(.5,b.width/1700);limit();centre(pos(ship()))}limit()});

// Zollturm und Messezelte auf der Karte: antippen zeigt, was sie bedeuten
function mapSign(x,y){const r=Math.max(26,22/V.z);
 if(duellHit(x,y,r)){duellInfo();return true}
 if(ownSeek()&&V.z>.32){const k=SITES.findIndex((q,i)=>siteFree(i)&&Math.hypot(q.x-x,q.y-8-y)<r);if(k>=0){siteBox(k);return true}}
 if(ZOLLP&&Math.hypot(ZOLLP[0]-x,ZOLLP[1]-12-y)<r){toast(`Zollturm am Sund: Wer hier durchsegelt, zahlt ${Math.round(ZOLL*zollF()*100)} % vom Wert der Ladung.`);return true}
 const i=FAIRS.findIndex(f=>{const p=DECOR_FAIR[f[0]];return p&&fairLive(FAIRS.indexOf(f))&&Math.hypot(p[0]-x,p[1]-14-y)<r});
 if(i>=0){const f=FAIRS[i],left=Math.ceil(fairStart(i)+FAIRDAYS-S.t);toast(`${f[3]} in ${T[f[0]][0]}: noch ${left} ${left===1?"Tag":"Tage"}. ${f[2].map(g=>G[g][0]).join(" und ")} bringen dort ein Drittel mehr.`);return true}
 return false}
