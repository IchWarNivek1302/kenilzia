/* Oberfläche zu wehr.js: Warnung vor der Flotte, Hilfe rufen, Verteidigung starten, Zeichen auf der Karte, Zeilen für Übersicht und „Lage“, Kasten auf der Stadtseite */
// Resttage im Dativ: „in 4 Tagen“
const flotTage=d=>{const n=Math.max(1,Math.ceil(d-S.t));return n===1?"1 Tag":n+" Tagen"},flotNoch=d=>tage(Math.max(1,Math.ceil(d-S.t)));
// Kopf: die Flotte auf dem Wasser, darunter wohin sie will
const flotBild=p=>`<div class="flz" aria-hidden="true">${Array.from({length:p.n||1},()=>`<span>${shipPic(p.k,100,true)}</span>`).join("")}</div>`;
const flotKopf=(p,ti,un)=>`<div class="flk" tabindex="-1" autofocus>${flotBild(p)}<h3>${ti}</h3><small>${un}</small></div>`;
function flotDaten(p){const t=p.flot.t,w=S.tow[t],n=w.at.filter(Boolean).length,W=guardN(t),L=flotSchiffe(t),a=pct(flotAllein(p));
 return`<ul class="dur fld"><li><b>Flotte</b><span>${p.n===1?"ein Schiff":p.n+" Schiffe"}, ${p.crew} Mann</span>${guns(kLv(pstr(p)),"foe")}</li><li><b>${T[t][0]}</b><span>${n?`${n===1?"ein Turm":n+" Türme"}`:"kein Turm"}, ${W?W===1?"ein Wachschiff":W+" Wachschiffe":"keine Stadtwache"}</span>${guns(kLv(defense(t)),"me")}</li>
 <li><b>Im Hafen</b><span>${L.length?L.map(s=>s.name).join(", "):"kein bewaffnetes Schiff von dir"}</span>${L.length?guns(kLv(sum(L.map(strength))),"me"):""}</li><li><b>Aussicht</b><span>${L.length?`mit deinen Schiffen etwa <b>${pct(flotAussicht(p,L))} %</b>, ohne sie ${a} %`:`ohne deine Hilfe hält die Stadt zu etwa <b>${a} %</b>`}</span></li></ul>`}
// Wer noch rechtzeitig kommt. Ein Tipp schickt das Schiff los
function flotRufe(p){const L=flotHilfe(p).filter(x=>!x.da),rest=(p.flot.bis||p.flot.an+frist(FLOTWART))-S.t;if(!L.length)return"";
 return`<b class="flh">Hilfe rufen</b><div class="flr">${L.slice(0,6).map(x=>{const s=byId(x.id),spaet=x.n>=rest,m=members(s).length;return`<div${spaet?' class="spaet"':""}><span><b>${s.name}</b><small>${KINDS[s.k][0]}${m>1?` + ${m-1} im Konvoi`:""} · ${s.at>=0?`in ${T[s.at][0]}`:"auf See"}</small></span>${guns(kLv(x.st),"me")}${x.hin?`<i>kommt in ${tage(x.n)}</i>`:spaet?`<i>${tage(x.n)}, zu spät</i>`:`<button data-fl="ruf:${s.id}">Herrufen<small>${tage(x.n)}</small></button>`}</div>`}).join("")}</div>`}
