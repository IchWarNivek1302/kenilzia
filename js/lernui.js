/* Lernteil überspringen: das Fenster „Kurz erklärt“ zu einer Aufgabe und die Anleitung mit Bildern (alle Kapitel, auch unter Hilfe).
   Texte in lern.js, Bilder in img/anleitung, Regeln carWeg, carWegKap und carSkip in career.js.
   Beides liegt in #ask, damit es auch über dem Aufgabenfenster (#fin) aufgeht. Solange man liest, steht im Einzelspiel die Zeit */
function lernHalt(g){if(g.open)return;const was=speed;askHalt=1;if(!MP.on)speed=0;g.onclose=()=>{g.onclose=null;askHalt=0;if(!MP.on&&!speed)speed=was;draw(true)}}
const lernTeil=(id,h)=>{const l=LERN[id],li=a=>a.map(x=>`<li>${x}</li>`).join("");return dv(`<section class="lern" data-lid="${id}"><${h}>${l.n}</${h}><img src="img/anleitung/${l.b}.webp" alt="Bild aus dem Spiel: ${l.n}">${l.r?`<ol>${li(l.r)}</ol>`:""}${l.t?`<ul>${li(l.t)}</ul>`:""}</section>`)};
const lernPC=()=>dv("{{|<small>Die Bilder stammen vom Handy. Am PC sitzen manche Knöpfe etwas anders.</small>}}"),lernX=`<button class="fx" data-lzu aria-label="Schließen">×</button>`;
// Eine Aufgabe: kurz erklärt, dann überspringen oder doch selbst machen. danach läuft nach dem Überspringen (das Aufgabenfenster zeigt damit die nächsten)
function lernFenster(id,danach){const g=$("ask"),m=CARM[id];if(!m||!LERN[id]||!S.car||S.car.done[id]!=null)return;const n=carLernOffen().length;lernHalt(g);sfx("page",.6);
 g.innerHTML=`${lernX}<div class="lernf" tabindex="-1" autofocus><small>„${m.ti}“ · Kapitel ${m.kap}</small>${lernTeil(id,"h2")}${lernPC()}</div>
 <div class="row lknopf"><button data-lzu>Selbst machen</button><button class="go" data-lja>Überspringen</button></div>
 <small class="lnote">Übersprungenes bringt keinen Lohn. Nachlesen kannst du alles im Kontorbuch unter Hilfe.</small>${n>1?`<button class="lmehr" data-lbuch>Mehr überspringen (${n} offen)</button>`:""}`;
 g.querySelectorAll("[data-lzu]").forEach(b=>b.onclick=()=>g.close());
 g.querySelector("[data-lja]").onclick=e=>{e.currentTarget.disabled=true;cmd("carWeg",[id],ok=>{g.close();if(ok){sfx("page",.5);toast(`„${m.ti}“ übersprungen.`)}save();danach?.();draw(true)})};
 if(n>1)g.querySelector("[data-lbuch]").onclick=()=>lernBuch(m.kap,null,danach);
 if(!g.open)g.showModal();g.scrollTop=0}
// Die ganze Anleitung, eine Seite je Kapitel. ab = Aufgabe, zu der gleich gerollt wird. Solange noch etwas vom Lernteil offen ist, lässt er sich hier kapitelweise oder ganz überspringen
function lernBuch(k=1,ab,danach){const g=$("ask"),offen=carLernOffen(),hier=carLernOffen(k);lernHalt(g);sfx("page",.5);
 g.innerHTML=`${lernX}<div class="lernf" tabindex="-1" autofocus><h2>Anleitung mit Bildern</h2>${offen.length?`<p>Lies nach, was der Lernteil zeigt. Überspringen kannst du ein Kapitel oder gleich alles, dann ohne Lohn.</p>
 <div class="row lweg">${hier.length?`<button data-lweg="${k}">Kapitel ${k} überspringen<small>${hier.length} Aufgabe${hier.length>1?"n":""}</small></button>`:""}<button class="go" data-lweg="0">Alles überspringen<small>${offen.length} Aufgabe${offen.length>1?"n":""}</small></button></div>`:""}
 <div class="lkap" role="group" aria-label="Kapitel">${CARKAP.slice(1,LERNKAP+1).map((n,i)=>`<button data-lk="${i+1}" aria-pressed="${i+1===k}" aria-label="Kapitel ${i+1}: ${n}">${S.car&&!carLernOffen(i+1).length&&!(i===8&&S.car.dark!==1)?"✓ ":""}${i+1}</button>`).join("")}</div>
 <h3>Kapitel ${k}: ${CARKAP[k]}</h3>${lernPC()}${LERNSEITE(k).map(id=>lernTeil(id,"h4")).join("")}</div>
 <div class="row lknopf">${k>1?`<button data-lk="${k-1}">Zurück</button>`:""}${k<LERNKAP?`<button class="go" data-lk="${k+1}">Weiter: ${CARKAP[k+1]}</button>`:`<button class="go" data-lzu>Fertig</button>`}</div>`;
 g.querySelectorAll("[data-lzu]").forEach(b=>b.onclick=()=>g.close());
 g.querySelectorAll("[data-lk]").forEach(b=>b.onclick=()=>lernBuch(+b.dataset.lk,null,danach));
 // Erst der zweite Druck überspringt wirklich, der erste fragt nur nach
 g.querySelectorAll("[data-lweg]").forEach(b=>b.onclick=()=>{const w=+b.dataset.lweg,n=(w?hier:offen).length;
  if(!b.dataset.sicher){b.dataset.sicher=1;b.classList.add("danger");b.textContent=`Wirklich ${n} Aufgabe${n>1?"n":""} überspringen?`;return}
  b.disabled=true;cmd(w?"carWegKap":"carSkip",w?[w]:[],n=>{sfx("page",.5);save();danach?.();if(w&&carLernOffen().length){toast(`Kapitel ${w} übersprungen.`);lernBuch(Math.min(LERNKAP,w+1),null,danach)}else{g.close();toast("Lernteil übersprungen. Nachlesen kannst du alles unter Hilfe.")}draw(true)})});
 if(!g.open)g.showModal();g.scrollTop=0;
 const z=ab&&g.querySelector(`[data-lid="${ab}"]`);if(z)Promise.all([...g.querySelectorAll(".lern img")].map(i=>i.decode().catch(()=>{}))).then(()=>{if(z.isConnected)z.scrollIntoView({block:"start"})})}
// Knöpfe im Blatt: „Überspringen“ an einer Aufgabe, die Anleitung unter Karriere und Hilfe
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-carweg],[data-lernbuch]");if(!b||b.disabled)return;const d=b.dataset;
 if(d.carweg)lernFenster(d.carweg);else lernBuch(+d.lernbuch||S.car&&CARM[carLernOffen()[0]]?.kap||1,d.ab)});
