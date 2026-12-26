// Befehle: Jede Handlung des Spielers, die den Spielstand ändert, läuft über cmd(name, [werte], fertig).
// Allein wird der Befehl sofort ausgeführt und fertig(ergebnis) gleich aufgerufen.
// Im Mehrspieler schickt der Gast ihn an den Gastgeber (NET.send), fertig kommt dann später mit der Antwort.
// Werte nur einfach halten (Zahlen, Texte, Listen): Schiffe als id, Kapitäne als id, nie ganze Objekte. Kein DOM hier.

// Hilfen, die Befehle und Oberfläche beide brauchen
const docked=t=>S.ships.filter(s=>s.at===t&&!s.away);
const byId=id=>S.ships.find(s=>s.id===+id);
const convLead=s=>s.lead?byId(s.lead)||s:s;
function pool(L,t){const sh=members(L).filter(v=>v.at===t);if(sh.length<2)return null;return{id:"c"+L.id,name:"Konvoi der "+L.name,conv:sh,get at(){return L.at},cap:sum(sh.map(room)),arms:[],hold:G.map((_,g)=>sum(sh.map(v=>v.hold[g]))),paid:G.map((_,g)=>sum(sh.map(v=>v.paid[g])))}}
const capById=id=>S.caps.find(c=>c.id===+id);

// Handelspartner im Markt aus einem Kürzel: "k" Kontor, "s<id>" Schiff, "c<id>" Konvoi, "x<id>" Umladen zwischen Schiff und Kontor
function partner(t,p){p=String(p||"");const k=S.kon[t],ds=docked(t),own=id=>ds.find(v=>v.id===+id);
 if(p[0]==="c"){const L=own(p.slice(1)),x=L&&pool(L,t);return x?{m:"c",x}:null}
 if(p[0]==="s"){const x=own(p.slice(1));return x?{m:"s",x}:null}
 if(p[0]==="x"){const v=own(p.slice(1));return v&&k?{m:"x",x:pool(convLead(v),t)||v,k}:null}
 if(p==="k"&&k)return{m:"k",x:k};return null}

// Route im Konvoi: Hat das Führungsschiff L keine eigene, gilt die eines Mitfahrers für alle (laufend vor pausiert vor geplant).
// Eine laufende geht auch vor, wenn L nur eine pausierte oder geplante hat, die beiden tauschen dann. routeVon gibt den Mitfahrer oder null
const rStufe=x=>x.route?3:x.oldRoute?2:x.rplan?1:0;
function routeVon(L,X){const q=[...X].sort((a,b)=>rStufe(b)-rStufe(a))[0],n=q?rStufe(q):0;return n&&(!rStufe(L)||n===3&&!L.route)?q:null}
// Vor dem Zusammenlegen aufrufen: gibt eine Funktion, die danach die Route umhängt und eine laufende weiterfahren lässt
function routeMit(L,X){const q=routeVon(L,X);if(!q)return()=>{};const lief=!!q.route,neu={r:q.route||q.oldRoute,p:q.rplan},alt={r:L.oldRoute,p:L.rplan};
 return()=>{const setz=(s,o)=>{s.route=null;if(o.r)s.oldRoute=o.r;else delete s.oldRoute;if(o.p)s.rplan=o.p;else delete s.rplan};
  setz(q,alt);setz(L,neu);if(q.rfam)L.rfam={...q.rfam};if(lief)CMD.routeWieder(L.id)}}

