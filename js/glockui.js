// Glocke: Knopf in der rechten Spalte und kleines, durchscheinendes Fenster mit Reitern. Inhalt aus glocke.js (S.box, todo).
// Gelesen und Filter merkt sich das Gerät: kz-glocke-<Spiel> = {Reiter: letzte gesehene Nummer}, kz-glockefilter = {Thema: 0|1}
const BELLI={tun:'<path d="M5 4h14v17H5zM9 2.500h6V6H9z"/><path d="m8.500 13 2.500 2.500 4.500-5"/>',auf:'<path d="M6 3h11v14a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3zM9.500 8h4M9.500 12h4"/>',geld:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.700 3.100 3 7 3s7-1.300 7-3V7M5 12v5c0 1.700 3.100 3 7 3s7-1.300 7-3v-5"/>',bau:'<path d="M3.500 11 12 4l8.500 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>',see:'<path d="M3 15h18l-3 5H6zM12 15V3M12 4c4 2 6 5 6 8h-6M12 6c-3 1-5 3.500-5 6h5"/>',welt:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 rad:'<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>'};
const bellIc=k=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BELLI[k]}</svg>`;
let bellOpen=false,bellTab="tun",bellFrom=0,bellLast=0,bellSeen=null,bellKey="",bellOff=null,bellTodo=[],bellDone=new Set();
const bellGame=()=>MP.on?"mp":gameAct().key;
function bellLoad(){const k=bellGame();if(k!==bellKey||!bellSeen){bellKey=k;bellDone.clear();try{bellSeen=JSON.parse(localStorage.getItem("kz-glocke-"+k))}catch{}
  // Zum ersten Mal: das Alte gilt als gelesen
  if(!bellSeen){bellSeen={};for(const[t]of NTAB)bellSeen[t]=S.boxN||0;bellStore()}}
 for(const t in bellSeen)if(bellSeen[t]>(S.boxN||0))bellSeen[t]=0;
 if(!bellOff){try{bellOff=JSON.parse(localStorage.getItem("kz-glockefilter"))}catch{}bellOff??={}}}
// Neues Spiel: alles bis hier gilt als gelesen
function bellFresh(){bellLoad();for(const[t]of NTAB)bellSeen[t]=S.boxN||0;bellDone.clear();bellOpen=false;bellStore()}
const bellStore=()=>{try{localStorage.setItem("kz-glocke-"+bellKey,JSON.stringify(bellSeen))}catch{}};
// Will man dieses Thema sehen?
const bellOn=k=>{if(!bellOff)bellLoad();return bellOff[k]!=null?!!bellOff[k]:!NTHEMA[k]?.[2]};
const bellRows=t=>(S.box||[]).filter(e=>NTHEMA[e[3]]?.[0]===t&&bellOn(e[3]));
const bellId=o=>o.x.replace(/\d+/g,"");
const bellNew=t=>t==="tun"?bellTodo.filter(o=>o.u&&!bellDone.has(bellId(o))).length:bellRows(t).filter(e=>e[0]>(bellSeen[t]||0)).length;
// Im Spieltakt, höchstens zweimal in der Sekunde
function bellTick(now){if(now-bellLast<500||war)return;bellLast=now;bellLoad();bellTodo=todo().filter(o=>bellOn(o.k));if(bellOpen&&!(sheet&&!wide()))bellSee(bellTab);bellDraw()}
const bellSee=t=>{if(t==="tun")for(const o of bellTodo)bellDone.add(bellId(o));else if(bellSeen[t]!==(S.boxN||0)){bellSeen[t]=S.boxN||0;bellStore()}};
// „Welt“ zählt nur am eigenen Reiter, sonst stünde ständig eine Zahl an der Glocke
function bellDraw(){const b=$("bell"),n=NTAB.reduce((a,[t])=>a+(t==="welt"?0:bellNew(t)),0),red=bellNew("tun")>0,l=n?`Nachrichten, ${n} neu`:"Nachrichten";
 put(b,`<svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true"><path d="M28 9q3.500 0 3.500 3.500 9 2.500 9 13.500 0 9 4.500 13H11q4.500-4 4.500-13 0-11 9-13.500Q24.500 9 28 9Z" fill="#ffdd89" stroke="#975519" stroke-width="2" stroke-linejoin="round"/><path d="M23 42a5 5 0 0 0 10 0Z" fill="#eda943" stroke="#975519" stroke-width="2"/><path d="M21 24q1-6 5-7.500" stroke="#fff6d8" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>${n?`<b class="bang${red?"":" gold"}">${n>99?"99":n}</b>`:""}`);
 b.title=l;b.setAttribute("aria-label",l);b.setAttribute("aria-expanded",bellOpen);
 const w=$("bellbox");w.hidden=!bellOpen;if(!bellOpen)return;
 const set=bellTab==="rad",body=w.querySelector(".blist"),y=body?.scrollTop||0,k=bellTab;
 const h=`<div class="bhead"><b>${set?"Was soll die Glocke melden?":NTAB.find(x=>x[0]===bellTab)[1]}</b><button data-bt="rad" aria-pressed="${set}" aria-label="Filter einstellen" title="Filter einstellen">${bellIc("rad")}</button><button data-bx aria-label="Schließen">×</button></div>
 <div class="btabs" role="group" aria-label="Nachrichten">${NTAB.map(([t,nm])=>{const c=t===bellTab?0:bellNew(t);return`<button data-bt="${t}" aria-pressed="${t===bellTab}">${bellIc(t)}<small>${nm}</small>${c?`<i class="${t==="tun"?"red":""}">${c>99?"99":c}</i>`:""}</button>`}).join("")}</div>
 <div class="blist">${set?bellSet():bellTab==="tun"?bellTodoHtml():bellListHtml(bellTab)}</div>`;
 if(w._h!==h){const o=[...w.querySelectorAll("details[open]")].map(d=>d.dataset.n);put(w,h);for(const d of w.querySelectorAll("details"))if(o.includes(d.dataset.n))d.open=true;const nb=w.querySelector(".blist");if(w._k===k)nb.scrollTop=y;w._k=k}
}
function bellTodoHtml(){if(!bellTodo.length)return`<p class="bnone">Alles erledigt. Gerade wartet nichts auf dich.</p>`;
 return bellTodo.map((o,i)=>`<button class="bi${o.u?" u":""}" data-bgo="${i}"><span>${o.x}<small>${o.h||""}</small></span><em aria-hidden="true">›</em></button>`).join("")}
