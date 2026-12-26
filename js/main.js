// Befehle, Tastatur, Piratenbegegnungen, Spielschleife, Start
/* Befehle */
const setSpeed=v=>{if(mpTempo(v))return;speed=v;if(v)last=v;carUI(v===0?"tempo0":v>=.5?"tempo5":v===.1?"tempo1":"tempo");draw()};
// Pause endet, sobald ein Befehl wirklich etwas am Spiel ändert: weiter mit 1×. Danach darf man wieder pausieren. Nur Anzeigen und Notizen lassen die Uhr stehen
const STILL=new Set(["rmPruef","routeSichern","umbenennen","segel","schwierig","merken","brief","auftragZeigen","carShelve","carPin","carDark","ownQuestSet","behalten"]);
CMDWATCH={vor:n=>!speed&&!MP.on&&!askHalt&&!STILL.has(n)?JSON.stringify(S):null,nach:v=>{if(v!=null&&!speed&&v!==JSON.stringify(S)){speed=.1;draw()}}};
const learned=()=>{try{localStorage.setItem("bk-tipp","1")}catch{}};
function jump(s){if(MP.on)return setSpeed(2);let week=Math.floor(S.t/7),wahl=0;for(let i=0;i<3000&&moving(s);i++){const e=advance(.1).filter(o=>o.p||o.n||o.r);if(Math.floor(S.t/7)>week){week++;weekBackup()}if(e.length){enc.push(...e);break}if(wahlAn()||S.erg?.length||spurHalt()){wahl=1;break}}speed=.1;day=Math.floor(S.t);mark=null;cur=Math.max(0,S.ships.indexOf(s));if(enc.length)return showEnc();if(wahl&&moving(s)){save();return draw(true)}arrived(s)}
const arrived=s=>{save();capToast(s,"arrive",.35);if(s.at>=0&&cityOn>=0&&cityOn!==s.at){draw(true);return}if(s.at>=0)open(s.at,"markt");else{shut();near(pos(s));if(s.vor!=null&&s.jolly)stadtBox(s);else if(duellDa(convLead(s)))duellBox(s)}};
// Unter schwarzer Flagge vor einer Stadt: angreifen, Flagge einholen und einlaufen oder abdrehen
// Was vor der Stadt wartet: Türme mit Stufe und Schaden, Wachschiffe, Ruinen
function wehrTx(t){const w=S.tow[t],TN=[0,1,2,3].map(k=>turmName(t,k)),L=TN.flatMap((n,k)=>{const h=turmHp(w,k);return w.at[k]?[`${n} (${TSTAGE[w.at[k]][0]}${h<.97?`, nur noch ${Math.round(h*100)} % heil`:""})`]:[]}),R=TN.filter((_,k)=>!w.at[k]&&w.r?.[k]!=null),g=guardN(t),wach=g?g===1?"ein Wachschiff":g+" Wachschiffe":"kein Wachschiff mehr";
 return`Es ${L.length||g>1?"warten":"wartet"} ${L.length?L.join(", ")+" und "+wach:wach}${L.length||g?"":", die Stadt ist wehrlos"}. ${R.length?`In Trümmern: ${R.join(", ")}. `:""}${L.length?"Türme schießen weit und halten viel aus. Was du zerstörst, bleibt auf Jahre eine Ruine, auch wenn du abdrehst. ":""}`}
function stadtBox(s){const t=s.vor;if(t==null||!s.jolly)return;const g=$("ask"),no=raidWhy(s,t),a=fleetStr(s),b=no?0:defense(t),c=Math.round(Math.min(.99,winChance(a,b))*100);
 g.innerHTML=`<h2>Vor ${T[t][0]}</h2><p>Unter der schwarzen Flagge lässt dich kein Hafen ein. Du kannst die Stadt angreifen oder die Flagge einholen.</p>${no?`<p class="why">${no}</p>`:`<p><b>Zu holen: etwa ${f(raubGeld(s,t))} Taler</b> und alles aus den Speichern, was in den Laderaum passt. ${raubGeld(s,t)>=raubMax(s)?"Mit mehr Leuten könntest du mehr wegtragen. ":""}</p><p>${wehrTx(t)}Schnell ausgekämpft gewinnst du etwa ${c} %.</p><p><small>Alle erkennen dich: Hier fällt dein Ansehen auf null und du bist ein halbes Jahr geächtet, überall sonst sinkt es um 8.</small></p>`}
 <div class="lpb">${no?"":`<button class="danger" data-vor="steer">${T[t][0]} angreifen<small>selbst steuern</small></button><button class="danger" data-vor="auto">Schnell auskämpfen<small>Sieg etwa ${c} %</small></button>`}<button data-vor="rein">Flagge einholen und einlaufen<small>kostet hier 3 Ansehen</small></button><button data-vor="">Abwarten</button></div>`;
 if(!g.open)g.showModal();g.querySelectorAll("[data-vor]").forEach(x=>x.onclick=()=>{const k=x.dataset.vor;g.close();if(k==="steer"&&!raidWhy(s,t))return startBattle("stadt",s,t);
  if(k==="auto")return cmd("ueberfall",[s.id,t],r=>{sfx("boom");if(r)infoBox(`<p>${r}</p>`);save();draw(true)});if(k==="rein")return cmd("flaggeRein",[s.id],()=>{save();draw(true)});draw(true)})}
$("body").addEventListener("pointerdown",()=>{down=true;tip(-1)});$("dock").addEventListener("pointerdown",()=>down=true);for(const x of["pointerup","pointercancel"])addEventListener(x,()=>setTimeout(()=>down=false));
$("speed").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;const v=+b.dataset.s;v||speed?setSpeed(v):tempoKnopf()};
// Weltkarte: Stadt verlassen, Blatt schließen, ganze Karte zeigen
const worldMap=()=>{carUI("weltkarte");if(cityOn>=0)leaveTown();if(sheet)shut();V.z=0;limit();V.x=W/2-V.w/V.z/2;V.y=H/2-V.h/V.z/2;limit()};
$("zo").addEventListener("dblclick",worldMap);
$("purse").onclick=e=>e.target.closest("#kozei")?book("opt"):sheet&&mode==="book"?shut():book();
const TASTV={t1:.1,t2:.5,t3:5},buchTitel=()=>$("purse").title=`Kontorbuch öffnen (${tasteN("buch")})`;buchTitel();
// Neue Taste wählen (Einstellungen): der nächste Tastendruck gilt, Esc bricht ab
let tasteWahl=null;
addEventListener("keydown",e=>{if(!tasteWahl||/^(Shift|Control|Alt|Meta)/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.code==="Escape"){tasteWahl=null;return draw(true)}
 if(["Enter","Tab"].includes(e.code))return toast("Diese Taste braucht das Spiel selbst. Nimm eine andere.");const n=e.code==="Space"?"Leertaste":e.key.length===1?e.key.toUpperCase():e.key,b=tasteSetz(tasteWahl,e.code,n);tasteWahl=null;buchTitel();
 toast(b?`${n} lag auf „${TASTEN.find(x=>x[0]===b)[1]}“, die beiden Tasten sind jetzt getauscht.`:"Taste gemerkt.");draw(true)},true);
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||$("dlg").open||$("enc").open||$("fin").open||$("ask").open||war)return;if(/INPUT/.test(e.target.tagName))return;const tk=TASTEN.find(x=>tasteC(x[0])===e.code)?.[0];if(tk==="karte")return worldMap();// Esc räumt der Reihe nach weg: fremdes Schiff, Blatt, Stadt, zuletzt die Auswahl. Das Schiffsblatt schließt samt Auswahl
 if(e.code==="Escape"){if(kvZu())return;mark=null;if(!$("foe").hidden){$("foe").hidden=true;return}if(bauWahl){bauEnde();return}if(!sheet&&cityOn>=0)leaveTown();else{if(!sheet||mode==="ship")abwahl();shut()}return}if(!tk||e.target.tagName==="SELECT"||e.code==="Space"&&e.target.tagName==="BUTTON")return;e.preventDefault();if(tk==="raffer")setSpeed(speed===5?.1:5);else if(TASTV[tk])setSpeed(TASTV[tk]);else if(tk==="buch")book();else if(tk==="pause")setSpeed(speed?0:last);else if(tk==="tempo")tempoKnopf()});
$("tabs").onclick=e=>{const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){tab=t;postSide=false;if(mode==="book")carUI("buch."+t);$("body").scrollTop=0;draw(true);limit()}};
$("close").onclick=shut;
// Blatt am Kopf herunterziehen. Festgehalten wird erst nach ein paar Pixeln, sonst käme bei Maus und Stift kein Tippen auf den Reitern im Kopf an
{let y0=null,zieht=false;const g=$("grip");g.onpointerdown=e=>{if(e.target.id==="close"||wide())return;y0=e.clientY;zieht=false};
 g.onpointermove=e=>{if(y0===null)return;if(!e.buttons){y0=null;return}const d=e.clientY-y0;if(!zieht){if(Math.abs(d)<7)return;zieht=true;g.setPointerCapture(e.pointerId);$("sheet").style.transition="none"}$("sheet").style.transform=`translateY(${Math.max(0,d)}px)`};
 const end=e=>{if(y0===null)return;const d=zieht?e.clientY-y0:0;y0=null;$("sheet").style.transition=$("sheet").style.transform="";if(d>70)shut()};g.onpointerup=end;g.onpointercancel=end}
// Leiste mit dem Mausrad seitlich schieben, Übersicht schließt bei Klick daneben
$("fleet").addEventListener("wheel",e=>{if(fleetGrid||!e.deltaY)return;e.preventDefault();$("fleet").scrollLeft+=e.deltaY},{passive:false});
document.addEventListener("pointerdown",e=>{if(fleetGrid&&!$("dock").contains(e.target)){fleetGrid=false;draw(true)}},true);
const kvZu=()=>{if(kvAuf==null)return false;kvAuf=null;draw(true);return true};
document.addEventListener("pointerdown",e=>{if(kvAuf!=null&&!$("dock").contains(e.target)&&!$("sheet").contains(e.target))kvZu()},true);
$("fleet").addEventListener("scroll",()=>kvLage(),{passive:true});addEventListener("resize",()=>kvLage());
$("kvup").onclick=e=>{const lv=e.target.closest("[data-lv]");if(lv)return kvWeg(+lv.dataset.lv);const b=e.target.closest("[data-kvs]"),i=b?S.ships.indexOf(byId(+b.dataset.kvs)):-1;if(i<0)return;const nur=finger&&!sheet&&cur!==i;mehrAus();cur=i;mark=null;part="";sfx("click",.4);if(nur){draw(true);return centre(pos(ship()))}if(!wide())kvAuf=null;open(-1);centre(pos(ship()))};
$("fleet").onclick=e=>{const kv=!multiAn&&!mehrTaste(e)&&e.target.closest("[data-kvu]");if(kv){const i=+kv.closest("[data-f]").dataset.f,id=S.ships[i].id;kvAuf=kvAuf===id?null:id;if(cur!==i){mehrAus();cur=i;mark=null;part=""}sfx("page",.4);return sheet?open(-1):draw(true)}if(e.target.closest("[data-konvoi]"))return konvoiBox(ship());if(e.target.closest("[data-mehr]")){if(multiAn||multi.size)mehrAus();else{multiAn=true;if(cur>=0)multi.add(convLead(ship()).id);toast("Tippe die Schiffe an oder zieh auf der Karte ein Kästchen darum.")}sfx("click",.4);return draw(true)}if(e.target.closest("[data-flg]")){fleetGrid=!fleetGrid;sfx("page",.4);draw(true);$("fleet").scrollTop=0;return}const ff=e.target.closest("[data-flf]");if(ff){fleetFil=ff.dataset.flf;return draw(true)}if(e.target.closest("[data-flz]")){try{localStorage.setItem("bk-flottezu",dockZu()?"0":"1")}catch{}return draw(true)}if(e.target.closest("[data-fl]")&&!(fleetGrid=false)){const zu=sheet&&mode==="book"&&tab==="besitz"&&fSicht==="schiffe";fSicht="schiffe";return zu?shut():book("besitz")}const b=e.target.closest("[data-f]");if(!b)return;const i=+b.dataset.f,same=i===cur;if(multiAn||mehrTaste(e))return mehrTog(i);mehrAus();fleetGrid=false;cur=i;mark=null;part="";if(flock(ship()).length&&(same||sheet||!finger))open(-1);else if(same||sheet)open(S.ships[i].at);else draw(true);centre(pos(ship()))};
// Deck: Waffenplatz antippen wählt, zweiter Platz tauscht
$("body").addEventListener("click",e=>{const b=e.target.closest("[data-slot]");if(!b)return;const[id,k]=b.dataset.slot.split(":"),s=byId(id),q=+k;if(!s)return;
 if(deckSel&&deckSel.id===s.id){if(deckSel.k!==q)cmd("deckTausch",[s.id,deckSel.k,q],ok=>{if(ok){sfx("page",.4);save();draw(true)}});deckSel=null}else if(s.deck?.[q]!=null)deckSel={id:s.id,k:q};draw(true)});
