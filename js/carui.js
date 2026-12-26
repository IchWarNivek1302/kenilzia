// Karriere im Bild: Banner über den Schiffen (mit „!“ bei Neuem), Reiter im Kontorbuch, Mappe im Rathaus der Heimatstadt,
// Fenster mit Geschafftem und neuen Angeboten (nur auf Antippen), Vorgeschichte, goldene Hinweise.
// Texte dürfen {{Handy|PC}} enthalten, dv() wählt den passenden Teil.
const CARLINE=["Gut gemacht.","So ist's recht.","Dein Vater wäre stolz.","Nicht schlecht für den Anfang.","Siehst du? Gar nicht schwer.","Das merkst du dir.","Ha! Wie ein alter Hase.","Weiter so."];
const STORYPIC=true;// true, sobald img/geschichte/g01…g20.webp da sind (dann auch in sw.js eintragen)
const carWho=m=>CARF[m.who]||CARF.wessel;
const carSrc=w=>w[4]!=null?`img/karriere/f${w[4]}.webp`:capFace({id:w[2],pir:w[3]}),carFace=w=>`<img class="carface" src="${carSrc(w)}" alt="" width="52" height="52">`;
const carGoals=id=>S.car.done[id]>0?CARM[id].go.map(g=>`<li class="ok">✓ ${g.l}</li>`).join(""):S.car.act[id]?carProg(id).map(([a,n,l])=>{const ok=a>=n;return`<li class="${ok?"ok":""}">${ok?"✓":"○"} ${l}${n>1?` <b>${f(Math.min(a,n))}/${f(n)}</b><i style="--p:${Math.max(0,Math.min(1,a/n)).toFixed(2)}"></i>`:""}</li>`}).join("")
 :CARM[id].go.map(g=>`<li>○ ${g.l}${(g.x||1)>1?` <b>${f(g.x)}</b>`:""}</li>`).join("");
// Karte einer Aufgabe. how: act (läuft), offer (angeboten, im Blatt), pop (angeboten, im Fenster), side (Vertiefung)
// Bilder zu Quests: img/quests/<Kennung>.webp. Kennung hier eintragen, sobald das Bild da ist (mehrere Aufgaben können eins teilen)
// Quest-Bilder: sobald img/quests/*.webp da sind, QPICON auf true setzen.

function kzBild(id){
 if(id==='g7')return '<img loading="lazy" class="qpic" src="img/g147/g7.webp" alt="">';
 const pair=kzMotive[id];if(!pair)return "";
 const [src,i]=pair;
 return '<svg aria-hidden="true" class="qpic" style="display:block;width:100%;max-height:180px;aspect-ratio:3/2" preserveAspectRatio="xMidYMid slice" viewBox="'+(300*(i%5)+5)+' '+(200*Math.floor(i/5)+4)+' 290 192"><image href="img/g147/'+src+'.webp" width="1500" height="800"/></svg>'
}
const kzMotive={"L01":["c1",4],"L02":["c1",5],"L05":["c1",6],"L06":["c1",7],"L08":["c1",8],"L09":["c1",9],"L10":["c1",10],"L12":["c1",11],"L13":["c1",12],"L20":["c1",15],"L21":["c1",16],"L22":["c1",17],"L23":["c1",18],"L25":["c2",0],"L26":["c2",1],"L27":["c2",2],"L28":["c2",3],"L30":["c2",4],"L31":["c2",5],"L32":["c2",6],"L33":["c2",7],"L37":["c2",9],"L41":["c2",12],"L43":["c2",13],"L44":["c2",14],"L45":["c2",15],"L47":["c2",17],"L48":["c2",18],"L49":["c2",19],"L50":["c3",0],"L51":["c3",1],"L53":["c3",2],"L55":["c3",3],"L56":["c3",4],"L57":["c3",5],"L58":["c3",6],"L60":["c3",7],"L63":["c3",8],"L64":["c3",9],"L67":["c3",10],"L68":["c3",11],"L70":["c3",12],"L71":["c3",13],"L73":["c3",14],"L75":["c3",15],"L77":["c3",16],"L79b":["c3",17],"L80":["c3",18],"L83":["c3",19],"F01":["c4",0],"F02":["c4",1],"F03":["c4",2],"F04":["c4",3],"F05":["c4",4],"F06":["c4",5],"F07":["c4",6],"F08":["c4",7],"F11":["c4",9],"F13":["c4",11],"F14":["c4",12],"F15":["c4",13],"F16":["c4",14],"F17":["c4",15],"F18":["c4",16],"F19":["c4",17],"F21":["c4",18],"F22":["c4",19],"F24":["c5",1],"F25":["c5",2],"F27":["c5",3],"F28b":["c5",4],"F28a":["c5",5],"F29":["c5",6],"F31":["c5",7],"F32":["c5",8],"F33":["c5",9],"F34":["c5",10],"F35":["c5",11],"F36":["c5",12],"F37":["c5",13],"F38":["c5",14],"F39":["c5",15],"F39a":["c5",16],"F39b":["c5",17],"F40":["c5",18],"F41":["c5",19],"F44":["c6",1],"F45":["c6",2],"F48":["c6",4],"F49":["c6",5],"F51":["c6",6],"F53":["c6",7],"F55":["c6",9],"F56":["c6",10],"F57":["c6",11],"F58":["c6",12],"F61":["c6",14],"F62":["c6",15],"F63":["c6",16],"F66":["c6",18],"F68":["c6",19],"F69":["c7",0],"F71":["c7",1],"F72":["c7",2],"F73":["c7",3],"F80":["c7",4],"F81":["c7",5],"F86":["c7",7],"F88":["c7",8],"F92":["c7",9],"F92b":["c7",10],"F96":["c7",11],"F103":["c7",13],"F101":["c7",14],"F106":["c7",15],"F107":["c7",16],"F108":["c7",17],"F111":["c7",18],"F113":["c7",19],"L11":["c1",4],"L07":["c1",6],"L17":["c1",13],"L18":["c1",13],"L19":["c1",13],"P01":["c1",19],"L39":["c2",1],"L34":["c2",8],"L36":["c2",9],"F46":["c2",18],"F84":["c2",18],"L52":["c3",2],"L54":["c3",2],"L59":["c3",6],"L61":["c3",7],"L66":["c3",9],"P02":["c3",5],"L69":["c3",11],"L72":["c3",11],"L76":["c3",15],"L79":["c3",16],"L84":["c3",19],"F94":["c3",19],"F95":["c3",19],"L81":["c2",0],"F64":["c2",0],"L82":["c4",8],"F10":["c4",8],"F74":["c4",8],"F89":["c4",8],"F97":["c4",8],"F08a":["c4",7],"F08b":["c4",7],"F18a":["c4",16],"F18b":["c4",16],"F20":["c4",17],"F50":["c4",17],"F30":["c5",6],"F99":["c5",6],"F79":["c5",10],"F100":["c5",11],"F109":["c6",15],"F66a":["c6",18],"F66b":["c6",18],"F67":["c7",0],"F93":["c7",0],"F70":["c4",1],"F75":["c4",1],"F60":["c6",12],"F83":["c7",7],"F87":["c6",5],"F92c":["c7",9],"F92a":["c7",9],"F78":["c7",11],"F112":["c7",19],"F113a":["c7",19],"F113b":["c7",19],"F114":["c7",19],"F115":["c7",19],"S01":["s1",0],"S02":["s1",1],"S03":["s1",2],"S04":["s1",3],"S05":["s1",4],"S06":["s1",5],"S07":["s1",6],"S08":["s1",7],"S09":["s1",8],"S10":["s1",9],"S11":["s1",10],"S12":["s1",11],"S13":["s1",12],"S14":["s1",13],"S15":["s1",14],"S16":["s1",15],"S17":["s1",16],"S18":["s1",17],"S19":["s1",18],"S20":["s1",19],"S21":["s2",0],"S22":["s2",1],"S23":["s2",2],"S24":["s2",3],"S25":["s2",4],"S26":["s2",5],"S27":["s2",6],"S28":["s2",7],"S29":["s2",8],"S30":["s2",9],"S31":["s2",10],"S32":["s2",11],"E1":["s2",12],"E2":["s2",13],"E3":["s2",14],"E4":["s2",15],"g1":["g",0],"g2":["g",1],"g3":["g",2],"g4":["g",3],"g5":["g",4],"g6":["g",5],"p1":["g",6],"p2":["g",7],"p3":["g",8],"p4":["g",9],"p5":["g",10],"x1":["g",11],"x2":["g",12],"x3":["g",13],"x4":["g",14],"x5":["g",15],"z1":["g",16],"z2":["g",17],"z3":["g",18],"z4":["g",19]};
Object.assign(kzMotive,{P03:["c5",11],F97a:["c7",12],F97b:["c2",10],F97c:["c6",17],F97e:["c6",0]});
kzMotive["stadt0"]=["town",0];
kzMotive["stadt1"]=["town",1];
kzMotive["stadt2"]=["town",2];
kzMotive["stadt3"]=["town",3];
kzMotive["stadt4"]=["town",4];
kzMotive["stadt5"]=["town",5];
kzMotive["stadt6"]=["town",6];
kzMotive["stadt7"]=["town",7];
kzMotive["stadt8"]=["town",8];
kzMotive["stadt9"]=["town",9];
kzMotive["stadt10"]=["town",10];
kzMotive["stadt11"]=["town",11];
kzMotive["stadt12"]=["town",12];
kzMotive["stadt13"]=["town",13];
kzMotive["stadt14"]=["town",14];
kzMotive["stadt15"]=["town",15];
kzMotive["stadt16"]=["town",16];
kzMotive["stadt17"]=["town",17];
kzMotive["stadt18"]=["town",18];
kzMotive["stadt19"]=["town",19];
kzMotive["stadt20"]=["c1",0];
kzMotive["stadt21"]=["c1",1];
kzMotive["stadt22"]=["c1",2];
kzMotive["stadt23"]=["c1",3];
const QPICON=true,QPIC={F45v:"q-vorstoss",F21h:"q-haus",F51h:"q-hansetag",L48b:"q-sund",L48c:"q-messe",L45b:"q-werft",F99b:"q-runde",F40r:"q-raub",F70g:"q-geleit",F99c:"q-armada",L30i:"q-informant",F30w:"q-wette",F30m:"q-monopol",F48s:"q-spekulant",F86w:"q-schiffbruch",F95b:"q-blockade",F20e:"q-erbe",F55h:"q-hunger",F60v:"q-verrat",F67p:"q-pest",F97d:"q-hunger",F99k:"q-koenig"},qpic=id=>{const f=QPICON&&QPIC[id];if(!f&&QPICON)return kzBild(id);return f?`<img class="qpic" src="img/quests/${f}.webp" alt="" width="1200" height="800" loading="lazy">`:""};
// Aufgaben des Lernteils lassen sich überall überspringen, wo sie auftauchen. Der Knopf öffnet das Fenster „Kurz erklärt“ (lernui.js)
const carWegBtn=id=>carLern(id)&&S.car.done[id]==null?`<button data-carweg="${id}">Überspringen</button>`:"";
function carCard(id,how){const m=CARM[id],w=carWho(m),c=S.car,run=c.act[id];
 const btn=how==="act"&&m.choice?m.choice.map(([l],k)=>`<button class="${k?"":"go"}" data-carch="${id}:${k}">${l}</button>`).join(""):how==="act"?`${m.sel||m.town!=null?`<button data-carshow="${id}">Zeig mir</button>`:""}${m.fix?"":`<button data-carx="${id}">Später</button>`}`
  :how==="offer"?`<button class="go" data-carok="${id}">Annehmen</button>${m.fix?"":`<button data-carx="${id}">Später</button>`}`
  :how==="pop"&&!m.fix?`<button data-carx="${id}">Später</button>`:how==="side"&&(m.sel||m.town!=null)?`<button data-carshow="${id}">Zeig mir</button>`:"",weg=carWegBtn(id);
 return dv(`${how==="pop"||how==="offer"?qpic(id):""}<div class="carcard${m.opt?" side":""}">${carFace(w)}<div><small>${m.opt?"Vertiefung · ":""}Kapitel ${m.kap}: ${CARKAP[m.kap]}</small><h4>${m.ti}</h4>${run&&T[run.origin]?`<small>Ausgangspunkt · ${T[run.origin][0]}</small>`:""}<p class="carwho"><b>${w[0]}</b> · ${w[1]}</p><p>„${m.tx}“</p><ul class="cargoal">${carGoals(id)}</ul><details class="carhi"><summary>Tipp</summary>${m.hi}</details>${m.choice?"<small>Entscheide dich, der Lohn hängt vom Weg ab.</small>":`<small>Lohn: ${carPayText(m)}${m.frist?run?` · bis ${dstr(run.t+frist(m.frist))}`:` · ${frist(m.frist)} Tage Zeit`:""}</small>`}${run&&(how==="act"||how==="side")?`<button data-carpin="${id}" aria-pressed="${carTracked().includes(id)}">${carTracked().includes(id)?"Aus Übersicht entfernen":carTracked().length>=CARSHOW?"Auf dem letzten Platz anzeigen":"In Übersicht anzeigen"}</button>`:""}${btn||weg?`<div class="row">${btn}${weg}</div>`:""}</div></div>`)}