// Wohin eine Nachricht führt: zuerst ein eigenes Schiff mit diesem Namen, sonst die genannte Stadt
function bellZiel(x){const s=S.ships.find(v=>new RegExp(`(^|[^\\wäöüß])${v.name.replace(/[^\wäöüßÄÖÜ ]/g,".")}($|[^\\wäöüß])`).test(x));if(s)return{s:s.id};if(/^(Ein )?Großvorhaben|Das Vorhaben steht jetzt/.test(x))return{b:"lage",band:1};
 let b=-1,p=1e9;T.forEach(([n],i)=>{const j=x.indexOf(n);if(j>=0&&j<p){p=j;b=i}});return b>=0?{c:b}:null}
function bellListHtml(t){const L=bellRows(t).slice(-60).reverse();if(!L.length)return`<p class="bnone">Noch keine Nachricht.</p>`;let dd=-1;
 return L.map(e=>{const[n,d,x,k,m]=e,neu=n>bellFrom,day=d!==dd?`<h4>${date(d)} ${year(d)}</h4>`:"";dd=d;
  if(m&&k==="monat"){const M=m.up.concat(m.dn),r=([l,v])=>`<div class="kv">${l}<b class="${v>0?"up":"down"}">${v>0?"+":""}${f(v)}</b></div>`;
   return`${day}<details class="bi${neu?" neu":""}" data-n="${n}"><summary><span>${date(m.m*30).replace(/^\d+\. /,"")} ${year(m.m*30)}: <b class="${m.in>=m.out?"up":"down"}">${m.in>=m.out?"+":""}${f(m.in-m.out)} Taler</b><small>Einnahmen ${f(m.in)} · Ausgaben ${f(m.out)}</small></span></summary>${M.map(r).join("")}<div class="kv">Vermögen<b>${f(m.w)}${m.dw!=null?` (${m.dw>=0?"+":""}${f(m.dw)})`:""}</b></div><button data-bcash>Zum Finanzbericht</button></details>`}
  const z=bellZiel(x);return`${day}<${z?`button data-bz="${n}"`:"div"} class="bi${neu?" neu":""}"><span>${x}</span>${z?'<em aria-hidden="true">›</em>':""}</${z?"button":"div"}>`}).join("")}