const rWieder=id=>cmd("routeWieder",[id],r=>{const s=byId(id);if(r&&r!=="ok")return toast(r);if(r){sfx("sail",.6);toast(`Die ${s.name} fährt wieder ihre Route.`)}save();if(r&&sheet)shut();else draw(true)});
$("acts").onclick=e=>{const mk=e.target.closest("[data-mw]")?.dataset.mw;if(mk==="aus"){mehrAus();return draw(true)}if(mk==="konvoi")return konvoiBox(ship());
 if(mk==="stop"){const L=mehrS().filter(s=>moving(s));L.forEach((s,i)=>cmd("anhalten",[s.id],()=>{if(i===L.length-1){save();toast(L.length===1?`Die ${s.name} ankert.`:`${L.length} Schiffe ankern.`);draw(true)}}));return}
 const w=e.target.closest("[data-rwied]");if(w)return rWieder(+w.dataset.rwied);const lv=e.target.closest("[data-lv]");if(lv)return kvWeg(+lv.dataset.lv);const j=e.target.closest("[data-jn]");if(j){const s=ship(),L=byId(j.dataset.jn);if(L)cmd("anschliessen",[s.id,L.id],r=>{if(r&&r!=="ok")return toast(r);if(r){toast(`Die ${s.name} gehört jetzt zum Konvoi der ${L.name}.`);sfx("bell",.4);cur=S.ships.indexOf(L);save()}draw(true)});return}const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,s=ship();
 if(a==="vor")return stadtBox(s);if(a==="duell")return duellBox(s);if(a==="mark"&&mark)return sailTo({p:mark});if(a==="clear")mark=null;if(a==="open"){part="";return open(s.at,"markt")}if(a==="jump"&&moving(s))return jump(s);
 if(a==="stop"&&moving(s))return cmd("anhalten",[s.id],()=>{carUI("anhalten");save();draw(true)});if(a==="back"&&moving(s))return sailTo({t:s.from});draw(true)};
// Feld geändert und gleich auf einen Knopf gedrückt: erst nach dem Klick neu zeichnen, sonst ist der Knopf mitten im Klick weg
let druck=false,druckZ=null;addEventListener("pointerdown",e=>{druck=!!e.target.closest?.("#body button")},true);
for(const n of["pointerup","pointercancel"])addEventListener(n,()=>{if(druck)setTimeout(()=>{druck=false;const f=druckZ;druckZ=null;f?.()},0)},true);
$("body").addEventListener("change",e=>{const el=e.target,d=el.dataset,v=+el.value,D=draft[ship().id],k=S.kon[view];if(d.vol){VOL[d.vol]=v/100;volSave();carUI("einstellung");if(d.vol==="fx")sfx("coin");return}if(el.id==="loanamt"||el.id==="guideSearch"||el.id==="rsuch")return;if(d.mgs!=null){mGroupAct(d,el);return draw(true)}
 if(el.id==="tg")target=v;if(el.id==="sailsel")sailPick=v;if(el.id==="travelSpeed"){setTravelSpeed(v);carUI("einstellung");return}if(el.id==="deftempo"){last=v;carUI("einstellung");try{localStorage.setItem("bk-tempo",v)}catch{}}if(d.fi)fit.i=v;if(d.jk)fit.j=el.checked;
 if(d.rfixt){cmd("werftStadt",[+d.rfixt,v],()=>{save();draw(true)});return}
 if(d.rfix){cmd("werftHalt",[+d.rfix,v],()=>{save();draw(true)});return}
 if(D&&d.ri){const[i,j,k]=d.ri.split(":"),o=D[i]?.items[j],z=el.value===""?null:Math.max(0,Math.floor(v||0));if(o){o[k]=(k==="n"||k==="m")&&!z?-1:z??0;if(k==="k")rMemSet("kauf",o.g,o.k);if(k==="v")rMemSet("verk",o.g,o.v)}}
 if(D&&d.radd!=null&&el.value!==""){D.forEach(x=>x.zu=true);D.push(rNeu(v,D));rFilt="all";rSuch=""}
 if(D&&d.rgw)D[d.rgw].gew=v;
 if(D&&d.rfu!=null){const x=D[d.rfu];if(v<0)delete x.fu;else x.fu={g:v,k:Math.max(1,Math.ceil(S.known[x.t].b[v]*1.1))}}if(D&&d.rfk!=null){const x=D[d.rfk],z=Math.floor(v||0);if(x.fu&&z>0)x.fu.k=z}
 if(d.kbi||d.kbs&&el.value!==""){const[t,g]=d.kbi?d.kbi.split(":").map(Number):[+d.kbs,v];cmd("behalten",[t,g,d.kbi?v||0:20],()=>{save();draw(true)});return}
 if(d.mrs){const[t,g,n]=d.mrs.split(":").map(Number);cmd("behalten",[t,g,el.checked?n:0],()=>{save();draw(true)});return}
 if(D&&d.rfx!=null)D[d.rfx].fix=el.checked?FIXDEF:0;if(D&&d.rfp)D[d.rfp].fix=v;
 if(D&&d.rh)D[d.rh].halt=el.value;
 if(D&&d.limit){const [i,g]=d.limit.split(":"),limits=D[i].limits??={};if(el.value==="")delete limits[g];else limits[g]=Math.max(0,Math.floor(v||0))}
 if(D){if(d.rt)D[d.rt].t=v;if(d.rm)D[d.rm].mode=el.value;if(d.rl){const[i,j]=d.rl.split(":");D[i].load[j]=v}D.forEach(x=>{if(!S.kon[x.t])x.mode="sell"})}
 if(k&&d.mx){const[g,i]=d.mx.split(":").map(Number);cmd("verwalter",[view,g,i,Math.max(0,Math.floor(v)||0)])}
 el.blur();save();if(druck)druckZ=()=>draw(true);else draw(true)});