// Kurzform im Kontorbuch: Titel und nächstes Ziel, antippen klappt die ganze Karte auf (gemerkt in carOpenId)
let carOpenId=null;
function carMini(id,how){const m=CARM[id],w=carWho(m),p=carProg(id),g=p.find(x=>x[0]<x[1])||p[p.length-1]||[0,1,"Entscheide dich"];
 return dv(`<details class="carmini" data-id="${id}" ${carOpenId===id?"open":""}><summary><img class="carface" src="${carSrc(w)}" alt="" width="34" height="34"><span><b>${m.ti}</b><small>${g[2]}${g[1]>1?` ${f(Math.min(g[0],g[1]))}/${f(g[1])}`:""}</small></span>${how==="offer"?"<i>Annehmen</i>":p.length?`<i>✓ ${p.filter(([v,n])=>v>=n).length}/${p.length}</i>`:""}${how!=="offer"&&p.length>1?`<span class="cargoal preview">${carGoals(id).replaceAll("<li","<span").replaceAll("</li>","</span>")}</span>`:""}</summary>${carCard(id,how)}</details>`)}
addEventListener("toggle",e=>{const d=e.target;if(d.classList?.contains("carmini"))carOpenId=d.open?d.dataset.id:carOpenId===d.dataset.id?null:carOpenId},true);
// Reiter „Karriere“ im Kontorbuch
// Kapitel 9 freiwillig: Mette fragt
const carDarkAsk=()=>`<div class="carcard">${carFace(CARF.mette)}<p><b>${CARF.mette[0]}</b>, ${CARF.mette[1]}: „Willst du auch die dunkle Seite lernen? Kapern, Klagen, Ächtung. Wer das kennt, wird nicht so leicht übers Ohr gehauen.“</p></div><div class="row"><button data-cardark="0">Nein, lieber nicht</button><button class="go" data-cardark="1">Ja, zeig es mir</button></div>`;
const carLehr=()=>`<div class="carbrief"><b>Lehrbrief</b><p>Die Hanse bezeugt: Im Haus Valk führt wieder jemand das Kontor, der das Handwerk des Kaufmanns gelernt hat, von der ersten Fahrt bis vor den Eldermann.</p><small>Ausgestellt in ${T[HOME][0]}</small></div>`;
function carTab(){const c=S.car;if(!c)return`<p>Dieses Spiel läuft ohne Karriere.</p>${carOpt()}`;const ids=carMain(),side=carSide();
 const kaps=CARKAP.slice(1).map((n,i)=>{const k=i+1,all=CAR.filter(m=>m.kap===k&&!m.opt),d=all.filter(m=>c.done[m.id]).length;return`<li class="${all.length&&d===all.length?"ok":""}"><span>${k}. ${n}</span><b>${all.length?`${d}/${all.length}`:"bald"}</b></li>`}).join("");
 const learnt=Object.keys(CARLEARN).filter(k=>c.kap[k]).map(k=>`<details><summary>Kapitel ${k}: ${CARKAP[k]}</summary><ul class="help">${CARLEARN[k].map(x=>`<li>${dv(x)}</li>`).join("")}</ul></details>`).join("");
 return`${!c.quick&&!c.kap[2]&&!c.done.L22&&S.jobs.length<4&&present(CAREER_HOME)&&!carMain().some(id=>CARM[id].kap>2)?'<button data-briefstart>Kurzstart · Kapitel 1 und 2 durch eine Salzfahrt ersetzen</button>':""}${taleJournal()}${gvMinis()}<h3>Deine Aufgaben (${ids.length} von ${CARSLOTS})</h3>${ids.length?ids.map(x=>carMini(x,"act")).join(""):`<p>${c.offer.length?"Gerade keine Aufgabe angenommen.":c.shelf.length?"Gerade keine Aufgabe. In der Mappe liegt noch etwas.":carWannTx()}</p>`}
 ${c.offer.length?`<h3>Neu angeboten</h3>${c.offer.map(x=>carMini(x,"offer")).join("")}`:""}${carLernOffen().length?`<button class="wide" data-lernbuch="0">Lernteil nachlesen oder überspringen</button>`:""}${carPostList()}${traitList()}
 ${side.length?`<details class="carside" ${side.includes(carOpenId)?"open":""}><summary>Nebenbei: ${side.length} Vertiefung${side.length>1?"en":""}</summary><p><small>Laufen von selbst mit, ohne einen Platz zu belegen. Lohn gibt es, sobald du es nebenbei schaffst.</small></p>${side.map(x=>carMini(x,"side")).join("")}</details>`:""}
 <h3>Mappe im Rathaus von ${T[HOME][0]}</h3>${c.shelf.length?`<ul class="carmap">${c.shelf.map(x=>`<li><span>${CARM[x].ti}<small>Kapitel ${CARM[x].kap}: ${CARKAP[CARM[x].kap]}</small></span>${carWegBtn(x)||`<button data-cardrop="${x}">Ablehnen</button>`}</li>`).join("")}</ul><small>Wieder aufnehmen im Rathaus von ${T[HOME][0]}, mit einem Schiff im Hafen oder einem Kontor.${c.shelf.some(x=>!carLern(x))?" Ablehnen streicht eine Aufgabe für immer.":""}</small>`:`<small>Leer. Was du auf später legst, hebt der Stadtschreiber dort auf, bis du es erledigst oder ablehnst.</small>`}
 ${c.kap[8]&&c.dark==null?`<h3>Eine Frage im Hafen</h3>${carDarkAsk()}`:""}
 ${carBrief()?`<h3>Dein Lehrbrief</h3>${carLehr()}`:""}
 <h3>Kapitel</h3><ul class="carkap">${kaps}</ul>${learnt?`<h3>Das hast du gelernt</h3>${learnt}`:""}
 <div class="row"><button data-carstory="1">Vorgeschichte ansehen</button>${c.dark===0?`<button data-cardark="1">Dunkle Seite lernen</button>`:""}${carBrief()||c.kenn||c.kap[8]?"":`<button data-carskip="2">Nur Übungen überspringen</button>`}</div>`}