function bellSet(){return NTAB.map(([t,n])=>`<h4>${n}</h4>${Object.entries(NTHEMA).filter(([,v])=>v[0]===t).map(([k,v])=>`<button class="bsw" data-bs="${k}" role="switch" aria-checked="${bellOn(k)}"><span>${v[1]}</span><i></i></button>`).join("")}`).join("")+`<p class="bnone">Ausgeschaltetes wird nicht gezählt und nicht oben eingeblendet. Im Logbuch steht weiter alles.</p>`}
function bellShow(on,t){bellLoad();bellOpen=on;if(on){if(sheet&&!wide())shut();bellTodo=todo().filter(o=>bellOn(o.k));bellTab=t||(bellNew("tun")?"tun":NTAB.find(([x])=>bellNew(x))?.[0]||(bellTab==="rad"?"tun":bellTab));bellFrom=bellSeen[bellTab]||0;$("bellbox")._k="";bellSee(bellTab);sfx("page",.4);carUI("glocke")}bellDraw()}
function bellGo(g){if(!g)return;if(!wide())bellOpen=false;
 if(g.car){carNews();bellDraw();return}
 if(g.sp!=null){bellDraw();return spurKarte(g.sp)}
 if(g.b){if(cityOn>=0)leaveTown();book(g.b,g.band)}
 else if(g.s!=null){const i=S.ships.findIndex(v=>v.id===g.s);if(i<0)return;if(cityOn>=0)leaveTown();cur=i;mark=null;part="";open(-1);centre(pos(ship()))}
 else if(g.c!=null){if(cityOn>=0)leaveTown();shut();centre({x:T[g.c][1],y:T[g.c][2]})}
 else if(g.t>=0){if(g.tab!=="markt"&&cityOn!==g.t)enterTown(g.t);open(g.t,g.tab)}
 bellDraw()}
$("bell").onclick=()=>bellShow(!bellOpen);
$("bellbox").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if("bx"in d)return bellShow(false);
 if(d.bt){if(d.bt==="rad"&&bellTab==="rad")d.bt="tun";bellTab=d.bt;if(bellTab==="rad")carUI("glocke.rad");if(bellTab!=="rad"){bellFrom=bellSeen[bellTab]||0;bellSee(bellTab)}sfx("click",.4);return bellDraw()}
 if(d.bs){bellOff[d.bs]=bellOn(d.bs)?0:1;try{localStorage.setItem("kz-glockefilter",JSON.stringify(bellOff))}catch{}bellTodo=todo().filter(o=>bellOn(o.k));return bellDraw()}
 if(d.bgo)return bellGo(bellTodo[+d.bgo]?.go);
 if(d.bz){const m=S.box.find(x=>x[0]===+d.bz);return bellGo(m&&bellZiel(m[2]))}
 if("bcash"in d){openD.add("cash");bellGo({b:"lage"})}};
// Fertiges aus Werft und Bau kommt nur kurz oben und in die Glocke, das Fenster „Fertig!“ bleibt für Großes
const BELLQ=new Set(["bau","werft","stock","kap","preis","klein","wetter"]);
// Die Gründung klingt schon beim Klick (panels.js), hier bleibt sie still
const GROSST=[[/ ist gegründet!/,""],[/ist jetzt (ein Dorf|ein Marktflecken|eine Stadt|eine Hansestadt|die Perle der See)!/,"aufstieg"],[/ vom Stapel /,"stapel"]];
function bellQuiet(){const still=x=>BELLQ.has(thema(x))&&!MWERK.test(x),q=DONE.filter(still);if(!q.length)return;const r=DONE.filter(x=>!still(x));DONE.length=0;DONE.push(...r);
 const z=q.filter(x=>bellOn(thema(x)));if(z.length){toast(z[0]+(z.length>1?` · ${z.length-1} mehr in der Glocke`:""));const k=GROSST.find(([r])=>z.some(x=>r.test(x)));k?sfx(k[1],.8):sfx("mini",.6)}}