$("ttl").onclick=e=>{const u=e.target.closest("[data-sub]");if(u){const[a,b]=u.dataset.sub.split(":");SUB[a]=b;postSide=false;sfx("page",.4);draw(true);$("body").scrollTop=0;return}const b=e.target.closest(".goin");if(b){shut();enterTown(+b.dataset.to)}};
$("body").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled||!sheet)return;const d=b.dataset,s=ship(),D=draft[s.id],t=view;
 if(d.chs){const n=b.parentNode.querySelector(".chips");return n.scrollBy({left:+d.chs*n.clientWidth*.7,behavior:calm.matches?"auto":"smooth"})}
 if(d.mgt!=null||d.mgn!=null||d.mgr!=null||d.mgd!=null||d.mgreset!=null||d.mge!=null){mGroupAct(d,b);return draw(true)}
 if(d.member){cur=S.ships.indexOf(byId(d.member));part="";return open(-1)}
 if(d.harbor!=null){part="";return open(+d.harbor,"markt")}
 if(d.act==="sail")return sailTo({t:+d.to});
 if(d.act==="jumpto"&&s.lead)return sailTo({t:+d.to},true);if(d.act==="jumpto"&&!s.route)return cmd("segeln",[s.id,{t:+d.to}],r=>r==="ok"||r==="route"?jump(s):toast(r));
 if(d.act==="town"){shut();return enterTown(+d.to)}
 if(d.lookout){cmd("askLookouts",[t],x=>{lookTx={t,x};sfx("page",.6);save();draw(true)});return}
 if(d.layer){const a=S.layers??={};a[d.layer]=!a[d.layer];dirty=true}
 if(d.showmap||d.report){
  const report=S.pir.find(p=>p.id===+d.report);
  if(report)suchId=report.id;
  save();if(cityOn>=0)leaveTown();else shut();if(report&&recentReport(report))centre(report.report);dirty=true;return
 }
 if(d.sendfleet){if(fleetChosen.size)cmd("flotte",[[...fleetChosen],fleetDest],r=>{fleetNote=r;draw(true)});else fleetNote=["Wähle zuerst ein Schiff."];fleetChosen.clear()}
 if(d.filter)tradeFilter=d.filter;
 if(d.fav!=null)cmd("merken",[+d.fav]);
 if(d.gi){const[k,a]=[d.gi[0],d.gi.slice(1)];if(k==="s"){const v=byId(a);if(v)infoBox(gradeInfo(grade(v),v.q||0,v.tr,v.up))}else{const[tt,id]=a.split(":").map(Number),o=(S.yard[tt]||[]).find(x=>x.id===id);if(o)infoBox(gradeInfo(100+o.q,o.q,o.tr,{}))}return}
 if(d.mat)return cmd("maTake",[d.mat],e=>{toast(e||"Meisterauftrag angenommen.");if(!e)sfx("page",.6);save();draw(true)});
 if(d.mag)return cmd("maGive",[d.mag],e=>{toast(e||"Das Schiff ist übergeben.");save();draw(true)});
 if(d.gv)return cmd("gvTake",[d.gv],e=>{if(e)toast(e);else{sfx("page",.6);toast(S.log[0][1])}save();draw(true)});
 if(d.vt!=null)return cmd("vtTake",[+d.vt],e=>{if(e)toast(e);else{sfx("page",.6);toast(S.log[0][1])}save();draw(true)});
 if(d.obau)return cmd("ownBau",[t,d.obau],e=>{toast(e||S.log[0][1]);if(!e)sfx("build",.5);save();draw(true)});
 if(d.otax!=null)return cmd("ownTax",[t,+d.otax],()=>{save();draw(true)});
 if(d.omore!=null)return cmd("ownMore",[t,+d.omore],e=>{toast(e||S.log[0][1]);save();draw(true)});
 if(d.oq!=null)return cmd("ownQuestSet",[+d.oq],()=>{toast(+d.oq?"Vorhaben angenommen. Die Bauorte stehen jetzt auf der Karte.":"Vorhaben abgelegt.");dirty=true;save();draw(true)});
 if(d.osee!=null){const s=SITES[+d.osee];if(cityOn>=0)leaveTown();shut();V.z=Math.max(V.z,.7);centre({x:s.x,y:s.y});dirty=true;return}
 // Route öffnen (Ändern: gleich im Editor), Halt antippen: Editor mit genau dieser Stadt offen
 const rAuf=(s,i=-1)=>{const r=rDa(s);if(!r)return;const E=draft[s.id]=rNorm(rKop(s.rplan||r.stops)),j=s.rplan?E.findIndex(x=>x.t===r.stops[i]?.t):i;E.forEach((x,k)=>x.zu=k!==j);rEdit=s.id;rSuch="";rFilt=j>=0&&!E[j].items.length?"all":"set";draw(true);rZeig(j)};
 if(d.rgo!=null||d.redx!=null){cur=+(d.rgo??d.redx);mode="ship";view=-1;tab="route";routeBack=null;if(d.redx!=null&&rDa(ship()))rAuf(ship());else draw(true);$("body").scrollTop=0;return limit()}
 if(d.ralle!=null){fSicht="routen";return book("besitz")}if(d.sabh){sabH=+d.sabh;sfx("click",.4);return draw(true)}if(d.saba)return cmd("sabStart",[t,sabH,+d.saba],r=>{toast(r);if(/^Abgemacht/.test(r))sfx("coin",.5);save();draw(true)});if(d.fsi){fSicht=d.fsi;sfx("page",.4);draw(true);$("body").scrollTop=0;return}
 if(d.rhalt!=null)return rAuf(s,+d.rhalt);
 if(d.rsg!=null&&D){rSuch=d.rsg===""?"":d.rsg==="auto"?"auto":G[+d.rsg][0];rSuchZu(rNorm(D));document.activeElement?.blur();return draw(true)}
 if(d.rtip!=null){const p=routeTips(s)[+d.rtip];if(p)draft[s.id]=tipStops(p);return draw(true)}
 if(d.gvi)return cmd("gvTip",[d.gvi],e=>{if(e)toast(e);else{sfx("coin",.6);toast(S.log[0][1])}save();draw(true)});
 if(d.bit!=null)return cmd("bitTake",[+d.bit],e=>{if(e)toast(e);else{sfx("page",.6);toast(S.log[0][1])}save();draw(true)});
 if(d.office){const ds=docked(t),v=ds.includes(s)?s:ds[0];part=d.office==="x"&&v?"x"+v.id:"k";tradeFilter="all";if(kDuoGeht()){kDuoSet(true);draw(true);return limit()}return open(t,"markt")}
 if(d.ptl!=null){pickOpen=pickOpen===+d.ptl?-1:+d.ptl;return draw(true)}
 if(d.ysid){const i=S.ships.findIndex(v=>v.id===+d.ysid);if(i>=0)cur=i;pickOpen=-1;return draw(true)}
 if(d.mart)mArt=d.mart;if(d.wsh){wSchiff=+d.wsh;const i=S.ships.indexOf(byId(+d.wsh));if(i>=0)cur=i}
 if(d.wk){const[w,n]=d.wk.split(":").map(Number);cmd("konWaffe",[t,w,n],k=>{if(k)sfx(n>0?"coin":"sell");else toast(konWaffeWhy(t,w)||"Das geht gerade nicht.");save();draw(true)})}
 if(d.wu){const[id,w,n]=d.wu.split(":").map(Number);cmd("waffeUm",[id,w,n],k=>{if(k)sfx("click");else toast(waffeUmWhy(byId(id),w)||"Das geht gerade nicht.");save();draw(true)})}
 if(d.pt!=null&&!d.rp){pickOpen=-1;part=d.pt;const sh=byId(d.pt.slice(1));if(sh)cur=S.ships.indexOf(sh)}
 if(d.q){q=+d.q;carUI(q>=999?"mengemax":"menge"+q)}
 // Handel nur mit Partnern, die jetzt in dieser Stadt liegen
 const fine=r=>{if(r==="caught")sfx("boom");else if(r)sfx("coin")};if(d.run!=null)cmd("runFor",[+d.run],r=>r&&sfx("coin"));if(d.buyv!=null)cmd("buyVotes",[+d.buyv],fine);if(d.skim!=null)cmd("skim",[+d.skim],fine);if(d.ktax!=null)cmd("kasSet",[view,+d.ktax]);if(d.xtax!=null)cmd("extraTax",[+d.xtax],r=>{if(r)toast(S.log[0][1]);if(r===true)sfx("coin")});
 if(d.g!=null)mTrade(t,+d.g,q>=999?d.d*Math.max(1,maxN(t,+d.g,+d.d,deal(t)?.x||{})):d.d*q,(k,v)=>{if(k){sfx(d.d>0?k>=40?"ladung":"sell":Math.abs(v)>=3000?"geld":"coin");save();draw(true)}});if(d.refund!=null)mUndo(t,+d.refund,q,k=>{if(k){sfx("coin");save();draw(true)}});
 if(d.sh!=null){const x=deal(t);if(x&&x.m==="x")cmd("umladen",[t,part,+d.sh,d.d*(q>=999?1e9:q)])}
 if(d.act==="kontor")cmd("buildKontor",[t],r=>r&&sfx("ach"));if(d.act==="store")cmd("storeUp",[t]);
 if(d.bz!=null){const up=+d.d>0;cmd(up?"buildBiz":"sellBiz",[t,+d.bz],r=>{if(r){sfx(up?"build":"coin");if(up)toast(S.log[0][1])}else if(up)toast(whyNot(t,"b",+d.bz)||"Das geht gerade nicht.");save();draw(true)})}
 const own=byId(d.rp??d.cr??d.gn??d.sl);
 if(d.rp&&own)cmd("ausbessern",[own.id],ok=>{if(ok){sfx("build");toast(`Die ${own.name} geht in die Werft, fertig am ${dstr(own.work?.end??S.t)}.`)}else toast(repWhy(own)||"Das geht gerade nicht.");save();draw(true)});if(d.bribe!=null)cmd("bribe",[+d.bribe],ok=>{if(ok){sfx("coin");toast(S.log[0][1])}else toast("Das reicht nicht für die Ratsherren.")});if(d.rumor!=null)cmd("rumor",[+d.rumor],ok=>{if(ok){sfx("coin");toast(S.log[0][1])}else toast("Dafür fehlt das Geld.")});if(d.cr&&own)cmd("heuern",[own.id,+d.n]);if(d.kn)cmd("messer",[+d.kn,+d.n],ok=>{if(!ok)toast("Dafür fehlt Geld, Laderaum oder Mannschaft.")});if(d.gn&&own)cmd("waffen",[own.id,+d.n,+(d.w??1)]);if(d.lw){const o=byId(d.lw);return o&&askBox(`<b>Ganze Ladung der ${o.name} für ${f(ladWeg(o))} Taler verkaufen?</b>${banned(o.at)?"<br>Der Hehler nimmt sie für 60 % vom Marktpreis.":""}`,()=>cmd("ladungWeg",[o.id],n=>{if(!n)return toast("Das ging gerade nicht.");sfx("coin");toast(S.log[0][1]);save();draw(true)}),"Behalten","Verkaufen")}if(d.sl&&own){const o=own,ohne=!!d.ohne;return askBox(sellTx(o,ohne),()=>cmd("verkaufen",[o.id,ohne],ok=>{if(!ok)return toast(sellWhy(o,ohne)||"Das ging gerade nicht.");sfx("coin");toast(S.log[0][1]);cur=0;save();draw(true)}),"Behalten","Verkaufen")}
 if(d.of)cmd("buyOffer",[t,+d.of],n=>{if(n){sfx("build");toast(S.log[0][1])}else if(!yardFree(t))toast(`Alle Neubauplätze der Werft sind belegt. Der nächste wird am ${dstr(yardNext(t))} frei.`);save();draw(true)});
 if(d.rc){const v=byId(d.rc);if(v)cmd("werftZug",[v.id],ok=>{if(ok){sfx("build");toast(S.log[0][1])}else toast(convRepWhy(v)||"Das geht gerade nicht.")})}
 if(d.xr!=null){xToggle(+d.xr)}if(d.xrm!=null)XP.stops.splice(+d.xrm,1);
 if(d.xb){const[i,j,n]=d.xb.split(":").map(Number),st=XP.stops[i];if(st?.p!=null){const X=XPL[st.p],k=[...X[3],...X[4].map(r=>r[0])][j],e=st.buy.find(x=>x[0]===k);if(e)e[1]=Math.max(0,e[1]+n);else if(n>0)st.buy.push([k,n]);st.buy=st.buy.filter(x=>x[1]>0)}}
 if(d.xz){const z=d.xz;if(z==="in")xzoom(1/1.6);else if(z==="out")xzoom(1.6);else if(z==="home")xlook(XSTART,900);else if(z==="fleet"&&xcur())xlook(xcur().pos)}if(d.xsel!=null){S.exp.sel=+d.xsel<0?null:+d.xsel;XP.ships=XP.ships.filter(id=>!S.ships.find(x=>x.id===id)?.away)}if(d.xm!=null)XP.mode=+d.xm;if(d.xp!=null)XP.purse=+d.xp;
 if(d.xs!=null){const id=+d.xs,i=XP.ships.indexOf(id);if(i>=0)XP.ships.splice(i,1);else XP.ships.push(id)}
 if(d.xgo!=null)cmd("expedition",[XP.ships,XP.stops,XP.mode,XPURSE[XP.purse],XP.auto],w=>{if(w)toast(w);else{sfx("xlos",.9);toast(S.log[0][1]);XP.ships=[];XP.stops=[]}save();draw(true)});
 if(d.xback!=null&&xcur())cmd("expHeim",[xruns().indexOf(xcur())],ok=>ok&&toast("Die Expedition kehrt um."));
 const built=w=>{if(w)toast(w);else{sfx("build");toast(S.log[0][1])}save();draw(true)};
 if(d.xsell!=null)cmd("xSellRare",[],g=>{if(g){sfx("coin");toast(`Raritäten verkauft für ${f(g)} Taler.`)}});
 if(d.xpost!=null)cmd("xPost",[+d.xpost],w=>{if(w)toast(w);else{sfx("xpost",.9);toast(S.log[0][1])}save();draw(true)});if(d.xguard!=null)cmd("xGuard",[+d.xguard],built);
 if(d.segel!=null)askBox(`Segel in <b>${SEGEL[+d.segel][0]}</b>?<br><small>Das gilt für den Rest dieses Spiels.</small>`,()=>cmd("segel",[+d.segel],ok=>{if(!ok)return;toast(`Deine Segel sind ab jetzt ${SEGEL[+d.segel][0]}.`);dirty=true;save();draw(true);if(cityOn>=0)enterTown(cityOn)}),"Doch nicht","Nehmen");
 if(d.xauto!=null){const[k,v]=d.xauto.split(":").map(Number);if(k<0)XP.auto=v;else cmd("xAuto",[k,v],()=>{save();draw(true)})}
 if(d.xskip!=null&&xcur())cmd("xSkip",[xruns().indexOf(xcur())],ok=>{if(ok)toast("Der nächste Halt wird ausgelassen.");save();draw(true)});
 if(d.xsup!=null)cmd("xSupply",[XP.ships,XP.stops,XP.mode],x=>{toast(x);sfx("coin");save();draw(true)});
 if(d.xagain!=null){const l=S.exp.log[+d.xagain];if(l?.plan){XP.stops=JSON.parse(JSON.stringify(l.plan)).map(s=>s.p!=null?{p:s.p,buy:s.buy||[]}:{at:s.at});XP.mode=l.mode||0;toast("Ziele übernommen. Jetzt Schiffe wählen.")}}
 if(d.yu!=null)cmd("yardUp",[+d.yu],built);
 if(d.honanimm)return cmd("honaNimm",[d.honanimm],r=>{if(r)toast(r);save();draw(true)});if(d.honaweg)return cmd("honaWeg",[d.honaweg],()=>{save();draw(true)});
 if(d.hm!=null)cmd("heuernMin",[t],n=>{const r=minFehlt(t);if(n)sfx("coin");toast((n?`${n} ${n===1?"Mann":"Leute"} angeheuert. `:"")+(r.length?`Es fehlen noch Leute auf: ${r.map(s=>s.name).join(", ")}.`:"Alle Schiffe hier können auslaufen."));save();draw(true)});if(d.zk!=null)cmd("zutatAuto",[t,+d.zk],()=>{sfx("click",.4);save();draw(true)});if(d.last!=null)cmd("auslastung",[t,+d.last,+d.n],()=>{save();draw(true)});if(d.bk){bauK=d.bk;return draw(true)}if(d.bp){bauP=d.bp;return draw(true)}if(d.wo){const[w,i]=d.wo.split(":");return bauStart(t,w,+i)}
 if(d.hzu!=null)cmd("hausZu",[t,+d.hzu,+d.n],()=>{save();draw(true)});
 if(d.houseSale!=null)cmd("sellHouse",[t,+d.houseSale]);
 if(d.growbiz!=null)cmd("improveBiz",[t,+d.growbiz],ok=>{if(ok){sfx("build");toast(S.log[0][1])}else toast(bizUpgradeBlock(t,S.lots[t][+d.growbiz]))});
 if(d.improve!=null)cmd("improveHouse",[t,+d.improve],ok=>{if(!ok)toast("Baurecht, Rang oder Geld fehlt.")});
 if(d.tear!=null){const lot=+d.tear,old=S.lots[t][lot];return askBox("Gebäude wirklich abreißen? Nur der Bauplatz wird frei, du bekommst kein Geld zurück.",()=>{if(S.lots[t][lot]===old)cmd("tearDown",[t,lot]);save();draw(true)},"Abbrechen","Abreißen")}
 if(d.wd||d.ms)bauP="f:4";if(d.ms)cmd("mauerSpende",[t,+d.ms,+d.n],n=>{if(n)sfx("build");toast(n?S.log[0][1]:"Das geht gerade nicht.");save();draw(true)});
 if(d.stopp!=null){const lot=+d.stopp,l=S.lots[t][lot];return askBox(`Bau wirklich abbrechen? ${S.t-l.b<1?"Heute bekommst du noch alles zurück":"Du bekommst die Hälfte zurück"}: <b>${f(stoppGeld(l))} Taler</b>.${l.lv>1||l.um?" Die alte Stufe bleibt stehen.":""}`,()=>cmd("bauStopp",[t,lot],r=>{if(r){sfx("coin");toast(`Bau abgebrochen, ${f(r[1])} Taler zurück.`)}save();draw(true);if(cityOn===t)cityRefresh(true)}),"Weiterbauen","Abbrechen")}
 if(d.tw!=null)cmd("buildTower",[t,+d.tw],r=>r&&sfx("build"));if(d.wd)cmd("requestWall",[t],r=>{if(r){sfx("build");toast(S.log[0][1])}else toast(wideNo(t)||"Das geht gerade nicht.");save();draw(true)});if(d.fs)cmd("feast",[t],r=>r&&sfx("fest",.9));
 if(d.rk!=null)fit.r=+d.rk;if(d.fir!=null){fit.i=+d.fir;sfx("page",.4)}
 if(d.ys){const ds=docked(t);if(ds.length){const i=ds.indexOf(ship()),n=ds[((i<0?0:i)+ +d.ys+ds.length)%ds.length];cur=S.ships.indexOf(n);part="s"+n.id}}
 if(d.fn)forgeN=+d.fn;if(d.fg!=null)cmd("forge",[t,+d.fg,forgeN],ok=>{if(ok){sfx("build");toast(S.log[0][1])}else toast(forgeWhy(t,+d.fg,forgeN)||"Das geht gerade nicht.")});
 if(d.sp)cmd("paySuit",[+d.sp],ok=>{if(ok)sfx("coin");else toast("Dafür fehlt das Geld.")});if(d.sb)cmd("bribeJudge",[+d.sb],r=>{if(r==="ok"){sfx("coin");toast("Der Richter zwinkert. Die Klage ist vom Tisch.")}else if(r==="bad"){sfx("boom",.5);toast("Der Richter ist empört! Die Strafe steigt.")}});
 if(d.rent!=null)cmd("miete",[t,+d.rent],ok=>ok&&toast(`Miete in ${T[t][0]}: ${RENT[+d.rent][0]}.`));
 if(d.lend)cmd("lend",[t,+d.lend],r=>r&&sfx("coin"));if(d.sz)cmd("seize",[+d.sz],r=>{if(r){toast(r);sfx("coin")}});if(d.dfr)cmd("defer",[+d.dfr]);
 if(d.ub){const[id,k]=d.ub.split(":");cmd("umbauen",[+id,+k],ok=>{if(ok){sfx("build");toast(S.log[0][1])}})}
 if(d.bl){const[w,i]=d.bl.split(":");return bauLos(t,w,+i,+d.lot>=0?+d.lot:undefined)}
 if(d.ab)cmd("ausbauen",[+d.ab],ok=>{if(!ok)return;toast("Die Werft beginnt mit dem Ausbau.");sfx("build");save();draw(true)});
 if(d.ug)cmd("meisterwerk",[+d.ug,fit.i,fit.r,fit.j],r=>{if(r){fit.j=false;toast(r);sfx("build")}});
 if(d.jn){const L=byId(d.jn);if(L)cmd("anschliessen",[s.id,L.id],r=>{if(r==="ok")toast(`Die ${s.name} folgt jetzt der ${L.name}.`);else if(r)toast(r)})}if(d.lv)return kvWeg(+d.lv);if(d.dis){
  const x=byId(d.dis);if(!x)return;
  return askBox(`Konvoi der ${x.name} wirklich auflösen?`,()=>cmd("aufloesen",[x.id],()=>{save();draw(true)}),"Abbrechen","Auflösen")
 }
 if(d.dr!=null){const why=drinkWhy(t,+d.dr);cmd("drink",[t,+d.dr],ok=>{if(ok){sfx("coin");toast(["Prost! Das Bier ist kühl.","Der Wein ist gut. Man grüßt dich freundlich.","Die ganze Schenke jubelt dir zu!"][+d.dr]);save();draw(true)}else toast(why||"Das geht gerade nicht.")})}
 if(d.tip!=null)cmd("buyTip",[t,+d.tip,d.tipn?+d.tipn:null],r=>{if(/^Ein /.test(r)){sfx("coin");say(r)}tipTx={t,x:r};toast(r);save();draw(true)});
 if(d.el)cmd("runElder",[],ok=>{if(ok)sfx("coin");else toast("Das geht noch nicht.")});
 if(d.ch){const c=S.tav.find(x=>x.id===+d.ch),v=ohneCap(t);if(c)cmd("kapHeuern",[c.id,t,v?.id],ok=>{if(!ok)return;sfx("coin");{const l=CSAY.hire[c.tr]&&(c.pir?PSAY.hire:CSAY.hire[c.tr]);if(l)setTimeout(()=>toast(`${c.name}: „${l[Math.floor(Math.random()*l.length)]}“`),2500)}toast(`${c.name} ist angeheuert${v&&capOf(byId(v.id)||{})?.id===c.id?` und führt jetzt die ${v.name}`:` und wartet in ${T[t][0]}`}.`);save();draw(true)})}
 if(d.cs){const[a,b]=d.cs.split(":"),c=capById(a),v=byId(b);if(c&&v)cmd("kapSetzen",[c.id,v.id],ok=>toast(ok?`${c.name} führt jetzt die ${v.name}.`:capOf(byId(v.id)||{})?`Die ${v.name} hat schon einen Kapitän. Schick ihn erst an Land.`:`${c.name} kann hier nicht an Bord gehen.`))}
 if(d.cl){const c=capById(d.cl);if(c)cmd("kapLanden",[c.id],ok=>ok&&toast(`${c.name} wartet jetzt in ${T[capById(c.id)?.t??c.t][0]}.`))}
 if(d.cf){const c=capById(d.cf);if(c)cmd("kapEntlassen",[c.id],ok=>ok&&toast(`${c.name} ist entlassen.`))}
 if(d.tr){const[a,i]=d.tr.split(":"),c=capById(a);if(c)lehrFrage(c,+i,t)}
 if(d.act==="hpweg")return cmd("zurWerft",[[s.id]],n=>{toast(n?.length?n.map(([a,t])=>`Die ${a} fährt zur Werft nach ${T[t][0]}.`).join(" "):"Gerade ist keine Werft erreichbar.");save();draw(true)});
 if(d.act==="sailsel")return sailTo({t:sailPick});
 if(d.act==="schenke"){open(+d.to,"schenke");return}
 if(d.rwied!=null)return rWieder(+d.rwied);
 if(d.act==="rstop"){if(duoS())rDuoAuf=s.id}
 if(d.act==="rstop")return cmd("routePause",[s.id],r=>{if(r)toast(s.at<0?`Route pausiert. Die ${s.name} läuft noch ${s.to>=0?T[s.to][0]:"ihr Ziel"} an und wartet dort.`:"Route pausiert.");save();draw(true)});
 if(d.act==="rback"){rEdit=-1;rOffen=null;delete draft[s.id];if(s.rplan)cmd("routeSichern",[s.id,null],()=>{save();draw(true)});return draw(true)}
 if(d.verw){const v=+d.verw;if(cityOn!==v)enterTown(v);open(v,"kontor");SUB.kontor="verw";return draw(true)}
 if(d.rzum){const t=cityOn>=0?cityOn:s.at,x=convLead(s);if(t<0)return;rVon=x.id;if(x.at===t)part=pool(x,t)?.id||"s"+x.id;if(d.rzum==="kontor"&&cityOn!==t)enterTown(t);return open(t,d.rzum)}
 if(d.inf!=null)return cmd("hireInf",[+d.inf],r=>{toast(r==="ok"?`Dein Informant in ${T[+d.inf][0]} meldet ab jetzt jeden Tag.`:r==="fire"?"Der Informant ist entlassen.":r);save();draw(true)});
 if(d.smug)return cmd("schmuggel",[+d.smug],on=>{if(on==null)return;toast(on?"Am Sund bleibt die Laterne aus.":"Am Sund wird wieder ehrlich gezahlt.");save();draw(true)});
 if(d.jl)cmd("flagge",[+d.jl],r=>toast(r==="auf"?"Die schwarze Flagge ist gehisst. Tippe einen Händler an und wähle „Angreifen“.":r==="ab"?"Die Flagge ist eingeholt.":r));
 if(d.gplay!=null){if(MP.on)return toast("Erst den Mehrspieler beenden.");save();try{localStorage.setItem("kz-aktiv",d.gplay)}catch{}location.reload();return}
 if(d.gnew!=null){if(MP.on)return toast("Erst den Mehrspieler beenden.");save();const g=gameNew("allein","Spiel "+(games().filter(x=>x.art==="allein").length+1));try{localStorage.setItem("kz-aktiv",g.id)}catch{}location.reload();return}
 if(d.gren!=null){const g=games().find(x=>x.id===+d.gren);if(g)nameBox("Neuer Name für das Spiel",g.name,n=>{g.name=n;gamesSet();draw(true)},30);return}
 if(d.gdel!=null){const g=games().find(x=>x.id===+d.gdel);if(g)askBox(`„${g.name}“ wirklich löschen? Das Spiel ist dann weg.`,()=>{gameDel(g.id);draw(true);toast("Spiel gelöscht.")});return}
 if(d.sv){const ok=saveSlot(+d.sv);if(ok)carUI("sichern");toast(ok?`Spielstand auf Platz ${d.sv} gesichert.`:"Sichern hat nicht geklappt.")}
 if(d.ld&&loadSlot(+d.ld)){if(cityOn>=0)leaveTown();toast(`Spielstand von Platz ${d.ld} geladen.`);cur=0;draft={};enc=[];shut();centre(pos(ship()));return}
 if(d.hunt){const j=S.jobs.find(x=>x.id===+d.hunt),p=j&&(j.type==="jagd"?S.pir.find(x=>x.id===j.pid):S.nests.find(x=>x.id===j.nid)),h=j?.type==="jagd"&&p?recentReport(p):p?.found?p:p?.tips?p.hint:null;if(!h)toast(j?.type==="nest"?"Noch keine Spur. Frag in den Schenken nach Piratenverstecken.":"Frag in der Schenke nach Sichtungen.");if(h){shut();centre({x:h.x,y:h.y});return}}
 if(d.teach){const v=byId(d.teach);if(v&&foreign(v.k))return askBox(`„Lern das, hier hast du mein Schiff.“ Die ${v.name} bleibt ${werftT(t,KINDS[v.k][12])} Tage in der Werft von ${T[t][0]}. Lohn für den Werftmeister: ${f(KINDS[v.k][13])} Taler.`,()=>cmd("lernDas",[v.id,t],ok=>{toast(ok?"Der Werftmeister macht sich an die Arbeit.":"Das geht gerade nicht.");save();draw(true)}),"Abbrechen","Lern das")}
 if(d.k)cmd("buyShip",[t,+d.k],n=>{if(n){sfx("build");toast(S.log[0][1])}else if(!yardFree(t))toast(`Alle Neubauplätze der Werft sind belegt. Der nächste wird am ${dstr(yardNext(t))} frei.`);save();draw(true)});
 if(d.ac)cmd("annehmen",[+d.ac,s.id],err=>{if(err)toast(err)});
 if(d.sponsor){const [port,stage]=d.sponsor.split(":").map(Number);if(port===t)cmd("sponsorArc",[t,stage],toast)}
 if(d.arc!=null&&+d.arc===t)cmd("arcAction",[t],toast);
 if(d.arcw!=null)cmd("arcWahl",[t,+d.arcw],toast);
 if(d.lettershow!=null)cmd("brief",[d.lettershow]);
 if(d.letter){const [i,leg]=d.letter.split(":").map(Number);cmd("letterAction",[i,leg,t],ok=>{if(ok){sfx("liefer",.9);toast("Übergabe bestätigt.")}else toast("Prüfe Waren und Standort.")})}
 if(d.trackjob)cmd("auftragZeigen",[+d.trackjob]);
 if(d.dl){cmd("abgeben",[+d.dl,d.src],r=>{if(r){sfx("liefer",.9);abFenster(r)}else toast("Abgabe nicht möglich. Prüfe Auftrag, Hafen und Warenmenge.");save();draw(true)})}
 if(d.dn)cmd("donate",[t,+d.dn],ok=>{if(ok){sfx("coin");toast(S.log[0][1])}});if(d.lo){const v=d.lo==="x"?Math.round(+($("loanamt")?.value||0)/100)*100:+d.lo;if(v>0)cmd("borrow",[v],ok=>{if(ok)sfx("coin");else toast(`So viel leiht dir niemand. Höchstens ${f(loanMax())} Taler.`)});else toast(`So viel leiht dir niemand. Höchstens ${f(loanMax())} Taler.`)}if(d.rpay){const v=d.rpay==="x"?+($("loanamt")?.value||0):S.gold;cmd("repay",[v])}
 if(d.sel!=null){cur=+d.sel;mark=null;part="";centre(pos(ship()));return open(-1)}
 if(d.ko!=null&&+d.ko>=0){if(d.tab==="bauen"){buildAt=-1;if(d.rub)bauK=d.rub;if(d.bau)bauP=d.bau}if(d.tab==="rathaus"&&cityOn!==+d.ko)enterTown(+d.ko);return open(+d.ko,d.tab||"kontor")}
 if(d.kb){const[t,g,n]=d.kb.split(":").map(Number);return cmd("behalten",[t,g,n],()=>{save();draw(true)})}
 if(d.rq){rQ=+d.rq;lss("kz-rschritt",rQ);return draw(true)}
 if(d.rkop&&D){const[i,a]=d.rkop.split(":"),n=rKopie(rNorm(D),+i,a==="v"),p=D[(+i+D.length-1)%D.length];toast(n?`${n} ${n>1?"Waren":"Ware"} wie in ${T[p.t][0]} eingestellt.`:"Nichts zu übernehmen.");return draw(true)}
 if(d.rfl){rFilt=d.rfl;return draw(true)}
 if(D){rNorm(D);if(d.rx)D.splice(+d.rx,1);if(d.ra)D[+d.ra].load.push(-1);
  if(d.rzu){const x=D[d.rzu],zu=!x.zu;if(!rSuch)D.forEach(y=>y.zu=true);x.zu=zu;if(!zu&&!rSuch){if(!x.items.length)rFilt="all";setTimeout(()=>rZeig(+d.rzu))}}if(d.rall)D.forEach(x=>x.zu=d.rall==="1");
  if(d.ropt)D[d.ropt].opt=!D[d.ropt].opt;
  if(d.rsw){const[i,g]=d.rsw.split(":").map(Number);rSwitch(D,i,g)}if(d.rub)rUebrig(D[d.rub]);
  if(d.rnu){const[i,j,f,n]=d.rnu.split(":");rStell(D[i],+j,f,+n)}
  if(d.rdup){const i=+d.rdup,x=D[i];D.splice(i+1,0,{...rNeu(x.t,[x]),ab:false});x.zu=true}
  if(d.rsm){const[i,dir]=d.rsm.split(":").map(Number),k=i+dir;if(k>=0&&k<D.length)[D[i],D[k]]=[D[k],D[i]]}}
 // Route als Vorlage merken. Gleicher Name: die alte Vorlage wird ersetzt
 if(d.rsave!=null){const q=D||rDa(s)?.stops;if(!q)return;const st=JSON.parse(rSig(rNorm(rKop(q)))),l0=[...new Set(st.map(x=>T[x.t][0]))].join(" – ").slice(0,40);return nameBox("Name der Vorlage",l0,n=>{n=n.replace(/[<>&"]/g,"").trim();if(!n)return;const l=rSaved(),x=l.find(x=>x.n===n);if(!x&&l.length>=40)return toast("Du hast schon 40 Vorlagen. Lösch erst eine alte.");
  if(x)x.stops=st;else l.unshift({n,stops:st});lss("kz-routen",l);openD.add("rvon");toast(x?`Vorlage „${n}“ ersetzt.`:`Vorlage „${n}“ gespeichert. Jedes Schiff kann sie nehmen.`);draw(true)},40)}
 const rNimm=q=>{const E=draft[s.id]=rNorm(rKop(q));E.forEach(x=>x.zu=true);rSuch="";rFilt="set";openD.delete("rvon");if(rDa(s))rEdit=s.id;$("body").scrollTop=0};
 if(d.rvon){const x=byId(+d.rvon),q=x&&rQuelle(x);if(q){rNimm(q);toast(`Route der ${x.name} kopiert. ${rDa(s)?"Pass sie an, gespeichert wird beim Rausgehen.":"Tippe unten auf „Route starten“."}`)}return draw(true)}
 if(d.rlad!=null){const x=rSaved()[+d.rlad];if(x){rNimm(x.stops);toast(`Vorlage „${x.n}“ geladen. ${rDa(s)?"Pass sie an, gespeichert wird beim Rausgehen.":"Tippe unten auf „Route starten“."}`)}return draw(true)}
 if(d.rnam!=null){const l=rSaved(),x=l[+d.rnam];if(x)nameBox("Name der Vorlage",x.n,n=>{x.n=n.replace(/[<>&"]/g,"").trim()||x.n;lss("kz-routen",l);draw(true)},40);return}
 if(d.rweg!=null){const l=rSaved(),x=l[+d.rweg];if(x)askBox(`Die Vorlage <b>${x.n}</b> löschen?`,()=>{l.splice(+d.rweg,1);lss("kz-routen",l);draw(true)},"Nein","Löschen");return}
 if(d.kvbei)return cmd("anschliessen",[s.id,+d.kvbei],r=>{if(r!=="ok")return toast(r||"Das geht gerade nicht.");toast(`Die ${s.name} gehört jetzt zum Konvoi der ${byId(+d.kvbei)?.name}.`);sfx("bell",.4);save();draw(true)});if(d.konvoi)return konvoiBox(byId(+d.konvoi)||s);
 if(d.rm!=null){const da=r=>{if(r!=="ok"){if(r)toast(r);draw(true);return}if(d.rm==="kauf")sfx("coin",.5);else toast("Der Rat gilt ab dem nächsten Halt.");save();draw(true)};
  return d.rm==="kauf"?cmd("rmKauf",[s.id],da):cmd("rmNimm",[s.id,+d.rm],da)}
 if(d.act==="redit")return rAuf(s);
 if(d.act==="rfertig"){rEdit=-1;rSuch="";draw(true);$("body").scrollTop=0;return}
 if(d.act==="end")return askBox(`Die Route der <b>${s.name}</b> ganz löschen? Zum Anhalten reicht „Pausieren“.`,()=>cmd("routeAus",[s.id],()=>{delete draft[s.id];rEdit=-1;save();draw(true)}),"Nein","Löschen");
 if(d.act==="go"&&D)return cmd("routeStart",[s.id,D.map(x=>({...x,load:[...new Set(x.load.filter(g=>g>=0))]}))],r=>{if(r!=="ok"){if(r)toast(r);return}rEdit=-1;rOffen=null;delete draft[s.id];save();shut();MP.on?mpLos(.1):setSpeed(speed||last)});
 if(d.df){const[k,v]=d.df.split(":");cmd("schwierig",[k,+v]);carUI("einstellung");save();toast(`${DIFF.find(x=>x[0]===k)[1]}: ${DLV.find(x=>x[1]&&x[0]===+v)[1]}`)}
 if(d.taste!=null){if(d.taste)tasteWahl=tasteWahl===d.taste?null:d.taste;else{tasteWahl=null;TASTE={};try{localStorage.removeItem("kz-tasten")}catch{}buchTitel();toast("Alle Tasten sind wieder wie am Anfang.")}return draw(true)}
 if(d.act==="lay"){shut();layEdit(true);return}
 if(d.act==="snd"){carUI("einstellung");try{localStorage.setItem("bk-ton",muted()?"1":"0")}catch{}audioScene(true);sfx("coin")}
 if(d.act==="tmenge"){try{localStorage.setItem("kz-tipp-menge","1")}catch{}return draw(true)}if(d.act==="new")return MP.on?toast("Erst den Mehrspieler beenden."):pickGame(false);if(d.act==="mp")return mpBox();
 if(d.ko)return KO.act(d.ko);if(d.act==="xout")return codeOut();if(d.act==="xin")return codeIn();if(d.act==="xsave")return saveFile().then(()=>draw(true));if(d.act==="xsnap")return snapBox();
 save();draw(true)};
// Überseekarte: bekannten Ort antippen nimmt ihn in die Route auf oder heraus, aufs Meer tippen setzt einen Wegpunkt, Ziehen verschiebt, Mausrad zoomt
function xToggle(p){if(xcur())return;const i=XP.stops.findIndex(s=>s.p===p);if(i>=0)XP.stops.splice(i,1);else if(XP.stops.length<XMAXSTOP)XP.stops.push({p,buy:[]});else toast(`Höchstens ${XMAXSTOP} Ziele.`)}
let XDR=null,XWT=0;
const xsvgPt=(svg,e)=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(svg.getScreenCTM().inverse());return[q.x,q.y]};
// Zwei Finger: zoomen um die Mitte zwischen den Fingern
const XPT=new Map();let XPIN=null;
const xpinch=svg=>{const[a,b]=[...XPT.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,m:{clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2},svg}};
$("body").addEventListener("pointerdown",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg)return;XPT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(XPT.size===2){XDR=null;XPIN=xpinch(svg)}},true);
$("body").addEventListener("pointermove",e=>{if(!XPT.has(e.pointerId))return;XPT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!XPIN||XPT.size<2)return;XPIN.svg=document.querySelector("svg.xmap")||XPIN.svg;const n=xpinch(XPIN.svg);xzoom(XPIN.d/n.d,xsvgPt(XPIN.svg,n.m));XPIN.d=n.d;XPIN.svg.setAttribute("viewBox",xvb());clearTimeout(XWT);XWT=setTimeout(()=>draw(true),300)},true);
const xlift=e=>{XPT.delete(e.pointerId);if(XPT.size<2&&XPIN){XPIN=null;XDR=null}};
$("body").addEventListener("pointerup",xlift,true);$("body").addEventListener("pointercancel",xlift,true);
$("body").addEventListener("pointerdown",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg||e.button>0||XPIN)return;XDR={id:e.pointerId,x:e.clientX,y:e.clientY,v:{...xview()},svg,moved:false,k:xview().w/svg.getBoundingClientRect().width}});
$("body").addEventListener("pointermove",e=>{if(!XDR||e.pointerId!==XDR.id)return;const dx=e.clientX-XDR.x,dy=e.clientY-XDR.y;if(!XDR.moved&&Math.hypot(dx,dy)<8)return;XDR.moved=true;XV.x=XDR.v.x-dx*XDR.k;XV.y=XDR.v.y-dy*XDR.k;xview();XDR.svg.setAttribute("viewBox",xvb())});
$("body").addEventListener("pointerup",e=>{if(!XDR||e.pointerId!==XDR.id)return;const d=XDR;XDR=null;if(d.moved)return;const g=e.target.closest?.("g[data-xr]");if(g){xToggle(+g.dataset.xr);draw(true);return}if(xcur())return;
 const ll=xunpj(xsvgPt(d.svg,e));if(ll[0]<XW0||ll[0]>XW1||ll[1]<XS0||ll[1]>XN0)return toast("Dort endet die Karte.");if(XP.stops.length>=XMAXSTOP)return toast(`Höchstens ${XMAXSTOP} Ziele.`);
 XP.stops.push({at:[Math.round(ll[0]*10)/10,Math.round(ll[1]*10)/10]});sfx("bell",.3);draw(true)});