// In den Einstellungen und im Reiter: Karriere im laufenden Spiel zuschalten
const carOpt=()=>S.car?"":HOME!==CAREER_HOME?`<h3>Karriere</h3><p>Die Karriere spielt in ${CAREER_CITY}. Mit ${T[HOME][0]} als Heimat gibt es sie nicht, starte dafür ein neues Spiel als Karriere.</p>`:`<h3>Karriere</h3><p>Schalte die Karriere zu: Aufgaben von Leuten aus ${T[HOME][0]}, die dir das Spiel Stück für Stück zeigen. Was du schon kannst, wird abgehakt, ohne Taler und mit halbem Ansehen.</p><div class="row"><button data-carjoin="1">Karriere zuschalten</button></div>`;
// Mappe des Stadtschreibers im Rathaus der Heimatstadt
function carMappe(t){const c=S.car;if(!c||t!==HOME||!c.shelf.length)return"";const here=atTown(HOME);
 return`<h3>Mappe des Stadtschreibers</h3><p><small>${CARF.jost[0]} hebt alles auf, bis du es erledigst oder ablehnst.${here?"":" Abholen nur mit einem Schiff im Hafen oder einem Kontor."}</small></p><ul class="carmap">${c.shelf.map(x=>`<li><span>${CARM[x].ti}<small>Kapitel ${CARM[x].kap}: ${CARKAP[CARM[x].kap]}</small></span><span class="row"><button data-cartake="${x}" ${here?"":"disabled"}>Wieder aufnehmen</button>${carWegBtn(x)||`<button data-cardrop="${x}">Ablehnen</button>`}</span></li>`).join("")}</ul>`}
// Banner über den Schiffen und goldene Hinweise; nach jedem Zeichnen. „!“ zeigt Geschafftes oder neue Angebote
function carDraw(){questDraw();const el=$("car");if(!el)return;for(const x of document.querySelectorAll(".carhint"))x.classList.remove("carhint");const c=S.car;
 const ids=c?carMain():[],bang=!!c&&(c.offer.length>0||c.news.length>0);el.hidden=!c;el.classList.toggle("news",bang);if(el.hidden)return;
 // Schriftrolle unter der Übersicht, mit Abzeichen für Neuigkeiten
 const h=`<svg viewBox="0 0 56 56" width="51" height="51" aria-hidden="true">
 <path d="M12 9h30q7 0 6 9h-8v22q0 7-6 7H12q-6 0-5-9h7V15q0-5-2-6Z" fill="#ffdd89" stroke="#975519" stroke-width="2"/>
 <path d="M14 37h17q-1 7 4 9H12q-5 0-5-9h7M41 10v8h7q0-8-7-8Z" fill="#eda943" stroke="#975519" stroke-width="2"/>
 <path d="M20 17h14M20 22h9" stroke="#9d5a28" stroke-width="2.5" stroke-linecap="round"/>
 <path d="m21 29 5 5 10-11" stroke="#155348" fill="none" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>${bang?'<b class="bang">!</b>':""}`;
 el.title=bang?"Aufgaben · Neuigkeiten":"Aufgaben";el.setAttribute("aria-label",el.title);
 put(el,h);for(const x of ids){const s=CARM[x].sel;if(s)for(const e of document.querySelectorAll(s))e.classList.add("carhint")}}
// Goldener Ring um Städte, in die eine angenommene Aufgabe führt (nach paint)
function carRing(now){taleRings();if(cityOn>=0)return;const targets=S.jobs.filter(j=>j.type==="lief").map(dest);const ts=[...new Set([...targets,...carMain().map(x=>CARM[x].town).filter(t=>t!=null)])];if(!ts.length)return;
 const ctx=cv.getContext("2d"),r=cv.width/V.w,k=calm.matches?0:(now||0)/350;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.strokeStyle="#f0b429";ctx.lineWidth=3*r;ctx.globalAlpha=.6+.3*Math.sin(k);
 for(const t of ts){ctx.strokeStyle=targets.includes(t)?"#54ffdf":"#f0b429";ctx.beginPath();ctx.arc((T[t][1]-V.x)*V.z*r,(T[t][2]-V.y)*V.z*r,(19+3*Math.sin(k))*r,0,6.283);ctx.stroke()}ctx.restore()}
const carDlgFree=()=>!war&&!enc.length&&!DONE.length&&!$("fin").open&&!$("enc").open&&!$("dlg").open&&!$("ask").open;
// Fenster auf Antippen des Banners (oder beim Start): Geschafftes, gelernte Kapitel, neue Angebote
function carNews(start){const c=S.car,d=$("fin");if(!c||d.open)return;const ne=c.news.slice();let h="";if(ne.length)cmd("gelesen",["aufgaben",ne.length]);
 if(start)h+=`<button class="go" id="quickStart">Kurzstart · 10 Salz nach Rostock</button><p>Eine Handelsfahrt ersetzt Kapitel 1 und 2. Für den ausführlichen Einstieg unten „Los geht’s“ wählen.</p><h2>${CARF.wessel[0]} wartet am Kai</h2><div class="carcard">${carFace(CARF.wessel)}<p>„Dein Vater hätte gewollt, dass du weitermachst. Ich zeig dir, wie es geht. Immer nur drei Dinge auf einmal, mehr behält keiner. Die anderen im Hafen helfen auch, du wirst sehen.“</p></div>`;
 for(const e of ne)if(e.join!=null)h+=`<h2>Karriere zugeschaltet</h2><p>${e.join} Aufgaben sind schon abgehakt, weil du das längst kannst. Dafür gibt es halbes Ansehen, aber keine Taler.</p>`;
 const dn=ne.filter(e=>e.done&&CARM[e.done]);
 if(dn.length)h+=`<h2>Geschafft!</h2><ul class="cardone">${dn.map(e=>{const m=CARM[e.done],w=carWho(m);return`<li><b>✓ ${m.ti}${m.opt?" (Vertiefung)":""}</b><ul class="cargoal">${carGoals(m.id)}</ul><small>${w[0]}: „${CARLINE[(parseInt(m.id.slice(1))||0)%CARLINE.length]}“ Lohn: ${carPayText(m)}</small></li>`}).join("")}</ul>`;
 for(const e of ne)if(e.kap&&CARLEARN[e.kap])h+=`<h3>Kapitel ${e.kap} geschafft: ${CARKAP[e.kap]}</h3><ul class="help">${CARLEARN[e.kap].map(x=>`<li>${dv(x)}</li>`).join("")}</ul>`;
 for(const e of ne)if(e.dark&&S.car.dark==null)h+=`<h3>Eine Frage im Hafen</h3><div id="cardq">${carDarkAsk()}</div>`;
 for(const e of ne)if(e.fail&&CARM[e.fail])h+=`<p>„${CARM[e.fail].ti}“ ist gescheitert. Die Aufgabe ist vorbei.</p>`;
 for(const e of ne)if(e.late&&CARM[e.late])h+=`<p>Zu spät für „${CARM[e.late].ti}“. Sie liegt jetzt in der Mappe im Rathaus von ${T[HOME][0]}, ohne Nachteil.</p>`;
 const offers=()=>S.car.offer.length?`<h3>${start?"Deine ersten Aufgaben":S.car.offer.length>1?"Neue Aufgaben":"Neue Aufgabe"}</h3>${S.car.offer.map(x=>carCard(x,"pop")).join("")}`:dn.length&&!carMain().length?`<p><small>${carWannTx()}</small></p>`:"";
 h+=`<div id="caroff">${offers()}</div><div class="row">${start?`<button data-lernbuch="1">Lernteil überspringen</button>`:`<button id="cartab">Alle Aufgaben</button>`}<button class="go" id="carok"></button></div>`;
 d.innerHTML=`<button class="fx" id="carx" aria-label="Schließen">×</button>`+h;$("carx").onclick=()=>{d.close();save()};const lab=()=>$("carok").textContent=S.car.offer.length?start?"Los geht's":"Annehmen":"Weiter";lab();sfx(S.car.offer.length?"aufgabe":"page",.7);d.showModal();
 d.onclick=e=>{const q=e.target.closest("[data-cardark]");if(q){e.stopPropagation();cmd("carDark",[q.dataset.cardark==="1"]);$("cardq").innerHTML=`<p>${S.car.dark?"Mette nickt: „Gut. Wir sehen uns in der Schenke.“":"Mette zuckt mit den Schultern: „Dann eben nicht. Du weißt, wo du mich findest.“"}</p>`;$("caroff").innerHTML=offers();lab();save();return}
  const neu=()=>{$("caroff").innerHTML=offers();lab()},lw=e.target.closest("[data-carweg],[data-lernbuch]")?.dataset;if(lw){e.stopPropagation();return lw.carweg?lernFenster(lw.carweg,neu):lernBuch(1,null,neu)}
  const b=e.target.closest("[data-carx]");if(b)cmd("carShelve",[b.dataset.carx],ok=>{if(ok){sfx("page",.5);$("caroff").innerHTML=offers();lab();save()}})};
 // Ein verspätetes „close“ vom vorigen Inhalt (z. B. der Geschichte) nicht mitzählen: nur wenn wirklich zu und noch dieses Fenster
 const gen=d._g=(d._g||0)+1;d.addEventListener("close",function h(){if(d._g!==gen||d.open)return;d.removeEventListener("close",h);d.onclick=null;draw(true)});
 if($("quickStart"))$("quickStart").onclick=()=>cmd("quickVoyage",[],ok=>{if(ok){d.close();save();draw(true);open(CAREER_HOME,"markt")}else toast(`Kurzstart nur mit freiem Auftrag in ${CAREER_CITY}.`)});
 $("carok").onclick=()=>{cmd("carAcceptAll");d.close();save()};if($("cartab"))$("cartab").onclick=()=>{d.close();save();book("karriere")};$("carok").focus()}
// Vorgeschichte als Bilderbuch (ohne Bilder nur Text), überspringbar
function carStory(i=0,then){const d=$("fin"),n=CARSTORY.length,[ti,tx]=CARSTORY[i];
 d.innerHTML=`<div class="story${STORYPIC?" pic":""}">${STORYPIC?`<img src="img/geschichte/g${String(CARSTORY[i][2]).padStart(2,"0")}.webp" alt="" width="1200" height="800">`:""}<small>Der letzte Geleitzug · ${i+1} von ${n}</small><h2>${ti}</h2><p>${tx}</p></div><div class="row"><button id="sskip">Überspringen</button>${i?`<button id="sback">Zurück</button>`:""}<button class="go" id="snext">${i<n-1?"Weiter":"Leinen los"}</button></div>`;
 if(!d.open)d.showModal();const end=()=>{d.close();then?.()};
 $("snext").onclick=()=>i<n-1?carStory(i+1,then):end();$("sskip").onclick=end;if($("sback"))$("sback").onclick=()=>carStory(i-1,then);$("snext").focus()}