// Ein Fenster für beide Lagen: Die Flotte ist unterwegs, oder sie liegt vor der Stadt
let flotFertig=null;
function flotFenster(){const p=flotAn(),g=$("ask");if(!p||g.open&&!flotFertig)return;const t=p.flot.t,da=p.flot.bis;if(!g.open){askSeen="f"+p.id+(da?"b":"a");sfx("horn",.5);flotFertig=askHold(g)}
 const L=da?flotSchiffe(t):[],no=da?flotWhy(t):"",bald=!da?0:flotHilfe(p).some(x=>x.hin&&x.n<da-S.t);
 const knopf=`<div class="lpb zwei">${L.length&&!no?`<button class="go" data-fl="steer">Stadt verteidigen<small>selbst steuern, ${L.length===1?"ein Schiff":L.length+" Schiffe"}</small></button><button data-fl="auto">Schnell auskämpfen<small>Sieg etwa ${pct(flotAussicht(p,L))} %</small></button>`:""}<button data-fl="karte">Auf der Karte</button><button data-fl="zu"${L.length&&!no?"":' class="go"'}>${da?"Noch warten":"Alles klar"}${bald?"<small>Hilfe ist unterwegs</small>":""}</button></div>`;
 g.innerHTML=`${flotKopf(p,da?`${p.name} liegt vor ${T[t][0]}`:`${p.name} hält auf ${T[t][0]} zu`,da?`in ${flotTage(da)} stürmen sie die Stadt`:`in ${flotTage(p.flot.an)} sind sie da, am ${dstr(p.flot.an)}`)}
 <p>${da?L.length?"Lauf aus und kämpf vor deinen eigenen Türmen. Was du versenkst, kommt nicht an Land.":no==="Dort wird schon gekämpft."?no:`${no} Ohne Hilfe müssen Türme und Stadtwache allein damit fertig werden.`:"Hol bewaffnete Schiffe in den Hafen, oder fang die Flotte auf See ab. Kommt niemand, stehen Türme und Stadtwache allein."}</p>${flotDaten(p)}${da&&L.length&&!no?knopf+flotRufe(p):flotRufe(p)}
 <p class="ph">Gelingt der Überfall, sind Speicher und Stadtkasse geplündert, ein Turm liegt in Trümmern${S.kon[t]?", und aus deinem Kontor fehlt Ware":""}.</p>${da&&L.length&&!no?"":knopf}`;
 const id=p.id;askGilt(g,()=>flotAn()?.id===id||(flotFertig=null,false));const zu=()=>{const f=flotFertig;flotFertig=null;f?.();g.close()};
 g.querySelectorAll("[data-fl]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.fl.split(":");
  if(k==="ruf")return cmd("segeln",[+v,{t}],r=>{if(r==="ok"||r==="route"){sfx("bell",.4);save();draw(true);if(flotFertig)flotFenster()}else toast(r)});
  zu();if(k==="karte")return flotKarte();if(k==="steer")return flotKaempf();
  if(k==="auto")return cmd("flotAuto",[t],r=>{sfx("boom");infoBox(`<p>${r}</p>`);save();draw(true)});draw(true)});
 if(!g.open)g.showModal()}
function flotKaempf(){const p=flotAn(),w=p?flotWhy(p.flot.t):"Die Flotte ist fort.";if(w)return toast(w);startBattle("wehr",flotSchiffe(p.flot.t)[0],p)}
function flotKarte(){const p=flotAn();if(!p)return;if(sheet)shut();if(cityOn>=0)leaveTown();centre({x:p.x,y:p.y});dirty=true}
// Von selbst: wenn die Warnung kommt, wenn sie da sind, und am letzten Tag noch einmal, falls Schiffe bereitliegen. Nur für Städte, die dich angehen
let flotGezeigt=new Set();
function flotPop(){const p=flotAn();if(!p||!flotMeine(p.flot.t)||!duFrei())return;const z=p.flot,k=p.id+(!z.bis?"a":z.bis-S.t<=1.2&&flotGezeigt.has(p.id+"b")&&!flotWhy(z.t)?"c":"b");if(flotGezeigt.has(k))return;flotGezeigt.add(k);if(k.endsWith("b"))flotGezeigt.add(p.id+"a");flotFenster()}
// Karte: gestrichelter Kurs zur Stadt, Ring um die Stadt, Schild über der Flotte
function flotMal(cx,on,now,still){const p=flotAn();if(!p)return;const z=p.flot,[,X,Y]=T[z.t],e=1/V.z,lauf=still?0:now/60;cx.save();cx.strokeStyle="#b92f1d";cx.lineWidth=2.5*e;cx.setLineDash([9*e,7*e]);cx.lineDashOffset=-lauf*e;
 if(!z.bis&&p.w?.p){const a=along(p.w,p.dist);cx.beginPath();cx.moveTo(p.x,p.y);for(let i=a.i;i<p.w.p.length;i++)cx.lineTo(...p.w.p[i]);cx.stroke()}
 cx.fillStyle="#b92f1d1c";cx.beginPath();cx.arc(X,Y,46,0,7);cx.fill();cx.stroke();cx.restore();if(!on(p.x,p.y))return;
 const tx=`${p.name} → ${T[z.t][0]}`,u=z.bis?`stürmt in ${flotTage(z.bis)}`:`noch ${flotNoch(z.an)}`;cx.save();cx.translate(p.x,p.y-50*Math.max(1,e));cx.scale(e,e);cx.font='700 14px "Alegreya Sans",system-ui,sans-serif';const w=Math.max(cx.measureText(tx).width,cx.measureText(u).width)+18;cx.fillStyle="#7a1d14ee";cx.strokeStyle="#f0c040";cx.lineWidth=1.5;cx.beginPath();cx.roundRect(-w/2,-38,w,36,6);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.textAlign="center";cx.textBaseline="alphabetic";cx.fillText(tx,0,-23);cx.font='500 12px "Alegreya Sans",system-ui,sans-serif';cx.fillStyle="#ffe6b0";cx.fillText(u,0,-8);cx.restore()}
