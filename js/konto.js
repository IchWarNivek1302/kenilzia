// Konto: mit Name und Passwort anmelden und auf jedem Gerät weiterspielen. Server: /konto (Regeln in werkzeug/konto.mjs).
// Gesichert wird das laufende Einzelspiel im Hintergrund. Welches Spiel im Konto dazugehört, steht in der Spieleliste als g.kl={n Konto,id,nr Stand,h Prüfzahl}.
// Autosave und Hauptspielstand sind getrennt: Von allein wird nur der Autosave überschrieben. Der Hauptspielstand liegt als eigener Eintrag
// im Konto (Kennung `fest(id)`, beginnt mit fe57) und ändert sich nur über „Hauptspielstand sichern“.
// Auf dem Gerät liegen nur Name und Anmeldezeichen (kz-konto), nie das Passwort.
const KO=(()=>{
 const enc=new TextEncoder(),lsg=k=>{try{return localStorage.getItem(k)}catch{return null}},lsw=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
 const url=()=>lsg("kz-konto-server")||(location.protocol==="http:"?location.origin+"/konto":MPRELAY.replace(/^wss/,"https").replace(/\/mp$/,"/konto"));
 let I=null;try{I=JSON.parse(lsg("kz-konto"))}catch{}
 const ich=x=>{I=x;lsw("kz-konto",x&&JSON.stringify(x));zeichen()};
 const gid=()=>{let g=lsg("kz-geraet");if(!g){g=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,"0")).join("");lsw("kz-geraet",g)}return g};
 const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return(a>>>0).toString(36)+(b>>>0).toString(36)};
 const fest=id=>"fe57"+id.slice(4),istFest=s=>s.id.startsWith("fe57");
 const link=g=>I&&g.kl?.n===I.n?g.kl:null,roh=g=>lsg(g.key),leer=o=>!o||!(o.t>=1);
 // Stand beim Laden der Seite, bevor das Spiel ihn auffrischt und neu speichert
 const h0=(()=>{const r=roh(gameAct());return r?hash(r):""})();
 // Wolke an der Kasse: angemeldet und gesichert (Haken) oder gerade nicht (Ausrufezeichen). Abgemeldet und im Mehrspieler keine
 function zeichen(){const e=$("kozei"),da=!!I&&!MP.on,gut=netz&&!klage,sig=da+"|"+gut;if(e._s===sig)return;e._s=sig;e.hidden=!da;$("purse").classList.toggle("mitkonto",da);e.classList.toggle("schlecht",!gut);
  e.innerHTML=`<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M6.5 16.5a5 5 0 0 1-.6-9.96A6.5 6.5 0 0 1 18.3 7.6 4.5 4.5 0 0 1 18 16.5Z"/><path class="ze" d="${gut?"M8.3 11.2l2.7 2.6 4.8-5.2":"M12 6.6v4.4M12 13.6v.3"}"/></svg>`;e.title=gut?"Angemeldet, dein Spiel wird im Konto gesichert":"Angemeldet, aber gerade nicht im Konto gesichert. Auf diesem Gerät ist alles gespeichert";e.setAttribute("aria-label",e.title)}
 let lauf=false,frag=false,netz=true,zuletzt=0,geprueft=0,klage="";

 async function frage(...x){try{return await frage1(...x)}finally{setTimeout(zeichen)}}
 async function frage1(o,daten,weg){
  const kopf=enc.encode(JSON.stringify({name:I?.n,zeichen:I?.z,...o})+"\n"),b=new Blob(daten?[kopf,daten]:[kopf],{type:"text/plain"});let r,u;
  try{r=await fetch(url(),{method:"POST",body:b,cache:"no-store",keepalive:!!weg&&b.size<6e4,signal:AbortSignal.timeout?.(25e3)});u=new Uint8Array(await r.arrayBuffer())}catch{netz=false;return{fehler:"netz"}}
  const i=u.indexOf(10);let a;try{a=JSON.parse(new TextDecoder().decode(u.subarray(0,i)))}catch{netz=false;return{fehler:"netz"}}
  netz=true;if(i+1<u.length)a.daten=u.slice(i+1);
  if(a.fehler==="abgemeldet"&&I){ich(null);toast("Du bist hier nicht mehr angemeldet. Bitte unter Einstellungen neu anmelden.")}
  return a}
 const FEHL={netz:"Der Server antwortet gerade nicht. Versuch es gleich noch mal.",name:"Der Name braucht 3 bis 20 Zeichen: Buchstaben, Ziffern, Leerzeichen, - und _.",vergeben:"Diesen Namen gibt es schon. Nimm einen anderen oder melde dich an.",vielneu:"Gerade wurden zu viele Konten angelegt. Versuch es in einer Stunde wieder.",voll:"Im Konto ist kein Platz mehr. Lösche dort ein altes Spiel.",gross:"Der Spielstand ist zu groß für das Konto.",weg:"Dieser Stand liegt nicht mehr im Konto.",abgemeldet:"Du bist nicht mehr angemeldet."};
 const fehl=(a,falsch="Name oder Passwort stimmt nicht.")=>a.fehler==="falsch"?falsch:a.fehler==="warten"?`Zu viele Versuche. Warte ${a.min} Minuten.`:FEHL[a.fehler]||"Das hat nicht geklappt.";
 // Aus dem Passwort wird schon hier ein Schlüssel. Das Passwort selbst verlässt das Gerät nicht
 async function schluessel(n,pw){const k=await crypto.subtle.importKey("raw",enc.encode(pw.normalize("NFC")),"PBKDF2",false,["deriveBits"]),salt=enc.encode("kenilzia:"+n.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase());
  return[...new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:600000},k,256))].map(b=>b.toString(16).padStart(2,"0")).join("")}

 const meta=(g,o,z,h)=>({h,t:o.t,w:Math.round(o.hist?.at?.(-1)?.[1]??o.gold),tx:gameInfo(o),name:g.name,ger:TOUCH?"Handy":"PC",gid:gid(),z});
 async function pack(raw){if(window.CompressionStream)try{return[await squeeze(raw,new CompressionStream("deflate-raw")),1]}catch{}return[enc.encode(raw),0]}
 async function auspack(a){try{const o=JSON.parse(new TextDecoder().decode(a.z?await squeeze(a.daten,new DecompressionStream("deflate-raw")):a.daten));return o?.v===3&&o.world===2&&o.ships?.length?o:null}catch{return null}}
 const merk=(g,sp,h)=>{g.kl={n:I.n,id:sp.id,nr:sp.nr,h};gamesSet();zuletzt=Date.now();klage=""};

 // Laufendes Spiel hochladen, wenn sich etwas geändert hat. nr: auf diesem Stand aufbauen (nach der Frage „diesen behalten“)
 async function hoch({weg,nr}={}){
  if(!I||lauf||MP.on||(frag&&nr==null))return;const g=gameAct(),raw=roh(g);if(!raw)return;const h=hash(raw);let l=link(g);if(l&&l.h===h&&nr==null)return;
  let o;try{o=JSON.parse(raw)}catch{return}if(!l?.nr&&leer(o))return;
  if(!l){g.kl=l={n:I.n,id:[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,"0")).join("").replace(/^fe57/,"0e57"),nr:0,h:""};gamesSet()}
  lauf=true;try{const[d,z]=await pack(raw),a=await frage({was:"hoch",id:l.id,nr:nr??l.nr,meta:meta(g,o,z,h)},d,weg);
   if(a.ok)merk(g,a.spiel,h);else if(a.fehler==="neuer")streit(a.spiel);else if(a.fehler==="weg"){delete g.kl;gamesSet()}
   else if(a.fehler!=="netz"&&a.fehler!=="abgemeldet"&&klage!==a.fehler){klage=a.fehler;toast(fehl(a))}
   return a}finally{lauf=false}}
 // Ist seit dem letzten Sichern hier nichts passiert? sp.von merkt je Gerät, welcher Stand zuletzt ankam (die Antwort kann beim Schließen verloren gehen)
 const sauber=(l,sp,erst)=>{const G=[l.h,sp.von?.[gid()]].filter(Boolean);return erst&&performance.now()<12e3&&G.includes(h0)||G.includes(hash(JSON.stringify(S)))};
 // Beim Öffnen und Zurückkommen nachsehen, ob woanders weitergespielt wurde
 async function pruef(){if(!I||MP.on||frag||lauf)return;const g=gameAct(),l=link(g),erst=!geprueft;geprueft=Date.now();if(!l?.nr)return hoch();
  const a=await frage({was:"liste"});if(!a.ok||frag||MP.on||gameAct()!==g)return;const sp=a.spiele.find(x=>x.id===l.id);if(!sp){delete g.kl;gamesSet();return hoch()}
  if(sp.nr!==l.nr&&sp.gid!==gid())return sauber(l,sp,erst)?laden(sp):streit(sp);return hoch()}
 // Hauptspielstand: nur auf Knopfdruck, vor dem Überschreiben wird gefragt
 async function festSichern(){if(MP.on)return toast("Im Mehrspieler geht das nicht.");save();const ohne="Der Server antwortet gerade nicht. Auf Platz 1 bis 3 kannst du auch ohne Netz sichern.";await hoch();const g=gameAct(),l=link(g);if(frag)return;if(!l?.nr)return toast(netz?"Das geht ab dem ersten Spieltag.":ohne);
  const a=await frage({was:"liste"});if(!a.ok)return toast(a.fehler==="netz"?ohne:fehl(a));const alt=a.spiele.find(x=>x.id===fest(l.id)),raw=roh(g),o=JSON.parse(raw);
  const los=async()=>{const[d,z]=await pack(raw),r=await frage({was:"hoch",id:fest(l.id),nr:alt?.nr??0,meta:meta(g,o,z,hash(raw))},d);toast(r.ok?"Hauptspielstand gesichert.":r.fehler==="netz"?ohne:r.fehler==="neuer"?"Gerade hat ein anderes Gerät gesichert. Versuch es noch mal.":fehl(r));draw(true)};
  alt?askBox(`<b>Hauptspielstand überschreiben?</b><br><small>Bisher: ${esc(alt.tx)} (${esc(alt.ger)}, ${vor(alt.at)})<br>Neu: ${gameInfo(o)}</small>`,los,"Abbrechen","Überschreiben"):los()}
 // Stand aus dem Konto in das laufende Spiel holen (alt: einen älteren, sp darf auch der Hauptspielstand sein). Dann gilt er nur für den Autosave
 async function laden(sp,alt){const g=gameAct(),a=await frage({was:"hol",id:sp.id,alt});if(!a.ok){toast(fehl(a));return false}const o=await auspack(a);if(!o){toast("Dieser Stand ist beschädigt.");return false}
  if(gameAct()!==g||MP.on)return false;setSpeed(0);const auto=alt==null&&!istFest(sp),l=link(g);
  // Springt der Stand zurück, legt der Server den bisherigen Autosave selbst ab. Sonst hier, damit nichts verloren geht
  if(!auto&&l?.nr&&o.t>=S.t){save();const raw=roh(g),[p,z]=await pack(raw);const r=await frage({was:"hoch",id:l.id,alt:1,meta:meta(g,JSON.parse(raw),z,hash(raw))},p);if(!r.ok){toast(fehl(r));return false}}
  useState(o);if(auto){if(sp.name)g.name=sp.name;merk(g,a.spiel,hash(roh(g)))}toast(istFest(sp)&&alt==null?"Hauptspielstand geladen.":auto?`Weiter mit dem Stand vom ${sp.ger||"anderen Gerät"}: ${gameInfo(o)}`:"Älterer Stand geladen.");return true}

 const vor=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?"gerade eben":m<60?`vor ${m} Min.`:m<1440?`vor ${Math.floor(m/60)} Std.`:m<2880?"gestern":`vor ${Math.floor(m/1440)} Tagen`};
 // Fenster #ask. beim: was beim Schließen passieren soll, auch wenn gleich das nächste Fenster aufgeht (das Ereignis „close“ kommt erst später)
 let beim=null;const ab=()=>{const w=beim;beim=null;w?.()};$("ask").addEventListener("close",()=>{if(!$("ask").open)ab()});
 const zeig=(html,K={},w)=>{const g=$("ask");ab();if(g.open)g.close();g.innerHTML=html;g.showModal();for(const k in K){const b=g.querySelector("#"+k);if(b)b.onclick=K[k]}beim=w;return g},zu=()=>{$("ask").close();ab()};
 // Zwei Stände: der Spieler entscheidet. Der andere bleibt im Konto unter „Ältere Stände“
 function streit(sp){if(frag)return;frag=true;if($("ask").open||$("dlg").open||$("fin")?.open||$("enc").open){setTimeout(()=>{frag=false;streit(sp)},3000);return}
  setSpeed(0);save();const g=gameAct();let wahl=false;const los=async w=>{wahl=true;zu();try{await w()}finally{frag=false}};
  const d=zeig(`<p data-fest><b>Zwei Stände von „${esc(g.name)}“</b><br><small>Auf einem anderen Gerät wurde weitergespielt. Mit welchem Stand geht es weiter? Der andere bleibt im Konto unter „Ältere Stände“.</small></p>
   <div class="biz"><div><b>${esc(sp.ger||"Anderes Gerät")}</b> · ${vor(sp.at)}<small>${esc(sp.tx)}</small></div><button class="go" id="kodort">Diesen</button></div>
   <div class="biz"><div><b>Dieses Gerät</b> · jetzt<small>${gameInfo(S)}</small></div><button class="go" id="kohier">Diesen</button></div>`,{
   kodort:()=>los(async()=>{const raw=roh(g),[p,z]=await pack(raw);await frage({was:"hoch",id:sp.id,alt:1,meta:meta(g,JSON.parse(raw),z)},p);await laden(sp)}),
   kohier:()=>los(async()=>{const a=await hoch({nr:sp.nr});if(a?.ok)toast("Dieser Stand gilt jetzt auf allen Geräten.")})},()=>{d.oncancel=null;if(!wahl)frag=false});
  d.oncancel=e=>e.preventDefault()}

 // Ein Spiel aus dem Konto auf diesem Gerät öffnen
 async function spielen(sp){const act=gameAct();if(link(act)?.id===sp.id){zu();return link(act).nr===sp.nr?toast("Dieses Spiel läuft gerade."):pruef()}
  if(MP.on)return toast("Erst den Mehrspieler beenden.");let g=games().find(x=>x.art==="allein"&&link(x)?.id===sp.id);
  if(!g){const a=await frage({was:"hol",id:sp.id});if(!a.ok)return toast(fehl(a));const o=await auspack(a);if(!o)return toast("Dieser Stand ist beschädigt.");const raw=JSON.stringify(o);
   g=gameNew("allein",sp.name);try{localStorage.setItem(g.key,raw)}catch{gameDel(g.id);return toast("Der Speicher auf diesem Gerät ist voll. Lösch ein altes Spiel.")}g.info=gameInfo(o);merk(g,a.spiel,hash(raw))}
  if(leer(S)&&!link(act)?.nr)gameDel(act.id);else save();lsw("kz-aktiv",g.id);location.reload()}

 // Spiele im Konto. neu: gleich nach dem Anmelden, dann geht auch „das Spiel auf diesem Gerät behalten“
 function liste(L,neu){const act=gameAct(),l=link(act)?.nr?link(act):null,hier=neu&&!l&&!leer(S);frag=!!neu;const F=L.filter(istFest);L=L.filter(s=>!istFest(s)).sort((a,b)=>b.at-a.at);
  const d=zeig(`<p><b>${neu?`Willkommen zurück, ${esc(I.n)}`:"Spiele im Konto"}</b><br><small>${neu?"Womit geht es weiter?":`Angemeldet als ${esc(I.n)}. Beim Löschen verschwindet das Spiel nur aus dem Konto, nicht von deinen Geräten.`}</small></p>
   ${L.map(s=>{const on=l?.id===s.id;return`<div class="biz"><div><b>${esc(s.name)}</b>${on?" · läuft hier":""}<small>Autosave: ${esc(s.tx)}<br>${esc(s.ger)}, ${vor(s.at)}</small></div>${on&&!neu?s.alt.length?`<button data-ka="${s.id}">Ältere Stände</button>`:"":`<button class="go" data-ks="${s.id}">Weiterspielen</button>`}${neu||on?"":`<button data-kw="${s.id}" aria-label="Aus dem Konto löschen">🗑</button>`}</div>${(h=>h?`<div class="biz"><div>Hauptspielstand<small>${esc(h.tx)}<br>${esc(h.ger)}, ${vor(h.at)}</small></div>${on&&!neu?`<button data-kf="${h.id}">Laden</button>`:""}</div>`:"")(F.find(x=>x.id===fest(s.id)))}`}).join("")||"<p>Noch keins. Das laufende Spiel kommt nach dem ersten Spieltag von allein dazu.</p>"}
   <div class="row"><button id="kozu">${hier?"Beim Spiel auf diesem Gerät bleiben":neu?"Später":"Schließen"}</button></div>${hier?`<p><small>Hier: ${gameInfo(S)}. Es kommt dann als weiteres Spiel ins Konto.</small></p>`:""}`,{kozu:zu},()=>{frag=false;if(neu)setTimeout(hoch,300)});
  const finde=id=>L.find(x=>x.id===id);
  d.querySelectorAll("[data-ks]").forEach(b=>b.onclick=()=>{b.disabled=true;spielen(finde(b.dataset.ks)).finally(()=>b.disabled=false)});
  d.querySelectorAll("[data-kf]").forEach(b=>b.onclick=()=>{const h=F.find(x=>x.id===b.dataset.kf);zu();askBox(`<b>Hauptspielstand laden?</b><br><small>${esc(h.tx)}. Dein jetziger Stand (${gameInfo(S)}) bleibt unter „Ältere Stände“.</small>`,async()=>{await hoch();laden(h)},"Abbrechen","Laden")});
  d.querySelectorAll("[data-ka]").forEach(b=>b.onclick=()=>alte(finde(b.dataset.ka)));
  d.querySelectorAll("[data-kw]").forEach(b=>b.onclick=()=>{const s=finde(b.dataset.kw);zu();askBox(`<b>${esc(s.name)}</b> aus dem Konto löschen?<br><small>${esc(s.tx)}. Auch Hauptspielstand und ältere Stände davon sind dann weg.</small>`,async()=>{if(F.some(x=>x.id===fest(s.id))){const h=await frage({was:"weg",id:fest(s.id)});if(!h.ok)return toast(fehl(h))}const a=await frage({was:"weg",id:s.id});a.ok?liste(a.spiele):toast(fehl(a))},"Abbrechen","Löschen")})}
 function alte(sp){const d=zeig(`<p><b>Ältere Stände von „${esc(sp.name)}“</b><br><small>Der jetzige Stand bleibt danach ebenfalls hier liegen.</small></p>${sp.alt.map((a,i)=>`<div class="biz"><div>${esc(a.tx)}<small>${esc(a.ger)}, ${vor(a.at)}</small></div><button data-ko-alt="${i}">Laden</button></div>`).join("")}<div class="row"><button id="kozu">Schließen</button></div>`,{kozu:zu});
  d.querySelectorAll("[data-ko-alt]").forEach(b=>b.onclick=async()=>{b.disabled=true;await hoch();zu();laden(sp,sp.alt[+b.dataset.koAlt].nr)})}

 const notfall=(code,dann)=>{const d=zeig(`<p data-fest><b>Dein Notfall-Code</b><br><small>Schreib ihn auf. Nur damit kommst du wieder in dein Konto, wenn du das Passwort vergisst. Er wird nie wieder angezeigt.</small></p><p class="notcode">${code}</p><div class="row"><button id="kokop">Kopieren</button><button class="go" id="kook">Aufgeschrieben</button></div>`,{kook:()=>{zu();dann()},kokop:()=>navigator.clipboard?.writeText(code).then(()=>toast("Code kopiert."),()=>toast("Bitte abschreiben."))},()=>{d.oncancel=null});d.oncancel=e=>e.preventDefault()};
 // Fenster zum Anmelden: "an", Konto anlegen "neu", Passwort vergessen "not"
 function maske(art,n=""){if(!window.crypto?.subtle)return toast("Dafür muss das Spiel über https laufen.");
  const T1={an:"Anmelden",neu:"Konto anlegen",not:"Passwort vergessen"}[art],neuPw=art!=="an";
  const g=zeig(`<form><p><b>${T1}</b><br><small>${{an:"Dann spielst du hier weiter, wo du auf einem anderen Gerät aufgehört hast.",neu:"Dein Spiel wird dann automatisch gesichert, und du kannst auf jedem Gerät weiterspielen. Eine E-Mail brauchst du nicht.",not:"Mit dem Notfall-Code, den du beim Anlegen aufgeschrieben hast, setzt du ein neues Passwort. Andere Geräte müssen sich danach neu anmelden."}[art]}</small></p>
   <label>Name<input id="kon" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required></label>
   ${art==="not"?'<label>Notfall-Code<input id="koc" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX" required></label>':""}
   <label>${art==="not"?"Neues Passwort":"Passwort"}<input id="kop" type="password" autocomplete="${neuPw?"new":"current"}-password" maxlength="100" required></label>
   <label class="kosicht"><input type="checkbox" id="kos"> Passwort zeigen</label>${neuPw?"<p><small>Mindestens 8 Zeichen. Nimm keins, das du woanders benutzt.</small></p>":""}
   <p id="koe" class="warn" hidden></p><div class="row"><button type="button" id="kono">Abbrechen</button><button class="go" id="koj">${art==="not"?"Passwort setzen":T1}</button></div>
   <div class="row">${art==="an"?'<button type="button" id="kozn">Konto anlegen</button><button type="button" id="kozv">Passwort vergessen</button>':'<button type="button" id="koza">Ich habe schon ein Konto</button>'}</div></form>`,
   {kono:zu,kozn:()=>maske("neu",$("kon").value),kozv:()=>maske("not",$("kon").value),koza:()=>maske("an",$("kon").value),kos:e=>$("kop").type=e.target.checked?"text":"password"},()=>g.classList.remove("koform"));
  g.classList.add("koform");$("kon").value=n;$(n?"kop":"kon").focus();
  const err=m=>{$("koe").textContent=m;$("koe").hidden=!m};
  g.querySelector("form").onsubmit=async e=>{e.preventDefault();const name=$("kon").value.trim(),pw=$("kop").value,code=$("koc")?.value,b=$("koj");if(neuPw&&pw.length<8)return err("Das Passwort braucht mindestens 8 Zeichen.");
   err("");b.disabled=true;const a=await frage({was:art,name,pw:await schluessel(name,pw),code}).catch(()=>({fehler:"netz"}));if(!b.isConnected)return;b.disabled=false;
   if(!a.ok)return err(fehl(a,art==="not"?"Name oder Notfall-Code stimmt nicht.":undefined));
   ich({n:a.name,z:a.zeichen});zu();if($("dlg").open)pickTeil(false);draw(true);
   const weiter=()=>{const L=a.spiele||[],l=link(gameAct());if(L.length&&!(l&&L.some(x=>x.id===l.id)))return liste(L,true);toast(`Angemeldet als ${I.n}. Dein Spiel wird ab jetzt von allein gesichert.`);pruef().then(()=>draw(true))};
   a.code?notfall(a.code,weiter):weiter()}}

 function act(w){
  if(w==="an"||w==="neu")return maske(w);if(!I)return draw(true);
  if(w==="jetzt"){save();const v=zuletzt;return pruef().then(()=>{if(!frag)toast(!netz?"Der Server antwortet gerade nicht. Das Spiel versucht es weiter.":zuletzt>v||link(gameAct())?"Im Konto gesichert.":"Gesichert wird ab dem ersten Spieltag.");draw(true)})}
  if(w==="fest")return festSichern();
  if(w==="liste")return hoch().then(()=>frage({was:"liste"})).then(a=>a.ok?liste(a.spiele):toast(fehl(a)));
  if(w==="ab")return askBox("Auf diesem Gerät abmelden?<br><small>Das Spiel bleibt hier und im Konto, wird aber nicht mehr gesichert.</small>",async()=>{await hoch();await frage({was:"ab"});ich(null);draw(true)},"Abbrechen","Abmelden");
  if(w==="weg"){const g=zeig(`<form><p><b>Konto löschen</b><br><small>Name, Passwort und alle Spielstände im Konto werden gelöscht, auch die älteren. Die Spiele auf deinen Geräten bleiben.</small></p><label>Passwort<input id="kop" type="password" autocomplete="current-password" required></label><p id="koe" class="warn" hidden></p><div class="row"><button type="button" id="kono">Abbrechen</button><button class="danger" id="koj">Endgültig löschen</button></div></form>`,{kono:zu},()=>g.classList.remove("koform"));g.classList.add("koform");
   g.querySelector("form").onsubmit=async e=>{e.preventDefault();const b=$("koj");b.disabled=true;const a=await frage({was:"loeschen",pw:await schluessel(I.n,$("kop").value)});b.disabled=false;if(!a.ok){$("koe").textContent=fehl(a,"Das Passwort stimmt nicht.");$("koe").hidden=false;return}ich(null);for(const x of games())delete x.kl;gamesSet();zu();toast("Das Konto ist gelöscht.");draw(true)}}}
 const html=()=>I?`<h3>Konto</h3><p>Angemeldet als <b>${esc(I.n)}</b>. ${MP.on?"Im Mehrspieler wird nicht im Konto gesichert.":!netz?"Der Server ist gerade nicht erreichbar, gesichert wird, sobald es wieder geht.":zuletzt?`Autosave: ${vor(zuletzt)}.`:"Der Autosave läuft von allein."} Dein Hauptspielstand ändert sich nur, wenn du ihn selbst sicherst.</p><div class="row"><button class="go" data-ko="fest">Hauptspielstand sichern</button><button data-ko="liste">Spiele im Konto</button></div><div class="row"><button data-ko="ab">Abmelden</button><button data-ko="weg">Konto löschen</button></div>`
  :`<h3>Konto</h3><p>Mit Name und Passwort anmelden und auf Handy und PC dasselbe Spiel weiterspielen. Gesichert wird von allein.</p><div class="row"><button class="go" data-ko="an">Anmelden</button><button data-ko="neu">Konto anlegen</button></div>`;

 addEventListener("load",()=>{zeichen();setTimeout(pruef,500);setInterval(()=>{zeichen();if(!document.hidden)hoch()},30e3)});
 addEventListener("online",()=>setTimeout(pruef,1500));
 document.addEventListener("visibilitychange",()=>{if(document.hidden){saveWeg();hoch({weg:true})}else if(Date.now()-geprueft>15e3)pruef()});
 return{html,act,da:()=>!!I,frisch:()=>!!I&&Date.now()-zuletzt<864e5}
})();