// Im Spieltakt: prüfen, kurz melden (kein Fenster), beim Start einmal Vorgeschichte und erste Angebote
// Jeder neue Haken wird direkt gespeichert, auch bei angehaltener Spielzeit.
const carChecked=new Map();
// Gelesenes geht als Befehl raus. Beim Gast dauert es einen Augenblick, bis das im Spielstand ankommt, so lange gilt es hier schon als gelesen
const GELESEN=new Map(),neuDa=k=>!(GELESEN.get(k)>performance.now()),gelesen=(was,id)=>{GELESEN.set(was+id,performance.now()+15000);cmd("gelesen",[was,id]);save()};
// Ob etwas geschafft ist, prüft im Mehrspieler nur der Gastgeber (mpPump in net.js). Beim Gast kommt hier die Meldung dazu
let carGem=null;const carNeu=()=>{const n=S.car.news.filter(e=>e.done).map(e=>e.done),neu=carGem?n.filter(id=>!carGem.has(id)):[];carGem=new Set([...carGem||[],...n]);return neu};
let questLast=0;
function carTick(){
 const now=performance.now();if(now-questLast>350){questLast=now;questDraw()}
 const c=S.car;if(!c)return;const gast=mpGuest(),ge=!c.intro&&c.tales?.news?.find(id=>neuDa("geschichte"+id));
 if(ge&&carDlgFree()){
  const[name,tx]=TALE_TEXT[ge];gelesen("geschichte",ge);
  askBox(`<b>${name}</b><br>${tx}`,()=>{openD.add("tales");book("karriere")},"Später","Geschichte öffnen")
 }
 const updates=[];
 const fort=(id,goals)=>{
  const k=id+":"+c.act[id].t,vor=carChecked.get(k),before=vor||0;
  let mask=0,last="";
  goals.forEach(([v,n,label],i)=>{if(v>=n){mask|=1<<i;if(!(before&(1<<i)))last=label}});
  if(mask!==vor){
   carChecked.set(k,mask);
   if(last&&vor!=null)updates.push(`✓ ${last} · ${goals.filter(([v,n])=>v>=n).length}/${goals.length}`)
  }
 };
 const out=gast?carNeu():carStep(fort);if(gast)for(const id of carIds())if(!CARM[id].choice)fort(id,carProg(id));
 if(!out.length&&updates.length){questDraw();save();toast(dv(updates.join(" · ")));if(sheet&&mode==="book"&&tab==="karriere")draw(true)}
 if(out.length){const m=CARM[out[0]];toast(dv(`✓ ${m.opt?"Vertiefung":"Aufgabe"} geschafft: ${m.ti}${out.length>1?` und ${out.length-1} weitere`:""}. {{Tipp|Klick}} auf die Schriftrolle mit !`));{const big=out.some(id=>carTier(CARM[id])>=2)||c.news.some(e=>e.kap);sfx(big?"gross":"mini",big?.9:.6)}save();draw()}
 if(c.intro&&!gast&&carDlgFree()){delete c.intro;save();carStory(0,()=>carNews(true))}}
$("car").onclick=()=>{const c=S.car;if(c&&(c.offer.length||c.news.length))return carNews();sheet&&mode==="book"&&tab==="karriere"?shut():book("karriere")};
// Knöpfe im Blatt (main.js speichert und zeichnet danach)
// Fenster nach jeder Abgabe im Rathaus: was sie gebracht hat (Ergebnis von abErg)
function abFenster(r){const z=v=>(Math.round(v*10)/10).toLocaleString("de-DE"),li=(a,b,c="")=>`<li>${a} <b class="up">${b}</b>${c?`<small>${c}</small>`:""}</li>`,L=[],[pay,rest]=r.job||[];
 if(r.job)L.push(rest?`<li>Teillieferung: noch <b>${f(rest)} ${G[r.g][0]}</b><small>Danach bekommst du ${f(pay)} Taler.</small></li>`:li("Lohn",`+${f(pay)} Taler`,`Liegt als Karte am Rand zum Abholen. Nach ${LOHNT} Tagen kommt er von allein.`));
 for(const[t,d,v]of r.rep)L.push(li(`Ansehen in ${T[t][0]}`,"+"+z(d),`jetzt ${z(v)} von 100`));
 for(const[t,d,v]of r.mer)L.push(li(`Verdienste in ${T[t][0]}`,"+"+z(d),v<MERIT?`jetzt ${z(v)}, für die Wahl zum Bürgermeister brauchst du ${MERIT}`:`jetzt ${z(v)}, genug für die Wahl zum Bürgermeister`));
 for(const[ti,l,v,n]of r.auf)L.push(`<li>Aufgabe „${ti}“ <b class="up">${f(Math.min(v,n))}/${f(n)}</b><small>${l}</small></li>`);
 if(r.sp&&!r.rep.length)L.push(`<li>Kein Ansehen mehr<small>${r.left<.05?`Durch Wohltaten gibt es je Stadt höchstens 10 Ansehen, die hast du in ${T[r.t][0]} schon.`:`Dein Ansehen in ${T[r.t][0]} ist schon ganz oben, oder die Menge war zu klein.`}</small></li>`);
 const g=$("ask");if(g.open)return toast(`${r.n} ${G[r.g][0]} abgegeben.`);
 g.innerHTML=`<h2>${r.job?rest?"Teil abgeliefert":"Auftrag erfüllt":r.sp?"Gespendet":"Abgegeben"}</h2><p>${ico(r.g)} <b>${f(r.n)} ${G[r.g][0]}</b> in ${T[r.t][0]}${r.sp?" gegen den Hungerwinter":""}</p><ul class="skd abf">${L.join("")||"<li>Dafür gab es nichts weiter.</li>"}</ul><div class="row"><button class="go" id="abok">Weiter</button></div>`;
 $("abok").onclick=()=>g.close();g.showModal();$("abok").focus()}
// Ware abgeben (Erbe) und Getreide spenden (Hungerwinter) im Rathaus
function giveBox(t){const c=S.car,rows=[];if(c)for(const id of carIds())for(const g of CARM[id].go)if(g.k==="abgabe"&&g.t===t&&g.g!=null){const done=(c.c[carKey(g)]||0)-(c.act[id].b[carKey(g)]||0),left=Math.max(0,g.x-done),h=haveAt(t,g.g);if(left)rows.push(`<div class="kv"><span>${ico(g.g)} ${G[g.g][0]} abgeben<small>${CARM[id].ti}: noch ${left} · da ${h}</small></span><button data-give="${t}:${g.g}:${Math.min(left,h)}" ${h?"":"disabled"}>Abgeben</button></div>`)}
 if(S.hunger?.ts.includes(t)){const h=haveAt(t,0);rows.push(`<div class="kv"><span>${ico(0)} Getreide spenden<small>Hungerwinter: kein Geld, dafür Ansehen und Verdienste${h?`, für ${h} Fass je +${hungerRep(t,h).toLocaleString("de-DE",{maximumFractionDigits:1})}`:""}. ${civicLeft(t)<.05?"Mehr als 10 Ansehen durch Wohltaten gibt es je Stadt nicht, das hast du schon. ":""}Da: ${h}</small></span><button class="go" data-give="${t}:0:${h}" ${h?"":"disabled"}>Spenden</button></div>`)}
 return rows.length?`<h3>Ware abgeben</h3>${rows.join("")}`:""}
// Der Verräter: Schenke fragt, Kontorbuch beschuldigt
const traitAsk=t=>S.trait?`<h3>Der Verräter</h3><p>${S.trait.clues.length?`Bisher weißt du: ${S.trait.clues.join(" ")}`:"Hier wissen vielleicht Leute etwas."}</p><button class="wide" data-trq="${t}" ${traitWhy(t)?"disabled":""}>Nach dem Verräter fragen (${TRAITPAY} Taler)</button>${traitWhy(t)?`<small>${traitWhy(t)}</small>`:""}`:"";
const traitList=()=>S.trait?`<h3>Der Verräter</h3><p>${S.trait.clues.length?S.trait.clues.join(" "):"Noch keine Hinweise. Frag in den Schenken."}</p>${S.caps.filter(c=>c.ship!=null).map(c=>`<div class="kv"><span>${c.name}<small>${capAge(c)} Jahre · ${CTR[c.tr][0]} · ${S.ships.find(v=>v.id===c.ship)?.name||""}</small></span><button class="danger" data-acc="${c.id}">Beschuldigen</button></div>`).join("")}`:"";
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-give],[data-trq],[data-acc]");if(!b||b.disabled)return;const d=b.dataset;
 if(d.give){const[t,g,n]=d.give.split(":").map(Number);cmd("give",[t,g,n],r=>{if(r){sfx("coin",.5);abFenster(r)}})}
 if(d.trq)cmd("traitClue",[+d.trq],x=>{if(x){sfx("coin",.5);toast(x)}});
 if(d.acc){const c=S.caps.find(x=>x.id===+d.acc);return askBox(`Kapitän <b>${c?.name}</b> des Verrats beschuldigen? Ist er es nicht, verlässt er dich gekränkt.`,()=>cmd("accuse",[+d.acc],r=>{toast(r);save();draw(true)}),"Nein","Beschuldigen")}
 save();draw(true)});