const CMD={
 // Segelfarbe im Einzelspiel (im Mehrspieler beim Eröffnen oder Beitreten gewählt)
 segel(c){if(S.players||!SEGEL[c]||S.colFix)return false;S.col=c;S.colFix=1;return true},
 // Markt: Ergebnis {k: Fässer, v: Geld, das die Kasse verlassen hat (Verkauf negativ)}
 kauf(t,p,g,n){const d=partner(t,p);if(!d||d.m==="x")return{k:0,v:0};const g0=S.gold,[k]=d.m==="c"?tradeConv(d.x.conv,g,n):trade(d.x,g,n);return{k:k||0,v:g0-S.gold}},
 zurueck(t,p,g,m,money){const d=partner(t,p);if(!d||d.m==="x")return false;return!!(d.m==="c"?undoConv(d.x.conv,g,m,money):undoTrade(d.x,g,m,money))},
 umladen(t,p,g,n){const d=partner(t,p);return d&&d.m==="x"?shift(d.x,d.k,g,n):0},
 // Segeln: d ist {t: Stadt} oder {p: [x,y]}. Gibt "ok" zurück, "route" (Route wartet jetzt) oder den Grund, warum es nicht geht
 segeln(id,d){const s=byId(id);if(!s)return"Kein Schiff.";if(!(d.t>=0)&&engeZu(d.p))return ENGEMSG;if(s.at>=0&&stuck(s)&&!(d.t>=0&&d.t===s.at))return stuck(s);
  if(s.work&&!(d.t>=0&&d.t===s.at))return`Die ${s.name} liegt in der Werft.`;if(d.t>=0&&d.t!==s.at&&zuTief(s,d.t))return tiefTxt(s,d.t);s.chase=null;let off="";
  if(s.route){s.oldRoute=s.route;s.route=null;off="route"}order(s,d);return off||"ok"},
 anhalten(id){const s=byId(id);if(s&&moving(s)){halt(s);return true}return false},
 ausgliedern(id){const x=byId(id);if(!x)return false;x.lead=null;ev("trennen");return true},
 aufloesen(id){const x=byId(id);if(!x)return false;dissolve(x);return true},
 anschliessen(id,lid){const s=byId(id),L=byId(lid);if(!s||!L)return"";const w=convWhy(L)||(L.at<0&&L.to>=0?tiefTxt(s,L.to):"");if(w)return w;const mit=routeMit(L,[s]);if(!joinConv(s,L))return"";mit();return"ok"},
 // Konvoi in einem Schritt: lid führt, ids fahren mit, alle anderen bisherigen Mitfahrer scheiden aus. Erst prüfen, dann ändern
 konvoi(lid,ids){const L=byId(lid);if(!L)return"";const X=[...new Set(ids)].map(i=>byId(i)).filter(x=>x&&x!==L),A=convLead(L),w=convWhy(L)||(L.work?`Die ${L.name} liegt in der Werft.`:"");if(w)return w;
  for(const x of X){if(x.work)return`Die ${x.name} liegt in der Werft.`;if(x.away||convLead(x)!==A&&!(L.at>=0?x.at===L.at:closeTo(x,L)))return`Die ${x.name} ist nicht bei der ${L.name}.`;if(L.at<0&&L.to>=0&&zuTief(x,L.to))return tiefTxt(x,L.to)}
  const mit=routeMit(L,X),bleibt=new Set(X);if(A!==L){L.lead=null;if(bleibt.has(A))dissolve(A)}for(const o of flock(L))if(!bleibt.has(o))o.lead=null;
  for(const x of X)if(x.lead!==L.id){dissolve(x);x.lead=null;if(!joinConv(x,L))return`Die ${x.name} kann gerade nicht mitfahren.`}mit();return"ok"},
 routeAus(id){const s=byId(id);if(!s)return false;s.route=null;delete s.oldRoute;delete s.rplan;say(`Die ${s.name} hat ihre Route beendet.`);return true},
 // Route anhalten, ohne sie zu verlieren. Auf See fährt das Schiff noch bis zum nächsten Hafen
 routePause(id){const s=byId(id);if(!s?.route)return false;s.oldRoute=s.route;s.route=null;return true},
 routeVergessen(id){const s=byId(id);if(s)delete s.oldRoute;return true},
 routeWieder(id){return routeWeiter(byId(id))},
 routeSichern(id,stops,nurPlan){const s=byId(id);return s?routeSave(s,stops,nurPlan):""},
 routeStart(id,stops,evn){const s=byId(id);if(!s)return"";const zf=stops.find(x=>x.halt!=="aus"&&zuTief(s,x.t)),w=routeWhy(s)||(zf?tiefTxt(s,zf.t):"");if(w)return w;startRoute(s,stops);if(s.route){delete s.oldRoute;delete s.rplan}if(evn)ev(evn);else if(s.route)say(`Die ${s.name} fährt jetzt eine feste Route.`);return s.route?"ok":""},
 umbenennen(id,name){const s=byId(id);return s?renameShip(s,String(name||"")):"Kein Schiff."},
 werftHalt(id,t){const x=byId(id);if(x)x.fixAt=t;return!!x},
 werftStadt(id,t){const x=byId(id);if(x)x.fixT=t;return!!x},
 schmuggel(id){const x=byId(id);if(!x)return null;x.smug=!x.smug;for(const m of flock(x))m.smug=x.smug;return x.smug},
 flagge(id){const x=byId(id);if(!x)return"";const w=hoistWhy(x);if(!hoist(x))return w||"Das geht gerade nicht.";return x.jolly?"auf":"ab"},
 deckTausch(id,a,b){const s=byId(id);return!!(s&&deckSwap(s,a,b))},
 // Stadt umbauen (stadtplan.js)
 stadtUmbau(t,key,i,j){return cityMove(t,String(key),+i,+j)},
 stadtGrundplan(t){return cityReset(t)},
 // Schiffe: erster Wert ist die Schiffs-id
 ausbessern(id){const x=byId(id);return!!(x&&repair(x))},
 heuern(id,n){const x=byId(id);return x?hire(x,n):false},
 heuernMin(t){return hireMin(t)},
 messer(id,n){const x=byId(id);return!!(x&&knives(x,n))},
 konWaffe(t,w,n){return konWaffe(t,w,n)},
 waffeUm(id,w,n){const x=byId(id);return x?waffeUm(x,w,n):0},
 waffen(id,n,w){const x=byId(id);return x?arm(x,n,w):false},
 // Beschädigte Schiffe in die nächste Stadt mit Werft schicken. Routen und Konvoiführer mit Route bleiben, wie sie sind
 zurWerft(ids){const n=[];for(const id of ids){const x=byId(id),L=x&&convLead(x);if(!L||L.route||L.work||n.includes(L))continue;const t=nahWerft(L);if(t<0||L.at===t||L.at>=0&&built(L.at,"werft"))continue;order(L,{t});if(L.at<0&&!L.anchor)n.push(L)}return n.map(L=>[L.name,L.to])},
 werftZug(id){const x=byId(id);return!!(x&&repairConvoy(x))},
 umbauen(id,k){const x=byId(id);return!!(x&&umbau(x,k))},
 ausbauen(id){const x=byId(id);return!!(x&&ausbau(x))},
 meisterwerk(id,i,r,j){const x=byId(id),r2=x&&upgradeShip(x,i,r,j);return r2?.text||""},
 ueberfall(id,t){const x=byId(id);return x&&!raidWhy(x,t)?assaultTown(x,t):""},
 // Vor der Stadt die Piratenflagge einholen und einlaufen. Man hat sie gesehen, das kostet 3 Ansehen
 flaggeRein(id){const x=byId(id),t=x?.vor;if(!x?.jolly||t==null)return false;x.jolly=false;fame(t,-3);order(x,{t});return true},
 ladungWeg(id){const x=byId(id);return x?ladVerkauf(x):0},
 verkaufen(id,ohne){const x=byId(id);return!!(x&&sellShip(x,!!ohne))},
 lernDas(id,t){const v=byId(id);return!!(v&&teachYard(v,t))},
 annehmen(oid,id){const o=S.offers.find(x=>x.id===+oid),s=byId(id);return o&&s?accept(o,s)||"":"Das Angebot gibt es nicht mehr."},
 abgeben(jid,src){const j=S.jobs.find(x=>x.id===+jid);if(!j||j.type!=="lief")return false;const t=dest(j),x=src==="k"?S.kon[t]:byId(src);return abErg(t,j.g,()=>src==="all"?deliverTogether(j,t):x&&deliver(j,x),j)||false},
 give(t,g,n){return abErg(t,g,()=>give(t,g,n))},
 // Seegefecht zum Selbststeuern: läuft beim Kämpfer, hier nur das Ergebnis.
 // own: [[id, Rumpf, Mannschaft, 1 gesunken / 2 überwältigt, aber wieder da / 4 gekapert, Name]], pir: [[id, Rumpf]], mehr: weitere geenterte Schiffe [{k,q,tr,arms}], lead: id des Schiffs, das zuletzt geführt hat, vor: Werte für den Vorstoß
 gefechtEnde(kind,sid,fid,res,own,pir,lead,vor,mehr,frei,wehr,fund){const s=byId(sid);if(!s)return"";
  const foe=kind==="pirat"?S.pir.find(p=>p.id===fid):kind==="wehr"?S.pir.find(p=>p.id===fid&&p.flot):kind==="nest"?S.nests.find(n=>n.id===fid):kind==="handel"?S.riv.find(x=>x.id===fid):kind==="stadt"?fid:kind==="duell"?duellAn():vor?.foe;
  for(const[id]of own||[]){const x=byId(id);if(x)delete x.fight}
  if(foe==null){for(const m of members(s))delete m.fight;return"Der Gegner ist nicht mehr da."}
  for(const[id,hp]of pir||[]){const p=S.pir.find(x=>x.id===id);if(p)p.hp=Math.max(15,hp)}
  for(const[id,hp,crew,dead]of own||[]){const x=byId(id);if(!x)continue;x.hp=Math.max(dead===1?0:1,hp);x.crew=Math.max(0,crew);x.knives=Math.min(x.knives||0,x.crew)}
  for(const[id,hp,,dead,name]of own||[]){const c=capOf(byId(id)||{});if(!c)continue;
   const outcome=dead===1?"Schiff verloren":dead===2?"Überwältigt":dead===4?"Gekapert":res==="won"?"Sieg":res==="taken"?"Prise erobert":["fled","abbruch","aufgabe"].includes(res)?"Rückzug":res==="lost"?"Niederlage":"Gegner entkommen";
   sailorTale(c,outcome+" · "+name+" · "+hp+" % Rumpf")}
  const take=res==="taken",V=verlNeu();let r;
  // Früher gekaperte Schiffe, die in diesem Gefecht gesunken oder wieder deins sind
  const heim=kind==="pirat"?(frei||[]).map(([id,tot,n])=>{const e=kaptOf(foe).find(e=>e.s.id===id);if(!e)return null;if(tot){S.kapt=S.kapt.filter(x=>x!==e);say(`Die ${e.s.name} ist gesunken.`);return null}return kaptHeim(e,s,foe,n)}).filter(Boolean):[];if(kind==="pirat"&&frei?.length)spurPruef();
  // Gesunkene eigene Schiffe gehen verloren. Ist das Flaggschiff gesunken, zählt das Schiff, das zuletzt geführt hat.
  const sunk=(own||[]).filter(u=>u[3]===1).map(u=>byId(u[0])).filter(Boolean),gek=kind==="pirat"?(own||[]).filter(u=>u[3]===4).map(u=>byId(u[0])).filter(Boolean):[],weg=[...sunk,...gek],L=lead!=null?byId(lead):null;
  if(L&&weg.includes(s)){for(const x of S.ships)if(x.lead===s.id&&x!==L)x.lead=L.id;L.lead=null}const sl=L&&weg.includes(s)?L:s,uebrig=()=>S.ships.includes(sl)?members(sl).filter(x=>!weg.includes(x)):[];
  // Zurückgewonnene bekommen Leute von den Schiffen, die genug haben
  if(kind==="pirat")for(const u of own||[]){const x=u[3]===2&&byId(u[0]);if(!x)continue;for(const v of members(sl).filter(v=>v!==x&&!weg.includes(v)).sort((a,b)=>b.crew-a.crew)){const n=clamp(minCrew(x)-x.crew,0,Math.max(0,v.crew-minCrew(v)));v.crew-=n;x.crew+=n}}
  if(kind==="vorstoss")r=res==="won"||take?vorWon(sl,{...foe,bounty:Math.round(foe.bounty*vor.share)},vor.lostA,vor.fast):vorLost(sl);
  if(kind==="pirat"&&(res==="won"||take))ev("selbstsieg");
  if(kind==="pirat")r=res==="won"||take?pirateWon(sl,foe,take,vor?.ent!=null?{ent:vor.ent,tot:vor.tot,mehr}:null):res==="lost"?pirateLost(sl,foe,weg,V):res==="escaped"?(foe.cool=S.t+4,`${foe.name} ist entkommen.`):res==="aufgabe"?yieldTo(sl,foe):res==="abbruch"?(foe.cool=S.t+4,`Die ${sl.name} lässt von ${foe.name} ab.`):(foe.cool=S.t+3,`Die ${sl.name} ist entkommen.`);
  if(kind==="nest")r=res==="won"||take?nestWon(sl,foe):res==="lost"?nestLost(sl,foe):(foe.cool=S.t+3,`Die ${sl.name} zieht sich vor ${foe.name} zurück.`);
  if(kind==="stadt"){const aus=turmTx(wehrSchaden(foe,wehr?.[0],wehr?.[1]));r=(res==="won"||take||res==="escaped"?townWon(sl,foe):res==="lost"?townLost(sl,foe):(S.ban[foe]=S.t+90,fame(foe,-15),delete sl.vor,`Der Überfall auf ${T[foe][0]} ist abgebrochen. Man hat dich erkannt.`))+aus}
  if(kind==="duell")r=duellEnde(sl,res);
  // Verteidigung: erst die Schäden an Türmen und Stadtwache, dann der Ausgang
  if(kind==="wehr"){const aus=turmTx(wehrSchaden(foe.flot.t,wehr?.[0],wehr?.[1]));r=flotKampf(sl,foe,res,vor?.weg||0,vor?.hp)+aus}
  // Versenkte Begleiter zählen und bringen Beute, auch wenn der Rest des Zugs entkommt (zugTeil)
  if(kind==="handel")r=res==="won"||take?rivalWon(sl,foe,take,{...vor,mehr}):(res==="escaped"?(foe.cool=S.t+4,`Die Händler sind der ${sl.name} entkommen.`):res==="abbruch"?(foe.cool=S.t+4,`Die ${sl.name} lässt die Händler ziehen.`):rivalLost(sl,foe))+zugTeil(sl,foe,vor);
  // Mehrere Schiffe geentert: Jedes zählt, nicht nur das erste (Händler und Piraten verteilen ihre Prisen selbst)
  if(take&&mehr?.length&&r&&kind!=="handel"&&!(kind==="pirat"&&vor?.ent!=null)&&S.ships.includes(sl))r+=mehrPrisen(sl,mehr,kind==="stadt"?`der Stadtwache von ${T[foe][0]}`:kind==="duell"?S.houses[foe.h].n:foe.name);
  // Überwältigte Schiffe (2): geplündert, wenn die Piraten davonkommen
  if(kind!=="pirat"&&kind!=="duell"&&(res==="fled"||res==="escaped")){const p=(own||[]).filter(u=>u[3]===2).map(u=>byId(u[0])).filter(Boolean),n=sum(p.map(x=>loot(x,WEGMAX,V)));if(n)r+=` Geplündert: ${n} Fässer von ${p.map(x=>"der "+x.name).join(" und ")}.`}
  if(kind==="pirat"&&r&&(foe.tru||foe.koe))r+=geleitNach(foe,!S.pir.includes(foe)||res==="escaped"||!!vor?.frei,vor?.tru);
  if(r)r+=kaptTx(heim);
  if(r&&gek.length){const da=gek.filter(x=>S.ships.includes(x)&&S.pir.includes(foe));for(const x of da)kaptNimm(foe,x,V,uebrig());if(da.length)r+=kaptSatz(foe,da)}
  if(r&&sunk.length){const gone=sunk.filter(x=>S.ships.includes(x));gone.forEach(x=>{bergen(x,uebrig(),V);lose(x)});if(gone.length)r+=` Verloren: ${gone.map(x=>"die "+x.name).join(", ")}.`}
  // Aus Wracks Geborgenes und der Lohn vom Geisterschiff (schauplatz.js)
  if(r&&res!=="lost")r+=fundRein(uebrig(),fund);
  // Was an eigener Ware weg ist und was es im Einkauf gekostet hat
  if(r)r+=verlTx(V);if(r)say(r);for(const m of members(s))delete m.fight;if(foe&&typeof foe==="object")delete foe.fight;return r||""},
 // Duell und dunkler Auftrag (duell.js)
 flotAuto(t){return flotAuto(+t)},
 duellJa(){return duellJa()},duellNein(){return duellNein()},duellFordern(h,n){return duellFordern(+h,+n)},duellAuto(id){const s=byId(id);return s?duellAuto(convLead(s)):""},dunkelJa(){return dunkelJa()},dunkelNein(){return dunkelNein()},preisSpion(t){return preisSpion(+t)},preisNein(){return preisNein()},zweiGeben(g,n){return zwGeben(+g,+n,CMDPL)},
 // Geleit für einen Schatz und der Köder (geleit.js)
 truheJa(){return truheJa()},truheNein(){return truheNein()},truheLos(id){return truheLos(+id)},truheWahl(k){return truheWahl(String(k))},truheErp(k){return truheErp(+k)},koederJa(){return koederJa()},koederNein(){return koederNein()},koederLos(f,e,d){return koederLos(+f,+e,+d)},koederWeit(d){return koederWeit(+d)},koederStopp(){return koederStopp()},
 // Regatta und Nachtfahrt (rennen.js)
 regattaJa(k){return regattaJa(+k)},regattaWette(h,g){return regattaWette(+h,+g)},regattaLos(s,g){return regattaLos(+s,+g)},regattaZiel(s,p,z,h,r){return regattaZiel(+s,+p,+z,+h,r)},regattaAuto(s,g){return regattaAuto(+s,+g)},
 nachtJa(){return nachtJa()},nachtNein(){return nachtNein()},nachtLos(s){return nachtLos(+s)},nachtEnde(s,r,h){return nachtEnde(+s,String(r),+h)},nachtAuto(s){return nachtAuto(+s)},
 // Begegnung auf See ohne Selbststeuern: typ "p" Pirat, "n" Versteck, "r" Händler; k: lenken und jagd (Kapitän entscheidet), auto, flee, yield, sink, leave
 begegnung(sid,typ,fid,k){const s=byId(sid),x=typ==="p"?S.pir.find(p=>p.id===fid):typ==="n"?S.nests.find(n=>n.id===fid):S.riv.find(r=>r.id===fid);
  if(s)for(const m of members(s))delete m.fight;if(x)delete x.fight;
  if(!s||!x)return"Der Gegner ist nicht mehr da.";if(k==="leave"){x.cool=S.t+3;return""}
  const r=typ==="p"?(k==="lenken"?kapMacht(s,x):k==="jagd"?kapMacht(s,x,true):k==="auto"||k==="sink"?fight(s,x,1,k==="auto"?"entern":"sink"):k==="flee"?flee(s,x):yieldTo(s,x)):typ==="n"?raid(s,x):board(s,x,k==="auto");
  // Gehört der Pirat zu einem Geleit oder zur Falle, hat der Ausgang dort Folgen
  if(typ!=="p"||!r||!(x.tru||x.koe))return r;const g=geleitNach(x,!S.pir.includes(x)||/geschlagen, aber schneller/.test(r),0);if(g)say(g.trim());return r+g},
 // Verfolgung eines fremden Schiffs (k: "p" Pirat, "r" Händler)
 verfolgen(sid,k,fid){const s=byId(sid),o=k==="p"?S.pir.find(p=>p.id===fid):S.riv.find(r=>r.id===fid);if(!s||!o)return false;chase(s,k,o);return true},
 // Expedition: Schiffe, Halte, Art und Kasse
 expedition(ships,stops,mode,purse,auto){return xStart(ships,stops,mode,purse,auto)},
 expHeim(i){const x=xruns()[i]??xcur();if(!x||x.home)return false;xlog(x,"Befehl aus der Heimat: umkehren.");xBack(x);return true},
 flotte(ids,dest){return fleetOrder(ids,dest)},
 // Kapitäne: c ist die Kapitäns-id
 kapHeuern(cid,t,id){const c=S.tav.find(x=>x.id===+cid),v=id!=null?byId(id):null;return!!(c&&hireCap(c,v))},
 kapSetzen(cid,id){const c=capById(cid),v=byId(id);return!!(c&&v&&seatCap(c,v))},
 kapLanden(cid){const c=capById(cid);return!!(c&&landCap(c))},
 kapEntlassen(cid){const c=capById(cid);if(!c)return false;fireCap(c);return true},
 kapLehre(cid,i,t){const c=capById(cid);return!!(c&&train(c,i,t))},
 // Mehrspieler: neuer Mitspieler im Koop mit eigener Heimat, Kontor und Schiff
 pakt(f,act){return pactAct(f,act)},
 famAngriff(sid,f,tid){return famAttack(sid,f,tid)},
 mitspieler(pl,name,home){S.players??={};if(S.players[pl])return false;home=T[home]?home:HOME;S.players[pl]={name:reinName(name)||"Mitspieler",home};
  const s=newShip(0,home);s.crew=7;s.pl=pl;S.ships.push(s);if(!S.kon[home])S.kon[home]=newKontor(home);see(home);
  say(`${S.players[pl].name} beginnt in ${T[home][0]} mit der ${s.name}.`);return true},
 // Einstellungen, die im Spielstand liegen
 schwierig(k,v){S.diff[k]=v;return true},
 hausZu(t,i,n){return hausZu(t,i,n)},
 auslastung(t,g,n){return lastSetz(t,g,n)},
 miete(t,v){if(!S.homes[t])return false;S.rentLv[t]=v;return true},
 merken(g){S.favs??=[];S.favs=S.favs.includes(g)?S.favs.filter(i=>i!==g):[...S.favs,g];return true},
 verwalter(t,g,i,v){const k=S.kon[t];if(!k?.mgr?.[g])return false;const m=k.mgr[g];m[i]=v;
  if(i===0){if(v&&!m[1]){m[1]=vwVor(t,g)[v===1?1:0];m[2]=v===1?0:40}if(v===3){m[1]=Math.round(G[g][1]*.85);m[2]=70;m[3]=Math.round(G[g][1]*1.15);m[4]=50}}return true},
 // Fester Bestand: So viel bleibt immer im Kontor (0 = nichts festgelegt)
 behalten(t,g,n){const k=S.kon[t];if(!k||!(g>=0&&g<NG))return false;k.keep??={};n=Math.floor(+n||0);if(n>0)k.keep[g]=Math.min(n,9999);else delete k.keep[g];return true},
 // Verwalter: Kaufen und Verkaufen je Ware einzeln an oder aus. Zeile: [Art, Preis, Menge, Verkaufspreis, Rest], bei Art 1 stehen Verkaufspreis und Rest vorn.
 // Ausgeschaltetes merkt sich die Zeile (Verkauf in 3 und 4, Kauf in 5 und 6, in 7 womit es nach der Pause weitergeht)
 zutatAuto(t,g){const k=S.kon[t];if(!k||!NEED[g])return false;k.zaus??={};if(k.zaus[g])delete k.zaus[g];else k.zaus[g]=1;return true},
 // vwVor schlägt Preise vor. Gemerkt wird nur, was der Spieler wirklich eingestellt hat (0 = noch nie, alte Vorgaben zählen nicht)
 verwalterArt(t,g,b,s){const m=S.kon[t]?.mgr?.[g];if(!m)return false;const base=G[g][1],a=m[0],V=vwVor(t,g),
  mb=a===2||a===3?[m[1],m[2]]:m[5]&&m[5]!==Math.max(1,Math.round(base*.85))?[m[5],m[6]||40]:[0,0],
  ms=a===1?[m[1],m[2]]:a===3||m[3]&&m[3]!==Math.round(base*1.15)?[m[3],m[4]||0]:[0,0],
  buy=mb[0]?[...mb]:[V[0],40],sell=ms[0]?[...ms]:[V[1],0];
  // Beides zugleich lohnt nur mit Abstand. Angepasst wird nur ein Vorschlag, nie ein Preis des Spielers
  if(b&&s&&sell[0]<buy[0]*1.15){if(!ms[0])sell[0]=Math.max(Math.round(base*1.15),Math.ceil(buy[0]*1.15));else if(!mb[0])buy[0]=Math.max(1,Math.min(Math.round(base*.85),Math.floor(sell[0]/1.15)))}
  const n=b&&s?[3,...buy,...sell]:b?[2,...buy,...ms]:s?[1,...sell,...sell,...mb]:[0,0,0,...ms,...mb],alt=n[0]?0:a||m[7]||0;m.length=0;m.push(...n);if(alt)m.push(alt);return true},
 // Pausierten Auftrag aus der Liste nehmen. Die Preise bleiben gemerkt
 verwalterWeg(t,g){const m=S.kon[t]?.mgr?.[g];if(!m||!mgrPau(m))return false;m.length=7;return true},
 brief(i){if(S.letters?.[i])delete S.letters[i].hidden;return true},
 lohnHolen(id){return lohnHolen(id)},
 honaNimm(id){return honaNimm(id)},honaWeg(id){return honaWeg(id)},
 karteWeg(id){return karteWeg(id)},
 auftragZeigen(id){const j=S.jobs.find(o=>o.id===+id);if(j)delete j.hiddenQuest;return true},
 // Kleine Merker der Oberfläche: Sie stehen im Spielstand und müssen deshalb auch beim Gastgeber ankommen
 ausblenden(was,id){const o=was==="brief"?S.letters?.[id]:was==="lief"?S.jobs.find(j=>j.id===+id):byId(id);if(!o)return false;if(was==="brief")o.hidden=true;else if(was==="lief")o.hiddenQuest=true;else delete o.trackHull;return true},
 rumpfZeigen(ids){for(const i of ids){const s=byId(i);if(s)s.trackHull=true}return true},
 // Gelesen: Geschichte, Jahresrückblick, Warnung zum Rumpf oder die ersten id Meldungen der Schriftrolle
 gelesen(was,id){const c=S.car;if(was==="geschichte"&&c?.tales?.news)c.tales.news=c.tales.news.filter(x=>x!==id);if(was==="jahr")delete S.yrShow;if(was==="aufgaben")c?.news.splice(0,+id||0);if(was==="rumpf"&&byId(id))byId(id).hullWarned=true;return true},
 uiZaehl(n){carUI(String(n));return true},
 // Regeln, die schon nur einfache Werte nehmen (Stadt, Nummer, Menge)
 ownFound,ownQuestSet,ownBau,ownTax,ownMore,vtTake,linieDo,stowDo,stowPost,maTake,maGive,gvTake,gvTip,bitTake,runFor,buyVotes,skim,buildKontor,storeUp,buildBiz,sellBiz,bribe,rumor,buyOffer,
 xPost,xGuard,xAnswer,xKampf,xKampfEnde,xAuto,xSkip,xSupply,yardUp,xSellRare,sellHouse,improveBiz,improveHouse,tearDown,bauStopp,found,buildTower,requestWall,mauerSpende,feast,extraTax,kasSet,forge,paySuit,bribeJudge,
 wahlStimme,wahlGesehen,lend,seize,defer,buildHouse,drink,buyTip,askLookouts,runElder,hireInf,buyShip,sponsorArc,arcAction,arcWahl,letterAction,donate,borrow,repay,
 carDark,carShelve,quickVoyage,carAcceptAll,traitClue,accuse,carPick,carJoin,carChoose,carSkip,carKenner,carWeg,carWegKap,carAccept,carDrop,carTake,carPin,taleStart,taleAct,
 rmPruef,rmKauf,rmNimm,
 warStart,warPeace,wed,handOver,gift,allyHouse,makePeace,vote,swapAgenda,pawnOffers,shadyOffer,shadyNo,shadyTake,sabStart,
};