// Zum ersten Mal in einem Hafen: S.been ist gewachsen. Beim Laden oder Wechseln des Spiels bleibt es still
let beenK="",beenN=0;function hafenTon(){const k=bellGame(),n=S.been?.length||0;if(k===beenK&&n>beenN&&!war&&!ownMine().includes(S.been.at(-1)))sfx("neuhafen",.8);beenK=k;beenN=n}
/* Karten am Rand (S.abh aus logic.js): geschafft mit Knopf „Belohnung abholen“, geplatzt mit Grund. Geplatzte gehen nach KARTZ Sekunden von allein.
   Antippen des Textes klappt auf, worum es ging (karteAuf), so lange bleibt auch eine geplatzte stehen. */
const KARTZ=12,karteZeit=new Map(),karteFort=new Set();let karteLast=0,karteSpiel="",karteAuf=null;
/* Hafenzettel am Rand: Hält das gewählte Schiff auf seiner Route, steht kurz da, was passiert ist. Neueste oben, höchstens zwei. Nach HZSEK Sekunden weg,
   bei Pause und aufgeklappt läuft die Zeit nicht. Beim Wählen eines Schiffs kommt sein letzter Zettel noch einmal. Alles bleibt im Logbuch (Reiter Route) */
const HZSEK=8,hzZeit=new Map();let hzSchiff=-1,hzAuf="";
function hzKarten(dt){if(cur<0||cityOn>=0||sheet&&!wide()||war)return"";const L=convLead(ship()),l=L.hz||[],key=z=>L.id+":"+z.d;
 if(hzSchiff!==L.id){hzSchiff=L.id;hzAuf="";l.forEach((z,i)=>hzZeit.set(key(z),i||S.t-z.d>30?HZSEK:0))}
 const A=l.filter(z=>(hzZeit.get(key(z))??0)<HZSEK).slice(0,2);if(hzZeit.size>300)for(const k of hzZeit.keys())if(!l.some(z=>key(z)===k))hzZeit.delete(k);
 for(const z of l)if(!hzZeit.has(key(z)))hzZeit.set(key(z),A.includes(z)?0:HZSEK);for(const z of A)if(speed&&!document.hidden&&hzAuf!==key(z))hzZeit.set(key(z),hzZeit.get(key(z))+dt);
 return A.map(z=>{const k=key(z),auf=hzAuf===k;return`<div class="karte hz" data-k="${k}"><button class="kx" data-hzweg="${k}" aria-label="Schließen">×</button><button class="kinfo" data-hzauf="${k}" aria-expanded="${auf}">${hzBox(z,!auf)}</button>${auf?`<button class="wide" data-hzbuch>Zum Logbuch</button>`:""}</div>`}).join("")}
/* Am Handy springt kein Hafenzettel von allein auf. Sie stecken in der Lade links unten (LADE.f): zu bleibt nur die Lasche #ftab, auf stehen klein und durchscheinend
   die letzten Halte des gewählten Schiffs da, ohne Auswahl die neuesten aller Schiffe. Antippen öffnet das Logbuch */
const hzTag=d=>date(d).replace(/^(\d+\. \S{3})\S{2,}$/,"$1."),hzZahl=w=>`<em class="${w>0?"up":w<0?"down":""}">${w?`${w>0?"+":"−"}${f(Math.abs(w))}`:""}</em>`;
const hzKopf=(z,nm)=>`<span class="fz fzk"><span><b>${T[z.t][0]}</b> <small${nm?' class="fzn"':""}>${nm?nm+" · ":""}${hzTag(z.d)}</small></span>${hzZahl(hzGeld(z))}${hzZahl(hzWin(z))}</span>`;
function hzMini(z){const A=["v","a","h","k"].flatMap(m=>Object.entries(z[m]||{}).map(([g,[n,x,w]])=>`<span class="fz"><span>${HZART[m][1]}${f(n)} ${ico(g)}${G[g][0]}${x?"":` <small>${HZART[m][0]}</small>`}</span>${hzZahl(x)}${hzZahl(w)}</span>`)),
 leer=(z.w||[]).filter(w=>w[2]==="leer"),W=(z.w||[]).filter(w=>w[2]!=="leer").map(w=>`<span class="fzw">${w[2]==="acht"?"":ico(w[1])+G[w[1]][0]+": "}${hzKurz(w)}</span>`);if(leer.length)W.push(`<span class="fzw">Nicht an Bord: ${leer.map(w=>ico(w[1])).join("")}</span>`);
 const a=A.slice(0,4),w=W.slice(0,2),m=A.length+W.length-a.length-w.length;return hzKopf(z)+a.join("")+w.join("")+(m>0?`<small class="fzm">und ${m} mehr</small>`:"")}