$("body").addEventListener("pointercancel",()=>{XDR=null});
// Breite Knopfreihen (.chips) schieben: Mausrad und Ziehen mit der Maus, am Handy macht es der Browser. Am Ende der Reihe rollt das Rad wieder das Blatt
let chipM=null,chipAus=0;
$("body").addEventListener("scroll",e=>{if(e.target.classList?.contains("chips"))chipRand(e.target)},{capture:true,passive:true});
$("body").addEventListener("touchstart",e=>{chipZug=!!e.target.closest?.(".chips")},{passive:true});for(const k of["touchend","touchcancel"])addEventListener(k,()=>{chipZug=false},{passive:true});
$("body").addEventListener("pointerdown",e=>{const n=e.pointerType==="mouse"&&!e.button&&e.target.closest(".chips");chipM=n&&n.scrollWidth>n.clientWidth+1?{n,x:e.clientX,l:n.scrollLeft}:null});
addEventListener("pointermove",e=>{if(!chipM)return;if(!(e.buttons&1)){chipM=null;chipZug=false;return}const d=e.clientX-chipM.x;if(!chipZug&&Math.abs(d)<6)return;chipZug=true;chipM.n.scrollLeft=chipM.l-d/(chipM.n.getBoundingClientRect().width/chipM.n.offsetWidth||1)});
addEventListener("pointerup",()=>{if(chipM&&chipZug)chipAus=performance.now();if(chipM)chipZug=false;chipM=null});
$("body").addEventListener("click",e=>{if(performance.now()-chipAus<60){e.stopImmediatePropagation();e.preventDefault()}},true);
$("body").addEventListener("wheel",e=>{const c=e.target.closest?.(".chips");if(!c||c.scrollWidth<=c.clientWidth+1)return;const x=c.scrollLeft;c.scrollLeft+=(e.deltaX||e.deltaY)*(e.deltaMode?16:1);if(c.scrollLeft!==x)e.preventDefault()},{passive:false});
$("body").addEventListener("wheel",e=>{const svg=e.target.closest?.("svg.xmap");if(!svg)return;e.preventDefault();xzoom(e.deltaY>0?1.25:.8,xsvgPt(svg,e));svg.setAttribute("viewBox",xvb());clearTimeout(XWT);XWT=setTimeout(()=>draw(true),250)},{passive:false});
$("body").addEventListener("toggle",e=>{const d=e.target.dataset?.dt;if(d)e.target.open?openD.add(d):openD.delete(d);if(d?.startsWith("sb-")){const m=lsj("kz-sbzu",{});m[d]=e.target.open?1:0;lss("kz-sbzu",m)}if(d==="preisbuch"&&e.target.open&&!e.target.querySelector("p,table,button"))draw(true)},true);
// Neues Spiel: frei oder als Karriere
// Spielstand auf ein anderes Gerät bringen: Code zeigen, kopieren, teilen, als Datei; Code oder Datei einfügen
const standOf=gameInfo;
function codeOut(){packState().then(c=>{const g=$("ask"),lang=c.length>8000,datei=()=>new File([c],fileName(),{type:"text/plain"});if(g.open)g.close();
 g.innerHTML=`<p><b>Dein Spielstand-Code</b><br><small>${standOf(S)}, ${f(c.length)} Zeichen. ${lang?"<b>Der Code ist lang, manche Apps schneiden ihn ab.</b> Nimm besser die Datei und schick sie dir selbst. Auf dem anderen Gerät: Einstellungen, Code einfügen, Datei wählen.":"Schick ihn dir selbst als Nachricht oder Mail, oder sichere ihn als Datei. Auf dem anderen Gerät: Einstellungen, Code einfügen."}</small></p><textarea id="xcode" class="code" readonly rows="5" spellcheck="false">${c}</textarea><div class="row"><button id="xcopy">Kopieren</button>${navigator.share?'<button id="xshare">Teilen</button>':""}<button id="xfile"${lang?' class="go"':""}>Als Datei</button></div><div class="row"><button class="go" id="xok">Fertig</button></div>`;
 g.showModal();const ta=$("xcode"),done=()=>toast("Code kopiert. Jetzt auf dem anderen Gerät einfügen.");
 $("xcopy").onclick=()=>{const old=()=>{ta.focus();ta.select();try{document.execCommand("copy");done()}catch{toast("Bitte den Code markieren und kopieren.")}};navigator.clipboard?.writeText(c).then(done,old)??old()};
 if($("xshare"))$("xshare").onclick=()=>{const d={files:[datei()]};navigator.share(navigator.canShare?.(d)?d:{title:"Kenilzia Spielstand",text:c}).catch(()=>{})};
 $("xfile").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/plain"}));a.download=fileName();document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);localStorage.setItem("kz-datei",Date.now());toast("Die Datei wird gespeichert.")};
 $("xok").onclick=()=>g.close()})}