// Verbindung zum Mitspieler, gesetzt von der Mehrspieler-Oberfläche. Ohne NET wird alles hier ausgeführt.
// NET = {host: true/false, send(name, werte, fertig), did(name, werte, ergebnis, wer)}
let NET=null;
// Was beim Ansehen erst entsteht (dunkle Ecke, Pfandhaus), legt beim Gast der Gastgeber an. true heißt: ist angefragt und kommt gleich
const GEBETEN=new Map(),beimHost=(n,...a)=>{if(!NET||NET.host)return false;const k=n+a.join(),j=Date.now();if(!(GEBETEN.get(k)>j)){GEBETEN.set(k,j+3000);cmd(n,a)}return true};
// Von der Oberfläche gesetzt: {vor(name), nach(wert)} um jeden eigenen Befehl herum
let CMDWATCH=null;
// Wer ein Schiff zuletzt losgeschickt hat, dem gehört es auf der Karte (Farbe, Begegnungen gehen an ihn)
const OWNCMD={segeln:1,routeStart:1,routeWieder:1,verfolgen:1,anhalten:1,flaggeRein:1,zurWerft:1,flotte:1,truheLos:1,koederLos:2,regattaLos:1,nachtLos:1};
/* Mehrspieler: Welches Tempo gilt gerade? Es gibt eine Uhr für alle. Jeder wünscht ein Tempo, das kleinste gilt, und ein Wunsch bleibt, bis man ihn selbst ändert.
   W=[[Spieler, {v Wunsch, t letzte Eingabe, vt zuletzt selbst gewählt, since Beginn der Pause, follow Haken „Immer mitgehen“, wo er gerade etwas tut, woT zuletzt gemeldet, ruhe Vorrat in Sekunden, leer}], …]
   Mit dem Haken „Immer mitgehen“ bestimmt man nicht mit: Der eigene Wunsch zählt nicht, und wer zu tun hat, bremst trotzdem niemanden. Nur Pause und Kampf gelten weiter. Haben ihn alle, gilt der zuletzt gewählte Wunsch.
   Wer 15 Sekunden nichts tut, folgt den anderen. Wer in einer Stadt oder einem Fenster zu tun hat, bremst alle auf 1×, solange sein Vorrat reicht (RUHE Sekunden, füllt sich halb so schnell
   wieder), danach geht es mit 5× weiter. Haben alle zu tun, gilt 1× ohne Verbrauch. kampf: Spieler in Begegnung oder Gefecht, höchstens 1×. sanft: gerade kam ein Schiff an, höchstens 5×.
   grund sagt, warum es nicht schneller geht: {art: wunsch, tut, noch, da oder kampf, pl, wo, s übrige Sekunden} */