// Aushänge: Vertiefungen, die man vor Ort abholt
function carPosts(t,p){const c=S.car;if(!c?.post)return"";const ids=Object.keys(c.post).filter(id=>c.post[id].t===t&&c.post[id].p===p&&CARM[id]);if(!ids.length)return"";
 return`<h3>📜 Aushang in ${T[t][0]}</h3>${ids.map(id=>{const m=CARM[id],w=carWho(m),why=carPostWhy(id,t);return`${qpic(id)}<div class="carcard side">${carFace(w)}<div><small>Vertiefung · Kapitel ${m.kap}: ${CARKAP[m.kap]}</small><h4>${m.ti}</h4><small>Aushang in ${T[t][0]}</small><p class="carwho"><b>${w[0]}</b> · ${w[1]}</p><p>„${m.tx}“</p><div class="row"><button class="go" data-cpost="${id}" data-cpt="${t}" ${why?"disabled":""}>Annehmen</button>${carWegBtn(id)}</div>${why?`<small>${why}</small>`:""}</div></div>`}).join("")}`}
const carPostList=()=>{const c=S.car,ids=Object.keys(c?.post||{}).filter(id=>CARM[id]);return ids.length?`<h3>Aushänge zum Abholen</h3><ul class="carmap">${ids.map(id=>{const q=c.post[id],m=CARM[id];return`<li><span>${m.ti}<small>${CARF[m.who][0]} · ${PLACEN[q.p]} von ${T[q.t][0]}</small></span>${carWegBtn(id)}</li>`}).join("")}</ul><small>Hinfahren und im Gebäude annehmen. Höchstens ${CARSIDE} Vertiefungen laufen gleichzeitig.</small>`:""};
// Der Vorstoß: Kasten im Markt der Stadt, wo der Konvoi wartet
function vorBox(t){if(!S.vor||S.vor.t!==t)return"";const s=ship(),why=s?vorWhy(s):"Kein Schiff gewählt";return`<div class="carmini vor"><b>⚓ Der Konvoi der Hanse wartet</b><p>Zwei Händler wollen durch den Sund, draußen lauern die Seewölfe mit drei Schiffen. Nur selbst gesteuert.</p><p class="tip">Tipp: Schick ein schnelles Schiff vor, das zuerst Schaden macht. Beschädigte Schiffe werden langsamer, dann holt der Rest sie ein.</p><button class="go" data-vor="1" ${why?"disabled":""}>Mit dem Konvoi auslaufen</button>${why?`<small>${why}</small>`:""}</div>`}
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-vor]");if(!b||b.disabled)return;const s=ship();if(!s||vorWhy(s))return toast(vorWhy(s));shut();startBattle("vorstoss",s,vorFoe(s))});
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-cpost]");if(!b||b.disabled)return;const id=b.dataset.cpost,t=+b.dataset.cpt;cmd("carPick",[id,t],ok=>{if(ok){toast(`Angenommen: ${CARM[id].ti}`);sfx("page",.6);save();draw(true)}else toast(carPostWhy(id,t))})});
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-carx],[data-carok],[data-cartake],[data-cardrop],[data-carshow],[data-carstory],[data-carjoin],[data-cardark],[data-carskip],[data-carch]");if(!b||b.disabled)return;const d=b.dataset;
 if(d.carjoin){if(!S.car)cmd("carJoin",[],()=>{save();shut();carNews()});return}
 if(d.carstory){shut();return carStory(0)}
 if(!S.car)return;
 const page=r=>{if(r)toast(r);else sfx("page",.6);save();draw(true)};
 if(d.carch){const[id,k]=d.carch.split(":");cmd("carChoose",[id,+k],ok=>{if(ok){sfx("page",.6);save();carTick();draw(true)}});return}
 if(d.cardark){cmd("carDark",[d.cardark==="1"],()=>{sfx("page",.6);save();draw(true);if(S.car.offer.length)carNews()});return}
 if(d.carskip==="2"){askBox(`Alle Übungen aus Kapitel 1 bis 8 abhaken?<br><small>Für alle, die das Spiel schon kennen. Die echten Ziele bleiben: erster Gewinn, Kontor, Schiffe, Route, erste Gefechte, Betrieb, Haus und Umbau. Abgehakte Übungen bringen keinen Lohn.</small>`,()=>cmd("carKenner",[],n=>{toast(`${n} Übungen abgehakt.`);save();draw(true)}),"Lieber nicht","Abhaken");return}
 if(d.carx)cmd("carShelve",[d.carx],ok=>{if(ok){sfx("page",.6);save();draw(true)}});
 if(d.carok)cmd("carAccept",[d.carok],page);
 if(d.cardrop){const id=d.cardrop;askBox(`„${CARM[id].ti}“ für immer ablehnen?<br><small>Die Aufgabe ist dann weg, ohne Lohn.</small>`,()=>cmd("carDrop",[id],()=>{save();draw(true)}),"Behalten","Ablehnen")}
 if(d.cartake)cmd("carTake",[d.cartake],page);
 if(d.carshow){const m=CARM[d.carshow];shut();if(m.town!=null){if(cityOn>=0&&cityOn!==m.town)leaveTown();if(cityOn<0)centre({x:T[m.town][1],y:T[m.town][2]})}toast(dv(m.hi))}});

// Offene Schritte auf See und in der Stadt, unabhängig von der Schriftrolle.
// Aufgeklappte Aufgabe in der Übersicht (eine zur Zeit)
let questOpen=null;
/* Goldene Ringe auf der Karte (goalWhy): Warum leuchtet die Stadt? Steht in der Übersicht, im Stadtschild und oben im Markt.
   Ausgeblendetes (×) leuchtet nicht mehr, gemerkt nur in diesem Browser (kz-zielweg) */
let zielWeg=[],zielLast=-1e9,zielM=new Map();try{const a=JSON.parse(localStorage.getItem("kz-zielweg"));if(Array.isArray(a))zielWeg=a}catch{}
const zielKey=k=>bellGame()+"|"+k;
function zielAn(k){if(zielWeg.includes(zielKey(k)))return false;const[a,id]=k.split(":");if(a==="car")return carTracked().includes(id);if(a==="lief")return!S.jobs.find(j=>j.id===+id)?.hiddenQuest;return true}
function zielMap(){const n=performance.now();if(n-zielLast>400){zielLast=n;const M=new Map(),an=new Map();for(const[t,L]of goalWhy()){const l=L.filter(o=>{if(!an.has(o.k))an.set(o.k,zielAn(o.k));return an.get(o.k)});if(l.length)M.set(t,l)}zielM=M}return zielM}
const zielOrte=()=>zielMap().keys();
const zielBox=t=>{const L=zielMap().get(t);return L?`<div class="zielbox">${L.map(o=>dv(`<p><i aria-hidden="true"></i><span><b>${o.ti}</b> <small>${o.art}</small><br>${o.l}</span></p>`)).join("")}</div>`:""};
function zielWegTun(k){zielWeg=[...zielWeg.filter(x=>x!==zielKey(k)),zielKey(k)].slice(-80);try{localStorage.setItem("kz-zielweg",JSON.stringify(zielWeg))}catch{}zielLast=-1e9;questDraw();toast("Ausgeblendet, die Städte leuchten dafür nicht mehr. Die Aufgabe läuft weiter und steht im Kontorbuch.")}
// Zeile der Übersicht, die sich aufklappen lässt. k Kennung, mehr = Inhalt aufgeklappt, ort = Städte, wohin = Knopf ins Kontorbuch
const zielZeile=(k,ti,kurz,mehr,ort,wohin)=>{const auf=questOpen===k;return dv(`<div class="questRow${auf?" auf":""}"><button data-qauf="${k}" aria-expanded="${auf}"><b><i aria-hidden="true">${auf?"▾":"▸"}</i> ${ti}</b><span>${kurz}</span></button>${auf?`<div class="qmehr">${mehr()}${ort.length?`<div class="row">${ort.slice(0,8).map(t=>`<button data-zielort="${t}" aria-label="${T[t][0]} auf der Karte zeigen">${T[t][0]}</button>`).join("")}</div>`:""}<button data-zielbuch="${k}">${wohin}</button></div>`:""}<button data-zielweg="${k}" aria-label="Ausblenden: ${ti}" title="Ausblenden, Städte leuchten nicht mehr">×</button></div>`)};
// Aufgaben, die Städte leuchten lassen und nicht schon als Lieferung oder Karriereaufgabe in der Übersicht stehen
const istJz=k=>k.startsWith("bit:")&&S.bit.act.some(b=>b.jz&&"bit:"+b.id===k);
function zielRows(){const A=new Map();for(const[t,L]of zielMap())for(const o of L){if(/^(car|lief|tale|gv|preis|zwei|gel|koe|reg|nac):/.test(o.k)||istJz(o.k))continue;const a=A.get(o.k)||{...o,ts:[],ls:new Set()};if(!a.ts.includes(t))a.ts.push(t);a.ls.add(o.l);A.set(o.k,a)}
 return[...A.values()].map(o=>{const b=o.k.startsWith("bit:")&&S.bit.act.find(x=>"bit:"+x.id===o.k);return zielZeile(o.k,o.ti,`${o.art}: ${[...o.ls].join(", ")}`,()=>b?`<p>„${b.tx}“</p><small>Lohn: ${bitPayText(b)} · bis ${dstr(b.due)}</small>`:"",o.ts,"Im Kontorbuch öffnen")}).join("")}
// Angenommene Großvorhaben: in der Übersicht unter der eigenen Überschrift „Großvorhaben“ und im Reiter Karriere, jeweils mit dem nächsten offenen Ziel
const gvNext=a=>{const L=gvGoals(a),o=L.find(x=>x.h<x.x)||L[L.length-1];return[o.l,Math.min(o.h,o.x),o.x]};
const gvLohn=a=>`${S.nests.filter(n=>n.gv===a.id).map(n=>`<p><small><b>${n.name}:</b> ${nestWo(n)}.</small></p>`).join("")}<small>Lohn: ${gvPayText(gvDef(a.id))} · bis ${dstr(a.end)}</small>`;
function gvRows(){let weg=0;const o=[];for(const a of S.gv?.act||[]){const k="gv:"+a.id;if(zielWeg.includes(zielKey(k))){weg++;continue}const[l,h,x]=gvNext(a);
  o.push(zielZeile(k,gvTi(gvDef(a.id),a),`Großvorhaben: ${l} <strong>${f(h)}/${f(x)}</strong>`,()=>gvUl(a)+gvLohn(a),a.t!=null?[a.t]:[],"Im Kontorbuch öffnen"))}
 return o.join("")+(weg?`<button data-zielalle>Ausgeblendete zeigen (${weg})</button>`:"")}