function codeIn(){const g=$("ask");g.innerHTML=`<p><b>Spielstand-Code einfügen</b><br><small>Füge den Code vom anderen Gerät ein oder wähle die Datei. Dein jetziger Stand wird ersetzt, sichere ihn vorher auf einem Platz, wenn du ihn behalten willst.</small></p><textarea id="xin" class="code" rows="5" spellcheck="false" placeholder="KZ1.…"></textarea><input type="file" id="xpick" accept=".txt,.json,text/plain,application/json" hidden><div class="row">${navigator.clipboard?.readText?'<button id="xpaste">Aus Zwischenablage</button>':""}<button id="xfilein">Datei wählen</button></div><p id="xerr" class="warn" hidden></p><div class="row"><button id="xno">Abbrechen</button><button class="go" id="xload">Laden</button></div>`;
 g.showModal();const ta=$("xin"),err=m=>{$("xerr").textContent=m;$("xerr").hidden=false};
 if($("xpaste"))$("xpaste").onclick=()=>navigator.clipboard.readText().then(t=>ta.value=t,()=>err("Kein Zugriff auf die Zwischenablage. Lange ins Feld tippen und Einfügen wählen."));
 $("xfilein").onclick=()=>$("xpick").click();$("xpick").onchange=e=>{const fl=e.target.files[0];if(fl)fl.text().then(t=>ta.value=t)};
 $("xno").onclick=()=>g.close();
 $("xload").onclick=()=>unpackState(ta.value).then(o=>{if(!o)return err(codeCut(ta.value)?`Der Code ist unvollständig, das Ende fehlt. Angekommen sind ${f(ta.value.trim().length)} Zeichen. Schick dir den Stand vom anderen Gerät als Datei und tippe hier auf „Datei wählen“.`:"Dieser Code passt nicht. Bitte ganz kopieren, er beginnt mit KZ1.");g.close();askBox(`Stand vom <b>${standOf(o)}</b> laden?<br><small>Dein jetziger Stand (${standOf(S)}) wird ersetzt.</small>`,()=>useState(o),"Abbrechen","Laden")})}