const RUHE=40,STILLE=15e3,tutWas=(w,now)=>w.wo!=null&&now-(w.woT||0)<2e4;
function tempoGilt(W,now,{kampf=null,sanft=false}={}){const pz=W.find(([,w])=>w.v===0);if(pz)return{eff:0,grund:null,pause:{pl:pz[0],since:pz[1].since||now}};
 const frei=W.filter(([,w])=>!w.follow),wach=frei.filter(([,w])=>now-(w.t||0)<STILLE),Q=wach.length?wach:frei.length||!W.length?frei:[W.reduce((a,b)=>(b[1].vt||0)>(a[1].vt||0)?b:a)],wer=Q.length?Q.reduce((a,b)=>b[1].v<a[1].v?b:a):[0,{v:.1}],aus=(eff,grund)=>({eff,grund,pause:null});
 let eff=wer[1].v,g=W.some(([,w])=>w.v>eff)?{art:"wunsch",pl:wer[0]}:null;if(kampf!=null)return aus(Math.min(eff,.1),{art:"kampf",pl:kampf});
 const tun=frei.filter(([,w])=>tutWas(w,now));if(eff<=.1||!tun.length&&!sanft)return aus(eff,g);
 const alle=tun.length===frei.length,mit=alle?tun:tun.filter(([,w])=>!w.leer);
 if(mit.length){const[pl,w]=mit.reduce((a,b)=>(b[1].ruhe??RUHE)>(a[1].ruhe??RUHE)?b:a);return aus(.1,{art:"tut",pl,wo:w.wo,s:alle?null:Math.ceil(w.ruhe??RUHE)})}
 if(eff<=.5)return aus(eff,g);return aus(.5,tun.length?{art:"noch",pl:tun[0][0],wo:tun[0][1].wo}:{art:"da"})}
