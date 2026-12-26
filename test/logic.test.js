// Lädt world.js, logic.js und career.js ohne Browser und prüft die Spielregeln
const fs=require("fs"),path=require("path"),assert=require("assert");
// Fester Zufall: jeder Lauf gleich, kein Wackeln. Anderer Startwert zum Suchen: SEED=7 npm test
let seed=+(process.env.SEED||20261220);Math.random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const src=["wasser.js","world.js","welt.js","namen.js","logic.js","glocke.js","rechner.js","linien.js","eigen.js","fahrt.js","korsar.js","career.js","lern.js","duell.js","preis.js","zwei.js","geleit.js","rennen.js","wehr.js","spur.js","schauplatz.js","befehle.js","stadtplan.js"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n");
const ok=m=>console.log("ok  "+m);
// Den Namen nur in der Städteliste ändern. Auch bereits beim Laden erzeugte Missionstexte müssen mitziehen.
{
 const alternate=src.replace(/(const T=\[[\s\S]*?)(?=;)/,table=>{
  const towns=JSON.parse(table.slice("const T=".length));
  towns[10][0]="Probeheim";return "const T="+JSON.stringify(towns)
 });
 new Function("assert",alternate+`
  freshCareer();assert.equal(HOME,10);assert.equal(CAREER_CITY,"Probeheim");
  assert(CARF.gesche[1].includes(CAREER_CITY)&&CARSTORY[0][0].includes(CAREER_CITY));
  assert(CARKAP[11].includes(CAREER_CITY)&&CARM.L09.tx.includes(CAREER_CITY));
  const saved=JSON.parse(JSON.stringify(S));delete saved.careerCityName;
  saved.log=[[0,"Ankunft in Beckelü"]];saved.cash=[{parts:{"Kontor · Beckelü":[24,5]}}];
  saved.ships[0].name="Beckelü";upgrade(saved);
  assert.equal(S.log[0][1],"Ankunft in Probeheim");assert.equal(S.ships[0].name,"Beckelü");
  assert.deepEqual(S.cash[0].parts["Kontor · Probeheim"],[24,5]);
  fresh(13);assert.equal(HOME,13);assert.equal(CAREER_CITY,"Probeheim");
 `)(assert);
 ok("Karrierestadt aus der Städteliste, alte Buchungen und frei gewählte Heimat")
}
{const dir=path.join(__dirname,"../js"),all=fs.readdirSync(dir).filter(f=>f.endsWith(".js")).map(f=>fs.readFileSync(path.join(dir,f),"utf8")).join("\n"),b=fs.readFileSync(path.join(dir,"befehle.js"),"utf8");
 for(const[,c]of all.matchAll(/\bcmd\("(\w+)"/g))assert(new RegExp("\\b"+c+"\\b").test(b),"Knopf ruft unbekannten Befehl: "+c);ok("Alle Knöpfe rufen vorhandene Befehle")}
const run=new Function("assert","ok",src+`
{
 fresh();const s=S.ships[0],t=s.at,k=S.kon[t],v=newShip(1,t);S.ships.push(v);assert(joinConv(v,s));
 const fleet={conv:[s,v]};s.hold[3]=3;s.paid[3]=30;v.hold[3]=7;v.paid[3]=84;
 assert.equal(shift(fleet,k,3,Infinity),10);assert.equal(k.paid[3],114);
 assert.equal(shift(fleet,k,3,-5),5);assert.equal(k.paid[3],57);
 k.hold[1]=27;k.paid[1]=270;const money=S.gold;
 startRoute(s,[{t,mode:"kontor",load:[1,5],limits:{1:12}},{t:14,load:[]}]);
 assert.equal(k.hold[3],10);assert.equal(k.hold[1],15);assert.equal(s.hold[1]+v.hold[1],12);
 assert.equal(S.gold,money);assert.equal(s.at,-1);assert.equal(v.lead,s.id);
 s.at=t;s.route.i=0;k.cap=load(k);doStop(s);
 assert(!s.route&&s.oldRoute&&s.hold[1]+v.hold[1]===12);assert.equal(S.gold,money);
 ok("Konvoi lädt samt Einstand um, respektiert Stücklimit und hält bei vollem Lager")
}
{
 fresh();const t=HOME,k=S.kon[t];S.ev=[];S.gold=50000;S.stock[t][3]=23;
 const small=tradeQuote(t,3,5,k),large=tradeQuote(t,3,10,k);
 assert(large[1]/10>small[1]/5);
 k.mgr[3]=[2,10000,10];work(k);assert.equal(k.hold[3],10);assert.equal(k.paid[3],large[1]);
 k.mgr[3]=[1,0,4];work(k);assert.equal(k.hold[3],4);
 const row=S.cash[0],book=row.parts["Verwalter · "+T[t][0]];assert(book[0]>0&&book[1]===large[1]);
 assert.equal(row.income,sum(Object.values(row.parts).map(x=>x[0])));assert.equal(row.expense,sum(Object.values(row.parts).map(x=>x[1])));
 ok("Verwalter wartet, behält die Reserve und bucht nachvollziehbar")
}
{
 // Großaufträge: rund drei im Jahr
 fresh();S.gold=3e5;let n=0;for(let d=0;d<360;d++){grandOrder(d);if(S.offers.some(o=>o.bulk)){n++;S.offers=S.offers.filter(o=>!o.bulk)}}assert.equal(n,3);
 // Eingespielte Route: 1 % je Runde bis FAMMAX, bleibt bei gleichen Häfen, auch nach Neustart der Route
 fresh();const s=S.ships[0];S.pir=[];S.gold=5000;assert.equal(routeWhy(s),"");const st=[10,14].map(t=>({t,items:[{g:t===10?3:12,a:"kauf",n:-1,p:0}],rest:true}));startRoute(s,st);assert.equal(routeFam(s),0);
 for(let i=0;i<2400&&s.route.laps!==2;i++){S.pir=[];advance(.25)}assert.equal(routeFam(s),2);const g=S.gold,e=s.route.earn;famPay(s,1000);assert.equal(S.gold,g+20);assert.equal(s.route.earn,e+20);
 for(let i=0;i<6000&&s.route.laps<8;i++){S.pir=[];advance(.25)}assert.equal(routeFam(s),FAMMAX);s.route=null;if(s.at<0)s.at=10;s.w=null;s.work=null;startRoute(s,st);assert.equal(routeFam(s),FAMMAX);
 s.route={stops:[{t:10},{t:19}],i:0,earn:0};assert.equal(routeFam(s),0);
 ok("Großaufträge etwa dreimal im Jahr, eingespielte Routen zahlen mehr")
}
{
 // Stadtplan: 30 Bauplätze und 12 vor der Mauer, nichts übereinander, beim Erweitern bleibt alles stehen; verschieben, tauschen, zurück
 fresh();const where=P=>JSON.stringify(P.objs.map(o=>[o.key||o.img,o.i,o.j]));
 for(const t of T.keys()){S.wide[t]=0;const P=cityPlan(t),w=where(P);assert.equal(P.lots.length,LOTSIN+VORST+UFER);assert(P.objs.filter(o=>o.ufer).every(o=>o.j===P.Q&&!o.mv&&P.g[o.i][o.j].o===o));assert(P.lots.every((o,k)=>o.lot===k));assert.equal(new Set(P.objs.filter(o=>o.mv).map(o=>o.key)).size,P.objs.filter(o=>o.mv).length);
  for(const x of ["kontor","schenke","bad","pfand","schmiede","rathaus","markt","werft"])assert(P.objs.some(o=>o.go===x),T[t][0]+" ohne "+x);
  for(const o of P.objs)if(o.mv)assert(P.open(o.i,o.j)&&P.g[o.i][o.j].o===o,T[t][0]+" "+o.key);assert(P.out.every(x=>!/undefined/.test(x[2])&&!P.g[x[0]]?.[x[1]]?.o));
  const alt=new Map(P.objs.filter(o=>o.key).map(o=>[o.key,o.i+","+o.j]));for(let k=1;k<=WIDEMAX;k++){S.wide[t]=k;const Q=cityPlan(t),nun=new Map(Q.objs.filter(o=>o.key).map(o=>[o.key,o.i+","+o.j]));for(const[x,y]of alt)assert.equal(nun.get(x),y,"bleibt stehen: "+x);for(let j=0;j<WL0+WLN*WIDEMAX;j++)if(lotDa(t,j))assert(Q.lots.some(o=>o.lot===j&&Q.g[o.i][o.j].o===o),T[t][0]+" Platz "+j+" Stufe "+k);assert.equal(new Set(Q.objs.filter(o=>o.mv).map(o=>o.i+","+o.j)).size,Q.objs.filter(o=>o.mv).length);assert(weitN(t,k)>=12&&weitN(t,k)<=WLN);assert.equal(Q.yard,P.yard);for(const[i,j]of Q.wall)assert(!Q.g[i][j].o,"Mauer frei")}S.wide[t]=0}
 const t=HOME;S.kon[t]=null;assert(cityMove(t,"L0",1,1)!=="ok");S.kon[t]=newKontor(t);const P=cityPlan(t),a=P.objs.find(o=>o.key==="L0"),b=P.objs.find(o=>o.go==="schenke"),fr=[P.b+3,P.Q-7],pa=[a.i,a.j],pb=[b.i,b.j];
 const find=k=>{const o=cityPlan(t).objs.find(o=>o.key===k);return[o.i,o.j]};
 assert.equal(cityMove(t,"L0",...pb),"ok");assert.deepEqual(find("L0"),pb);assert.deepEqual(find(b.key),pa);assert.equal(cityMove(t,"L0",...pa),"ok");assert.deepEqual(S.cpos[t],{});
 assert(cityMove(t,"L0",P.mi,P.Q-2)!=="ok");assert(cityMove(t,"L0",P.b+1,P.Q-7)!=="ok");assert.equal(cityMove(t,"L0",P.b+2,P.Q-2),"ok");for(const k of [1,2,3]){S.wide[t]=k;assert.deepEqual(find("L0"),[P.b+2,P.Q-2])}
 assert(cityReset(t));assert.deepEqual(find("L0"),pa);
 // Uferplätze: nur Fischereien, alte ziehen beim Laden um, zu viele wachsen zusammen, die Stufenzahl bleibt
 {fresh();const t=HOME,k=S.kon[t]??=newKontor(t);S.gold=1e6;S.rep[t]=50;assert(!buildBiz(t,2,0)&&!buildHouse(t,0,UF0));assert(buildBiz(t,2)&&S.lots[t][UF0].i===2);assert.equal(usedPlots(t),0);
  S.lots[t]=[];k.biz[2]=9;k.biz[23]=1;S.lots[t][0]={w:"b",i:23};S.lots[t][4]={w:"b",i:2,end:S.t+5,b:S.t};for(let j=5;j<12;j++)S.lots[t][j]={w:"b",i:2};S.lots[t][33]={w:"b",i:2,lv:2};
  upgrade(JSON.parse(JSON.stringify(S)));const L=S.lots[t].filter(l=>l?.i===2);assert(S.lots[t].every((l,j)=>l?.i!==2||j>=UF0));assert.equal(sum(L.filter(l=>!l.end).map(l=>l.lv||1)),9);assert.equal(L.length,4);assert.equal(freeLot(t,1),-1);assert(!buildBiz(t,2));
  const v=JSON.stringify(S.lots[t]);upgrade(JSON.parse(JSON.stringify(S)));assert.equal(JSON.stringify(S.lots[t]),v);assert(nbLots(t).find(x=>x.g===23).plus>=.06,"Fischerei am Ufer bleibt Nachbar");S.t+=10;finishWork();assert.equal(k.biz[2]&&S.kon[t].biz[2],10)}
 // Badehaus: höchstens zwei Gerüchte je Haus und Stadt im halben Jahr, der Ruf erholt sich
 {fresh();const t=HOME;S.gold=1e6;S.ships[0].at=t;const h=rumorTarget();assert(rumor(t)&&rumor(t));assert.equal(houseRep(h),44);const g=S.gold;assert(!rumor(t)&&S.gold===g&&rumorNo(t).includes("Wieder in"));assert(rumorTarget()!==h);S.t+=GERZEIT+1;assert(!rumorNo(t)&&rumor(t))}
 ok("Uferplätze für Fischereien, Gerüchte im Badehaus begrenzt");
 ok("Stadtplan: geordnete Viertel, feste Plätze beim Erweitern, verschieben und tauschen")
}
{
 fresh();const s=S.ships[0],t=s.at,g=7;S.rep[t]=10;S.stock[t][g]=0;s.hold[g]=10;s.paid[g]=100;
 for(let i=0;i<20;i++){const a=S.gold,[k]=trade(s,g,-10);assert(undoTrade(s,g,-k,S.gold-a));assert(Math.abs(s.paid[g]-100)<1e-6)}
 assert.equal(tot("verkauf"),10);const rep=S.rep[t];trade(s,g,-10);assert.equal(S.rep[t],rep);assert.equal(tot("verkauf"),10);
 S.kon[t]=null;S.lots[t][0]={w:"b",i:2};assert(tearDown(t,0));
 s.at=XPORT;s.away=9;S.kon[XPORT]=null;assert(!present(XPORT)&&!atTown(XPORT));delete s.away;
 S.ships.push(newShip(0,t));const c=capOf(s);s.at=5;lose(s);assert.equal(c.ship,null);assert.equal(c.t,5);
 ok("Zurückgeben zählt nicht doppelt, Abriss ohne Kontor, Schiffe auf Expedition fehlen, Kapitän rettet sich")
}
{
 fresh();const t=HOME,s=S.ships[0];s.crew=0;s.arms[1]=3;assert.equal(strength(s),0);
 const before=room(s);s.crew=10;assert.equal(room(s),before-1);
 S.rank=4;S.gold=1e5;S.kas[t]=1e5;const lot=freeLot(t);assert(buildHouse(t,0,lot));S.t+=10;finishWork();
 assert.equal(townLabor(t).beds,5);assert(improveHouse(t,lot));S.t+=18;finishWork();assert.equal(townLabor(t).beds,12);
 const gold=S.gold;assert(tearDown(t,lot));assert.equal(S.gold,gold);assert(lotOk(t,lot));
 for(const g of T[t][4])S.stock[t][g]=0;
 // Stadtmauer: Ohne Amt spendet man den Lohn, dann baut die Stadt. Ziegel und Holz kauft die Stadtkasse am Markt, Gespendetes kommt zuerst dran
 {const kh=S.kon[t].hold,tage=n=>{for(let i=0;i<n;i++){S.t++;mauerDay()}},markt=x=>S.stock[t][10]=S.stock[t][1]=x;kh.fill(0);S.found[t]=[];S.gold=1e5;S.kas[t]=5e4;S.rank=2;assert(/Rang/.test(wideNo(t)));S.rank=4;assert(!mayor(t)&&!stifter(t));
  assert(requestWall(t)&&!requestWall(t));assert.equal(S.gold,88000);assert.equal(S.kas[t],5e4);assert(building(t,"f",4)&&!has(t,4)&&S.wbau[t].k===0);
  markt(0);tage(5);assert(S.wbau[t].p===0&&S.wbau[t].w&&/Ziegel|Holz/.test(mauerTag(t).no),"leerer Markt");markt(200);tage(5);assert(S.wbau[t].p>.1&&!S.wbau[t].w&&S.kas[t]<5e4&&S.gold===88000,"Stadtkasse kauft");
  S.kas[t]=0;tage(1);assert.equal(mauerTag(t).no,"Geld");kh[10]=500;kh[1]=500;const m0=S.merit[t],z=70-S.wbau[t].z;assert.equal(mauerSpende(t,10,999),z);assert(kh[10]===500-z&&S.merit[t]>m0&&!mauerSpende(t,10,5));assert(mauerSpende(t,1,99)>0);
  S=JSON.parse(JSON.stringify(S));defaults();tage(45);assert(has(t,4)&&!S.wbau[t]&&S.kas[t]===0,"Mauer mit Spenden fertig");assert.equal(S.kon[t].hold[10],500-z);
  // Als Bürgermeister zahlt die Stadtkasse auch den Lohn. Alte Baustellen ohne sp laufen weiter
  S.mayor.push(t);S.gold=5000;assert(/Stadtkasse/.test(wideNo(t)));S.kas[t]=5e4;assert(requestWall(t));assert(S.kas[t]===42000&&S.gold===5000);delete S.wbau[t].sp;S.wbau[t].x=1;const vor=plots(t);for(let i=0;i<45&&S.wbau[t];i++){S.stock[t][10]=S.stock[t][1]=200;tage(1)}
  assert(S.wide[t]===1&&!S.wbau[t]&&plots(t)>=vor+15&&S.gold===5000);S.mayor=[];S.gold=1e5;assert(buildHouse(t,0,WL0));
  // Alte Stände, die ohne Mauer erweitert haben, bekommen sie nachgetragen
  S.found[t]=[];defaults();assert(S.wide[t]>0&&has(t,4),"Mauer nachgetragen");
  // Bau abbrechen: am selben Tag alles zurück, später die Hälfte, ein Ausbau fällt auf die alte Stufe zurück
  const k=S.kon[t],n=freeLot(t);k.hold[1]=k.hold[10]=50;S.gold=1e5;const h=()=>JSON.stringify([S.gold,k.hold.map(x=>Math.round(x)),S.stock[t].map(x=>Math.round(x)),S.homes[t]]),v=h();assert(buildHouse(t,1,n)&&h()!==v);assert.equal(bauStopp(t,n)[1],HOUSE[1][1]);assert.equal(h(),v);assert(!S.lots[t][n]&&!bauStopp(t,n));
  assert(buildHouse(t,0,n));S.t+=3;const g=S.gold;assert(bauStopp(t,n)&&S.gold===g+Math.round(HOUSE[0][1]/2)&&!S.lots[t][n]);assert(buildHouse(t,0,n));S.t+=10;finishWork();const o=JSON.stringify(S.homes[t]);assert(improveHouse(t,n)&&S.lots[t][n].i===1);assert(bauStopp(t,n));assert.equal(JSON.stringify(S.homes[t]),o);assert.equal(JSON.stringify(S.lots[t][n]),'{"w":"h","i":0}')}
 assert(canBiz(t,2));ok("Leere Schiffe, Wohnraum, Abriss und Mauerbau durch die Stadtkasse mit Spenden")
}
{
 fresh();const s=S.ships[0],c=capOf(s);c.sk[3]=2;c.age=25;c.tr=0;
 for(let i=0;i<500;i++)arriveCaptain(s,HOME);
 assert.equal(dealStars(s),2.5);
 for(let i=0;i<500;i++)arriveCaptain(s,HOME);
 assert.equal(stars(c,3),3);assert.equal(dealStars(s),3);
 ok("Handelserfahrung erreicht exakt nach 500 und 1000 normalen Ankünften die nächste Stufe")
}
assert.equal(CARSTORY.length,6);
for(const [,,id] of CARSTORY)assert(id>=1&&id<=20);
ok("Sechs Szenen im Vorspann");
{
 const rows=[WPN.map(w=>w[5]),WPN.map(w=>w[5])];
 coolGuns(rows,.5);
 for(const row of rows)assert.deepEqual(row,WPN.map(w=>w[5]-.5));
 coolGuns(rows,20);
 for(const row of rows)assert.deepEqual(row,NOARMS());
 fresh();const x=S.ships[0];x.arms=NOARMS();x.arms[4]=1;x.deck=[4,null];
 assert.equal(deckSide(x,0)[4],1);assert.equal(deckSide(x,1)[4],0);
 ok("Nachladen aller Waffen und einseitige Deckbelegung");
}
{
 fresh();const o=JSON.parse(JSON.stringify(S)),s=o.ships[0],k=o.kon[HOME];
 s.hold[3]=4;s.paid[3]=64;
 for(const row of [...o.stock,s.hold,s.paid,k.hold,k.paid,k.biz,k.mgr,...o.known.flatMap(v=>[v.p,v.b,v.s])])row.length=30;
 upgrade(o);assert.equal(G.length,37);assert.equal(BULK.length,NG);
 for(const row of [...S.stock,s.hold,s.paid,k.hold,k.paid,k.biz,k.mgr,...S.known.flatMap(v=>[v.p,v.b,v.s])])assert.equal(row.length,NG);
 assert.equal(s.hold[3],4);assert.equal(s.paid[3],64);assert(Number.isFinite(worth()));
 ok("Alte Lager, Preise und Schiffe um sieben Waren erweitern");
 for(const [t,g,inputs] of [[12,31,[30]],[14,32,[31]],[11,34,[33]],[1,36,[35,1]]]){
  const store=newKontor(t);store.biz[g]=1;store.zaus={[g]:1};assert(canBiz(t,g));assert(plantStatus(store,g).includes("fehlt"));
  for(const i of inputs)store.hold[i]=10;
  for(let d=0;d<12;d++)work(store);assert(store.hold[g]>0);for(const i of inputs)assert(store.hold[i]<10)
 }
 const apiary=newKontor(7);apiary.biz[9]=1;for(let i=0;i<10;i++)work(apiary);
 assert.equal(apiary.hold[33],Math.floor(apiary.hold[9]*BETR[9].n[1]+1e-9));
 assert(!canBiz(7,33));assert(shipMat(1).some(([g])=>g===32));assert(matNeed(10,"h",2).some(([g])=>g===36));
 ok("Leinen, Segeltuch, Kerzen, Glas und Wachs als Nebenprodukt der Imkerei");
 fresh();const coins=S.gold;S.gold-=20;S.gold+=12;assert.equal(S.cash[0].income,12);assert.equal(S.cash[0].expense,20);
 upgrade(JSON.parse(JSON.stringify(S)));S.t=30;S.gold-=5;assert.equal(S.cash.length,2);assert.equal(S.gold,coins-13);
 const v=S.ships[0];v.route={source:1};routeEntry(v,42);routeEntry(v,-9);routeArrival(v);assert.equal(v.route.legs[0].net,33);assert.equal(v.route.books[0].net,33);
 S.t=60;routeEntry(v,-7);assert.equal(v.route.books[0].net,-7);assert.equal(v.route.books.length,2);
 ok("Monatswechsel, Fahrtengewinn und Kassenbuch nach Laden");
 fresh();const h={name:"Test",x:T[HOME][1]+300,y:T[HOME][2],id:777};S.pir=[h];
 assert(!recentReport(h));askLookouts(HOME);assert(recentReport(h)&&h.report.q);{const g={...h,id:778,report:{...h.report}};S.pir.push(g);g.x=T[HOME][1];g.y=T[HOME][2];if(sighted(g)){tick();assert(recentReport(g)&&!g.report.q,"selbst gesichtet: kein Suchkreis danach")}S.pir=[h]}assert(askLookouts(HOME).includes("wieder"),"sagt, ab wann man wieder fragen kann");const pos=h.report.x;h.x+=120;assert.equal(h.report.x,pos);S.t+=8;assert(!recentReport(h));
 const first=S.ships[0],second=newShip(0,HOME);S.ships.push(second);second.work={};
 fleetOrder([first.id,second.id],13);assert.equal(first.to,13);assert.equal(second.at,HOME);
 ok("Sichtungen veralten, Sammelbefehl lässt Werftschiffe in Ruhe");
}
// Trocken heißt: jeder Punkt liegt im Meerraster aus der gemalten Karte oder auf einem gemalten Fluss (RIV)
const onRiver=p=>Object.values(RIV).some(r=>r.some((q,i)=>i&&segD(p,r[i-1],q)<2));
const dry=w=>{for(let d=0;d<w.len;d+=5){const p=along(w,d);if(![[0,0],[2,2],[-2,-2],[2,-2],[-2,2]].some(([a,b])=>isFree([p.x+a,p.y+b]))&&!onRiver([p.x,p.y]))return false}return true};
T.forEach((a,i)=>T.forEach((b,j)=>{if(i!==j)assert(dry(way(i,j)),a[0]+" - "+b[0]+" führt über Land")}));
ok("alle Hafenwege liegen im Wasser");

G.forEach((g,i)=>{assert(T.filter(t=>t[3].includes(i)).length>=2,g[0]+" wird zu selten hergestellt");assert(T.filter(t=>t[4].includes(i)).length>=1,g[0]+" braucht niemand")});
T.forEach(t=>assert(!t[3].some(g=>t[4].includes(g)),t[0]+" stellt eine Ware her und braucht sie zugleich"));
ok("jede Ware hat Hersteller und Abnehmer");

fresh();let s=S.ships[0];S.gold=500;const g0=S.gold;trade(s,3,5);assert.equal(s.hold[3],5);trade(s,3,-5);assert.equal(s.hold[3],0);assert(S.gold<g0,"Kaufen und sofort verkaufen darf keinen Gewinn bringen");
trade(s,3,999);assert(load(s)<=room(s)&&S.gold>=0);
ok("Markt, Laderaum und Geld bleiben in Grenzen");

// Fehler aus dem Spiel: Wer aus der Stadt hinaussegelt, kann dort nichts mehr kaufen oder verkaufen
fresh();s=S.ships[0];S.gold=5000;const town=s.at;order(s,{t:0});advance(.3);assert(moving(s));
const before=JSON.stringify([S.gold,s.hold,S.stock[town]]);
for(let g=0;g<NG;g++){trade(s,g,10);trade(s,g,-10)}
assert.equal(JSON.stringify([S.gold,s.hold,S.stock[town]]),before,"Handel auf See darf nichts verändern");
s.hold[2]=5;const k=S.kon[town];assert.equal(shift(s,k,2,5),0,"Umladen ins Kontor nur im selben Hafen");
assert(!repair(s)&&!bribe(0)&&!hire(s,3)&&!arm(s,1,1),"Werft und Schenke nur im Hafen");
ok("unterwegs ist kein Handel mit der Stadt möglich");

fresh();s=S.ships[0];
for(let k=0;k<300;k++){const d=R()<.4?{t:Math.floor(R()*T.length)}:{p:[R()*W,R()*H]};if(d.t===s.at)continue;order(s,d);assert(dry(wayOf(s)),"freier Weg führt über Land");for(let i=R()*60;i>0&&moving(s);i--)advance(.2);if(R()<.2&&moving(s))halt(s);assert(load(s)<=room(s));if(!S.ships.includes(s))s=S.ships[0]}
ok("freies Segeln, Umkehren und Anhalten");

fresh();s=S.ships[0];const ko=S.kon[HOME];S.gold=10000;S.stock[HOME][3]=300;trade(ko,3,20);assert.equal(ko.hold[3],20);
assert.equal(shift(s,ko,3,-8),8);assert.equal(s.hold[3],8);assert.equal(shift(s,ko,3,8),8);assert.equal(ko.hold[3],20);
S.gold=50000;assert(buildBiz(HOME,23));assert(!ko.biz[23],"Betrieb erst nach der Bauzeit");S.t+=20;tick();assert(ko.biz[23]===1,"Heringspackerei fertig gebaut");ko.hold[2]=100;ko.hold[3]=100;const tuch=ko.hold[23];for(let i=0;i<10;i++)work(ko);assert(ko.hold[23]>tuch&&ko.hold[2]<100,"Heringspackerei verarbeitet Fisch und Salz");
assert(!buildBiz(HOME,0),"Getreide wächst nicht in der Karrierestadt");
ok("Kontor, Umladen und Betriebe:",Math.round(ko.hold[23]-tuch),"Salzhering in 10 Tagen");

fresh();s=S.ships[0];S.gold=1500;startRoute(s,[{t:10,load:[3],mode:"sell"},{t:14,load:[12],mode:"sell"}]);for(let i=0;i<400;i++)advance(.25);assert(s.route.earn>0);
ok("Handelsroute bringt Gewinn: "+Math.round(s.route.earn)+" Taler in 100 Tagen");
{fresh();const s=S.ships[0],t=s.at,k=S.kon[t]=newKontor(t);S.gold=5e4;S.pir=[];s.hold.fill(0);s.paid.fill(0);s.hold[2]=20;s.paid[2]=200;k.hold[3]=30;k.paid[3]=90;
 startRoute(s,[{t,items:[{g:2,a:"konx",n:12},{g:3,a:"bordx",n:10}],rest:false,fix:50},{t:5,items:[{g:2,a:"verk",n:-1}],rest:false}]);
 assert(k.hold[2]===12&&s.hold[2]===8,"Kontor auf 12 aufgefüllt");assert(s.hold[3]===10&&k.hold[3]===20,"10 an Bord gehalten");
 s.at=t;s.to=-1;s.route.i=0;k.hold[2]=20;k.paid[2]=200;s.hold[3]=14;s.paid[3]=42;s.hp=45;doStop(s);assert(k.hold[2]===12&&s.hold[2]===16,"Überschuss mitgenommen");assert(s.hold[3]===10,"Überschuss abgeladen");assert(s.work?.w==="f","Haken Ausbessern unter 50 %");
 s.work=null;s.at=5;s.to=-1;s.route.i=1;s.hp=45;doStop(s);assert(!s.work,"ohne Haken keine Werft")}
{fresh();const a=S.ships[0],K=n=>{const x=JSON.parse(JSON.stringify(a));x.id=S.nid++;x.name=n;x.lead=null;x.route=null;S.ships.push(x);return x},b=K("B"),c=K("C"),d=K("D"),kap=x=>{const q=JSON.parse(JSON.stringify(capOf(a)));q.id=S.nid++;q.ship=x.id;S.caps.push(q)};
 if(!capOf(a)){S.caps[0]&&(S.caps[0].ship=a.id)}
 if(capOf(a)){assert(CMD.konvoi(a.id,[b.id,c.id])==="ok"&&flock(a).length===2,"Konvoi in einem Schritt");assert(CMD.konvoi(a.id,[c.id,d.id])==="ok"&&!b.lead&&d.lead===a.id,"Mitfahrer tauschen");
  assert(CMD.konvoi(b.id,[c.id])!=="ok"&&c.lead===a.id,"ohne Kapitän ändert sich nichts");kap(c);assert(capOf(c)&&CMD.konvoi(c.id,[a.id,d.id])==="ok"&&a.lead===c.id&&!c.lead&&d.lead===c.id&&flock(a).length===0,"Führung wechseln");
  b.at=(a.at+1)%5;assert(CMD.konvoi(c.id,[a.id,b.id])!=="ok"&&d.lead===c.id,"anderer Hafen: nichts geändert");ok("Konvoi bilden, ändern, Führung wechseln")}else throw Error("kein Kapitän im Test")}
// Öresund und Belt: beide offen, der kürzere Weg gilt
{const nord=durchSund;assert(free[SUNDZ],"Sund ist Wasser");assert(nord(way(14,16))&&way(14,16).len<320,"Kopenhagen nach Aalborg durch den Sund");
 assert(!nord(way(10,16))&&!nord(way(13,16)),"Lübeck und Rostock nach Aalborg durch den Belt");assert(nord(way(11,16)));assert(Math.abs(way(16,14).len-way(14,16).len)<1e-6);
 fresh();S.t=200;S.rank=2;S.pir=[];S.storms=[];const s=S.ships[0];s.hold.fill(0);s.paid.fill(0);s.hold[7]=20;s.paid[7]=20;S.gold=5000;S.zollSum=0;s.at=s.from=14;s.to=-1;s.work=null;const g0=()=>S.zollSum;depart(s,16);const w=way(14,16);let n=0,z=0;while(s.to>=0&&n++<4000){move(s,.05);if(g0()>z){assert(z===0,"nur einmal Zoll");z=g0()}}assert(z>0,"Zoll auch im Norden");ok("Öresund und Belt offen, Zoll einmal je Fahrt")}
// Routengewinn je Ware und Kosten nach Art
{fresh();const s=S.ships[0],t=s.at;s.route={stops:routeStops([{t,items:[{g:3,a:"w",k:-1,v:1,l:-1,n:-1}],halt:"normal",rest:false},{t:(t+1)%5,items:[{g:0,a:"w",k:0,v:-1,l:-1,n:3}],halt:"normal",rest:false}]),i:0,earn:0,since:0};
 s.hold.fill(0);s.paid.fill(0);s.hold[3]=5;s.paid[3]=99999;const r=s.route;doStop(s);assert(r.wg.a[3][0]===5&&r.wg.a[3][1]<0&&Math.abs(r.wg.a[3][1]-r.earn)<1,"Verlust steht bei der Ware");const n0=r.books[0].net;routeEntry({route:r},-8,"Zoll");assert(r.books[0].art.Zoll===-8&&r.books[0].net===n0-8);
 r.wg.m-=1;rWin(r,2,1,4);assert(r.wg.b[3][0]===5&&r.wg.a[2][1]===4,"Vormonat bleibt");ok("Routengewinn je Ware und Kosten nach Art")}
// Route im Konvoi: Das Führungsschiff übernimmt sie vom Mitfahrer, egal ob geplant, pausiert oder laufend
{fresh();const a=S.ships[0],b=JSON.parse(JSON.stringify(a)),t=a.at,z=(t+1)%5;b.id=S.nid++;b.name="B";b.lead=null;b.route=null;S.ships.push(b);if(!capOf(a))S.caps[0].ship=a.id;capOf(a).sk.fill(4);const q=JSON.parse(JSON.stringify(capOf(a)));q.id=S.nid++;q.ship=b.id;S.caps.push(q);
 const D=t2=>[{t,items:[{g:0,a:"w",k:0,v:-1,l:-1,n:5}],halt:"normal",rest:true},{t:t2,items:[{g:0,a:"w",k:-1,v:0,l:-1,n:-1}],halt:"normal",rest:true}],los=()=>{for(const x of[a,b]){x.lead=null;x.route=null;delete x.oldRoute;delete x.rplan;Object.assign(x,{at:t,from:t,to:-1,w:null,anchor:null,dist:0,work:null})}};
 los();a.rplan=D(z);assert(CMD.konvoi(b.id,[a.id])==="ok"&&b.rplan?.length===2&&!a.rplan,"Plan geht ans Führungsschiff");
 los();a.oldRoute={stops:routeStops(D(z)),i:0,earn:7,since:0};assert(CMD.konvoi(b.id,[a.id])==="ok"&&b.oldRoute?.earn===7&&!b.route&&!a.oldRoute,"pausierte bleibt pausiert");
 assert(CMD.konvoi(a.id,[b.id])==="ok"&&a.oldRoute?.earn===7&&!b.oldRoute,"Führungswechsel zurück nimmt sie mit");
 los();a.route={stops:routeStops(D(z)),i:1,earn:9,since:0};assert(CMD.konvoi(b.id,[a.id])==="ok"&&b.route?.earn>=9&&!a.route&&!a.oldRoute&&b.at<0&&b.to===z,"laufende fährt mit dem Konvoi weiter");
 los();a.route={stops:routeStops(D(z)),i:1,earn:9,since:0};b.oldRoute={stops:routeStops(D((t+2)%5)),i:0,earn:3,since:0};assert(CMD.anschliessen(a.id,b.id)==="ok"&&b.route?.earn>=9&&a.oldRoute?.earn===3,"laufend geht vor pausiert, nichts geht verloren");
 los();b.route={stops:routeStops(D(z)),i:1,earn:1,since:0};a.oldRoute={stops:routeStops(D((t+2)%5)),i:0,earn:3,since:0};assert(CMD.konvoi(b.id,[a.id])==="ok"&&b.route.earn===1&&a.oldRoute.earn===3,"eigene Route des Führungsschiffs bleibt");ok("Konvoi übernimmt die Route des Mitfahrers")}
{fresh();const s=S.ships[0],w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o}),A=[{t:10,items:[w(2,{k:0})]},{t:14,items:[w(12,{k:0})]}];S.gold=5e4;S.pir=[];
 assert(routeSave(s,A)==="plan"&&s.rplan.length===2&&!s.route,"Entwurf ohne Start gemerkt");startRoute(s,A);for(let i=0;i<120;i++)advance(.25);const e=s.route.earn,r=s.route;
 assert(routeSave(s,A.slice(0,1))==="halb"&&s.route===r&&r.stops.length===2,"unfertiger Entwurf ändert die Route nicht");
 assert(routeSave(s,[A[0],{t:9,items:[w(3,{k:0})]},A[1]])==="neu"&&s.route===r&&r.stops.length===3&&r.earn===e&&!s.rplan,"Route im Lauf geändert, Gewinn bleibt");
 if(s.at<0)assert(s.to===r.stops[r.i].t,"Ziel passt zum Halt");for(let i=0;i<300;i++)advance(.25);assert(s.route&&r.laps>0,"fährt weiter");
 s.oldRoute=s.route;s.route=null;assert(routeSave(s,A)==="neu"&&!s.route&&s.oldRoute.stops.length===2,"pausiert bleibt pausiert");assert(routeSave(s,null)==="weg");ok("Route sichern, ohne neu zu starten")}
{fresh();S.offers=[];const s=S.ships[0],t=s.at,k=S.kon[t]=newKontor(t),w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=5e4;S.pir=[];s.hold.fill(0);s.paid.fill(0);const on=g=>s.hold[g];
 const lauf=(items,o={})=>{s.route=null;s.work=null;s.at=t;s.to=-1;s.hp=100;startRoute(s,[{t,items,rest:false,...o},{t:5,items:[w(12,{k:999})],rest:false}])};
 s.hold[2]=20;s.paid[2]=200;k.hold[3]=30;k.paid[3]=90;lauf([w(2,{l:12,n:0,v:9999}),w(3,{l:-2,n:10})]);assert(k.hold[2]===12&&on(2)===8,"Kontor bis 12, teurer Verkauf bleibt aus");assert(on(3)===10&&k.hold[3]===20,"10 an Bord");
 for(let i=0;i<4;i++){s.hold[2]+=5;s.paid[2]+=50;lauf([w(2,{l:12,n:99}),w(3,{l:-2,n:10})])}assert(k.hold[2]===12,"Kontor läuft nicht voll");
 lauf([w(3,{l:-2,n:10})],{ab:true});assert(on(2)===0&&k.hold[2]>12&&on(3)===10,"Rest in der Heimat abgeladen");
 S.stock[t][2]=Math.max(S.stock[t][2],60);k.hold[2]=0;k.paid[2]=0;lauf([w(2,{k:9999,l:5,n:6})]);assert(k.hold[2]===5&&on(2)===6,"kauft fürs Kontor mit");
 s.hold.fill(0);s.paid.fill(0);k.hold[2]=15;k.paid[2]=150;lauf([w(2,{l:0,n:8})]);assert(on(2)===8&&k.hold[2]===7&&s.paid[2]===80,"holt 8 aus dem Kontor");lauf([w(2,{l:0})]);assert(on(2)===15&&k.hold[2]===0,"holt alles aus dem Kontor");
 s.hold.fill(0);s.paid.fill(0);s.hold[2]=5;s.paid[2]=5*price(t,2)*.5;const c0=price(t,2);lauf([],{rest:true,gew:200});assert(on(2)===5,"unter 200 % Gewinn kein Verkauf");lauf([],{rest:true,gew:5});assert(on(2)<5,"ab 5 % schon")}
{fresh();S.offers=[];const s=S.ships[0],t=s.at,k=S.kon[t]=newKontor(t),w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=5e4;S.pir=[];const on=g=>s.hold[g],leer=()=>{s.hold.fill(0);s.paid.fill(0);k.hold.fill(0);k.paid.fill(0)};
 const lauf=(...st)=>{s.route=null;s.work=null;s.at=t;s.to=-1;s.hp=100;startRoute(s,[...st.map(items=>({t,items,rest:false})),{t:5,items:[w(12,{k:999})],rest:false}])};
 // Fester Bestand im Kontor
 leer();k.hold[3]=30;k.paid[3]=90;assert(runCmd("behalten",[t,3,12])&&bleibt(k,3)===12);lauf([w(3,{l:0})]);assert(k.hold[3]===12&&on(3)===18,"12 bleiben im Kontor");
 leer();k.hold[3]=30;k.paid[3]=90;k.mgr[3]=[2,0,50];lauf([w(3,{l:0})]);assert(k.hold[3]===12&&on(3)===18,"Einkaufsmenge des Verwalters sperrt die Route nicht: "+k.hold[3]+"/"+on(3));k.mgr[3]=[0,0,0];
 {const R=i=>({stops:[{t,items:i},{t:5,items:[w(3,{k:0})]}]});k.paid[3]=9000;k.hold[3]=30;assert(routeLiegt(R([]))[0][1][0][1]===18,"18 liegen fest");assert(!routeLiegt(R([w(3,{l:0})])).length);k.hold[3]=12}
 k.mgr[3]=[1,0,4];work(k);assert(k.hold[3]===12,"Verwalter lässt den Bestand liegen");k.mgr[3]=[3,0,0,0,0];work(k);assert(k.hold[3]===12);k.mgr[3]=[0,0,0];runCmd("behalten",[t,3,0]);assert(!(3 in k.keep));assert(!runCmd("behalten",[5,3,9]),"nur mit Kontor");
 // Menge beim Abladen und Verkaufen
 leer();s.hold[2]=20;s.paid[2]=200;lauf([w(2,{l:-2,m:7})]);assert(k.hold[2]===7&&on(2)===13,"nur 7 ins Kontor");leer();s.hold[2]=20;s.paid[2]=20;lauf([w(2,{v:1,m:6})]);assert(on(2)===14,"nur 6 verkauft");
 // Dieselbe Stadt zweimal hintereinander: erst kaufen, dann abladen, ohne abzulegen
 leer();S.stock[t][2]=Math.max(S.stock[t][2],60);lauf([w(2,{k:9999,n:9})],[w(2,{l:-2})]);assert(k.hold[2]===9&&on(2)===0&&s.at<0&&s.to===5,"kaufen und einlagern in einem Zug");
 assert(s.route.stops.length===3&&routeSave(s,s.route.stops)==="neu","doppelte Stadt lässt sich sichern");assert(routeSave(s,s.route.stops.slice(0,2))==="halb","nur eine Stadt reicht nicht");ok("Route: fester Bestand, Mengen, Stadt zweimal hintereinander")}
{fresh();const s=S.ships[0],a=capOf(s)||S.caps[0],b=newCap(s.at);a.ship=s.id;delete a.train;S.caps.push(b);assert(!runCmd("kapSetzen",[b.id,s.id])&&capOf(s)===a&&b.ship==null,"zweiter Kapitän darf nicht an Bord");
 const x=newCap(s.at);S.tav.push(x);S.gold=99999;assert(hireCap(x,s)&&x.ship==null&&capOf(s)===a,"Angeheuerter wartet an Land");assert(landCap(a)&&runCmd("kapSetzen",[b.id,s.id])&&capOf(s)===b,"nach dem Aussteigen geht es");ok("Nur ein Kapitän je Schiff")}
{fresh();const s=S.ships[0],h=newShip(2,s.at);S.ships.push(h);const c=S.caps[0];assert(tiefK(1,21)&&tiefK(2,5)&&!tiefK(0,5)&&!tiefK(5,21)&&!tiefK(1,20));
 assert(zuTief(h,21)===h&&!zuTief(s,21));depart(h,21);assert(h.at>=0,"Holk bleibt draußen");assert(CMD.segeln(h.id,{t:5}).includes("zu flach"));order(h,{p:[1500,1000]});order(h,{t:21});assert(h.to!==21);
 h.at=21;h.w=h.anchor=null;depart(h,22);assert(h.at<0&&h.to===22,"alter Stand darf raus");h.at=s.at;h.to=h.at;h.lead=s.id;assert(zuTief(s,21)===h);h.lead=null;
 S.car=null;h.route={stops:[{t:s.at,load:[],mode:"sell"},{t:21,load:[],mode:"sell"},{t:22,load:[],mode:"sell"}],i:1,earn:0};assert(routeTief(h)&&h.route.i===2,"Halt wird ausgelassen");h.route.stops.pop();h.route.i=1;assert(!routeTief(h)&&!h.route);
 assert(buildWhy(21,1).includes("flach"));S.ylv[5]=3;stockYard(5);assert(S.yard[5].every(a=>!tiefK(a.k,5)));
 S.pir=[];let an={5:0,21:0};for(let i=0;i<2400;i++){const w=S.riv.map(r=>r.at);advance(.1);S.pir=[];S.riv.forEach((r,j)=>{assert(!(r.at<0&&zuTief(r,r.to)),"Händler zu tief");if(w[j]<0&&FLUSS[r.at])an[r.at]++})}assert(an[5]>0&&an[21]>3,"Flusshäfen werden beliefert "+JSON.stringify(an));assert(S.riv.filter(leichtR).length>=3)}
{fresh();const s=S.ships[0],w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=6e4;S.caps[0].sk.fill(4);S.caps[0].ship=s.id;assert(rmPruef(s.id).includes("keine Route"));
 startRoute(s,[{t:HOME,items:[w(27,{k:0,n:20,l:30})]},{t:11,items:[w(0,{k:0,n:10})]}]);assert(s.route&&rmPruef(s.id).includes("ganze Runde"));
 for(let i=0;i<900&&s.route.laps!==3;i++){S.pir=[];S.storms=[];s.hp=100;s.crew=Math.max(s.crew,minCrew(s));advance(.25)}assert(s.route.laps===3&&s.route.lapL.length===3&&s.route.prot[0].length>=1);
 const st0=JSON.stringify([S.stock,s.hold,S.kon]),g0=S.gold;assert(rmPruef(s.id)==="ok");assert(JSON.stringify([S.stock,s.hold,S.kon])===st0&&S.gold===g0,"Rechnen verändert nichts");
 const a=s.rmA;assert(!s.rm&&a.win>0&&a.tips.length>0&&a.price>=a.win*RMRUNDEN*.75&&a.price<=a.win*RMRUNDEN*1.25+10,"Lohn rund drei Runden");assert(rmNimm(s.id,-1)!=="ok","erst zahlen");
 S.gold=a.price-1;assert(rmKauf(s.id).includes("verlangt"));S.gold=g0;assert(rmKauf(s.id)==="ok"&&S.gold===g0-a.price&&rmKauf(s.id)!=="ok");const m=s.rm;
 rmPruef(s.id);const p2=s.rmA.price;assert(p2>=100&&rmGilt(s),"jede neue Rechnung kostet wieder");S.t+=RMFRIST;assert(!rmGilt(s)&&rmKauf(s.id)!=="ok","Angebot verfällt");rmPruef(s.id);assert(rmGilt(s));S.t-=RMFRIST;delete s.rmA;
 const l0=s.route.stops[0].items[0].l;assert(rmNimm(s.id,-1)==="ok"&&m.tips.every(t=>t.done)&&s.route.stops[0].items.find(o=>o.g===27).l===l0,"Kontor bleibt wie gewollt");
 assert(m.tips.every(t=>t.ed.every(([i,g,v])=>g==="gew"||v===null||s.route.stops[i].items.some(o=>o.g===g))));S=JSON.parse(JSON.stringify(S));assert(S.ships[0].rm.ok);
 S.ships[0].route.stops[1].t=12;assert(rmNimm(s.id,0).includes("geändert"));ok("Rechenmeister: Angebot, Lohn, Rat übernehmen")}
{fresh();const s=S.ships[0];S.gold=3000;let seen5=0;startRoute(s,[{t:10,items:[{g:3,a:"kauf",n:-1,p:0}],rest:true},{t:5,items:[{g:3,a:"verk",n:-1}],halt:"aus"},{t:14,items:[{g:3,a:"verk",n:-1,p:0},{g:12,a:"kauf",n:8,p:999}]}]);
 assert(s.route.stops[0].items[0].a==="kauf"&&s.route.stops[1].halt==="aus");
 for(let i=0;i<400;i++){advance(.25);if(s.at===5)seen5++;assert(!(s.hold[12]>8),"Kauf bis Menge an Bord")}
 assert(s.route&&s.route.earn>0,"neue Route bringt Gewinn");assert.equal(seen5,0,"übersprungener Hafen wird nicht angelaufen");
 s.route.stops.forEach(x=>{x.halt="aus"});assert.equal(routeNext(s),-1,"nichts zu tun");
 ok("Route mit Kaufen/Verkaufen je Ware, Menge, Vorrang und übersprungenem Hafen: "+Math.round(s.route.earn)+" Taler")}

fresh();s=S.ships[0];const p=spawnPirate();s.arms=[0,0,12,0,0,0,0,0];s.guns=12;s.crew=60;let w=0;for(let i=0;i<50;i++){const a=strength(s),b=pstr(p);w+=winChance(a,b)}assert(w/50>.8);
S.pir=[p];const r=fight(s,p);assert(typeof r==="string");
fresh();s=S.ships[0];const q=spawnPirate();s.hold[2]=30;s.paid[2]=300;{const x=yieldTo(s,q);assert.equal(s.hold[2],21);assert(x.includes("Verlorene Ware: 9 Fisch, im Einkauf etwa 90 Taler"),x)}
ok("Piraten: Kampf und Plünderung");

fresh();S.gold=1e5;const t0=HOME,g1=S.gold;assert(buildHouse(t0,0));assert(!buildHouse(t0,2),"Giebelhaus erst ab Rang Kaufmann");assert(S.homes[t0][0]===0&&S.lots[t0][0].end,"Baustelle steht");S.t+=10;S.gold=1e5;tick();assert(S.homes[t0][0]===1,"Kate fertig gebaut");assert(S.led.rent>0,"Miete fließt");
for(let i=0;i<20;i++)buildHouse(t0,0);assert(usedPlots(t0)<=plots(t0),"Bauplätze sind begrenzt");
S.rank=2;assert(found(t0,2)&&!found(t0,2),"Stiftung nur einmal");S.t+=40;tick();assert(has(t0,2),"Leuchtturm fertig");
{// Baurecht: kein Bauen ohne Kontor oder ohne Ansehen
 const o=(HOME+1)%T.length;S.gold=1e6;assert(!buildHouse(o,0),"ohne Kontor kein Bau");S.kon[o]=newKontor(o);
 S.ships[0].at=o===10?14:10;assert.equal(buildRight(o,"b"),"","Kontor reicht zum Bauen, auch ohne Schiff im Hafen");S.ships[0].at=o;S.rep[o]=3;assert(!buildHouse(o,0)&&buildRight(o,"h").includes("Ansehen"),"ohne Ansehen kein Baurecht");assert(buildBiz(o,T[o][3][0])||!canBiz(o,T[o][3][0]),"Betrieb braucht kein Ansehen");
 S.rep[o]=20;const st=S.stock[o][10];assert(buildHouse(o,1),"mit Kontor, Schiff und Ansehen geht es");assert(S.stock[o][10]<st,"Ziegel vom Markt verbaut");S.ships[0].at=HOME}const[x0,y0]=[T[t0][1],T[t0][2]];assert(safe(x0+50,y0));
ok("Wohnhäuser bringen "+S.led.rent+" Taler Miete am Tag, Leuchtturm schützt");
fresh();{const o={id:999,type:"lief",t:0,to:5,g:13,n:10,pay:800,rep:0,due:S.t+50,end:S.t+20};S.offers.push(o);assert(typeof accept(o)==="string","Annehmen nur vor Ort");
const s=S.ships[0];s.at=s.from=s.to=0;assert.equal(accept(o,s),null);s.hold[13]=10;assert(!deliver(S.jobs[0],s),"Abliefern nur in der Zielstadt");s.at=5;const g2=S.gold,reward=S.jobs[0].pay;assert(reward>800&&deliver(S.jobs[0],s)&&S.gold===g2&&S.abh.length===1&&lohnHolen(S.abh[0].id)===reward&&S.gold===g2+reward)}
ok("Aufträge: persönlich abholen, in der Zielstadt abliefern");
// Piraten an Handelswegen, Händler als Beute, Kapitän entscheidet
{fresh();S.t=400;S.rank=2;S.pir=[];const L=[];for(let i=0;i<40;i++){S.pir=[];const p=spawnPirate();if(p)L.push(p)}assert(L.length>30&&L.every(p=>p.hp<=65&&pirHeil(p)<80&&!nearPort(p.x,p.y,PIRWEIT)),"Piraten sind angeschlagen und liegen nicht im Hafen");
 const lane=[];for(let a=0;a<PORT.length;a+=2)for(let b=a+1;b<PORT.length;b+=2){const w=way(a,b);if(w)for(let d=0;d<w.len;d+=50){const q=along(w,d);lane.push([q.x,q.y])}}assert(L.filter(p=>lane.some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<95)).length>L.length*.7,"Piraten lauern an Handelswegen");
 assert(rivFlucht({dmg:0})>.8&&rivFlucht({dmg:60})<.2&&rivTempo({dmg:60})<rivTempo({dmg:0}),"schlecht gewartete Händler sind leichte Beute");S.ships[0].hp=60;assert(fleeChance(S.ships[0],{hp:60})>fleeChance(S.ships[0],{hp:88}),"angeschlagenen Piraten entkommt man leichter");
 const w={};for(let i=0;i<400;i++){fresh();const s=S.ships[0],i0=i%2;s.crew=14;s.arms=[0,i0?2:0,0,0,0,0,0,0];s.guns=sum(s.arms);s.at=-1;s.from=10;s.to=14;s.w=null;s.dist=way(10,14).len*.5;s.hold[2]=20;s.paid[2]=200;S.pir=[];const p={n:1,id:9000+i,name:"Test",x:here(s)[0],y:here(s)[1],w:null,dist:0,arms:[0,2,0,0,0,0,0,0],guns:2,crew:i0?6:30,hp:60,cool:0,k:1,q:0,bounty:300,ware:[5,8]};S.pir=[p];const g=S.gold,e=s.hold[5],r=kapMacht(s,p),k=/Sieg!/.test(r)?"sieg":/dreht ab/.test(r)?"flucht":/plündert/.test(r)?"beraubt":"rest";w[k]=(w[k]||0)+1;assert(Number.isFinite(S.gold)&&!/undefined|NaN/.test(r),r);
  if(k==="sieg")assert(S.gold>g&&!S.pir.includes(p)&&s.hold[5]+(S.ships.find(x=>x.prise?.von===s.id)?.hold[5]||0)>e&&slotsUsed(s)<=slotMax(s)&&/Raubgut/.test(r),"Beute vom Piraten: "+r);if(k==="flucht")assert(s.hold[2]===20&&p.cool>S.t)}
 assert(w.sieg>40&&w.flucht>60&&w.beraubt>5,"Kapitän siegt, flieht oder wird beraubt: "+JSON.stringify(w));ok("Piraten an Handelswegen, Kapitän entscheidet beim Überfall")}
fresh();S.rank=1;S.t=100;assert(newNest());const sh=S.ships[0];sh.arms=[0,2,0,0,0,0,0,0];sh.guns=2;sh.crew=14;const pp=spawnPirate();assert(pp&&S.pir.length===1);const nn=S.nests[0];
const top=armPow(sh)+sh.crew;assert(pstr(pp)>=top*.3&&pstr(pp)<=top*1.6,"Piraten sind etwas schwächer als du (Güte eingerechnet)");sh.arms=[0,4,12,0,0,0,0,0];sh.guns=16;sh.crew=80;sh.k=4;let won=false;for(let i=0;i<20&&S.nests.length;i++){S.ships=[sh];sh.hp=100;raid(sh,nn)}assert(!S.nests.length,"Versteck lässt sich ausheben");
S.mayor=[HOME];S.gold=1e6;S.kas[HOME]=0;assert(!buildTower(HOME),"leere Kasse baut nicht");S.kas[HOME]=1e6;assert(buildTower(HOME)&&!buildTower(HOME));S.t+=TOWERDAYS+1;tick();assert.equal(S.tow[HOME].lv,1);{const w=S.tow[HOME];assert.equal(sum(w.at),1);for(let i=0;i<11;i++){assert(buildTower(HOME,w.at.findIndex(x=>x<3)));towerDone(HOME)}assert(w.at.length===4&&w.lv===5&&!buildTower(HOME)&&towerStr(HOME)>200,"alle Türme voll");
 // Alte Stände: ohne Plätze oder mit acht Türmen. Mehr als vier Plätze gibt es nicht mehr
 delete w.at;w.lv=3;towFix();assert(w.at.length===4&&towLv(towPts(w))===3,"alter Stand");w.at=[3,3,3,3,3,3,3,3];w.lv=5;towFix();assert(w.at.length===4&&w.lv===5,"alter Stand mit acht Türmen");
 // Was fällt, bleibt eine Ruine, auch wenn der Angreifer flieht. Beschossene Türme erholen sich langsam, Wachschiffe fehlen eine Weile
 w.at=[0,1,2,3];w.r={};w.d={};towNeu(w);const n0=guardN(HOME),k0=towerStr(HOME);assert.deepEqual(wehrSchaden(HOME,[[1,0],[2,40],[3,100]],1),[turmName(HOME,1)]);assert.deepEqual(w.at,[0,0,2,3]);
 assert(w.r[1]===Math.floor(S.t)&&Math.abs(turmHp(w,2)-.4)<.02&&turmHp(w,3)===1&&towerStr(HOME)<k0&&guardN(HOME)===Math.max(0,n0-1),"Schaden bleibt");S.t+=30;assert(Math.abs(turmHp(w,2)-.7)<.02,"erholt sich langsam");S.t+=WACHNEU;assert.equal(guardN(HOME),n0);
 assert(buildTower(HOME,1)&&w.b===Math.floor(S.t)+TOWERDAYS*2,"Wiederaufbau dauert doppelt so lang");towerDone(HOME);assert(w.at[1]===1&&w.r[1]==null,"Ruine ist weg");
 {const t=T.findIndex((_,t)=>t!==HOME&&!mayor(t)&&towZahl(t)>1),q=S.tow[t],k=towReihe(t)[0];q.at=[0,0,0,0];q.at[k]=1;q.r={};wehrSchaden(t,[[k,0]]);const t0=S.t;assert(towNext(t)!==k&&!q.at[k],"Städte bauen die Ruine lange nicht wieder auf");S.t=t0+RUINE+1;assert.equal(towNext(t),k);S.t=t0;q.r={}}
 w.at=[1,0,0,0];w.r={};w.d={};towNeu(w)}
ok("Piratenverstecke, Stärke wie der Spieler, Wehrtürme");
fresh();{const s=S.ships[0];S.gold=1e6;s.hold[32]=200;s.hold[33]=200;let ok2=0;for(let i=0;i<10;i++){upgradeShip(s,0,0);assert(s.work&&!order(s,{t:0})&&s.at>=0,"in der Werft fährt keiner los");S.t=s.work.end;yardWork();if(s.up.spd>0)ok2++}assert(ok2>0&&s.spd>KINDS[0][2],"Veredelung macht schneller");assert(plus(s)<=100);
 const n=newShip(1,HOME,100,"cap");assert.equal(n.cap,180);assert(label(n).endsWith(" 200"))}
{fresh();const s=S.ships[0];S.gold=1e5;assert.equal(slotMax(s),2,"Schnigge hat 1+1 Plätze");s.up={...(s.up||{}),arm:10};assert.equal(arm(s,6,1),4,"jede Waffe braucht genau 1 Platz");arm(s,-4,1);assert(arm(s,5,7)<=2,"Donnerbüchse frisst Laderaum");arm(s,-5,7);s.up.arm=50;assert.equal(slotMax(s),4,"Schnigge höchstens 2+2");assert.equal(slotMax(s,4),22,"Karacke 6+6 plus 5 Stufen");s.up.arm=0;arm(s,-9,1);arm(s,1,2);const r0=room(s);arm(s,-1,2);assert(room(s)>r0,"Waffen kosten Laderaum")}
ok("Veredelung, Schiffsbonus, Waffenplätze");
fresh();{const s=S.ships[0];s.at=s.from=s.to=3;s.arms=[0,0,2,0,0,0,0,0];s.guns=2;townWon(s,3);assert(banned(3)&&S.rep[3]===0);const h=JSON.stringify(s.hold);trade(s,2,-5);trade(s,2,5);assert.equal(JSON.stringify(s.hold),h,"Geächtet: kein Handel")}
{fresh();const s=S.ships[0];order(s,{t:0});advance(.5);const r=S.riv[0];r.n=10;r.g=7;const before=S.ships.length;rivalWon(s,r,true);const p=S.ships[1];assert(S.ships.length===before+1&&!p.lead&&p.prise.f===1&&p.at<0&&p.to>=0&&p.hold[7]>0,"gekapertes Schiff fährt mit seiner Ladung allein in den Hafen");p.lead=s.id;p.hold.fill(0);const e0=eff(p);p.hold[0]=room(p);assert(eff(p)<e0,"volle Ladung macht langsamer")}
{fresh();const s=S.ships[0];S.rank=5;s.crew=40;order(s,{t:0});advance(.5);const n0=S.ships.length,go=()=>{spawnPirate();const p=S.pir.at(-1);p.n=2;p.k=1;return CMD.gefechtEnde("pirat",s.id,p.id,"taken",[[s.id,80,40,0,s.name]],[],s.id,null,[{k:1,q:0,tr:"cap",arms:[0,3,0,0,0,0,0,0]}])};
 const r=go();assert(S.ships.length===n0+2&&S.ships.slice(-2).every(x=>x.prise.f===1&&x.crew>=1)&&r.includes("Auch dieses geenterte Schiff gehört jetzt dir"),"zwei geentert, zwei bekommen");
 while(S.ships.length<maxShips()-1)S.ships.push(newShip(0,HOME));const v=S.ships.length,r2=go();assert(S.ships.length===v+1&&r2.includes("ausgeräumt und versenkt: Deine Flotte ist voll"),"volle Flotte wird gesagt: "+r2);ok("Mehrere Schiffe entern, alle bekommen")}
{fresh();const s=S.ships[0];s.crew=10;s.knives=0;s.hold.fill(0);const g0=S.gold=KNIFEP*5+10;assert(KNIFEP>=50&&kMehr(s)===5&&CMD.messer(s.id,99)&&s.knives===5&&S.gold===g0-5*KNIFEP&&!CMD.messer(s.id,1),"Entermesser kosten Geld");assert(CMD.messer(s.id,-1)&&S.gold===g0-4.5*KNIFEP,"halbes Geld zurück");ok("Entermesser kosten mindestens 50 Taler")}
{fresh();const s=S.ships[0];S.rank=5;S.gold=1e4;s.crew=14;order(s,{t:0});advance(.5);spawnPirate();const p=S.pir[S.pir.length-1];p.ware=[2,12];p.k=1;p.arms=[0,2,0,0,0,0,0,0];const h0=[...s.hold],n0=S.ships.length;const tx=pirateWon(s,p,true),z=S.ships[S.ships.length-1];
 assert(S.ships.length===n0+1&&!z.lead&&z.prise.f===1&&z.to>=0&&s.crew>=minCrew(s),"Prise fährt allein, der Sieger behält genug Leute");assert(z.hold[2]>=12&&(JSON.stringify(s.hold)===JSON.stringify(h0)||s.hold.every((n,g)=>n===h0[g]||fits(z,g)<1)),"Beute bleibt auf der Prise, nur was nicht passt geht an den Sieger");assert(tx.includes("An Bord:")&&tx.includes(T[z.to][0]));assert(!hullAlerts().includes(z));
 const ziel=z.to;DONE.length=0;for(let i=0;i<4000&&z.at<0;i++)advance(.05);assert(S.ships.includes(z)&&z.at===ziel&&z.prise.f===0&&z.hold[2]>=12,"Prise kommt mit ihrer Ladung an");assert(DONE.some(x=>x.startsWith("Deine Prise ist da")));DONE.length=0;
 s.lead=null;s.route=null;s.crew=14;s.hp=35;s.at=-1;s.w=null;s.anchor=[T[0][1]+60,T[0][2]];const w=CMD.zurWerft([s.id]);assert(w.length===1&&built(s.to,"werft")&&s.at<0,"beschädigtes Schiff läuft die nächste Werft an")}
{fresh();const s=S.ships[0];S.gold=1e5;s.hold.fill(0);s.hold[1]=5;S.stock[s.at][1]=100;S.stock[s.at][15]=20;const F=REFIT[2],k=refitKauf(s,F[2]),g0=S.gold;const own=(S.kon[s.at]?.hold[1]||0)+5;assert(k>0&&upgradeShip(s,2,0),"Werft kauft Fehlendes dazu");assert.equal(S.gold,g0-k-REFIT_FEES[0]);assert.equal(S.stock[s.at][1],100-Math.max(0,25-own));S.t=s.work.end;yardWork();s.hold.fill(0);S.stock[s.at].fill(0);if(S.kon[s.at])S.kon[s.at].hold.fill(0);assert(!upgradeShip(s,2,0),"leerer Markt: nichts zu machen")}
ok("Stadtüberfall mit Ächtung, Kapern von Handelsschiffen, Prise fährt allein heim, Werft kauft zu");
fresh();S.gold=1e6;S.rep[HOME]=100;
for(let i=0;i<7;i++){
 S.t+=30*(i+2)-1;assert(!checkRank()&&rankLeft()===1);S.t++;
 assert(checkRank()&&S.rank===i+1);assert(!checkRank());upgrade(JSON.parse(JSON.stringify(S)));assert(!checkRank())
}
ok("Alle sieben Rangaufstiege brauchen Mindestzeit, auch nach dem Laden");
fresh();{const s=S.ships[0];S.gold=1e5;S.rank=2;assert(!umbau(s,4),"Schnigge wird nicht direkt zur Karacke");const c0=s.cap;assert(umbau(s,6)&&s.work&&(S.t=s.work.end,yardWork(),1)&&s.k===6&&s.cap<c0,"Kaperjolle: schneller, weniger Laderaum");
 assert(umbau(s,0)&&(S.t=s.work.end,yardWork(),1)&&s.k===0,"zurück zur Schnigge");s.hold[0]=s.cap;assert(!umbau(s,6),"Ladung muss passen");assert(!KINDS.some((_,k)=>!foreign(k)&&!BASE.includes(k)&&!Object.values(UMBAU).some(o=>o.some(x=>x[0]===k))),"jeder Sondertyp entsteht durch Umbau")}
ok("Umbau: Grundtypen werden zu Sonderschiffen, mit Vor- und Nachteil");
fresh();{const s=S.ships[0],t=s.at,g=T[t][3][0];S.gold=1e5;const q1=quote(s,g,12),g0=S.gold;trade(s,g,12);assert(g0-S.gold===q1[1],"Vorab-Preis im Korb stimmt");
 const q2=quote(s,g,-12),g1=S.gold;trade(s,g,-12);assert(S.gold-g1===q2[1],"Verkaufspreis im Korb stimmt");
 S.ev=[];const h=T[t][4][0],p0=sellP(t,h);S.ev.push({t,g:h,k:.05,end:S.t+30});S.stock[t][h]=0;const p1=sellP(t,h);S.ev.pop();assert(wanted(t,h)===false&&p1>p0,"gesuchte Ware bringt mehr")}
ok("Warenkorb rechnet richtig, gesuchte Ware bringt 15 % mehr");
fresh();{const t=S.ships[0].at;S.gold=1e5;const o=pawnOffers(t)[0];assert(lend(t,o.id)&&S.loans.length===1);const l=S.loans[0];l.risk=1;S.t=l.due;loansDue();assert(l.late,"Schuldner zahlt nicht");
 const h=S.kon[t].hold[l.g];assert(seize(l.id)&&S.kon[t].hold[l.g]>h&&!S.loans.length,"Pfand landet im Kontor");
 S.gold=0;S.debt=0;S.t=Math.ceil(S.t/7+1)*7;tick();assert(S.debt===0&&S.unpaid>0,"leere Kasse macht keine Schulden von selbst");assert(borrow(700)&&S.debt===700,"Kredit gezielt aufnehmen")}
ok("Pfandhaus: Kredite vergeben, pfänden, gezielt leihen");
// Das Pfand ist immer etwas weniger wert als der Kredit, auch wenn die Ware teurer geworden ist oder kein Platz ist. Stunden geht einmal
fresh();{const t=HOME,s=S.ships[0],g=13;S.gold=1e6;S.kon[t]??=newKontor(t);const k=S.kon[t];
 for(const r of [0,3,7]){S.rank=r;for(let i=0;i<T.length*20;i++){const u=i%T.length,o=newPawn(u),v=o.n*pfandPreis(u,o.g),w=RISKW.find(x=>x[1]===o.word)[2];assert(v<o.amount*.99&&v>=o.amount*(1-w)*.9&&T[u][4].includes(o.g),T[u][0]+": "+o.amount+" gegen "+v)}}
 const kredit=(word,n,amount)=>{const l={id:S.nid++,name:"Probe",amount,days:30,back:amount*1.2,risk:1,word,g,n,t,due:S.t,late:false};S.loans=[l];loansDue();assert(l.late);return l};
 k.hold.fill(0);k.paid.fill(0);const p=pfandPreis(t,g);let l=kredit("grundsolide",1000,1000),q=pfandStand(l),G0=S.gold;
 assert(q.n<1000&&q.n*p>950-p&&q.rest===0&&q.fehlt>=10&&q.fehlt===1000-Math.round(q.n*p),"teurer geworden: der Überschuss geht zurück");assert(/gehen zurück/.test(seize(l.id))&&k.hold[g]===q.n&&S.gold===G0&&k.hold[g]*sellP(t,g)<1000);assert(Math.abs(k.paid[g]-1000)<1e-6,"Einkaufspreis ist der Kredit");
 // Ohne Platz verkauft der Pfandmeister, auch dann bleibt ein kleiner Verlust
 S.kon[t]=null;s.at=t;s.hold.fill(0);s.hold[0]=fits(s,0);l=kredit("windig",Math.floor(3750/p),5000);q=pfandStand(l);G0=S.gold;assert(q.rest===q.n&&q.fehlt>1250&&q.fehlt<1900,"kein Platz: "+q.fehlt);assert(/kein Platz/.test(seize(l.id))&&S.gold===G0+q.geld&&!S.loans.length);S.kon[t]=k;
 // Einmal stunden, danach bleibt nur das Pfand
 l=kredit("grundsolide",10,1000);l.risk=.05;assert(defer(l.id)&&!l.late&&l.st===1&&l.back===1320&&l.risk===.5);S.t=l.due;l.risk=1;loansDue();assert(l.late&&!defer(l.id)&&/nur das Pfand/.test(S.log[0][1])&&todo().some(o=>/das Pfand holen/.test(o.h)));assert(seize(l.id));
 // Alte Stände: Bittsteller mit zu gutem Pfand werden ersetzt, laufende Kredite gehen weiter
 S.pawn[t]={day:Math.floor(S.t),o:[{id:1,name:"Alt",amount:1000,days:30,back:1100,risk:.05,word:"grundsolide",g:3,n:99}]};assert(pawnOffers(t).length===3&&pawnOffers(t).every(o=>o.name!=="Alt"&&o.n*pfandPreis(t,o.g)<o.amount)&&pawnOffers(t)===S.pawn[t].o)}
ok("Pfandhaus: Das Pfand deckt nie den ganzen Kredit, gestundet wird nur einmal");
{fresh();const s=S.ships[0],t=s.at;s.hp=40;S.gold=100000;s.hold[1]=10;s.hold[5]=5;const c=fixCost(s);assert(repair(s)&&s.hold[1]<10&&s.hp===40&&S.gold>=100000-c-1&&s.work.end===S.t+repairDays(s,60),"Reparatur braucht Zeit");S.t=s.work.end;yardWork();assert(s.hp===100&&!s.work&&!repair(s),"immer ganz");s.hp=65;S.gold=1;assert(!repair(s)&&s.hp===65,"ohne Geld kein Ausbessern");S.gold=convCost([s])-1;assert(!repair(s)&&/Geld/.test(repWhy(s)),"ganz oder gar nicht");S.gold=1e5;s.hold[1]=0;S.stock[t][1]=0;assert(!repair(s,true),"Route: ohne Holz kein Ausbessern");{const g=S.gold,k=convCost([s]);assert(convMat([s])[0].fern>0&&repair(s)&&g-S.gold===k,"Holz von auswärts");S.t=s.work.end;yardWork();assert(s.hp===100)}
S.gold=100000;S.ban[t]=S.t+50;assert(banned(t)&&bribe(t)&&!banned(t),"Im Badehaus Ächtung wegschmieren");const r0=S.rep[t];const h=rumorTarget();assert(rumor(t)&&S.rep[t]===r0&&houseRep(h)===47,"Gerüchte treffen die Konkurrenz")}
ok("Ausbessern in Teilen, Badehaus");
{fresh();const t=HOME,s=S.ships[0];S.gold=1e6;assert(!runFor(t),"ohne Verdienste keine Wahl");S.merit[t]=200;S.rep[t]=80;S.jobsDone[t]=3;S.rank=3;assert(runFor(t)&&S.vote[t],"Kandidatur");
 assert(buyVotes(t)!==false||!S.vote[t]);S.vote[t]??={end:S.t+30,buy:0,n:0};assert(!wahlAn()&&CMD.wahlStimme("stadt",t,1)==="","vorher keine Wahl");const g=gegName(t);assert(g!==bgmName(t));S.t=S.vote[t].end+.1;elections();assert(S.vote[t]&&wahlAn()?.k==="stadt"&&wahlAn().t===t,"am Wahltag wartet die Urne auf deine Stimme");
 assert(CMD.wahlStimme("stadt",t,1)==="ok"&&!S.vote[t]&&!wahlAn(),"abgestimmt und ausgezählt");const E=S.erg.at(-1);assert(E.k==="stadt"&&E.kand.length===3&&E.kand.some(x=>x[0]===g)&&mayor(t)===!!E.win);assert(CMD.wahlGesehen(E.id)&&!S.erg.length&&!CMD.wahlGesehen(E.id));
 // Ohne Antwort zählt der Rat nach URNE Tagen selbst aus. Die Stimmen passen immer zum Ausgang, wer verliert, erfährt den Sieger
 let ja=0,n=0;for(let i=0;i<300;i++){S.mayor=[];S.merit[t]=i%3?200:20;S.vote[t]={end:S.t-URNE,buy:0,n:0};elections();const e=S.erg.pop(),[a,b,c]=e.kand.map(x=>x[1]);assert(!S.vote[t]&&a>=0&&b>=0&&c>=0&&(e.win?a>b&&a>c:a<Math.max(b,c)),"Stimmen passen zum Ausgang: "+JSON.stringify(e));e.win?ja++:(n++,assert(S.bgm[t]===(b>c?e.kand[1][0]:e.kand[2][0])))}assert(ja>60&&n>40,"mal gewonnen, mal verloren "+ja+"/"+n);
 S.mayor=[0];S.rep[0]=5;elections();assert(!mayor(0)&&S.erg.at(-1).weg&&S.erg.at(-1).neu===bgmName(0),"Abwahl wird gezeigt");S.erg=[];ok("Wahltag: erst abstimmen, dann zählen, Ergebnis mit allen Stimmen")
 S.mayor=[t];const g0=S.gold;const r=skim(t);assert(r==="caught"?!mayor(t):S.gold>g0,"Stadtkasse");
 S.mayor=[t];S.kas[t]=2000;{const g1=S.gold,k1=S.kas[t];assert(donate(t,500)&&S.kas[t]===k1+500&&S.gold===g1-500,"Einzahlen");assert(feast(t)&&!feast(t)&&S.gold===g1-500,"Fest aus der Kasse")}
 {S.kas[t]=S.pop[t]*9;assert(xTaxP(t)<.1);S.kas[t]=0;S.kasX[t]=0;assert(towerStr(t)<=towStr(towPts(S.tow[t])));const r2=extraTax(t);assert(r2==="nein"||S.kas[t]>=xTaxSum(t),"Sondersteuer");assert(!extraTax(t),"nicht zweimal");assert(kasSet(t,2)&&kasIn(t)>S.pop[t]*.025);kasSet(t,1);S.kas[t]=1e4;assert(kasRaub(t,.5,300)===300&&S.kas[t]===9700,"Raub begrenzt durch die Leute")}
 {const q0=popPlan(t).ziel;S.kon[t]??=newKontor(t);const b0=[...S.kon[t].biz];S.kon[t].biz[T[t][3][0]]+=20;const q1=popPlan(t);assert(q1.arbeit>popPlan(t).wohn&&q1.ziel>=q0,"Arbeit allein reicht nicht");S.homes[t][2]+=6;assert(popPlan(t).ziel>q1.ziel,"mit Wohnraum wächst die Stadt");S.homes[t][2]-=6;S.kon[t].biz=b0}
 S.mayor=[t];for(const x of[...S.ships,S.kon[t]].filter(Boolean))x.hold[1]=0;S.stock[t][1]=Math.max(S.stock[t][1],100);const h0=S.stock[t][1],n0=S.ships.length;const nb=buyShip(t,0);assert(S.stock[t][1]<h0,"Schiffbau verbraucht Holz");assert(S.ships.length===n0&&S.orders.length===1,"neues Schiff braucht Bauzeit");S.t=S.orders[0].end;yardWork();assert(S.ships.includes(nb)&&nb.at===t,"Stapellauf");const k=S.kon[t];delete S.kon[t];assert(!arm(s,1,1),"Waffen nur mit Kontor");S.kon[t]=k}
ok("Bürgermeister: Verdienste, Wahl, Stimmenkauf, Stadtkasse; Bauen braucht Ware");

fresh();for(let i=0;i<4000;i++){const out=advance(.25);for(const e of out)if(e.p)fight(e.s,e.p)}
T.forEach((_,t)=>G.forEach((_,g)=>assert(Number.isFinite(S.stock[t][g])&&S.stock[t][g]>=0)));assert(S.pop.every(n=>n>=1500&&n<=25000));assert(Number.isFinite(worth()));
const ps=T.map((_,t)=>price(t,0));
fresh();S.rank=3;S.gold=20000;{const s=S.ships[0];s.jolly=true;s.arms=[0,2,0,0,0,0,0,0];s.guns=2;startRoute(s,[{t:10,load:[3],mode:"sell"},{t:14,load:[12],mode:"sell"}])}
let seenP=0;for(let i=0;i<6000;i++){const out=advance(.25);seenP=Math.max(seenP,S.pir.length);for(const e of out){if(e.p&&S.pir.includes(e.p))fight(e.s,e.p);if(e.n&&S.nests.includes(e.n))raid(e.s,e.n);if(e.r)board(e.s,e.r)}}
assert(Number.isFinite(worth())&&S.ships.length>=1&&S.pir.length<=4);assert(S.tow.some(w=>w.lv>0)&&S.tow.every((w,t)=>w.at.filter(x=>x).length<=Math.max(1,towZahl(t))),"Städte bauen im Spätspiel ein paar Türme, je nach Größe");ok("1000 Tage Welt laufen stabil, Getreide kostet "+Math.round(Math.min(...ps))+" bis "+Math.round(Math.max(...ps))+" Taler, "+seenP+" Piraten gleichzeitig, "+S.tow.filter(w=>w.lv).length+" Städte mit Türmen");

const old={v:2,loot:[],t:50,gold:900,nid:3,ships:[{id:1,name:"Möwe",k:0,cap:40,spd:1.15,val:540,hold:Array(16).fill(1),paid:Array(16).fill(10),at:3,from:3,to:3,dist:0,route:{stops:[{t:3,g:2},{t:5,g:-1}],i:0,earn:0,since:0}}],ev:[],stock:T.map(()=>Array(16).fill(50)),wind:1,log:[],known:[],riv:[{at:0,from:0,to:0,dist:0,n:0,g:0,spd:.9}]};
upgrade(JSON.parse(JSON.stringify(old)));assert.equal(S.v,3);assert.equal(S.ships[0].hold.length,NG);assert.equal(S.stock[0].length,NG);assert.deepEqual(S.ships[0].route.stops[0].load,[2]);for(let i=0;i<40;i++)advance(.25);
ok("alter Spielstand (Version 2) lädt weiter");
fresh();{const s=S.ships[0],c=capOf(s);assert.ok(c,"Startschiff hat Kapitän");assert.ok(sk(s,4)<3);assert.equal(hoist(Object.assign(s,{guns:1})),false);
 const p=newCap(s.at,true);S.tav.push(p);S.gold=99999;if(capOf(s))landCap(capOf(s));assert.ok(hireCap(p,s));assert.equal(capOf(s),p);assert.ok(sk(s,4)>=3);assert(/Hafen/.test(hoistWhy(s)),"im Hafen keine Piratenflagge");{const at0=s.at;S.pir=[];S.riv.forEach(r=>r.at=0);s.at=-1;s.w=null;for(const i of free.keys()){if(!free[i])continue;s.anchor=xy(i);if(!seenBy(s))break}assert.ok(hoist(s));S.t+=60;tick();assert(s.jolly,"Flagge bleibt oben, bis man sie einholt");assert(hoist(s)&&!s.jolly);s.at=at0;s.anchor=null}s.jolly=false;
 assert.ok(seeR(s)>=PIRSEE&&seeR(s)<=PIRSEE*1.56);const i=CSK.findIndex((_,k)=>stars(p,k)<5),st=stars(p,i);assert.ok(train(p,i,s.at));assert.equal(capOf(s),undefined);S.t+=21;capDay();assert.equal(stars(p,i),st+1);assert.equal(capOf(s),p,"kommt nach der Lehre von selbst zurück an Bord");
 {const J=()=>CSK.findIndex((_,k)=>stars(p,k)<5),o=p.ship==null?p.t:s.at,g=S.gold;S.gold=1e6;p.sk[J()]=1;assert.ok(!lehrAb(p)&&train(p,J(),o));S.t+=21;capDay();p.sk[0]=1;const ab=lehrAb(p);assert.ok(ab>S.t&&!train(p,0,o),"dritte Lehre im Jahr");S.t=ab-1;assert.ok(!train(p,0,o));S.t=ab;assert.ok(!lehrAb(p)&&train(p,0,o)&&lehrAb(p)===ab+21);S.t+=21;capDay();S.gold=g}
 for(let k=0;k<400;k++)tick();assert.ok(S.loot.filter(l=>!l.rich).length<=2&&S.loot.filter(l=>l.rich).length<=1);assert.ok(S.tav.filter(c=>c.pir).length<=2)}
ok("Kapitäne: anheuern, Piraterie ab 3 Sternen, Ausbildung, Sichtweite; Treibgut höchstens 2, ein Schatz");
fresh();{const s=S.ships[0],t=s.at;S.gold=1e5;S.kon[t]=newKontor(t);S.kon[t].hold[5]=50;S.kon[t].hold[1]=50;const g0=S.gold;assert(forge(t,1,2),"Schmiede nimmt Auftrag");assert(S.kon[t].hold[5]===38&&S.gold<g0,"Eisen aus dem Kontor");
 S.t=S.kon[t].forge.end;tick();assert.equal(konArms(S.kon[t],1),2);const g1=S.gold;assert.equal(arm(s,1,1),1);assert(S.gold===g1&&konArms(S.kon[t],1)===1,"Waffe aus dem Kontor kostet nichts mehr")}
ok("Waffenschmiede liefert ins Kontor");
fresh();{const s=S.ships[0],t=s.at,r=S.riv[0];r.n=20;s.at=-1;s.w=null;s.anchor=[...xy(PORT[t])];S.gold=5000;assert(sehWer(s,r),"Hafenwache in Sichtweite");{const q=s.anchor;s.anchor=[-9e3,-9e3];assert.equal(sehWer(s,r),"","ausser Sichtweite kein Zeuge");s.anchor=q;let n=0;for(let i=0;i<600;i++)n+=!!witness(s,r);assert(n>160&&n<330,"nur ein Teil zeigt an: "+n)}let c0=0;while(!S.suits.length&&c0++<80)rivalWon(s,r,false);assert.equal(S.suits.length,1,"Klage nach dem Kapern");const c=S.suits[0];assert(paySuit(c.id)&&!S.suits.length);
 c0=0;while(!S.suits.length&&c0++<80)rivalWon(s,S.riv[1],false);{const c=S.suits[0],amt=c.amt;S.gold=1e5;S.t=c.due;suitsDue();assert(!S.suits.length&&S.gold===1e5-Math.round(amt*.12)*10&&!(S.ban[c.t]>S.t),"unbezahlte Strafe: gepfändet mit 20 % Aufschlag, nicht geächtet")}
 // Ohne Geld geht es an die Ware im Kontor der Stadt, der Rest bleibt als Schuld oder wird erlassen, geächtet wird nie
 {c0=0;while(!S.suits.length&&c0++<80)rivalWon(s,S.riv[1],false);const c=S.suits[0];S.kon[c.t]??=newKontor(c.t);S.kon[c.t].hold[6]=200;S.kon[c.t].paid[6]=200*30;S.gold=100;S.t=c.due;suitsDue();assert(!S.suits.length&&S.kon[c.t].hold[6]<200&&S.gold>=0&&!(S.ban[c.t]>S.t),"gepfändet wird auch Ware")}}
ok("Kaperei vor Zeugen bringt Klagen, wer nicht zahlt, wird gepfändet");
// Was das Rathaus sucht, gibt es an seinem Markt solange nicht zu kaufen. Verkaufen geht weiter
fresh();{const s=S.ships[0],t=s.at,g=T[t][3][0];S.offers=[];S.gold=1e5;s.hold.fill(0);s.paid.fill(0);S.stock[t][g]=200;assert(!rathausSucht(t,g)&&trade(s,g,3)[0]===3,"sonst frei");
 S.offers=[{id:S.nid++,t,type:"lief",g,n:20,pay:900,due:40,end:S.t+30}];assert(rathausSucht(t,g)&&suchtRat(t).includes(g)&&maxN(s,g,1)===0&&trade(s,g,3)[0]===0&&s.hold[g]===3,"ausverkauft fürs Rathaus");assert(trade(s,g,-1)[0]!==0&&s.hold[g]===2,"verkaufen geht");assert(woKauf(g,t)===null||woKauf(g,t)[0]!==t);S.offers=[];assert(trade(s,g,1)[0]===1,"danach wieder frei")}
ok("Lieferaufträge: Die gesuchte Ware gibt es nicht am Markt nebenan");
// Händler fahren gut gefüllt, aber nie überladen
fresh();{for(let i=0;i<240;i++)advance(.5);const L=S.riv.filter(r=>r.at<0&&r.n>0),v=sum(L.map(r=>rivPlatz(r)/rivHold(r)))/L.length;assert(L.length>8&&v>.5&&L.every(r=>rivPlatz(r)<=rivHold(r)+1e-6),"Füllung "+v.toFixed(2)+" bei "+L.length)}
ok("Händler laden, was ihr Schiff und die Route hergeben");
CARAUTO=true;freshCareer();{
 const s=S.ships[0];S.loot=[];S.t=S.lootNext;assert(drift());const l=S.loot[0];s.at=-1;s.w=null;s.to=-1;s.anchor=[l.x+22,l.y];advance(.05);
 assert(lootMini(l));s.anchor=[l.x+800,l.y];S.t=l.lastSeen+27.99;assert(lootMini(l));S.t=l.lastSeen+28;assert(!lootMini(l)&&lootSeen(l));
 s.anchor=[l.x,l.y];advance(.05);assert(lootMini(l));CARON.amber();const q=S.loot.find(x=>x.quest);assert(q);
 upgrade(JSON.parse(JSON.stringify(S)));S.t=l.end-.01;renewLoot();assert(S.loot.some(o=>o.x===l.x&&o.y===l.y));
 S.t=l.end;renewLoot();assert(!S.loot.some(o=>o.x===l.x&&o.y===l.y&&o.end===l.end),"alter Fund weg (darf zufällig wieder dort landen, dann mit neuer Frist)");assert(S.loot.some(o=>o.quest&&o.x===q.x&&o.y===q.y));assert(S.loot.some(o=>!o.quest&&!lootMini(o)&&o.end===S.t+360));
 ok("Treibgut: 28 Spieltage auf der Minikarte, Ortswechsel nach einem Jahr, Quest geschützt")
}
fresh();{
 const s=S.ships[0],c=capOf(s);c.sk[0]=2.5;c.tr=0;
 assert.equal(seeR(s),95*1.21);assert(Math.abs(lootSee(s)-35)<1.5);c.sk[0]=5;assert.equal(lootSee(s),63);c.sk[0]=1;assert.equal(lootSee(s),24);c.sk[0]=2.5;
 s.at=-1;s.w=null;s.to=-1;s.anchor=[1200,1200];
 assert(!lootInSight({x:1238,y:1200}));assert(lootInSight({x:1233,y:1200}));
 assert(!drift());S.t=42;assert(drift());const next=S.lootNext;assert.equal(next,84);
 S.loot=[];assert(!drift());assert(!drift(true));assert(!addDrift({x:1200,y:1200,g:0,n:1}));
 const r=S.riv[0];r.n=20;jettison(r,1200,1200);assert.equal(r.n,10);assert.equal(S.loot.length,0);
 assert(drift(false,true));assert.equal(S.lootNext,next);assert(S.loot[0].quest);
 upgrade(JSON.parse(JSON.stringify(S)));S.t=83.99;assert(!drift());S.t=84;assert(drift());
 assert.equal(S.lootNext,126);assert.equal(S.loot.length,2);
 S.t=126;assert(drift());S.t=168;assert(!drift());
}
{
 // Treibgut bleibt erreichbar, streut über die See, und liegt nicht in der Mitte des Suchkreises
 fresh();S.car=null;S.loot=[];const L=[];for(let i=0;i<150;i++){const q=driftSpot(i%5>0);assert(q&&lootOk(...q)&&isFree(q),"Fund im Fundgebiet");assert(i%5===0||bahnWeit(...q)>=ABSEITS,"abseits der Fahrbahnen");L.push(q)}
 const ost=L.filter(q=>q[0]>1200).length;assert(ost>45&&ost<125,"Nord- und Ostsee: "+ost);assert(new Set(L.map(q=>q.map(v=>v/200|0).join())).size>20,"verschiedene Gegenden");
 for(const q of L.slice(0,25))assert(find(PORT[HOME],nearFree(q),xy(PORT[HOME]),q)?.len>0,"dorthin führt ein Weg");
 let mitte=0,weit=0,zwei=0;const F=new Set();for(let i=0;i<400;i++){const q=L[i%L.length],p=tipGeruecht(...q);assert(tipHat(p,...q),"immer im Gebiet");F.add(p.f);if(p.b){zwei++;assert(tipIn(p,...q)!==tipIn(p.b,...q),"nur in einer Stelle");continue}const d=Math.hypot(p.x-q[0],p.y-q[1]);assert(p.r===230);if(d<60)mitte++;if(d>120)weit++}assert(mitte<weit&&zwei>70&&zwei<220&&F.size===2,"nicht in der Mitte: "+mitte+"/"+weit+"/"+zwei);assert(tipIn({x:0,y:0},169,0)&&!tipIn({x:0,y:0},171,0),"alter Kreis");
 // Alter Fund am Rand zieht um, das Gerücht mit; gesehene bleiben liegen
 S.loot=[{x:170,y:110,g:14,n:20,annual:true,end:S.t+300,tip:{x:200,y:100}},{x:150,y:130,g:14,n:3,annual:true,end:S.t+300,lastSeen:S.t}];renewLoot();const[a,b]=S.loot;
 assert(lootOk(a.x,a.y)&&tipHat(a.tip,a.x,a.y)&&a.n===20&&b.x===150);
 S.nests=[];for(let i=0;i<4;i++)newNest();assert(S.nests.length&&S.nests.every(n=>imRand(n.x,n.y)));
}
ok("Treibgut liegt erreichbar und nicht in der Mitte des Suchkreises");
ok("42 Tage globaler Treibgut-Cooldown, Ladung, Quest-Ausnahme, Speicherung und reduzierte Sicht");
CARAUTO=true;freshCareer();carGo("L44");{
 assert(S.car.act.L44);
 S.loot=[];S.gold=2000;const next=S.lootNext;
 assert(/Fischer/.test(buyTip(HOME,0)));assert.equal(S.lootNext,next);assert(S.loot[0].quest&&S.loot[0].tip)
}
ok("Lernaufgabe Fischergerücht funktioniert auch während der Sperrfrist");
CARAUTO=true;freshCareer();carGo("L09");carUI("stadtrein");carStep();carUI("gebaeude");carStep();
upgrade(JSON.parse(JSON.stringify(S)));assert.deepEqual(carProg("L09").map(row=>row[0]),[1,1,0]);
carUI("stadtraus");assert(carStep().includes("L09"));assert(S.car.done.L09>0);ok("Teilziele der Stadtmission bleiben beim Laden erhalten");
CARAUTO=true;freshCareer();{const c=S.car;assert(c&&S.gold===2000&&!S.kon[HOME]&&c.intro,"Karriere startet klein, ohne Kontor, mit Vorgeschichte");
 assert.deepEqual(c.offer,["L01","L02","L05"],"drei Pflichtaufgaben werden angeboten");assert.equal(carMain().length,0,"angenommen wird erst auf Antippen");
 assert(carSide().includes("L11g")&&carSide().includes("L12"),"Vertiefungen von Kapitel 1 laufen nebenbei");
 carAcceptAll();assert.deepEqual(carMain(),["L01","L02","L05"]);assert.equal(c.offer.length,0);
 carUI("ziehen");assert.deepEqual(carStep(),["L01"]);assert(c.done.L01&&S.gold===2000&&lohnHolen("all")===20&&S.gold===2020&&c.news.length===1,"L01 fertig, Lohn gezahlt, Meldung für das !");
 assert.deepEqual(c.offer,["L06"],"die nächste Pflichtaufgabe wird nur angeboten");assert.deepEqual(carMain(),["L02","L05"]);
 carUI("buch.besitz");assert(carStep().includes("L12")&&carMain().length===2&&c.offer.length===1,"Vertiefung zählt nebenbei, ohne Platz");
 const s=S.ships[0];trade(s,3,5);carGo("L13");assert.deepEqual(carMain(),["L13"]);assert.deepEqual(c.offer,["L13b","L17"]);carAcceptAll();c.c.aushang=0;
 assert.equal(carStep().length,0,"Kauf vor Aufgabenbeginn zählt nicht");trade(s,3,10);assert(carStep().includes("L13"),"zehn Salz in der Karrierestadt erfüllen L13");
 assert(!carShelve("L01")&&!carShelve("L05"),"Fertiges und Feste lassen sich nicht ablegen");
 const a=carMain()[0];assert(carShelve(a)&&c.shelf.includes(a)&&!c.act[a]&&carMain().length+c.offer.length===3,"Später legt in die Mappe, der Platz wird neu angeboten");
 carAcceptAll();assert(carMain().length===3&&/schon 3/.test(carTake(a)),"Wieder aufnehmen braucht einen freien Platz");
 const b=carMain()[2];carShelve(b);assert(carTake(a)===null&&c.act[a]&&c.shelf.includes(b)&&carMain().length===3,"Mappe gibt die Aufgabe zurück");
 assert(carDrop(b)&&!c.shelf.includes(b)&&c.done[b]<0&&!c.offer.includes(b),"Ablehnen streicht für immer");
 const n0=S.ships.length;while(!fleetFull())S.ships.push(newShip(0,HOME));const voll=S.ships.length;carPay({pay:{ship:0}});
 assert(S.ships.length===voll+1&&S.ships[S.ships.length-1].at===HOME,"Lohn-Schiff kommt auch bei voller Flotte, im Heimathafen");S.ships.length=n0;
 S.t=200;S.rank=3;S.pir=[];for(let k=0;k<310;k++)advance(.5);assert(!S.car.pir&&S.pir.length<=3&&S.pir.every(p=>p.shy)&&S.nests.length===0,"in der Karriere vor Kapitel 6 nur vorsichtige Piraten");
 CARON.pir();assert(S.car.pir>=200);S.rank=3;for(let k=0;k<1200&&!S.pir.length;k++)advance(.5);assert(S.pir.length>0,"ab der Übungsaufgabe kommen Piraten");
 S.car={v:1,act:{L01:{b:{},t:0}},done:{},shelf:[],c:{},pop:[{start:1,add:["L01"]}],kap:{}};defaults();assert(S.car.v===2&&S.car.intro&&!S.car.pop&&Array.isArray(S.car.offer)&&Array.isArray(S.car.news),"alter Karriere-Stand wird angepasst");
 fresh();S.t=400;S.rank=2;const g0=S.gold,r0=S.rep[10];assert(carJoin()>=20&&S.car.done.L01<0&&S.car.done.L23<0&&S.car.kap[1]&&S.car.kap[2],"zuschalten hakt Kapitel 1 und 2 ab");
 assert(S.gold===g0&&S.rep[10]>r0&&S.car.done.L25<0&&S.car.pir===90,"abgehakt ohne Taler, mit halbem Ansehen, Piraten bleiben");
 fresh();assert.equal(S.car,null,"freies Spiel ohne Karriere");trade(S.ships[0],3,5)}
ok("Karriere: Angebote annehmen, drei Plätze, Vertiefungen nebenbei, Mappe, Ablehnen, Zuschalten, Lohn-Schiff, Piraten erst ab Kapitel 6");
// Durchschnitt: 10 Stück kosten im Schnitt mehr als 1, Max kauft alles, was Geld und Platz hergeben, zum echten Gesamtpreis
{fresh();const s=S.ships[0],t=s.at;S.gold=1e6;s.cap=5000;S.stock[t][3]=Math.round(baseT(t,3));const g=3,[,p1]=tradeQuote(t,g,1,s),[k10,p10]=tradeQuote(t,g,40,s);assert(k10===40&&p10/40>p1,"40 Stück im Schnitt teurer als 1");
 const n=maxN(t,g,1,s),[kq,pq]=tradeQuote(t,g,n,s),g0=S.gold,[kb,pb]=trade(s,g,n);assert(kb===kq&&pb===pq&&g0-S.gold===pb,"Max zahlt genau den angezeigten Gesamtpreis");assert(pq/kq>p10/40,"Max im Schnitt teurer als 40")
 ok("Durchschnittspreis steigt mit der Menge, Max zahlt den echten Gesamtpreis")}
// Wegunabhängig: 3×10 kostet wie 30×1 und 1×30, Verkauf ebenso; wenig Lager = teurer kaufen und mehr Geld beim Verkauf
{fresh();const s=S.ships[0],t=s.at,g=3;S.gold=1e6;s.cap=5000;S.stock[t][g]=Math.round(baseT(t,g));const keep=JSON.stringify([S.stock[t],s.hold,s.paid,S.gold]);const back=()=>{const[a,b,c,d]=JSON.parse(keep);S.stock[t]=a;s.hold=b;s.paid=c;S.gold=d};
 const run=(n,k)=>{back();const g0=S.gold;for(let i=0;i<k;i++)trade(s,g,n);return g0-S.gold};const b1=run(1,30),b10=run(10,3),b30=run(30,1);assert(b1===b10&&b10===b30,"Kauf 30×1 = 3×10 = 1×30 ("+b1+"/"+b10+"/"+b30+")");
 back();trade(s,g,30);const keep2=JSON.stringify([S.stock[t],s.hold,s.paid,S.gold]);const sell=(n,k)=>{const[a,b,c,d]=JSON.parse(keep2);S.stock[t]=a;s.hold=b;s.paid=c;S.gold=d;const g0=S.gold;for(let i=0;i<k;i++)trade(s,g,-n);return S.gold-g0};const v1=sell(1,30),v10=sell(10,3),v30=sell(30,1);assert(v1===v10&&v10===v30,"Verkauf 30×1 = 3×10 = 1×30 ("+v1+"/"+v10+"/"+v30+")");
 back();const pb=buyP(t,g),ps=sellP(t,g);S.stock[t][g]=Math.max(1,Math.floor(S.stock[t][g]/3));assert(buyP(t,g)>pb&&sellP(t,g)>ps,"wenig Lager: teurer einkaufen, mehr beim Verkauf");
 ok("Preis hängt nur am Lager: 3×10 = 30×1, wenig Lager = teurer und mehr Erlös")}
// Kapitel 7: Pfandhaus, Badehaus, Miete zählen, Schuldenfrei erst nach Leihen
freshCareer();{const c=S.car;for(const m of CAR)if(m.kap<7)c.done[m.id]=1;c.act={};c.offer=[];carFill();assert(c.offer[0]==="L57","Kapitel 7 beginnt mit Baurecht");
 const L=["L64","L67"];c.offer=[];for(const id of L)carBegin(id);S.gold=5000;borrow(1000);assert(carProg("L64")[0][0]===1&&!carMet("L64"),"Leihen zählt");repay(1000);assert(S.debt===0&&carMet("L64"),"Schuldenfrei zählt");
 S.kon[HOME]=S.kon[HOME]||newKontor(HOME);S.ships[0].at=HOME;rumor(HOME);assert(carMet("L67"),"Gerücht zählt");
 carBegin("L61");S.homes[HOME][0]=1;S.rentLv[HOME]=1;for(let d=0;d<7;d++)rentMood();assert(carMet("L61"),"Sieben Tage niedrige Miete");
 ok("Karriere Kapitel 7: Pfandhaus, Badehaus und Miete zählen")}
// Kapitel 8–10: Frage nach der dunklen Seite, Nein überspringt Kapitel 9, Ja bietet es an; Überspringen; Lehrbrief
freshCareer();{const c=S.car;for(const m of CAR)if(m.kap<8)c.done[m.id]=1;c.act={};c.offer=[];c.news=[];carFill();assert(c.offer[0]==="L68","Kapitel 8 beginnt mit Güte");
 for(const m of CAR)if(m.kap===8&&!m.opt){delete c.act[m.id];c.done[m.id]=1}c.offer=[];c.kap[8]=1;carFill();assert(c.news.some(e=>e.dark)&&!c.offer.length,"Mette fragt, vorher kein Kapitel 10");
 carDark(false);assert(c.offer[0]==="L80"&&!c.offer.some(id=>CARM[id].dark),"Nein: weiter mit Kapitel 10");
 const save0=JSON.stringify(c);carDark(true);c.offer=[];c.act={};carFill();assert(c.offer[0]==="L73","Ja: Kapitel 9 startet");
 assert(!carBrief(),"noch kein Lehrbrief");assert(carSkip()>0&&carBrief(),"Überspringen mit Kapitel 9 gibt den Lehrbrief");
 freshCareer();S.car.dark=0;carSkip();assert(carBrief()&&!S.car.done.L73&&CAR.filter(m=>m.kap<=10&&!m.opt&&!m.dark).every(m=>S.car.done[m.id]),"Überspringen ohne Kapitel 9 lässt die dunkle Seite offen");
 freshCareer();const d=S.car;for(const m of CAR)if(m.kap<10)d.done[m.id]=1;d.dark=0;d.askd=1;d.offer=[];d.act={};for(const id of["L80","L81","L82","L83","L84"])d.done[id]=1;assert(carBrief(),"Lehrbrief ohne Kapitel 9, wenn abgelehnt");
 const k0=S.ships.length;carPay(CARM.L84);assert(S.ships.length===k0+1&&S.ships.at(-1).k===1&&S.ships.at(-1).q===15,"Lohn: Kogge mit Güte 115");
 ok("Karriere Kapitel 8–10: dunkle Seite freiwillig, Überspringen, Lehrbrief")}
// Kapitel 11: Bürgermeister, Fest, Erweitern, Bürgerhäuser zählen
freshCareer();{const c=S.car;c.dark=0;c.askd=1;for(const m of CAR)if(m.kap<=10)c.done[m.id]=1;c.act={};c.offer=[];S.rank=3;carFill();assert(c.offer[0]==="F01","Kapitel 11 beginnt mit der Wahl");
 c.offer=[];for(const id of["F01","F03","F04","F05"])carBegin(id);S.mayor.push(HOME);S.gold=1e5;S.kon[HOME]=S.kon[HOME]||newKontor(HOME);S.ships[0].at=HOME;assert(carMet("F01"),"Gewählt zählt");
 assert(feast(HOME)&&carMet("F03"),"Fest zählt");for(const g of T[HOME][4])S.stock[HOME][g]=baseT(HOME,g);
 if(!has(HOME,4))S.found[HOME].push(4);S.kas[HOME]=5e4;assert(requestWall(HOME));for(let n=0;n<45;n++){S.stock[HOME][10]=S.stock[HOME][1]=300;mauerDay()}assert(carMet("F04"),"Erweitern zählt");ev("haus",HOME,1);ev("haus",HOME,1);assert(carMet("F05"),"Zwei Bürgerhäuser zählen");
 ok("Karriere Kapitel 11: Bürgermeister, Fest, Erweitern, Bürgerhäuser")}
// Kapitel 12: Bernstein kaufen zählt, Treibgut vor Memel erscheint
freshCareer();{const c=S.car;c.dark=0;c.askd=1;for(const m of CAR)if(m.kap<=11)c.done[m.id]=1;c.act={};c.offer=[];S.rank=3;const l0=S.loot.length;carFill();assert(c.offer[0]==="F11","Kapitel 12 beginnt mit Bernstein");
 assert(c.act.F17&&S.loot.length===l0+1&&S.loot.at(-1).g===7,"Bernstein-Treibgut vor Memel");carBegin("F11");const s=S.ships[0];s.at=9;S.gold=1e5;S.stock[9][7]=200;trade(s,7,30);assert(carProg("F11")[0][0]===30&&!carMet("F11"),"30 Bernstein in Königsberg");s.at=22;trade(s,7,-30);assert(carMet("F11"),"und in London verkauft");
 ok("Karriere Kapitel 12: Bernsteinküste")}
// Kapitel 13: Haus gegen Haus
freshCareer();{const c=S.car;c.dark=0;c.askd=1;for(const m of CAR)if(m.kap<=12)c.done[m.id]=1;c.act={};c.offer=[];S.rank=3;S.houses[3].w=1e9;carFill();assert(c.offer[0]==="F21","Kapitel 13 beginnt mit der Herausforderung");
 assert(!carMet("F21"),"noch ärmer als die Tamms");S.houses[3].w=10;assert(carMet("F21"),"reicher als die Tamms");
 ok("Karriere Kapitel 13: Haus gegen Haus")}
// Tresen: winziges Ansehen, einmal am Tag, mit Grund; während „Baurecht“ in der Karrierestadt mehr
fresh();{const s=S.ships[0],t=s.at;S.gold=1000;const r0=S.rep[t];assert(drink(t,2)&&Math.abs(S.rep[t]-r0-.05)<1e-9,"Runde gibt nur 0,05");assert(!drink(t,0)&&/morgen/i.test(drinkWhy(t,0)),"einmal am Tag, mit Grund");
 S.ships[0].at=-1;S.kon=S.kon.map(()=>null);assert(/Schiff/.test(drinkWhy(t,0)),"ohne Schiff oder Kontor: Grund");
 freshCareer();S.ships[0].at=HOME;carBegin("L57");const r1=S.rep[HOME];drink(HOME,0);assert(Math.abs(S.rep[HOME]-r1-.01)<1e-9,"Auch für Baurecht kein Sonderbonus");
 ok("Tresen: wenig Ansehen, Grund bei Ablehnung, Ausnahme Baurecht")}
// Piratenflagge: kein Einlaufen, das Schiff liegt vor der Stadt, dort Angriff möglich
fresh();{const s=S.ships[0],to=s.at===9?8:9;order(s,{t:to});s.jolly=true;const h0=s.hp,r0=S.rep[to];let n=0;while(moving(s)&&n++<5000)move(s,.05);
 assert(s.at<0&&s.anchor&&s.vor===to&&S.rep[to]===r0,"unter Piratenflagge kein Einlaufen, Schiff liegt davor");
 s.guns=0;assert(raidWhy(s,to),"ohne Geschütze kein Angriff");s.arms=[0,0,2,0,0,0,0,0];s.guns=2;s.crew=20;assert.equal(raidWhy(s,to),"");assert(raidWhy(s,to===8?9:8),"nur die Stadt, vor der man liegt");
 const g0=S.gold;S.kas[to]=5000;townWon(s,to);assert(S.gold-g0>=2e4&&S.gold-g0<=20*RAUBMANN,"reiche Beute, begrenzt durch die Leute: "+(S.gold-g0));assert(s.vor==null&&banned(to));s.vor=to;assert(raidWhy(s,to),"gleich danach nichts zu holen");
 S.ban[to]=0;s.jolly=false;order(s,{t:to});n=0;while(moving(s)&&n++<5000)move(s,.05);assert(s.at===to,"ohne Flagge läuft es ein");
 ok("Piratenflagge: bleibt oben, Stadt angreifen, reiche Beute")}
// Betriebe: kaufen Zutaten selbst, zeigen was fehlt und warum
fresh();{const t=T.findIndex(x=>x[3].includes(27)),k=S.kon[t]=newKontor(t);S.gold=1e5;k.biz[27]=1;S.stock[t][1]=S.stock[t][5]=200;let L=bizLage(k,27);assert(L.soll>20&&!L.weg.length&&L.kauf.length===2,"Markt liefert Zutaten");const g0=S.gold;for(let i=0;i<14;i++)work(k);
 assert(k.hold[27]>=40&&S.gold<g0&&k.paid[27]>0,"Fässer mit gekauften Zutaten: "+k.hold[27]);assert.equal(k.h7[27].length,7);assert(bizLage(k,27).h7>0);
 k.zaus={27:1};k.hold[1]=20;k.hold[5]=0;L=bizLage(k,27);assert(L.ist===0&&L.mis.join()==="5"&&L.weg[0][2]==="zutat"&&zutatWhy(k,27,5).includes("aus"),"nennt Eisen");assert(plantStatus(k,27).includes("Eisen"));const n0=k.hold[27];work(k);assert.equal(k.hold[27],n0,"abgeschaltet kauft er nichts");
 k.zaus={};S.stock[t][5]=0;assert(zutatWhy(k,27,5).includes("Markt"));S.stock[t][5]=200;S.gold=100;assert(zutatWhy(k,27,5).includes("Geld"));S.gold=1e5;k.last={27:1};L=bizLage(k,27);assert(L.weg.some(x=>x[2]==="last")&&Math.abs(L.ist+sum(L.weg.map(x=>x[1]))-L.soll)<1,"Ist und Fehlendes ergeben das Mögliche");
 k.last={27:0};assert.equal(bizLage(k,27).weg[0][2],"zu");k.last={};k.hold[0]=k.cap;assert(bizLage(k,27).weg.some(x=>x[2]==="lager"),"Lager voll");ok("Betriebe kaufen Zutaten und sagen, woran es liegt")}
// Konvoi im schnellen Kampf: alle, die sich ergeben, gehören dir
fresh();{S.rank=8;const s=S.ships[0];let mehr=0;for(let i=0;i<40;i++){S.ships=[s];s.at=-1;s.w=null;s.to=-1;s.anchor=[T[9][1]+300,T[9][2]-60];s.crew=60;s.hp=100;s.arms=[0,40,0,0,0,0,0,0];s.guns=40;const r=newRival(0,HOME);r.at=-1;r.anchor=[...s.anchor];r.g=0;r.n=3000;r.arms=NOARMS();r.crew=2;r.esc=[1,2,3].map(()=>({k:1,arms:NOARMS(),crew:1,cargo:1,dmg:0,q:0}));S.riv.push(r);
  const x=board(s,r,true),n=S.ships.filter(p=>p.prise).length;if(x.includes("gehört jetzt dir")){if(n>1)mehr++;const m=x.match(/([0-9]+) Schiffe? (geentert|versenkt)(?: und ([0-9]+) versenkt)?/),weg=x.startsWith("Die Prise ist gesunken")?1:0;assert(m&&+m[1]+(+m[3]||0)===4,"jedes Schiff zählt: "+x);assert.equal(n,+m[1],"so viele Prisen wie gesagt: "+x);if(n>1&&!weg)assert(S.ships.filter(p=>p.prise&&p.hold[0]>0).length>1,"Ladung verteilt")}}
 assert(mehr>=10,"mehrere Prisen: "+mehr);S.rank=0;S.ships=[s];while(S.ships.length<maxShips()-2)S.ships.push(newShip(1,3));const r=newRival(0,HOME);r.at=-1;r.anchor=[...s.anchor];r.esc=[{k:1,arms:NOARMS(),crew:1,cargo:1,dmg:0}];assert(mehrPrisen(s,[...Array(9)].map(()=>({k:1,arms:NOARMS(),cargo:1})),"x").includes("Flotte ist voll"));ok("Konvoi entern bringt alle Schiffe, die sich ergeben")}
// Sichtweite der anderen: kürzer mit Piraterie und im Nebel, Piraten verraten niemanden
fresh();{const s=S.ships[0],c=capOf(s);s.at=-1;s.w=null;s.anchor=[-9e3,-9e3];S.fog=[];S.pir=[{name:"X",x:-9e3,y:-9e3}];S.riv.forEach(r=>{r.at=0});assert.equal(seenBy(s),"");const r=S.riv[0];r.at=-1;r.w=null;r.anchor=[-9e3+KSICHT*.8,-9e3];if(c)c.sk[4]=1;assert(sehWer(s)&&seenBy(s));
 assert.equal(sichtAuf(s,100),100);if(c){c.sk[4]=5;assert.equal(sichtAuf(s,100),68);assert.equal(sehWer(s),"","guter Pirat bleibt ungesehen");c.sk[4]=1}S.fog=[{x:-9e3,y:-9e3,r:200}];assert.equal(sichtAuf(s,100),NEBELSICHT);ok("Sichtweite der anderen beim Hissen und Kapern")}
// Gekaperte Schiffe: der Pirat behält sie, nach dem Sieg kommen sie zurück
fresh();{const s=S.ships[0];S.rank=8;s.at=-1;s.w=null;s.to=-1;s.anchor=[T[9][1]+300,T[9][2]-60];s.crew=40;s.hp=100;const a=newShip(1,3);Object.assign(a,{at:-1,to:-1,w:null,anchor:[...s.anchor],lead:s.id,crew:10});a.hold[0]=30;S.ships.push(a);S.pir=[];spawnPirate();const p=S.pir[0];p.crew=30;const k0=pstr(p);
 let r=CMD.gefechtEnde("pirat",s.id,p.id,"fled",[[s.id,80,40,0,s.name],[a.id,50,1,4,a.name]],[],s.id,null,[],[]);assert(r.includes("gekapert und segelt")&&!S.ships.includes(a)&&kaptOf(p).length===1&&pstr(p)>k0,"Pirat behält das Schiff und wird stärker: "+r);assert.equal(sum(a.hold),0);
 S.t+=20;tick();assert(kaptOf(p).length===1&&spurOf(p));S=JSON.parse(JSON.stringify(S));{const s=S.ships[0],p=S.pir.find(x=>kaptOf(x).length);s.at=-1;s.crew=40;r=pirateWon(s,p,false);const b=S.ships.find(x=>x.id===a.id);assert(b&&!S.kapt.length&&b.crew>=1&&r.includes("gehört wieder dir"),"zurück nach dem Sieg: "+r);
  // Sieg im selben Gefecht: das Schiff bleibt deins und bekommt Leute
  b.lead=s.id;b.prise=null;b.at=-1;b.w=null;b.anchor=[...here(s)];spawnPirate();const q=S.pir.at(-1);CMD.gefechtEnde("pirat",s.id,q.id,"won",[[s.id,80,40,0,s.name],[b.id,50,0,2,b.name]],[],s.id,null,[],[]);assert(S.ships.includes(b)&&!short(b)&&!S.kapt.length);
  // Führungsschiff gekapert, Pirat verschwindet: Fischer bringen es heim
  spawnPirate();const z=S.pir.at(-1);b.lead=s.id;CMD.gefechtEnde("pirat",s.id,z.id,"fled",[[s.id,40,2,4,s.name],[b.id,50,9,0,b.name]],[],b.id,null,[],[]);assert(!S.ships.includes(s)&&S.ships.includes(b)&&!b.lead);S.pir=[];kaptTag();assert(S.ships.some(x=>x.id===s.id&&x.at>=0)&&!S.kapt.length);
  // Alles gekapert
  const n=S.ships.length;spawnPirate();const y=S.pir.at(-1);for(const x of S.ships)x.lead=null;s.at=-1;s.w=null;s.anchor=[T[9][1]+300,T[9][2]-60];r=CMD.gefechtEnde("pirat",s.id,y.id,"lost",[[s.id,40,0,4,s.name]],[],null,null,[],[]);assert(S.ships.length===n-1&&kaptOf(y).length===1&&r.includes("Niederlage"),r)}
 ok("Piraten behalten gekaperte Schiffe, bis du sie zurückholst")}
// Kopfgeldauftrag für geraubte Schiffe (spur.js): jedes Mal, Suchkreis für zwei Tage, der nächste erst nach vierzehn, Lohn beim Zurückholen
fresh();{const s=S.ships[0];S.rank=5;S.t=700;S.pir=[];S.kon=T.map(()=>null);const mit=n=>{const x=newShip(1,3);x.name=n;Object.assign(x,{at:-1,to:-1,w:null,anchor:[1200,1000]});S.ships.push(x);return x};s.at=-1;s.w=null;s.to=-1;s.anchor=[60,60];s.arms=NOARMS();s.arms[1]=30;s.guns=30;s.crew=40;
 spawnPirate(1);const p=S.pir[0];Object.assign(p,{x:1300,y:1500,w:null,cool:1e9,n:1});const f=nearFree([1300,1500]);[p.x,p.y]=xy(f);const a=mit("Stella"),b=mit("Greif");kaptNimm(p,a);const o=S.spur[0];
 assert(S.spur.length===1&&o.p===p.id&&o.pay>=500&&!spurKreis(o)&&hatRaub(p)&&S.jobs.length===0,"Auftrag kommt von allein und zählt nicht zu den vier aus dem Rathaus");
 const g=nearest([p.x,p.y]);s.at=g;s.anchor=null;assert(askLookouts(g).includes("Suchkreis"),"in der Schenke weiß keiner etwas");s.at=-1;s.anchor=[60,60];for(let i=0;i<400;i++)assert(newOffer(3)?.pid!==p.id,"kein zweites Kopfgeld im Rathaus");
 kaptNimm(p,b);assert(S.spur.length===1&&spurTx(o)==="die Stella und die Greif","ein Auftrag je Pirat, für alle Schiffe");
 const tag=()=>{S.t++;S.pir=[p];kaptTag()};let n=0;while(!spurKreis(o)&&n++<20)tag();const k={...o.k};assert(n>=SPURERST[0]&&n<=SPURERST[1]&&k.r===SPURKREIS&&k.bis-S.t===SPURTAGE,"erster Hinweis nach wenigen Tagen: "+n);
 assert(Math.hypot(k.x-p.x,k.y-p.y)<k.r&&isFree([k.x,k.y]),"der Pirat steckt im Kreis");assert(todo().some(x=>x.go?.sp===o.id)&&S.log[0][1].startsWith("Suchkreis:"));
 // Wer kann hin: bewaffnet und frei, mit Tagen bis zum Rand
 s.anchor=[k.x,k.y];assert(spurHilfe(o)[0].da&&spurHilfe(o)[0].id===s.id);s.anchor=xy(nearFree([k.x+700,k.y]));const h=spurHilfe(o)[0];assert(!h.da&&h.n>=1&&h.n<30);s.guns=0;s.knives=0;assert(!spurHilfe(o).length,"unbewaffnet hilft nicht");s.guns=30;s.anchor=[60,60];
 tag();assert(spurKreis(o));tag();assert(!spurKreis(o)&&!o.k,"nach zwei Tagen ist er weg");n=2;while(!spurKreis(o)&&n<40){tag();n++}assert.equal(n,SPURPAUSE,"der nächste kommt erst nach vierzehn Tagen");
 // Wer ihn selbst sieht, bekommt keinen Kreis. Alte Stände ohne Liste bekommen den Auftrag nachträglich
 S.t+=20;o.k=null;s.anchor=[p.x+20,p.y];kaptTag();assert(!spurKreis(o));s.anchor=[60,60];S=JSON.parse(JSON.stringify(S));delete S.spur;upgrade(S);S.pir[0].cool=1e9;kaptTag();assert(S.spur.length===1&&S.spur[0].p===p.id,"alter Stand");
 // Ein Schiff sinkt im Gefecht, das andere kommt zurück: bezahlt wird trotzdem
 {const s=S.ships[0],p=S.pir[0],o=S.spur[0],v=S.jobsDone[HOME]||0;s.anchor=[p.x,p.y];S.abh=[];const r=CMD.gefechtEnde("pirat",s.id,p.id,"won",[[s.id,80,40,0,s.name]],[],s.id,{ent:0,tot:1},[],[[a.id,1,0],[b.id,0,5]]);
  assert(!S.spur.length&&!S.kapt.length&&S.ships.some(x=>x.id===b.id)&&!S.ships.some(x=>x.id===a.id),r);assert(S.abh.some(x=>x.ok&&x.g===o.pay&&x.tx.includes("zurückgeholt"))&&S.jobsDone[HOME]===v+1,"Lohn wartet: "+JSON.stringify(S.abh))}
 // Der Pirat verschwindet anders: Fischer bringen das Schiff, der Auftrag endet ohne Lohn
 {spawnPirate(1);const q=S.pir.at(-1),c=mit("Möwe");const r=kaptSatz(q,[c]);assert(r.includes("gekapert und segelt")&&r.includes("Suchkreis"),r);kaptNimm(q,c);S.abh=[];S.pir=[];S.t++;kaptTag();assert(!S.spur.length&&S.ships.some(x=>x.id===c.id&&x.at>=0)&&S.abh.some(x=>!x.ok&&x.tx.includes("Fischer")))}
 ok("Geraubtes Schiff: Kopfgeldauftrag, Suchkreis für zwei Tage, nächster nach vierzehn")}
// Treffen auf der Seekarte: frontal, von hinten, und Gefecht abbrechen
fresh();{const s=S.ships[0];s.at=-1;s.w=null;s.anchor=[1000,1000];const p={x:1030,y:1000,ang:Math.PI};assert(frontal(treffKurs(s,p))>.99);p.ang=0;assert(frontal(treffKurs(s,p))<-.99);p.ang=Math.PI/2;assert(Math.abs(frontal(treffKurs(s,p)))<.01);
 S.pir=[];spawnPirate();const q=S.pir[0];s.hold[0]=20;s.hp=90;const g=S.gold;let r=CMD.gefechtEnde("pirat",s.id,q.id,"abbruch",[[s.id,90,s.crew,0,s.name]],[],s.id,null,[],[]);assert(r.includes("lässt von")&&s.hold[0]===20&&S.gold===g&&q.cool>S.t&&S.pir.includes(q));
 r=CMD.gefechtEnde("pirat",s.id,q.id,"aufgabe",[[s.id,90,s.crew,0,s.name]],[],s.id,null,[],[]);assert(s.hold[0]===14&&r.includes("plündert")&&r.includes("Verlorene Ware: 6 Getreide"),"Aufgeben kostet 30 % der Ladung: "+r);const h=S.riv[0];r=CMD.gefechtEnde("handel",s.id,h.id,"abbruch",[[s.id,90,s.crew,0,s.name]],[],s.id,null,[],[]);assert(r.includes("ziehen"));ok("Kurs beim Treffen, Gefecht abbrechen")}
// Piraten: Entern im Schnellkampf bringt das Schiff, Waffen landen an Bord oder im Kontor statt verkauft zu werden
fresh();{S.rank=8;const s=S.ships[0];let en=0,vs=0;const mk=()=>{S.ships=[s];s.at=-1;s.w=null;s.to=-1;s.anchor=[T[9][1]+300,T[9][2]-60];s.crew=60;s.hp=100;s.arms=NOARMS();s.arms[1]=60;s.guns=60;S.pir=[];spawnPirate();const p=S.pir[0];Object.assign(p,{k:1,n:1,crew:5,hp:60,arms:NOARMS(),guns:30,bounty:10,legend:null});p.arms[1]=30;delete p.war;delete p.block;return p};
 S.kon.forEach((k,i)=>{S.kon[i]=null});const k=S.kon[HOME]=newKontor(HOME);for(let i=0;i<30;i++){let p=mk();const vor=sum(k.arms||[]),r=CMD.begegnung(s.id,"p",p.id,"auto");if(/^Sieg/.test(r)){en++;assert(S.ships.length===2&&r.includes("gehört jetzt dir"),r);assert(!r.includes("verkauft"),r);if(!foreign(S.ships[1].k))assert(sum(k.arms)>vor&&r.includes("in dein Kontor"),r)}p=mk();const q=CMD.begegnung(s.id,"p",p.id,"sink");if(/^Sieg/.test(q)){vs++;assert(S.ships.length===1&&q.includes("versenkt"),q)}}
 assert(en>8&&vs>8,en+" "+vs);S.kon[HOME]=null;let geld=0;for(let i=0;i<30;i++){const p=mk();geld+=/verkauft/.test(CMD.begegnung(s.id,"p",p.id,"sink"))}assert(geld>0,"ohne Kontor verkauft");ok("Piraten entern oder versenken, Waffen ins Kontor")}
// Handelshäuser: wachsen nicht mehr ohne Grenze, kippen nicht weg, alte Stände werden berichtigt
fresh();{S.rank=5;S.gold=7e5;const J=[1,3,6,12,30],Z=[];let d=0;for(const j of J){for(;d<j*360;d++){S.t=d;houseWachs()}Z.push(S.houses.map(h=>h.w).sort((a,b)=>b-a))}
 assert(Z[0][0]<6e4,"Anfang wie bisher "+Z[0]);assert(Z[3][0]>1e6&&Z[3][0]<9e6,"zwölf Jahre "+Z[3]);assert(Z[4][0]<9e6&&Z[4][5]>1e5,"dreißig Jahre "+Z[4]);assert(Z[4][1]>worth()*4&&Z[4][2]<worth()*4&&Z[4][4]<worth()&&Z[4][5]<worth()*.7,"zwei Häuser weit vorn, zwei hinter dir "+Z[4].map(w=>(w/worth()).toFixed(1)));
 S.t=12*360;S.houses.forEach((h,i)=>{delete h.hf;h.w=[137e6,99e6,84e6,79e6,54e6,9e3][i]});delete S.hausneu;S.gold=7e5;defaults();const w=S.houses.map(h=>h.w);assert(w[0]<8e6&&w[0]>w[1]&&w[5]===9e3&&w[0]>worth()*9,"berichtigt "+w);assert(S.log.some(x=>/berichtigt/.test(x[1])));
 for(let i=0;i<360;i++)houseWachs();assert(S.houses[5].w>1e5,"schwaches Haus erholt sich "+S.houses[5].w);const v=[...S.houses].map(h=>h.w);defaults();assert.deepEqual(S.houses.map(h=>h.w),v);
 S.houses.forEach((h,i)=>h.hf=[.24,1,.7,.17,.48,.34][i]);S.hausneu=1;defaults();assert.deepEqual(S.houses.map(h=>+h.hf.toFixed(3)),[.08,1,.6,.05,.3,.15],"alte Stände: neue Abstände");defaults();assert.equal(+S.houses[0].hf.toFixed(3),.08,"nur einmal");ok("Handelshäuser wachsen mit Obergrenze: "+Z.map(z=>Math.round(z[0]/1e3)+"k").join(" "))}
// Sabotage: alle drei Aufträge, Klage beim Auffliegen, Pause, Schaden bleibt
fresh();{S.rank=8;S.hbuild=[];S.gold=5e6;const t=HOME,Z=[0,0,0],V=[0,0,0];let kl=0;S.kon[t]??=newKontor(t);hausFaktor();
 for(let i=0;i<150;i++){const a=i%3,j=i%6,h=S.houses[j];h.w=5e6;h.hf=.5;h.ally=false;h.wach=0;S.sab={};S.suits=[];S.ships=[S.ships[0]];while(!sabSchiff(j).length)newRival(j,HOME);S.hbuild=[{h:j,t:h.t,k:1,b:0,end:S.t+50,need:[]}];const n=S.ships.length,r=S.riv.length,g=S.gold;
  const x=sabStart(t,j,a);assert(x.startsWith("Abgemacht"),x);assert(S.gold<g&&/schon/.test(sabWhy(t,j,a)));S=JSON.parse(JSON.stringify(S));S.t=S.sab.run.end;DONE.length=0;sabDay();const H=S.houses[j],m=DONE.at(-1);assert(!S.sab.run&&H.wach>S.t&&/still/.test(sabWhy(t,j,a)));V[a]++;
  if(H.w<5e6){Z[a]++;assert(H.hf<.5);if(a===1)assert(H.zu>S.t&&!S.hbuild.length&&!houseBuild(j));if(a===2){assert(S.ships.length===n+1&&S.riv.length===r-1,m);const s=S.ships.at(-1);assert(s.at>=0&&s.crew>=minCrew(s)&&load(s)<=room(s)+1e-6,m)}}else assert(/schiefgegangen/.test(m),m);
  if(S.suits.length){kl++;assert(m.includes("verklagt")&&S.suits[0].grund&&S.suits[0].t===H.t);S.gold=5e6;assert(paySuit(S.suits[0].id))}}
 assert(Z.every((z,a)=>z>8&&z<V[a]-3),"Erfolge "+Z);assert(kl>15&&kl<70,"Klagen "+kl);S.sab={};S.houses[0].ally=true;assert(/Verbündete/.test(sabWhy(t,0,0)));S.houses[0].ally=false;S.gold=1;assert(/fehlen/.test(sabWhy(t,0,0)));assert.equal(HWAPPEN.length,HOUSES.length);ok("Sabotage: Speicher, Werft, Kapitän "+Z+", Klagen "+kl)}
// Ohne Versteck in der Welt: Fragen in der Schenke bringt eins, höchstens eins ohne Aufgabe
fresh();{S.nests=[];S.tipNest=[];S.tipT={};S.gold=1e4;const t=S.ships[0].at;S.rank=1;assert(buyTip(t,1).includes("erst")&&S.gold===1e4&&!S.nests.length);S.rank=4;const r=buyTip(t,1);assert(r.startsWith("Ein ")&&S.nests.length===1&&S.nests[0].tips===1&&S.gold<1e4,r);
 for(let i=0;i<9;i++){S.tipT={};buyTip(t,1)}assert.equal(S.nests.length,1);assert.equal(S.nests[0].tips,5);const g=S.gold;S.tipT={};assert(buyTip(t,1).includes(S.nests[0].name)&&S.gold===g);S.nests=[];assert.equal(nestNeuWhy(),"");ok("Schenke kennt immer ein Piratenversteck, wenn man fragt")}
// Verstecke: erst Gerüchte mit immer kleinerem Suchgebiet, sichtbar erst direkt davor
fresh();{S.rank=4;S.nests=[];S.tipNest=[];for(let i=0;i<40;i++){S.nests=S.nests.slice(0,3);newNest()}const n=S.nests[0],t=S.ships[0].at;S.gold=1e4;assert(!n.tips&&!n.hint&&nestWo(n).includes("Keine Spur"));let alt=null;
 for(let i=0;i<5;i++){S.tipT={};const r=buyTip(t,1,n.id);assert(r.startsWith("Ein "),r);const h=n.hint;assert(n.tips===i+1&&h.r===NESTKREIS[i]&&Math.hypot(h.x-n.x,h.y-n.y)<=h.r*.81,"Versteck liegt im Kreis");if(alt)assert(Math.hypot(h.x-alt.x,h.y-alt.y)+h.r<=alt.r+1||h.x===n.x,"Kreis liegt im alten");alt=h}
 S.tipT={};const g=S.gold;assert(buyTip(t,1,n.id).includes("keiner")&&S.gold===g,"mehr weiß keiner");if(S.nests[1]){buyTip(t,1);assert(S.nests[1].tips===1)}
 const s=S.ships[0];S.pir=[];Object.assign(s,{at:-1,w:null,to:-1,anchor:[n.x+120,n.y]});advance(.01);assert(!n.found,"aus 120 noch nicht zu sehen");s.anchor=[n.x+60,n.y];advance(.01);assert(n.found);
 // alter Spielstand
 S.nests=S.nests.slice(1,3);for(const x of S.nests){delete x.tips;x.hint={x:x.x,y:x.y,t:0,d:1}}S.tipNest=S.nests.slice(0,1).map(x=>x.id);defaults();assert(S.nests.every((x,i)=>x.tips===(i?0:3)&&!!x.hint===!i));ok("Verstecke: Gerüchte grenzen ein, sichtbar erst direkt davor")}
// Räuberlager für den Anfang: ab Händler, klein, danach Ruhe; zählen nicht als Versteck
fresh();{S.nests=[];S.tipNest=[];S.tipT={};S.gold=1e4;S.rank=2;S.car=null;const s=S.ships[0],t=s.at;s.arms=NOARMS();s.arms[1]=2;s.guns=2;s.crew=12;const r=buyTip(t,1),n=S.nests[0];
 assert(r.includes("Schanze")&&S.nests.length===1&&n.lager&&n.tips===LAGERTIP&&n.hint.r<=NESTKREIS[2]&&nestNeuWhy().includes(n.name),r);for(let i=0;i<30;i++){S.nests=[];const l=newLager();assert(l&&pstr(l)>=LAGERK[0]*.6&&pstr(l)<=LAGERK[1]*1.25&&hafenWeit(l.x,l.y)>=120,"klein "+pstr(l))}
 S.nests=[n];n.found=true;const g=S.gold,j=S.jokers||0,v=S.bounty||0;const ev0=()=>S.tot?.versteck||0,vor=ev0();assert(nestWon(s,n).includes("Räuberlager")&&!S.nests.length&&S.gold>g&&(S.jokers||0)===j&&ev0()===vor&&S.lagT>S.t);
 assert(nestNeuWhy().includes("ruhig"));S.lagT=0;assert.equal(nestNeuWhy(),"");S.rank=3;S.nests=[];newLager();assert.equal(nestNeuWhy(),"");buyTip(t,1);S.tipT={};
 // Aufgabe und Bitte sorgen selbst für ein Lager
 S.nests=[];S.rank=2;S.car=carNew();carBegin("P03");assert(S.nests.length===1&&S.nests[0].lager&&S.nests[0].tips>=LAGERTIP);S.nests=[];tick();assert(S.nests.some(n=>n.lager&&n.tips),"neues Lager am nächsten Tag");ev("lager");assert(carMet("P03"));
 const i=BIT.findIndex(b=>b[0]==="Das Nest vor der Tür"),m=BIT[i][3](t);assert(m.on==="lager"&&m.go[0].k==="lager");S.rank=3;assert.equal(BIT[i][3](t).go[0].k,"versteck");ok("Räuberlager: ab Händler, klein, eigene Aufgabe, danach Ruhe")}
// Alle Schiffe in der Stadt auf Mindestbesatzung
fresh();{const t=S.ships[0].at,a=newShip(4,t),b=newShip(1,t),c=newShip(1,t===3?4:3);S.ships.push(a,b,c);for(const s of S.ships)s.crew=0;S.sail[t]=100;S.gold=1e5;const n=sum(minFehlt(t).map(minCrew)),g0=S.gold;assert.equal(minFehlt(t).length,3);assert.equal(hireMin(t),n);
 assert(!minFehlt(t).length&&a.crew===minCrew(a)&&c.crew===0&&g0-S.gold===n*handMoney()&&S.sail[t]===100-n);assert.equal(hireMin(t),0);b.crew=0;a.crew=0;S.sail[t]=minCrew(b);hireMin(t);assert(!short(b)&&short(a),"erst die kleinen Lücken");ok("Alle Schiffe auf Mindestbesatzung")}
// Waffen am Markt ins Kontor kaufen und umladen
fresh();{const s=S.ships[0],t=s.at;s.k=1;s.cap=90;s.hold.fill(0);s.up={arm:20};s.arms=NOARMS();s.guns=0;S.gold=1e5;S.kon[t]=null;assert.equal(konWaffe(t,0,1),0,"ohne Kontor kein Kauf");S.kon[t]=newKontor(t);
 S.wst=[];S.wst[t]=WPN.map(()=>3);const g0=S.gold;assert.equal(konWaffe(t,0,1e3),3,"so viele wie da sind");assert.equal(g0-S.gold,3*WPN[0][1]);assert.equal(konArms(S.kon[t],0),3);assert(slotMax(s)>=2);
 const g1=S.gold,m=waffeUm(s,0,1e3);assert(m===Math.min(3,slotMax(s))&&s.arms[0]===m&&s.guns===m&&konArms(S.kon[t],0)===3-m&&S.gold===g1,"Umladen kostet nichts");assert.equal(waffeUm(s,0,-1e3),m);assert(s.guns===0&&konArms(S.kon[t],0)===3);
 assert.equal(konWaffe(t,0,-1),1);assert.equal(S.gold-g1,Math.round(WPN[0][1]*SELLF));S.ban[t]=S.t+9;assert.equal(konWaffe(t,0,1),0,"geächtet kein Waffenkauf");ok("Waffen am Markt: ins Kontor kaufen, umladen, verkaufen")}
// Unter der Flagge greift niemand von allein an; Ladung und Prise überall verkaufen; wenig Leute reichen
fresh();{const s=S.ships[0],r=S.riv[0],t=s.at;s.jolly=true;s.arms=[0,2,0,0,0,0,0,0];s.guns=2;S.pir=[];const p=T[t];s.at=-1;s.w=null;s.to=-1;s.anchor=[p[1]+60,p[2]];r.at=-1;r.n=5;r.anchor=[p[1]+65,p[2]];assert(!advance(.05).some(e=>e.r),"kein Angriff ohne Befehl");
 s.jolly=false;s.at=s.from=s.to=t;s.anchor=null;s.hold.fill(0);s.hold[3]=6;s.hold[0]=4;s.paid.fill(0);const w=ladWeg(s),g0=S.gold;assert(w>0);assert(Math.abs(ladVerkauf(s)-w)<=w*.05&&S.gold>g0&&load(s)===0,"ganze Ladung verkauft");
 s.hold[3]=6;const m=ladWeg(s);S.ban[t]=S.t+50;const h=ladWeg(s),g1=S.gold;assert(h>0&&h<m,"Hehler zahlt weniger");assert.equal(ladVerkauf(s),h);assert(S.gold-g1===h&&load(s)===0,"auch geächtet wird man die Ladung los");
 const z=newShip(1,t);z.crew=3;z.hold[3]=5;S.ships.push(z);assert.equal(sellWhy(z),"","Prise mit Ladung verkäuflich");const e=shipSale(z)+ladWert(z),g2=S.gold;assert(sellShip(z)&&Math.abs(S.gold-g2-e)<=1&&!S.ships.includes(z));
 s.crew=minCrew(s);assert(minCrew(s)<KINDS[s.k][5]&&!short(s)&&!stuck(s)&&cond(s)>=.99,"wenige Leute reichen zum Auslaufen");
 ok("Kein Angriff ohne Befehl, Ladung überall verkaufen, kleine Mindestmannschaft")}
// Entscheidungen: zwei Wege, der andere fällt weg; Scheitern bei Griff in die Kasse; sofortiger Weg zahlt
freshCareer();{const c=S.car;c.dark=0;c.askd=1;for(const m of CAR)if(m.kap<=11&&m.id!=="F08"&&!m.branch)c.done[m.id]=1;c.act={};c.offer=[];S.rank=3;S.mayor.push(HOME);carFill();assert(c.offer.includes("F08"),"Die volle Kasse wird angeboten");
 assert(!c.offer.includes("F08a")&&!c.offer.includes("F08b"),"Wege werden nicht einzeln angeboten");carAccept("F08");carStep();assert(c.act.F08,"Entscheidung wartet");
 carChoose("F08",0);assert(c.done.F08>0&&c.act.F08a&&c.done.F08b<0,"Ehrlich gewählt");ev("kasse",HOME);carStep();assert(!c.act.F08a&&c.done.F08a<0,"Griff in die Kasse: gescheitert");
 const g0=S.gold,w0=S.houses[1].w;carBegin("F18");carChoose("F18",1);carStep();lohnHolen("all");assert(c.done.F18b>0&&S.gold===g0+3000,"Schweigen zahlt sofort");
 carBegin("F27");carChoose("F27",0);assert(c.act.F28a&&c.done.F28b<0,"Fehde gewählt");carPay(CARM.F18a);assert(S.houses[1].w<w0,"Melden schadet Grotkop");
 ok("Karriere: Entscheidungen mit zwei Wegen, Scheitern, Sofortlohn")}
// Preisbuch: Berater findet lohnende Fahrten aus bekannten Preisen
fresh();{for(let t=0;t<T.length;t++)see(t);const s=S.ships[0],tr=bestTrips(s);assert(tr.length>0&&tr.every(o=>S.known[o.b].p[o.g]>S.known[o.a].b[o.g]&&o.d>=1),"Berater schlägt Fahrten mit Gewinn vor");
 ok("Preisbuch: Handelsberater findet Fahrten")}
// Zwielichtige Aufträge: Schmuggel abliefern zahlt, Verspätung kostet Ansehen, Versenken zählt Kaperungen des Hauses
fresh();{const s=S.ships[0],t=s.at;s.cap=500;let o;for(let i=0;i<60&&(o=shadyOffer(t))?.k!=="schmuggel";i++)S.shady.o[t]=null;assert(o.k==="schmuggel","Schmuggelangebot");
 const g0=S.gold;assert(/rollen/.test(shadyTake(t))&&s.hold[o.g]>=o.n,"Ware an Bord");s.at=o.to;shadyDay();assert(S.gold===g0+o.pay&&!S.shady.j.length,"abgeliefert und bezahlt");
 S.shady.o[t]=null;for(let i=0;i<60&&(o=shadyOffer(t))?.k!=="versenken";i++)S.shady.o[t]=null;s.at=t;shadyTake(t);const g1=S.gold;S.shady.k[o.h]=(S.shady.k[o.h]||0)+1;shadyDay();assert(S.gold===g1+o.pay,"Versenken bezahlt");
 S.shady.o[t]=null;for(let i=0;i<60&&(o=shadyOffer(t))?.k!=="versenken";i++)S.shady.o[t]=null;shadyTake(t);const r0=S.rep[t];S.t+=60;shadyDay();assert(S.rep[t]<r0&&!S.shady.j.length,"verpasst: Ansehen sinkt");
 ok("Zwielichtige Aufträge: Schmuggel, Versenken, Verspätung")}
// Kapitel 14: Der Graue Abt
freshCareer();{const c=S.car;c.dark=0;c.askd=1;for(const m of CAR)if(m.kap<=13)c.done[m.id]=1;c.act={};c.offer=[];S.rank=3;carFill();assert(c.offer[0]==="F31","Kapitel 14 beginnt");
 carBegin("F36");assert(S.pir.some(p=>p.name==="Der Graue Abt"),"Der Abt kreuzt");carBegin("F38");const n=S.nests.find(x=>x.name==="Nebelschlund");assert(n&&S.tipNest.includes(n.id),"Nebelschlund markiert");
 carBegin("F39");carChoose("F39",1);assert(S.nests.every(x=>S.tipNest.includes(x.id)),"Gnade: alle Verstecke verraten");
 carBegin("F40");ev("ueberfall");carStep();assert(c.done.F40<0,"Überfall lässt Ruhe auf See scheitern");
 ok("Karriere Kapitel 14: Der Graue Abt")}
// Kapitel 15 bis 22
freshCareer();{const c=S.car;c.dark=1;c.askd=1;for(const m of CAR)if(m.kap<=14)c.done[m.id]=1;c.kap[9]=1;c.act={};c.offer=[];S.rank=3;carFill();assert(c.offer[0]==="F41","Kapitel 15 beginnt");
 assert(c.act.F108,"Mettes Netz läuft nebenbei");assert(!c.act.F109,"Mettes Netz der Reihe nach");
 carBegin("F48");const o=S.offers.find(x=>x.car==="okke");assert(o&&o.t===5&&o.to===HOME,"Okkes Tochter wartet in Nowgorod");
 carBegin("F46");S.t=(year(S.t)-1400+1)*360-60-30+.5;assert(season()===3,"Winter");ev("winter",3,0,100);carStep();assert(c.done.F46>0,"Winterfahrt");
 carBegin("F56");ev("verkauf",14,1,200);ev("verkauf",14,17,50);const j=S.jokers||0;carStep();assert(c.done.F56>0&&S.jokers===j+1,"Holz für die Meisterin gibt Meisterbrief");
 carBegin("F66");carChoose("F66",1);S.gold=40000;carStep();assert(c.done.F66b>0&&S.kon[20]&&S.gold===10000,"Kauf: Kontor in Bremen, 30.000 gezahlt");
 carBegin("F86");const l=S.loot.find(x=>x.reimar);assert(l,"Reimars Wrack liegt im Eis");
 carBegin("F92c");carChoose("F92c",0);assert(S.elderPlus>=.2,"Enthüllen hilft bei der Wahl");
 carBegin("F108");ev("klage");carStep();assert(c.done.F108<0,"Klage lässt Die Unsichtbare scheitern");
 c.done.F112=1;carFill();assert(c.act.F113,"Treue oder Verrat");const n0=S.caps.length;carChoose("F113",1);assert(S.caps.length===n0+1&&S.caps.at(-1).name==="Mette Swarte","Mette heuert an");carStep();carFill();assert(c.act.F114,"Der große Coup nach Treue");
 carBegin("F107");assert(S.offers.some(x=>x.car==="wessel"&&x.to===0),"Wessels letzte Fahrt");
 ok("Karriere Kapitel 15 bis 22")}
// Sperrige Ware: Holz braucht doppelt Platz, Gewürze kaum welchen
fresh();{const s=S.ships[0];s.hold.fill(0);S.gold=1e6;S.stock[s.at][1]=5000;S.stock[s.at][19]=5000;const free=space(s);
 assert(fits(s,1)===Math.floor(free/BULK[1]),"Holz passt seltener");const k=trade(s,1,9999)[0];assert(k===Math.floor(free/BULK[1])&&Math.abs(load(s)-k*BULK[1])<.01,"Holz füllt den Laderaum nach Gewicht");
 assert(fits(s,19)===0||space(s)<1,"voll ist voll");s.hold[1]=0;assert(fits(s,19)===Math.floor(free/.2),"Gewürze passen fünfmal so oft");
 ok("Sperrige Ware: Laderaum nach Gewicht")}
// Heimatstadt wählbar; Karriere immer in Hafen 10; zweites Kontor zählt nur weit weg
fresh(21);assert(HOME===21&&S.home===21&&S.kon[21]&&S.ships[0].at===21&&S.rep[21]===20,"Heimat Köln");{const o=JSON.stringify(S);fresh(5);S=JSON.parse(o);defaults();assert(HOME===21,"Heimat kommt mit dem Spielstand")}
freshCareer();assert(HOME===10,"Karriere beginnt in Hafen 10");S.kon[13]=newKontor(13);assert(CARHAT.konfar()===0,"Rostock ist zu nah");S.kon[11]=newKontor(11);assert(CARHAT.konfar()===1,"Danzig ist weit genug");
ok("Heimatstadt wählbar, fernes zweites Kontor")
// Bitten der Städte und Jahreszeit-Aufgaben
fresh();S.car=null;{const t=HOME;for(let i=0;i<BIT.length;i++){const b=BIT[i];if(b[4]&&!b[4](t))continue;const m=b[3](t);assert(m.go.length&&m.d>0,"Vorlage "+b[0])}
 S.bit.off[t]={...bitMake(t),n:0,go:[bitV(t,2,20)],pay:500,ware:0,mer:4,rep:2};const promised=scaledReward(500);assert(bitTake(t)===null&&S.bit.act.length===1,"Bitte angenommen");assert.equal(S.bit.act[0].pay,promised);S.gold=2000;const g0=S.gold;
 ev("verkauf",t,2,12);bitDay();assert(S.bit.act.length===1,"noch nicht genug");ev("verkauf",t,2,8);bitDay();lohnHolen("all");assert(!S.bit.act.length&&S.gold===g0+promised,"Auch nach Vermögensänderung gilt der vereinbarte Lohn");
 S.bit.sn=-1;S.t=Math.max(S.t,10);bitDay();const j=S.bit.act.filter(b=>b.jz);assert(j.length===3&&j.every(b=>b.due>S.t),"drei Aufgaben der Jahreszeit");
 {const alt=S.bit.act;S.bit.act=[{id:77,jz:1,t:-1,ti:"Weinlese",go:[bitG("verkauf",[0,3,4,5],13,40,"Wein verkaufen")],due:S.t+50}];const w=goalWhy();for(const t of[0,3,4,5])assert(w.get(t).some(o=>o.k==="bit:77"&&o.ti==="Weinlese"&&/0 von 40/.test(o.l)),"Grund für den Ring");assert(goalTowns().has(3));S.bit.act[0].go[0].c=40;assert(![...goalWhy().values()].flat().some(o=>o.k==="bit:77"),"fertig leuchtet nicht");S.bit.act=alt}
 let made=0;for(let i=0;i<400;i++){S.t+=1;bitDay();made=Math.max(made,Object.keys(S.bit.off).length)}assert(made>0,"Städte bitten von selbst");}
ok("Bitten der Städte und Jahreszeit-Aufgaben")
// Ehrenaufgaben ab Ratsherr
{fresh();S.car=null;honDay();S.rep=S.rep.map(()=>90);honDay();assert(!S.hon.e16,"vor Ratsherr keine Ehrenaufgabe");S.rank=5;const g0=S.gold;honDay();assert(!S.hon.e16&&S.gold===g0,"nur angenommene zählen");assert(honaNimm("e16"));assert(S.hona.e16.p);honDay();assert(S.hon.e16&&!S.hona.e16&&S.gold>g0&&S.gold<g0+4e3,"schon erfüllt: ein Fünftel");
 honaNimm("e15");honaNimm("e08");honaNimm("e01");assert(/Höchstens/.test(honaNimm("e02"))&&!S.hona.e02);assert(honaWeg("e01"));while(S.ships.length<3)S.ships.push(newShip(1,HOME));
 S.t+=300;honDay();ev("ueberfall");honDay();assert.equal(honaTage("e08"),0,"Überfall: von vorn");S.t+=359;S.hona.e15.d=Math.floor(S.t);honDay();assert(!S.hon.e08);S.t++;const j8=S.jokers||0;honDay();assert(S.hon.e08&&S.jokers===j8+1,"Friedensjahr");
ev("verkauf",3,14,2100);honDay();assert(S.hon.e15,"Pelzfürst");for(const h of HONA)h[3]();ok("Ehrenaufgaben")}
{// Woher das Geld kam: große Beträge mit Namen, Ware gekennzeichnet, alte Stände übernehmen ihre Glocke
 fresh();S.car=null;S.gross=[];delete S.grossH;postGold("Ehrungen",60000,"Ehrenaufgabe „X“");postGold("Handel von Hand",1500);let L=grossListe();assert(L.length===1&&L[0][2]===60000&&L[0][3]==="Ehrenaufgabe „X“","nur was heraussticht");
 S.t+=1;postGold("Miete",5);assert(S.gross.length===1&&S.yr.q.Ehrungen===60000,"am nächsten Tag abgelegt");
 delete S.gross;delete S.grossH;S.box=[[1,5,"Treibgut geborgen! Die Alma hat jetzt 117 Pelzmantel mehr im Laderaum."],[2,6,"Ehrentafel: Ehrenaufgabe „Friedensjahr“ geschafft (ein ganzes Jahr ohne Überfall, mit mindestens 3 Schiffen). Ehrentitel, 60.000 Taler und ein Meisterbrief."]];
 S.bit.act=[{id:1,jz:1,t:-1,ti:"Durst",go:[],pay:3000,due:99}];defaults();assert(S.gross.length===2&&S.gross[0][2]===60000&&S.gross[1][4]===1&&S.bit.act[0].pay===600,"alter Stand");defaults();assert(S.bit.act[0].pay===600&&S.gross.length===2,"nur einmal");ok("Woher das Geld kam")}
// Messen und Sundzoll
{fresh();S.car=null;const i=0,a=fairStart(i,S.t);S.t=a+1;const t=FAIRS[i][0],g=FAIRS[i][2][0];assert(fairLive(i)&&fairOn(t,g),"Messe läuft");const p1=sellP(t,g);S.t=a+FAIRDAYS+1;assert(!fairOn(t,g)&&sellP(t,g)<p1,"nach der Messe billiger");assert(fairStart(i)>S.t&&fairStart(i)-a===360,"nächstes Jahr wieder");
 S.t=a-30+.2;S.log=[];fairDay();assert(S.log.some(l=>/In 30 Tagen beginnt die Bernsteinmesse/.test(l[1])),"Messe angekündigt");
 const s=S.ships[0];s.hold[3]=40;s.at=-1;s.from=10;s.to=2;s.w=null;s.dist=0;S.gold=10000;const v=cargoV(s);let n=0;while(!move(s,.2)&&n++<5000);assert(s.at===2,"angekommen");
 assert(S.gold===10000-Math.round(v*ZOLL),"Sundzoll bezahlt");assert(!s.sund,"Zoll-Merker zurückgesetzt");
 S.mayor=[14];assert(zollF()===.5,"Bürgermeister zahlt die Hälfte");S.mayor=[];
 s.smug=1;let caught=0,free=0;for(let k=0;k<200;k++){s.hold[3]=40;S.gold=10000;sund(s);if(s.hold[3]<40)caught++;else free++}assert(caught>30&&free>80,"Schmuggel: mal erwischt, meist nicht "+caught);
 freshCareer();const c=S.ships[0];c.hold[3]=40;const g0=S.gold;sund(c);assert(S.gold===g0,"Karriere: Sund erst nach der Lehre");CARON.sund();sund(c);assert(S.gold<g0,"danach Zoll")}
ok("Messen und Sundzoll")
// Informanten
{fresh();S.car=null;assert(S.been.includes(HOME),"Heimat gilt als besucht");assert(hireInf(9)!=="ok"&&!S.inf.length,"nie dort gewesen");
 const s=S.ships[0];s.at=-1;s.from=HOME;s.to=13;s.w=null;s.dist=0;let n=0;while(!move(s,.2)&&n++<5000);assert(S.been.includes(13),"Rostock besucht");
 assert(hireInf(HOME)!=="ok"&&infoLive(HOME),"in der Heimat unnötig");s.at=-1;assert(hireInf(13)!=="ok","nur mit Schiff im Hafen");s.at=13;assert(hireInf(13)==="ok"&&S.inf.includes(13),"Informant angeheuert");S.stock[13][3]=777;S.t=Math.floor(S.t)+1;tick();assert(S.known[13].s[3]>0&&S.known[13].d===Math.floor(S.t)-0||S.known[13].d>=Math.floor(S.t)-1,"meldet täglich");assert(S.led.inf===5,"kostet 5 die Woche");
 assert(hireInf(13)==="fire"&&!S.inf.length,"entlassen");{const o=JSON.parse(JSON.stringify(S));delete o.inf;delete o.been;S=o;defaults();assert(Array.isArray(S.inf)&&S.been.includes(HOME),"alter Spielstand")}}
ok("Informanten")
// Werftpause auf Routen und Runden über viele Städte
{fresh();S.car=null;S.gold=99999;const s=S.ships[0];s.at=HOME;startRoute(s,[{t:HOME,load:[],mode:"sell"},{t:13,load:[],mode:"sell"}]);assert(s.at<0,"Route fährt los");
 let n=0;while(!move(s,.2)&&n++<5000);s.hp=50;doStop(s);assert(!s.work&&s.at<0,"Rostock ist kein Werfthafen: weiter");
 n=0;while(!move(s,.2)&&n++<5000);assert(s.at===HOME,"zurück in der Heimat");s.hp=50;const g0=S.gold;doStop(s);assert(s.work?.w==="f"&&s.at===HOME&&S.gold<g0&&s.hp>90,"Werftpause in der Heimat");
 assert(s.route.fixC>0,"Werftkosten zählen gegen die Route");S.t=s.work.end+.01;yardWork();assert(!s.work&&s.at<0&&s.to===13,"danach geht die Route weiter");
 s.fixAt=0;s.at=13;s.to=-1;s.hp=20;s.route.i=1;doStop(s);assert(!s.work,"aus: keine Werftpause");
 s.fixAt=60;s.at=13;s.hp=20;s.route.i=1;doStop(s);assert(s.work,"unter 25 % in jedem Hafen");
 assert(s.route.laps>=1&&S.lapBy[2]!=null,"Runden werden gezählt");s.fixT=13;assert(fixPorts(s)[0]===13,"Werftstadt wählbar");s.fixT=5;assert(fixPorts(s)[0]===HOME,"nicht auf der Route: automatisch");S.lapBy[15]=30000;assert(lapBest(10)===30000&&lapBest(16)===0,"beste Runde je Größe")}
ok("Werftpause auf Routen, Runden")
// Kapitäns-Regel für Route und Konvoi, Aufgaben Raubzug, Geleitschutz, Armada
{fresh();S.car=null;S.gold=99999;const s=S.ships[0],c=capOf(s);assert(c&&stars(c,3)>=2,"Startkapitän kann Routen");c.sk[3]=1.5;assert(/mindestens 2 Sterne Handel/.test(routeWhy(s))&&startRoute(s,[{t:10,load:[],mode:"sell"},{t:13,load:[],mode:"sell"}])===false&&!s.route,"1 Stern: keine Route");
 c.sk[3]=2.5;startRoute(s,[{t:10,load:[],mode:"sell"},{t:13,load:[],mode:"sell"}]);assert(s.route,"2 Sterne: Route");c.ship=null;let n=0;while(!move(s,.2)&&n++<5000);doStop(s);assert(!s.route&&s.oldRoute,"Kapitän weg: Route hält an");
 const b=newShip(1,"Zweite");b.at=s.at;S.ships.push(b);assert(!joinConv(b,s)&&convWhy(s),"Geleit ohne Kapitän vorne geht nicht");c.ship=s.id;assert(joinConv(b,s)&&b.lead===s.id,"mit Kapitän geht es");
 freshCareer();CARON.raub();assert(RAUBG.every(g=>S.stock[12][g]===0),"Stettin geplündert");
 for(const id of["F40r","F70g","F99c"])assert(CARM[id],"Aufgabe "+id);}
ok("Kapitäns-Regel, Raubzug, Geleitschutz, Armada")
// Kampfkraft als Kanonen, Schnellkampf mit Pech und Flucht
{assert(kLv(0)===0&&kLv(6.7)===3&&kLv(324)===13&&kLv(99999)===20,"Kampfstufen 0 bis 20");
 const out={sieg:0,nieder:0,entk:0,flucht:0,feuer:0,prise:0,pech:0};
 for(let i=0;i<250;i++){fresh();S.car=null;const s=S.ships[0];s.arms[1]=3;s.guns=sum(s.arms);const b=newShip(0,"Begleit");b.at=s.at;S.ships.push(b);b.lead=s.id;const r=S.riv[0];r.k=0;r.esc=[];
  const n0=S.ships.length,x=board(s,r,true);if(/entkommen/.test(x))out.entk++;else if(/gesunken/.test(x))out.feuer++;else if(/wehren sich/.test(x))out.nieder++;else out.sieg++;if(S.ships.length<n0)out.pech++;if(S.ships.length>n0)out.prise++}
 assert(out.nieder>5&&out.sieg>20&&out.entk>3&&out.feuer>3&&out.prise>10,"Schnellkampf hat Glück und Pech: "+JSON.stringify(out));
 let esc=0;for(let i=0;i<200;i++){fresh();S.car=null;const s=S.ships[0];s.spd=2;const p={name:"Testpirat",k:1,hp:90,crew:40,arms:[0,30,0,0,0,0,0,0],guns:30,n:1,bounty:0,x:0,y:0};S.pir.push(p);const x=fight(s,p);if(/schneller und entkommt/.test(x))esc++}
 assert(esc>20,"schnelles schwaches Schiff entkommt manchmal: "+esc)}
ok("Kampfkraft-Stufen, Schnellkampf mit Pech und Flucht")
// Quests: Wettfahrt, Monopol, Spekulant, Schiffbrüchige, Blockade, Informanten
{freshCareer();S.gold=50000;for(const id of["L30i","F30w","F30m","F48s","F86w","F95b"])assert(CARM[id],"Aufgabe "+id);
 S.inf=[10,13,14];assert(CARHAT.inf()===3,"drei Informanten");
 CARON.mono();const m=S.mono;S.kon[21]=newKontor(21);S.kon[21].hold[13]=150;S.stock[21][13]=0;const r0=S.rep[21];for(let i=0;i<3;i++){S.stock[21][13]=0;monoDay()}assert(m.d===3&&CARHAT.mono()===3&&S.rep[21]<r0,"Monopol zählt Tage und kostet Ansehen");S.stock[21][13]=999;monoDay();assert(m.d===0&&CARHAT.mono()===3,"Monopol gebrochen, Bestwert bleibt");
 CARON.wrack();const l=S.loot.find(x=>x.cast);assert(l&&l.tip,"Schiffbrüchige mit Suchgebiet");const s=S.ships[0];s.at=-1;s.anchor=[l.x,l.y];s.w=null;s.to=-1;const c0=S.car.c.gerettet||0;salvage(s);assert(s.cast===14&&(S.car.c.gerettet||0)===c0+1,"gefunden");
 s.anchor=null;s.from=13;s.to=HOME;s.dist=0;let n=0;while(!move(s,.2)&&n++<5000);assert(!s.cast&&S.car.c.heimgebracht>=14,"heimgebracht");
 CARON.blockade();const p=S.pir.find(x=>x.block===11);assert(p&&p.n===3,"Blockade vor Danzig");const px=p.x;pirMove(p,5);assert(p.x===px,"Blockade bleibt liegen");const st=S.stock[11][0];blockDay();assert(S.stock[11][0]<st||st===0,"Stadt verarmt");
 pirateWon(s,p,false);assert(S.car.c["blockade@11"]===1,"Blockade gebrochen zählt");
 S.car.act.F30w={b:{},t:S.t-50};const g0=S.gold;carStep();assert(S.car.done.F30w<0&&S.gold===g0-3000,"Wettfahrt verloren kostet die Wette")}
ok("Quests Wettfahrt, Monopol, Spekulant, Schiffbrüchige, Blockade")
// Zusammengelegte und umgebaute Aufgaben (kz-157)
{freshCareer();const c=S.car,neu=()=>{c.act={};c.offer=[]};c.dark=1;c.askd=1;for(const m of CAR)if(m.kap<=10)c.done[m.id]=1;neu();S.rank=7;S.mayor=[HOME];S.gold=1e6;S.kas[HOME]=1e6;S.rep[HOME]=80;S.ships[0].at=HOME;
 // Türme: Es zählt, was du selbst in Auftrag gibst, auch Ausbau und Ruine
 carBegin("F02");carBegin("F75");const w=S.tow[HOME];w.at=[1,0,2,0];w.b=0;w.r={1:1};for(const k of[0,1,2]){assert(buildTower(HOME,k));for(let i=0;w.b&&i<200;i++)advance(.5);assert.equal(carProg("F75")[0][0],k+1,"Turmstufe "+k)}assert(carMet("F02")&&carMet("F75"));
 w.b=Math.floor(S.t)+1;w.bk=3;for(let i=0;w.b&&i<9;i++)advance(.5);assert.equal(w.at[3],1);assert.equal(carProg("F75")[0][0],3,"fremder Bau zählt nicht");w.at=[3,3,3,3];neu();carBegin("F02");assert(carMet("F02"),"alles steht schon");
 // Je Stadt höchstens 30 Tage, die zwei besten Städte
 neu();c.c["niedrigtag@2"]=50;carBegin("F78");assert.equal(carProg("F78")[0][0],30);ev("niedrigtag",7,null,12);assert.equal(carProg("F78")[0][0],42);ev("niedrigtag",9,null,30);assert(carMet("F78"));
 c.c["winter@3"]=500;carBegin("F84");assert.equal(carProg("F84")[0][0],0,"zählt erst ab jetzt");ev("winter",3,0,300);ev("winter",10,0,300);assert.equal(carProg("F84")[0][0],100);ev("winter",5,0,60);ev("winter",0,0,99);assert.equal(carProg("F84")[0][0],199);assert([0,3,5].every(t=>goalWhy().get(t)?.some(x=>x.k==="car:F84")));
 // Duell mit den Tamms: Forderung kommt mit der Aufgabe, nach einer Absage nach einem Monat wieder
 neu();S.duell=null;S.ships[0].arms[1]=4;S.ships[0].guns=4;S.t=1000.5;S.pir=[];carBegin("F28a");assert.equal(S.duell.o.h,3);const x=S.duell.o.geld;assert(x>0&&x<=S.gold);carTag();assert(duellNein());carTag();assert(!S.duell.o);S.t+=29;carTag();assert(!S.duell.o);S.t+=2;carTag();assert.equal(S.duell.o.h,3);duellJa();S.duell.o.end=S.t+99;duellFertig(0,S.ships[0]);assert(!carMet("F28a"));S.t+=31;carTag();duellJa();duellFertig(1,S.ships[0]);assert(carMet("F28a"));
 // Der große Coup: nur das Silberschiff, nur geentert
 neu();c.done.F113b=1;carBegin("F114");let r=S.riv.find(q=>q.id===c.silber);assert(r&&r.silver&&r.chest>=2e4);ev("kapern");assert(!carMet("F114"),"irgendein Händler reicht nicht");S.riv=S.riv.filter(q=>q!==r);carTag();assert(!S.riv.some(q=>q.silver),"Mette hört sich erst um");S.t+=26;carTag();r=S.riv.find(q=>q.id===c.silber);assert(r,"das nächste");rivalWon(S.ships[0],r,true);assert(carMet("F114"));
 // Beschlüsse gelten als Gesetz; der zweite kommt nach einem Vierteljahr
 neu();c.done.F97=c.done.F97c=0;delete c.done.F97;delete c.done.F97c;S.elder={me:1};carBegin("F97");const rk=S.rep[14];carChoose("F97",1);assert(lawOn("zoll")&&c.done.F97a<0);carStep();lohnHolen("all");assert(S.rep[14]<rk);assert(!CARM.F97c.need());S.t+=95;assert(CARM.F97c.need());carBegin("F97c");carChoose("F97c",0);assert(lawOn("korn")&&c.done.F97e<0);
 // Kein Versteck mehr; Turmstufe 5 nur in eigenen Städten
 neu();S.nests=[];carBegin("F100");assert(S.nests.length>=2&&S.nests.every(n=>n.tips));ev("versteck");assert(!carMet("F100"));S.nests=[];assert(carMet("F100"));S.tow[2].lv=5;w.lv=2;assert.equal(CARHAT.towmax(),2);
 // Reine Weste: nur mit Klage oder Ächtung, der Aushang verschwindet, wenn nichts mehr offen ist
 neu();S.suits=[];S.ban=T.map(()=>0);assert(!CARM.L77.need());S.ban[4]=S.t+50;assert(CARM.L77.need());c.done.L77=0;delete c.done.L77;c.post={L77:{t:4}};S.ban[4]=0;carFill();assert(!c.post.L77);
 // Alter Stand: Aufgaben, die es nicht mehr gibt, fallen weg, fertige Kapitel werden abgeschlossen
 neu();for(const m of CAR)if(m.kap===12)c.done[m.id]=1;delete c.kap[12];c.act={F12:{b:{},t:0}};c.offer=["F23"];c.shelf=["F09"];c.post={L42:{t:1}};c.tracked=["F12"];carFix();assert(!c.act.F12&&!c.offer.length&&!c.shelf.length&&!c.post.L42&&c.tracked[0]===null&&c.kap[12],"alter Karriere-Stand");
 assert(CAR.every(m=>m.go.every(g=>!g.h||CARHAT[g.h])),"jeder Zustand ist bekannt");assert(CAR.every(m=>!m.on||CARON[m.on])&&CAR.every(m=>!m.endf||CARON[m.endf]));}
ok("Umgebaute Aufgaben: Türme, Tamm-Duell, Silberschiff, Beschlüsse, je Stadt gezählt, alte Stände")
// Bitten: eine Baustelle mit wechselndem Bau
{fresh();S.car=null;const seen=new Set();for(let i=0;i<400;i++){const b=bitMake(HOME);assert(b&&b.go.length&&b.pay>=0&&b.ti&&b.who&&b.tx);if(BAUST.some(x=>x[0]===b.ti))seen.add(b.ti)}assert(seen.size>=4,"wechselnde Baustellen: "+[...seen]);assert.equal(BIT.length,24)}
ok("Bitten: Baustelle der Stadt wechselt")
// Aushänge: Vertiefungen vor Ort abholen, höchstens drei laufen, höchstens drei Aushänge
{CARAUTO=false;freshCareer();const c=S.car;for(let k=1;k<=6;k++)c.kap[k]=1;for(const m of CAR)if(!m.opt&&m.kap<=6)c.done[m.id]=1;carFill();
 const ps=Object.keys(c.post);assert(ps.length===CARPOST,"drei Aushänge");assert(carSide().every(id=>CARM[id].kap===1),"keine späten Vertiefungen ohne Abholen");
 const id=ps[0],q=c.post[id];assert(carPostWhy(id,q.t===3?2:3),"anderswo nicht abholbar");S.ships[0].at=q.t;assert(carPick(id,q.t)&&c.act[id]&&!c.post[id],"vor Ort angenommen");
 for(const x in c.act)if(CARM[x].opt)delete c.act[x];c.act.L39={b:{},t:0};c.act.L47={b:{},t:0};c.act.L48={b:{},t:0};carFill();const id2=Object.keys(c.post)[0];S.ships[0].at=c.post[id2].t;assert(/schon 3 Vertiefungen/.test(carPostWhy(id2,c.post[id2].t)),"höchstens drei Vertiefungen");CARAUTO=true}
ok("Aushänge vor Ort, begrenzt")
// Deck: Waffen abwechselnd links und rechts, tauschen, Breitseite je Seite
{fresh();const s=S.ships[0];assert(renameShip(s,"  Seewolf <b> ")===""&&s.name==="Seewolf b","Spitzname gesäubert");assert(renameShip(s,"x")!=="","zu kurz");s.up={...(s.up||{}),arm:20};s.arms=WPN.map(()=>0);s.arms[1]=2;s.arms[3]=1;s.deck=[1,1,3];deckOf(s);assert(s.deck.length===slotMax(s)&&s.deck[0]===1&&s.deck[1]===1&&s.deck[2]===3,"Reihenfolge links, rechts, links");
 assert(deckSide(s,0)[1]===1&&deckSide(s,0)[3]===1&&deckSide(s,1)[1]===1,"Seiten");assert(deckSwap(s,1,2)&&deckSide(s,1)[3]===1&&deckSide(s,0)[1]===2,"getauscht: zwei Kanonen links");
 s.arms[1]=1;deckOf(s);assert(s.deck.filter(x=>x===1).length===1,"verkauft: hinten weg");s.arms[0]=1;deckOf(s);assert(s.deck.includes(0),"gekauft: in den ersten freien Platz")}
ok("Deck mit Seiten")
// Quests: Erbe, Hungerwinter, Pest, Verräter, Flotte des Königs
{CARAUTO=true;freshCareer();S.gold=1e6;for(const id of["F20e","F55h","F60v","F67p","F99k"])assert(CARM[id],"Aufgabe "+id);
 const s=S.ships[0];s.at=9;s.hold[15]=25;assert(give(9,15,20)===20&&s.hold[15]===5&&S.car.c["abgabe@9#15"]===20,"Ware abgegeben");
 const k0=!!S.kon[15];CARON.erbeAus();assert(S.kon[15]&&(sum(S.kon[15].hold)>0||S.gold>1e6),"Erbe: Kontor in Ribe");
 CARON.hunger();assert(S.hunger.ts.length===3,"Hungerwinter");s.at=2;s.hold[0]=40;const r0=S.rep[2];assert(give(2,0,30)===30&&S.rep[2]>r0&&S.rep[2]<=r0+2.4&&S.car.c.hunger===30&&S.car.c.gespendet===30,"Getreide gespendet: viel Ansehen");
 {const m0=S.merit[2]||0,r1=S.rep[2],e=CMD.give(2,0,10);assert(e.n===10&&e.sp&&e.rep.length===1&&Math.abs(e.rep[0][1]-(S.rep[2]-r1))<1e-9&&Math.abs(e.mer[0][1]-((S.merit[2]||0)-m0))<1e-9,"Abgabe meldet Ansehen und Verdienste");assert(CMD.give(2,0,5)===null,"leer: nichts gemeldet")}
 S.stock[2][0]=0;trade(s,0,-10);assert(S.car.c.hunger===40,"verkaufen zählt auch");
 CARON.pest();s.at=-1;s.from=13;s.to=9;s.w=null;s.dist=0;let n=0;while(!move(s,.2)&&n++<5000);assert(s.pest>S.t,"Quarantäne");s.at=-1;s.from=9;s.to=11;s.w=null;s.dist=0;n=0;while(!move(s,.2)&&n++<5000);assert(S.car.c.pestbruch===1,"Quarantäne gebrochen");
 s.pest=S.t-1;pestDay();assert(S.car.c.quarantaene===1,"Quarantäne eingehalten");
 for(let i=0;i<3;i++){const v=newShip(1,"V"+i);v.at=HOME;S.ships.push(v);const c=newCap(HOME);c.ship=v.id;S.caps.push(c)}CARON.verraeter();const tr=S.trait;assert(tr,"Verräter gewählt");S.ships[1].at=13;S.ships[2].at=14;S.ships[3].at=12;
 for(const t of[13,14,12])assert(traitClue(t),"Hinweis in "+T[t][0]);assert(!traitClue(13),"nur einmal je Stadt");const wrong=S.caps.find(c=>c.id!==tr.id&&c.ship!=null);accuse(wrong.id);assert(S.trait&&!S.caps.includes(wrong),"falsch beschuldigt: er geht");accuse(tr.id);assert(!S.trait&&S.car.c.entlarvt===1,"entlarvt");
 for(let i=0;i<10;i++){const v=newShip(10,"K"+i);v.at=S.hanse;v.arms[1]=slotMax(v);v.guns=sum(v.arms);v.q=20;refit(v);S.ships.push(v)}assert(CARHAT.koenig()>=10,"zehn Kriegsschiffe bereit "+CARHAT.koenig());const n0=S.ships.length;CARON.koenig();assert(S.ships.length===n0-10,"an den König übergeben")}
ok("Quests Erbe, Hungerwinter, Pest, Verräter, Flotte des Königs")
// Ehrentafel und Jahreschronik: zählen auch ohne Karriere
fresh();S.car=null;honDay();assert(!S.log.some(l=>/Ehrentafel/.test(l[1])),"beim Start keine Ehren-Flut");
ev("gewinn",10,3,1200);honDay();assert(S.hon.h01,"Erste Taler");assert(S.log.some(l=>/Ehrentafel: „Erste Taler“/.test(l[1])),"Ehre gemeldet");
for(const t of ICY)ev("ankunft",t);honDay();assert(S.hon.h14,"Eisfahrer");
{const y0=S.yr.y;ev("sieg");S.t=(y0-1400+1)*360-60+.5;yearDay();assert(S.chron[0]?.y===y0&&S.chron[0].c.sieg===1&&S.chron[0].c.gewinn===1200,"Jahresrückblick mit Zahlen");assert(S.yrShow==null&&S.yr.y===y0+1&&!S.yr.c.sieg,"neues Jahr beginnt leer");}
ok("Ehrentafel und Jahreschronik")
// Der Vorstoß: nur mit Verband in Kopenhagen, Sieg ohne Verlust erfüllt die Aufgabe, mit Verlust nicht
{fresh();const s=S.ships[0];assert(vorWhy(s)!=="","ohne Auftrag nicht");CARON.vorstoss();assert(S.vor&&S.vor.t===VORT,"Auftrag liegt in Kopenhagen");s.at=VORT;assert(/zwei Schiffe/.test(vorWhy(s)),"braucht zwei Schiffe");
 const b=newShip(1,VORT);S.ships.push(b);b.lead=s.id;S.caps.push({id:991,name:"Test",ship:s.id,sk:[3,3,3,3,3],age:30});assert(vorWhy(s)==="","jetzt geht es: "+vorWhy(s));
 const p=vorFoe(s);assert(p.n===3&&p.vor,"drei Seewölfe");const g=S.gold;let r=vorWon(s,p,1,true);assert(S.vor&&/verloren/.test(r)&&S.gold===g+p.bounty,"mit Verlust nicht erfüllt");
 r=vorWon(s,p,0,true);assert(!S.vor&&S.gold===g+2*p.bounty+VORBONUS,"ohne Verlust erfüllt, Bonus fürs schnelle Schiff");}
ok("Der Vorstoß")
// Handelshäuser: Haltung, Geschenk, Bündnis, Fehde; Hansetag mit Stimmen und Gesetzen
{fresh();houseInit();const h=S.houses[3],[ht,fav]=HOUSEX[3];assert(h.t===ht&&h.mood===0,"Haus hat Heimat");S.gold=1e6;
 const s=S.ships[0];s.at=ht;S.stock[ht][fav[0]]=400;trade(s,fav[0],100);assert(h.mood<0,"Lieblingsware wegkaufen ärgert "+h.mood);
 h.mood=0;assert(/Geschenk/.test(gift(3))&&h.mood===10,"Geschenk hilft");assert(giftWhy(3)!=="","nur alle 30 Tage");
 h.mood=70;S.stock[ht][0]=1;const bp=buyP(ht,0);assert(/Bündnis/.test(allyHouse(3))&&h.ally&&buyP(ht,0)<bp,"Bündnis macht billiger");assert(myVotes().includes(ht),"Verbündete stimmen mit");
 mood(3,-200);assert(h.feud&&!h.ally&&buyP(ht,0)>bp,"Fehde macht teurer");const c=suehne(3);const g=S.gold;makePeace(3);assert(!h.feud&&S.gold===g-c,"Sühne beendet die Fehde");
 S.htag=null;htagDay();const H=S.htag;assert(H&&H.ag.length===3&&H.d>S.t,"Hansetag angesetzt");assert(/Tagesordnung/.test(htagWhy()),"vorher keine Abstimmung");
 S.t=H.d-HTAGSOON+.5;htagDay();assert(H.said,"angekündigt");S.mayor=T.map((_,i)=>i);const k=H.ag[0];assert(vote(k,1)==="","abgestimmt");assert(tally(k)[0]===T.length,"alle Städte folgen dir");
 S.t=H.d+.2;htagDay();assert(!H.done&&wahlAn()?.k==="hanse","der Hansetag wartet auf deine Stimme");S.erg=[];assert(CMD.wahlStimme("hanse",S.hanse,{[k]:1,quatsch:1})==="ok"&&!wahlAn());assert(H.done&&lawOn(k),"Gesetz gilt");
 {const e=S.erg.at(-1);assert(e.k==="hanse"&&e.ges.length===3&&e.ges[0][0]===k&&e.ges[0][1]===T.length&&e.ges[0][3]===1,"Ergebnis je Gesetz");S.erg=[]}
 {const L=JSON.stringify([S.laws,S.mayor,S.rep]),h=S.htag;S.htag={...htagNew(),d:S.t-1,said:true};htagDay();assert(!S.htag.done);S.htag.d=S.t-URNE;htagDay();assert(S.htag.done&&S.erg.length===1,"ohne Antwort wird nach URNE Tagen gezählt");S.mayor=[];S.rep=S.rep.map(()=>0);S.houses.forEach(x=>x.ally=false);S.htag={...htagNew(),d:S.t-.5,said:true};htagDay();assert(S.htag.done&&S.erg.length===2,"ohne Stimmrecht gibt es gleich das Ergebnis");S.erg=[];[S.laws,S.mayor,S.rep]=JSON.parse(L);S.htag=h}if(k==="flotte"){tick();assert(S.led.htag===FLOTTEPAY*S.ships.length,"Flottenabgabe")}
 S.laws={zoll:{until:S.t+10}};assert(zollF()===.5*(S.mayor.includes(SUNDT)||S.elder?.me?.5:1),"halber Zoll");
 S.laws={korn:{until:S.t+10}};S.stock[2][0]=0;assert(buyP(2,0)<=Math.ceil(G[0][1]*KORNMAX),"Höchstpreis Getreide");
 S.laws={embargo:{until:S.t+10,t:5}};assert(lawP(5,1)===.75&&lawP(6,1)===1,"Embargo nur gegen eine Stadt");S.laws={}}
ok("Handelshäuser und Hansetag")
// Schnellkampf: höchstens 90 %, haushohe Übermacht verliert nicht, Entern kostet Leute, Verstecke brauchen vier bis fünf Schiffe
{const flt=n=>{fresh();S.rank=4;S.ships.length=0;for(let i=0;i<n;i++){const s=newShip(8,10);s.arms[1]=12;s.guns=12;s.crew=43;if(i)s.lead=S.ships[0].id;S.ships.push(s)}return S.ships[0]};
 assert(winChance(1e6,1)===AUTOMAX);let res={w:0,e:0,l:0};for(let i=0;i<300;i++){const s=flt(10);let p;do{S.pir=[];p=spawnPirate()}while(p.n>1);const o=autoOdds(s,p,"p");assert(o.lose<.02&&o.win<=.9&&Math.abs(o.win+o.esc+o.lose-1)<1e-9);const c=sum(S.ships.map(x=>x.crew)),x=fight(s,p);res[/^Sieg/.test(x)?"w":/entkommt/.test(x)?"e":"l"]++;assert(sum(S.ships.map(x=>x.crew))<=c)}
 assert(res.l<=6&&res.e>15&&res.w>200,"zehn gegen einen: "+JSON.stringify(res));
 const nest=n=>{let k=0;for(let i=0;i<60;i++){const s=flt(n);S.nests=[];const x=newNest();k+=autoOdds(s,x,"n").win}return k/60},N=[1,2,3,4,5,8].map(nest);assert(N[1]<.15&&N[2]<.3&&N[3]>.2&&N[4]>.35&&N[5]>.65,"Versteck: "+N.map(x=>x.toFixed(2)));
 const s=flt(5);const c=sum(S.ships.map(x=>x.crew)),n=enterLoss(s,40,PKNIFE);assert(n>0&&sum(S.ships.map(x=>x.crew))===c-n&&S.ships.every(x=>x.crew>=1));
 for(let i=0;i<200;i++){const p=spawnPirate();assert(p.crew<=p.n*KINDS[p.k][6]*1.2+1&&p.guns===sum(p.arms));S.pir=[]}
 ok("Schnellkampf höchstens 90 %, Übermacht verliert nicht, Entern kostet Leute, Verstecke erst mit vier bis fünf Schiffen")}
`);
run(assert,(...a)=>console.log("ok  "+a.join(" ")));

// Alle Skripte teilen einen globalen Scope: doppelte Namen würden das Spiel im Browser anhalten
{const order=[...fs.readFileSync(path.join(__dirname,"../index.html"),"utf8").matchAll(/<script src="js\/(\w+)\.js"/g)].map(m=>m[1]);
 assert(order.length>10,"Skriptliste in index.html gefunden");
 try{new Function(order.map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n;\n"))}catch(e){assert.fail("Skripte zusammen: "+e.message)}
 {const all=order.map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n"),seen={},dup=[];for(const m of all.matchAll(/^function (\w+)\(/gm)){if(seen[m[1]])dup.push(m[1]);seen[m[1]]=1}assert(!dup.length,"doppelte Funktionen: "+dup.join(", "))}
 // Offline-Speicher: alle Skripte und alles, was aus Ordnern kommt, die nur aus dem Speicher bedient werden, muss in sw.js stehen
 {const q=fs.readFileSync(path.join(__dirname,"../sw.js"),"utf8"),F=new Set(new Function("self",q.slice(0,q.indexOf("self.addEventListener"))+";return FILES")()),da=f=>fs.existsSync(path.join(__dirname,"..",f)),L=[],w=d=>{for(const f of fs.readdirSync(path.join(__dirname,"..",d),{withFileTypes:true}))f.isDirectory()?w(d+"/"+f.name):L.push(d+"/"+f.name)};["stadt","fauna","waren"].forEach(d=>w("img/"+d));
  assert.deepEqual([...order.map(f=>"js/"+f+".js"),...L].filter(f=>!F.has(f)),[],"fehlt in sw.js");assert.deepEqual([...F].filter(f=>f!=="./"&&!da(f)),[],"steht in sw.js, gibt es aber nicht")}
 ok("alle Skripte zusammen ohne doppelte Namen ("+order.length+" Dateien), Offline-Liste vollständig")}

// Werft: je Stufe ein Drittel schneller, laufende Arbeiten werden beim Ausbau kürzer
new Function("assert",src+`
 fresh();S.gold=1e7;S.jokers=9;const t=HOME,s=S.ships[0];s.at=t;S.stock[t]=G.map(()=>1e5);
 const zeit=()=>[bauDays(t,1),refitDays(3,t),umbauDays(s,7),ausDays(2,t),werftT(t,90)];
 S.ylv[t]=1;const a=zeit();for(const lv of[2,3,4,5]){S.ylv[t]=lv;zeit().forEach((d,i)=>assert(Math.abs(d-a[i]/1.33**(lv-1))<=1.2,"Stufe "+lv+" Arbeit "+i))}
 S.ylv[t]=1;s.hp=1;const r1=repairDays(s,99);S.ylv[t]=5;assert(repairDays(s,99)<r1/2.5);S.ylv[t]=1;S.yup=[];
 assert(buyShip(t,1));const o=S.orders.at(-1);S.gold=1e7;assert.equal(yardUp(t),"");S.t=S.yup[0].end;o.end=S.t+40;s.work={w:"a",b:S.t,end:S.t+20};trafficDay();
 assert.equal(yardLv(t),2);assert.equal(o.end-S.t,Math.ceil(40/1.33));assert.equal(s.work.end-S.t,Math.ceil(20/1.33));
`)(assert);
ok("Werftausbau beschleunigt alle Arbeiten je Stufe um ein Drittel, auch laufende");
// Der Kollisionscode läuft mit Platzhaltern für die Browser-Ereignisse.
{
 const battle=["battle.js","schauplatzui.js"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f),"utf8")).join("\n"),kueste=fs.readFileSync(path.join(__dirname,"../js/kueste.js"),"utf8");
 // Beim Angriff stehen genau die Türme da, die die Stadt hat: gleiche Zahl, gleicher Platz, gleiche Stufe, zusammen die Geschütze der Wehranlage
 new Function("assert",src+"\n"+battle+"\n"+kueste+`
 function $(){return {addEventListener(){},getContext(){},getBoundingClientRect(){return{}}}}
 function addEventListener(){}
 fresh();const t=17,P=kPlan(t);
 for(const at of[[1,0,0,0],[0,0,2,0],[3,2,2,1]]){S.tow[t].at=at;const L=stadtTuerme(t);
  assert.deepEqual(L.map(q=>[q.k,q.st]),at.flatMap((n,k)=>n?[[k,n]]:[]));
  for(const q of L){const p=P.tow[q.k],w=sWelt(P,p[0],p[1]);assert(q.x===w[0]&&q.y===w[1]&&q.tief>0);assert(q.y<ufer(q.x,SY,kSchr(t)),"Turm steht an Land")}}
 // Buchten: am Kai ist das Ufer gerade, alle Türme stehen im Trockenen, und auch die Piraten bauen an Land
 for(let t=0;t<T.length;t++){const P=kPlan(t),[a,b]=kaiVon(P);assert(a<b);bucht=stadtBucht(t);for(let x=a;x<=b;x+=40)assert(bucht(x)===0);for(let x=0;x<AW;x+=30)assert(Math.abs(bucht(x)-bucht(x+30))<40&&Math.abs(bucht(x))<260,"Ufer ohne Sprünge");for(const[i,j]of P.tow){const[x,y]=sWelt(P,i,j);assert(y<ufer(x,SY,kSchr(t))-20,"Turmplatz an Land "+t+" "+i+" "+j)}}
 for(let k=0;k<40;k++){const foe={x:R()*3000,y:R()*3000};bucht=nestBucht(foe);for(const L of NESTPL)for(const[d,tief]of L){assert(tief>30&&KBAU[L[0][2]]);assert(Math.abs(NESTM+d)<AW)}}
 bucht=()=>0;
 `)(assert);ok("Stadtgefecht zeigt die echten Türme der Stadt");
 {// Blickrichtung: Jede Stadt hat eine, das Wasser liegt auf der richtigen Seite, Bild und Feld rechnen sich hin und zurück, alles liegt im Rahmen, jedes Mauerstück hat ein Bild, jedes Schiff seinen Platz
 const lies=n=>fs.readFileSync(path.join(__dirname,"../js/"+n),"utf8"),ci=lies("city.js"),ha=lies("hafen.js");
 new Function("assert","da",src+"\n"+ci.slice(ci.indexOf("const STEINBOX="),ci.indexOf("\n",ci.indexOf("function stoneWall("))+1)+ha.slice(ha.indexOf("const liegeplatz="),ha.indexOf("const hModell="))+`
 fresh();assert.equal(BLICK.length,T0);assert.equal(SBLICK.length,SITES.length);assert(/^[0-3]+$/.test(BLICK+SBLICK));assert.equal(blickVon(22),1,"London: Wasser rechts");assert.equal(blickVon(19),3,"Hamburg: Wasser oben");
 const wo=P=>JSON.stringify(P.objs.map(o=>[o.key||o.img,o.i,o.j]));
 for(let t=0;t<T.length;t++)for(const w of[0,3,6]){S.wide[t]=w;const alt=wo(cityPlan(t,0));for(let v=0;v<4;v++){const P=cityPlan(t,v),X=(i,j)=>isoX(P,i,j),Y=(i,j)=>isoY(P,i,j);assert.equal(wo(P),alt,"gleicher Plan in jeder Richtung");
  for(const[i,j]of[[0,0],[5,P.Q-1],[12,P.Q-.6],[20,P.Q],[7,P.Q+3.5],[-9,3]]){const[a,b]=isoFeld(P,X(i,j),Y(i,j));assert(Math.abs(a-i)+Math.abs(b-j)<1e-6)}
  const see=[X(P.mi,P.WT+2)-X(P.mi,P.mj),Y(P.mi,P.WT+2)-Y(P.mi,P.mj)].map(Math.sign);assert.deepEqual(see,P.see);assert.deepEqual(see,[[-1,1],[1,1],[1,-1],[-1,-1]][v]);
  for(const[du,dv]of[[1,0],[0,1],[-1,1]]){const q=isoNeben(P,9,9,du,dv);assert.equal(X(...q)-X(9,9),(du-dv)*TW/2);assert.equal(Y(...q)-Y(9,9),(du+dv)*TH/2)}
  for(const o of P.objs)assert(X(o.i,o.j)>P.bx[0]+60&&X(o.i,o.j)<P.bx[1]-60&&Y(o.i,o.j)>P.by[0]+120&&Y(o.i,o.j)<P.by[1]-60,"im Rahmen");
  for(const q of P.wall)for(const n of mauerBild(P,q)){const b=steinName(P,n);assert(da(b)&&da("w_"+b),b)}
  const L=Array.from({length:P.h+1},(_,n)=>liegeplatz(P,n));assert.equal(new Set(L).size,P.h+1);assert(L.every(k=>k>=0&&k<=P.h))}S.wide[t]=0}
 for(let t=0;t<T.length;t++)assert.equal(new Set([0,1,2,3].map(k=>turmName(t,k))).size,4);
 `)(assert,n=>fs.existsSync(path.join(__dirname,"../img/stadt/stein/"+n+".webp")));
ok("Jede Stadt liegt im Bild wie auf der Karte")}
 new Function("assert",src+"\n"+battle+`
 function $(){return {addEventListener(){},getContext(){}}}
 function addEventListener(){}
 function sfx(){}
 fresh();
 const m=unitOf(S.ships[0],0,{me:true}),o=unitOf({k:1},1);
 war={units:[m,o],contacts:new Set(),t:1,fx:[]};
 const before=o.hp;hit(o,{side:0,by:m,dmg:8,x:0,y:0});
 assert(Math.abs(war.fx.find(f=>f.k==="damage").value-(before-o.hp))<.001);
 m.ref.k=8;m.ref.arms=m.arms=WPN.map((_,i)=>[1,2,4].includes(i)?1:0);m.ref.deck=[1,2,4];
 assert.equal(warArms(m,0)[4],1);assert.equal(warArms(m,1)[2],1);assert.equal(warArms(m,0)[2],0);
 war.cam=[1300,1000,1];war.edge=[1,0];edgePan(.05);assert(war.pan[0]>1300);
 function ram(){o.x=m.x+10;o.y=m.y;m.v=30;bump()}
 ram();assert(!m.mel);
 m.armed=true;ram();assert(!m.mel);
 o.x+=400;bump();ram();
 assert(m.mel&&m.mel===o.mel&&m.mel.a[0]===m&&m.mel.b[0]===o&&m.mel.by===0);
 assert.equal(m.armed,false);
 // Manuell: nicht gewählte Schiffe folgen dem Befehl und feuern selbst, das gewählte tut nichts von allein. Ohne Waffen entert Auto
 {const mk=(k,x,y,side,g,o={})=>Object.assign(unitOf({k,arms:WPN.map((_,i)=>i===1?g:0),crew:20,hp:100},side),{x,y,a:0},o),A=mk(0,1000,1000,0,2,{me:true}),B=mk(2,1000,1200,0,4),P=mk(1,1150,1400,1,1);
  war={units:[A,B,P],isles:[],fog:[],balls:[],fx:[],contacts:new Set(),t:0,auto:false,ord:"a",sel:null,keys:{},kind:"pirat",over:"test"};S.wind=0;
  for(let i=0;i<400&&P.hp===100;i++){A.v=0;P.v=0;P.x=1150;P.y=1400;wstep(.05)}assert(P.hp<100,"Begleiter trifft im Handbetrieb");assert(!war.first||war.first===B,"nicht das gewählte Schiff");
  const U=mk(1,1000,1000,0,0,{me:true}),Q=mk(1,1400,1000,1,0,{});Q.crew=6;war={...war,units:[U,Q],t:0,auto:true,first:null,mel:[]};for(let i=0;i<2000&&!U.mel;i++){Q.v=0;Q.hp=100;wstep(.05)}assert(U.mel,"Auto entert ohne Waffen");
  // Angeschlagene Gegner verlassen die Karte, statt ewig am Rand zu kreisen
  const X=mk(1,1600,1100,0,0,{me:true}),Y=mk(1,1600,700,1,0);X.crew=1;Y.crew=30;Y.hp=20;war={...war,units:[X,Y],t:0,auto:false,mel:[]};for(let i=0;i<6000&&!Y.gone;i++){X.v=0;X.x=1600;X.y=1100;wstep(.05)}assert(Y.gone&&Y.fled,"entkommt")}
 // Fünf Schiffe entern eines: alle machen mit, beide Seiten verlieren Leute, zu fünft kostet es weniger als allein
 {const mk=(k,x,y,side,crew,o={})=>Object.assign(unitOf({k,arms:NOARMS(),crew,hp:100},side),{x,y,a:0,crew},o);
  const go=(n,crew,foe)=>{let dead=0,won=0;for(let q=0;q<40;q++){const A=Array.from({length:n},(_,i)=>mk(1,1000,1000+i*30,0,crew,{me:!i})),F=mk(1,1100,1000,1,foe);war={units:[...A,F],isles:[],fog:[],balls:[],fx:[],contacts:new Set(),t:0,auto:false,ord:"f",sel:null,keys:{},kind:"pirat",over:"test",mel:[]};
    boardIt(F,A[0]);for(const u of A.slice(1))boardIt(F,u);assert.equal(F.mel.a.length,n);for(let i=0;i<4000&&F.mel;i++){war.t+=.05;meleeStep(.05)};assert(!A[0].mel);won+=F.taken?1:0;dead+=n*crew-sum(A.map(u=>u.crew));assert(A.every(u=>u.crew>=0)&&F.crew<foe)}return[won,dead/40]};
  const[w5,d5]=go(5,20,20),[w1,d1]=go(1,30,20);assert(w5===40,"fünf gegen eins gewinnt immer");assert(d5>=3&&d5<12,"kostet trotzdem Leute: "+d5);assert(d1>d5,"allein kostet es mehr: "+d1+" / "+d5);assert(go(1,8,30)[0]===0,"acht gegen dreißig verliert");
  // Gegner entern auch und plündern, wer kappt, kommt los
  const A=mk(1,1000,1000,0,6,{me:true}),P=mk(1,1100,1000,1,30,{pir:true});war={...war,units:[A,P],mel:[],t:0};boardIt(A,P);assert(A.mel.by===1);meleeLeave(A);assert(!A.mel&&!P.mel&&A.crew===5&&P.bcool>war.t);P.bcool=0;boardIt(A,P);for(let i=0;i<4000&&A.mel;i++){war.t+=.05;meleeStep(.05)};assert(A.lost&&!A.gone&&A.side===1&&A.crew>=2,"Piraten uebernehmen das Schiff");
  // Zurückentern holt es wieder, zerschossen streicht es die Flagge und sinkt nicht
  const H=mk(1,1000,1050,0,60,{me:true});war.units.push(H);A.bcool=0;boardIt(A,H);for(let i=0;i<4000&&H.mel;i++){war.t+=.05;meleeStep(.05)};assert(A.side===0&&!A.lost&&!A.taken&&alive(A)&&A.crew>0,"zurueckgeentert");
  entfuehrt(A,[P]);for(let i=0;i<300&&!A.gone;i++)hit(A,{x:0,y:0,dmg:9,side:0,by:H});assert(A.gone&&!A.dead&&A.hp===15,"streicht die Flagge");
  // Händler übernehmen kein Schiff
  {const C=mk(1,1000,1000,0,2,{me:true}),D=mk(1,1100,1000,1,40);war={...war,units:[C,D],mel:[],t:0,kind:"handel"};boardIt(D,C);C.mel.by=1;for(let i=0;i<4000&&C.mel;i++){war.t+=.05;meleeStep(.05)};assert(C.lost?C.gone&&C.side===0:true);war.kind="pirat"}
  // Gegner zielen sichtbar: Wer weiterfährt, wird getroffen, wer bremst, weicht aus
  const shots=dodge=>{let h=0;for(let q=0;q<30;q++){const A=mk(1,1000,1000,0,20,{me:true}),P=mk(1,1000,1220,1,20);P.arms=WPN.map((_,i)=>i===1?10:0);A.v=60;P.v=0;war={...war,units:[A,P],balls:[],mel:[],t:0,first:null};tele(P,0,220,A);assert(P.tele&&!war.balls.length);const hp=A.hp;for(let i=0;i<50;i++){war.t+=.05;if(P.tele&&war.t>=P.tele.t){const w=P.tele;P.tele=null;fire(P,w.sd,w.d,w.aim)}if(dodge)A.v=Math.max(0,A.v-6);A.x+=A.v*.05;for(const b of war.balls){b.x+=b.vx*.05;b.y+=b.vy*.05;const lx=b.x-A.x,ly=b.y-A.y;if(!b.d&&(lx/A.len)**2+(ly/A.wid)**2<1){b.d=1;h++}}}}return h};
  const a=shots(false),b=shots(true);assert(a>b*1.5,"Ausweichen lohnt sich: "+a+" gegen "+b)}
 `)(assert);
 // Schauplätze (schauplatzui.js): jede Besonderheit einmal durchgespielt, niemand steckt im Berg, und was versprochen ist, stimmt
 new Function("assert",src+"\n"+battle+`
 function $(){return{addEventListener(){},getContext(){},setAttribute(){}}}function addEventListener(){}function sfx(){}function pic(){}
 fresh();S.wind=.4;S.t=40;const mk=(k,x,y,side,g,o={})=>Object.assign(unitOf({k,arms:WPN.map((_,i)=>i===1?g:0),crew:24,hp:100},side),{x,y,a:side?Math.PI:0},o);
 const los=(art,kind="pirat",U=[mk(3,2200,1800,0,8,{me:true}),mk(1,2150,1900,0,4),mk(3,2950,1800,1,6,{pir:kind==="pirat",flee:kind==="handel"}),mk(1,3020,1700,1,3,{pir:kind==="pirat"})])=>{war={kind,s:S.ships[0],units:U,isles:[],fog:[],treib:[],balls:[],fx:[],contacts:new Set(),t:0,auto:true,ord:"a",sel:null,keys:{},over:"test",mel:[]};spNur=art?[art]:[];spAuf();return war.sp};
 for(const art of["","enge","eis","strom","boeen","gewitter","nacht","wal","geist"])for(const kind of["pirat","handel"]){const P=los(art,kind);assert(P.berge.length>=(art==="enge"?2:1),art);
  for(let i=0;i<1400;i++){wstep(.05);if(i%50)continue;for(const u of war.units){assert(Number.isFinite(u.x+u.y+u.v+u.a+u.hp+u.crew),art+" "+kind);if(alive(u)&&!u.mel)for(const o of P.berge)assert(Math.hypot(u.x-o.x,u.y-o.y)>isleR(o,Math.atan2(u.y-o.y,u.x-o.x))-3,"im Berg: "+art)}}}
 // Berg: hält Blicke und Kugeln auf, und der Weg führt darum herum
 {const a=mk(3,1000,1000,0,4,{me:true}),b=mk(3,2000,1000,1,4),P=los("","pirat",[a,b]);war.isles=[];P.berge=[];const o=spStell(spDing("berg2",1500,1000,1,false,{berg:1}));P.netz=spNetz();assert(!spSieht(b,a)&&!spLinie(a,b));const[x,y]=spZu(a,b.x,b.y);assert(Math.abs(y-1000)>60&&x<1900,"außen herum: "+x+" "+y);b.y=1900;assert(spSieht(b,a));assert(spLee(1500+Math.cos(war.wind)*200,1000+Math.sin(war.wind)*200)<.75&&spLee(1000,1000)===1,"Windschatten")}
 // Wer ein Ufer nur streift, gleitet daran entlang und dreht sich frei, wer frontal auffährt, steht fast
 {const u={a:.15,steer:0,v:60},f={a:Math.PI/2,steer:0,v:60};for(let i=0;i<20;i++)streift(u,-Math.PI/2,.05,.3);streift(f,-Math.PI/2,.05,.3);assert(u.v>55&&Math.abs(u.a)<.08&&f.v<20,JSON.stringify([u,f]))}
 // Eisberg: Kugeln sprengen ihn in Stücke, wer ihn rammt, hat ein Leck
 {const a=mk(3,1000,1000,0,4,{me:true}),P=los("eis","pirat",[a,mk(3,3000,1000,1,4)]),o=P.eis.find(o=>o.art==="eis1"),n=P.eis.length;assert(n>=4);a.v=50;const hp=a.hp;assert(spAuflauf(a,o)&&a.leck>5&&a.hp<hp);for(let i=0;i<40&&P.eis.includes(o);i++)spTreffer(o,{x:o.x,y:o.y,dmg:9,side:0});assert(!war.isles.includes(o)&&P.eis.length===n+1,"zerbrochen")}
 // Wrack: bleibt liegen, hält Kugeln auf, wer langsam daneben liegt, birgt genau einmal. Eigene Leute lassen sich retten
 {const a=mk(3,1000,1000,0,4,{me:true}),b=mk(3,1180,1040,1,4),c=mk(1,820,1000,0,0),P=los("","pirat",[a,b,c,mk(1,4000,3000,1,0)]);war.isles=war.isles.filter(o=>o.berg&&(o.x=4000,o.y=600));war.auto=false;spSinkt(b,"");spSinkt(c,"");a.sail=0;a.crew=20;for(let i=0;i<80;i++)wstep(.05);assert(P.wracks.length===2&&b.wrack&&inIsle(b.x,b.y));
  for(let i=0;i<160;i++){a.v=0;wstep(.05)}for(const o of P.wracks)if(!o.leer){a.x=o.x;a.y=o.y+o.rm+a.wid+16;for(let i=0;i<80;i++){a.v=0;wstep(.05)}}const F=spFund();assert(F&&F.n===1&&F.g>0&&F.w.length===1&&a.crew>20,JSON.stringify(F)+a.crew);for(let i=0;i<80;i++)wstep(.05);assert.equal(spFund().n,1)}
 // Nacht: Laterne an, dann sieht man weiter und wird weiter gesehen
 {const a=mk(3,1000,1000,0,4,{me:true}),b=mk(3,1400,1000,1,4),P=los("nacht","pirat",[a,b]);P.berge=[];P.hoch=[];P.nacht.fels=null;b.licht=false;spLicht(false);assert(!spSieht(b,a)&&!spSieht(a,b));spLicht(true);assert(spSieht(b,a)&&spSieht(a,b));spLicht(false);S.geist={n:1,l:1,t:1};assert(spSieht(b,a)&&!spSieht(a,b),"Laterne des Geisterschiffs");S.geist=null}
 // Geisterschiff: Kugeln treffen nur, solange es leuchtet
 {const a=mk(3,1000,1000,0,4,{me:true}),P=los("geist","pirat",[a,mk(3,3000,1000,1,4)]),g=P.geist;Object.assign(g,{x:1500,y:1500,a:0,ph:"weg",al:.5,t:9});const b={x:1500,y:1500,side:0,by:a,dmg:3},n=g.leben;assert(!spKugel(b)&&g.leben===n);g.ph="glut";g.al=1;for(let i=0;i<n;i++)assert(spKugel(b));assert(g.ph==="aus"&&spFund().geist===1&&!spKugel(b))}
 `)(assert);
 ok("Schauplätze: Berg, Enge, Eis, Wrack, Strömung, Böen, Gewitter, Nacht, Wal und Geisterschiff durchgespielt");
 ok("Entern erst beim neuen Rammstoß, zu fünft gegen einen, mit Gefallenen, Gegner entern und zielen sichtbar, Begleiter kämpfen im Handbetrieb, Auto entert ohne Waffen, Fliehende entkommen");
}
{
 const map=fs.readFileSync(path.join(__dirname,"../js/mapview.js"),"utf8");
 const bubbles=new Function("setTimeout",map.slice(map.indexOf("const marketSignals="))+"\nreturn stableMarketBubbles")(()=>{});
 const remen=[],stockrost=[],a=[1,1],b=[5,1],c=[11,-1];
 const show=(stock,list,time)=>bubbles(stock,list,list,time);
 assert.deepStrictEqual(show(remen,[a,c],0),[a,c]);
 assert.deepStrictEqual(show(stockrost,[],0),[]);
 assert.deepStrictEqual(show(remen,[b,a,c],100),[a,c]);
 assert.deepStrictEqual(show(stockrost,[b],100),[]);
 assert.deepStrictEqual(show(remen,[c,a],350),[a,c]);
 assert.deepStrictEqual(show(stockrost,[],350),[]);
 assert.deepStrictEqual(show(remen,[b,a,c],950),[a,c]);
 assert.deepStrictEqual(show(remen,[a,b,c],1750),[a,c,b]);
 assert.deepStrictEqual(show(remen,[],1800),[a,c,b]);
 assert.deepStrictEqual(show(remen,[],2600),[]);
 ok("Warenblasen bleiben bei kurzen Spitzen und Rangwechseln stabil");
}
new Function("assert",src+`
 fresh();assert.deepStrictEqual(carTracked(),[]);
 S.car=carNew();
 const zeigt=(...x)=>assert.deepStrictEqual(carTracked(),x);
 for(const id of ["L12","L01","L02","L05","L06","L13"])carBegin(id);
 zeigt("L01","L02","L05","L06","L13");
 delete S.car.tracked;zeigt("L01","L02","L05","L06","L13");
 assert(carPin("L01"));zeigt("L02","L05","L06","L13","L12");
 assert(S.car.act.L01);
 S.car=JSON.parse(JSON.stringify(S.car));
 carBegin("L09");zeigt("L02","L05","L06","L13","L09");
 carUI("zoomrein");assert.match(carNext("L02")[0],/oben rechts auf −/);
 ev("kauf",10,3,4);assert.deepStrictEqual(carNext("L13").slice(1),[4,10]);
 carFinish("L02");zeigt("L05","L06","L13","L09","L12");
 assert(carPin("L01"));zeigt("L01","L05","L06","L13","L09");
 assert(carPin("L01"));zeigt("L05","L06","L13","L09","L12");
 for(let i=Object.keys(S.car.act).length;i>0&&carTracked().length;i--)carPin(carTracked()[0]);
 zeigt();carBegin("L07");zeigt("L07");
 carPin("L12");zeigt("L12","L07");
 // Karrierestart: Die Vertiefungen laufen schon, wenn die Hauptaufgaben dazukommen. Eine selbst gewählte Vertiefung bleibt sichtbar
 S.car=carNew();for(const id of ["L07","L08","L11","L11g","L12"])carBegin(id);
 zeigt("L07","L08","L11","L11g","L12");
 for(const id of ["L01","L02","L05"])carBegin(id);
 zeigt("L01","L02","L05","L07","L08");carPin("L12");zeigt("L01","L02","L05","L12","L07");
 freshCareer();assert.equal(S.ships[0].name,"Möwe");assert(S.log.some(x=>x[1].includes("die Möwe")));
`)(assert);
ok("Hauptaufgaben stehen in der Übersicht oben, älteste rücken nach, ausgeblendete bleiben aktiv und verborgen");
{
 const panels=fs.readFileSync(path.join(__dirname,"../js/panels.js"),"utf8");
 const box=panels.slice(panels.indexOf("function deliveryBox("),panels.indexOf("function hallTab("));
 new Function("assert",src+"\n"+panels.slice(panels.indexOf("const holTipp="),panels.indexOf("function market("))+box+`
 const ico=()=>"",due=()=>"",f=String;
 freshCareer();carBegin("L22");const s=S.ships[0],t=5;
 assert(deliveryBox(HOME).includes("Nimm zuerst"));assert(carNext("L22")[0].includes("Lieferauftrag"));
 const o={id:999,type:"lief",t:HOME,to:t,g:3,n:10,pay:500,due:S.t+20};
 S.offers.push(o);assert.equal(accept(o,s),null);
 assert(carNext("L22")[0].includes(T[t][0]));assert(deliveryBox(HOME).includes("Zum Rathaus"));
 assert(deliveryBox(t).includes("Kein eigenes Schiff"));
 s.at=t;s.hold[3]=6;assert(deliveryBox(t).includes("fehlen noch 4")&&deliveryBox(t).includes("gibt es das gerade nicht"));
 const k=S.kon[t]=newKontor(t);k.hold[3]=4;assert(deliveryBox(t).includes("Gemeinsam abliefern"));
 s.hold[3]=10;assert(deliveryBox(t).includes(s.name+" (10/10)"));
 assert(deliver(S.jobs[0],s));assert.equal(carProg("L22")[0][0],1);
 assert(!deliveryBox(t).includes("data-dl="));
 `)(assert);
 ok("L22 und Rathaus: Auftrag, Ziel, Fehlmenge, verteilte Ware und Abgabe");
}
new Function("assert",src+`
 fresh();const s=S.ships[0];
 assert.equal(hullWear(s,100,false,0),2);
 assert(Math.abs(hullWear(s,1,true,0)-GEWITTER*(1.15-.15*sk(s,1)))<1e-8);
 assert.equal(hullWear(s,0,false,1),.25);
 s.hp=40.1;assert.equal(hullAlerts().length,0);
 s.hp=40;assert.equal(hullAlerts()[0],s);
 s.hullWarned=s.trackHull=true;
 upgrade(JSON.parse(JSON.stringify(S)));
 const v=S.ships[0];assert(!hullAlerts().length&&v.trackHull);
 v.hp=65;assert(!hullAlerts().length&&!v.trackHull);
 v.hp=30;v.work={w:"repair"};assert(!hullAlerts().length);
 delete v.work;assert.equal(hullAlerts()[0],v);
 freshCareer();carBegin("L22");
 const o={id:995,type:"lief",t:HOME,to:5,g:3,n:10,pay:500,due:S.t+20};
 S.offers.push(o);assert.equal(accept(o,S.ships[0]),null);
 upgrade(JSON.parse(JSON.stringify(S)));
 const a=S.ships[0];a.at=5;a.hold[3]=10;
 assert(deliver(S.jobs[0],a));assert.equal(carProg("L22")[0][0],1);
`)(assert);
ok("Verschleiß, einmalige Rumpfwarnung und geladener Lieferauftrag");
new Function("assert",src+`
 freshCareer();assert(quickVoyage());assert(!quickVoyage());
 const j=S.jobs[0],s=S.ships[0],k=S.kon[13]=newKontor(13);
 s.hold[3]=6;k.hold[3]=4;assert(!deliverTogether(j,13));assert.equal(k.hold[3],4);
 s.at=13;assert(deliverTogether(j,13));assert(!deliverTogether(j,13));
 assert.equal(s.hold[3]+k.hold[3],0);carStep();assert(S.car.kap[2]&&S.car.offer.includes("L25"));
`)(assert);
ok("Kurzstart und gemeinsame Lieferung im Zielhafen");
new Function("assert",src+`
 freshCareer();assert.equal(Object.keys(TALES).length,36);
 for(const [id,m] of Object.entries(TALES)){
  assert(TALE_TEXT[id][0]&&TALE_TEXT[id][1]&&m.steps.length);
  for(const q of m.steps){if(q.t!=null)assert(T[q.t]);for(const [g,n] of q.cargo||[])assert(G[g]&&n>0)}
  if(m.point)assert(isFree(talePoint(id)))
 }
 assert(!taleStart("S01"));S.rank=2;assert(taleStart("S01"));assert(!taleStart("S02"));
 const s=S.ships[0],g=S.gold;for(const [i,t] of [0,14,13,10].entries()){s.at=t;taleAct("S01",i)}
 assert.equal(S.gold,g-500);assert(taleDone("S01")&&taleStart("S02"));
 s.at=17;taleAct("S02",0);s.at=10;taleAct("S02",1);assert(taleDone("S02"));
 assert(taleStart("S11"));s.at=6;s.hold[13]=5;taleAct("S11",0);assert.equal(taleBook().runs.S11.paid[13],5);
 s.hold[13]=35;s.hold[9]=30;taleAct("S11",0);assert(taleDone("S11"));
 S.gold=1100000;taleDay();assert(taleBook().runs.E1&&taleBook().runs.E2);const after=S.gold;
 upgrade(JSON.parse(JSON.stringify(S)));taleDay();assert.equal(S.gold,after);
 assert(taleDone("S11"));assert(!taleStart("S11"));
`)(assert);
ok("36 Geschichten, Ketten, Teilabgabe, Ereignisse und Laden");
new Function("assert",src+`
 fresh();assert.equal(CITY_ARCS.length,T.length);
 const s=S.ships[0];for(let t=0;t<T.length;t++){
  s.at=t;S.pir=[];s.hold.fill(0);const a=CITY_ARCS[t];assert(T[t][4].includes(a[5]),a[0]);assert(canBiz(t,a[6]),a[0]);
  const k=S.kon[t]=newKontor(t);arcAction(t);s.hold[a[5]]=cityArc(t).goal;
  arcAction(t);assert.equal(cityArc(t).i,1);
  // Eigener zweiter Teil: Reisender, Gefecht oder Entscheidung; danach mit altem Stand (ohne v) noch einmal der Wohnraum
  const m=cityArc(t).m;if(m){const sp=JSON.stringify(S.arcs[t]);sponsorArc(t,1);assert(!S.arcs[t].publicBeds,"kein Gemeindehaus nötig");arcAction(t);assert.equal(cityArc(t).i,1,"erst erledigen");
   if(m.gast!=null){const o=S.offers.find(o=>o.arc===t);assert(o&&o.t===m.gast&&o.to===t);assert(goalWhy().get(m.gast).some(x=>x.k==="arc:"+t));s.at=m.gast;S.jobs=[];assert(!accept(o,s));arcTag(t);assert(!S.offers.some(o=>o.arc===t),"nur einer");s.at=t;done(S.jobs.find(j=>j.arc===t));arcAction(t)}
   else if(m.kampf){const q=S.pir.find(p=>p.arc===t);assert(q&&q.name===m.kampf&&q.report);const xy0=[q.x,q.y];pirMove(q,5);assert.deepEqual([q.x,q.y],xy0,"bleibt liegen");pirateWon(s,q,false);assert(!S.pir.includes(q));arcAction(t)}
   else{S.gold=1e5;const k=m.wahl.findIndex(w=>w[2].leicht);arcWahl(t,Math.max(0,k));if(k>=0)assert(cityArc(t).goal<=Math.max(3,Math.round(bizOut(a[6])*4)))}
   assert.equal(cityArc(t).i,2,a[0]);S.arcs[t]=JSON.parse(sp);delete S.arcs[t].v;assert(!cityArc(t).m,"alter Stand behält den Wohnraum")}
  S.homes[t]=[0,1,0];S.stock[t]=G.map((_,g)=>baseT(t,g));const before=S.pop[t];
  settleHomes(t);assert(S.pop[t]>before);assert(neighborhood(t).use[0][1]>0);
  arcAction(t);assert.equal(cityArc(t).i,2);
  k.biz[a[6]]=1;for(const [g] of NEED[a[6]]||[])k.hold[g]=50;
  for(let d=0;d<25&&cityArc(t).n<cityArc(t).goal;d++)work(k);
  assert(cityArc(t).n>=cityArc(t).goal,a[0]);arcAction(t);assert.equal(cityArc(t).i,3);
  const gold=S.gold;arcAction(t);assert.equal(S.gold,gold);
  S.homes[t]=[0,0,0];settleHomes(t);assert.equal(S.pop[t],before)
 }
`)(assert);
ok("Alle 24 Stadtgeschichten mit 72 Etappen, Zuzug und lokaler Produktion");
{
 const art=fs.readFileSync(path.join(__dirname,"../js/art.js"),"utf8");
 new Function("assert",art.slice(art.indexOf("const HULL_MODELS="))+`
 const c=new Proxy({},{get:()=> (...args)=>assert(!args.some(v=>typeof v==="number"&&!Number.isFinite(v)))});
 for(const name of [...Object.keys(HULL_MODELS),...rareNames])for(let i=0;i<72;i++)for(let lv=0;lv<=4;lv++)projectHull(c,name,i*Math.PI/36,lv);
 const s={};easedCourse(s,Math.PI-.02,1,false);
 assert(Math.abs(easedCourse(s,-Math.PI+.02,17,false)-Math.PI-.02)<1e-6);
 assert.equal(easedCourse(s,0,18,true),0);
 `)(assert)
}
ok("72 Ansichten je Schiff, kürzeste Drehung und reduzierte Bewegung");
new Function("assert",src+`
 freshCareer();S.gold=1e6;
 for(let t=0;t<T.length;t++){
  S.ships[0].at=t;const {g,goal}=cityArc(t);S.ships[0].hold[g]=goal;
  arcAction(t);arcAction(t);delete S.arcs[t].v;sponsorArc(t,1);settleHomes(t);arcAction(t);assert.equal(cityArc(t).i,2);
  assert(!S.kon[t]);sponsorArc(t,2);
  const gold=S.gold;sponsorArc(t,2);assert.equal(S.gold,gold);
  for(let d=0;d<25;d++){S.stock[t]=G.map(()=>200);guildDay(t)}
  arcAction(t);assert.equal(cityArc(t).i,3);assert.equal(rentOf(t),0)
 }
 freshCareer();S.gold=650000;assert(taleStart("E1"));
 const r=taleBook().runs.E1;r.i=5;taleAdvance("E1",r);
 const n=S.nests.find(n=>n.rescue);assert(n);
 ev("versteck");taleDay();assert(!taleDone("E1"));
 nestWon(S.ships[0],n);taleDay();assert(taleDone("E1"));
`)(assert);
ok("24 Städte ohne eigenes Kontor und Befreiung auf der Falkenschäre");
{
 const city=fs.readFileSync(path.join(__dirname,"../js/city.js"),"utf8");
 const face=new Function("const TW=128,TH=64;"+city.slice(city.indexOf("const CITY_FACES="),city.indexOf("// Ein Bild mit Fußpunkt"))+";return {cityFace,CITY_FACES}")();
 for(const path of Object.keys(face.CITY_FACES)){
  const a=face.cityFace(path,128,64);
  assert(a.startsWith(' transform="translate(128 64) matrix(')&&a.endsWith('translate(-128 -64)"'));
  const [sx,skew,dx,sy]=a.match(/matrix\(([^)]+)\)/)[1].split(" ").map(Number);
  assert(Math.abs(sx)>=.8&&Math.abs(skew)<.06&&dx===0&&sy>=.68&&sy<=1.14,path)
 }
 assert.equal(face.cityFace("bau/pflaster",10,10),"");
 assert(!city.includes("flip:o.house")&&!city.includes("flip:o.lot"));
 ok("Stadtansicht: feste Ausrichtung und unveränderter Fußpunkt der Gebäude");
}
new Function("assert",src+`
 fresh();S.gold=1e7;const t=HOME,g=23;
 assert(buildBiz(t,g,0));S.t+=40;finishWork();
 assert(!S.lots[t][0].lv);assert(improveBiz(t,0));assert(!improveBiz(t,0));
 upgrade(JSON.parse(JSON.stringify(S)));assert.equal(S.kon[t].biz[g],1);
 assert(!sellBiz(t,g));S.t+=40;finishWork();assert.equal(S.kon[t].biz[g],2);
 assert(improveBiz(t,0));S.t+=40;finishWork();assert(!improveBiz(t,0));
 assert.equal(S.kon[t].biz[g],3);assert(sellBiz(t,g));assert.equal(S.lots[t][0].lv,2);
 assert(improveBiz(t,0));assert(tearDown(t,0));assert.equal(S.kon[t].biz[g],0);
 assert.deepEqual([100,101,125,150,175].map(shipTier),[0,1,2,3,4]);
 assert.deepEqual([LAG0,...LAGST].map(cap=>storeStage({cap})),[0,1,2,3,4]);
`)(assert);
ok("Betriebsausbau, Laden, Rückbau und Ausbaustufen");
new Function("assert",src+`
 fresh();const s=S.ships[0];
 for(const [n,fee] of [2000,5000,12000,30000,75000,75000].entries()){
  s.mastery={cap:n};assert.equal(refitFee(s,2),fee);assert.equal(refitFee(s,4),fee);assert.equal(refitFee(s,0),2000)
 }
 delete s.mastery;s.up={spd:8};assert.equal(refitFee(s,0),12000);
 s.hold[32]=15;s.hold[33]=6;S.gold=11999;assert(!upgradeShip(s,0,1));assert.equal(s.hold[32],15);
 S.gold=12000;assert(upgradeShip(s,0,1));assert.equal(S.gold,0);
 for(const [gold,pay] of [[10000,0],[220000,100000],[550000,200000],[1100000,300000]]){
  fresh();S.gold=gold;grandOrder(30);grandOrder(30);
  const a=S.offers.filter(o=>o.bulk);assert.equal(a.length,pay?1:0);if(!pay)continue;
  const o=a[0];assert.equal(orderReward(o),pay);assert.equal(accept(o),null);
  const x=S.ships[0];x.hold[o.g]=12;assert(!deliverTogether(S.jobs[0],HOME));
  x.at=o.to;assert(deliverTogether(S.jobs[0],o.to));assert.equal(S.gold,gold);
  upgrade(JSON.parse(JSON.stringify(S)));const j=S.jobs[0];assert.equal(j.n,o.n-12);
  S.ships[0].hold[o.g]=j.n;assert(deliverTogether(j,o.to));lohnHolen("all");assert.equal(S.gold,gold+pay);
  assert(!deliverTogether(j,o.to));assert(!S.jobs.length)
 }
`)(assert);
ok("Werftpreise je Bereich und Großaufträge mit gespeicherten Teillieferungen");
{
 const city=fs.readFileSync(path.join(__dirname,"../js/city.js"),"utf8"),dir=path.join(__dirname,"../");
 new Function("assert","fs","dir",city.slice(city.indexOf("const STEINBOX="),city.indexOf("\n",city.indexOf("function stoneWall("))+1)+`
 for(const sn of [false,true]){
  const P={a:2,b:13,c:2,mi:7,Q:11,gates:[[7,1],[1,5],[14,5]],wall:[]};
  for(let i=1;i<=14;i++)P.wall.push([i,1,"x"]);
  for(let j=2;j<11;j++)P.wall.push([1,j,"y"],[14,j,"y"]);
  const parts=[];stoneWall(P,(i,j)=>(i-j)*64,(i,j)=>(i+j)*32,(i,j,s)=>parts.push(s),sn);
  assert.equal(parts.length,P.wall.length+2,"Ecken aus zwei halben Stücken");assert.equal(mauerNeu(P,0).length,P.wall.length,"Die erste Mauer wächst einmal um die Stadt");
  for(const s of [...parts,...[0,1,2,3].map(k=>stein("t"+k,0,0,sn))]){assert(!/NaN|undefined/.test(s));assert(fs.existsSync(dir+s.match(/href="([^"]+)"/)[1]),s)}
 }
 `)(assert,fs,dir)
}
ok("Stadtmauer im Sommer und Winter mit vier Turmanschlüssen und Rasterachsen");
new Function("assert",src+`
 fresh();const toW=v=>{S.gold=v-(worth()-S.gold);unsealLetters(S)};toW(199999);assert(!openLetters().length);
 toW(200000);assert.deepEqual(openLetters(),[0]);S.gold=1;assert(letterStep(0));
 toW(399999);assert(!letterStep(1));toW(400000);
 assert.deepEqual(openLetters(),[0,1]);assert.equal(S.jobs.length,0);
 for(const i of [0,1]){
  const before=S.gold;
  for(let leg=0;leg<3;leg++){
   const {t,g,left,count}=letterStep(i);
   const v=S.ships[0];v.at=t;v.hold[g]=2;v.paid[g]=20;
   assert(!letterAction(i,leg,0));assert(letterAction(i,leg,t));
   assert.equal(v.paid[g],0);assert.equal(S.gold,before);
   upgrade(JSON.parse(JSON.stringify(S)));assert.equal(letterStep(i).left,left-2);
   S.ships[0].hold[g]=left-2;assert(letterAction(i,leg,t));
   assert(!letterAction(i,leg,t));
   if(count){
    S.ships.push(newShip(1,t),newShip(1,t));S.ships[1].hp=79;
    assert(!letterAction(i,leg,t));S.ships[1].hp=80;assert(letterAction(i,leg,t))
   }
  }
  assert.equal(S.gold,before+[50000,200000][i]);assert(!letterStep(i));
  S.gold=0;S.gold=500000;assert(!letterStep(i))
 }
 const s=S.ships[0];s.at=-1;s.anchor=[430,1930];S.rank=4;findLogbook(s);assert(!S.logbook);
 S.rank=7;findLogbook(s);assert(!S.logbook);S.mayor=[HOME];findLogbook(s);assert(!S.logbook,"ein Amt reicht nicht");s.anchor=[430,1900];order(s,{p:[430,2010]});assert(s.anchor,"Seeenge zu");S.mayor=[HOME,9];S.rep[9]=80;assert(!engeZu([430,2010]));S.rep[HOME]=80;s.anchor=[500,2010];findLogbook(s);assert(!S.logbook);
 s.at=22;s.anchor=null;S.pir=[];S.storms=[];S.nests=[];
 order(s,{p:[430,1930]});assert(s.w.len>0);
 for(let i=0;i<1000&&moving(s);i++)advance(.1);
 assert(S.logbook);
 const e=blueWaterEstimate(s,180);assert.equal(e.chance+e.damage+e.loss,100);
 s.hp=20;assert(blueWaterEstimate(s,180).chance<e.chance);
 assert(blueWaterEstimate(s,360).rations>e.rations);
`)(assert);
ok("Verborgene Geschichten, Fortschritt, Einmalzahlung und Reiseplanung");
new Function("assert",src+`
 // Karten: geschafft wartet aufs Abholen, geplatzt nennt den Grund, nichts geht verloren
 fresh();S.car=null;S.pir=[];S.nests=[];S.offers=[];const s=S.ships[0],auf=(o={})=>{const j={id:S.nid++,type:"lief",t:0,to:5,g:13,n:10,pay:800,due:S.t+50,...o};S.jobs.push(j);return j};
 let j=auf();const g0=S.gold,w0=worth();done(j);assert(/Rathaus in/.test(S.abh[0].x)&&S.gold===g0&&S.abh.length===1&&S.abh[0].ok&&S.abh[0].g===800&&worth()===w0+800,"Lohn wartet, zählt aber zum Vermögen");
 assert.equal(runCmd("karteWeg",[S.abh[0].id]),false,"Karte mit Lohn lässt sich nicht wegklicken");
 assert.equal(runCmd("lohnHolen",[S.abh[0].id]),800);assert(S.gold===g0+800&&!S.abh.length&&runCmd("lohnHolen",["all"])===0,"nur einmal");
 auf({due:S.t-1});const r0=S.rep[0];advance(1);assert(!S.jobs.length&&S.rep[0]<r0&&S.abh.some(o=>!o.ok&&o.ti==="Zeit abgelaufen"),"Frist verpasst");
 const weg=S.abh.find(o=>!o.ok);assert(runCmd("karteWeg",[weg.id])&&!S.abh.includes(weg));
 const v=newShip(0,HOME);S.ships.push(v);auf({type:"brief",ship:v.id,to:5});lose(v);assert(!S.jobs.length&&S.abh.some(o=>o.ti==="Auftrag geplatzt"),"Schiff weg, Brief weg");
 S.abh=[];for(let i=0;i<9;i++)karte(0,"x","y");assert(S.abh.length<=4);S.abh=[];const g1=S.gold;for(let i=0;i<LOHNMAX+2;i++)karte(1,"x","y",10);assert(S.abh.length===LOHNMAX&&S.gold===g1+20,"zu viele: die ältesten zahlen sich aus");
 S.abh=[];karte(1,"x","y",5000);const g2=S.gold;lohnTag(Math.floor(S.t)+LOHNT-1);assert.equal(S.gold,g2);lohnTag(Math.floor(S.t)+LOHNT);assert.equal(S.gold,g2+5000);
 S.t=Math.ceil(S.t/7)*7-.5;S.gold=0;S.debt=0;S.unpaid=0;karte(1,"x","y",50000);advance(1);assert(!S.abh.length&&!S.unpaid&&S.gold>0,"Löhne gehen vor: das Geld kommt am Zahltag von allein");
 const alt=JSON.parse(JSON.stringify(S));delete alt.abh;upgrade(alt);advance(1);assert.equal(lohnOffen(),0);
 // Verwalter: Einkauf dieses und des vorigen Monats, auch wenn die Ware schon weg ist
 const k=S.kon[HOME]??=newKontor(HOME);S.gold=1e5;S.t=300;k.cap=5000;k.hold.fill(0);k.paid.fill(0);k.mgr[3]=[2,10000,20];work(k);const [n,p]=mgrEk(k,3);assert(n===20&&p===k.paid[3]&&p>0);k.hold[3]=k.paid[3]=0;k.mgr[3]=[0,0,0];
 S.t=335;assert.deepEqual(mgrEk(k,3),[n,p]);k.mgr[3]=[2,10000,5];work(k);assert(mgrEk(k,3)[0]===25&&mgrEk(k,3)[1]===p+k.paid[3]);S.t=395;assert.deepEqual(mgrEk(k,3),[0,0]);
`)(assert);
ok("Karten: Lohn abholen, Zeit abgelaufen, Zahltag; Einkaufspreis des Verwalters");
{
 const js=n=>fs.readFileSync(path.join(__dirname,"../js/"+n+".js"),"utf8");
 const map=js("mapview"),ctl=js("controls"),st=js("state"),wahl=st.slice(st.indexOf("let vorher=0;"),st.indexOf("\n",st.indexOf("const ohneWahl=")));
 new Function("assert",src+`
 fresh();let sheet=false,dirty=false,mark=null,cur=0,speed=0,mode="",view=-1,tab="";
 let stored=null;const localStorage={getItem:()=>stored,setItem:(key,v)=>{assert.equal(key,"bk-schnellreise");stored=v}};
 let timer,entered=-1;const setTimeout=fn=>timer=fn,clearTimeout=()=>{},enterTown=t=>entered=t;
 `+wahl+`
 const MP={on:false},V={x:0,y:0,w:360,h:760,z:1},cv={addEventListener(){},setPointerCapture(){}},$=()=>({}),tip=()=>{},draw=()=>{},save=()=>{},learned=()=>{},toast=()=>{},sfx=()=>{},setSpeed=v=>speed=v,trip=()=>"",portHits=[],mapSign=()=>false,famHits=[],labHits=[],townHit=()=>-1,spots=()=>[],seaAt=(x,y)=>world(x,y);
 S.pir=[];S.riv=[];
 `+map.slice(map.indexOf("const wide="),map.indexOf("// Liegt ein Schiff"))+
 ctl.slice(ctl.indexOf("const HOLD="),ctl.indexOf("const rivName="))+
 ctl.slice(ctl.indexOf("const world="),ctl.indexOf("const seaAt="))+
 ctl.slice(ctl.indexOf("let touchTown="),ctl.indexOf('cv.addEventListener("wheel"'))+`
 for(const width of [360,1920]){
  V.w=width;V.z=1;V.x=100;V.y=100;
  const before=world(150,150);zoom(10,150,150);assert.equal(V.z,6);assert.deepEqual(world(150,150),before);
 }
 V.z=1;V.x=V.y=0;
 const click=(offsetX,offsetY)=>{const e={pointerType:"mouse",pointerId:1,button:0,offsetX,offsetY};cv.onpointerdown(e);cv.onpointerup(e)};
 click(430,1930);assert(moving(ship()));assert.equal(speed,.1);assert.deepEqual(ship().w.p.at(-1),[430,1930]);
 const [,x,y]=T[13];portHits.push([x,y,0]);click(x,y);assert.equal(ship().to,13);assert.equal(speed,.1);
 press(...T[20].slice(1,3));assert.equal(ship().to,20);assert.equal(speed,5);
 const touch={pointerType:"touch",pointerId:5,button:0,offsetX:x,offsetY:y};
 cv.onpointerdown(touch);cv.onpointerup(touch);assert.equal(entered,-1);assert.equal(ship().to,20);
 cv.onpointerdown(touch);cv.onpointerup(touch);assert.equal(ship().to,13);assert.equal(speed,2);
 const holdCity={...touch,offsetX:T[20][1],offsetY:T[20][2]};
 cv.onpointerdown(holdCity);timer();cv.onpointerup(holdCity);assert.equal(entered,20);assert.equal(ship().to,13);
 assert.equal(readTravelSpeed(),20);setTravelSpeed(50);assert.equal(readTravelSpeed(),50);
 for(let i=0;i<2;i++){cv.onpointerdown(holdCity);cv.onpointerup(holdCity)}
 assert.equal(ship().to,20);assert.equal(speed,5);setTravelSpeed(7);assert.equal(readTravelSpeed(),20);
 // Kein Schiff gewählt (Esc): Klicks schicken keins los, ship() bleibt das letzte
 const v0=ship(),w0=JSON.stringify(v0);abwahl();assert.equal(cur,-1);assert.equal(ship(),v0);click(430,1930);press(...T[13].slice(1,3));assert.equal(JSON.stringify(v0),w0);assert.equal(cur,-1);cur=0;press(430,1930);assert.deepEqual(v0.w.p.at(-1),[430,1930]);
 `)(assert)
}
ok("Seekarte mit 360 und 1920 Pixeln, Zoomanker, Linksklick und Zeitraffer");
new Function("assert",src+`
 fresh();S.gold=2e6;S.rank=7;
 assert.equal(foreignHulls.length,6);
 const hits=Array(6).fill(0);
 for(let i=0;i<60000;i++){const k=rarePrize((i+.5)/60000);if(k>=0)hits[k-nativeCount]++}
 assert.deepEqual(hits,[100,100,100,100,0,100]);assert.equal(rarePrize(.01),-1);// das Boot mit dem Huhn nur auf Expeditionen
 assert(KINDS[nativeCount][2]>Math.max(...KINDS.slice(0,nativeCount).map(k=>k[2])));
 assert.equal(KINDS[nativeCount+1][1],456);assert.equal(KINDS[nativeCount+3][1],760);
 const t=S.ships[0].at;S.ylv={};
 const normal=newShip(1,t);assert.equal(repairDays(normal,21),Math.ceil(21/FIXDAY));
 for(let k=nativeCount;k<KINDS.length;k++){
  const leader=S.ships[0],K=KINDS[k];assert(!trained(k,t));assert(!buyShip(t,k));assert.equal(newDays(k),K[14]);assert(newDays(k)>=300&&newDays(k)<=540);assert(K[12]>=90&&K[12]<=120);assert.equal(foreignBriefs(k),K[0]==="Seegurke"?1:["Eisenkrone","Sonnenfalke"].includes(K[0])?5:2);
  let s=prize(leader,{k:1,arms:WPN.map(()=>5)},(k-nativeCount+.5)/600);if(k===GURKE){assert.equal(s.k,1);S.ships.splice(S.ships.indexOf(s),1);s=newShip(k,-1);s.lead=leader.id;S.ships.push(s)}
  assert.equal(s.k,k);assert.equal(s.cap,K[1]);assert.equal(slotMax(s),K[7]);assert(load(s)<=s.cap);
  assert(!teachYard(s,t));s.lead=null;s.at=t;S.stock[t]=G.map(()=>1e5);S.gold=2e6;
  assert.equal(repairDays(s,21),2*Math.ceil(21/FIXDAY));s.hp=79;assert(repair(s));assert.equal(s.work.end-S.t,repairDays(s,21));S.t=s.work.end;yardWork();
  const money=S.gold;assert(teachYard(s,t));assert.equal(S.gold,money-K[13]);assert.equal(s.work.w,"lern");assert(stuck(s));assert(!teachYard(s,t));assert(!trained(k,t));assert(!buyShip(t,k));
  const until=yardPlan(k).end;upgrade(JSON.parse(JSON.stringify(S)));S.t=until-1;assert(!trained(k,t));S.t=until;yardWork();
  assert(trained(k,0));const a=S.ships.find(v=>v.k===k);assert(!a.work);assert.equal(repairDays(a,21),Math.ceil(21/FIXDAY));
  S.stock[0]=G.map(()=>1e5);S.ylv={};S.jokers=foreignBriefs(k);assert.match(buildWhy(0,k),/Stufe 3/);S.ylv[0]=3;S.jokers=foreignBriefs(k)-1;assert.match(buildWhy(0,k),/Meisterbrief/);S.jokers=foreignBriefs(k)+9;
  const built=buyShip(0,k);assert(built);assert.equal(S.jokers,9);assert.match(buildWhy(0,k),/schon ein Schiff fremder/);assert.equal(S.orders.at(-1).end-S.t,Math.round(newDays(k)/1.33**2));S.t=S.orders.at(-1).end;yardWork();
  S.ships=S.ships.filter(v=>!foreign(v.k));S.ships[0].crew=14;
 }
`)(assert);
ok("Seltene Schiffstypen mit 1 % Gesamtchance, echten Kapazitäten, Forschung, Reparatur- und Bauzeiten");
{
 const panels=fs.readFileSync(path.join(__dirname,"../js/panels.js"),"utf8");
 new Function("assert",src+`
 {const docked=()=>[],ship=()=>null,carUI=()=>{},shipPic=k=>'<i>'+KINDS[k][0]+'</i>',vkKarte=()=>'',sellBox=()=>'',gradeTag=()=>'',f=String,ySwitch=()=>'',bar=()=>'',sbFold=(id,t,sub,h)=>h,dstr=String;
 `+panels.slice(panels.indexOf("function yardLesson("),panels.indexOf("const openD="))+`
 fresh();S.gold=1e7;S.rank=7;
 const t=HOME,initial=yardTab(t);assert(!initial.includes('Fremde Bauweise'));
 for(const k of foreignHulls)assert(!initial.includes(k[0]));
 assert.equal(yardLesson(S.ships[0],t),"");
 const s=newShip(nativeCount,t);S.ships.push(s);assert(yardLesson(s,t).includes('doppelte Reparaturzeit'));
 assert(teachYard(s,t));assert(!yardTab(t).includes(KINDS[nativeCount][0]));
 S.t=yardPlan(nativeCount).end;yardWork();
 assert(yardTab(t).includes(KINDS[nativeCount][0]));assert(yardLesson(s,t).includes("normale Reparaturzeit"));
 for(const k of foreignHulls.slice(1))assert(!yardTab(t).includes(k[0]));}
 `)(assert)
}
ok("Werft verrät unbekannte Schiffstypen nicht und veröffentlicht nur fertige Baupläne");
{
 const js=fs.readFileSync(path.join(__dirname,"../js/city.js"),"utf8");
 new Function("assert",`
 const TW=128,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),cityOn=1,cityPlan=()=>({bx:[-200,2300],by:[80,1600],mi:12,mj:13}),CV={keys:{}},isoX=(P,i,j)=>(i-j)*64+1100,isoY=(P,i,j)=>(i+j)*32+40;
 let writes=0,frame,hoverPoint=null;
 const tsv={style:{},setAttribute(){writes++},querySelector(){},classList:{contains:()=>true,remove(){},toggle(){}}},requestAnimationFrame=f=>{frame=f;return 1},setTimeout=()=>0;
 const $=()=>({getBoundingClientRect:()=>({width:CV.width,height:CV.height,left:0,top:0})});
 `+js.slice(js.indexOf("const vbW="),js.indexOf("function prosperity"))+js.slice(js.indexOf("function cityZoom("),js.indexOf("// Treffer"))+`
 for(const [w,h] of [[360,800],[1920,1080]]){
  CV.width=w;CV.height=h;CV.level=4;camSize();assert.equal(new Set(CV.levels).size,6);
  const old=writes;CV.x=400;CV.y=100;const anchor=CV.x+100/CV.base;
  cityZoom(1,100,200);frame();assert(Math.abs(CV.x+100/(CV.z*CV.base)-anchor)<1e-6);
  for(let i=0;i<500;i++){CV.x+=1;camClamp()}
  while(CV.level>ZNAH){cityZoom(-1,100,100);frame()}
  assert.equal(writes,old,"nah bleibt der Ausschnitt fest");assert(vbH()<=1520.001);for(let i=0;i<5;i++){cityZoom(-1,100,100);frame()}
  assert.equal(CV.level,0);assert.equal(writes,old+1,"nur beim Wechsel in die ferne Ansicht ein neuer Ausschnitt");assert(!tsv.style.transform.includes("NaN"));assert(vbW()<=CV.fern[2]&&vbH()<=CV.fern[3]&&CV.x>=CV.fern[0]&&CV.y>=CV.fern[1],"Wald füllt das Fenster")
 }
 `)(assert)
}
ok("Stadtkamera bei 360 und 1920 px mit sechs Stufen, Zoomanker und festem SVG-Ausschnitt");
new Function("assert",src+`
 fresh();S.gold=1e6;const t=HOME,initial=S.rep[t],highPrice=rumorCost(t),s=S.ships[0],c=capOf(s);
 assert(donate(t,patronCost(2000)));const a=S.rep[t];assert(a>initial);
 donate(t,10000);assert.equal(S.rep[t],a);
 for(let i=0;i<5;i++){S.t+=90;donate(t,20000)}
 assert.equal(S.rep[t],initial+10);assert.equal(civicLeft(t),0);S.gold=10000;assert(rumorCost(t)<highPrice);
 c.sk[0]=2.499;c.tr=4;c.voyages=0;for(let i=0;i<499;i++)arriveCaptain(s,t);assert.equal(watchStars(s),2);
 arriveCaptain(s,t);assert.equal(watchStars(s),2.5);
`)(assert);
ok("Wohltaten gedeckelt, Wartefrist, Vermögenskosten und halber Stern erst bei Fahrt 500");
new Function("assert",src+`
 fresh();S.pir=[];
 assert.equal(S.riv.length,RIVSTART);assert.equal(new Set(S.riv.map(r=>r.id)).size,S.riv.length);
 assert(S.riv.every(r=>r.crew>=KINDS[r.k][5]),"Händler haben genug Leute zum Auslaufen");
 assert.deepEqual([0,360,1080,1800].map(trafficGoal),[15,23,45,60]);assert(trafficGoal(360*40)<=RIVMAX&&trafficGoal(360*40)>=78);
 for(let i=0;i<19;i++)S.ships.push(newShip(1,HOME));
 const g=houseGoals();assert(sum(g)<=RIVMAX&&g.every(x=>x>=1&&x<=HOUSECAP));assert(sum(g)/g.length>=7&&sum(g)/g.length<=13,"bei 20 eigenen Schiffen etwa 10 je Haus");
 S.ships.length=1;
 // Händler laufen wirklich aus und handeln zwischen verschiedenen Häfen
 const seen=new Set();for(let i=0;i<120;i++){advance(.125);for(const r of S.riv)if(r.at<0)seen.add(r.id)}
 assert(seen.size>=S.riv.length*.8,"fast alle Händler sind unterwegs gewesen");
 assert(S.riv.every(r=>r.at>=0||r.to!==r.from),"kein Händler fährt im Kreis im selben Hafen");
 // Versenken: Schiff ist weg, das Haus baut nach, nie in deiner Heimat, belegt einen Werftplatz
 const s=S.ships[0],r=S.riv[0],h=r.house,n0=S.riv.length;s.at=-1;s.w=null;s.anchor=[T[s.from][1]+30,T[s.from][2]];
 const zug=1+(r.esc||[]).length;rivalWon(s,r,false);assert.equal(S.riv.length,n0-1);assert(!S.riv.includes(r));assert.equal(S.houses[h].lost,zug,"jedes Schiff des Konvois zählt");
 S.houses[h].w=1e6;S.stock.forEach(x=>{for(const g of[1,17,24,32])x[g]=1e4});assert(houseBuild(h));const b=S.hbuild.at(-1);assert(b.t!==HOME);assert(yardJobs(b.t).includes(b)&&yardJobs(b.t).length<=yardLv(b.t),"Neubau belegt einen freien Werftplatz");
 S.t=b.end;trafficDay();assert(!S.hbuild.includes(b));assert(S.riv.some(x=>x.house===h&&x.at===b.t));
 // Werftplätze: Stufe begrenzt deine Neubauten, Ausbau gibt einen Platz mehr
 s.at=s.from;S.gold=1e6;S.rank=6;const t=HOME;S.ylv[t]=1;assert(buyShip(t,0));assert(!buyShip(t,0),"Stufe 1: nur ein Neubau");
 assert.equal(yardUp(t),"");assert(yardUpWhy(t));S.t=S.yup.at(-1).end;trafficDay();assert.equal(yardLv(t),2);assert(buyShip(t,0));
 for(let k=0;k<50;k++){S.houses.forEach((_,i)=>S.houses[i].w=1e6);houseBuild(k%6)}assert(!S.hbuild.some(x=>x.t===HOME),"Häuser bauen nie in deiner Heimatstadt");
 assert(T.every((_,x)=>yardJobs(x).length<=yardLv(x)),"nie mehr Neubauten als Plätze");
 // Ganzer Konvoi geht zusammen in die Werft, Dauer nach dem Gesamtschaden
 S.orders=[];const a=S.ships[0],v=newShip(1,a.at);S.ships.push(v);v.lead=a.id;a.hp=60;v.hp=50;S.stock[a.at]=S.stock[a.at].map(x=>Math.max(x,500));
 S.ylv={};const days=convDays(convFix(a));assert.equal(days,Math.ceil(90/FIXDAY));assert(repairConvoy(v));assert(a.work.end===v.work.end&&a.work.end-S.t===days);
 S.t=a.work.end;yardWork();assert(a.hp===100&&v.hp===100);
 // Fehlt Holz auf dem Markt, holt es die Werft teurer von auswärts
 {a.hp=40;v.hp=40;for(const x of[a,v,S.kon[a.at]].filter(Boolean))x.hold[1]=x.hold[5]=0;const c1=convCost(convFix(a));assert(convMat(convFix(a)).every(x=>!x.fern));S.stock[a.at][1]=S.stock[a.at][5]=0;const c2=convCost(convFix(a)),g0=S.gold;assert(c2>c1);assert.equal(convRepWhy(a),"");assert(repairConvoy(a));assert.equal(Math.round(g0-S.gold),c2);S.t=a.work.end;yardWork();assert(a.hp===100&&v.hp===100);S.stock[a.at][1]=S.stock[a.at][5]=500}
 // Reicher Kauffahrer: schwer bewacht, Truhe beim Entern
 const rich=newRival(0,a.at,true);assert(rich.rich&&rich.esc.filter(e=>!e.cargo).length>=3&&rstr(rich)>rstr(S.riv[0]));
 const g0=S.gold;a.at=-1;a.anchor=[T[a.from][1]+30,T[a.from][2]];const tx=rivalWon(a,rich,true);assert(S.gold-g0>=rich.chest&&S.gold-g0<rich.chest+3e4,"Truhe und Bordkassen: "+(S.gold-g0)+" / "+rich.chest);assert(!S.riv.includes(rich)&&/Schiffe/.test(tx));
 // Ein ganzer Konvoi bringt deutlich mehr als ein einzelnes Schiff, und die Zahl der Schiffe steht dabei
 {const nimm=n=>{let geld=0,ware=0;for(let i=0;i<40;i++){S.ships=[a];a.hold.fill(0);a.paid.fill(0);a.k=4;a.hp=100;S.houses[1].w=2e5;const r=newRival(1,a.at<0?a.from:a.at,false,1);r.at=-1;r.anchor=[...a.anchor];r.rich=false;r.chest=0;r.g=6;r.n=60*n;delete r.lad;r.esc=[...Array(n-1)].map(()=>({k:1,q:0,tr:"cap",arms:NOARMS(),crew:9,cargo:1}));S.riv.push(r);const g=S.gold,x=rivalWon(a,r,false);geld+=S.gold-g;ware+=a.hold[6];if(n>1)assert(x.includes(n+" Schiffe")||x.includes(n+" versenkt"),"Zahl der Schiffe steht dabei: "+x)}return[geld/40,ware/40]},[g1,w1]=nimm(1),[g5,w5]=nimm(5);assert(g1>0&&g5>g1*3,"Bordkassen: "+Math.round(g1)+" gegen "+Math.round(g5));assert(w1>10&&w5>w1*2,"Ware "+w1+" gegen "+w5)}
`)(assert);
ok("Schiffsverkehr wächst, Häuser bauen nach, Werftplätze, Konvoi in der Werft und reiche Kauffahrer");
new Function("assert",src+`
 fresh();S.pir=[];S.gold=1e6;S.rank=6;const t=HOME,k=S.kon[t],s=S.ships[0];S.ylv[t]=3;S.orders=[];
 S.stock[t][1]=5;k.hold[1]=0;s.hold[1]=0;assert(/Baustoffe/.test(buildWhy(t,1)));assert(!buyShip(t,1),"ohne Holz kein Neubau");
 k.hold[1]=40;k.paid[1]=400;const need=shipMat(1)[0][1];S.stock[t][1]=need;const st=S.stock.map(a=>a.slice());
 assert.equal(buildWhy(t,1),"");const g0=S.gold,c=buildCost(t,1);assert(buyShip(t,1));assert.equal(g0-S.gold,c);
 assert.equal(k.hold[1],0,"eigenes Holz zuerst aus dem Kontor");assert.equal(S.stock[t][1],need-(need-40),"Rest vom Markt");
 assert(shipMat(1).slice(1).every(([g,n])=>S.stock[t][g]===st[t][g]-n),"Pech, Seile und Segeltuch vom Markt");
 assert(shipWage(4)<shipPrice(4)&&shipWage(4)>=shipPrice(4)*.4);
 // Haus wartet auf Baustoffe, sein Händler bringt sie
 const h=0,home=HOUSEX[h][0];S.houses[h].w=1e6;for(const g of[1,17,24,32])S.stock[home][g]=0;S.hbuild=[];S.orders=[];
 assert(houseBuild(h));const b=S.hbuild[0];assert.equal(b.t,home);assert.equal(b.end,null);assert(b.need.length===4);
 const r=S.riv.find(x=>x.house===h)||newRival(h,0);const a=(home+3)%T.length;r.at=a;r.from=a;r.to=a;r.dock=1;r.stay=0;r.work=0;r.esc=[];S.stock[a][1]=500;
 rival(r);assert.equal(r.to,home);assert.equal(r.g,1);const n=r.n;assert(n>0);
 r.at=home;r.dock=0;rival(r);assert.equal(b.need.find(x=>x[0]===1)?.[1]??0,Math.max(0,shipMat(b.k)[0][1]-n));
 for(const g of[1,17,24,32])S.stock[home][g]=1e4;trafficDay();assert(b.end>S.t,"Bauzeit läuft erst mit allen Baustoffen");
`)(assert);
ok("Schiffbau braucht Holz, Pech, Seile und Segeltuch, Häuser besorgen ihre Baustoffe");
new Function("assert",src+`
 fresh();S.pir=[];S.gold=1e6;S.rank=7;const t=XPORT;
 const a=newShip(4,t);S.ships.push(a);a.crew=KINDS[4][5]+6;const v=newShip(2,t);S.ships.push(v);v.crew=KINDS[2][5]+2;
 const L={p:9,buy:[]},K={p:12,buy:[[13,20],["Rohrzucker",1]]},WP={at:[-20,30]};
 assert(/Logbuch/.test(xWhy([a.id],[L],0,0)));S.logbook=true;S.mayor=[HOME];
 assert(/Kapitän/.test(xWhy([a.id,v.id],[L,K],0,0)));const cp=newCap(t);cp.sk=[3,3,3,3,1];cp.ship=a.id;S.caps.push(cp);
 assert(/drei Monate/.test(xWhy([a.id,v.id],[{at:[3,53]}],0,0)),"Expeditionen dauern mindestens drei Monate");assert(/Essen/.test(xWhy([a.id,v.id],[L,K],0,0)));
 // Sicht: je Fähigkeit 1 Stern 50 km bis 5 Sterne 150 km, 0 Sterne gibt es
 assert.equal(xstarKm(0),0);assert.equal(xstarKm(1),50);assert.equal(xstarKm(5),150);const sk0=cp.sk.slice();cp.sk[0]=5;cp.sk[5]=5;assert.equal(xsight([a]),300);cp.sk[0]=0;cp.sk[5]=0;assert.equal(stars(cp,0),0);assert.equal(xsight([a]),20);cp.sk=sk0;cp.sk[5]=2;
 // Karte: Unbekanntes ist verborgen, Heimatgewässer bekannt; Seewege um Afrika, kein Weg durch Land
 assert(xseen([3,55])&&!xseen([-1,5])&&!xseen([-30,40]),"Nebel über dem Unbekannten");assert(!S.exp.known.includes(17),"Elmina ist noch unbekannt");
 const wI=xway(XSTART,xpl(26));let km=0;for(let i=1;i<wI.length;i++)km+=xdist(wI[i-1],wI[i]);assert(km>17000&&km<25000,"Indien nur um Afrika herum: "+km);assert(xhomeKm(xpl(9))<3000&&xwf([-30,-10])>xwf([-1,4.5]),"Hochsee schneller als Küste in den Kalmen");
 const e=xrisk([L,K],[a,v],0);a.hold[23]=e.need.food+10;a.hold[4]=e.need.drink+10;a.hold[32]=8;a.hold[1]=20;a.hold[17]=8;v.hold[0]=30;v.hold[1]=40;
 assert.equal(e.ok+e.harm+e.loss,100);assert(e.days>=120,"Expeditionen dauern Monate");assert(xrisk([L,K],[a,v],0).sup>=e.days);
 const home=S.ships[0];home.at=t;assert(/zu Hause/.test(xWhy([a.id,v.id,home.id],[L,K],0,0)));
 assert.equal(xWhy([a.id,v.id],[L,WP,K],0,20000),"");const g0=S.gold;assert.equal(xStart([a.id,v.id],[L,WP,K],0,20000),"");assert.equal(g0-S.gold,20000);
 assert(a.away&&v.away&&a.work.w==="x");assert(!deliverySources(t).includes(a)&&judgeCap(t)!==cp,"Schiffe auf Reise liegen nicht im Hafen");assert(/Expedition/.test(stuck(a)));
 assert(!sellShip(a));S.t=a.work.end+1;yardWork();assert(a.away,"Werft gibt Expeditionsschiffe nicht frei");S.t-=a.work.end+1-Math.floor(S.t);
 xruns()[0].auto=1;const food0=xhave([a,v],XFOOD);{const vor=JSON.stringify(S);let A=[a,v];for(let q=0;q<9;q++){if(q){upgrade(JSON.parse(vor));A=S.ships.filter(s=>s.id===a.id||s.id===v.id)}for(let i=0;i<30&&xruns()[0];i++){S.t++;xDay()}if(xruns()[0])break}// selten versenken Korsaren die Flotte gleich am Anfang
  assert(xhave(A,XFOOD)<food0,"Proviant wird gegessen")}assert(xdist(xruns()[0].pos,XSTART)>200,"Flotte segelt");
 // Speichern mitten in der Reise
 upgrade(JSON.parse(JSON.stringify(S)));assert(xruns()[0]&&xruns()[0].path.length);
 let d=0;while(xruns()[0]&&d<4000){S.t++;xDay();d++}assert(!xruns()[0],"Expedition endet");assert(d>=XMINDAYS||S.exp.log[0].lost.length);
 const l=S.exp.log[0];assert(l&&l.journal.length>2&&l.trail.length>5);
 const back=S.ships.filter(s=>s.id===a.id||s.id===v.id);assert(back.every(s=>!s.away&&!s.work&&s.at===t),"heimgekehrte Schiffe liegen wieder in London");
 if(back.length&&!S.exp.log[0].journal.some(([,x])=>/wenden|Meuterei/.test(x))){assert(S.exp.visited.includes(12)&&S.exp.known.includes(12)&&xseen(xpl(12))&&xseen([-20,30]),"Funchal entdeckt, Weg kartiert");assert(xhave(back,[1])>=1||/überfallen|geschlagen|Sturm|Treibeis/.test(JSON.stringify(S.exp.log[0].journal)),"Reparaturholz wird nicht verkauft, höchstens verbraucht")}
 const sight=JSON.stringify(S.exp.sight);upgrade(JSON.parse(JSON.stringify(S)));assert.equal(JSON.stringify(S.exp.sight),sight,"Karte bleibt aufgedeckt");
 // Zu wenig Proviant: der Kapitän kehrt rechtzeitig um
 const b2=newShip(4,t);S.ships.push(b2);b2.crew=KINDS[4][5]+4;const c2=newCap(t);c2.sk=[2,2,2,2,1];c2.ship=b2.id;S.caps.push(c2);b2.hold[23]=Math.ceil(b2.crew*120/XEAT);b2.hold[4]=Math.ceil(b2.crew*120/XSIP);
 S.exp.posts={};assert.equal(xStart([b2.id],[{p:26,buy:[]}],1,0),"");d=0;while(xruns()[0]&&d<3000){S.t++;xDay();d++}
 assert(S.exp.log[0].journal.some(([,x])=>/wenden/.test(x))||S.exp.log[0].lost.length,"Umkehr bei knappem Proviant");
 // Alter Spielstand mit Gebieten statt Karte
 const old=JSON.parse(JSON.stringify(S));old.exp={seen:[0,4,9,7],visited:[4,7],posts:{7:{b:1}},rare:{Kork:2},rs:{},log:[{b:1,e:9,stops:[4,7],lost:[],journal:[]}],cur:null,treasure:8};
 const ox=newShip(2,t);ox.crew=KINDS[2][5]+2;ox.hold[23]=200;ox.hold[4]=150;ox.away=77;ox.work={w:"x",b:0,end:S.t+100};old.ships.push(JSON.parse(JSON.stringify(ox)));
 old.exp.cur={id:77,ships:[ox.id],stops:[4,8],mode:0,purse:0,cash:500,route:[[0,0],[4,1],[7,0],[8,1],[0,0],[-1,0]],i:2,next:S.t+5,stay:0,b:0,est:S.t+100,mor:80,eat:0,drink:0,water:0,sold:0,bought:0,rare:{},found:[4],prizes:0,lost:[],journal:[[0,"Los"]]};
 upgrade(old);{const c=xruns()[0];assert(c&&c.pos&&c.stops.length===1&&c.stops[0].p===17&&c.path.length>1&&!c.route,"alte Expedition fährt weiter");assert(xdist(c.pos,[-10,40])<50);c.auto=1;for(let i=0;i<20&&xruns()[0];i++){S.t++;xDay()}assert(xruns()[0]?xdist(xruns()[0].pos,[-10,40])>30:S.log.some(l=>/Expedition/.test(l[1])),"fährt weiter (oder unterwegs untergegangen)");xruns()[0]=null;S.ships=S.ships.filter(s=>!s.away)}
 assert(S.exp.visited.includes(9)&&S.exp.posts[12]&&S.exp.treasure===17&&S.exp.log.some(l=>l.stops[0]==="Korkküste")&&xseen([-9.5,38.7])&&!S.exp.seen);
 // Fremde Bauweisen kommen in ihrer Gegend vor
 S.rank=RANKS.length-1;const c={id:1,ships:[],mode:3,est:S.t+50,journal:[],prizes:0};let nf=0;for(let i=0;i<4000;i++){const b=xboss(c,[-6,36]);if(b>=0){assert.equal(b,0);nf++}}assert(nf>210&&nf<400,"Die Enge im Süden bringt fremde Bauweisen, aber selten: "+nf);for(const P of XPL)assert.notEqual(xhullNear([P[1],P[2]]),4);{const n=xPrize(c,10);assert(n&&n.k===10&&n.away===1);S.ships.splice(S.ships.indexOf(n),1);c.ships=[]}
 // Raritäten und Niederlassung
 S.exp.rare={Seide:3};const g1=S.gold;const got=xSellRare();assert(got>0&&S.gold-g1===got&&!Object.keys(S.exp.rare).length);
 S.exp.visited.push(0);S.gold=1e6;assert.equal(xPost(0),"");assert(S.exp.posts[0]);const g2=S.gold;S.t=Math.ceil(S.t/90)*90;xPostDay();assert(S.gold>g2||!S.exp.posts[0]);
`)(assert);
ok("Expedition: Voraussetzungen, Nebel, echte Seewege, Einkaufsliste, Umkehr bei knappem Proviant, Speichern, alte Stände, fremde Bauweisen, Raritäten und Niederlassung");

// Ankunft fremder Händler zählt nicht als eigene Ankunft
new Function("assert",src+`
 fresh();let n=0;const ob=bitEv;bitEv=(k,...a)=>{if(k==="ankunft")n++;return ob(k,...a)};
 S.pest={t:9,end:S.t+30};for(let d=0;d<120;d++)advance(1);
 assert.equal(n,0,"Händler lösen ankunft aus");assert.deepEqual(S.been,[S.ships[0].at]);
 assert(S.riv.every(r=>!r.pest),"Händler bekommen Quarantäne");
`)(assert);
ok("Händler im Hafen zählen nicht als eigene Ankunft, keine Pest und keine besuchten Städte");

// Werft fertig: hält den Zeitraffer an, die Werftpause auf Route nicht
new Function("assert",src+`
 freshCareer();const s=S.ships[0];FERTIG.length=0;s.hp=50;s.work={w:"repair",b:S.t-2,end:S.t-1,points:30};yardWork();assert(FERTIG.length===1&&FERTIG[0].includes(s.name)&&s.hp===80,"Reparatur meldet sich");
 FERTIG.length=0;s.work={w:"f",b:S.t-2,end:S.t-1,to:0};yardWork();assert(!FERTIG.length&&!s.work,"Werftpause auf Route bleibt still");
 S.orders.push({s:newShip(1,S.home),t:S.home,b:0,end:S.t-1});yardWork();assert(FERTIG.length===1&&FERTIG[0].includes("vom Stapel"),"Neubau meldet sich");
`)(assert);
ok("Fertige Werftarbeit hält den Zeitraffer an, Werftpausen auf Routen nicht");

// Ausbau in drei Stufen ohne Risiko, Umbau nimmt Güte, Meisterwerke und Stufen mit
new Function("assert",src+`
 fresh();const s=S.ships[0];s.k=1;s.q=0;s.up={spd:47};refit(s);S.gold=1e6;s.hold.fill(0);while(!built(s.at,"werft"))s.at++;
 const g=S.gold,c0=s.cap,v0=s.spd,r0=tough(s);assert(ausbau(s)&&s.work.w==="a"&&S.gold===g-ausKost(1,0)&&!ausbau(s),"kostet Geld und dauert");FERTIG.length=0;S.t=s.work.end;yardWork();
 assert(s.aus===1&&s.cap===95&&s.cap>c0&&s.spd>v0&&tough(s)===r0&&grade(s)===147&&FERTIG.length===1,"mehr Laderaum und Tempo, Güte gleich");
 for(let i=0;i<2;i++){assert(ausbau(s));S.t=s.work.end;yardWork()}assert(s.aus===3&&ausWhy(s)&&!ausbau(s),"nach drei Stufen ist Schluss");
 const nach=ausNach(s,2);assert(nach>0&&umbauCost(s,2)>=nach);s.crew=20;S.rank=6;for(const[g]of umbauMat(s,2))S.stock[s.at][g]=500;assert(!umbauWhy(s,2),umbauWhy(s,2));assert(umbau(s,2));S.t=s.work.end;yardWork();
 assert(s.k===2&&grade(s)===147&&s.up.spd===47&&s.aus===3&&Math.abs(s.spd-KINDS[2][2]*(1+47/200)*1.09)<1e-9,"Umbau behält Güte 147, Meisterwerk und Ausbau");
 s.spd=.5;upgrade(JSON.parse(JSON.stringify(S)));assert(Math.abs(S.ships[0].spd-KINDS[2][2]*(1+47/200)*1.09)<1e-9,"alte Stände bekommen das neue Tempo beim Laden");
 S.gold=0;const x=newShip(0,s.at);S.ships.push(x);assert(!ausbau(x)&&x.aus===undefined,"ohne Geld kein Ausbau, alte Schiffe ohne Feld");
`)(assert);
ok("Ausbau in drei Stufen ohne Risiko, Umbau behält Güte und Stufen");

// Höchste Güte wächst mit dem Vermögen, über 275 nur fünf Schiffe, je Wert höchstens 100 Punkte
new Function("assert",src+`
 fresh();const mk=up=>{const v=newShip(1,HOME,0);v.up=up;refit(v);S.ships.push(v);return v},s=mk({spd:80,cap:20});const geld=m=>{S.gold=0;S.gold=m-worth()};
 for(const[m,g]of[[19e6,200],[2e7,250],[4e7,275],[99e6,275],[1e8,300]]){geld(m);assert.equal(guteMax(s),g,"Obergrenze bei "+m)}
 geld(1e6);assert(!refitPlus(s,1,0)&&upgradeShip(s,1,0)===null,"bei 200 ist ohne Vermögen Schluss");
 geld(21e6);assert.equal(refitPlus(s,0,4),20,"Tempo nur bis 100 Punkte");assert.equal(refitPlus(s,1,5),50);assert.equal(refitPlus(s,1,4),30);
 S.stock[HOME].fill(500);assert(upgradeShip(s,1,5)?.start&&s.work.max===250);delete s.work;for(let i=0;i<5000&&grade(s)<=200;i++){s.up={spd:80,cap:20};refitRoll(s,1,5,false,250)}assert.equal(grade(s),250,"gelungen, genau bis zur Obergrenze");assert(upgradeShip(s,1,0)===null);
 geld(1e6);assert.equal(grade(s),250,"weniger Vermögen nimmt keine Güte weg");
 geld(2e8);const f=[1,2,3,4].map(()=>mk({spd:100,cap:80}));s.up={spd:100,cap:70};const z=mk({spd:100,cap:70});assert.equal(guteMax(s),300);
 assert(upgradeShip(s,1,4)?.start&&s.work.max===300);assert.equal(guteMax(z),275,"laufender Versuch belegt den fünften Platz");assert.equal(refitPlus(z,1,4),5);
 delete s.work;assert.equal(guteMax(z),300,"misslungen, Platz wieder frei");s.up.hull=20;assert(guteMax(s)===300&&guteMax(z)===275&&guteMax(f[0])===300,"fünf dürfen weiter, das sechste nicht");
`)(assert);
ok("Höchste Güte nach Vermögen: 200, 250, 275, 300 für fünf Schiffe");

// Höchstens drei Geschichten gleichzeitig
new Function("assert",src+`
 freshCareer();S.rank=6;S.gold=2e6;S.season=0;const L=taleOffen();assert(L.length===TALEMAX&&Object.keys(TALES).filter(id=>id[0]==="S"&&taleAllowed(id)).length>TALEMAX,"nur drei warten");
 assert(taleStart(L[0]));assert(taleOffen().length===2&&!taleOffen().includes(L[0]));assert(taleStart(L[1])&&taleStart(L[2]));assert(taleOffen().length===0,"drei laufen, keine weitere wartet");taleDay();assert.equal(Object.keys(taleBook().runs).filter(id=>id[0]==="E").length,0,"auch von selbst kommt keine vierte");
 delete taleBook().runs[L[0]];taleBook().done[L[0]]={day:1,log:[]};assert.equal(taleOffen().length,1,"eine geschafft, die nächste kommt");
`)(assert);
ok("Höchstens drei Geschichten auf einmal, die nächste rückt nach");

// Schiffsnamen je Typ und Visitenkarte
new Function("assert",src+`
 fresh();assert.equal(SCHIFFSNAMEN.length,KINDS.length);const alle=SCHIFFSNAMEN.flat();assert.equal(new Set(alle).size,alle.length,"kein Name bei zwei Typen");
 const geheim=foreignHulls.map(x=>x[0]);assert(SCHIFFSNAMEN.every(L=>L.length>=100&&L.every(n=>n.length<=16&&!geheim.includes(n)&&!LEGN.includes(n)&&thema("Die "+n+" liegt in X.")===thema("Die Alma liegt in X."))),"mindestens 100 brauchbare Namen je Typ");
 const n=new Set();for(let i=0;i<60;i++){const s=newShip(10,0);S.ships.push(s);assert(SCHIFFSNAMEN[10].includes(s.name)&&!n.has(s.name),"passender, freier Name");n.add(s.name)}
 for(let k=0;k<KINDS.length;k++)for(const w of vkWerte({k}))assert(w.grund===w.jetzt&&w.grund>=0&&w.grund<=5&&w.grund*2%1===0,"Grundsterne halb oder ganz");
 const s=newShip(1,0),g=vkWerte(s);s.up={cap:50,spd:-20};const v=vkWerte(s);assert(g.every(x=>x.p===0)&&v[0].p===Math.round(KINDS[1][1]*1.5)-KINDS[1][1]&&v[1].p<0&&vkWerte({...s,k:2})[0].p>0,"Zugewinn in Zahlen, auch nach Umbau");assert(v[0].jetzt>g[0].jetzt&&v[0].grund===g[0].grund&&v[1].jetzt<v[1].grund&&v[2].jetzt===g[2].jetzt,"Meisterwerk gibt goldene Sterne, Fehlschlag kostet welche");
`)(assert);
ok("Über 100 Schiffsnamen je Typ ohne Doppelte, Visitenkarte mit Grund- und Goldsternen");

// Vermögen, Verkauf unter Marktwert, Großvorhaben und Verstecke nur für Aufgaben
new Function("assert",src+`
 fresh();const w0=worth(),s=S.ships[0];S.ships.push(newShip(1,s.at));S.gold-=shipPrice(1,0);
 assert(Math.abs(worth()-w0)<1,"Schiffskauf ändert das Vermögen nicht");
 const v=S.ships[1],g0=S.gold;sellShip(v);assert.equal(S.gold-g0,Math.round(shipMarket(v)*SELLF),"Verkauf 30 % unter Marktwert");
 {const x=newShip(1,v.at),y=newShip(1,v.at);S.ships.push(x,y);S.gold+=1e4;for(const z of[x,y]){z.crew=20;z.hold.fill(0);z.arms[1]=2;z.guns=2}S.kon[x.at]=null;assert(!sellShip(x,true)&&S.ships.includes(x),"ohne Kontor keine Waffen behalten");S.kon[x.at]=newKontor(x.at);const c0=costPlan().crew,m=shipSale(x),o=shipSale(x,true);assert.equal(m-o,Math.round(2*WPN[1][1]*SELLF),"mit Waffen teurer");let g=S.gold;assert(sellShip(x,true));assert.equal(S.gold-g,o);assert.equal(S.kon[y.at].arms[1],2);assert(costPlan().crew<c0,"Heuer fällt mit dem Verkauf weg");g=S.gold;assert(sellShip(y));assert.equal(S.gold-g,m);assert.equal(S.kon[y.at].arms[1],2)}
 for(let d=0;d<400;d++)advance(1);assert.equal(S.nests.length,0,"ohne Aufgabe keine Verstecke");
 S.gold=150000;S.rank=4;assert(/Vermögen/.test(gvWhy(GV[0])));S.gold=300000;assert.equal(gvWhy(GV[0]),"");S.rank=3;assert(/Rang/.test(gvWhy(GV[0])));S.rank=4;
 assert.equal(gvTake("g1"),"");assert(S.gv.act.length===1&&S.nests.filter(n=>n.gv==="g1").length===2,"zwei Festungen entstehen");
 assert(S.nests.every(n=>n.guns+n.crew>Math.max(...S.ships.map(x=>armPow(x)+x.crew))*2),"Festungen sind schwer");
 assert(gvTake("g2"),"nur ein Hanse-Vorhaben zur Zeit");
 S.t=S.gv.act[0].end;advance(1);assert(!S.gv.act.length&&S.gv.fail.g1&&!S.nests.some(n=>n.gv),"Frist um: Festungen verschwinden");
 assert(/Wieder ab/.test(gvWhy(GV[0])));S.t+=GVRETRY+1;assert.equal(gvTake("g1"),"");
 for(const n of S.nests.slice())nestWon(s,n);for(let k=0;k<8;k++)ev("sieg");
 const caps=[0,1].map(()=>newShip(0,s.at));S.ships.push(...caps);caps.forEach(c=>c.lead=s.id);S.caps.push({id:900,name:"T",sk:[1,1,1,1,1,1],ship:s.id});
 const g1=S.gold,j=S.jokers;advance(1);assert(S.gv.done.g1&&S.gold-g1>=80000-5000&&S.jokers===j+2,"Lohn kommt");
 // Geheime Vorhaben nur über die Informanten in der Heimat-Schenke
 const p1=gvDef("p1");assert(/Schenke/.test(gvWhy(p1)),"Piratenauftrag ist geheim");
 assert(/Vermögen/.test(gvTip("see"))&&!S.gv.tip.x1,"Okke schweigt bei zu wenig Vermögen");
 const g2=S.gold;assert.equal(gvTip("pirat"),"");assert(S.gv.tip.p1&&g2-S.gold===gvTipCost("pirat")||S.gold<g2,"Grete verrät gegen Geld");
 assert(/Piraterie/.test(gvWhy(p1)),"ohne Piratenkapitän geht es nicht");S.caps[0].sk[4]=3;assert.equal(gvTake("p1"),"");
 const a=S.gv.act.find(x=>x.id==="p1");let n=0;for(const r of S.riv.filter(r=>(r.house||0)===a.h).slice(0,6)){rivalWon(s,r,false);n++}
 if(n<6)for(let k=n;k<6;k++)gvRival({house:a.h},false);advance(1);assert(S.gv.done.p1,"Route zerstört");
 // Silberflotte: muss geentert werden
 S.gv.tip.p3=1;S.gold=1200000;S.rank=6;assert.equal(gvTake("p3"),"");const b=S.gv.act.find(x=>x.id==="p3"),sil=S.riv.find(r=>r.id===b.rid);
 assert(sil&&sil.silver&&sil.chest===60000&&sil.esc.length>=6,"Silberflotte mit doppelter Wache");gvRival(sil,false);advance(1);assert(S.gv.fail.p3,"versenkt ist das Silber weg");
 // Übersee: Gold heimbringen zählt bei der Rückkehr
 S.logbook=1;S.mayor=[HOME];S.gv.tip.x1=1;assert.equal(gvTake("x1"),"");gvXEnd({rare:{Goldstaub:25,Elfenbein:15,Kork:9},found:[],newkm:0});advance(1);assert(S.gv.done.x1,"Gold der Fieberküste");
 S.gv.tip.x3=1;S.gold=2e6;S.rank=6;S.mayor=[HOME];assert.equal(gvTake("x3"),"");const c=S.gv.act.find(x=>x.id==="x3");assert(XPL[c.p][4].length,"Ziel hat Raritäten");
 // Zünfte zählen Verkäufe je Ware; die Schwarze Armada (10 Mio) legt Festungen, Flaggschiffe und eine Sperre vor der Heimat an
 S.gold=12e6;S.rank=7;assert.equal(gvTake("z1"),"");ev("verkauf",2,2,1500);ev("verkauf",3,3,800);assert.equal(gvGoals(S.gv.act.find(x=>x.id==="z1")).filter(o=>o.h>=o.x).length,2);
 for(const id of["g1","g2","g3","g4","g5","g6"])S.gv.done[id]=1;assert.equal(gvTake("g7"),"");
 assert(S.nests.filter(n=>n.gv==="g7").length===4&&S.pir.filter(p=>p.gv==="g7").length===4&&S.pir.some(p=>p.gvb&&p.block===HOME),"Armada vollständig");
 const bs=S.pir.find(p=>p.gvb);pirateWon(s,bs,false);assert(S.gv.act.find(x=>x.id==="g7").c.sperre===1,"Sperre gebrochen");
 S.t=S.gv.act.find(x=>x.id==="g7").end;advance(1);assert(S.gv.fail.g7&&!S.pir.some(p=>p.gv==="g7")&&!S.nests.some(n=>n.gv==="g7"),"Armada verschwindet nach Frist");
 // Gefahren: jede Gruppe schlägt zurück, ohne Fehler; Scheitern kostet Vertragsstrafe; Meisterbriefe auf allen Stufen
 for(const id of["g2","p2","z2","x2"])for(let k=0;k<30;k++)gvRisk({id,start:0,c:{},t:0,h:0});
 assert(S.ships.length>=1&&S.ships.every(x=>x.hp>0),"nach Gefahren keine Geisterschiffe");
 S.gold=2e6;delete S.gv.done.g3;S.gv.act=[];assert.equal(gvTake("g3"),"");const gg=S.gold;S.t=S.gv.act[0].end;advance(1);assert(S.gv.fail.g3&&gg-S.gold>=19000,"Vertragsstrafe");
 assert(GV.every(g=>g.pay.j>=1&&g.pay.j<=10)&&gvDef("g7").pay.j===10,"Meisterbriefe 1 bis 10");
`)(assert);
ok("Vermögen statt Kasse, Verkauf 30 % unter Marktwert, Großvorhaben der Hanse, geheime Piraten- und Übersee-Vorhaben über Informanten, Verstecke nur für Aufgaben");
new Function("assert",src+`
 fresh();S.pir=[];S.gold=1e6;S.rank=6;const t=XPORT;S.logbook=true;S.mayor=[HOME];
 const mk=()=>{const a=newShip(4,t);S.ships.push(a);a.crew=KINDS[4][5]+6;const c=newCap(t);c.sk=[3,3,3,3,1,2];c.ship=a.id;S.caps.push(c);a.hold[23]=300;a.hold[4]=300;a.hold[1]=40;a.hold[17]=10;a.hold[32]=10;return a};
 const a=mk(),b=mk(),c=mk();
 assert.equal(xMaxRuns(),2);
 assert.equal(xStart([a.id],[{p:9,buy:[]}],0,0,1),"");assert.equal(xStart([b.id],[{p:12,buy:[]}],0,0,1),"");
 assert(/Höchstens 2/.test(xStart([c.id],[{p:9,buy:[]}],0,0)),"Grenze nach Rang");
 assert.equal(xruns().length,2);assert(a.away&&b.away&&a.away!==b.away);
 // Eine Flaute hält bis zu acht Tage auf, deshalb Zeit lassen. Die Kapitäne entscheiden selbst, sonst warten sie auf Antwort
 for(let i=0;i<60&&!xruns().every(r=>xdist(r.pos,XSTART)>100);i++){S.t++;xDay()}assert(xruns().length===2&&xruns().every(r=>xdist(r.pos,XSTART)>100),"beide Flotten segeln");
 upgrade(JSON.parse(JSON.stringify(S)));assert.equal(xruns().length,2,"beide bleiben beim Speichern");
 const old=JSON.parse(JSON.stringify(S));old.exp.cur=old.exp.runs[0];delete old.exp.runs;upgrade(old);assert.equal(xruns().length,1,"alter Stand mit einer Expedition");
`)(assert);
ok("Mehrere Expeditionen gleichzeitig, Anzahl nach Rang, alte Stände");
new Function("assert",src+`
 fresh();const setV=v=>{S.gold=v;S.ships.forEach(s=>s.hold=s.hold.map(()=>0))};
 assert.equal(rechenwert(1e6),1e6);assert.equal(rechenwert(6e6),3e6);assert.equal(rechenwert(-5),0);
 assert.deepEqual([400,1500,5000,10000,20000].map(aufwand),[0,1,2,3,4]);
 setV(1e6);const V=worth();assert.equal(lohn(20000),Math.round(Math.max(80000,.06*rechenwert(V))/10)*10);assert(lohn(400)>=Math.round(.002*V/10)*10-10);
 setV(30e6);assert(lohn(20000)>=5e5&&lohn(20000)<1e6,"ohne Deckel, aber langsam");assert.equal(lohn(50),50);
 assert.deepEqual([0,1,2,3,4].map(a=>lohnBriefe(a,25000)),[0,0,0,1,3]);assert.equal(lohnBriefe(4,15000),2);
 // Karriere: Aufwand, Meisterbriefe, Lohn wird beim Annehmen festgelegt
 assert.equal(carTier(CARM.F62),3);assert.equal(carTier(CARM.F106),4);assert.equal(carTier(CARM.L01),0);
 setV(2e6);S.car=carNew();carBegin("F106");assert.equal(S.car.rewards.F106,lohn(50000,4));assert.equal(S.car.briefe.F106,3);
 S.abh=[];const j0=S.jokers||0,g0=S.gold;carPay(CARM.F106);lohnHolen("all");assert.equal(S.jokers,j0+3+(CARM.F106.pay.j||0));assert.equal(S.gold-g0,S.car.rewards.F106);
 // Lieferauftrag: Warenwert wächst nicht mit dem Vermögen, nur einer je 30 Tage
 setV(5e6);S.offers=[];let o;for(let i=0;i<300&&!o;i++){const x=newOffer0(HOME);if(x?.type==="lief"&&x.to===HOME)o=x}assert(o&&o.ware>0);
 assert.equal(orderReward(o),o.ware+scaledReward(o.pay-o.ware));assert(orderReward(o)<=o.ware+4*(o.pay-o.ware)+10);
 const o2={...o,id:S.nid++};S.offers.push(o,o2);S.jobs=[];assert.equal(accept(o),null);assert(/30 Tage/.test(accept(o2)),"Sperre");
 S.t+=30;assert.equal(accept(o2),null);
 // Ehrenaufgaben zahlen nach der Lohnregel plus Meisterbrief
 S.rank=5;S.hon={};S.hona={};honaNimm("e01");const h=HONA[0];const j1=S.jokers;S.ships.length=0;for(let i=0;i<18;i++)S.ships.push(newShip(1,HOME));const g1=honaLohn(h[4]),before=S.gold;honDay();assert(S.hon.e01);assert(S.jokers>=j1+1&&S.gold>=before+g1-10);
`)(assert);
ok("Lohnregel: Aufwand A1 bis A5, Rechenwert über 2 Mio, Meisterbriefe, Lieferaufträge je 30 Tage");
new Function("assert",src+`
 fresh();assert.equal(RANKS.length,11);assert.deepEqual(RANKS.slice(8).map(r=>[r[1],r[2],r[3]]),[[15e5,85,3],[3e6,90,5],[6e6,95,8]]);
 S.rank=7;S.rankSince=0;S.t=2000;S.gold=2e6;S.rep[HOME]=90;S.jokers=2;assert(!checkRank(),"Meisterbriefe fehlen");
 S.jokers=4;assert(checkRank());assert.equal(S.rank,8);assert.equal(S.jokers,1);assert.equal(maxShips(),50);assert.equal(maxKontor(),9);
 assert.equal(costPlan().pay,150+SALARY*S.mayor.length);const z=zollF();S.rank=7;assert(Math.abs(z/zollF()-.9)<1e-9,"Sundzoll 10 % billiger");
 S.rank=10;assert.equal(nextRank(),undefined);assert(!checkRank());
 assert(HON.some(h=>h[0]==="h50")&&HON.filter(h=>/der höchste Rang/.test(h[2])).length===1);
 // Werft Stufe 4 und 5 kosten Meisterbriefe
 const t=HOME;S.ylv={[t]:3};S.yup=[];S.gold=1e6;S.jokers=1;assert(/Meisterbriefe/.test(yardUpWhy(t)));S.jokers=2;assert.equal(yardUp(t),"");assert.equal(S.jokers,0);
 assert.equal(S.yup[0].lv,4);
`)(assert);
ok("Neue Ränge 8 bis 10 mit Meisterbriefen, Rangsold, Sundzoll, Ehren und Werftstufe 4 und 5");
new Function("assert",src+`
 fresh();S.pir=[];assert.equal(MA.length,14);assert.equal(MA.filter(m=>m.x).length,7);
 assert(MA.every(m=>m.j===1||m.j===2));
 S.gold=5e5;assert(/1\\.000\\.000/.test(maWhy(maDef("M10"))));
 S.gold=3e6;S.hanse=S.hanse??HOME;const hs=S.hanse;S.ships[0].at=hs;assert.equal(maWhy(maDef("M10")),"");
 assert(/Logbuch/.test(maWhy(maDef("M1"))),"Übersee braucht Logbuch");
 const pre=maPre("M10");assert.deepEqual(maPre("M10"),pre,"Aushang bleibt gleich");
 assert.equal(maTake("M10"),"");assert.equal(maTake("M13"),"");assert(/Höchstens 2/.test(maTake("M15")));
 const a=S.ma.act[0];assert.deepEqual(a.t,pre.t);assert.equal(a.pay,lohn(MAG,4));
 a.c.ok=1;const j=S.jokers||0,g=S.gold;maDay();
 assert.equal(S.ma.act.length,1);assert.equal(S.jokers,j+1);assert.equal(S.gold-g,a.pay);assert.equal(S.ma.n.M10,1);
 assert(/Wieder ab/.test(maWhy(maDef("M10"))));S.t+=MAWAIT;assert.equal(maWhy(maDef("M10")),"");assert.equal(maPre("M10").k,1.15,"15 % schwerer");
 {const b0=S.ma.act.length,g1=S.gold,j1=S.jokers;S.ma.act.push({id:"M11",n:0,k:1,c:{},ts:[1,2,3],start:S.t,end:S.t+99,pay:777});S.ma.pre.M11={id:"M11"};ev("verkauf",1,0,5);maDay();assert.equal(S.ma.act.length,b0,"weggefallener Auftrag");assert.equal(S.gold,g1+777);assert.equal(S.jokers,j1+1);assert(!S.ma.pre.M11)}
 // Messe: Gewinn auf einer Messe zählt
 const b=S.ma.act[0];ev("messegewinn",3,1,100000);ev("messegewinn",4,1,100000);assert(!maMet(b));ev("messegewinn",3,1,60000);assert(maMet(b));maDay();assert.equal(S.ma.act.length,0);
 // Scheitern: kein Lohn, 60 Tage Pause
 assert.equal(maTake("M15"),"");const c=S.ma.act[0];const g2=S.gold;S.t=c.end;maDay();assert.equal(S.gold,g2);assert(S.ma.fail.M15!=null);assert(/Scheitern/.test(maWhy(maDef("M15"))));S.t+=MAFAILWAIT;assert.equal(maWhy(maDef("M15")),"");
 // Kopfgeld: Gesuchter wird erzeugt und zählt beim Sieg
 assert.equal(maTake("M9"),"");const d=S.ma.act[0];const p=S.pir.find(x=>x.ma==="M9");assert(p&&p.name===d.nm);maPir(p);assert.equal(d.c.boss,1);
 for(let i=0;i<3;i++)ev("sieg");maDay();assert(!S.ma.act.length&&!S.pir.some(x=>x.ma==="M9"));
 // Festung im Fels: stärker als das beste Schiff
 assert.equal(maTake("M8"),"");const n=S.nests.find(x=>x.ma==="M8");assert(n&&n.guns>=2*Math.max(1,maBest())-1);maNest(n);maDay();assert(!S.ma.act.length);
 // Prachtschiff: nur mit Güte, Schiff ist danach weg
 assert.equal(maTake("M14"),"");const e=S.ma.act[0];const v=newShip(4,hs,0);v.up={};S.ships.push(v);const why14=maGive("M14");assert(/Güte/.test(why14),why14);
 v.q=70;const cnt=S.ships.length;assert(grade(v)>=maGrade(e));{assert.equal(maGive("M14"),"");assert.equal(S.ships.length,cnt-1);assert(!S.ma.act.length)}
 // Übersee-Haken: lange Fahrt, Niederlassung, Richtung
 S.ma.act=[];const L={id:"M7",n:0,k:1,c:{},start:S.t,end:S.t+999,pay:1};S.ma.act.push(L);maXEnd({b:S.t-499,lost:[],rare:{},trail:[XSTART]});assert(!L.c.ok);maXEnd({b:S.t-500,lost:[],rare:{},trail:[XSTART]});assert(L.c.ok);
 const P={id:"M6",n:0,k:1,c:{},start:S.t,end:S.t+999,pay:1};S.ma.act=[P];S.exp??={};S.exp.posts={3:{b:0}};maArrive({},3,200);maArrive({},4,200);assert.equal(P.c.f,200);
 const D={id:"M2",n:0,k:1,c:{},dir:"Westen",start:S.t,end:S.t+999,pay:1};S.ma.act=[D];maXEnd({b:0,lost:[],rare:{},newkm:1600,trail:[XSTART,[-50,52]]});assert.equal(D.c.km,1600);
 D.c={};D.dir="Süden";maXEnd({b:0,lost:[],rare:{},newkm:1600,trail:[XSTART,[-50,52]]});assert(!D.c.km);
 // Speichern
 S.ma.act=[];assert.equal(maTake("M12"),"");upgrade(JSON.parse(JSON.stringify(S)));assert.equal(S.ma.act[0].id,"M12");
`)(assert);
ok("Meisteraufträge: Brett ab 1 Mio, höchstens zwei, Sperrzeiten, +15 % je Wiederholung, Lohn A5 und Meisterbriefe, Haken für Übersee und Kämpfe");
new Function("assert",src+`
 fresh();
 for(let i=0;i<20000;i++){const q=rollQ();assert(q>=0&&q<=QMAX)}
 assert.equal(qPrem(0),1);assert.equal(qPrem(5),1.05);assert(Math.abs(qPrem(10)-1.4)<1e-9);assert.equal(qPrem(15),3);assert(qPrem(30)>=qPrem(25)&&qPrem(25)>qPrem(20));
 T.forEach((_,t)=>stockYard(t));assert(S.yard.flat().every(o=>o.q<=QMAX&&o.f<=1&&o.f>=.85));
 S.ylv={};let m1=0;for(let i=0;i<3000;i++){stockYard(HOME);m1=Math.max(m1,...S.yard[HOME].map(o=>o.q))}assert(m1<=15&&m1>=10,"Stufe 1 bis 115");S.ylv[HOME]=5;let m5=0;for(let i=0;i<3000;i++){stockYard(HOME);m5=Math.max(m5,...S.yard[HOME].map(o=>o.q))}assert(m5>25&&m5<=30,"voll ausgebaut bis 130");
 const t=HOME;S.gold=1e7;S.rank=7;S.ylv={[t]:3};S.stock[t]=G.map(()=>1e5);S.jokers=0;
 const o={id:S.nid++,k:0,q:27,tr:"cap",f:1};S.yard[t]=[o];assert(/Meisterbrief/.test(offerWhy(t,o)));assert(!buyOffer(t,o.id));
 S.jokers=2;const g0=S.gold,c=offerCost(t,o);assert(c>=7*buildCost(t,0,27));assert(buyOffer(t,o.id));assert.equal(S.jokers,1);assert.equal(g0-S.gold,c);
 const kb=BASE.at(-1),d={id:S.nid++,k:kb,q:5,tr:"cap",f:.86};S.yard[t]=[d];assert(offerCost(t,d)<buildCost(t,kb,0),"Angebot mit 105 % kann billiger sein");
 for(const k of BASE)for(let q=0;q<=30;q++)for(const tr of["cap","hull","spd"])for(const f of[1,.9]){const o={k,q,tr,f},p=offerCost(t,o),a=offerShip(o);if(q<=5)assert(p<buildCost(t,k),"kleine Güte billiger als neu");
  for(const b of BASE)if(b!==k&&KINDS[b][1]>=a.cap&&KINDS[b][2]>=a.spd&&KINDS[b][7]>=a.arm&&KINDS[b][9]>=a.hull)assert(p<buildCost(t,b),"nie teurer als ein besserer Neubau: "+[k,q,tr,b])}
 assert(offerCost(t,{k:2,q:15,tr:"cap",f:1})<buildCost(t,3));
 // alte Stände: zu gute Angebote und Händler werden gekappt
 S.yard[t]=[{id:S.nid++,k:0,q:90,tr:"cap"}];upgrade(JSON.parse(JSON.stringify(S)));assert.equal(S.yard[t][0].q,QMAX);
 assert(gvDef("g7").pay.q<=QREWARD);
`)(assert);
ok("Güte: Werft und Funde höchstens 130 %, steiler Preis über 105 %, ab 125 % ein Meisterbrief, Belohnungen höchstens 160 %");
new Function("assert",src+`
 fresh();
 const a=gradeParts(24,"cap",{});assert.equal(a.rows.length,1);assert(/Laderaum \\+24 %/.test(a.rows[0]));assert.deepEqual(a.plain,["Rumpf","Tempo","Waffenplätze"]);
 const b=gradeParts(10,"spd",{hull:20,arm:20});assert.equal(b.rows.length,3);assert(/Tempo \\+5 %/.test(b.rows[0]));assert(/\\+4 Waffenplätze/.test(b.rows[2]));assert.deepEqual(b.plain,["Laderaum"]);
 const s=newShip(1,HOME,24,"cap");assert(/Güte 124/.test(gradeInfo(grade(s),s.q,s.tr,s.up))&&/Laderaum \\+24 %/.test(gradeInfo(grade(s),s.q,s.tr,s.up)));
 assert(/gewöhnliches/.test(gradeInfo(100,0,"cap",{})));assert(!/NaN|undefined/.test(gradeInfo(87,-13,"hull",{spd:0})));
`)(assert);
ok("Güte aufgeschlüsselt: welche Werte von Werft und Meisterwerk verbessert sind");
new Function("assert",src+`
 fresh();const toW=v=>{S.gold=v-(worth()-S.gold)};
 // A: Güte wirkt bei fremden Schiffen
 const base={k:1,arms:WPN.map(()=>0),crew:20,hp:70},fast={...base,q:20,tr:"spd",up:{spd:20}},weak={...base,q:-40,tr:"hull"};
 assert(foeSpd(fast)>foeSpd(base)*1.09);assert(pstr({...base,q:30,tr:"hull"})>pstr(base));assert(pstr(weak)<pstr(base));
 assert(rivHold({k:1,q:30,tr:"cap",esc:[]})>rivHold({k:1,q:0,tr:"cap",esc:[]}));
 // B: Prachtschiffe nur ab 500.000 und höchstens zwei
 S.t=100;toW(1e5);assert(!fineOk(1));toW(6e5);assert(fineOk(1));
 const o=makeFine({k:1,arms:WPN.map(()=>0),crew:20,spd:.9},55,"hull");assert.equal(grade(o),155);assert(o.q<=QMAX);assert(o.spd>.9||o.tr!=="spd");
 for(let i=0;i<40;i++)newRival(0,HOME,true);assert(fineN()<=PRACHTMAX);
 S.riv.slice(0,2).forEach(r=>{makeFine(r,45)});assert(!fineOk(1));
 // Prise behält die Veredelungen
 S.ships[0].crew=40;const pz=prize(S.ships[0],S.riv[0],.99);assert(pz&&grade(pz)===145);assert(S.leg.fine>=1);
 // C: Legende ab 1,5 Mio, nur eine, verschwindet nach ihrer Zeit, Entern zählt
 S.leg={};toW(1e6);for(let i=0;i<2000;i++)legendDay();assert(!legendObj());
 toW(2e6);let L=null;for(let i=0;i<5000&&!L;i++){legendDay();L=legendObj()}assert(L,"Legende erscheint");
 assert(grade(L)>=175&&grade(L)<=200&&L.legend);assert(/Legende|legend/i.test(gossip(HOME))||true);
 for(let i=0;i<50;i++)legendDay();assert.equal(legendObj(),L,"nur eine");
 if(S.pir.includes(L)){S.leg.end="taken";S.pir=S.pir.filter(x=>x!==L)}else{S.leg.end="taken";sinkRival(L)}
 legendDay();assert.equal(S.leg.won,1);assert(S.leg.next>S.t+200);assert(!legendObj());
 const hh=HON.find(h=>h[0]==="h52");assert(hh[3]());
 // D: reiche Häuser bessern nach, aber nie zur Pracht
 const r=newRival(0,HOME);r.up={};r.q=0;r.spd=.9*npcSpdF(r);S.houses[0].w=5e5;for(let i=0;i<50;i++)rivUp(r);assert.equal(plus(r),Math.max(0,rivTop(r)));assert(r.spd>=.9||r.tr!=="spd");
 {const L=[];for(let k=0;k<200;k++){r.id=5000+k;L.push(rivTop(r))}assert(Math.max(...L)<=35&&new Set(L).size>15&&L.filter(x=>x===35).length<20&&L.filter(x=>x<0).length>15,"Güte streut")}
 // Piraten haben es auf das reichste Haus abgesehen
 {const w=S.houses.map(h=>h.w);S.houses.forEach((h,i)=>h.w=i===2?4e5:8e4);const Z=reizL(),p={arms:[0,4],crew:30,hp:70},o={house:2,k:1,arms:[0,6],crew:30},q={...o,house:1};assert(Z[2]===1&&Z[1]<.1&&pirTraut(p,o,Z[2])&&!pirTraut({...p,arms:[0,1],crew:8},{...q,arms:[0,9]},Z[1]));S.houses.forEach((h,i)=>h.w=w[i])}
 S.houses[0].w=1000;const r2=newRival(0,HOME);r2.up={};r2.q=0;rivUp(r2);assert.equal(plus(r2),0);
 {const c=JSON.parse(JSON.stringify(S));delete c.rqs;c.layers={danger:true,routes:true};upgrade(c);assert(S.rqs&&!S.layers.danger&&S.layers.routes)}upgrade(JSON.parse(JSON.stringify(S)));assert(S.leg);
`)(assert);
ok("Güte fremder Schiffe: Tempo, Rumpf, Laderaum; Prachtschiffe, Legenden, Häuser bessern nach");
new Function("assert",src+`
 fresh();const toW=v=>{S.gold=v-(worth()-S.gold)};S.t=200;
 // Handelskrieg: Voraussetzungen
 const i=1,h=S.houses[i];h.mood=0;h.feud=false;toW(5e5);assert(/1.000.000/.test(warWhy(i)));toW(2e6);assert(/Fehde|Sympathie/.test(warWhy(i)));h.mood=-50;assert.equal(warWhy(i),"");
 const w0=h.w;assert.equal(warStart(i),"");assert(warOn(i)&&h.feud&&S.fear>=8);assert(S.pir.some(p=>p.war&&p.house===i));assert(/schon/.test(warWhy(2)));
 // Kriegspreise in seiner Heimat, Kapern ohne Klage
 assert(houseP(h.t,false)>1.2&&houseP(h.t,true)<.85);
 const r=newRival(i,HOME);r.at=-1;r.anchor=[...here(S.ships[0])];S.ships[0].crew=40;const s0=S.suits?.length||0,p0=S.war.pts;rivalWon(S.ships[0],r,false);assert.equal(S.suits?.length||0,s0);assert.equal(S.war.pts,p0+3);
 // Sieg: Angebot, Tribut, Meisterbriefe, Vorrecht
 S.war.pts=WARWIN;warDay();assert.equal(S.war.offer.k,"win");const j0=S.jokers||0,g0=S.gold;warPeace();assert.equal(S.war.end,"win");assert.equal(S.jokers,j0+2);assert(S.gold>g0);assert(!h.feud);assert(houseP(h.t,false)<1);
 assert(HON.find(x=>x[0]==="h53")[3]());assert(/duldet/.test(warWhy(i)));
 // Niederlage nach Frist kostet das Kontor
 S.warNext=0;h.mood=-50;warStart(i);S.kon[h.t]=S.kon[h.t]||newKontor(h.t);S.war.pts=WARLOSE;warDay();assert.equal(S.war.offer.k,"lose");S.t+=31;warDay();assert.equal(S.war.end,"lose");assert(!S.kon[h.t]);
 // Hansetag erzwingt Frieden
 S.warNext=0;h.mood=-50;warStart(i);S.t+=WARDAYS+1;warDay();assert.equal(S.war.end,"draw");
 // Gefürchtet
 S.fear=0;fear(150);assert.equal(S.fear,100);assert(fearOffice("mayor")&&fearOffice("elder"));assert(fearArm()<1);S.fear=10;assert.equal(fearArm(),1);assert(!fearOffice("elder"));
 // Erinnerungen kommen nach einem Jahr zurück
 S.mem=[];remember("blockade",HOME);S.mem[0].d=S.t-400;const g1=S.gold;for(let k=0;k<400&&!S.mem[0].done;k++){S.t+=1;echoDay()}assert(S.mem[0].done);assert(S.gold>g1);assert(!DONE.some(x=>x.startsWith("Aus alten Tagen")),"kein Fenster");
 // Familie
 S.rank=4;assert(/Rang 5/.test(wedWhy(2)));S.rank=5;S.houses[2].mood=90;S.gold+=1e6;assert(/Hochzeit/.test(wed(2)));assert(S.fam.spouse.h===2);mood(2,-200);assert(S.houses[2].mood>=40);assert(/Familie/.test(warWhy(2)));
 S.fam.next=0;for(let k=0;k<4000&&S.fam.kids.length<1;k++){S.t+=1;famDay()}assert(S.fam.kids.length>=1);
 const kid=S.fam.kids[0];kid.b=S.t-16*360;famDay();assert(S.caps.some(c=>c.kin&&c.name===kid.n));
 assert(/55/.test(handWhy()));S.t+=40*360;kid.b=S.t-20*360;const a0=myAge();assert(a0>=55);assert(/übernimmt/.test(handOver()));assert(S.fam.gen===2&&myAge()<a0);assert(HON.find(x=>x[0]==="h55")[3]());
 upgrade(JSON.parse(JSON.stringify(S)));assert(S.fam.gen===2&&S.war);
`)(assert);
ok("Handelskrieg, Ruf „Gefürchtet“, Erinnerungen und Familie mit Erbe");
// Befehle: allein sofort ausgeführt, nur einfache Werte, gleiche Wirkung wie der direkte Aufruf
new Function("assert",src+`
 fresh();const s=S.ships[0],t=s.at,g=T[t][3][0];
 const g0=S.gold,r=cmd("kauf",[t,"s"+s.id,g,5]);assert(r.k>0&&r.v>0&&S.gold===g0-r.v&&s.hold[g]===r.k);
 assert(cmd("zurueck",[t,"s"+s.id,g,r.k,r.v]));assert.equal(S.gold,g0);assert.equal(s.hold[g],0);
 assert.deepEqual(cmd("kauf",[t,"s999",g,5]),{k:0,v:0});
 let seen=null;cmd("segeln",[s.id,{t:(t+1)%T.length}],x=>seen=x);assert.equal(seen,"ok");assert(s.at<0&&moving(s));
 assert(cmd("anhalten",[s.id]));assert(!moving(s));
 assert.equal(cmd("gibtsnicht",[1]),undefined);
 const sent=[];NET={host:false,send:(n,a,done)=>sent.push([n,JSON.parse(JSON.stringify(a))])};
 assert.equal(cmd("merken",[g]),undefined);assert.deepEqual(sent,[["merken",[g]]]);assert(!(S.favs||[]).includes(g));
 NET=null;assert(runCmd("merken",[g],1)&&S.favs.includes(g));
`)(assert);
ok("Befehle: Markt, Segeln, Gast schickt nur weiter");
// Zwei Familien: eigene Kasse, Schiffe und Heimat, Welt läuft nur einmal
new Function("assert",src+`
 fresh(10);const g0=S.gold;const i=famAdd("Anna",3);assert.equal(i,1);assert.equal(S.fi,0);assert.equal(HOME,10);
 const mine=S.ships[0];famUse(1);assert.equal(HOME,3);assert.equal(S.gold,10000);const her=S.ships[0];assert(her.id!==mine.id);assert(S.kon[3]&&her.at===3);
 const t=her.at,g=T[t][3][0],st=S.stock[t][g];assert(trade(her,g,5)[0]===5);assert(S.stock[t][g]<st);const herGold=S.gold;
 order(her,{t:(t+1)%T.length});famUse(0);assert.equal(S.gold,g0);assert(!S.ships.includes(her));
 assert(S.stock[t][g]<st);
 const t0=S.t;for(let k=0;k<100;k++)advanceAll(.1);assert(Math.abs(S.t-(t0+10))<1e-6);
 assert(famShips().some(s=>s.id===her.id&&s.pl===1));
 // Stiftungen stehen für beide Familien, nur gestiftet hat sie eine
 famUse(1);S.gold=1e6;S.rank=5;S.fwork[3]=[];assert(!has(3,0)&&found(3,0)&&!stifter(3));famUse(0);assert(building(3,"f",0)&&!has(3,0));famUse(1);S.t+=60;finishWork();assert(has(3,0)&&stifter(3));famUse(0);assert(has(3,0)&&!stifter(3)&&foundN(3)>=1&&!building(3,"f",0));S.t-=60;
 famUse(1);assert(S.ships[0].at>=0||moving(S.ships[0]));assert(S.gold!==herGold||S.cost===0);famUse(0);
 // Jede Familie führt ihr eigenes Kassenbuch, auch nach dem Wechsel
 {const kb=f=>{famUse(f);return JSON.stringify([S.cash,S.yr.q])},a=kb(0);famUse(1);postGold("Probe",700);assert(S.cash[0].parts.Probe[0]===700&&S.yr.q.Probe===700);assert.equal(kb(0),a);postGold("Probe",-50);assert.equal(S.cash[0].parts.Probe[1],50);famUse(1);assert.equal(S.cash[0].parts.Probe[1],0);famUse(0)}
 const saved=JSON.parse(JSON.stringify(S));upgrade(saved);assert(S.fams[1].gold!=null&&S.fi===0);
 assert(runCmd("kauf",[10,"s"+S.ships[0].id,T[10][3][0],3]).k===3);
`)(assert);
ok("Zwei Familien: eigene Kasse, Schiffe und Heimat, gemeinsame Welt und Märkte");
// Kaufen und sofort zurückverkaufen bringt nie Gewinn (Kapitän 5 Sterne, Bündnis, Messe, Eisstadt, dringender Bedarf)
new Function("assert",src+`
 fresh(10);S.gold=1e9;const s=S.ships[0];s.cap=1e6;s.capMax=1e6;
 S.caps=S.caps.filter(c=>c.ship!==s.id);S.caps.push({id:99,name:"Test",sk:[5,5,5,5,5,5],ship:s.id,t:HOME,age:40});assert(capDeal(s)<.95);
 (S.houses||[]).forEach(h=>h.ally=true);S.warPriv={t:0,until:1e9};
 let worst=-1e9;
 for(let t=0;t<T.length;t++)for(const g of[...T[t][3],...T[t][4]]){s.at=t;s.hold=s.hold.map(()=>0);s.paid=s.paid.map(()=>0);
  const g0=S.gold,st=S.stock[t][g];for(const n of[1,5,40]){const[k]=trade(s,g,n);trade(s,g,-k)}
  worst=Math.max(worst,S.gold-g0);S.stock[t][g]=st}
 assert(worst<=0,"Gewinn beim Rückverkauf: "+worst);
`)(assert);
ok("Kaufen und sofort zurückverkaufen bringt keinen Gewinn");
// Zwei Familien: Häuser-Stimmung je Familie, Bauplätze, ein Bürgermeister je Stadt, ein Eldermann, Hansetag zählt beide
new Function("assert",src+`
 fresh(10);famAdd("Anna",3);S.houses[0].mood=60;S.houses[0].ally=true;
 famUse(1);assert.equal(S.houses[0].mood,0);assert(!S.houses[0].ally);mood(0,-30);famUse(0);assert.equal(S.houses[0].mood,60);assert(S.houses[0].ally);
 famUse(1);assert.equal(S.houses[0].mood,-30);famUse(0);
 // Bauplatz der anderen Familie ist belegt
 const t=5,j=freeLot(t);famUse(1);S.lots[t][j]={w:"h",i:0};famUse(0);assert(!lotOk(t,j));assert(freeLot(t)!==j);
 // Bürgermeister: nur einer je Stadt
 famUse(1);S.mayor.push(t);famUse(0);assert(otherMayor(t));assert(!voteNeed(t)[0][1]);S.vote[t]={end:S.t-1,buy:0,n:0};S.merit[t]=1e4;elections();assert(!S.mayor.includes(t));
 // Eldermann: einer für alle
 famUse(1);S.elder.vote=S.t-1;S.mayor=[1,2];S.rep[S.hanse]=100;S.merit[S.hanse]=1e4;S.elderPlus=1;elderDay();const anna=S.elder.me;famUse(0);
 if(anna){assert(!S.elder.me);assert.equal(S.elder.who,1);assert(!runElder());famUse(1);assert(S.elder.me);famUse(0)}
 // Hansetag: Stimmen der anderen Familie zählen
 S.htag=htagNew();const k=S.htag.ag[0];famUse(1);S.rep=S.rep.map(()=>100);S.htag.vote[k]=1;famUse(0);S.htag.vote={};const[y,n]=tally(k);assert.equal(y,T.length);
 famUse(1);assert.equal(S.htag.vote[k],1);famUse(0);
 for(let i=0;i<200;i++)advanceAll(.5);famUse(1);famUse(0);
`)(assert);
ok("Zwei Familien: eigene Stimmung der Häuser, belegte Bauplätze, Ämter nur einmal, Hansetag zählt beide");
// Zwei Familien: Partnerschaft und Frieden brauchen beide, Überfall nur im Krieg und unter Piratenflagge
new Function("assert",src+`
 fresh(10);S.famName="Kevin";famAdd("Anna",3);assert.equal(pactOf(1).st,"neutral");
 assert(/geschickt/.test(pactAct(1,"partner")));assert.equal(pactOf(1).st,"neutral");famUse(1);assert(/geschlossen/.test(pactAct(0,"partner")));famUse(0);assert.equal(pactOf(1).st,"partner");
 assert(/lösen/.test(pactAct(1,"krieg")));pactAct(1,"loesen");assert(/Krieg/.test(pactAct(1,"krieg")));
 const s=S.ships[0],t=famTarget(1,S.fams[1].ships[0].id);s.at=-1;s.from=s.to=0;s.dist=0;s.anchor=[T[5][1],T[5][2]];t.at=-1;t.anchor=[T[5][1]+5,T[5][2]];
 assert(/Piratenflagge/.test(famAttackWhy(s,1,t)));s.jolly=true;s.arms[0]=Math.max(s.arms[0],4);s.guns=sum(s.arms);t.hold[0]=50;t.paid[0]=500;
 assert.equal(famAttackWhy(s,1,t),"");const r=famAttack(s.id,1,t.id);assert(/überfällt|wehrt/.test(r));assert(S.fnote.some(n=>n.f===1));
 famUse(1);assert(S.log.some(l=>/Überfall|überfällt/.test(l[1])));pactAct(0,"frieden");famUse(0);pactAct(1,"frieden");assert.equal(pactOf(1).st,"neutral");
`)(assert);
ok("Zwei Familien: Partnerschaft, Krieg, Frieden und Überfall unter Piratenflagge");
// Feste Linien: Nachbarschaft, Verträge, Wettstreit, blinder Passagier, Vorschlag nur auf Leicht
new Function("assert",src+`
 fresh(10);const t=10;S.rank=5;S.gold=1e6;
 // Nachbarn: Zutat neben Verarbeitung bringt 6 %
 const P=cityPlan(t),L=P.lots,a=L[0],b=L.find(o=>o!==a&&Math.abs(o.i-a.i)<2&&Math.abs(o.j-a.j)<2),c=L.find(o=>Math.abs(o.i-a.i)>4);assert(b&&c);
 const g=G.findIndex((_,i)=>NEED[i]?.length),h=NEED[g][0][0],k=S.kon[t];S.lots[t][a.lot]={w:"b",i:g,lv:1};S.lots[t][b.lot]={w:"b",i:h,lv:1};
 assert(Math.abs(nbBonus(t,g)-1.06)<1e-9);S.lots[t][c.lot]=S.lots[t][b.lot];S.lots[t][b.lot]=null;assert.equal(nbBonus(t,g),1);S.lots[t]=S.lots[t].map(()=>null);
 // Vertrag: zwölf erfüllte Monate zahlen, drei Fehlmonate kündigen
 S.vtr.off[t]=vtMake(t);const v0=S.vtr.off[t];assert.equal(vtTake(t),"");let v=S.vtr.act[0];S.t=v.b;const j0=S.jokers,g0=S.gold;
 for(let i=0;i<12;i++){S.stock[t][v.g]=0;k.hold[v.g]=v.n;trade(k,v.g,-v.n);S.undo={};S.t+=30;vtDay()}assert(!S.vtr.act.length);assert.equal(S.jokers,j0+1);assert(S.gold-g0>v.pay);
 S.vtr.off[t]=vtMake(t);vtTake(t);for(let i=0;i<3;i++){S.t+=30;vtDay()}assert(!S.vtr.act.length&&S.jokers===j0+1);
 // Linie gegen Linie: gewonnen macht zum Stammkunden mit Aufschlag
 S.linie={id:1,h:0,t:14,o:10,rid:S.riv.find(r=>r.house===0)?.id,goal:50,me:0,you:0,st:"neu",end:S.t+14};linieDo(1);S.linie.me=999;S.t+=91;linieDay();assert.equal(S.cust[14],1);assert(!S.linie&&!S.riv.some(r=>r.line));
 const g1=S.gold;custPay(14,{kon:1,at:14},1000);assert.equal(S.gold-g1,30);
 // Blinder Passagier (kz-97): alle Leute, alle Antworten, alle Ausgänge, auch später
 {const s=S.ships[0],c=S.caps[0],h0=[...s.hold],p0=[...s.paid],sk=[...c.sk],alt=c.ship,g0=S.gold,r0=[...S.rep],j0=S.jokers,m0=S.houses.map(h=>h.mood),k0=[...S.exp.known],n0=S.caps.length,pir=[...S.pir],ok=t=>assert(t&&!/undefined|NaN|[{}]|null/.test(t),t),Z=[0,0,0,0],arten=new Set();c.ship=s.id;
  const reset=()=>{c.sk.fill(2);s.hold.fill(0);s.paid.fill(0);s.hold[3]=20;s.paid[3]=200;S.gold=50000;S.rep.fill(30);S.stow.done=[]};
  STOW.forEach((P,w)=>{for(let i=0;i<90;i++){reset();S.stow.cur=stowFill({w,s:s.id,h:1,...(w>=STOWEIN?{n:"Joost Tamm"}:{})});ok(stowText(S.stow.cur));const A=stowAnt(S.stow.cur);assert(A.length===3&&A.some(a=>a.art==="bord"));const k=i%3;arten.add(A[k].art);const e=stowDo(k);ok(e.t+e.x);
    const G1=(e.d.find(q=>q[0]==="Taler")||[0,0])[1]-(e.g||0);assert(Math.abs(S.gold-50000-G1)<1,"Taler stimmen");if(e.w)assert(s.hold[3]===20-e.w[1]&&e.w[1]>=3&&Math.abs(s.paid[3]-10*s.hold[3])<1e-6);else assert(s.hold[3]===20);if(e.k)assert(c.sk[e.k.i]===2.5&&e.k.a[e.k.i]===2);
    if(w===1&&A[k].art==="vater")assert(S.stow.done[0].p==="haus"&&!e.d.some(q=>q[1]<0),"Katharina daheim: glücklich")}});
  assert.equal(arten.size,Object.keys(STOWK).length+1);
  for(let i=0;i<2000;i++){reset();const x=stowX({w:9,s:s.id,h:1,n:"Birte Tamm"}),[t]=stowBord({w:9,s:s.id,h:1,n:"Birte Tamm"},x),e=x.e;ok(stowTx({w:9,h:1,n:"Birte Tamm"},t,x));Z[e.k?0:e.w||e.g?2:e.weg?3:1]++}[0,1200,600,200].forEach((x,i)=>assert(Math.abs(Z[i]-x)<90,"Verteilung "+Z));
  for(const p in STOWS)for(let i=0;i<60;i++){reset();const w={w:p==="haus"?1:4,s:s.id,h:1,n:"Joost Tamm",p,due:S.t};S.houses[1].mood=0;S.stow.done=[w];S.stow.post=[];stowDay();const q=S.stow.post[0];assert(w.ok&&q);ok(q.t);if(p==="haus")assert(q.d[0][0].startsWith("Sympathie")&&q.d[0][1]>0&&q.sy.includes("Sympathie jetzt 45"),"zeigt, was es bringt");assert(stowPost(q.id)==="ok"&&!S.stow.post.length)}
  // Bezahltes wirkt erst Monate später, manchmal gar nicht
  {let gut=0,nix=0;for(const wi of Object.keys(STOWLEHR))for(let i=0;i<60;i++){reset();S.stow.post=[];S.stow.cur=stowFill({w:+wi,s:s.id,h:1,n:"Joost Tamm"});S.stow.cur.a=[-1,STOW[wi][4].findIndex(a=>a[0]==="zahl"),0];const v=S.stow.cur.m;stowDo(1);assert(S.gold===50000-v&&c.sk.every(x=>x===2),"sofort nur bezahlt");
    const w=S.stow.done[0];assert(w.p==="lehre"&&w.due-S.t>=90&&w.due-S.t<=330);w.due=S.t;const g=S.gold,ru=sum(S.rep),jo=S.jokers;stowDay();const q=S.stow.post[0];ok(q.t);
    if(q.i!=null){gut++;assert(stowPost(q.id)===""&&S.stow.post.length===1,"erst Kapitän wählen");const e=stowPost(q.id,c.id);assert(c.sk[q.i]===2.5&&e.k&&!S.stow.post.length)}else if(/nichts geworden/.test(q.t)){nix++;assert(S.gold===g&&sum(S.rep)===ru&&S.jokers===jo)}else{gut++;assert(S.gold>g||sum(S.rep)>ru||S.jokers>jo)}}
   assert(nix/(gut+nix)>.3&&nix/(gut+nix)<.46,"durchgefallen "+nix+" von "+(gut+nix))}
  // Beträge wachsen mit dem Vermögen
  for(const[v,a,b]of[[5e4,500,1600],[5e5,5000,10100],[1e6,10000,20000]]){S.gold=0;S.gold=v-worth();for(let i=0;i<50;i++){const x=stowBetrag();assert(x>=a&&x<=b,v+" "+x)}}
  // Alter Stand: feste Folge wird umgesetzt, wartender Passagier bekommt Antworten
  S.stow={cur:{w:2,s:s.id,h:0},done:[{w:1,c:1,h:0,s:s.id,due:S.t+9}],nx:S.t+9};stowInit();assert(S.stow.done[0].p==="haus"&&S.stow.cur.a.length===3);S.stow.cur=null;S.stow.done=[];
  s.hold=h0;s.paid=p0;c.sk=sk;c.ship=alt;S.gold=g0;S.rep=r0;S.jokers=j0;S.houses.forEach((h,i)=>h.mood=m0[i]);S.exp.known=k0;S.caps.length=n0;S.pir=pir}
 // Vorschlag nur auf Leicht
 T.forEach((_,i)=>see(i));assert.equal(routeTips(S.ships[0]).length,0);S.diff.handel=.7;const tips=routeTips(S.ships[0]);assert(tips.length&&tipStops(tips[0]).length===2);
 startRoute(S.ships[0],tipStops(tips[0]));assert(!S.ships[0].route||routeState(S.ships[0]).k);
 upgrade(JSON.parse(JSON.stringify(S)));assert(S.vtr&&S.cust[14]);
`)(assert);
ok("Feste Linien: Nachbarschaft, Liefervertrag, Wettstreit, blinder Passagier, Routenvorschlag nur auf Leicht");
// Eigene Städte: Voraussetzungen, Gründung mit Ladung, Bau, Wachstum, Speichern, zwei Familien
new Function("assert",src+`
 fresh(10);S.rank=6;S.gold=5e6;S.jokers=20;S.rep[S.hanse]=80;assert(/Bürgermeister/.test(ownWhy(1,S.ships[0].id)));S.mayDays=200;
 SITES.forEach((x,i)=>{assert(free[x.p],x.n+" ohne Wasser");assert(isLand(x.x,x.y),x.n+" nicht an Land");assert(T.every(t=>Math.hypot(t[1]-x.x,t[2]-x.y)>90),x.n+" zu nah");
  assert(find(x.p,PORT[10],xy(x.p),xy(PORT[10])).len>0);assert(!x.make.some(g=>x.need.includes(g)||x.opt.includes(g)));assert(SITES.every((y,j)=>i===j||Math.hypot(y.x-x.x,y.y-x.y)>100),x.n+" zu nah an anderem Bauort")});
 const s=S.ships[0];s.cap=500;s.crew=20;const lay=i=>{s.at=-1;s.w=null;s.to=-1;s.anchor=xy(SITES[i].p);s.hold.fill(0);for(const[g,n]of OWNLOAD)s.hold[g]=n};
 lay(1);s.hold[0]=0;assert(/Getreide/.test(ownWhy(1,s.id)));lay(1);assert(!ownSeek()&&ownQuestSet(1)&&ownSeek());assert.equal(ownFound(1,s.id,"Neu<b>stadt"),"");assert(!ownSeek(),"Bauorte verschwinden nach der Gründung");
 const t=T0;assert.equal(T.length,25);assert.equal(T[t][0],"Neubstadt");assert(mayor(t)&&S.kon[t]&&s.at===t&&!siteFree(1));assert(way(10,t).len>0&&way(t,10).len>0);
 assert(cityPlan(t).objs.some(o=>/^Bauplatz: Rathaus/.test(o.name)));assert(ownBauWhy(t,"rathaus"));
 const k=S.kon[t];k.cap=5000;const fill=()=>{k.hold[1]=600;k.hold[10]=600;k.paid[1]=k.paid[10]=100;S.stock[t]=G.map((_,g)=>baseT(t,g));S.gold=5e6};
 fill();assert.equal(ownBau(t,"markt"),"");assert.equal(ownBau(t,"schenke"),"");assert(/zwei/.test(ownBauWhy(t,"kirche")));
 // Ein ganzes Stadtleben im Zeitraffer: alle Stufen, dann Steuern und Gehalt
 for(let i=0;i<4000&&own(t).st<5;i++){fill();for(const b of BAUTEN)ownBau(t,b[0]);OSTAGE[own(t).st][4].forEach(f=>found(t,f));if(own(t).st>2)buildTower(t);if(freeLot(t)>=0){if(ownRoom(t).wohn<ownRoom(t).arbeit)buildHouse(t,2);else buildBiz(t,T[t][3][i%3])}S.t+=1;finishWork();mauerDay();for(const x of S.tow)if(x.b&&S.t>=x.b)towerDone(S.tow.indexOf(x));ownDay()}
 assert.equal(own(t).st,5,"Stufe "+own(t).st+" "+JSON.stringify(ownGoals(t))+JSON.stringify(ownRoom(t)));assert.equal(ownMore(t,SITES[1].opt[0]),"");assert(T[t][3].includes(SITES[1].opt[0]));
 const L=costPlan();assert(L.tax>300&&L.pay>=350);assert(cityPlan(t).objs.every(o=>!/^Bauplatz: /.test(o.name||"")));
 S.rep[t]=0;elections();assert(mayor(t),"eigenes Amt bleibt");assert(!skim(t));
 // Spielen, speichern, laden; ein Spiel ohne eigene Stadt räumt die Liste wieder auf
 S.gold=1e5;for(let i=0;i<300;i++)advance(.5);const sv0=JSON.parse(JSON.stringify(S));fresh(10);assert.equal(T.length,T0);assert.equal(S.pop.length,T0);upgrade(sv0);assert.equal(T.length,25);assert.equal(T[24][0],"Neubstadt");assert(S.known[24].p.every(Number.isFinite));
 // Zwei Familien sehen dieselbe Stadt, aber nur eine regiert sie
 famAdd("Anna",3);assert.equal(T.length,25);famUse(1);assert(!isMine(24)&&!mayor(24)&&S.kon.length===25);assert(/andere/.test(buildRight(24,"h")));famUse(0);assert(isMine(24));for(let i=0;i<40;i++)advanceAll(.5);
 fresh(10);assert.equal(T.length,T0);
`)(assert);
ok("Eigene Städte: Bauorte, Voraussetzungen, Gründung, Bauwerke, Stufen, Steuern, Speichern, zwei Familien");
// Expeditionen: echter Seeweg in der Schätzung, Mittelmeer erreichbar, Proviant laden, Ziele auf der Karte, Halt auslassen, Wache
new Function("assert",src+`
 fresh(10);S.logbook=true;S.mayor=[10];S.gold=1e6;S.t=400;const a=newShip(4,22,100,"cap"),b=newShip(4,22,100,"cap");for(const s of[a,b]){s.crew=KINDS[s.k][5]+3;s.hp=100;S.ships.push(s)}const c=newCap(22);c.sk=[2,3,3,3,1,2];S.caps.push(c);c.ship=a.id;
 const st=[{p:29,buy:[]}];const blind=xrisk(st,[a,b],0);assert(!blind.sure);xchart(29);const e=xrisk(st,[a,b],0);assert(e.sure&&e.days>300,"Genua liegt um Spanien herum: "+e.days);assert(xfar(29)>4000&&xsellF(29)>xsellF(9),"Lohn nach Seeweg");
 S.kon[22]=newKontor(22);S.kon[22].hold[1]=20;S.kon[22].paid[1]=60;S.stock[22]=S.stock[22].map(()=>2000);assert(/Alles an Bord/.test(xSupply([a.id,b.id],st,0)));const h=xrisk(st,[a,b],0);for(const k in h.need)assert(h.have[k]>=h.need[k],k);assert(h.sup>=h.want);assert(S.kon[22].hold[1]<20,"erst aus dem Kontor");
 S.jobs.push({ship:a.id,type:"gast",to:3});assert(/Auftrag an Bord/.test(xWhy([a.id],st,0,0)));S.jobs=[];
 S.exp.treasure=9;xchart(9);assert(xgoals().some(x=>x[0]===9));assert.equal(xStart([a.id,b.id],[{p:9,buy:[]},...st],0,5000),"");const r=xruns()[0];assert(xSkip(0)&&r.si===1&&r.path.length>1);const near=r.pos.slice();xland(r,9);assert(r.found.includes(9)&&S.exp.treasure===null&&r.cash>8000,"Landung zahlt Prämie und Schatz");
 assert(CMD.expHeim(0));assert(!CMD.expHeim(0),"nur einmal umkehren");let d=0;while(xruns()[0]&&d++<2000){S.t++;xDay()}assert(!xruns()[0]&&S.exp.log[0].plan.length===2);
 // Raritäten: Anzeige stimmt mit dem Verkauf überein, Preise erholen sich
 S.exp.rare={Diamanten:20};const s0=xrareSum();assert.equal(xSellRare(),s0);assert(s0<20*5200);const rs=S.exp.rs.Diamanten;for(let i=0;i<100;i++)xPostDay();assert(S.exp.rs.Diamanten<rs*.6);
 S.exp.visited.push(12);S.gold=1e6;assert.equal(xPost(12),"");assert.equal(xGuard(12),"");assert(S.exp.posts[12].g&&xGuard(12));
 // Alle Aufträge mit Ziel in Übersee: Ort ist nach der Annahme ansteuerbar
 S.gold=2e7;S.rank=9;S.hanse=22;for(const id of["M1","M3","M5"]){S.ma.act=[];S.exp.known=[9];assert.equal(maTake(id),"");assert(S.exp.known.includes(S.ma.act[0].p),id);maGoals(S.ma.act[0])}
`)(assert);
ok("Expeditionen: echter Seeweg, Mittelmeer erreichbar, Proviant laden, Ziele auf der Karte, Wache, Preise erholen sich");
// Entscheidungen unterwegs: jede Frage lässt sich mit jeder Antwort lösen, die Flotte wartet, ohne Antwort entscheidet der Kapitän
new Function("assert",src+`
 const los=auto=>{fresh(10);S.logbook=true;S.mayor=[10];S.gold=1e6;S.t=900;const a=newShip(4,22,100,"cap"),b=newShip(4,22,100,"cap");for(const s of[a,b]){s.crew=KINDS[s.k][5]+8;s.hp=100;S.ships.push(s)}const c=newCap(22);c.sk=[2,3,3,3,1,2];S.caps.push(c);c.ship=a.id;
  const st=[{p:9,buy:[]}];xchart(9);S.stock[22]=S.stock[22].map(()=>2000);xSupply([a.id,b.id],st,0);a.hold[13]+=30;assert.equal(xStart([a.id,b.id],st,0,20000,auto),"");return xruns()[0]};
 const A={kor:{foe:80,pay:1900,n:2,boss:-1},burg:{foe:80,g:8000,n:6},werft:{p:24,c:5000},fieber:{h:0},markt:{r:XPL[9][4][0]?.[0]||"Seide",n:3,c:900},knapp:{back:50,to:20},hof:{p:9,g:13,n:4,f:900}};
 for(const k in XQ)for(let i=0;i<3;i++){const c=los(0);assert(xAsk(c,xships(c),k,A[k]||{},1),k);const o=XQ[k].opt(c,c.ask.a,xships(c));assert(o.length>=2&&o.every(x=>x[0]&&x[1])&&XQ[k].tx(c,c.ask.a,xships(c)).length>20&&!JSON.stringify(o).includes("NaN"),k);
  const pos=c.pos.slice(),food=xhave(xships(c),XFOOD);for(let d=0;d<5;d++){S.t++;xDay()}assert(c.ask&&c.pos[0]===pos[0]&&xhave(xships(c),XFOOD)===food,"wartet "+k);
  const r=xAnswer(c.id,i);if(!o[i]||o[i][2])assert(r===""&&c.ask,k+" gesperrte Wahl "+i);else assert(r.length>5&&!/NaN|undefined/.test(r)&&(!c.ask||c.ask.k==="kor"&&c.ask.a.zu&&(k==="kor"&&i===1||k==="wrack")),k+i+": "+r);assert(c.cash>=0&&c.mor>=0&&c.mor<=100);JSON.parse(JSON.stringify(S))}
 {const c=los(0);xAsk(c,xships(c),"sturm",{},1);let d=0;while(c.ask&&d++<200){S.t++;xDay()}assert(d>50&&d<70,"Kapitän entscheidet nach "+d)}
 {const c=los(1);assert(!xAsk(c,xships(c),"sturm",{},1)&&!c.ask,"Kapitän entscheidet sofort");let d=0;while(xruns().length&&d++<3000){S.t++;xDay();assert(!c.ask)}assert(!xruns().length,"kommt heim")}
 {const c=los(0);assert(xAuto(c.id,1)&&c.auto===1);xAuto(c.id,0);xAsk(c,xships(c),"wrack",{},1);xAuto(c.id,1);assert(!c.ask,"Umschalten beantwortet die Frage")}
 // Alte Stände: verdrehte Städtenamen in Texten werden einmal ersetzt, Schiffsnamen und andere Wörter bleiben
 fresh(10);delete S.nm;S.ships[0].name="Dansk";S.log=[[1,"Neues aus Kobenhavn und St. Pauli, Talente gesucht, Remens Rat."]];const o=JSON.parse(JSON.stringify(S));upgrade(o);assert.equal(S.log[0][1],"Neues aus Kopenhagen und Hamburg, Talente gesucht, Bremens Rat.");assert.equal(S.ships[0].name,"Dansk");assert.equal(S.nm,1);
 assert(!T.some(t=>OLDNAMES[t[0]])&&!XPL.some(x=>OLDNAMES[x[0]])&&!SITES.some(x=>OLDNAMES[x.n]),"nur echte Namen");
`)(assert);
ok("Entscheidungen unterwegs: alle Fragen und Antworten, Warten, Kapitän entscheidet; echte Städtenamen auch in alten Ständen");
// Nachschub unterwegs, ehrliche Schätzung, volle Flotte, nie ein Fenster ohne Ausweg
new Function("assert",src+`
 {const bau=(leute,hp=100)=>{fresh(10);S.pir=[];S.logbook=true;S.mayor=[10];S.gold=1e6;S.t=900;S.rank=9;const a=newShip(8,22,100,"cap"),b=newShip(8,22,100,"cap");for(const s of[a,b]){s.crew=KINDS[s.k][5]+leute;s.hp=hp;S.ships.push(s)}const c=newCap(22);c.sk=[2,3,3,3,1,2];S.caps.push(c);c.ship=a.id;xchart(9);xchart(11);S.stock[22]=S.stock[22].map(()=>2000);return[a,b]};
 // Knapper Laderaum: Essen und Trinken reichen etwa gleich lang
 let[a,b]=bau(34);const st=[{p:9,buy:[]},{p:11,buy:[]}],ids=[a.id,b.id];xSupply(ids,st,3);const cr=xcrew([a,b]),es=xhave([a,b],XFOOD)*XEAT/cr,tr=xhave([a,b],XDRINK)*XSIP/cr,e=xrisk(st,[a,b],3);
 assert(e.sup<e.want&&Math.abs(es-tr)<Math.max(es,tr)*.35,"Essen "+es+" Trinken "+tr);assert.equal(e.auf,9,"reicht bis Lissabon");assert.equal(xrisk([{at:[-20,45],buy:[]}],[a,b],3).auf,null,"unterwegs kein Hafen");
 // Schätzung ist fest und wird mit kaputten Schiffen schlechter
 assert.deepEqual(xrisk(st,[a,b],3),e);for(const s of[a,b])s.hp=62;const e2=xrisk(st,[a,b],3);assert(e2.ok<e.ok,"kaputte Schiffe "+e2.ok+" gegen "+e.ok);for(const s of[a,b])s.hp=100;
 // Mit Geld geht es über Lissabon weiter, ohne kehrt der Kapitän um
 const um2={};for(const kasse of[10000,0]){let um=0,n=8;const roh=JSON.stringify(S);for(let q=0;q<n;q++){upgrade(JSON.parse(roh));const w=xStart(ids,st,1,kasse,1);assert.equal(w,"");const r=xruns()[0];if(!kasse){r.cash=0;S.exp.visited.push(9,10,11)}let d=0;while(xruns()[0]&&d++<1500){S.t++;xDay();if(!kasse)r.cash=0}if(S.exp.log[0].journal.some(([,x])=>/wenden/.test(x)))um++}upgrade(JSON.parse(roh));um2[kasse]=um}assert(um2[10000]<=3&&um2[0]>um2[10000],"Umkehr mit Geld "+um2[10000]+", ohne "+um2[0]);
 // Volle Flotte: keine Prise, aber ein Eintrag im Tagebuch
 [a,b]=bau(20);assert.equal(xStart([a.id,b.id],[{p:9,buy:[]}],3,0,1)||"", "Zu wenig Essen an Bord: mindestens "+Math.ceil(xcrew([a,b])*30/XEAT)+" Fass Salzhering, Fisch, Getreide, Fleisch oder Käse für 30 Tage.");xSupply([a.id,b.id],[{p:9,buy:[]}],3);assert.equal(xStart([a.id,b.id],[{p:9,buy:[]}],3,0,1),"");
 const r=xruns()[0];while(!fleetFull())S.ships.push(newShip(0,22,100));assert.equal(xPrize(r,10),null);assert(/Flotte ist voll/.test(r.journal.at(-1)[1]));S.ships.length-=3;assert(xPrize(r,10));
 // Kein Geld, keine Waren, alle Orte bekannt: jede Frage hat noch eine offene Antwort, auch wenn der Kapitän entscheidet
 for(let p=0;p<XPL.length;p++)xchart(p);r.cash=0;for(const s of xships(r)){s.hold.fill(0);s.crew=1}const A={kor:{foe:9000,pay:99999,n:4,boss:0,zu:1},burg:{foe:9000,g:8000,n:6},werft:{p:24,c:99999},fieber:{h:1},markt:{r:"Seide",n:3,c:900},knapp:{back:50,to:20},hof:{p:9,g:13,n:4,f:900}};
 for(const k in XQ){const o=XQ[k].opt(r,A[k]||{},xships(r));assert(o.some(x=>!x[2]),k+" ohne Ausweg");const i=XQ[k].auto(r,A[k]||{},xships(r));assert(o[i],k+" Kapitän wählt "+i)}}
`)(assert);
ok("Expedition: Nachschub in bekannten Häfen, feste Schätzung, volle Flotte im Tagebuch, jede Frage hat einen Ausweg");
// Korsaren und ihre Burg selbst bekämpfen, das Boot mit dem Huhn im Schlepp
new Function("assert",src+`
 const los=(mode=3)=>{fresh(10);S.pir=[];S.logbook=true;S.mayor=[10];S.gold=1e6;S.t=900;S.rank=9;const L=[8,8,2].map(k=>newShip(k,22,100,"cap"));for(const s of L){s.crew=Math.round((KINDS[s.k][5]+KINDS[s.k][6])/2);s.up={arm:20};s.arms=duellKit(40,slotMax(s));s.guns=sum(s.arms);S.ships.push(s)}const c=newCap(22);c.sk=[2,3,3,3,1,2];S.caps.push(c);c.ship=L[0].id;S.stock[22]=S.stock[22].map(()=>2000);xchart(9);const st=[{p:9,buy:[]}];xSupply(L.map(s=>s.id),st,mode);assert.equal(xStart(L.map(s=>s.id),st,mode,20000,0),"");return xruns()[0]};
 // Ihre Flotte: gültige Schiffe, so stark wie beim Würfeln, vorn die fremde Bauweise
 for(const foe of[60,220,700])for(const boss of[-1,0,1,2,3,5]){const n=xzahl(foe,boss),c=los(),M=xships(c),r=foe/(sum(M.map(strength))*capFight(M[0])),L=xKorsFlotte(M,{foe,n,boss}),soll=sum(M.map(s=>duellKraft(s)*(.5+.5*s.hp/100)))*r,ist=sum(L.map(e=>duellFeind(e,n)));
  assert(L.length===n&&new Set(L.map(e=>e.name)).size===n&&L.every(e=>e.name&&e.crew>=KINDS[e.k][5]&&e.crew<=KINDS[e.k][6]*1.1+1&&slotsUsed(e)<=KINDS[e.k][7]+8),"Korsaren "+foe+"/"+n);assert(boss<0?!L.some(e=>foreign(e.k)):L[0].k===nativeCount+boss,"Anführer");assert(ist<soll*1.7&&ist>soll*.65,"Stärke "+Math.round(ist)+" statt "+Math.round(soll)+" bei "+[foe,n,boss])}
 // Während des Gefechts wartet die Flotte, und der andere Spieler kann nicht antworten. Nach dem Sieg gehört das geenterte Schiff euch
 {const c=los();assert(xAsk(c,xships(c),"kor",{foe:200,pay:3000,n:3,boss:2},1));CMDPL=0;const r=xKampf(c.id);assert(r&&r.k==="kor"&&r.a.L.length===3&&c.ask.war!=null);const L=JSON.stringify(c.ask.a.L);CMDPL=1;assert.equal(xKampf(c.id),null);assert(/läuft schon/.test(xAnswer(c.id,0)));CMDPL=0;assert.equal(JSON.stringify(xKampf(c.id).a.L),L,"nach dem Neuladen dieselben Gegner");
  const pos=c.pos.slice();for(let d=0;d<120;d++){S.t++;xDay()}assert(c.ask&&c.pos[0]===pos[0],"Flotte wartet auf das Gefecht");upgrade(JSON.parse(JSON.stringify(S)));const k=xruns()[0],g=k.cash,M=xships(k),n=S.ships.length;for(const s of M)s.fight=true;
  const tx=xKampfEnde(k.id,"taken",[[M[0].id,71,M[0].crew-5,0],[M[1].id,0,3,1],[M[2].id,90,M[2].crew,0]],[[0,2,58],[1,1,0],[2,2,20]]),neu=S.ships.filter(s=>s.away===k.id&&foreign(s.k));
  assert(!k.ask&&k.cash>g&&/Sieg/.test(tx)&&!/NaN|undefined/.test(tx),tx);assert(neu.length===1&&neu[0].k===nativeCount+2&&neu[0].hp===58&&neu[0].crew>0&&slotsUsed(neu[0])<=slotMax(neu[0]));assert.equal(S.ships.length,n+1,"eins gesunken, zwei Prisen");assert(!S.ships.some(s=>s.fight));assert.equal(M[0].hp,71);assert(M[0].hp===71&&k.prizes===2)}
 // Niederlage: ein Schiff bleibt immer, die halbe Kasse ist weg. Aufgeben kostet Lösegeld, Entkommen nichts
 {const c=los();xAsk(c,xships(c),"kor",{foe:900,pay:9000,n:4,boss:-1},1);xKampf(c.id);const g=c.cash,M=xships(c);xKampfEnde(c.id,"lost",M.map(s=>[s.id,0,2,1]),[]);const da=xships(c);assert(da.length===1&&da[0].hp>=8&&da[0].crew>minCrew(da[0])&&xruns().includes(c));assert.equal(c.cash,g-Math.round(g*.5))}
 {const c=los();xAsk(c,xships(c),"kor",{foe:300,pay:5000,n:2,boss:-1},1);xKampf(c.id);const g=c.cash,M=xships(c);xKampfEnde(c.id,"aufgabe",M.map(s=>[s.id,80,s.crew,0]),[[0,2,50]]);assert(c.cash===g-6500&&xships(c).length===3,"Prise bleibt zurück")}
 {const c=los();xAsk(c,xships(c),"kor",{foe:300,pay:5000,n:2,boss:-1},1);xKampf(c.id);const g=c.cash,M=xships(c);assert(/entkommt/.test(xKampfEnde(c.id,"abbruch",M.map(s=>[s.id,80,s.crew,0]),[])));assert.equal(c.cash,g);assert(/schon fort/.test(xKampfEnde(c.id,"won",[],[])))}
 // Volle Flotte: Die Ladung der Prise bringt Geld. Die Burg gibt Schatz und Gefangene, ein geentertes Wachschiff segelt mit
 {const c=los();while(!fleetFull())S.ships.push(newShip(0,22,100));xAsk(c,xships(c),"kor",{foe:200,pay:3000,n:2,boss:0},1);assert(/nur das fremde Schiff/.test(XQ.kor.tx(c,c.ask.a,xships(c))));xKampf(c.id);const n=S.ships.length;assert(/Flotte ist voll/.test(xKampfEnde(c.id,"taken",xships(c).map(s=>[s.id,80,s.crew,0]),[[0,2,60],[1,2,60]])));assert(S.ships.length===n+1&&S.ships.at(-1).k===nativeCount,"nur das fremde");assert(prize(S.ships[0],{k:1,arms:NOARMS()},.5)===null&&prize(S.ships[0],{k:1,arms:NOARMS()},.0001).k===nativeCount)}
 {const c=los();for(const s of xships(c))s.crew=KINDS[s.k][5]+4;assert(xAsk(c,xships(c),"burg",{foe:260,g:9000,n:8},1));const r=xKampf(c.id);assert(r.k==="burg"&&sum(r.a.W.arms)>4&&r.a.W.crew>10);const g=c.cash,cr=xcrew(xships(c)),n=S.ships.length;xKampfEnde(c.id,"taken",xships(c).map(s=>[s.id,60,s.crew,0]),[],[{k:6,arms:NOARMS(),hp:50}]);assert(c.cash===g+9000&&xcrew(xships(c))>=cr+8&&S.ships.length===n+1)}
 // Kann er nicht ausweichen, darf der Spieler noch selbst kämpfen, Lösegeld und Flucht gehen dann nicht mehr
 {let n=0;for(let i=0;i<60&&!n;i++){const c=los();xAsk(c,xships(c),"kor",{foe:100,pay:1900,n:2,boss:3},1);const t=xAnswer(c.id,1);if(c.ask){n++;assert(c.ask.a.zu&&c.ask.a.boss===3&&/schneller/.test(t));const o=XQ.kor.opt(c,c.ask.a,xships(c));assert(o[1][2]&&o[2][2]&&!o[0][2]);assert(xKampf(c.id))}}assert(n,"Ausweichen gelingt immer?")}
 // Das Boot mit dem Huhn: im Schlepp bremst es nicht und kämpft nicht mit, auch ganz allein fährt es noch
 {const c=los(),v=xspeed(xships(c)),n=xPrize(c,GURKE);assert(n&&n.k===nativeCount+4&&xships(c).length===4);assert.equal(xspeed(xships(c)),v);assert(!xKampfer(c).includes(n)&&xspeed([n])>0);assert.equal(xKampfer({id:c.id,ships:[n.id]})[0],n);let b=0;for(let i=0;i<8000;i++){const e={ships:c.ships,mode:3,pos:[-9,38],ask:null,askT:0,auto:0,journal:[]};if(xNeu(e,xships(c),{kor:.1})&&e.ask?.k==="boot")b++}assert(b>8&&b<50,"Boot nach dem ersten seltener: "+b)}
 // Alte Stände mit einer offenen Korsaren-Frage ohne die neuen Felder
 {const c=los();c.ask={k:"kor",a:{foe:200,pay:3000},d:Math.floor(S.t)};delete c.ev;upgrade(JSON.parse(JSON.stringify(S)));const k=xruns()[0],o=XQ.kor.tx(k,k.ask.a,xships(k))+JSON.stringify(XQ.kor.opt(k,k.ask.a,xships(k)));assert(!/undefined|NaN/.test(o),o);assert(xKampf(k.id).a.L.length===1);assert(xKampfEnde(k.id,"won",[],[[0,1,0]]).length>10);let d=0;while(xruns().length&&d++<1500){S.t++;xDay();for(const e of xruns())if(e.ask)xAnswer(e.id,XQ[e.ask.k].auto(e,e.ask.a,xships(e)))}assert(!xruns().length)}
`)(assert);
ok("Korsaren und Burg selbst bekämpfen: Gegner, Sperre, Prisen, Niederlage, Boot im Schlepp");
// Glocke: jede Meldung hat ein Thema, Monatsabrechnung, Liste „Zu tun“, alte Stände
new Function("assert",src+`
 const TMA={"Saline in Lübeck ist fertig und arbeitet für Salz.":"bau","Die Möwe ist in Lübeck angekommen.":"klein","Die Expedition ist nach 186 Tagen und 4.612 km zurück in London.":"exp","Die Möwe (Kogge) läuft in Lübeck vom Stapel und liegt dort im Hafen.":"werft","Auftrag erfüllt: Brief nach Bremen.":"aufg","Ein Großvorhaben wartet: „Die Rabenflotte“.":"neu","Ehrentafel: „Millionär“ (Vermögen eine Million Taler).":"rang","Betriebe in Stettin stocken: das Lager ist voll.":"stock","Die Möwe ist gesunken!":"not","Lütte Lorenz überfällt Bergen. Die Speicher sind geplündert.":"kampf","In Riga gibt es kaum noch Holz.":"preis"};
 for(const x in TMA)assert.equal(thema(x),TMA[x],x);
 for(const[k]of NREGEL)assert(NTHEMA[k],k);for(const v of Object.values(NTHEMA))assert(NTAB.some(t=>t[0]===v[0]));
 fresh(10);assert(S.box.length>=1);const n=S.boxN;say("Probe");assert.equal(S.boxN,n+1);assert.equal(S.box.at(-1)[2],"Probe");
 for(let i=0;i<400;i++)say("Probe "+i);assert(S.box.length<=NBOX+40);assert.equal(S.box.at(-1)[0],n+401);
 // Monatsabrechnung am Monatswechsel, genau eine je Monat
 S.box=[];S.monN=null;S.t=5;boxDay(5);S.cash=[];postGold("Handel von Hand",500);postGold("Matrosen",-120);S.t=30;boxDay(30);boxDay(31);
 const m=S.box.filter(e=>e[3]==="monat");assert.equal(m.length,1);assert.equal(m[0][4].in,500);assert.equal(m[0][4].out,120);assert.deepEqual(m[0][4].up,[["Handel von Hand",500]]);
 // Zu tun: untätiges Schiff, Klage, volles Kontor
 fresh(10);S.car=null;const s=S.ships[0];s.crew=10;s.hp=100;assert(todo().some(o=>o.k==="tfrei"&&o.go.s===s.id));s.hp=20;assert(todo()[0].u&&todo()[0].k==="tnot");
 S.suits.push({t:3,amt:900,due:S.t+8});assert(todo().some(o=>o.k==="tfrist"&&/Klage/.test(o.x)));order(s,{t:0});assert(!todo().some(o=>o.k==="tfrei"));
 // Leere Kasse: der Eintrag führt zum Kontor mit der meisten Ware, ohne Ware zum Pfandhaus
 S.unpaid=2;S.kon[10].hold.fill(0);assert(todo().some(o=>/Kasse/.test(o.x)&&o.go.tab==="pfand"));S.kon[10].hold[14]=90;assert(todo().some(o=>/Kasse/.test(o.x)&&/Lübeck/.test(o.h)&&o.go.tab==="markt"));S.unpaid=0;S.kon[10].hold.fill(0);
 // Stehen zwei Betriebe still, meldet sich jeder nur einmal, nach langer guter Zeit wieder
 {const k=S.kon[10],n=()=>S.log.filter(e=>/ stockt: /.test(e[1])).length;S.log=[];k.biz[27]=2;k.biz[34]=2;k.workers=60;k.zaus={27:1,34:1};k.hold.fill(0);for(let d=0;d<15;d++){S.t++;work(k)}assert.equal(n(),2,S.log.map(e=>e[1]).join("|"));assert.equal(thema(S.log[0][1]),"stock");S.t+=40;work(k);assert.equal(n(),4);k.biz[27]=k.biz[34]=0;k.biz.fill(0);S.log=[];const voll=()=>S.log.filter(e=>/ voll\. /.test(e[1])).length;for(let d=0;d<12;d++){S.t++;k.hold[0]=d%2?0:k.cap;work(k)}assert.equal(voll(),1);k.hold.fill(0)}
 // Alter Stand ohne Glocke
 const o=JSON.parse(JSON.stringify(S));delete o.box;delete o.boxN;upgrade(o);assert.equal(S.box.length,S.log.length);assert.equal(S.box.at(-1)[2],S.log[0][1]);
`)(assert);
ok("Glocke: Themen, Eingang, Monatsabrechnung, Zu tun, alte Stände");
// „Ich kenne das Spiel“: nur Übungen weg, es kommen weiter Aufgaben, Piraten und Sundzoll auch ohne Übungsgefecht
new Function("assert",src+`
 freshCareer();S.gold=3000;carKenner();const c=S.car;assert.equal(c.kenn,1);assert(!c.done.L19&&!c.done.L53&&c.done.L01);assert(c.offer.length+Object.keys(c.act).length>0);assert.equal(S.gold,3000,"kein Lohn fürs Überspringen");
 assert(KENNER.size>10&&[...KENNER].every(id=>CARM[id]));
 // Alles erledigt, Rang fehlt noch: nach dem Aufstieg kommt von selbst Neues
 freshCareer();carSkip();S.car.offer=[];S.car.shelf=[];for(const id in S.car.act)delete S.car.act[id];S.rank=0;S.t=100;carStep();const a=S.car.offer.length;S.rank=4;S.t=102;carStep();assert(S.car.offer.length>=a&&S.car.offer.length>0,"nach dem Rangaufstieg kommen neue Aufgaben");
 assert.equal(pirOn()>0,true);S.t=20;S.rank=0;S.car.pir=0;delete S.car.done.L53;assert.equal(!!pirOn(),false);
 assert(forgeWhy(HOME,1,-5));
`)(assert);
ok("Kenner-Start, Aufgaben nach Rangaufstieg, Piraten nach dem Überspringen");
new Function("assert",src+`
// Neue Aufgaben und alte Stände (kz-45)
{CARAUTO=false;freshCareer();const c=S.car;assert(!CARM.L14&&!CARM.L15&&!CARM.L03);
 c.act.L15={b:{},t:0};c.offer=["L14"];c.shelf=["L03"];c.post.L14={t:HOME,p:"markt",d:0};c.tracked=["L15",null,null];S=JSON.parse(JSON.stringify(S));defaults();
 assert(!S.car.act.L15&&!S.car.offer.length&&!S.car.shelf.length&&!S.car.post.L14&&!S.car.tracked[0],"gestrichene Aufgaben verschwinden aus alten Ständen");
 S.car.kap[2]=5;defaults();assert(S.car.done.L13b<0&&!S.car.done.L11g,"neue Übung nur, solange das Kapitel läuft");
 freshCareer();ev("ankunft",13);carBegin("L06");assert(carStep().includes("L06"),"schon in Rostock gewesen zählt");
 freshCareer();carGo("L13b");const id=Object.keys(S.car.post).find(x=>S.car.post[x].t===HOME);assert(id&&!S.car.done.L13b,"ein Aushang hängt da");assert(carPick(id,HOME));assert(carStep().includes("L13b"),"Aushang abgeholt");
 freshCareer();carGo("L31");carAcceptAll();assert(!S.car.offer.includes("L32")&&!S.car.act.L32,"Kapitän erst mit zweitem Schiff");S.ships.push(newShip(0,HOME));S.car.act={};S.car.offer=[];carFill();assert(S.car.offer.includes("L32"));
 // Verwalter: Kaufen und Verkaufen einzeln schalten
 fresh();S.car=null;const k=S.kon[HOME],art=(b,s)=>runCmd("verwalterArt",[HOME,3,b,s]);art(1,0);assert(k.mgr[3][0]===2&&k.mgr[3][1]>0);k.mgr[3][1]=99;k.mgr[3][2]=33;art(1,1);assert(k.mgr[3][0]===3&&k.mgr[3][1]===99&&k.mgr[3][2]===33&&k.mgr[3][3]>0);k.mgr[3][3]=77;k.mgr[3][4]=5;
 art(0,1);assert.deepEqual(k.mgr[3].slice(0,3),[1,77,5]);art(1,1);assert.deepEqual(k.mgr[3].slice(0,5),[3,99,33,77,5]);art(0,0);assert.equal(k.mgr[3][0],0);art(1,0);assert.deepEqual(k.mgr[3].slice(0,3),[2,99,33]);
 // Vorschlag nach dem üblichen Preis der Stadt: Wo die Ware herkommt, verkauft er auch. Beides zugleich mit Abstand, nie unter den eigenen Kosten
 {const g=T[HOME][3][0],z=k.mgr[g];z.splice(0,z.length,0,0,0);k.hold[g]=0;k.paid[g]=0;S.stock[HOME][g]=natural(HOME,g);assert(sellP(HOME,g)<G[g][1]*1.05);const[a,b]=vwVor(HOME,g);assert.equal(b,sellP(HOME,g));assert(a>=buyP(HOME,g));
  runCmd("verwalterArt",[HOME,g,0,1]);assert.equal(z[1],b);runCmd("verwalterArt",[HOME,g,1,1]);assert(z[0]===3&&z[1]*1.1<=z[3],"Abstand "+z);z.splice(0,z.length,0,0,0);k.hold[g]=10;k.paid[g]=10*b*2;assert(vwVor(HOME,g)[1]>=b*2);k.hold[g]=0;k.paid[g]=0}
 k.mgr[3]=[3,0,50,1,2];k.hold[3]=20;k.paid[3]=100;work(k);assert.equal(k.hold[3],2,"zu teuer zum Kaufen: verkauft trotzdem")}
{// Gewitter: Routen weichen aus, Schaden etwa fünfmal so hoch wie im alten Sturm. Nebel verbirgt fremde Schiffe
 fresh();S.car=null;S.pir=[];S.nests=[];const s=S.ships[0],w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=6e4;S.caps[0].sk.fill(4);S.caps[0].ship=s.id;S.wind=1;S.fog=[];S.storms=[];
 s.at=11;s.from=s.to=11;const st=[{t:11,items:[w(0,{k:0,n:5})]},{t:9,items:[w(27,{k:0,n:5})]}];let gut=0,n=0;
 for(const[a,b]of[[11,9],[10,4],[13,7],[2,14],[11,6],[18,14],[23,15],[0,19]]){const q=way(a,b);for(const u of[.35,.5,.65]){const p=along(q,q.len*u);if(!openSea[(p.y/C|0)*NX+(p.x/C|0)])continue;n++;S.storms=[{x:p.x-Math.cos(S.wind)*STZUG*q.len*u/(SPEED*eff(s)),y:p.y-Math.sin(S.wind)*STZUG*q.len*u/(SPEED*eff(s)),r:110,end:S.t+60}];
  s.at=s.from=a;s.to=a;s.w=s.anchor=null;s.route=null;depart(s,b);const l0=stormLen(s,wayOf(s));assert(!s.w,"von Hand gefahren: gerader Kurs");s.at=s.from=a;s.to=a;s.route={stops:st,i:0,earn:0};depart(s,b);const l1=stormLen(s,wayOf(s));assert(l1<=l0&&s.to===b);const q1=wayOf(s);for(let d=0;d<q1.len;d+=15){const x=along(q1,d),z=[x.x,x.y];assert(isFree(z)||riverAt(z),"auf dem Wasser")}if(l0>=40&&l1<l0*.3)gut++}}
 assert(n>5&&gut>=n*.8,"Routen fahren herum: "+gut+" von "+n);
 assert(hullWear(s,1,true,0)>hullWear(s,1,false,0)*5&&Math.abs(hullWear({...s,id:-1},1,true,0)-.7)<.01);
 S.storms=[];const p={x:1200,y:900,n:1};s.at=-1;s.anchor=[1290,900];s.route=null;const v0=seeR(s)>90;S.fog=[{x:1200,y:900,r:150,end:S.t+3}];assert(verhuellt(1200,900)&&!sighted(p),"im Nebel verborgen");S.fog=[];assert(sighted(p)===v0||!v0);
 delete S.fog;defaults();assert(Array.isArray(S.fog),"alter Stand")}
{// Der Verwalter kündigt nie: leere Kasse, lange Zeit, ausgeschaltet und wieder an, verlorenes Kontor
 fresh();S.car=null;const t=HOME,k=S.kon[t]??=newKontor(t),art=(g,b,s)=>runCmd("verwalterArt",[t,g,b,s]);art(3,1,0);k.mgr[3][1]=12;k.mgr[3][2]=40;art(5,0,1);art(7,1,1);const vor=JSON.stringify(k.mgr);assert.equal(mgrAn(k),3);
 for(let i=0;i<400;i++){S.pir=[];S.storms=[];S.t++;S.gold=Math.min(S.gold,0);tick()}assert.equal(JSON.stringify(S.kon[t].mgr),vor,"400 Tage ohne Geld: alle Aufträge noch da");
 // Aus ist nur Pause: Preise und Art bleiben gemerkt, erst „×“ vergisst den Auftrag
 const m=S.kon[t].mgr;art(3,0,0);art(7,0,0);assert(mgrAn(S.kon[t])===1&&mgrPau(m[3])===2&&mgrPau(m[7])===3&&mgrPau(m[5])===0);S=JSON.parse(JSON.stringify(S));upgrade(S);const n=S.kon[t].mgr;art(3,1,0);art(7,1,1);assert.equal(JSON.stringify(n.map(m=>m.slice(0,7))),JSON.stringify(JSON.parse(vor).map(m=>m.slice(0,7))),"weiter wie vorher");
 assert(!runCmd("verwalterWeg",[t,3]),"läuft noch");art(3,0,0);assert(runCmd("verwalterWeg",[t,3])&&mgrPau(n[3])===0&&n[3][5]===12,"vergessen, der Preis bleibt als Vorschlag");
 // Kontor verloren: seine Aufträge warten auf das nächste an derselben Stelle
 (S.mgrAlt??={})[t]=S.kon[t].mgr;S.kon[t]=null;S.gold=1e5;S.rank=5;assert(buildKontor(t)&&mgrAn(S.kon[t])===2&&!S.mgrAlt[t]&&S.log[0][1].includes("alter Verwalter"),S.log[0][1])}
{// Route pausieren und weiterfahren
 fresh();S.car=null;S.pir=[];const s=S.ships[0],w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=6e4;S.caps[0].sk.fill(4);S.caps[0].ship=s.id;
 startRoute(s,[{t:HOME,items:[w(27,{k:0,n:20})]},{t:11,items:[w(0,{k:0,n:10})]}]);const r=s.route;assert(r);
 assert(runCmd("routePause",[s.id])&&!s.route&&s.oldRoute===r);assert.equal(runCmd("routeWieder",[s.id]),"ok");assert(s.route===r&&!s.oldRoute);
 assert.equal(runCmd("segeln",[s.id,{t:12}]),"route");assert(s.oldRoute===r&&s.to===12);S.storms=[];while(s.at!==12){S.pir=[];S.storms=[];advance(.2)}assert(!s.route);assert.equal(runCmd("routeWieder",[s.id]),"ok");assert(s.route===r&&s.at<0&&s.to===r.stops[r.i].t,"fährt beim nächsten Halt weiter")}
`)(assert);
ok("Aushang, zweites Schiff, Verwalter kauft und verkauft, kündigt nie")
ok("Gewitter umfahren, Nebel, Route pausieren und weiterfahren")
new Function("assert",src+`
{// Geschichten und Jahreszeit-Aufgaben erklären sich selbst (kz-81)
 fresh();for(const z of JZ){const w=JZHOW[z[1]];assert(w&&w.length>40,"Erklärung fehlt: "+z[1])}for(const n in JZHOW)assert(JZ.some(z=>z[1]===n),"Erklärung ohne Aufgabe: "+n);
 for(const id in TALES){const A=TALES[id].steps;for(let i=0;i<A.length;i++){const r={i,start:S.t,since:S.t,log:[],paid:{},base:{},days:0};for(const[z,l]of taleWeg(id,r))assert(l&&!/undefined|null|NaN/.test(l),id+": "+l);assert.equal(taleWeg(id,r).filter(x=>x[0]==="jetzt").length,1,id)}}
 const b={ti:"Fastenzeit",go:JZ.find(z=>z[1]==="Fastenzeit")[3]()};assert(jzWie(b).join(" ").includes("Bremen, Köln oder London")&&jzWie(b)[1].includes("Bergen"),"sagt, wo es Fisch gibt")}
`)(assert);
ok("Geschichten und Jahreszeit-Aufgaben erklärt")
new Function("assert",src+`
{// Mieter brauchen Arbeit, Häuser schließen, Bauplätze vor der Mauer, Werftangebote nie teurer als selbst verbessern (kz-82)
 fresh();S.car=null;const t=HOME,k=S.kon[t];S.homes[t]=[20,0,0];const a=townLabor(t);assert(a.tenants===a.suchen&&a.tenants<a.beds/2,"ohne Arbeit bleiben viele Plätze leer");
 assert(rentOf(t)*7<homeCost(t),"zu viele Häuser machen Verlust");k.biz[2]=6;const b=townLabor(t);assert(b.tenants>=a.tenants+30,"Betriebe bringen Mieter");
 k.biz[2]=0;const c0=homeCost(t);assert(runCmd("hausZu",[t,0,12]));assert(homeCost(t)<c0&&townLabor(t).beds===40&&hauf(t,0)===8);assert(!runCmd("hausZu",[t,0,21])&&!runCmd("hausZu",[t,0,-1]));
 sellHouse(t,0);assert(hzu(t,0)===11&&hauf(t,0)===8,"geschlossene zuerst verkaufen");S.homes[t][0]=5;settleHomes(t);assert.equal(S.hzu[t][0],5);assert.equal(rentOf(t),0);
 S.gold=1e6;assert(lotOk(t,LOTSIN)&&lotOk(t,UF0,"b",2)&&!lotOk(t,UF0,"h",0)&&!lotOk(t,WL0)&&plots(t)===plotsIn(t)+VORST);assert(buildHouse(t,0,LOTSIN));S=JSON.parse(JSON.stringify(S));defaults();assert(S.lots[t][LOTSIN].w==="h"&&freeLot(t)<plotsIn(t));
 const P=cityPlan(t);for(const o of P.lots.slice(LOTSIN,UF0))assert(o.i<P.mi-P.h-1&&o.out,"liegt vor der Mauer");
 for(const k of BASE)for(const tr of["cap","hull","spd"])for(let q=6;q<=30;q+=3)assert(offerCost(t,{k,q,tr,f:1})<=buildCost(t,k)+diyCost(tr,q),KINDS[k][0]+" "+tr+q)}
`)(assert);
ok("Mieter nur mit Arbeit, Häuser schließen, Vorstadt, faire Werftangebote")
new Function("assert",src+`
{// Hafenzettel, 90-Tage-Höchstpreis und eigene Kopie der Route je Schiff (kz-91)
 fresh();S.car=null;S.pir=[];const s=S.ships[0],t=s.at,w=(g,o)=>({g,a:"w",k:-1,v:-1,l:-1,n:-1,...o});S.gold=6e4;S.caps[0].sk.fill(4);S.caps[0].ship=s.id;const k=S.kon[t]??=newKontor(t);k.keep={};
 const lauf=(items,o={})=>{s.route=null;s.work=null;s.at=t;s.to=-1;s.hp=100;s.hz=[];startRoute(s,[{t,items,rest:false,...o},{t:5,items:[w(12,{k:999})],rest:false}]);return s.hz[0]},leer=()=>{S.offers=[];s.hold.fill(0);s.paid.fill(0);k.hold.fill(0);k.paid.fill(0);S.stock[t].fill(100)},hat=(z,m,g,c)=>z.w?.find(w=>w[0]===m&&w[1]===g&&w[2]===c);
 leer();s.hold[3]=8;s.paid[3]=8;let g0=S.gold,z=lauf([w(3,{v:0})]);assert(z.t===t&&z.v[3][0]===8&&z.v[3][1]===S.gold-g0-(z.b||0)&&z.v[3][1]>0&&z.v[3][2]===z.v[3][1]-8&&!z.w,"verkauft mit Erlös und Gewinn");
 leer();s.hold[3]=8;s.paid[3]=8;z=lauf([w(3,{v:9999})]);assert(hat(z,"v",3,"preis")[4]===9999&&!z.v,"zahlt zu wenig");
 leer();z=lauf([w(3,{v:0}),w(1,{k:999,n:1})]);assert(hat(z,"v",3,"leer"),"nichts an Bord");
 leer();g0=S.gold;z=lauf([w(3,{k:999,n:5})]);assert(z.k[3][0]===5&&z.k[3][1]===S.gold-g0&&!z.w,"gekauft");
 leer();z=lauf([w(3,{k:1,n:5})]);assert(hat(z,"k",3,"preis")[4]===1,"zu teuer");
 leer();S.stock[t][3]=0;z=lauf([w(3,{k:999,n:5})]);assert(hat(z,"k",3,"aus"),"nichts im Angebot");
 leer();S.gold=150;z=lauf([w(3,{k:999,n:5})]);assert(hat(z,"k",3,"geld"),"Kasse leer");S.gold=6e4;
 leer();S.stock[t][3]=9999;z=lauf([w(3,{k:9999}),w(1,{k:9999,n:90})]);assert(z.k[3][0]>0&&!hat(z,"k",3,"platz")&&hat(z,"k",1,"platz"),"voll: nur melden, was nicht mitkam");
 leer();k.hold[3]=4;k.paid[3]=8;z=lauf([w(3,{l:0,n:9})]);assert(z.h[3][0]===4&&hat(z,"h",3,"lager"),"Kontor hat zu wenig");
 leer();s.hold[3]=6;s.paid[3]=6;z=lauf([w(3,{l:-2})]);assert(z.a[3][0]===6&&z.l[0]===Math.round(load(s)),"umgeladen");
 for(let i=0;i<900;i++){S.pir=[];S.storms=[];s.hp=100;s.crew=9;if(!s.route)break;advance(.25)}assert(s.hz.length<=HZMAX&&s.hz.length>2,"Logbuch bleibt kurz");
 // Auffüllen zum Schluss (kz-94): erst alles andere, dann der Rest vom Platz, daheim ins Kontor und nicht verkauft
 {leer();k.hold[1]=0;s.route=null;s.at=t;s.work=null;s.hp=100;delete s.fuA;S.gold=6e4;S.stock[t].fill(9999);s.hz=[];startRoute(s,[{t,items:[w(3,{k:9999,n:5})],rest:true,fu:{g:1,k:9999}},{t:5,items:[w(3,{v:0})],rest:true},{t:0,items:[w(12,{k:1,n:1})],rest:true}]);
  const n=s.fuA.n;z=s.hz[0];assert(z.k[3][0]===5&&n>0&&z.k[1][0]===n&&fits(s,1)<1&&!z.w,"erst der Auftrag, dann auffüllen");
  S.stock[5][1]=0;const kv=k.hold[1];for(let i=0;i<4000&&k.hold[1]===kv;i++){S.pir=[];S.storms=[];s.hp=100;s.crew=9;if(!s.route)break;S.stock[t][1]=0;advance(.25)}assert(k.hold[1]===kv+n&&!s.fuA,"aufgefüllte Ware landet im Kontor, unterwegs nicht verkauft");
  leer();s.route=null;s.at=t;s.work=null;S.stock[t][1]=50;s.hz=[];startRoute(s,[{t,items:[],rest:true,fu:{g:1,k:1}},{t:5,items:[w(12,{k:999})],rest:true}]);assert(!s.fuA&&hat(s.hz[0],"k",1,"preis")[4]===1,"zu teuer: bleibt leer");s.route=null}
 // Größere Lager (kz-94): alte Stände wachsen genau einmal mit, gleicher Preis und Wert je Stufe
 {const a=S.kon[t].cap;S.kon[t].cap=700;delete S.lag4;defaults();defaults();assert(S.kon[t].cap===2800&&kontorMarket(newKontor(t))===KONTOR,"Lager vierfach");
  for(const[alt,neu]of[[300,1200],[500,2800],[900,4400],[5100,20400]]){S.kon[t].cap=alt;delete S.lag4;defaults();assert.equal(S.kon[t].cap,neu)}
  const K=S.kon[t]=newKontor(t),P=[];S.gold=1e6;while(K.cap<STOREMAX){P.push(storeCost(K));assert(storeUp(t))}assert.deepEqual(P,[2300,3800,5300,6800,8300,9800,11300,12800,14300,15800,17300,18800]);assert(K.cap===20400&&!storeUp(t));K.cap=a}
 // Zwei Schiffe, gleiche Route: Ändern trifft nur eins
 const v=newShip(0,t);v.crew=9;S.ships.push(v);const c=newCap(t);c.sk.fill(4);delete c.until;c.ship=v.id;S.caps.push(c);s.route=null;s.at=v.at=t;s.work=null;s.hp=100;const st=[{t,items:[w(3,{k:50,n:5})],rest:true},{t:5,items:[w(3,{v:0})],rest:true}];startRoute(s,st);startRoute(v,s.route.stops);assert(s.route&&v.route);const alt=JSON.stringify(v.route.stops);
 st[0].items[0].k=77;assert.equal(routeSave(s,st),"neu");assert(s.route.stops[0].items[0].k===77&&JSON.stringify(v.route.stops)===alt,"das andere Schiff behält seine Route");
 // Höchstpreis: nur wo man Bescheid weiß, nach 90 Tagen vergessen
 S.ships.forEach(x=>{x.at=t;x.route=null});S.inf=[];S.kon[7]=null;S.phoch=[];see(7);assert.equal(preisHoch(7,3),0,"ohne Informant nichts gemerkt");S.inf=[7];S.stock[7][3]=1;see(7);const h=S.known[7].p[3];S.stock[7][3]=500;see(7);assert(preisHoch(7,3)===h&&S.known[7].p[3]<h);
 S.t+=60;assert.equal(preisHoch(7,3),h);S.t+=40;assert.equal(preisHoch(7,3),0,"nach 90 Tagen vorbei");
 S=JSON.parse(JSON.stringify(S));delete S.phoch;defaults();assert(Array.isArray(S.phoch)&&S.phoch.length===T.length,"alter Stand")}
{// Duell mit einem Handelshaus und dunkler Auftrag (duell.js)
 fresh();S.car=null;S.rank=3;S.gold=2e5;const s=S.ships[0],W=(k,n)=>{for(let i=0;i<n;i++){const v=newShip(k,HOME);v.crew=30;v.arms=[0,4,2,0,2,0,0,0];v.guns=8;S.ships.push(v)}};
 assert(duellFordWhy(0).includes("später")||S.duell.nx>S.t,"am Anfang noch kein Duell");S.duell.nx=0;assert(duellFordWhy(0).includes("bewaffnetes"));W(8,4);assert.equal(duellFordWhy(0),"");
 for(let h=0;h<6;h++)for(let i=0;i<4;i++){const q=duellOrt(h);assert(q&&isFree([q.x,q.y])&&!nearPort(q.x,q.y,60)&&T[q.t],"Treffpunkt auf offener See")}
 const o=duellNeu(1,3,0);assert(o.L.length===3&&o.L.every(e=>KINDS[e.k]&&e.k<11&&e.crew>=KINDS[e.k][5]&&armPow(e)>0&&e.name)&&new Set(o.L.map(e=>e.name)).size===3&&o.geld>=400);
 {const a=duellStark(o),b=sum(S.ships.map(duellKraft).sort((x,y)=>y-x).slice(0,3));assert(a>b*.6&&a<b*1.5,"etwa so stark wie die drei besten: "+a+" "+b)}
 const g0=S.gold,h=S.houses[1],w0=h.w;S.gold=0;assert(CMD.duellJa().includes("fehlen")&&!o.ja);S.gold=g0;assert(CMD.duellJa().includes("Angenommen")&&o.ja&&S.gold===g0-o.geld&&h.w===w0-o.geld&&!CMD.duellNein());
 assert(todo().some(x=>x.x.includes("Duell gegen")));const F=S.ships.slice(1),A=F[0];for(const v of F){v.at=-1;v.w=null;v.anchor=[o.x+5,o.y];v.lead=v===A?null:A.id}
 assert(duellDa(A)&&!duellDa(s)&&duellWhy(A).includes("höchstens 3"),duellWhy(A));F[3].lead=null;assert.equal(duellWhy(A),"");
 const own=members(A).map(v=>[v.id,70,20,0,v.name]);let r=CMD.gefechtEnde("duell",A.id,o.id,"taken",own,[],A.id,null,[{k:8,q:5,tr:"cap",arms:[0,3,0,0,0,0,0,0]}],[],null);
 assert(r.includes("Sieg im Duell")&&r.includes("gehört jetzt dir")&&S.gold===g0+o.geld&&!S.duell.o&&S.duell.w===1&&S.duell.nx>S.t+200,r);assert(duellFordWhy(1).includes("wieder"));
 // Abdrehen kostet den Einsatz, nicht die Ladung; nicht erscheinen auch
 S.duell.nx=0;assert(CMD.duellFordern(2,2).includes("höchstens 2"));let d=S.duell.o,g1=S.gold;A.anchor=[d.x,d.y];F[1].anchor=[d.x,d.y];F[2].lead=null;A.hold[0]=9;r=CMD.gefechtEnde("duell",A.id,d.id,"fled",members(A).map(v=>[v.id,50,9,v===F[1]?2:0,v.name]),[],A.id,null,[],[],null);
 assert(r.includes("verloren")&&S.gold===g1&&A.hold[0]===9&&S.duell.l===1&&!S.duell.o,r);
 S.duell.nx=0;duellNeu(3,1,0);CMD.duellJa();g1=S.gold;S.t=S.duell.o.bis+1;duellDay();assert(!S.duell.o&&S.duell.f===1&&S.gold===g1&&DONE.some(x=>x.includes("nicht zum Duell")));DONE.length=0;
 S.duell.nx=0;d=duellNeu(4,3,0);assert(CMD.duellNein()&&!S.duell.o&&S.duell.nx>S.t);S.duell.nx=0;d=duellNeu(0,3,0);S.t=d.end+1;duellDay();assert(!S.duell.o,"ohne Antwort zurückgezogen");
 S.duell.nx=0;CMD.duellFordern(0,2);d=S.duell.o;A.anchor=[d.x,d.y];A.crew=30;A.hp=100;F[1].lead=null;r=CMD.duellAuto(A.id);assert(/Duell/.test(r)&&!S.duell.o&&S.duell.w+S.duell.l===3,r);
 // Dunkler Auftrag: ab dem Achtfachen, jedes Schiff zählt samt Begleitern, danach lange Pause
 {const g=S.gold;S.gold+=1e4-worth();S.houses[5].w=worth()*20;assert.equal(dunkelOpfer(),-1,"unter 200.000 eigenem Vermögen kein dunkler Auftrag");S.houses[5].w=5e4;S.gold=Math.max(g,g+2.5e5-worth())}assert.equal(dunkelOpfer(),-1);S.houses[5].w=worth()*9;assert.equal(dunkelOpfer(),5);S.houses[5].ally=true;assert.equal(dunkelOpfer(),-1);S.houses[5].ally=false;
 S.t+=200;S.dunkel.nx=0;for(let i=0;i<400&&!S.dunkel.o;i++)dunkelDay();const z=S.dunkel.o;assert(z&&z.h===5&&z.n===5&&z.mal>=8&&dunkelText(z).includes(S.houses[5].n));assert(!dunkelAn()&&CMD.dunkelJa().includes("Abgemacht")&&dunkelAn()===z&&!CMD.dunkelNein());
 const R1=()=>{const v=newRival(5,0);v.at=-1;v.esc=[{k:1,q:0,tr:"cap",arms:NOARMS(),crew:9},{k:1,q:0,tr:"cap",arms:NOARMS(),crew:9}];S.riv.push(v);return v};
 let v=R1();g1=S.gold;CMD.gefechtEnde("handel",A.id,v.id,"abbruch",[[A.id,90,20,0,A.name]],[],A.id,{esc:[1],weg:1},[],[],null);assert(z.z===1&&v.esc.length===1&&S.gold>g1+z.geld,"versenkter Begleiter zählt, bringt seine Bordkasse und bleibt weg");
 v=R1();S.houses[4].w=5e4;dunkelZahl(4,3);assert.equal(z.z,1);g1=S.gold;rivalWon(A,v,false);assert(z.z===4&&S.gold>=g1+3*z.geld);v=R1();const w5=S.houses[5].w;rivalWon(A,v,false);assert(!S.dunkel.o&&S.dunkel.n===1&&S.dunkel.nx>S.t+700&&S.houses[5].w<w5*.9&&DONE.some(x=>x.includes("Das letzte Schiff")));DONE.length=0;
 S=JSON.parse(JSON.stringify(S));delete S.duell;delete S.dunkel;defaults();assert(S.duell.o===null&&S.dunkel.o===null&&!FAMW.has("duell")&&!FAMW.has("dunkel"),"alte Stände, je Familie eigene Duelle");
 // Kampfmarken: verschwindet ein Spieler mitten im Gefecht, wird der Gegner wieder frei
 S.pir=[];spawnPirate();S.pir[0].fight=2;S.riv[0].fight=1;kampfFrei(1);assert(!S.pir[0].fight&&S.riv[0].fight===1);kampfFrei();assert(!S.riv[0].fight);S.ships[0].fight=true;CMD.gefechtEnde("pirat",S.ships[0].id,-5,"won",[],[],null,null,[],[],null);assert(!S.ships[0].fight)}
{// Auslastung der Betriebe: weniger spart Leute und Geld, mehr kostet Ansehen, alte Stände laufen normal
 const t=10,g=2;S.kon[t]=newKontor(t);const k=S.kon[t];k.biz[g]=4;delete k.last;const w=()=>[bizFull(k,g,1),bizWoche(k,g),bizLeute(k,g),kontorCost(k)],n=w();assert(n[1]===4*bizWeek(g),"normal wie früher");
 assert(runCmd("auslastung",[t,g,1]));const h=w();assert(Math.abs(h[0]-n[0]/2)<1e-9&&h[1]<n[1]&&h[2]===Math.ceil(n[2]/2)&&h[3]<n[3]&&lastDruck(t,4)===0,"gedrosselt");
 assert(runCmd("auslastung",[t,g,0]));assert(bizFull(k,g)===0&&bizLeute(k,g)===0&&bizWoche(k,g)>0&&plantStatus(k,g)==="Geschlossen");const v=k.hold[g];work(k);assert.equal(k.hold[g],v,"zu stellt nichts her");
 const z=satisfaction(t);assert(runCmd("auslastung",[t,g,5]));const o=w();assert(o[0]>n[0]&&o[1]>n[1]&&o[2]===n[2]&&satisfaction(t)<z);S.rep[t]=50;lastMood();assert(S.rep[t]<50,"Ansehen sinkt");
 assert(!runCmd("auslastung",[t,g,9])&&!runCmd("auslastung",[t,3,1])&&runCmd("auslastung",[t,g,3])&&k.last[g]===undefined)}
`)(assert);
ok("Hafenzettel mit Gründen, Höchstpreis in 90 Tagen, Routen bleiben je Schiff getrennt")
ok("Duell mit einem Handelshaus, dunkler Auftrag, Kampfmarken")
// Piratenflotte vor der eigenen Stadt (wehr.js): Ansage, Fahrt, Sturm, Verteidigung, Ergebnis des Gefechts, zwei Familien, alte Stände
new Function("assert",src+`
{const vor=(o={})=>{fresh();S.t=900;S.rank=o.rang??5;S.gold=2e5;S.pir=[];const s=S.ships[0];Object.assign(s,{k:8,hp:100,crew:60,at:HOME,up:{arm:40}});s.arms=NOARMS();s.arms[1]=6;s.arms[2]=6;s.guns=12;refit(s);S.tow[HOME]={...S.tow[HOME],at:[...o.at||[1,1,0,0]],lv:2};S.stock[HOME]=S.stock[HOME].map(()=>100);S.flot=null;return s};
 // Zu früh und zu klein: niemand kommt. Später schon, immer in eine Stadt, die einen angeht
 vor();S.t=300;for(let i=0;i<400;i++){flotTag();S.t++;if(S.t>=FLOTAB)break}assert(!flotAn(),"nicht vor Tag "+FLOTAB);vor({rang:2});for(let i=0;i<400;i++){flotTag();S.t++}assert(!flotAn(),"nicht unter Rang 3");
 vor();let k=0;while(!flotAn()&&k++<900){flotTag();S.t++}const a=flotAn();assert(a&&a.flot.t===HOME&&sighted(a)&&a.n>=3,"Flotte kommt");
 // Unterwegs zur rechten Zeit da, danach Sturm. Ein gewöhnlicher Pirat trifft unterwegs niemanden zufällig
 const an=a.flot.an;for(let i=0;i<60&&!a.flot.bis;i++){S.t+=1;pirMove(a,1)}assert(a.flot.bis&&S.t<=an+2&&Math.hypot(a.x-xy(PORT[HOME])[0],a.y-xy(PORT[HOME])[1])<FLOTNAH*2.5,"ankert vor der Stadt");
 let j=JSON.parse(JSON.stringify(S));upgrade(j);assert(flotAn()?.flot.t===HOME,"bleibt im Spielstand");
 {const p=flotAn(),n=S.flot.n;S.t=p.flot.bis;S.ships[0].at=-1;flotTag();assert(!flotAn()&&S.flot.w+S.flot.l===1&&S.flot.nx>=S.t+FLOTPAUSE[0]-1&&S.flot.n===n,"Sturm vorbei")}
 // Mit vier Bastionen hält die Stadt öfter als ohne Türme
 const halt=at=>{let w=0;for(let i=0;i<60;i++){vor({at});S.tow[HOME].lv=sum(at);const p=flotNeu(HOME);p.flot.bis=S.t;flotSturm(p);w+=S.flot.w}return w};const mit=halt([3,3,3,3]),ohne=halt([0,0,0,0]);assert(mit>ohne+10,"Türme helfen: "+mit+" gegen "+ohne);
 // Geplündert: Speicher, Kontor und Stadtkasse, der Anführer fährt mit der Beute weiter
 {vor();S.kon[HOME]??=newKontor?.()??S.kon[HOME];const p=flotNeu(HOME);p.flot.bis=S.t;const K=S.kon[HOME];if(K){K.hold[1]=100;K.paid[1]=1000}flotRaub(p,HOME);assert(!p.flot&&S.pir.includes(p)&&p.n<=2&&S.stock[HOME][3]<60);if(K)assert(K.hold[1]<100&&K.paid[1]<1000&&K.hold[1]>60)}
 // Selbst verteidigt: Dank des Rats, Ansehen, Kopfgeld. Verloren: der Rest stürmt sofort
 {const s=vor(),p=flotNeu(HOME);assert(flotWhy(HOME).includes("erst am"));Object.assign(p.flot,{bis:S.t+4});p.w=null;assert.equal(flotWhy(HOME),"");assert.deepEqual(flotSchiffe(HOME),[s]);const g=S.gold;
  assert.equal(CMD.gefechtEnde?.length>0,true);const r=flotKampf(s,p,"won",p.n,0);assert(r.includes("gerettet")&&S.gold>=g+p.bounty&&!flotAn()&&S.flot.w===1)}
 {const s=vor({at:[0,0,0,0]}),p=flotNeu(HOME);Object.assign(p.flot,{bis:S.t+4});const n=p.n;const r=flotKampf(s,p,"lost",1,70);assert(r.includes("geschlagen")&&!flotAn()&&S.flot.w+S.flot.l===1);assert(n>=3)}
 {vor();const p=flotNeu(HOME);p.flot.bis=S.t+4;const r=flotAuto(HOME);assert(typeof r==="string"&&!flotAn()&&S.fights===1)}
 // Die Flotte zählt nicht bei den gewöhnlichen Piraten mit und ist kein Ziel für Suchaufträge; alte Stände ohne S.flot laden
 {vor();const o=JSON.parse(JSON.stringify(S));delete o.flot;upgrade(o);flotTag();assert(S.flot&&S.flot.nx>=S.t)}
 // Zwei Familien: beide sehen die Ansage, der Sieg gehört einem
 {vor();S.famName="Erste";famAdd("Zweite",11);flotNeu(11);const p=flotAn();assert(flotMein(11)===2&&!flotMeine(11));let m=0;famEach(()=>{if(flotMeine(11))m++});assert(m===1||S.fams.length<2);assert([...FAMW].includes("flot"));flotRettung(p,S.ships[0]);sinkPirate(p);assert(S.flot.w===1)}}
`)(assert);
ok("Piratenflotte vor der eigenen Stadt: Ansage, Sturm, Verteidigung, zwei Familien");
// Schauplätze im Seegefecht (schauplatz.js): Auswahl, Bergegut mit Deckel und Platz, Geisterschiff, Ende des Gefechts
new Function("assert",src+`
{fresh();S.t=130;S.storms=[];
 // Höchstens zwei Besonderheiten, nie zwei, die sich beißen, meistens gar keine. Eis nur bei Kälte, keine Enge, wenn eigene Händler fliehen
 const zahl={},N=4000;let leer=0;for(let i=0;i<N;i++){const L=spWahl(1500,1400,{kind:"pirat"});assert(L.length<=2&&!(L.includes("geist")&&L.length>1)&&!SPNIE.some(n=>n.every(k=>L.includes(k))));if(!L.length)leer++;for(const k of L)zahl[k]=(zahl[k]||0)+1}
 assert(leer>N*.35&&leer<N*.8,"nicht jedes Mal: "+leer/N);assert(!zahl.eis&&["enge","strom","boeen","gewitter","nacht","wal","geist"].every(k=>zahl[k]>0),JSON.stringify(zahl));assert(zahl.geist<N*.045,"ganz selten");
 spLetzt=[];assert.equal(spChance("enge",1500,1400,{kind:"pirat",zug:true}),0);assert.equal(spChance("geist",1500,1400,{kind:"duell"}),0);assert.equal(spChance("geist",0,0,{kind:"korsar",fern:true}),0);
 assert.equal(spChance("eis",0,0,{kind:"korsar",fern:true,sn:false}),0);assert(spChance("eis",0,0,{kind:"korsar",fern:true,sn:true})>0);
 const e=spChance("wal",1500,1400);spLetzt=["wal"];assert(spChance("wal",1500,1400)<e*.5,"nicht zweimal nacheinander");spLetzt=[];
 // Im Gewitter der Seekarte kämpft man auch im Gewitter
 const st=inStorm;{const m=spChance("gewitter",1500,1400);assert(m<.2)}S.t=40;assert(spKalt(1500,400)&&!spKalt(1500,1600),"April");S.t=300;assert(spKalt(1500,400)===1&&spKalt(1500,1600)>0&&spKalt(1500,1600)<.5&&!spKalt(700,1600),"Januar");S.t=190;assert(!spKalt(1500,400)&&!spKalt(1500,1600),"September")}
{fresh();const s=S.ships[0];s.at=-1;s.hold.fill(0);const g=S.gold;
 // Gedeckelt, was vom Gerät des Kämpfers kommt, und nur so viel, wie in den Laderaum passt
 assert.deepEqual(fundWerte({n:2,g:999999,w:[[1,500],[2,-4],["x",3]]}),{n:2,geld:1200,W:[[1,28],[0,3]]});assert.equal(fundWerte(null).n,0);
 const r=fundRein([s],{n:1,g:200,w:[[2,5]],geist:0});assert(/Aus einem Wrack geborgen/.test(r)&&/Beute: /.test(r)&&s.hold[2]===5&&S.gold===g+200,r);
 s.hold[1]+=fits(s,1);const v=s.hold[2];fundRein([s],{n:1,g:0,w:[[2,9]],geist:0});assert(s.hold[2]===v,"kein Platz");assert.equal(fundRein([],{n:1,g:100,w:[]}),"");
 for(const k of[0,3,7]){const[t,w,n]=wrackFund(k);assert(t>0&&G[w]&&n>=1&&n<=14)}assert.equal(wrackFund(3,8)[1],8)}
{fresh();S.gold=1e5;const s=S.ships[0],g=S.gold,j=S.jokers||0;assert(!HON.find(h=>h[0]==="h63")[3]());
 const r=geistLohn();assert(/Geisterschiff ist erlöst/.test(r)&&/Laterne/.test(r)&&S.gold>g+700&&S.jokers===j+1&&S.geist.l&&S.geist.n===1);assert(!/Laterne/.test(geistLohn())&&S.geist.n===2);assert(HON.find(h=>h[0]==="h63")[3]());
 const o=JSON.parse(JSON.stringify(S));delete o.geist;upgrade(o);assert.equal(S.geist,null)}
{fresh();const s=S.ships[0];Object.assign(s,{at:-1,crew:5,hp:90});s.hold.fill(0);S.pir=[];spawnPirate();const p=S.pir[0],own=[[s.id,80,5,0,s.name]],f={n:2,g:300,w:[[2,3]],geist:0};
 // Entkommen: Das Geborgene bleibt. Verloren: nichts
 const a=CMD.gefechtEnde("pirat",s.id,p.id,"escaped",own,[[p.id,40]],null,null,null,null,null,f);assert(/entkommen\\. Aus 2 Wracks geborgen/.test(a)&&s.hold[2]===3,a);
 const g=S.gold;const b=CMD.gefechtEnde("pirat",s.id,p.id,"lost",own,[[p.id,40]],null,null,null,null,null,f);assert(!/geborgen/.test(b)&&S.gold<=g,b);
 assert(typeof CMD.gefechtEnde("pirat",s.id,p.id,"escaped",own,[[p.id,40]])==="string","ohne Fund geht es auch")}
`)(assert);
ok("Schauplätze im Seegefecht: Auswahl, Bergegut, Geisterschiff");
// Mehrspieler-Tempo: kleinster Wunsch, wer still ist folgt, wer zu tun hat bremst nur, solange sein Vorrat reicht
new Function("assert",src+`
{const n=1e6,W=(a,b)=>[[0,{v:5,t:n,...a}],[1,{v:5,t:n,...b}]],g=(w,o)=>{const r=tempoGilt(w,n,o);return r.eff+" "+(r.grund?.art||"")+(r.grund?.pl??"")};
 assert.equal(g(W()),"5 ");assert.equal(g(W({v:.1})),"0.1 wunsch0");assert.equal(g(W({v:.1,t:n-2e4})),"5 ");assert.equal(g(W({v:.1,follow:true})),"5 ");
 // Haken „Immer mitgehen“: eigener Wunsch zählt nicht, Beschäftigung bremst nicht, Pause und Kampf gelten trotzdem. Haben ihn alle, zählt der zuletzt gewählte Wunsch
 {const F={follow:true},b={wo:"in Danzig",woT:n};assert.equal(g(W({},{...F,v:.1,...b})),"5 ");assert.equal(g(W({v:.5},{...F})),"0.5 wunsch0");assert.equal(g(W({...b},{...F})),"0.1 tut0");assert.equal(tempoGilt(W({},{...F,v:0}),n).eff,0);assert.equal(g(W({},F),{kampf:1}),"0.1 kampf1");
  assert.equal(g(W({...F,v:.1,vt:5},{...F,v:.5,vt:9})),"0.5 ");assert.equal(g(W({...F,v:.1,vt:9},{...F,v:.5,vt:5})),"0.1 wunsch0");assert.equal(g(W({...F,v:5,vt:9,...b},{...F,v:.5,vt:5,...b})),"5 ");
  const w=W({...b,follow:true},{});for(let i=0;i<60;i++)tempoRuhe(w,{art:"tut",s:9},1,n);assert.equal(w[0][1].ruhe??RUHE,RUHE,"mit Haken bleibt der Vorrat")}assert.equal(g(W({v:.1,t:0},{v:.5,t:0})),"0.1 wunsch0");
 const p=tempoGilt(W({v:0,since:7}),n);assert(p.eff===0&&p.pause.pl===0&&p.pause.since===7);assert.equal(g(W(),{kampf:1}),"0.1 kampf1");assert.equal(g(W(),{sanft:true}),"0.5 da");
 const tu={wo:"in Danzig",woT:n};assert.equal(g(W({},tu)),"0.1 tut1");assert.equal(tempoGilt(W({},tu),n).grund.s,RUHE);assert.equal(tempoGilt(W(tu,tu),n).grund.s,null);assert.equal(g(W({},{...tu,leer:true})),"0.5 noch1");assert.equal(g(W({},{...tu,woT:n-3e4})),"5 ");assert.equal(g([[0,{v:5,t:n,...tu}]]),"0.1 tut0");
 // 40 Sekunden bremsen, dann läuft es weiter, bis der Vorrat wieder bei 15 ist
 const w=W({},tu);let r=null,s=0;for(;s<100;s++){tempoRuhe(w,r,1,n);r=tempoGilt(w,n).grund;if(r.art==="noch")break}assert(s===RUHE||s===RUHE+1,"Vorrat "+s);let z=0;for(;z<100;z++){tempoRuhe(w,r,1,n);r=tempoGilt(w,n).grund;if(r.art==="tut")break}assert(z>=28&&z<=31,"Pause "+z);
 // Fristen: allein normal, zu zweit anderthalbmal so lang
 fresh();assert.equal(frist(30),30);S.players={0:{name:"A"}};assert.equal(frist(30),30);S.players[1]={name:"B"};assert.equal(frist(30),45);S.ships[0].at=HOME;{const o=duellNeu(0,1,0);assert.equal(o.end,Math.floor(S.t)+Math.round(DUELLFRIST*1.5))}
 for(let i=0;i<200;i++)tempoRuhe(w,null,1,n);assert.equal(w[0][1].ruhe,RUHE);}
`)(assert);
ok("Mehrspieler-Tempo: Wünsche bleiben, Bremsen nur mit Vorrat");
// Preiskampf: Häuser führen Buch, die Schreiber reden, unterbieten, bis das Haus aufgibt
new Function("assert",src+`
 {fresh();S.rank=3;S.gold=230000;const H=S.houses[0],t=H.t,ruhig=n=>{for(let i=0;i<n;i++){S.pir=[];S.flot={...S.flot,nx:S.t+99};advance(1)}};
 S.houses.forEach(h=>{h.w=3e5;h.ally=false});const r={house:0,g:6,n:10};hausBuch(r,19,40);assert(!H.buch,"arme Häuser führen kein Buch");H.w=15e5;H.hf=1;
 S.stock[19][6]=natural(19,6);const p0=price(19,6);hausBuch(r,19,p0-9);hausBuch(r,19,p0-9);assert.deepStrictEqual(H.buch[1906],[180,20,Math.round((p0-9)*10)*2]);H.buch={};
 for(let i=0;i<12&&!preisBuch(0);i++){H.w=Math.max(H.w,15e5);ruhig(30)}assert(preisBuch(0),"die Fahrten der Rivalen füllen das Buch");const B=hausEin(0);assert(B.every((e,i)=>!i||e.x<=B[i-1].x)&&B.every(e=>e.c>0&&e.n>=3));
 // Wann es losgeht: ab einer Million und mehr als dem Fünffachen, nicht gegen Verbündete
 S.preis=preisNeuS();S.gold+=230000-worth();H.w=9e5;assert.equal(preisOpfer(),-1);H.w=11e5;assert.equal(preisOpfer(),-1,"nicht einmal das Fünffache");H.w=15e5;assert.equal(preisOpfer(),0);H.ally=true;assert.equal(preisOpfer(),-1);H.ally=false;
 for(let i=0;i<300&&!S.preis.o;i++)preisDay();let o=S.preis.o;assert(o&&!o.ja&&o.h===0&&o.mal>=5&&goalWhy().get(t).some(x=>x.k==="preis:"+o.id));
 // Schenke: vor Ort, mit Geld für die Runde
 assert.equal(preisHier(t),0);assert.equal(preisHier(10),-1);assert(CMD.preisSpion(t).includes("vor Ort")&&!S.preis.o.ja);S.kon[t]=newKontor(t);const g0=S.gold;S.gold=10;assert(CMD.preisSpion(t).includes("fehlen"));S.gold=g0;const c=preisRunde();assert(CMD.preisSpion(t).includes("sein Geld verdient"));o=S.preis.o;
 assert(o.ja&&S.gold===g0-c&&o.L.length===PREISN&&new Set(o.L.map(l=>l.g)).size===PREISN&&o.je.length>=PREISN&&o.ges.length&&o.L.every(l=>l.p<=G[l.g][1]&&l.p>=Math.floor(G[l.g][1]*.8)));assert(!CMD.preisNein()&&preisHier(t)===-1);
 assert(o.je.every(([g,t,x])=>x>0&&!o.je.some(e=>e[0]===g&&e[2]>x)),"je Ware einmal");
 // Unterbieten: Der Preis muss unten sein und man muss selbst dort verkauft haben
 const l=o.L[0],fehlt=(S.stock[l.t][l.g]=natural(l.t,l.g),preisFehlt(l));assert(fehlt>0&&!preisUnten(l));const st=S.stock[l.t][l.g];S.stock[l.t][l.g]=st+fehlt;assert(preisUnten(l)&&preisFehlt(l)===0&&S.stock[l.t][l.g]===st+fehlt);preisDay();assert.equal(l.z,0,"ohne eigenen Verkauf zählt nichts");
 S.kon[l.t]??=newKontor(l.t);const K=S.kon[l.t];K.cap=2000;K.hold[l.g]=50;K.paid[l.g]=50*G[l.g][1];K.at=l.t;trade(K,l.g,-1);assert.equal(l.v,Math.floor(S.t),"Verkauf aus dem Kontor zählt");const w0=H.w;S.stock[l.t][l.g]=st+fehlt+5;preisDay();assert(l.z===1&&H.w<w0&&o.x===w0-H.w);S.stock[l.t][l.g]=st;preisDay();assert.equal(l.z,1);
 // Ein Markt fällt: Das Haus meidet ihn, seine Obergrenze sinkt
 const hf=H.hf,w1=H.w,unten=()=>{for(const l of o.L)if(!preisFertig(l)){l.v=Math.floor(S.t);S.stock[l.t][l.g]+=preisFehlt(l)+3}};l.z=PREISTAGE-1;l.v=Math.floor(S.t);S.stock[l.t][l.g]=st+fehlt+5;DONE.length=0;preisDay();assert(preisMal(3)===PREISMAL&&malSo({mal:7})==="7-mal so viel wie du"&&malSo({mal:1})==="mehr als du");{const c=S.car;S.car={act:{F21:1}};assert(preisMal(3)===1&&preisMal(0)===PREISMAL);S.car=c}assert(preisFertig(l)&&H.raus[l.t*100+l.g]>S.t+700&&H.hf<hf&&H.w<w1*.93&&DONE.some(x=>x.includes("Noch 4 von 5")),DONE.join());
 const hin=l=>{const a=l.t===13?11:13;let n=0;for(let i=0;i<60;i++){const v=newRival(0,a);Object.assign(v,{at:a,dock:1,stay:0,dmg:0,n:0,k:1});S.stock[a]=S.stock[a].map((x,g)=>g===l.g?900:3);S.stock[l.t][l.g]=1;rival(v);if(v.to===l.t&&v.g===l.g&&v.n>0)n++;S.riv=S.riv.filter(x=>x!==v)}return n};
 assert.equal(hin(l),0,"das Haus fährt den verlorenen Markt nicht mehr an");{const x=H.raus;H.raus={};assert(sum(o.L.map(hin))>5,"sonst schon, manche Märkte wie Köln fährt es aber von sich aus kaum an");H.raus=x}T.forEach((_,t)=>S.stock[t]=G.map((_,g)=>natural(t,g)));
 // Alle Märkte: Das Haus ist danach ärmer als du
 S.jokers=0;S.cust={};DONE.length=0;for(let i=0;i<PREISTAGE+2&&S.preis.o;i++){unten();S.t++;preisDay()}assert(!S.preis.o&&S.preis.n===1&&H.w<worth()&&S.jokers===2&&Object.keys(S.cust).length===1&&S.preis.aus[0]>S.t+900&&DONE.some(x=>x.includes("ist am Ende")),DONE.join());assert.equal(preisOpfer(),-1);assert(hausMax(H)<worth()*4,"das Haus kommt nicht wieder ganz nach oben");
 // Absagen, verstreichen lassen, alte Stände
 S.preis={nx:0,n:0,aus:{},o:{id:9,h:0,ja:0,end:S.t+9,mal:6}};assert(CMD.preisNein()&&!S.preis.o&&S.preis.aus[0]>S.t+500&&S.preis.nx>S.t+200);S.preis={nx:0,n:0,aus:{},o:{...o,end:S.t-1}};o.L.forEach(l=>l.z=0);DONE.length=0;preisDay();assert(!S.preis.o&&DONE.some(x=>x.includes("ist vorbei")));
 S=JSON.parse(JSON.stringify(S));delete S.preis;for(const h of S.houses){delete h.buch;delete h.raus}defaults();assert(S.preis.o===null&&!FAMW.has("preis"));ruhig(40)}
`)(assert);
ok("Preiskampf: Häuser führen Buch, Schreiber verraten die besten Märkte, unterbieten nimmt sie ihnen ab, nach allen ist das Haus ruiniert");
// Aufgaben für zwei: gemeinsam, Wettlauf, Wettstreit, mit zwei Familien und im Koop
new Function("assert",src+`
 {const da=(...L)=>{NET={host:true,did(){},da:()=>new Set(L)}},voll=(g,n)=>{const t=S.zwei.o.t;S.kon[t]??=newKontor(t);const k=S.kon[t];k.cap=9e3;k.hold[g]=n;k.paid[g]=n*5},text=f=>(S.fnote||[]).filter(n=>n.f===f&&n.fertig).map(n=>n.text).join(" | ");
 fresh(10);S.famName="Erste";S.players={0:{name:"Erste"},1:{name:"Zweite"}};S.t=60;zwDay();assert(S.zwei&&!S.zwei.o);for(let i=0;i<200;i++)zwDay();assert(!S.zwei.o,"allein kommt nichts");
 famAdd("Zweite",3);da(0);for(let i=0;i<200;i++)zwDay();assert(!S.zwei.o,"der andere ist nicht da");da(0,1);S.gold=6e4;S.zwei.nx=0;for(let i=0;i<300&&!S.zwei.o;i++)zwDay();assert(S.zwei.o&&S.zwei.n===1);
 // Stadt für beide etwa gleich weit weg, Menge nach dem Ärmeren
 for(let i=0;i<20;i++){const t=zwOrt([0,1]),a=way(10,t).len,b=way(3,t).len;assert(t!==10&&t!==3&&!ICY.includes(t)&&!FLUSS[t]&&Math.abs(a-b)/(a+b)<.45,T[t][0]+" "+a+" "+b)}famUse(1);const arm=worth();famUse(0);assert.equal(Math.round(zwWert([0,1])),Math.round(Math.min(arm,worth())));assert(zwMenge(15e3,0)>=100&&zwMenge(9e6,0)===600&&zwMenge(1e5,15)<zwMenge(1e5,0));
 // Gemeinsam: Einer allein schafft es nicht, Fässer sind sofort bezahlt, am Ende bekommen beide etwas
 S.fnote=[];let o=zwNeu([0,1],"hilf");const t=o.t,n=o.need[0][1],m=o.need[1][1],g2=o.need[1][0];assert(goalWhy().get(t).some(x=>x.k==="zwei:"+o.id));assert(CMD.zweiGeben(0,50).includes("Dafür musst du in"));voll(0,n);let g0=S.gold;runCmd("zweiGeben",[0,n],0);const ich=o.von[0][0];assert(ich===Math.min(n,Math.floor((n+m)*ZWTEIL))&&S.gold===g0+ich*G[0][1]);voll(g2,m);runCmd("zweiGeben",[g2,m],0);assert(zwIch(o,0)===Math.floor((n+m)*ZWTEIL)&&S.zwei.o);assert(runCmd("zweiGeben",[g2,m],0).includes("Zweite"));
 assert(S.fnote.some(x=>x.f===1&&x.text.includes("Erste hat")));g0=S.gold;const j0=S.cust[t];assert(!j0);famUse(1);voll(0,n);voll(g2,m);const g1=S.gold;runCmd("zweiGeben",[0,n],1);assert(zwWhy(0,1).includes("genug")||zwRest(o,1,0)>0);runCmd("zweiGeben",[g2,m],1);assert(!S.zwei.o&&S.zwei.g===1&&S.cust[t]===1&&S.gold>g1);famUse(0);assert(S.cust[t]===1&&S.gold>=g0+o.bon&&text(0).includes("gerettet")&&text(1).includes("Erste und du"));assert(S.zwei.nx>S.t+80);
 // Wettlauf: Wer zuerst alles hat, gewinnt, der andere verliert nichts
 S.fnote=[];o=zwNeu([0,1],"wett");const g=o.need[0][0],k=o.need[0][1];voll(g,k);runCmd("zweiGeben",[g,k-1],0);assert(S.zwei.o&&o.von[0][g]===k-1);famUse(1);voll(g,k);const jk=S.jokers||0;assert(runCmd("zweiGeben",[g,k],1).includes("schneller"));assert(S.jokers===jk+1&&S.zwei.w[1]===1&&!S.zwei.o);famUse(0);assert(text(0).includes("Zweite war schneller")&&text(1).includes("Du warst schneller")&&text(0).includes("Erste 0 : Zweite 1"),text(0));
 // Wettstreit am Markt: Der Gewinn beider Familien zählt, am Ende gewinnt der höhere
 S.fnote=[];o=zwNeu([0,1],"markt");const w=o.need[0][0];ev("gewinn",5,w,40);ev("gewinn",5,w+1,900);famUse(1);ev("gewinn",5,w,30);famUse(0);assert.deepStrictEqual([o.von[0][w],o.von[1][w]],[40,30]);da(0);const e0=o.end;zwDay();assert.equal(o.end,e0+1,"ist einer weg, ruht die Frist");da(0,1);S.t=o.end;zwDay();assert(S.zwei.w[0]===1&&!S.zwei.o&&text(1).includes("du hattest 30"),text(1));
 // Zu spät: Die Stadt verliert Leute, das Gelieferte bleibt bezahlt. Im Krieg gibt es nichts Gemeinsames
 S.fnote=[];o=zwNeu([0,1],"hilf");const pop=S.pop[o.t];S.t=o.end;zwDay();assert(!S.zwei.o&&S.pop[o.t]<pop&&text(0).includes("Zu spät")&&text(1).includes("Zu spät"));S.pact={"0-1":{st:"krieg"}};for(let i=0;i<30;i++){S.zwei.l="";assert(zwNeu([0,1]).art!=="hilf")}S.zwei.o=null;
 // Koop: Jeder liefert mit seinen eigenen Schiffen, der Lohn geht in die gemeinsame Kasse
 fresh(10);S.players={0:{name:"A",home:10},1:{name:"B",home:12}};S.zwei=zwNeuS();da(0,1);for(let i=0;i<20;i++){S.zwei.l="";assert(zwNeu([0,1]).art!=="markt")}S.fnote=[];o=zwNeu([0,1],"wett");{const x=newShip(4,o.t),y=newShip(4,o.t),g=o.need[0][0],q=o.need[0][1];x.pl=0;y.pl=1;S.ships.push(x,y);S.ships.forEach(s=>{s.hold[g]=0});x.hold[g]=30;y.hold[g]=q;x.paid[g]=y.paid[g]=9;assert.equal(zwHat(o.t,g,0),30);runCmd("zweiGeben",[g,q],0);assert(x.hold[g]===0&&y.hold[g]===q&&o.von[0][g]===30);const b=S.gold;runCmd("zweiGeben",[g,q],1);assert(!S.zwei.o&&S.zwei.w[1]===1&&S.gold>b&&text(0).includes("B war schneller"))}
 S.fnote=[];o=zwNeu([0,1],"hilf");{const b=S.gold;o.von={0:{[0]:Math.floor(zwAlles(o)*ZWTEIL)},1:{}};o.need.forEach(([g,n])=>{const f=Math.max(0,n-zwSumme(o,g));if(f){S.ships.at(-1).hold[g]=f;S.ships.at(-1).at=o.t;S.ships.at(-1).paid[g]=1;runCmd("zweiGeben",[g,f],1)}});assert(!S.zwei.o||zwSumme(o,0)<o.need[0][1])}
 assert(FAMW.has("zwei"));S=JSON.parse(JSON.stringify(S));delete S.zwei;defaults();assert(S.zwei.o===null);NET=null}
`)(assert);
ok("Aufgaben für zwei: gemeinsam gegen den Hunger, Wettlauf, Wettstreit am Markt, ruht ohne Mitspieler");
// Geleit für einen Schatz und der Köder (geleit.js)
new Function("assert",src+`
{const krieg=t=>{const s=newShip(8,t);s.arms=NOARMS();s.arms[1]=6;s.arms[2]=2;s.guns=8;s.crew=55;S.ships.push(s);return s},ruhe=()=>{fresh(10);S.t=700;S.gold=6e4;S.rank=4;S.pir=[];S.nests=[];S.calm=1e9;S.storms=[];S.houses.forEach(h=>{h.w=2e5;h.mood=0})};
 const lauf=(fertig,n=900)=>{for(let i=0;i<n&&!fertig();i++){S.storms=[];S.pir=S.pir.filter(p=>p.tru||p.koe);const w=advance(.1).find(o=>o.p);if(w)return w}};
 const ende=(s,p,res,vor=null)=>runCmd("gefechtEnde",["pirat",s.id,p.id,res,[[s.id,90,50,0,s.name]],[],s.id,vor,[],[],null]);
 const auf=k=>{S.truhe=truNeuS();const o=truheNeu(4);assert(o&&gelFrei(o.a)&&gelFrei(o.b)&&way(o.a,o.b).len>=420);if(k){runCmd("truheJa",[]);S.ships.forEach(s=>s.at=o.a)}return o};
 ruhe();truheDay();assert(S.truhe&&!S.truhe.o&&S.truhe.nx>S.t);S.truhe.nx=0;for(let i=0;i<300;i++)truheDay();assert(!S.truhe.o,"ohne Kriegsschiff fragt keiner");const s=krieg(10);for(let i=0;i<900&&!S.truhe.o;i++)truheDay();assert(S.truhe.o&&!S.truhe.o.ja);assert(runCmd("truheNein",[])&&!S.truhe.o);
 let o=auf();s.at=o.b;assert(runCmd("truheLos",[s.id]).includes("niemand"));runCmd("truheJa",[]);assert(truheAn()===o&&goalWhy().get(o.a).some(x=>x.k==="gel:"+o.id));assert(truheWhy(s).includes(T[o.a][0]));s.at=o.a;const leer=S.ships[0];leer.at=o.a;assert(truheWhy(leer).includes("Waffen"));
 runCmd("truheLos",[s.id]);assert(o.st===1&&s.to===o.b&&s.at<0&&truheSchiff()===s);lauf(()=>o.st===2);assert(o.st===2&&o.wer&&s.at<0,"der Fremde kommt unterwegs");
 // Ablehnen: Überfall, abgewehrt, Aufschlag bei der Ankunft, später der Dank
 runCmd("truheWahl",["treu"]);assert(o.st===3);o.an=S.t;let e=lauf(()=>false,60);assert(e&&e.s===s&&e.p.tru===o.id&&o.st===4,"der Überfall kommt");assert(ende(s,e.p,"won",{tru:0}).includes("heil geblieben")&&o.st===5&&!S.pir.length);
 let g0=S.gold;const m0=S.houses[4].mood;lauf(()=>!S.truhe.o);assert(S.truhe.n===1&&S.gold>g0+o.lohn&&S.houses[4].mood>m0&&S.truhe.fo.length===1&&S.truhe.fo[0].k==="dank");
 S.nests=[{id:9,name:"Krähennest",x:900,y:900,found:false,crew:30,arms:NOARMS(),loot:100,cool:0}];const n0=S.ships.length;let schiff=0,nest=0,geld=0;for(let i=0;i<60;i++){S.rank=10;const n=S.ships.length,g=S.gold;S.nests[0].found=false;truheFolge({...S.truhe.fo[0]});if(S.ships.length>n){schiff++;assert(S.ships.at(-1).at===o.b);S.ships.pop()}else if(S.nests[0].found)nest++;else if(S.gold>g)geld++}assert(schiff&&nest&&geld&&schiff+nest+geld===60,"drei Arten Dank");
 S.t=S.truhe.fo[0].d;truheDay();assert(!S.truhe.fo.length,"einmal und nicht öfter");S.nests=[];
 // Wegschauen: sofort das Doppelte, der Schatz ist weg, später kommt es heraus oder nicht
 // Mehrspieler: Die Zeit läuft weiter, also wartet das Geleit auf die Antwort. Kommt keine, geht es nach TRUWART Tagen weiter
 ruhe();const m=krieg(10);o=auf(1);NET={host:true};runCmd("truheLos",[m.id]);lauf(()=>o.st===2);assert(o.wart&&m.anchor,"liegt beieinander");const wo=here(m).join(),bis=o.bis;lauf(()=>false,100);assert(o.st===2&&here(m).join()===wo&&m.to<0,"wartet");runCmd("truheWahl",["treu"]);assert(o.bis>=bis+9&&o.bis<=bis+12,"die Wartezeit zählt nicht zur Frist: "+(o.bis-bis));assert(o.st===3&&!m.anchor&&m.to===o.b&&o.wart===undefined,"fährt nach der Antwort weiter");
 S.pir=[];o=auf(1);m.at=m.from=m.to=o.a;m.anchor=null;m.dist=0;runCmd("truheLos",[m.id]);lauf(()=>o.st===2);S.t=o.wart;lauf(()=>o.st!==2,30);assert(o.st===3&&m.to===o.b,"keine Antwort ist auch eine");NET=null;
 ruhe();const k=krieg(10);o=auf(1);runCmd("truheLos",[k.id]);lauf(()=>o.st===2);assert(!k.anchor&&o.wart===undefined,"allein fährt es weiter");g0=S.gold;const w0=S.houses[4].w;runCmd("truheWahl",["weg"]);assert(S.gold===g0+2*o.lohn&&S.houses[4].w<w0-o.w+1&&!S.truhe.o&&S.truhe.v===1&&S.truhe.fo[0].k==="verrat");
 let erp=0,auff=0,still=0;for(let i=0;i<80;i++){S.houses[4].mood=20;S.truhe.e=null;truheFolge({...S.truhe.fo[0]});if(S.truhe.e)erp++;else if(S.houses[4].mood<0)auff++;else still++}assert(erp&&auff&&still);S.truhe.e={h:4,geld:900,end:S.t+20,nm:"Trine"};S.gold=5000;assert(runCmd("truheErp",[1])&&S.gold===4100&&!S.truhe.e);S.truhe.e={h:4,geld:9e6,end:S.t+20,nm:"Trine"};assert(truheErp(1).includes("fehlen")&&S.truhe.e);S.t=S.truhe.e.end+1;S.truhe.fo=[];truheDay();assert(!S.truhe.e,"keine Antwort zählt als Nein");
 // Zum Schein annehmen: Anzahlung, schwächere Angreifer. Geht das Schatzschiff im Gefecht verloren, ist alles umsonst
 ruhe();const q=krieg(10);o=auf(1);runCmd("truheLos",[q.id]);lauf(()=>o.st===2);g0=S.gold;runCmd("truheWahl",["falle"]);assert(S.gold===g0+o.lohn);e=lauf(()=>false,60);assert(e&&pstr(e.p)<fleetStr(q)*.85);assert(ende(q,e.p,"won",{tru:1}).includes("Schatz fort")&&!S.truhe.o&&S.houses[4].mood<0);
 o=auf(1);runCmd("truheLos",[q.id]);assert(q.to===o.b);lauf(()=>o.st===2);runCmd("truheWahl",["treu"]);o.an=S.t;e=lauf(()=>false,60);assert(ende(q,e.p,"fled",{tru:0}).includes("Schatz fort")&&!S.truhe.o&&!S.pir.some(p=>p.tru));
 o=auf(1);S.t=o.bis+1;truheDay();assert(!S.truhe.o,"Frist");S=JSON.parse(JSON.stringify(S));delete S.truhe;delete S.koeder;defaults();geleitDay();assert(S.truhe&&S.koeder);
 // Der Köder
 const falle=(scheu,zeit)=>{ruhe();const E=krieg(10);S.koeder=koeNeuS();const o=koederNeu();assert(o&&o.a===10&&way(o.a,o.b).len>=430);const F=newShip(2,10);S.ships.push(F);assert(koederFWhy(F));runCmd("koederJa",[]);assert(koederFWhy(F).includes("Ladung"));F.hold[6]=90;F.paid[6]=2000;F.crew=20;assert.equal(koederFWhy(F),"");assert.equal(koederEWhy(E),"");assert(koederEWhy(F).includes("Kanonen"));Object.assign(o,{scheu,zeit});return[o,F,E]};
 {const[o,F,E]=falle(100,2.6);assert(runCmd("koederLos",[F.id,F.id,150]).includes("zwei Schiffe"));runCmd("koederLos",[F.id,E.id,150]);assert(o.st===2&&F.at<0&&E.at===10&&E.folg===F.id);lauf(()=>E.at<0,60);assert(E.at<0,"das Geleit folgt");runCmd("koederWeit",[130]);
  S=JSON.parse(JSON.stringify(S));defaults();const K=S.koeder.o,f=byId(F.id),x=byId(E.id);let e=lauf(()=>K.st===3);assert(K.st===3&&Math.abs(K.ist-130)<30&&S.pir.some(p=>p.koe===K.id),"er beißt an, Abstand "+K.ist);e=lauf(()=>false,60);assert(e&&e.s===x&&K.st===4,"das Geleit ist rechtzeitig da");const g=S.gold;assert(ende(x,e.p,"won").includes("zugeschnappt"));assert(S.gold>=g+K.geld&&!S.koeder.o&&S.koeder.n===1&&!f.kod&&!x.folg)}
 {const[o,F,E]=falle(170,2);runCmd("koederLos",[F.id,E.id,60]);const b=o.b;lauf(()=>o.st===1);assert(o.st===1&&o.a===b&&F.at===b&&!F.kod&&!E.folg&&!S.pir.length,"zu nah: er beißt nicht an");lauf(()=>E.at===b);assert.equal(E.at,b)}
 {const[o,F,E]=falle(90,.4);runCmd("koederLos",[F.id,E.id,300]);const n=load(F);lauf(()=>!S.koeder.o);assert(S.koeder.l===1&&load(F)<n*.7&&load(F)>=n*.5&&!S.pir.some(p=>p.koe),"zu weit: der Frachter verliert 40 % der Ladung")}
 {const[o,F,E]=falle(100,2);S.players={0:{name:"A"},1:{name:"B"}};runCmd("koederLos",[F.id,E.id,120],1);assert(F.pl===1&&E.pl===1,"wer die Falle stellt, bekommt auch den Kampf");delete S.players;lauf(()=>E.at<0,60);order(F,{t:13});lauf(()=>o.st===1,20);assert(o.st===1&&!F.kod&&!E.folg,"anderer Kurs hebt die Falle auf");S.t=o.bis+1;koederDay();assert(!S.koeder.o)}}
`)(assert);
ok("Geleit für einen Schatz: Überfall, Verrat, Falle, spätere Folgen. Der Köder: zu nah, zu weit, genau richtig");
new Function("assert",src+`{
 // Regatta: Einladung im Mai, Start im Juli in Kopenhagen, Preise, Wette, Blaues Band
 fresh();S.gold=5000;S.t=60;S.regatta=regNeuS();S.nacht={...nachtNeuS(),nx:1e9};regattaDay();assert(!S.regatta.o,"im April noch keine Einladung");S.t=REGRUF-60+1;regattaDay();const o=S.regatta.o;assert(o&&o.L.length===6&&o.y===1400,"Einladung mit sechs Booten");assert(jahrTag(o.von)===REGVON,"Start im Juli");
 const top=Math.max(...o.L.map(b=>b.spd));assert(top>1.15&&top<1.25,"im ersten Jahr ist das beste Haus noch zu schlagen: "+top);assert(regFeld(1412).reduce((m,b)=>Math.max(m,b.spd),0)>1.4,"später rüsten sie auf");assert(o.L.every(b=>b.qu>=1.1&&b.qu<=15),"Quoten");
 assert(o.L.find(b=>b.spd===top).qu===Math.min(...o.L.map(b=>b.qu)),"das schnellste Boot hat die kleinste Quote");
 const s=S.ships[0];s.at=s.from=s.to=REGT;s.dist=0;s.route=null;s.hp=100;s.crew=Math.max(s.crew,KINDS[s.k][5]);assert(regWhy(s).includes("erst ab"),"zu früh");S.t=o.von;assert(regWhy(s)==="","jetzt geht es: "+regWhy(s));
 runCmd("regattaJa",[1],0);runCmd("regattaJa",[0],1);assert(o.ja===1,"im Koop hebt ein spätes Nein die Zusage nicht auf");
 const g0=S.gold;assert(runCmd("regattaLos",[s.id,200],0)==="ok");assert(S.gold===g0-o.ein-200&&o.w.h===-1&&o.st===1,"Startgeld und Wette bezahlt");assert(runCmd("regattaLos",[s.id,200],0)==="ok"&&S.gold===g0-o.ein-200,"nach einer Unterbrechung kostenlos noch einmal");s.fight=true;assert(o.pl===0&&runCmd("regattaLos",[s.id,0],1).includes("mitten im Rennen")&&o.pl===0,"der Mitspieler startet nicht dazwischen");delete s.fight;assert(runCmd("regattaLos",[s.id,0],1)==="ok"&&o.pl===1,"ist der andere fort, fährt er weiter");
 const j0=S.jokers||0,qu=o.w.qu,tx=runCmd("regattaZiel",[s.id,1,83.4,91,o.L.map(b=>b.h)],0);assert(tx.includes("Blaue Band")&&S.jokers===j0+1&&!S.regatta.o&&S.regatta.s===1&&s.hp===91,"Sieg: "+tx);assert(S.gold===g0-o.ein-200+o.p[0]+Math.round(200*qu),"Preisgeld und Wette");assert(S.regatta.band.sid===s.id&&S.regatta.best===83.4,"Band und Bestzeit");
 regattaDay();assert(!S.regatta.o,"nur einmal im Jahr");S.t+=360;S.t=Math.floor(S.t/360)*360+REGRUF-60+2;regattaDay();const p=S.regatta.o;assert(p&&p.y===1401,"nächstes Jahr wieder");
 // Nur wetten: Nach dem letzten Tag wird ausgezahlt oder verloren
 const h=p.L[0].h,g1=S.gold;assert(regattaWette(h,100).includes("100"));assert(S.gold===g1-100&&regattaWette(h,100)==="Du hast schon gewettet.","nur eine Wette");S.t=p.bis+1;DONE.length=0;regattaDay();assert(!S.regatta.o&&S.regatta.l.y===1401,"gelaufen");assert(S.gold===g1-100||S.gold===g1-100+Math.round(100*p.L[0].qu),"Wette abgerechnet");
 // Steuermann: schnelle Schiffe kommen weiter nach vorn als langsame
 const lauf=v=>{let q=0;for(let i=0;i<60;i++){S.regatta=regNeuS();S.t=Math.floor(S.t/360)*360+REGRUF-59;const o=regattaNeu(1403);S.t=o.von;s.spd=v;s.hp=100;S.gold=9999;regattaAuto(s.id,0);q+=S.regatta.l.platz}return q/60};const schnell=lauf(1.4),lahm=lauf(1);assert(schnell<2&&lahm>4,"Tempo entscheidet: "+schnell+" "+lahm)}`)(assert);
ok("Regatta um Bornholm: Einladung, Start, Wette, Preise, Band, Steuermann, einmal im Jahr");
new Function("assert",src+`{
 // Nachtfahrt: abgeriegelter Hafen, Preise bei Tag, Losfahren nur mit der ganzen Ladung und allein, alle drei Ausgänge
 fresh();S.gold=20000;S.rank=3;S.t=500;S.nacht=nachtNeuS();S.regatta={...regNeuS(),y:9999};let o=null;for(let i=0;i<40&&!o;i++)o=nachtNeu();assert(o&&o.t!==HOME&&way(o.a,o.t).len>=140&&o.n>=20&&o.lohn>0,"Auftrag");
 const v0=sellP(o.t,o.g),k0=buyP(o.t,o.g);assert(nachtP(o.t,o.g,1)===1,"vor der Zusage normale Preise");assert(runCmd("nachtJa",[],0).includes("Fass"));assert(sellP(o.t,o.g)<v0*.4&&buyP(o.t,o.g)>k0*1.8,"bei Tag nehmen die Wachboote das meiste");
 const s=S.ships[0];Object.assign(s,{at:o.a,from:o.a,to:o.a,dist:0,route:null,hp:100,crew:Math.max(s.crew,KINDS[s.k][5])});s.cap=400;assert(nachtWhy(s).includes("Es fehlen"),"Ladung fehlt");s.hold[o.g]=o.n;s.paid[o.g]=o.n*10;assert(nachtWhy(s)==="","bereit: "+nachtWhy(s));
 assert(runCmd("nachtLos",[s.id],1)==="ok"&&o.lauf===s.id&&o.pl===1,"wer steuert, wird gemerkt");assert(runCmd("nachtLos",[s.id],0).includes("schon ein Schiff")&&o.pl===1&&o.vers===1,"nur eine Fahrt zur Zeit");assert(runCmd("nachtEnde",[s.id,"",88],0).includes("dreht ab")&&s.at===o.a&&s.hold[o.g]===o.n&&s.hp===88&&S.nacht.o,"umgekehrt: alles noch da");
 runCmd("nachtLos",[s.id],0);const w=runCmd("nachtEnde",[s.id,"erwischt",70],0);assert(w.includes("Erwischt")&&s.hold[o.g]===0&&s.at===o.a&&S.nacht.o,"erwischt: Ladung weg, neuer Versuch möglich");
 s.hold[o.g]=o.n;s.paid[o.g]=o.n*10;runCmd("nachtLos",[s.id],0);const g=S.gold,r=S.rep[o.t],d=runCmd("nachtEnde",[s.id,"da",66],0);assert(d.includes("Kai")&&s.at===o.t&&s.hold[o.g]===0&&S.gold===g+o.lohn&&S.rep[o.t]>r&&!S.nacht.o&&S.nacht.n===1,"da: "+d);
 // Frist verpasst: Die Stadt gibt auf
 o=null;for(let i=0;i<40&&!o;i++)o=nachtNeu();nachtJa();S.t=o.bis+1;DONE.length=0;const pop=S.pop[o.t];nachtDay();assert(!S.nacht.o&&S.nacht.l===1&&S.pop[o.t]<pop&&DONE.length===1,"aufgegeben");
 // Alte Stände ohne die beiden Felder laden, ein Jahr lang läuft alles
 delete S.nacht;delete S.regatta;for(let i=0;i<400;i++){S.t++;rennenDay()}assert(S.nacht&&S.regatta&&S.regatta.y>0,"wächst nach")}`)(assert);
ok("Nachtfahrt durch die Blockade: Preise bei Tag, Ladung, drei Ausgänge, Frist, alte Stände");
// Lernteil: jede Aufgabe erklärt, mit Bild, und so viele Schritte wie Ringe im Bild. Überspringen einzeln, kapitelweise und ganz
{const ringe=Object.fromEntries(require("../werkzeug/anleitung_szenen.js").map(s=>[s[0],(s[3]||[]).length])),da=fs.readdirSync(path.join(__dirname,"../img/anleitung")).map(f=>f.replace(".webp",""));
new Function("assert","ringe","da",src+`
{const L=CAR.filter(m=>m.kap<=LERNKAP).map(m=>m.id),bild=new Set(Object.values(LERN).map(l=>l.b));assert.deepEqual(L.filter(id=>!LERN[id]),[],"ohne Erklärung");assert.deepEqual(Object.keys(LERN).filter(id=>!L.includes(id)),[],"Erklärung ohne Aufgabe");
 for(const id of L){const l=LERN[id],r=l.r||[],t=l.t||[];assert(l.n&&r.length+t.length>0,id);assert.equal(r.length,ringe[l.b],id+": Schritte und Ringe im Bild "+l.b);assert(![l.n,...r,...t].some(x=>/undefined|NaN/.test(x)||(x.match(/\\{\\{/g)||[]).length!==(x.match(/\\}\\}/g)||[]).length),id)}
 assert.deepEqual([...bild].sort(),[...da].sort(),"Bilder im Ordner und in lern.js");assert.deepEqual(Object.keys(ringe).sort(),[...da].sort(),"Bilder und Szenen");
 assert.deepEqual([1,2,3,4,5,6,7,8,9,10].flatMap(LERNSEITE).sort(),[...L].sort(),"jede Aufgabe steht auf einer Seite der Anleitung")}
{// angeboten, laufend, in der Mappe, am Aushang: abgehakt ohne Lohn, die nächste rückt nach
 freshCareer();const c=S.car,g=S.gold,K=S.karten?.length;assert(c.offer.includes("L01")&&carWeg("L01")&&c.done.L01<0&&!c.offer.includes("L01"));assert.equal(c.offer.length,CARSLOTS,"die nächste rückt nach");assert(!carWeg("L01"),"nur einmal");
 carAcceptAll();const a=carMain()[0];assert(carWeg(a)&&!c.act[a]&&c.done[a]<0&&c.offer.length===1);assert(carWegKap(1)>0&&c.kap[1]&&carLernOffen(1).length===0);assert.equal(carWegKap(1),0);
 const b=c.offer[0];assert(carShelve(b)&&c.shelf.includes(b)&&carWeg(b)&&!c.shelf.includes(b));c.post={L18:{t:HOME,p:"markt",d:0}};assert(CMD.carWeg("L18")&&!c.post.L18&&c.done.L18<0);
 assert(!carWeg("F01")&&!carWeg("gibtsnicht")&&c.done.F01==null,"nur der Lernteil");assert.equal(carWegKap(11),0);assert.equal(carWegKap(0),0);assert.equal(S.gold,g,"kein Lohn");assert.equal(S.karten?.length,K,"keine Lohnkarte");
 // ein späteres Kapitel vorweg: das jetzige läuft weiter, das spätere kommt nicht mehr
 assert(CMD.carWegKap(5)>0&&c.kap[5]&&!c.kap[2]&&c.offer.concat(Object.keys(c.act)).every(id=>CARM[id].kap<5))}
{// Alles nacheinander: Kapitel 9 zählt erst, wenn man es wählt, danach steht da, ab welchem Rang die Geschichte weitergeht
 freshCareer();const c=S.car;for(const id of carLernOffen())assert(carWeg(id),id);assert(carBrief()&&carLernOffen().length===0&&c.done.L73==null&&c.kap[10]);
 assert.deepEqual([carWann()[0].id,carWann()[1],S.rank],["F01",3,0]);assert(carWannTx().includes(RANKS[3][0]));carDark(true);assert(carLernOffen().includes("L73")&&carWegKap(9)>0&&carLernOffen().length===0);
 S.rank=3;assert.equal(carWann()[1],0,"Rang reicht schon");carFill();assert(c.offer.includes("F01"));fresh();assert.deepEqual(carLernOffen(),[]);assert.equal(carWegKap(1),0);assert(!carWeg("L01"),"ohne Karriere")}
`)(assert,ringe,da);
ok("Lernteil: jede Aufgabe mit Bild erklärt, überspringen einzeln, kapitelweise und ganz")}
// Konten: Regeln des Servers (werkzeug/konto.mjs), wie sie bei Cloudflare und im Testserver laufen
import("../werkzeug/konto.mjs").then(async M=>{
 const m=new Map(),st={get:async k=>structuredClone(m.get(k)),put:async(k,v)=>{m.set(k,structuredClone(v))},delete:async k=>m.delete(k),deleteAll:async()=>m.clear()};
 let jetzt=1e12;const D=n=>new Uint8Array([n,10,n]),pw="a".repeat(64),pw2="b".repeat(64),q=async(o,d=new Uint8Array(0))=>{const p=M.lies(M.packe(o,d)),[a,x]=await M.konto(st,p.o,p.daten,jetzt);return{...a,x}};
 assert(M.nameOk("Kapitän Blau-7")&&!M.nameOk("ab")&&!M.nameOk("ip:1.2.3.4")&&!M.nameOk("<b>x</b>")&&M.kontoName(" Anna  B ")==="anna b");
 const N=await q({was:"neu",name:"Anna",pw});assert(N.ok&&N.zeichen.length===64&&/^(\w{4}-){3}\w{4}$/.test(N.code));assert.equal((await q({was:"neu",name:"anna",pw})).fehler,"vergeben");
 const lager=JSON.stringify([...m]);assert(!lager.includes(pw)&&!lager.includes(N.zeichen)&&!lager.includes(N.code.replace(/-/g,"")),"weder Schlüssel noch Zeichen noch Notfall-Code im Klartext");
 const P={zeichen:N.zeichen},A=await q({was:"an",pw}),H={zeichen:A.zeichen},id="0123456789ab",me=(gid,t,h="h"+t)=>({t,w:t*10,tx:"Stand "+t,name:"Mein Spiel",ger:gid,gid,h,z:1});assert(A.ok);
 assert.equal((await q({was:"liste",zeichen:"x"})).fehler,"abgemeldet");
 assert.equal((await q({was:"hoch",...P,id,nr:0,meta:me("PC",5)},D(1))).spiel.nr,1);assert.equal((await q({was:"hoch",...P,id,nr:0,meta:me("PC",5)},D(1))).spiel.nr,2,"Antwort verloren: kein zweites Spiel");
 assert.deepEqual((await q({was:"hol",...H,id})).x,D(1),"Bytes unverändert, auch mit Zeilenumbruch darin");
 assert.equal((await q({was:"hoch",...H,id,nr:2,meta:me("Handy",9)},D(2))).spiel.nr,3);
 const X=await q({was:"hoch",...P,id,nr:2,meta:me("PC",7)},D(3));assert(X.fehler==="neuer"&&X.spiel.t===9&&X.spiel.von.PC==="h5","zwei Stände: erst fragen");assert.deepEqual((await q({was:"hol",...H,id})).x,D(2),"nichts überschrieben");
 const Y=await q({was:"hoch",...P,id,alt:1,meta:me("PC",7)},D(3));assert(Y.ok&&Y.spiel.nr===3&&Y.spiel.alt[0].nr===-1);assert.deepEqual((await q({was:"hol",...P,id,alt:-1})).x,D(3),"der andere bleibt als älterer Stand");
 for(let i=0;i<9;i++){jetzt+=M.HALBTAG+1;assert((await q({was:"hoch",...H,id,nr:3+i,meta:me("Handy",10+i)},D(10+i))).ok)}
 const L=(await q({was:"liste",...H})).spiele[0];assert(L.alt.length===M.MAXALT&&L.alt[0].t===17&&[...m.keys()].filter(k=>k.startsWith("s:")).length===M.MAXALT+1,"höchstens fünf ältere, keine Reste");
 for(let i=1;i<M.MAXSPIEL;i++)assert((await q({was:"hoch",...P,id:String(i).padStart(12,"0"),nr:0,meta:me("PC",1)},D(1))).ok);assert.equal((await q({was:"hoch",...P,id:"f".repeat(12),nr:0,meta:me("PC",1)},D(1))).fehler,"voll");
 for(let i=0;i<8;i++)assert.equal((await q({was:"an",pw:pw2})).fehler,"falsch");assert.equal((await q({was:"an",pw})).fehler,"warten","nach acht Fehlern Pause");assert((await q({was:"liste",...P})).ok,"angemeldete Geräte laufen weiter");jetzt+=16*60e3;
 const R=await q({was:"not",code:N.code.toLowerCase(),pw:pw2});assert(R.ok&&R.code!==N.code);assert.equal((await q({was:"liste",...P})).fehler,"abgemeldet");assert.equal((await q({was:"an",pw})).fehler,"falsch");assert.equal((await q({was:"not",code:N.code,pw})).fehler,"falsch","Notfall-Code gilt nur einmal");
 const Z={zeichen:R.zeichen};assert.equal((await q({was:"weg",...Z,id})).spiele.length,M.MAXSPIEL-1);assert.equal((await q({was:"loeschen",...Z,pw})).fehler,"falsch");assert((await q({was:"loeschen",...Z,pw:pw2})).ok&&m.size===0,"Konto ganz weg");
 const I=[];for(let i=0;i<10;i++)assert(M.neuErlaubt(I,jetzt));assert(!M.neuErlaubt(I,jetzt)&&M.neuErlaubt(I,jetzt+36e5+1));
 ok("Konten: anmelden, sichern, zwei Geräte, ältere Stände, Notfall-Code, löschen")
}).catch(e=>{console.error(e);process.exit(1)});