function useState(o){resetDesk();upgrade(o);if(cityOn>=0)leaveTown();cur=0;part="";enc=[];draft={};save();shut();centre(pos(ship()));draw(true);toast("Spielstand geladen.")}
function firstTip(){let t;try{t=localStorage.getItem("bk-tipp")}catch{}if(!t&&!sheet)toast(dv("{{Stadt halten öffnet sie. Doppeltippen startet die Schnellreise. Einmal auf den roten Punkt tippen segelt mit 1×.|Stadtbild anklicken öffnet die Stadt. Linksklick auf den Punkt segelt mit 1×, Rechtsklick im Zeitraffer.}}"))}
function newGame(car,gold,home){const first=$("purse").style.visibility==="hidden";$("purse").style.visibility="";resetDesk();$("dlg").close();if(cityOn>=0)leaveTown();if(car){freshCareer();if(car===2){S.gold=3000;carKenner()}}else{fresh(home);if(gold)S.gold=gold;S.cash=[]}S.col=sailNew;S.colFix=1;sailPick=HOME;cur=0;tab="markt";speed=.1;draft={};part="";target=20;enc=[];lastRank=0;bellFresh();save();shut();centre(pos(ship()));if(first)setTimeout(firstTip,500)}
$("no").onclick=()=>$("dlg").close();$("dlgkonto").onclick=()=>KO.act("an");$("dlgkneu").onclick=()=>KO.act("neu");$("dlgkohne").onclick=()=>pickTeil(false);$("yescar").onclick=()=>newGame(true);$("yeskenn").onclick=()=>newGame(2);
// Segelfarbe für das neue Spiel, gewählt im Startfenster
let sailNew=0;
$("dlg").addEventListener("click",e=>{const c=e.target.closest("[data-segel]");if(c){sailNew=+c.dataset.segel;return put($("dlgsail"),sailPickHtml(sailNew))}const b=e.target.closest("[data-free]");if(b)newGame(false,+b.dataset.free,+$("homesel").value)});
// Beim ersten Start ohne Abbrechen (Esc schließt dann nicht)
$("dlg").addEventListener("cancel",e=>{if($("no").hidden)e.preventDefault()});
// Startfenster in zwei Schritten: beim allerersten Start erst das Konto (oder ohne), dann die Wahl des Spiels
function pickTeil(konto){$("dlgkb").hidden=!konto;$("dlgwahl").hidden=konto;$("dlgw").textContent=konto?"Schön, dass du da bist. Willst du ein Konto?":$("no").hidden?"Wie willst du spielen? Beides lässt sich später neu beginnen.":"Dein Spielstand mit allen Schiffen wird gelöscht. Wie willst du spielen?";$("dlg").scrollTop=0}
function pickGame(first){put($("dlgsail"),sailPickHtml(sailNew));$("careerCity").textContent=CAREER_CITY;$("dlgh").textContent=first?"Willkommen in Kenilzia!":"Neu anfangen?";$("no").hidden=first;pickTeil(first&&!KO.da()&&games().length<2);put($("homesel"),T.map(([n],i)=>[n,i]).sort((a,b)=>a[0].localeCompare(b[0],"de")).map(([n,i])=>`<option value="${i}" ${i===CAREER_HOME?"selected":""}>${n}${ICY.includes(i)?" (eisig)":""}</option>`).join(""));$("dlg").showModal()}

// Fenster schließen durch Klick daneben, aber erst ab etwa 5 mm Abstand (NEBEN). Begegnungen (#enc), Vorgeschichte und erster Start bleiben offen
for(const id of["fin","ask","dlg"]){const d=$(id);let on=false;const weg=e=>{const r=d.getBoundingClientRect();return Math.max(r.left-e.clientX,e.clientX-r.right,r.top-e.clientY,e.clientY-r.bottom)>=NEBEN};
 d.addEventListener("pointerdown",e=>{on=e.target===d&&weg(e)});
 d.addEventListener("click",e=>{if(!on||e.target!==d||!weg(e))return;on=false;if(id==="fin"&&$("sskip")||id==="dlg"&&$("no").hidden||d.querySelector("[data-fest]"))return;d.close();save()})}