// Vorrat nachführen: Wer bremst, verbraucht, sonst füllt er sich. Ist er leer, zählt er erst ab 15 Sekunden wieder, sonst ruckelt das Tempo
function tempoRuhe(W,g,dt,now){for(const[,w]of W){const an=g?.art==="tut"&&g.s!=null&&tutWas(w,now)&&!w.leer&&!w.follow;w.ruhe=clamp((w.ruhe??RUHE)+(an?-dt:dt/2),0,RUHE);if(!w.ruhe)w.leer=true;else if(w.ruhe>=15)delete w.leer}}
// Wer den Befehl gegeben hat (Nummer des Spielers), für Regeln im Koop
let CMDPL=0;
function runCmd(n,a,who=0){CMDPL=who;const c=CMD.hasOwnProperty(n)&&CMD[n];if(!c)return undefined;const r=c(...a.map(x=>x===null?undefined:x));if(OWNCMD[n]&&S.players)for(const id of a.slice(0,OWNCMD[n]).flat()){const s=byId(id);if(s)for(const m of members(s))m.pl=who}return r}
function cmd(n,a=[],done){if(NET&&!NET.host){NET.send(n,a,done);return undefined}
 const v=CMDWATCH?.vor(n),r=runCmd(n,a,0);CMDWATCH?.nach(v);NET?.did?.(n,a,r,0);done?.(r);return r}