function gvMinis(){const L=S.gv?.act||[];return L.length?`<h3>Deine Großvorhaben (${L.length})</h3>${L.map(a=>{const g=gvDef(a.id),p=gvGoals(a),[l,h,x]=gvNext(a),id="gv:"+a.id;
 return dv(`<details class="carmini" data-id="${id}" ${carOpenId===id?"open":""}><summary><img class="carface" src="img/dinge/${GVPIC[a.id]||"urkunde"}.webp" alt="" width="34" height="34"><span><b>${gvTi(g,a)}</b><small>${l} ${f(h)}/${f(x)}</small></span><i>✓ ${p.filter(o=>o.h>=o.x).length}/${p.length}</i></summary><p>${g.tx(a)}</p>${gvUl(a)}${gvLohn(a)}</details>`)}).join("")}`:""}
// Geschichten: laufende Geschichten und Aufgaben der Jahreszeit, darunter was noch wartet
const taleWegHtml=(id,r)=>`<ol class="weg">${taleWeg(id,r).map(([z,l])=>`<li class="${z}">${z==="ok"?"✓":z?"➤":"○"} ${l}</li>`).join("")}</ol>`;
function storyRows(){let weg=0;const an=k=>{const a=!zielWeg.includes(zielKey(k));if(!a)weg++;return a},o=[];
 for(const[id,r]of taleLauf()){const k="tale:"+id,m=TALES[id],q=taleStep(id,r);if(!an(k))continue;const n=q.key?` <strong>${taleCount(r,q)}/${q.n}</strong>`:"";
  o.push(zielZeile(k,TALE_TEXT[id][0],taleSatz(q)+n,()=>`${taleWegHtml(id,r)}<p>${TALE_TEXT[id][1]}</p><small>${[m.reward?`Lohn: ${f(taleLohn(m))} Taler`:"",m.j?`${m.j} Meisterbrief${m.j>1?"e":""}`:"",m.limit?`bis ${dstr(r.start+m.limit)}`:"ohne Frist"].filter(Boolean).join(" · ")}</small>`,q.t!=null?[q.t]:[],"Geschichte öffnen"))}
 for(const b of S.bit?.act||[])if(b.jz){const k="bit:"+b.id;if(!an(k))continue;const g=b.go[0];
  o.push(zielZeile(k,b.ti,`${g.l}${g.x>1?` <strong>${f(Math.min(bitHave(g),g.x))}/${f(g.x)}</strong>`:""}`,()=>`<p>„${b.tx}“</p>${jzWie(b).map(x=>`<p>${x}</p>`).join("")}<small>Lohn: ${bitPayText(b)} · bis ${dstr(b.due)}. Freiwillig, läuft von selbst mit.</small>`,(g.ts||[]),"Im Kontorbuch öffnen"))}
 if(S.car){const n=taleOffen().length;if(n&&o.length<TALEMAX&&an("bereit:"+n))o.push(`<div class="questRow"><button data-zielbuch="tale:"><b>${n>1?n+" Geschichten warten":"Eine Geschichte wartet"}</b>Ansehen und beginnen</button><button data-zielweg="bereit:${n}" aria-label="Hinweis ausblenden">×</button></div>`)}
 return o.slice(0,TALEMAX).join("")+(weg?`<button data-zielalle>Ausgeblendete zeigen (${weg})</button>`:"")}
function questDraw(){
 const jobs=S.jobs.filter(j=>j.type==="lief"&&!j.hiddenQuest),box=$("quests");
 const ids=carTracked().filter(id=>id!=="L22"||!S.jobs.some(j=>j.type==="lief"));
 const repairs=S.ships.filter(s=>s.trackHull&&s.hp<=40&&s.work?.w!=="repair").slice(0,CARSHOW);
 const tasks=repairs.map(s=>`<div class="questRow"><button data-yardship="${s.id}"><b>Reparatur · ${s.name} · ${Math.round(s.hp)} %</b>${s.prise?.f&&s.to>=0?`Prise, unterwegs nach ${T[s.to][0]}`:s.at<0?"Hafen anlaufen":s.route?"Route prüfen":"Werft öffnen und reparieren"}</button><button data-quest-hide="repair" data-hideyard="${s.id}" aria-label="Reparatur ausblenden">×</button></div>`).join("");
 const letters=openLetters().filter(i=>!S.letters[i].hidden).slice(0,CARSHOW-repairs.length);
 const notes=letters.map(i=>{
  const {l,t,g,left,take,count,fleet}=letterStep(i);
  const step=left?(take?`Rathaus ${T[t][0]} · ${take} abgeben`:`${left} ${G[g][0]} nach ${T[t][0]}`):fleet<count?`London · ${fleet}/${count} Schiffe ab 80 %`:"Flotte im Rathaus vorzeigen";
  return `<div class="questRow"><button data-note="${i}"><b>${l.title}</b>${step}</button><button data-hidenote="${i}" aria-label="Brief ausblenden">×</button></div>`
 }).join("");
 const deliveries=jobs.slice(0,CARSHOW-repairs.length-letters.length).map(j=>{
  const t=dest(j),local=sum(deliverySources(t).map(x=>x.hold[j.g])),have=sum(S.ships.map(x=>x.hold[j.g]))+(S.kon[t]?.hold[j.g]||0);
  const step=j.bulk&&local>0&&local<j.n?"Teillieferung im Rathaus abgeben":local>=j.n?"Rathaus öffnen und abliefern":have>=j.n?`Roten Punkt von ${T[t][0]} wählen`:`Hol noch ${j.n-have} ${G[j.g][0]} aus einer anderen Stadt`;
  return `<div class="questRow"><button data-delivery="${j.id}"><b>${jobText(j)}</b>${step} · ${due(j.due)}</button><button data-quest-hide="delivery" data-hidejob="${j.id}" aria-label="Lieferung ausblenden">×</button></div>`
 }).join("");
 const flot=flotRows()+spurRows(),ziele=flot+duellRows()+gelRows()+rennRows()+zwRows()+preisRows()+zielRows(),gross=gvRows(),story=storyRows(),leer=!notes&&!ziele&&!deliveries&&!repairs.length&&(!S.car||!Object.keys(S.car.act).length);
 const nix=leer&&!story&&!gross,rows=nix?"":tasks+notes+deliveries+ids.slice(0,Math.max(0,CARSHOW-repairs.length-letters.length-jobs.length)).map(id=>{
  const [step,v,n]=carNext(id);
  const m=CARM[id],o=questOpen===id;
  return dv(`<div class="questRow${o?" auf":""}"><button data-qauf="${id}" aria-expanded="${o}"><b><i aria-hidden="true">${o?"▾":"▸"}</i> ${m.ti}</b><span>${step}${n>1?` <strong>${f(v)}/${f(n)}</strong>`:""}</span></button>${o?`<div class="qmehr"><ul class="cargoal">${carGoals(id)}</ul><p>${m.hi}</p>${m.choice?"":`<small>Lohn: ${carPayText(m)}${m.frist?` · bis ${dstr(S.car.act[id].t+frist(m.frist))}`:""}</small>`}<div class="row"><button data-quest="${id}">Ganze Aufgabe öffnen</button>${carWegBtn(id)}</div></div>`:""}<button data-quest-hide="${id}" aria-label="Aufgabe ausblenden: ${CARM[id].ti}" title="Ausblenden">×</button></div>`)
 }).join("")+(ids.length+repairs.length+letters.length+jobs.length<CARSHOW&&S.car&&Object.keys(S.car.act).length>ids.length?'<button data-quest-add>＋ Aufgabe auswählen</button>':"")+ziele;
 qLasche(nix?null:rows+story+gross,!!(repairs.length||flot));
 box.hidden=nix||!ladeAuf("q");
 if(box.hidden)return;
 // Am Handy zeigt die Lade immer nur einen Teil
 if(HANDYQ.matches){const da={quest:!leer,story:!!story,big:!!gross},an=da[LADE.t]?LADE.t:QTEIL.find(n=>da[n]);for(const n of QTEIL)qAuf(n,n===an)}
 for(const[a,b,x]of[["questToggle","questRows",leer],["storyToggle","storyRows",!story],["bigToggle","bigRows",!gross]])$(a).style.display=$(b).style.display=x?"none":"";
 put($("storyRows"),story);put($("bigRows"),gross);
 put($("questRows"),rows)
}
/* Die Liste hat drei Teile. Am PC klappt jeder für sich auf und zu (Geschichten und Großvorhaben gemerkt in kz-gesch, kz-gross).
   Am Handy steckt sie in der Lade am linken Rand (LADE in state.js): zu bleibt nur die Lasche #qtab, auf sind die drei Überschriften Reiter */