$("mktbtn").onclick=()=>{sfx("page",.7);kDuoSet(!duoK());draw(true);limit()};
$("routebtn").onclick=()=>{sfx("page",.7);if(wide()&&mode==="town"&&tab==="markt"){const du=duoS(),x=du||routeShip()||convLead(ship());rDuoAuf=du?-1:x.id;if(x.route){rDuo=!du;try{localStorage.setItem("kz-duo",rDuo?"1":"0")}catch{}}draw(true);limit();if(!du)carUI("schiffblatt");return}if(mode==="ship"&&tab==="route"){const b=routeBack;routeBack=null;if(b?.view>=0){open(b.view,b.tab);return}tab="ladung"}
 else{const s=routeShip();if(!s)return;const b={view:mode==="town"?view:-1,tab};cur=S.ships.indexOf(s);if(b.view>=0)part=pool(s,b.view)?.id||"s"+s.id;mode="ship";view=-1;tab="route";routeBack=b;carUI("schiffblatt")}
 draw(true);$("body").scrollTop=0;limit()};
// Das Band rollt das Blatt aus: erst neu füllen, dann von oben aufdecken
$("postbtn").onclick=()=>{postSide=!postSide;sfx("page",.7);draw(true);const b=$("body");b.scrollTop=0;b.classList.remove("rollt");void b.offsetWidth;b.classList.add("rollt")};
$("body").addEventListener("animationend",e=>{if(e.target===$("body"))e.target.classList.remove("rollt")});

/* Begegnungen auf See: Piraten, Verstecke, Händler unter schwarzer Flagge */
let encNow=null;const GLUECK=/Sieg|entkommt|ausgehoben|entert|versenkt|schlägt|erobert|erbeut/i;
const foeOf=e=>e.p||e.n||e.r;
function showEnc(){speed=.1;draw(true);const ok=e=>S.ships.includes(e.s)&&(e.p?S.pir.includes(e.p):e.n?S.nests.includes(e.n):S.riv.includes(e.r));while(enc.length&&!ok(enc[0]))enc.shift();if(!enc.length){encNow=null;$("enc").open&&$("enc").close();return}
 if(encNow!==enc[0]&&enc[0].p)sfx("pirsicht",.9);const e=encNow=enc[0],{s}=e,x=foeOf(e),a=fleetStr(s),b=e.r?rstr(e.r):pstr(x),fl=flock(s).length,od=autoOdds(s,x,e.p?"p":e.n?"n":"r"),oe=e.p?autoOdds(s,x,"p",ENTERK):od;cur=S.ships.indexOf(s);centre(pos(s));
 const shine=x.q>30?" Das Schiff glänzt verdächtig: eine seltene Prise!":"";
 const head=e.p?`<h2>${e.mine?"Eingeholt!":"Piraten!"}</h2><p style="margin-top:6px">${e.mine?`Die ${s.name} hat ${x.name}${x.n>1?` (${x.n} Schiffe)`:""} eingeholt.`:`${x.name}${x.n>1?` mit ${x.n} Schiffen`:""} hält mit gehisster Flagge auf die ${s.name} zu.`}${shine}${kaptOf(x).length?` Bei ihm ${kaptOf(x).length>1?"fahren":"fährt"} ${kaptOf(x).map(e=>`deine ${e.s.name}`).join(" und ")}. Hol sie dir zurück!`:""}${x.flot?` Das ist die Flotte, die nach ${T[x.flot.t][0]} will. Schlägst du sie hier, ist die Stadt gerettet.`:""}</p>`
  :e.n?`<h2>${x.gv?"Die Festung":x.lager?"Das Räuberlager":"Das Versteck"}</h2><p style="margin-top:6px">Vor der ${s.name} liegt ${x.name}: ${x.lager?`eine Schanze aus Treibholz, zwei Boote und ein paar Hütten. Dort lagert Beute.${fl?"":" Zu zweit geht es leichter."}`:`Schanzen, Geschütze und eine Menge Gesindel. Dort lagert Beute.${fl>3?"":" Vier Schanzen und Wachschiffe: Komm mit mindestens vier bis fünf guten Schiffen, darunter ist es sehr schwer."}`}</p>`
  :`<h2>Prise in Sicht</h2><p style="margin-top:6px">${s.jolly?"Unter schwarzer Flagge kommt":"Mit Kurs auf Angriff kommt"} die ${s.name} an ein Handelsschiff von ${S.houses[x.house||0].n} heran: ${label(x)}.${shine}</p>`;
 $("enc").innerHTML=head+`${dangerLine(a,b,od)}<div class="vs"><div>${shipPic(s.k,grade(s),s.jolly)}<small>${s.name}${fl?` + ${fl} im Konvoi`:""}</small>${guns(kLv(a),"me")}<small>${armList(s)}, ${s.crew} Mann, Zustand ${Math.round(s.hp)} %</small></div><div>${e.n?"":shipPic(x.k??1,100+plus(x),!!e.p)}<small>${e.n?(x.gv?"Festung":x.lager?"Räuberlager":"Versteck"):e.r?`Händler${x.esc?.length?` + ${x.esc.length} im Zug`:""}`:x.name+(x.n>1?` (${x.n} Schiffe)`:"")}</small>${guns(kLv(b),"foe")}<small>${e.n?"befestigt":label(x)}, ${x.crew||"viele"} Mann</small></div></div>
 ${e.p?`<p class="ph">Im schnellen Kampf entkommt der Gegner zu ${pct(od.esc)} %, eine Niederlage droht zu ${pct(od.lose)} %. Entern kostet Leute, bringt aber das Schiff und mehr von seinen Waffen.${fleetFull()?" Gerade geht es nicht: Deine Flotte ist voll.":""}</p>`:`<p>Selbst gesteuert entscheidet dein Geschick. Im schnellen Kampf: Sieg etwa ${pct(od.win)} %, ${e.n?"":`der Gegner entkommt etwa ${pct(od.esc)} %, `}Niederlage etwa ${pct(od.lose)} %. Entern kostet immer Leute.${e.r&&fleetFull()?` <b>Deine Flotte ist voll</b> (${S.ships.length+S.orders.length} von ${maxShips()}): Geenterte Schiffe räumt ihr nur aus und versenkt sie.`:""}</p>${e.r&&!warOn(x.house||0)?(w=>`<p class="${w?"why":"ph"}">${w?`In Sichtweite: ${w}. Vielleicht verklagt man dich.`:rufWeg(nearest(here(s)))?`Niemand in Sichtweite. Aber in ${T[nearest(here(s))][0]} ist dein Ruf so schlecht, dass man dich auch ohne Zeugen verklagt.`:"Niemand in Sichtweite. Keine Klage zu befürchten."}</p>`)(sehWer(s,x)):""}`}
 ${e.kurs?`<p class="ph">${kursTx(e.kurs)}</p>`:""}<div class="row"><button class="go" data-en="steer">${s.guns||e.p?"Selbst steuern":"Selbst steuern (entern oder ausweichen)"}</button>${e.p?`<button class="go" data-en="${e.mine?"jagd":"lenken"}">${capOf(s)?"Kapitän":"Steuermann"} machen lassen</button></div><p class="ph">Oder gib selbst den Befehl:</p><div class="row encbef">`:""}<button data-en="auto" ${e.p&&fleetFull()?'disabled title="Deine Flotte ist voll"':""}>${e.p?`Entern<small>${pct(oe.win)} % · ${x.n>1?`bis ${x.n} Schiffe`:"Schiff"} + Beute</small>`:e.r?fleetFull()?"Entern (nur Beute, Flotte voll)":x.esc?.length?`Entern (bis zu ${x.esc.length+1} Schiffe + Beute)`:"Entern (Schiff + Beute)":"Stürmen"}</button>${e.r?`<button data-en="sink">Versenken (nur Beute)</button>`:e.p?`<button data-en="sink">Versenken<small>${pct(od.win)} % · nur Beute</small></button>`:""}${e.p?`<button data-en="flee">Fliehen<small>${Math.round(fleeChance(s,x)*100)} %</small></button><button data-en="yield">Aufgeben<small>${load(s)?`kostet ${WEGGIB*100} % der Ladung`:"kostet Lösegeld"}</small></button>`:`<button data-en="leave">${e.n?"Abziehen":"Vorbeiziehen"}</button>`}</div>`;
 if(!$("enc").open)$("enc").showModal();$("enc").querySelector("button:not([disabled])").focus()}
$("enc").addEventListener("cancel",e=>e.preventDefault());
$("enc").onclick=e=>{const b=e.target.closest("[data-en]");if(!b||!encNow)return;const x=encNow,{s}=x,k=b.dataset.en;
 if(k==="ok"){logGesehen();enc.shift();encNow=null;$("enc").close();if(enc.length)return showEnc();save();draw(true);if(S.ships.includes(s)&&!moving(s)&&s.at<0)near(pos(s));return}
 if(k==="steer"){enc.shift();encNow=null;$("enc").close();return startBattle(x.p?"pirat":x.n?"nest":"handel",s,foeOf(x),x.kurs)}
 const typ=x.p?"p":x.n?"n":"r",fid=foeOf(x).id;
 if(k==="leave"){cmd("begegnung",[s.id,typ,fid,"leave"]);enc.shift();encNow=null;$("enc").close();if(enc.length)showEnc();else draw(true);return}
 if(k!=="yield")sfx("boom");const rk=foeOf(x).k??1;cmd("begegnung",[s.id,typ,fid,k],r=>{
 $("enc").innerHTML=`<h2>${GLUECK.test(r)?"Glück gehabt":"Bitter"}</h2>${x.r&&/entert/.test(r)&&!/Konvoi/.test(r)?kaperAnim(s,rk,/gehört jetzt dir/.test(r)):""}${siegHtml(r,rk,!!x.p)}<p style="margin-top:8px">${beuteWeg(r)}</p>${beuteHtml(r)}${capHtml(s,GLUECK.test(r)?"win":"lose")}<div class="row"><button class="go" data-en="ok">Weiter</button></div>`;$("enc").querySelector("button").focus({preventScroll:true});$("enc").scrollTop=0;save()})};

// Fenster, wenn etwas fertig gebaut ist
// Neue Angebote (Großvorhaben, Briefe) stehen getrennt von dem, was wirklich fertig ist
const NEUAN=/^Ein Großvorhaben wartet|^Ein versiegelter Brief ist eingetroffen/;
// Ergebnis eines Meisterwerks: groß und in Farbe, damit man es auf einen Blick sieht
const MWERK=/^Meisterwerk! | ist misslungen/;
function mwBox(x){const ok=/^Meisterwerk!/.test(x),heil=/Meisterbrief bewahrt/.test(x),z=x.match(/(-?\d+) → (-?\d+)/),d=z?z[2]-z[1]:0;
 return`<div class="mwerk ${ok?"gut":heil?"heil":"weh"}"><strong>${ok?"Juhu, geklappt!":heil?"Misslungen, aber gerettet":"Misslungen!"}</strong>${z?`<div class="mwz"><span>${z[1]}</span> → <b>${z[2]}</b> <i>${d>0?"+":"−"}${Math.abs(d)} Güte</i></div>`:""}<p>${x.replace(/^Meisterwerk! /,"").replace(/: (Güte )?-?\d+ → -?\d+\./,".")}</p></div>`}