function fahrtLade(){const b=$("ftab"),da=HANDYQ.matches&&!war&&cityOn<0&&S.ships.some(s=>s.hz?.length),an=ladeAuf("f");if(b.hidden===da)b.hidden=!da;if(!da)return"";
 put(b,"<span>Fahrten</span>");b.setAttribute("aria-expanded",String(an));b.setAttribute("aria-label","Letzte Fahrten "+(an?"wegklappen":"aufklappen"));if(!an||sheet&&!wide())return"";
 const L=cur>=0?convLead(ship()):null,kopf=n=>`<span class="fz fzt"><span>${n}</span><em>Kasse</em><em>Gewinn</em></span>`;
 if(L?.hz?.length)return`<button class="fahrt" data-hzbuch="${L.id}" aria-label="Logbuch der ${L.name} öffnen">${kopf(L.name)}${hzMini(L.hz[0])}${L.hz.slice(1,3).map(z=>hzKopf(z)).join("")}</button>`;
 return`<div class="fahrt">${kopf("Alle Schiffe")}${S.ships.flatMap(s=>(s.hz||[]).map(z=>[s,z])).sort((x,y)=>y[1].d-x[1].d).slice(0,4).map(([s,z])=>`<button data-hzbuch="${s.id}">${hzKopf(z,s.name)}</button>`).join("")}</div>`}
$("ftab").onclick=()=>{if(war)return;ladeSetz("f",ladeAuf("f")?0:1);sfx("page",.4);karteLast=0;kartenTick(performance.now())};
function kartenTick(now){if(now-karteLast<250)return;const dt=Math.min(1,(now-karteLast)/1000);karteLast=now;const box=$("karten"),hd=HANDYQ.matches,A=(S.abh||[]).filter(o=>!karteFort.has(o.id)),hz=mpKarten()+(hd?"":hzKarten(dt)),lade=fahrtLade(),zu=!!war||!A.length&&!hz&&!lade;box.hidden=zu;
 const sp=bellGame();if(sp!==karteSpiel){karteSpiel=sp;karteZeit.clear();karteFort.clear();hzZeit.clear()}
 if(zu){if(!A.length&&!hz&&!lade)put(box,"");return}
 // Neueste zuerst, höchstens drei. Der Rest steckt in „Alle abholen“
 const L=[...A].reverse().slice(0,hd?2:3),neu=L.filter(o=>!karteZeit.has(o.id));if(neu.length&&neu.some(o=>S.t-o.d<3))sfx(neu.some(o=>o.ok)?"mini":"horn",neu.some(o=>o.ok)?.7:.35);
 for(const o of L){const z=(karteZeit.get(o.id)??0)+(document.hidden||$("fin").open||$("dlg").open||karteAuf===o.id?0:dt);karteZeit.set(o.id,z);if(!o.ok&&z>KARTZ)karteZu(o.id)}
 const geld=A.filter(o=>o.ok),alle=geld.length>1?`<button class="kalle" data-lohn="all">Alle ${geld.length} abholen · ${f(sum(geld.map(o=>o.g)))} Taler</button>`:"";
 const fy=box.querySelector(".fahrt")?.scrollTop;put(box,hz+alle+L.filter(o=>!karteFort.has(o.id)).map(o=>`<div class="karte ${o.ok?"gut":"weg"}" data-k="k${o.id}">${o.ok?"":`<button class="kx" data-kweg="${o.id}" aria-label="Schließen">×</button>`}${o.x?`<button class="kinfo" data-kinfo="${o.id}" aria-expanded="${karteAuf===o.id}">`:`<div class="kinfo">`}<b>${o.ok?"✓":"⌛"} ${o.ti}</b><span>${o.tx}</span>${o.x?`<small>${karteAuf===o.id?"▴ Weniger":"▾ Worum ging es?"}</small></button>`:"</div>"}${o.x&&karteAuf===o.id?`<div class="kmehr">${dv(o.x).split("\n").map(x=>`<p>${x}</p>`).join("")}</div>`:""}${o.ok?`<button class="go" data-lohn="${o.id}">${o.g?`Belohnung abholen<strong>${f(o.g)} Taler</strong>`:"Schön"}</button>`:""}</div>`).join("")+lade);if(fy)box.querySelector(".fahrt")?.scrollTo(0,fy)}
