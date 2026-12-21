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

const CMD={
 // Markt: Ergebnis {k: Fässer, v: Geld, das die Kasse verlassen hat (Verkauf negativ)}
 kauf(t,p,g,n){const d=partner(t,p);if(!d||d.m==="x")return{k:0,v:0};const g0=S.gold,[k]=d.m==="c"?tradeConv(d.x.conv,g,n):trade(d.x,g,n);return{k:k||0,v:g0-S.gold}},
 zurueck(t,p,g,m,money){const d=partner(t,p);if(!d||d.m==="x")return false;return!!(d.m==="c"?undoConv(d.x.conv,g,m,money):undoTrade(d.x,g,m,money))},
 umladen(t,p,g,n){const d=partner(t,p);return d&&d.m==="x"?shift(d.x,d.k,g,n):0},
 // Segeln: d ist {t: Stadt} oder {p: [x,y]}. Gibt "ok" zurück, "route" (Route wartet jetzt) oder den Grund, warum es nicht geht
 segeln(id,d){const s=byId(id);if(!s)return"Kein Schiff.";if(s.at>=0&&stuck(s)&&!(d.t>=0&&d.t===s.at))return stuck(s);
  if(s.work&&!(d.t>=0&&d.t===s.at))return`Die ${s.name} liegt in der Werft.`;s.chase=null;let off="";
  if(s.route){s.oldRoute=s.route;s.route=null;off="route"}order(s,d);return off||"ok"},
 anhalten(id){const s=byId(id);if(s&&moving(s)){halt(s);return true}return false},
 ausgliedern(id){const x=byId(id);if(!x)return false;x.lead=null;ev("trennen");return true},
 aufloesen(id){const x=byId(id);if(!x)return false;dissolve(x);return true},
 anschliessen(id,lid){const s=byId(id),L=byId(lid);if(!s||!L)return"";const w=convWhy(L);if(w)return w;return joinConv(s,L)?"ok":""},
 routeAus(id){const s=byId(id);if(!s)return false;s.route=null;delete s.oldRoute;say(`Die ${s.name} hat ihre Route beendet.`);return true},
 routeVergessen(id){const s=byId(id);if(s)delete s.oldRoute;return true},
 routeWieder(id){const s=byId(id);if(!s?.oldRoute)return"";const w=routeWhy(s);if(w)return w;s.route=s.oldRoute;delete s.oldRoute;const nx=s.route.stops[s.route.i].t;if(s.at===nx)doStop(s);else order(s,{t:nx});return s.route?"ok":""},
 routeStart(id,stops){const s=byId(id);if(!s)return"";const w=routeWhy(s);if(w)return w;startRoute(s,stops);if(s.route)say(`Die ${s.name} fährt jetzt eine feste Route.`);return s.route?"ok":""},
 werftHalt(id,t){const x=byId(id);if(x)x.fixAt=t;return!!x},
 werftStadt(id,t){const x=byId(id);if(x)x.fixT=t;return!!x},
 schmuggel(id){const x=byId(id);if(!x)return null;x.smug=!x.smug;for(const m of flock(x))m.smug=x.smug;return x.smug},
 flagge(id){const x=byId(id);if(!x)return"";const w=hoistWhy(x);if(!hoist(x))return w||"Das geht gerade nicht.";return x.jolly?"auf":"ab"},
 deckTausch(id,a,b){const s=byId(id);return!!(s&&deckSwap(s,a,b))},
 // Schiffe: erster Wert ist die Schiffs-id
 ausbessern(id,pts){const x=byId(id);return!!(x&&repair(x,pts))},
 heuern(id,n){const x=byId(id);return x?hire(x,n):false},
 messer(id,n){const x=byId(id);return!!(x&&knives(x,n))},
 waffen(id,n,w){const x=byId(id);return x?arm(x,n,w):false},
 werftZug(id){const x=byId(id);return!!(x&&repairConvoy(x))},
 umbauen(id,k){const x=byId(id);return!!(x&&umbau(x,k))},
 meisterwerk(id,i,r,j){const x=byId(id),r2=x&&upgradeShip(x,i,r,j);return r2?.text||""},
 ueberfall(id,t){const x=byId(id);return x&&canRaid(x,t)?assaultTown(x,t):""},
 lernDas(id,t){const v=byId(id);return!!(v&&teachYard(v,t))},
 annehmen(oid,id){const o=S.offers.find(x=>x.id===+oid),s=byId(id);return o&&s?accept(o,s)||"":"Das Angebot gibt es nicht mehr."},
 abgeben(jid,src){const j=S.jobs.find(x=>x.id===+jid);if(!j)return false;if(src==="all")return!!deliverTogether(j,dest(j));const x=src==="k"?S.kon[dest(j)]:byId(src);return!!(x&&deliver(j,x))},
 // Kapitäne: c ist die Kapitäns-id
 kapHeuern(cid,t,id){const c=S.tav.find(x=>x.id===+cid),v=id!=null?byId(id):null;return!!(c&&hireCap(c,v))},
 kapSetzen(cid,id){const c=capById(cid),v=byId(id);return!!(c&&v&&seatCap(c,v))},
 kapLanden(cid){const c=capById(cid);return!!(c&&landCap(c))},
 kapEntlassen(cid){const c=capById(cid);if(!c)return false;fireCap(c);return true},
 kapLehre(cid,i,t){const c=capById(cid);return!!(c&&train(c,i,t))},
 // Einstellungen, die im Spielstand liegen
 schwierig(k,v){S.diff[k]=v;return true},
 miete(t,v){if(!S.homes[t])return false;S.rentLv[t]=v;return true},
 merken(g){S.favs??=[];S.favs=S.favs.includes(g)?S.favs.filter(i=>i!==g):[...S.favs,g];return true},
 verwalter(t,g,i,v){const k=S.kon[t];if(!k?.mgr?.[g])return false;const m=k.mgr[g];m[i]=v;
  if(i===0){if(v&&!m[1]){m[1]=Math.round(G[g][1]*(v===1?1.05:.8));m[2]=v===1?0:40}if(v===3){m[1]=Math.round(G[g][1]*.85);m[2]=70;m[3]=Math.round(G[g][1]*1.15);m[4]=50}}return true},
 brief(i){if(S.letters?.[i])delete S.letters[i].hidden;return true},
 auftragZeigen(id){const j=S.jobs.find(o=>o.id===+id);if(j)delete j.hiddenQuest;return true},
 // Regeln, die schon nur einfache Werte nehmen (Stadt, Nummer, Menge)
 maTake,maGive,gvTake,gvTip,bitTake,runFor,buyVotes,skim,buildKontor,storeUp,buildBiz,sellBiz,bribe,rumor,buyOffer,
 xPost,yardUp,xSellRare,sellHouse,improveBiz,improveHouse,tearDown,found,buildTower,requestWall,feast,forge,paySuit,bribeJudge,
 lend,seize,defer,buildHouse,drink,buyTip,runElder,hireInf,buyShip,sponsorArc,arcAction,letterAction,donate,borrow,repay,
};

// Verbindung zum Mitspieler, gesetzt von der Mehrspieler-Oberfläche. Ohne NET wird alles hier ausgeführt.
// NET = {host: true/false, send(name, werte, fertig), did(name, werte, ergebnis, wer)}
let NET=null,CMDWHO=0;
function runCmd(n,a,who=0){const c=CMD[n];if(!c)return undefined;CMDWHO=who;try{return c(...a.map(x=>x===null?undefined:x))}finally{CMDWHO=0}}
function cmd(n,a=[],done){if(NET&&!NET.host){NET.send(n,a,done);return undefined}
 const r=runCmd(n,a,0);NET?.did?.(n,a,r,0);done?.(r);return r}