const ARGER=/verklagt dich|^Pfändung|ächtet/;
function showDone(){const mw=DONE.filter(x=>MWERK.test(x)),gut=mw.some(x=>/^Meisterwerk!/.test(x)),alle=DONE.splice(0).filter(x=>!MWERK.test(x)),neu=alle.filter(x=>NEUAN.test(x)),a=alle.filter(x=>!NEUAN.test(x)),P=l=>l.map(x=>`<p style="margin-top:8px">${x}</p>`).join("");sfx(mw.length?gut?"ach":"ground":a.some(x=>/^Großvorhaben erfüllt/.test(x))?"triumph":a.some(x=>/^Die Expedition ist nach/.test(x))?"xheim":a.some(x=>/^Von der Expedition kehrt niemand/.test(x))?"xweg":!a.length?"aufgabe":a.every(x=>/gescheitert|gesunken|sinken|kündigt|ächtet|verklagt|Pfändung|verloren|leer\b/.test(x))?"horn":"mini",.8);$("fin").innerHTML=`${mw.map(mwBox).join("")}${a.length?`<h2>${a.every(x=>/gescheitert|kündigt den Liefervertrag/.test(x))?"Nicht geschafft":a.every(x=>ARGER.test(x))?"Ärger mit der Stadt":"Fertig!"}</h2>${P(a)}`:""}${neu.length?`<h2${a.length?' style="margin-top:14px"':""}>Neue Angebote</h2>${P(neu)}<p style="margin-top:8px"><small>Alles freiwillig. Den Lohn gibt es erst, wenn du es geschafft hast.</small></p>`:""}<div class="row"><button class="go" id="finok">${mw.length&&!a.length?gut?"Prächtig":"Weiter":!a.length?"Alles klar":a.some(x=>/gescheitert|kündigt den Liefervertrag/.test(x))?"Weiter":a.some(x=>ARGER.test(x))?"Verstanden":"Schön"}</button></div>`;$("fin").showModal();$("finok").onclick=()=>$("fin").close();$("finok").focus()}
let t0=0,painted=0,lastRank=-1;
// Die Welt um dt Sekunden weiterrechnen, in kleinen Schritten, bis etwas passiert
function weltSchritt(dt){const w=[],n0=DONE.length;for(let n=Math.ceil(dt*speed/.15),i=0;i<n&&!w.length&&!FERTIG.length;i++)w.push(...advanceAll(dt*speed/1.5/n));dirty=true;if(MP.on&&!S.fams&&DONE.length>n0)mpSend({typ:"fertig",list:DONE.slice(n0)});return w}
const neuerTag=()=>{if(Math.floor(S.t)!==day){day=Math.floor(S.t);save();if(day>0&&day%7===0&&!MP.on)weekBackup();draw()}};
// Mehrspieler: Liegt der Gastgeber im Hintergrund (anderes Fenster), malt der Browser nichts mehr. Die Welt läuft dann im Takt von mpPump weiter, sonst stünde sie auch beim Mitspieler
let weltT=0;function weltLauf(now){const dt=Math.min(1.5,(now-weltT)/1000);weltT=now;if(!speed||dt<=0)return;const w=weltSchritt(dt);if(w.length){mark=null;mpEvents(w)}FERTIG.length=0;neuerTag()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-t0)/1000);t0=now;weltT=Date.now();audioScene();if(S.storms&&S.storms.length>(frame.st||0)){sfx("storm",.6);const st=S.storms[S.storms.length-1],v=S.ships.find(s=>s.at<0&&Math.hypot(here(s)[0]-st.x,here(s)[1]-st.y)<st.r+200);if(v)capToast(v,"storm")}frame.st=S.storms?.length||0;
 if(speed&&!mpGuest()&&(MP.on||!enc.length&&!war)&&(MP.on||!($("ask").open&&$("ask").querySelector(".hullAlert")))){const w=weltSchritt(dt);
  if(w.length&&MP.on){mark=null;mpEvents(w)}else if(w.length){speed=.1;mark=null;const e=w.filter(o=>o.p||o.n||o.r);if(e.length){enc.push(...e);showEnc()}else{cur=Math.max(0,S.ships.indexOf(w[0].s));arrived(w[0].s)}}
  neuerTag()}
 if(DONE.length&&!war)bellQuiet();
 if(FERTIG.length&&!war){const a=FERTIG.splice(0),halt=!MP.on&&speed>.1;if(halt){speed=.1;save();draw()}if(halt||cityOn<0)toast(a[0]+(a.length>1?` · ${a.length-1} mehr in der Glocke`:"")+(halt?" Zeitraffer aus.":""))}
 if(DONE.length&&!war&&!enc.length&&!$("fin").open&&!$("enc").open&&!$("dlg").open)showDone();
 askAlt();xTon();hafenTon();carTick();bellTick(now);kartenTick(now);yrPop();wahlPop();spurPop();linPop();flotPop();duellPop();preisPop();zwPop();gelPop(now);rennPop();warnHull();
 if(S.rank!==lastRank){if(lastRank>=0&&S.rank>lastRank){sfx("rang",.9);toast(`Neuer Rang: ${RANKS[S.rank][0]}!`)}lastRank=S.rank}
 if(war)return;// Im Gefecht sieht man Karte und Stadt nicht, also ruhen sie
 cityStep(dt);KZTIERE.step(dt);KZLEUTE.step(dt);REGUNG.step(dt);if(cityOn>=0&&innerWidth>=800&&now-CV.drag>220&&now-painted>600){painted=now;mini()}if(cityOn<0&&V.w>1&&(dirty||hold||!calm.matches&&now-painted>30)){dirty=false;painted=now;paint(now);carRing(now)}}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({s:saved}));
try{last=+localStorage.getItem("bk-tempo")||.1}catch{}if(last===2)last=5;if(![.1,.5,5].includes(last))last=.1;
const start=d=>{let x=d?.s,o;let alt=false;try{const key=gameAct().key;x??=localStorage.getItem(key);if(x==null&&key==="kenilzia"){x=localStorage.getItem("bernsteinkurs");alt=x!=null}}catch{}try{o=JSON.parse(x)}catch{}
 let reset=false;try{if(o?.v===3&&o.world===2){S=o;upgrade(o)}else{reset=!!o;fresh()}}catch(err){console.error(err);fresh()}
 if(alt&&!reset)setTimeout(()=>toast("Dein Spielstand aus Bernsteinkurs wurde übernommen. Dort bleibt er unverändert."),400);
 if(reset)setTimeout(()=>toast("Neue Welt mit Flüssen und neuen Städten: Dein Spiel beginnt von vorn."),400);
 // Erster Start: Geld und Wochenbilanz erst nach der Wahl, der Hinweis erst nach dem Dialog
 if(!o){$("purse").style.visibility="hidden";setTimeout(()=>pickGame(true),600)}
 stir();target=S.ships[0].at===20?10:20;save();draw(true);size.observe(cv);document.fonts?.ready.then(()=>dirty=true);
 if(o)firstTip();requestAnimationFrame(frame)};
hot?.ready?hot.ready(start):start(hot?.data);

// Als App installierbar: Offline-Speicher anmelden
// Neue Version: sobald der neue Service Worker übernimmt, einmal neu laden (Spielstand ist gespeichert)
if("serviceWorker"in navigator&&location.protocol!=="file:"){const had=!!navigator.serviceWorker.controller;let re=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||re)return;re=true;try{save()}catch{}location.reload()});
 addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>setInterval(()=>r?.update?.().catch(()=>{}),600000)).catch(()=>{}))}

window.addEventListener("load",()=>{if(window.requestIdleCallback)requestIdleCallback(warmHarbour,{timeout:2500});else setTimeout(warmHarbour,700)})

$("body").addEventListener("input",e=>{
 const el=e.target;
 if(el.dataset.vol==="mus")el.parentElement.querySelector("output").value=el.value;
 if(el.id==="guideSearch"){helpQuery=el.value;$("guideList").innerHTML=guideResults()}
 if(el.id==="layerGoods"){(S.layers??={}).goods=+el.value;save();dirty=true}
 if(el.id==="squadPort")fleetDest=+el.value;
 if(el.dataset.squad){const id=+el.dataset.squad;if(el.checked)fleetChosen.add(id);else fleetChosen.delete(id)}
});

// Spielstand vor dem automatischen Aufräumen des Browsers schützen (Chrome gibt das meist still frei, besonders als installierte App)
try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}

// ---------- Sicherung: einmal pro Woche als Datei (Erinnerung), dazu jeden Tag eine Kopie im Browser (die letzten 7) ----------
const fileName=()=>`kenilzia-${new Date().toISOString().slice(0,10)}-jahr${year(S.t)}-vermoegen-${Math.round(worth())}.txt`,BKDAY=864e5,lastFile=()=>+localStorage.getItem("kz-datei")||0;
function saveFile(){return packState().then(c=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/plain"}));a.download=fileName();document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);localStorage.setItem("kz-datei",Date.now());toast("Sicherung wird als Datei gespeichert (meist im Ordner Downloads).")})}
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("kz-mehr",1);r.onupgradeneeded=()=>r.result.createObjectStore("sich",{keyPath:"k"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function snapshot(){try{const db=await idb(),c=await packState(),k=new Date().toISOString().slice(0,10),st=db.transaction("sich","readwrite").objectStore("sich");
 st.put({k,c,t:S.t,w:Math.round(worth())});const keys=await new Promise(r=>{const q=st.getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])});keys.sort();for(const x of keys.slice(0,Math.max(0,keys.length-7)))st.delete(x)}catch{}}
async function snapList(){try{const db=await idb();return await new Promise(r=>{const q=db.transaction("sich").objectStore("sich").getAll();q.onsuccess=()=>r(q.result.sort((a,b)=>a.k<b.k?1:-1));q.onerror=()=>r([])})}catch{return[]}}
function snapBox(){snapList().then(L=>{const g=$("ask");if(g.open)g.close();g.innerHTML=`<p><b>Kopien im Browser</b><br><small>Jeden Tag, an dem du spielst, legt das Spiel eine Kopie an und behält die letzten sieben. Sie helfen, wenn etwas schiefgeht, aber nicht, wenn die Browserdaten gelöscht werden. Dafür ist die Datei da.</small></p>${L.length?L.map((o,i)=>`<div class="row"><span>${o.k.split("-").reverse().join(".")} · ${date(o.t)} ${year(o.t)} · Vermögen ${f(o.w)}</span><button data-snap="${i}">Laden</button></div>`).join(""):"<p>Noch keine Kopie.</p>"}<div class="row"><button class="go" id="snapok">Schließen</button></div>`;g.showModal();
 $("snapok").onclick=()=>g.close();g.querySelectorAll("[data-snap]").forEach(b=>b.onclick=()=>unpackState(L[+b.dataset.snap].c).then(o=>{if(!o)return toast("Diese Kopie ist beschädigt.");g.close();askBox(`Stand vom <b>${standOf(o)}</b> laden?<br><small>Dein jetziger Stand (${standOf(S)}) wird ersetzt.</small>`,()=>useState(o),"Abbrechen","Laden")}))})}
function backupCheck(){if(MP.on)return;const now=Date.now();if(now-(+localStorage.getItem("kz-snap")||0)>BKDAY/2){localStorage.setItem("kz-snap",now);snapshot()}if(KO.frisch())return;
 const first=+localStorage.getItem("kz-erst")||(localStorage.setItem("kz-erst",now),now),lf=lastFile();
 if(now-Math.max(lf,first)>7*BKDAY&&!$("ask").open&&!$("fin")?.open&&now-(+localStorage.getItem("kz-frag")||0)>BKDAY){localStorage.setItem("kz-frag",now);
  askBox(`<b>Zeit für eine Sicherung</b><br><small>${lf?`Deine letzte Sicherungsdatei ist ${Math.floor((now-lf)/BKDAY)} Tage alt.`:"Du hast noch keine Sicherungsdatei."} Speichere den Spielstand einmal pro Woche als Datei, am besten zusätzlich in Google Drive oder per Mail an dich. Zurückholen: ⚙ → Sicherung laden → Datei wählen.</small>`,()=>saveFile(),"Später","Datei speichern")}}
setTimeout(backupCheck,8000);setInterval(backupCheck,10*60e3);