function karteZu(id){karteFort.add(id);cmd("karteWeg",[id],()=>save())}
$("karten").onclick=e=>{const b=e.target.closest("[data-lohn],[data-kweg],[data-kinfo],[data-hzweg],[data-hzauf],[data-hzbuch],[data-mpda],[data-mpweg]");if(!b)return;{const h=b.dataset;
 if(h.mpda||h.mpweg){const s=byId(+(h.mpda||h.mpweg));mpDa.delete(+(h.mpda||h.mpweg));karteLast=0;if(h.mpda&&s){cur=S.ships.indexOf(s);if(cityOn>=0&&cityOn!==s.at)leaveTown();arrived(s)}return kartenTick(performance.now())}if(h.hzweg||h.hzauf){if(h.hzweg)hzZeit.set(h.hzweg,HZSEK);else hzAuf=hzAuf===h.hzauf?"":h.hzauf;karteLast=0;return kartenTick(performance.now())}
 if(h.hzbuch!=null){cur=S.ships.indexOf(convLead(byId(+h.hzbuch)||ship()));mode="ship";view=-1;tab="route";sheet=true;routeBack=null;draw(true);limit();const e=[...document.querySelectorAll("#body h3")].find(x=>x.textContent==="Logbuch");$("body").scrollTop=0;e?.scrollIntoView();return}}if(b.dataset.kinfo){const i=+b.dataset.kinfo;karteAuf=karteAuf===i?null:i;sfx("page",.5);karteLast=0;return kartenTick(performance.now())}if(b.dataset.kweg){karteZu(+b.dataset.kweg);karteLast=0;return}
 const id=b.dataset.lohn,r=b.getBoundingClientRect(),von=[r.left+r.width/2,r.top+r.height/2],ids=(S.abh||[]).filter(o=>o.ok&&(id==="all"||o.id===+id)).map(o=>o.id);for(const i of ids)karteFort.add(i);
 cmd("lohnHolen",[id==="all"?id:+id],g=>{if(g>0){muenzen(von,g);sfx("sell");for(const ms of[110,230,360])setTimeout(()=>sfx("coin",.9),ms)}save();draw()});karteLast=0};
// Münzen fliegen vom Knopf zur Kasse, darüber steigt der Betrag auf
function muenzen([x,y],g){const z=document.createElement("div");z.className="kplus";z.textContent=`+${f(g)}`;z.style.cssText=`left:${x}px;top:${y}px`;document.body.append(z);setTimeout(()=>z.remove(),1300);if(calm.matches)return;
 const p=$("purse").getBoundingClientRect(),zx=p.width?p.left+16:20,zy=p.width?p.top+p.height/2:20;
 for(let i=0,n=Math.min(14,6+Math.floor(Math.log10(Math.max(10,g))*2));i<n;i++){const m=document.createElement("i");m.className="kmz";document.body.append(m);const sx=x+(Math.random()-.5)*70,sy=y-20-Math.random()*50;
  m.animate([{transform:`translate(${x}px,${y}px) scale(.6)`},{transform:`translate(${sx}px,${sy}px) scale(1.1)`,offset:.3,easing:"ease-in"},{transform:`translate(${zx}px,${zy}px) scale(.7)`}],{duration:650+i*35,delay:i*30,fill:"both"}).onfinish=()=>m.remove()}
 $("purse").animate([{scale:1},{scale:1.12},{scale:1}],{duration:300,delay:700})}