// Übersicht oben links und Karte unter „Lage“
function flotRows(){const p=flotAn();if(!p||!flotMeine(p.flot.t)||zielWeg.includes(zielKey("flot:"+p.id)))return"";const z=p.flot;
 return`<div class="questRow"><button data-flot="fenster"><b>${z.bis?`Piraten vor ${T[z.t][0]}!`:`Piratenflotte nach ${T[z.t][0]}`}</b>${z.bis?`Sturm in ${flotTage(z.bis)}`:`Ankunft in ${flotTage(z.an)}`}, ${p.n===1?"ein Schiff":p.n+" Schiffe"}</button><button data-zielweg="flot:${p.id}" aria-label="Ausblenden">×</button></div>`}
function flotKarten(){const p=flotAn(),F=S.flot;return`${p?`<h3>Piratenflotte</h3><div class="card">${flotKopf(p,p.name,p.flot.bis?`liegt vor ${T[p.flot.t][0]}, Sturm in ${flotTage(p.flot.bis)}`:`unterwegs nach ${T[p.flot.t][0]}, noch ${flotNoch(p.flot.an)}`)}${flotDaten(p)}<div class="row"><button class="go" data-flot="fenster">Verteidigung</button><button data-flot="karte">Auf der Karte zeigen</button></div></div>`:""}${F&&F.w+F.l?`<p class="ph">Angriffe auf eure Städte: ${F.w} abgewehrt, ${F.l} geplündert.</p>`:""}`}
// Auf der Stadtseite, solange die Flotte diese Stadt meint
function flotBox(t){const p=flotAn();if(!p||p.flot.t!==t)return"";const z=p.flot,L=z.bis?flotSchiffe(t):[];
 return`<div class="carmini vor flot"><b>☠ ${z.bis?`${p.name} liegt vor der Stadt`:`${p.name} ist auf dem Weg hierher`}</b><p>${p.n===1?"Ein Schiff":p.n+" Schiffe"}, ${z.bis?`Sturm in ${flotTage(z.bis)}`:`Ankunft in ${flotTage(z.an)}`}. ${L.length?`Klar zum Kampf: ${L.map(s=>s.name).join(", ")}.`:"Hol bewaffnete Schiffe in den Hafen."}</p><button class="go" data-flot="fenster">${L.length?"Stadt verteidigen":"Verteidigung planen"}</button></div>`}
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-flot]");if(!b||b.disabled||$("ask").open)return;$("foe").hidden=true;b.dataset.flot==="karte"?flotKarte():flotFenster()});