const QTEIL=["quest","story","big"],QMERK={story:"kz-gesch",big:"kz-gross"},qAuf=(n,an)=>{$(n+"Rows").hidden=!an;$(n+"Toggle").setAttribute("aria-expanded",String(an))};
function qStand(){if(HANDYQ.matches)return;for(const n of QTEIL){let g=null;if(QMERK[n])try{g=localStorage.getItem(QMERK[n])}catch{}qAuf(n,g!=="0")}}
for(const n of QTEIL)$(n+"Toggle").onclick=()=>{if(war)return;if(HANDYQ.matches){ladeSetz("t",n);return questDraw()}const an=$(n+"Rows").hidden;qAuf(n,an);if(QMERK[n])try{localStorage.setItem(QMERK[n],an?"1":"0")}catch{}};
qStand();HANDYQ.addEventListener?.("change",()=>{qStand();questDraw();questPlatz()});
// Lasche mit der Zahl der Einträge: golden, wenn seit dem letzten Hinschauen etwas dazukam, rot, wenn es eilt (Rumpf, Piratenflotte)
let qSeen=null,qSpiel="";
function qLasche(html,eilt){const b=$("qtab"),weg=!html||!!war||!HANDYQ.matches;if(b.hidden!==weg)b.hidden=weg;if(weg)return;
 const an=ladeAuf("q"),k=[...html.matchAll(/class="questRow[^>]*><button data-[a-z]+="([^"]*)"/g)].map(m=>m[1]),sp=bellGame();if(sp!==qSpiel||an||!qSeen){qSpiel=sp;qSeen=new Set(k)}
 put(b,`<i class="${eilt?"rot":k.some(x=>!qSeen.has(x))?"neu":""}">${k.length}</i><span>Aufgaben</span>`);b.setAttribute("aria-expanded",String(an));b.setAttribute("aria-label",`Aufgaben und Geschichten (${k.length}) ${an?"wegklappen":"aufklappen"}`)}
$("qtab").onclick=()=>{if(war)return;ladeSetz("q",ladeAuf("q")?0:1);sfx("page",.4);questDraw();questPlatz()};
$("storyRows").onclick=$("bigRows").onclick=e=>$("questRows").onclick(e);
$("questRows").onclick=e=>{
 if(e.target.closest("[data-zielalle]")){const p=zielKey("");zielWeg=zielWeg.filter(x=>!x.startsWith(p));try{localStorage.setItem("kz-zielweg",JSON.stringify(zielWeg))}catch{}zielLast=-1e9;return questDraw()}
 const note=e.target.closest("[data-note],[data-hidenote]")?.dataset;
 if(note){
  const step=letterStep(+(note.note??note.hidenote));if(!step)return;
  if(note.hidenote!=null){cmd("ausblenden",["brief",+note.hidenote],()=>{save();questDraw()});return}
  if(cityOn!==step.t)enterTown(step.t);open(step.t,"rathaus");return
 }
 const order=e.target.closest("[data-delivery],[data-hidejob]")?.dataset;
 if(order){
  const j=S.jobs.find(o=>o.id===+(order.delivery??order.hidejob));if(!j)return;
  if(order.hidejob!=null){cmd("ausblenden",["lief",j.id],()=>{save();questDraw()});return}
  const t=dest(j);
  if(deliverySources(t).length){if(cityOn!==t)enterTown(t);open(t,"rathaus")}
  else if(ship().at>=0&&ship().hold[j.g]<j.n)open(ship().at,"markt");
  else{if(cityOn>=0)leaveTown();shut();centre({x:T[t][1],y:T[t][2]});toast("Zum Segeln den roten Punkt von "+T[t][0]+" wählen.")}
  return
 }
 const action=e.target.closest("[data-yardship],[data-hideyard]")?.dataset;
 if(action){
  const s=byId(action.yardship??action.hideyard);if(!s)return;
  if(action.hideyard!=null){cmd("ausblenden",["rumpf",s.id],()=>{save();questDraw()});return}
  cur=S.ships.indexOf(s);
  if(s.at>=0&&!s.route){if(cityOn!==s.at)enterTown(s.at);open(s.at,"werft")}
  else{if(cityOn>=0)leaveTown();centre(pos(s));open(-1,s.route?"route":"ladung")}
  return
 }
 const zd=e.target.closest("[data-zielweg],[data-zielort],[data-zielbuch]")?.dataset;
 if(zd){
  if(zd.zielweg)zielWegTun(zd.zielweg);
  else if(zd.zielort){if(cityOn>=0)leaveTown();shut();centre({x:T[+zd.zielort][1],y:T[+zd.zielort][2]})}
  else book(zd.zielbuch.startsWith("tale:")?"karriere":"lage",zd.zielbuch.startsWith("gv:"));
  return
 }
 const hide=e.target.closest("[data-quest-hide]")?.dataset.questHide;
 if(hide){
  if(carTracked().includes(hide))cmd("carPin",[hide],()=>{save();draw(true)})
  return
 }
 const lw=e.target.closest("[data-carweg]")?.dataset.carweg;if(lw)return lernFenster(lw);
 const auf=e.target.closest("[data-qauf]")?.dataset.qauf;if(auf){questOpen=questOpen===auf?null:auf;questDraw();if(questOpen)$("quests").querySelector(".auf")?.scrollIntoView({block:"nearest"});return}
 if(e.target.closest("[data-quest-add]"))return book("karriere");
 const id=e.target.closest("[data-quest]")?.dataset.quest;
 if(!S.car?.act[id])return;
 carOpenId=id;book("karriere");
 const card=$("body").querySelector(`.carmini[data-id="${id}"]`);
 if(card){
  const side=card.closest(".carside");
  if(side)side.open=true;
  card.open=true;card.scrollIntoView({block:"nearest"});document.documentElement.scrollLeft=document.documentElement.scrollTop=document.body.scrollTop=document.body.scrollLeft=0
 }
};
$("body").addEventListener("click",e=>{
 const id=e.target.closest("[data-carpin]")?.dataset.carpin;
 if(!id||!S.car?.act[id])return;
 cmd("carPin",[id],ok=>{if(!ok)return;
 carOpenId=id;save();draw(true);
 toast(carTracked().includes(id)?"In der Übersicht":"Aus der Übersicht entfernt · Aufgabe bleibt aktiv")})
});
// Die Übersicht ist frei skalierbar. In der Stadt steht oben die Stadtleiste.
function questPlatz(){
 const town=cityOn>=0,mini=$("minibox").getBoundingClientRect();
 const short=innerHeight<=500;
 const miniOn=$("mini").offsetWidth>0;
 let top=Math.ceil((town?$("tbar").getBoundingClientRect().bottom:miniOn&&!short?mini.bottom:$("purse").getBoundingClientRect().bottom)+8);
 const mb=document.getElementById("mpbar");
 if(!town&&mb&&!mb.hidden)top=Math.max(top,Math.ceil(mb.getBoundingClientRect().bottom+8));
 // Wind sitzt rund unten rechts, knapp über Flottenleiste oder Seekarten-Knopf.
 const dk=$("dock").getBoundingClientRect(),tl=$("tleave").getBoundingClientRect();
 const low=Math.min(innerHeight,dk.height?dk.top:innerHeight,town&&tl.height&&tl.left>innerWidth/2?tl.top:innerHeight);
 document.body.style.setProperty("--windB",Math.max(8,innerHeight-low+6)+"px");
 const end=town&&!short&&mini.width?mini.top:$("dock").getBoundingClientRect().top;
 const box=$("quests");
 box.style.setProperty("--miniRight",mini.right+"px");document.body.style.setProperty("--miniR",mini.right+"px");document.body.style.setProperty("--miniT",mini.top+"px");document.body.style.setProperty("--dockB",(dk.height?innerHeight-dk.top+8:0)+"px");
 if(end-top<100&&!short){
  box.style.top=Math.max(64,end-180)+"px";
  box.style.left=(mini.right+box.offsetWidth+8<innerWidth?mini.right+6:8)+"px"
 }else{
  box.style.left="";
  box.style.top=top+"px";
 }
 box.style.maxHeight=Math.max(96,end-parseFloat(box.style.top)-6)+"px";
 $("qtab").style.top=box.style.top;document.body.style.setProperty("--purseR",Math.ceil($("purse").getBoundingClientRect().right)+"px")
}
const questLayout=new ResizeObserver(questPlatz);
for(const id of ["minibox","tbar","dock","quests","cv","purse"])questLayout.observe($(id));

// Eine Meldung pro Schadensphase, auch für alte Spielstände und freie Partien.
function warnHull(){
 if(!carDlgFree()||S.car?.intro)return;
 const ships=hullAlerts().filter(s=>neuDa("rumpf"+s.id)&&(!MP.on||mpOwner(s)===MP.pl));
 if(!ships.length||document.querySelector("dialog[open]"))return;
 const los=ships.filter(s=>{const L=convLead(s);return!L.route&&!L.work&&!(L.at>=0&&built(L.at,"werft"))&&nahWerft(L)>=0&&!stuck(L)});
 const list=[...ships].sort((a,b)=>a.hp-b.hp).slice(0,6).map(s=>`<b>${s.name} · ${Math.round(s.hp)} %</b>`).join("<br>")+(ships.length>6?`<br>und ${ships.length-6} weitere`:"");
 askBox(`<span class="hullAlert">Zeit für die Werft</span>${list}<br><br>${los.length?`Soll ${los.length>1?"jedes dieser Schiffe":"sie"} die nächste Werft anlaufen?`:"Im Hafen die Werft öffnen und den Rumpf reparieren."} Unter ${NOSAIL} % kann ein Schiff nicht mehr auslaufen.${ships.some(s=>convLead(s).route)?" Schiffe auf einer Route fahren weiter. Zum Reparieren von Hand zuerst die Route beenden.":""}`,()=>{
  if(los.length)cmd("zurWerft",[los.map(s=>s.id)],n=>{if(n?.length)toast(n.map(([a,t])=>`Die ${a} fährt zur Werft nach ${T[t][0]}.`).join(" "));save();draw(true)});
  cmd("rumpfZeigen",[ships.map(s=>s.id)],()=>questDraw());
  if(HANDYQ.matches)ladeSetz("t","quest");else qAuf("quest",true);
  save();questDraw()
 },"Später",los.length?"Zur Werft schicken":"Vormerken");
 for(const s of ships)gelesen("rumpf",s.id)
}

// Suchkreis einer Geschichte auf der Seekarte zeigen
function taleKarte(id){const r=taleBook().runs[id];if(!r)return;const [x,y,z]=taleCircle(id,r);shut();if(cityOn>=0)leaveTown();V.z=Math.min(1.3,Math.max(.25,Math.min(V.w,V.h)/(2.5*z)));centre({x,y});dirty=true}
// Schritt ausführen. Wurde gewürfelt, zeigt ein Fenster den Würfel und was es gebracht hat
function taleTun(id,i,o){cmd("taleAct",[id,i,o],r=>{const w=/^Du würfelst (\d)/.exec(r||"");if(w)wurfBox(id,i,+w[1]);else toast(r);save();draw(true)})}
const WAUGEN=["","4","08","048","0268","02468","035268"];
function wurfBox(id,i,n){const g=$("ask"),auf=n=>Array.from({length:9},(_,k)=>`<i${WAUGEN[n].includes(k)?' class="an"':""}></i>`).join(""),ok=n>=4,r=taleBook().runs[id],spur=TALES[id].point&&r;
 g.innerHTML=`<div class="wurf"><div class="wuerfel rollt" role="img" aria-label="Würfel">${auf(1+n%6)}</div><div id="wurftx" aria-live="polite"><b>Die Würfel rollen …</b><p>Du brauchst mindestens eine 4.</p></div></div><div class="row" id="wurfkn" style="visibility:hidden"><button data-w="zu">${ok?"Weiter":"Aufhören"}</button>${ok?spur?'<button class="go" data-w="karte">Auf der Karte zeigen</button>':"":'<button class="go" data-w="neu">Noch einmal würfeln</button>'}</div>`;
 const D=g.querySelector(".wuerfel"),fertig=()=>{clearInterval(z);if(!D.isConnected)return;D.classList.remove("rollt");D.innerHTML=auf(n);D.setAttribute("aria-label","Gewürfelt: "+n);sfx(ok?"coin":"click",.6);
  $("wurftx").innerHTML=ok?`<b>Eine ${n}! Gewonnen!</b><p>${spur?"Dein Gegenüber rückt mit der Sprache heraus: Der <b>Suchkreis auf der Karte</b> ist jetzt nur noch halb so groß.":"Dein Gegenüber hält Wort."}</p>${r?`<p><small>Als Nächstes: ${taleSatz(taleStep(id,r))}</small></p>`:""}`:`<b>Nur eine ${n}. Verloren.</b><p>Ab einer 4 verrät er dir etwas. Der Versuch kostet nichts.</p>`;$("wurfkn").style.visibility=""};
 let k=0;const z=setInterval(()=>{D.innerHTML=auf(1+(n+ ++k*2+(k>>1))%6);if(k>=9)fertig()},100);
 g.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{const w=b.dataset.w;g.close();if(w==="neu")taleTun(id,i,0);if(w==="karte")taleKarte(id)});
 if(!g.open)g.showModal();if(calm.matches)fertig()}
function taleCard(id,r,local=false){
 const m=TALES[id],[name,intro]=TALE_TEXT[id],q=r&&taleStep(id,r);
 const text=`${kzBild(id)}<b>${name}</b><p>${intro}</p>${m.limit?`<small>${r?due(r.start+m.limit):m.limit+" Tage ab Annahme"}</small>`:""}${m.reward||m.j?`<small>Lohn · ${[m.reward?f(taleLohn(m))+" Taler":"",m.j?m.j+" Meisterbrief"+(m.j>1?"e":""):""].filter(Boolean).join(", ")}</small>`:""}`;
 if(!r)return `<div class="card">${text}<button data-tbegin="${id}">Beginnen</button></div>`;
 const chart=["S24","E1"].includes(id)?taleChart(id,r):"";
 const action=(label,i=0)=>`<button class="go" data-tact="${id}:${r.i}:${i}">${label}</button>`;
 const place=q.t==null?"":T[q.t][0]+" · "+({rathaus:"Rathaus",schenke:"Schenke",bad:"Badehaus",kontor:"Kontor"})[q.place];
 const progress=q.key?taleCount(r,q)+"/"+q.n:q.wait?due(r.since+q.wait):q.sea?r.days+"/"+q.sea+" Tage im Kreis":"";
 const list=(q.cargo||[]).map(([g,n])=>`<div>${ico(g)} ${G[g][0]} · ${r.paid[g]||0}/${n} · hier ${sum(deliverySources(q.t).map(x=>x.hold[g]))}</div>`).join("")+(q.cargo&&(w=>w.length?`<small>${holTipp(w,q.t)}</small>`:"")(q.cargo.filter(([g,n])=>sum(deliverySources(q.t).map(x=>x.hold[g]))<n-(r.paid[g]||0)).map(x=>x[0]))||"");
 return `<section class="card tale">${chart}${local?"<b>"+name+"</b>":text}
 ${taleWegHtml(id,r)}<small>Schritt ${r.i+1}/${m.steps.length} ${r.ship?" · "+(shipOfId(r.ship)?.name||""):""}</small><p><b>${place}</b> ${q.txt} ${progress}</p>${list}
 ${m.point&&(q.sea||id==="E1"||id==="S24")?`<button data-tmap="${id}">Suchkreis zeigen</button>`:""}
 ${q.options?q.options.map(([l,cash,g,rep,t],i)=>action(l+(id==="S21"&&!i?" · −"+f(Math.ceil(sum(S.ships.map(s=>s.crew))*WAGE*30)):"")+(t!=null?" · "+T[t][0]:"")+(cash?" · −"+f(cash):g?" · +"+f(g):"")+(rep?" · Ansehen "+(rep>0?"+":"")+rep:""),i)).join(""):q.key||q.sea||q.wait?"":q.t!=null&&!local?`<button data-tplace="${id}">Zum Gebäude</button>`:action(q.cargo?"Vorhandene Menge abgeben":q.fee?"Bezahlen · "+f(q.fee):q.dice?r.wurf?"Noch einmal würfeln":"Würfeln":"Weiter")}${q.dice&&r.wurf?`<small>Letzter Wurf: ${r.wurf}. Du brauchst mindestens eine 4.</small>`:""}
 </section>`
}
function taleJournal(){
 const b=taleBook(),lauf=taleLauf().map(x=>x[0]),running=lauf.slice(0,TALEMAX),ready=taleOffen(),rest=lauf.length-running.length+Object.keys(TALES).filter(id=>id[0]==="S"&&taleAllowed(id)).length-ready.length;
 return foldDesk("tales","Geschichten · "+running.length+" aktiv · "+ready.length+" bereit",
 running.map(id=>taleCard(id,b.runs[id])).join("")+ready.map(id=>taleCard(id)).join("")+(rest>0?`<p class="ph">Höchstens ${TALEMAX} auf einmal. Sobald du eine geschafft hast, kommt die nächste.</p>`:"")+
 (!running.length&&!ready.length?"<p>Ab dem Rang Händler beginnt in Bergen die Suche nach dem Siegelring. Weitere Geschichten hängen von Jahreszeit, Rang und deinen Entscheidungen ab.</p>":"")+
 b.past.slice(0,3).map(x=>"<small>"+x+"</small>").join("")+
 Object.entries(b.done).map(([id,d])=>`<p>✓ ${TALE_TEXT[id][0]} · ${dstr(d.day)} ${d.log.join(" · ")}</p>`).join(""))
}
function taleAt(t,place){
 return Object.entries(S.car?.tales?.runs||{}).map(([id,r])=>{const q=taleStep(id,r);return q.t===t&&q.place===place?taleCard(id,r,true):""}).join("")
}
$("body").addEventListener("click",e=>{
 if(e.target.closest("[data-briefstart]")){
  askBox("Offene Übungen aus Kapitel 1 und 2 durch die Lieferung nach Rostock ersetzen?",()=>cmd("quickVoyage",[],ok=>{if(ok){save();draw(true);open(CAREER_HOME,"markt")}}),"Zurück","Kurzstart");return
 }
 const d=e.target.closest("[data-tbegin],[data-tact],[data-tmap],[data-tplace]")?.dataset;
 if(!d||!S.car)return;
 if(d.tmap)return taleKarte(d.tmap);
 if(d.tplace){const id=d.tplace,r=taleBook().runs[id];if(!r)return;const q=taleStep(id,r);
  if(cityOn!==q.t)enterTown(q.t);open(q.t,q.place);return}
 openD.add("tales");
 if(d.tbegin)cmd("taleStart",[d.tbegin],()=>{save();draw(true)});
 else{const [id,i,o]=d.tact.split(":");taleTun(id,+i,+o)}
});
function taleRings(){
 if(cityOn>=0)return;
 for(const [id,r] of Object.entries(S.car?.tales?.runs||{})){
  if(id==="S19"&&S.t%1<.5)continue;
  if(!TALES[id].point||!taleStep(id,r).sea&&!["E1","S24"].includes(id))continue;
  const [x,y,z]=taleCircle(id,r),k=cv.width/V.w;
  cx.save();cx.setTransform(k,0,0,k,0,0);cx.beginPath();cx.arc((x-V.x)*V.z,(y-V.y)*V.z,z*V.z,0,2*Math.PI);
  cx.fillStyle="#ffcf4c18";cx.fill();cx.strokeStyle="#ffdc72";cx.setLineDash([6,4]);cx.lineWidth=2;cx.stroke();cx.restore()
 }
}
function taleChart(id,r){
 const [x,y,z]=taleCircle(id,r),left=Math.max(0,Math.min(W-800,x-400)),top=y+480-210;
 const blur=Math.max(0,Math.log2(z/65)*2.5);
 return `<svg class="taleChart" viewBox="${left} ${top} 800 420" aria-label="Kartenausschnitt mit Suchgebiet"><image href="img/map.webp" width="${W}" height="${H+960}" preserveAspectRatio="none" style="filter:blur(${blur}px)"/><circle cx="${x}" cy="${y+480}" r="${Math.min(z,200)}" fill="#ffda6333" stroke="#802e19" stroke-width="5" stroke-dasharray="14 8"/></svg>`
}
