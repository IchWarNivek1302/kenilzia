// Feste Linien ohne DOM: Nachbarschaft der Betriebe, Zustand der Routen, Routenvorschlag (nur auf Leicht),
// Lieferverträge S.vtr, Wettstreit mit einem Handelshaus S.linie, Stammkunden S.cust, blinde Passagiere S.stow.

/* Nachbarschaft: Betriebe, die sich zuarbeiten (Zutat neben Verarbeitung), bringen je Nachbar 6 % mehr, gleiche 3 %, höchstens NBMAX.
   Nachbar ist jedes der acht Felder ringsum im Stadtplan. Verschieben im Umbau-Modus zählt sofort. */
const NBMAX=.15,nbFit=(a,b)=>a===b?.03:(NEED[a]||[]).some(x=>x[0]===b)||(NEED[b]||[]).some(x=>x[0]===a)||BETR[a]?.n?.[0]===b||BETR[b]?.n?.[0]===a?.06:0;
function nbLots(t){const L=S.lots?.[t]||[],a=[];if(L.filter(l=>l?.w==="b").length<2)return a;
 for(const o of cityPlan(t).lots){const l=L[o.lot];if(l?.w==="b"&&!(l.end&&!(l.lv>1)))a.push({g:l.i,lv:l.end?l.lv-1:l.lv||1,i:o.i,j:o.j,lot:o.lot})}
 for(const x of a){x.with=a.filter(y=>y!==x&&Math.abs(y.i-x.i)<2&&Math.abs(y.j-x.j)<2&&nbFit(x.g,y.g));x.plus=Math.min(NBMAX,sum(x.with.map(y=>nbFit(x.g,y.g))))}
 return a}
// Bonus einer Ware in einer Stadt, nach Ausbaustufen gewichtet
function nbBonus(t,g,a=nbLots(t)){const m=a.filter(x=>x.g===g),n=sum(m.map(x=>x.lv));return n?1+sum(m.map(x=>x.plus*x.lv))/n:1}

/* Routen auf einen Blick: k "gut", "neu", "warn", dazu die Gründe */
function routeState(s){const r=s.route;if(!r)return s.oldRoute&&!s.lead?{k:"warn",why:["Die Route pausiert. Ein Tipp auf „Route wieder starten“ genügt."],day:0}:null;
 const m=Math.floor(S.t/30),b=k=>r.books?.find(x=>x.month===k)?.net||0,days=Math.max(1,S.t-r.since),fl=members(s),why=[],now=b(m),prev=b(m-1),legs=(r.legs||[]).slice(0,3);
 if(days>=60&&prev<0&&now<=0)why.push("Zwei Monate in Folge ohne Gewinn: Waren oder Häfen tauschen.");
 else if(days>=45&&legs.length>2&&sum(legs.map(l=>l.net))<=0)why.push("Die letzten drei Fahrten brachten nichts ein.");
 if(fl.some(v=>!capOf(v))&&!capOf(s))why.push("Ohne Kapitän kann die Route jederzeit enden.");
 const low=fl.filter(v=>v.hp<45);if(low.length)why.push(`${low[0].name} ist nur noch in ${Math.round(low[0].hp)} % Zustand.`);
 if(fl.some(v=>short(v)))why.push("Es fehlt Mannschaft.");
 for(const t of new Set(r.stops.map(x=>x.t)))if(banned(t))why.push(`In ${T[t][0]} bist du geächtet.`);
 return{k:why.length?"warn":days<45?"neu":"gut",why,day:r.earn/days,now,prev,days}}

/* Routenvorschlag: nur mit „Handel: Leicht“. Rechnet mit bekannten Preisen und rechnet ein, dass der Preis beim Verkaufen fällt. */
const tipOn=()=>dif("handel")<1;
function routeTips(s){if(!tipOn())return[];const cap=sum(members(s).map(room)),fr=s.at>=0?s.at:s.to>=0?s.to:HOME,ok=t=>!banned(t)&&!ICY.includes(t)&&(infoLive(t)||knownOk(t));
 const ts=T.map((_,t)=>t).filter(ok).sort((a,b)=>townGap(fr,a)-townGap(fr,b)).slice(0,12),out=[];
 const best=(a,b,d)=>{const rec=1-.92**d;let left=cap*.95,win=0;const go=[];for(const[m,g]of G.map((_,g)=>[(S.known[b].p[g]*.86-S.known[a].b[g]*1.07)/BULK[g],g]).filter(x=>x[0]>1).sort((x,y)=>y[0]-x[0])){
   const n=Math.floor(Math.min(left/BULK[g],(S.known[a].s?.[g]||0)*.7*rec,baseT(b,g)*.7*rec));if(n<3)continue;go.push([g,n]);win+=n*m*BULK[g];left-=n*BULK[g];if(go.length>2||left<5)break}return{go,win}};
 for(const a of ts)for(const b of ts)if(a<b){const w=way(a,b);if(!w)continue;const d=2*w.len/(SPEED*Math.max(.3,eff(s)))+2,x=best(a,b,d),y=best(b,a,d);if(!x.go.length||!y.go.length)continue;out.push({a,b,x:x.go,y:y.go,win:(x.win+y.win)*.5,d,day:(x.win+y.win)*.5/d})}
 out.sort((p,q)=>q.day-p.day);return out.slice(0,3)}
// Die Hälfte des Rechenwerts: So viel blieb in Probeläufen über ein halbes Jahr wirklich übrig.
// Vorschlag als Halte für die Oberfläche: im einen Hafen laden, im anderen verkaufen und zurück
const tipStops=p=>[[p.a,p.y,p.x],[p.b,p.x,p.y]].map(([t,sell,buy])=>({t,items:[...sell.map(([g])=>({g,a:"verk",n:-1,p:0})),...buy.map(([g,n])=>({g,a:"kauf",n,p:0}))],halt:"normal",rest:true,load:[],mode:"sell"}));

/* Lieferverträge: Eine Stadt will ein Jahr lang jeden Monat Ware. Jeder Verkauf am Markt zählt, auch durch Routen und Verwalter.
   Überschuss zählt für den nächsten Monat. Zwei Fehlmonate sind erlaubt. S.vtr={off:{Stadt:Angebot},act:[…],nx} */
const VTMAX=2,VTMON=12,VTMISS=2;
const vtPay=v=>Math.round((v.n*VTMON*G[v.g][1]*.35+lohn(1500,3))/100)*100;
function vtMake(t){const c=T[t][4].filter(g=>baseT(t,g)>=25);if(!c.length)return null;const g=pick(c);
 return{id:S.nid++,t,g,n:Math.max(15,Math.round(Math.min(baseT(t,g)*.6,20+15*S.rank)/5)*5),end:S.t+45}}
function vtTake(t){const V=S.vtr,v=V?.off[t];if(!v)return"Hier gibt es gerade keinen Vertrag.";if(!present(t))return`Verträge unterschreibst du persönlich: Leg in ${T[t][0]} an oder eröffne ein Kontor.`;if(V.act.length>=VTMAX)return`Mehr als ${VTMAX} Verträge auf einmal vertraut man dir nicht an.`;
 delete V.off[t];V.act.push({id:v.id,t,g:v.g,n:v.n,pay:vtPay(v),b:Math.floor(S.t),m:0,c:0,miss:0});ev("vertrag",t);say(`Liefervertrag mit ${T[t][0]}: ${VTMON} Monate lang je ${v.n} ${G[v.g][0]}.`);return""}
function vtDay(){const V=S.vtr;for(const t in V.off)if(V.off[t].end<S.t)delete V.off[t];
 if(S.rank>=1&&S.t>=V.nx&&Object.keys(V.off).length<3){V.nx=S.t+20+R()*20;const c=T.map((_,t)=>t).filter(t=>!V.off[t]&&!V.act.some(v=>v.t===t)&&S.rep[t]>=15&&!banned(t)&&!ICY.includes(t)&&!isOwn(t));if(c.length){const t=pick(c),v=vtMake(t);if(v)V.off[t]=v}}
 for(const v of[...V.act]){if(S.t<v.b+(v.m+1)*30)continue;v.m++;
  if(v.c>=v.n){v.c=Math.min(v.c-v.n,v.n);fame(v.t,.5)}else{v.c=0;v.miss++;if(v.miss<=VTMISS)say(`Liefervertrag: In ${T[v.t][0]} fehlten diesen Monat ${G[v.g][0]}. ${v.miss===VTMISS?"Noch ein Fehlmonat, und der Vertrag ist geplatzt.":"Einmal sieht der Rat noch darüber hinweg."}`)}
  if(v.miss>VTMISS){V.act=V.act.filter(x=>x!==v);fame(v.t,-8);finMsg(`${T[v.t][0]} kündigt den Liefervertrag über ${G[v.g][0]}: zu oft kam nichts. Dein Ansehen leidet.`)}
  else if(v.m>=VTMON){V.act=V.act.filter(x=>x!==v);const g=Math.round(v.pay*(1-.15*v.miss)/100)*100;postGold("Lieferverträge",g);S.jokers=(S.jokers||0)+1;fame(v.t,8);merit(v.t,20);ev("vertragfertig",v.t);finMsg(`Ein Jahr lang verlässlich geliefert! ${T[v.t][0]} zahlt die Prämie von ${f0(g)} Talern, dazu gibt es einen Meisterbrief und 8 Ansehen.`)}}}

/* Linie gegen Linie: Ein Haus fährt dieselbe Strecke. Wer in LIND Tagen mehr in den Hafen liefert, bekommt ihn als Stammkunden (CUSTP mehr beim Verkauf) */
const LIND=90,CUSTP=.03;
const lineShip=W=>S.riv.find(r=>r.id===W.rid);
function linieNew(){const c=S.ships.filter(s=>s.route&&!s.lead&&(s.route.laps||0)>=3),s=c.length?pick(c):null;if(!s)return;const r=s.route,ts=[...new Set(r.stops.filter(x=>x.halt!=="aus"&&x.halt!=="werft").map(x=>x.t))],av=ts.filter(t=>!S.cust[t]&&!isOwn(t)&&t!==HOME);if(!av.length||ts.length<2)return;
 const hs=S.houses.map((_,i)=>i).filter(i=>!S.houses[i].ally&&S.riv.some(x=>x.house===i&&!x.rich&&!x.silver&&!x.esc?.length));if(!hs.length)return;const h=pick(hs),t=pick(av),x=pick(S.riv.filter(x=>x.house===h&&!x.rich&&!x.silver&&!x.esc?.length)),laps=LIND/Math.max(8,(S.t-r.since)/r.laps);
 S.linie={id:S.nid++,h,t,o:ts.find(q=>q!==t),rid:x.id,goal:Math.max(40,Math.round(sum(members(s).map(room))*laps/Math.max(1,ts.length-1)*(.45+.4*R()))),me:0,you:0,st:"neu",end:S.t+14}}
function linieDo(yes){const W=S.linie;if(!W||W.st!=="neu")return"";if(!yes){fame(W.t,-1);S.linT=S.t+150;S.linie=null;return"Du lässt sie fahren. In den Schenken wird ein wenig gelacht."}
 W.st="an";W.b=Math.floor(S.t);W.end=S.t+LIND;const r=lineShip(W);if(r)r.line=[W.t,W.o];ev("linie",W.t);say(`Linie gegen Linie: ${LIND} Tage lang zählt jedes Fass nach ${T[W.t][0]}.`);return`Der Wettstreit läuft bis ${dstr(W.end)}.`}
function linieDay(){const W=S.linie;if(!W){if(S.t>=(S.linT??=S.t+60)&&S.rank>=1&&R()<.04)linieNew();return}
 if(W.st==="neu"){if(S.t>W.end)linieDo(false);return}
 let r=lineShip(W);if(!r&&S.t>=(W.gap??=S.t+20)){r=S.riv.find(x=>x.house===W.h&&!x.rich&&!x.silver&&!x.esc?.length);if(r){W.rid=r.id;r.line=[W.t,W.o];delete W.gap}}
 if(r&&!r.work)W.you+=W.goal/LIND*(.6+.8*R());
 if(S.t<W.end)return;if(r)delete r.line;S.linie=null;S.linT=S.t+240;const h=S.houses[W.h],a=Math.round(W.me),b=Math.round(W.you);
 if(a>=b){S.cust[W.t]=1;fame(W.t,6);h.mood=clamp((h.mood||0)-6,-100,100);ev("liniesieg",W.t);finMsg(`${T[W.t][0]} gehört dir: ${a} Fass gegen ${b} von ${h.n}. Die Stadt ist jetzt Stammkunde und zahlt dir beim Verkauf für immer ${CUSTP*100} % mehr.`)}
 else{fame(W.t,-4);finMsg(`${h.n} hat mehr nach ${T[W.t][0]} geliefert: ${b} Fass gegen deine ${a}. Die Stadt bleibt vorerst bei ihnen.`)}}
// Aufschlag der Stammkunden auf den Erlös (aus trade)
function custPay(t,x,gold){if(!S.cust?.[t]||gold<=0)return;const p=Math.round(gold*CUSTP);if(p){postGold(tradeSource(x),p);if(!x.kon)flow(x,p)}}

/* Der blinde Passagier: [Name, Text, [[Knopf, Folge jetzt (Text), Wirkung jetzt, Tage bis später, Wirkung später (Text)]]].
   Die ersten vier (STOWEIN) kommen je Spiel nur einmal. Danach stehen Leute mit "m" oder "f" statt Namen: zufälliger Name w.n
   (im Text {n}, Vorname {v}), sie kommen immer wieder. Ohne Tage bis später: keine spätere Folge. Neue nur hinten anhängen. */
const stowGold=(n,why)=>{const g=lohn(n,1);postGold("Geschenke",g);return`${f0(g)} Taler${why||""}`};
const STOW=[
 ["Jöns","Zwischen den Tauen hockt ein Junge, elf Jahre alt, mager, mit hellwachen Augen. „Ich kann klettern“, sagt er. „Und ich esse nicht viel.“",[
  ["An Bord behalten","Jöns schläft jetzt in der Kombüse und fragt der Mannschaft Löcher in den Bauch.",null,1200,()=>{const c=newCap(HOME,false);c.name="Jöns Taunest";c.age=16;c.sk=c.sk.map(v=>Math.max(v,2.2));c.sk[1]=4.3;c.sk[3]=3.2;delete c.until;S.caps.push(c);return`Der Junge aus den Tauen ist erwachsen: Jöns wartet in ${T[HOME][0]} als Kapitän auf dein Schiff und nimmt nur die übliche Heuer.`}],
  ["Mit etwas Geld an Land setzen","Du drückst ihm 50 Taler in die Hand. Er schaut dir lange nach.",()=>postGold("Geschenke",-Math.min(50,S.gold)),1000,()=>`Erinnerst du dich an Jöns? Du hast ihm damals ein paar Taler zugesteckt. Heute führt er einen Krämerladen und dankt es dir mit ${stowGold(2000)}.`],
  ["Der Hafenwache übergeben","Die Wache nimmt ihn mit. Ordnung muss sein.",()=>fame(HOME,1),1100,()=>{const p=spawnPirate();if(p)p.name="Jöns der Vergessene";return"Ein neuer Pirat kreuzt vor der Küste: Jöns der Vergessene. Er fragt in jedem Hafen nach deinen Schiffen."}]]],
 ["Katharina","Hinter den Tuchballen sitzt eine junge Frau in teurem Kleid. Sie ist vor ihrer eigenen Hochzeit davongelaufen. {haus} sucht sie schon.",[
  ["Verstecken und weiterfahren","Katharina bleibt an Bord und führt dort die Frachtbriefe. {haus} sucht sie überall und ist wütend auf dich.",w=>stowMood(w,-12),1300,w=>{stowMood(w,60);return`Katharina ist zurückgekehrt und führt jetzt ${S.houses[w.h].n}. Sie hat nicht vergessen, wer ihr geholfen hat: Das Haus ist dir sehr gewogen.`}],
  ["Nach Hause bringen","Ihr Vater dankt dir überschwänglich. Sie sagt kein Wort.",w=>{stowMood(w,12);stowGold(800)},1200,w=>{stowMood(w,-30);return`Katharina führt jetzt ${S.houses[w.h].n}. Sie hat dir die Rückfahrt nie verziehen.`}],
  ["Im nächsten Hafen gehen lassen","Sie verschwindet in der Menge.",null,900,()=>{const t=Math.floor(R()*24);fame(t,10);return`In ${T[t][0]} spricht eine angesehene Tuchhändlerin gut über dich. Sie heißt Katharina. Dein Ansehen dort steigt um 10.`}]]],
 ["Veit","In einem leeren Fass steckt ein Mann mit einem sehr vollen Beutel Silber. „Nicht gestohlen“, sagt Veit. „Umverteilt.“",[
  ["Anteil nehmen und schweigen","Der Beutel wird leichter, deine Kasse schwerer.",()=>stowGold(900),700,()=>{fame(HOME,-6);return`Veit wurde gefasst und hat geredet, auch über dich. In ${T[HOME][0]} sinkt dein Ansehen um 6.`}],
  ["Der Hafenwache übergeben","Der Rat nickt anerkennend.",()=>fame(HOME,3),800,()=>{S.jokers=(S.jokers||0)+1;return"Der bestohlene Zunftmeister hat erfahren, wer Veit gestellt hat, und schickt dir einen Meisterbrief."}],
  ["Nachts von Bord lassen","Am Morgen ist das Fass leer. Auf dem Deckel steht mit Kreide: Danke.",null,1000,()=>`Ein Bote ohne Namen bringt ein Fass. Darin liegt Silber, ${stowGold(2500)}, und ein Zettel: Jetzt sind wir quitt.`]]],
 ["Meister Ansgar","Im Kartenschrank findet ihr einen alten Kartenzeichner. Seine Gläubiger stehen noch am Kai.",[
  ["Seine Schulden zahlen","Er weint vor Erleichterung und beginnt noch am selben Abend zu zeichnen.",()=>postGold("Geschenke",-Math.min(S.gold,500*(S.rank+1))),900,()=>{const n=stowChart(2);S.jokers=(S.jokers||0)+1;return`Meister Ansgar hat sein Lebenswerk vollendet und schenkt es dir: ${n?`eine Seekarte, auf der ${n} ferne Orte verzeichnet sind, dazu`:"eine Seekarte und"} einen Meisterbrief.`}],
  ["An Bord arbeiten lassen","Ansgar rollt in der Kapitänskajüte seine Karten aus.",null,900,()=>{const n=stowChart(1);return n?"Ein Paket von Meister Ansgar: die Karte eines fernen Hafens, den noch keiner deiner Leute gesehen hat.":`Ein Paket von Meister Ansgar: Er hat endlich verkauft und teilt mit dir, ${stowGold(1500)}.`}],
  ["Seinen Gläubigern übergeben","Sie zahlen dir eine kleine Belohnung.",()=>stowGold(500),900,()=>{const h=pick(S.houses);h.w=Math.round(h.w*1.08);return`Meister Ansgar zeichnet jetzt für ${h.n}. Deren Schiffe finden seitdem die besseren Wege.`}]]],
 ["m","Unter der Treppe zum Laderaum sitzt {n}, Lehrling bei einem Böttcher, mit einem blauen Auge. Zu seinem Meister will er nie wieder.",[
  ["An Bord behalten","{v} bekommt eine Hängematte und flickt am ersten Tag drei Fässer."],
  ["Ihm eine neue Lehre bezahlen (100 Taler)","Ein freundlicher Küfer nimmt ihn auf. {v} winkt, bis das Schiff nicht mehr zu sehen ist.",()=>postGold("Geschenke",-Math.min(100,Math.max(0,S.gold))),700,w=>`${w.n} hat ausgelernt und eine eigene Werkstatt. Er schickt dir das Lehrgeld zurück und legt etwas drauf: ${stowGold(1200)}.`],
  ["Zum Meister zurückbringen","Der Meister zahlt dir einen Finderlohn. {v} schaut zu Boden.",()=>stowGold(300)]]],
 ["f","Unter dem Ersatzsegel schläft {n} mit einer Laute im Arm. Geld für die Überfahrt hat sie keins, dafür hundert Lieder.",[
  ["An Bord behalten","Ab jetzt wird beim Segelsetzen gesungen."],
  ["Im nächsten Hafen an Land setzen","{v} zieht singend davon.",null,400,w=>{const t=Math.floor(R()*24);fame(t,4);return`In ${T[t][0]} singt man ein Lied über dein Schiff. Es ist von ${w.n}. Dein Ansehen dort steigt um 4.`}],
  ["Fahrgeld verlangen","{v} zahlt mit ihren letzten Münzen und schreibt sich etwas auf.",()=>postGold("Geschenke",40),400,w=>{fame(HOME,-2);return`${w.n} hat ein Spottlied über deinen Geiz geschrieben. In ${T[HOME][0]} kann es jeder mitsingen, dein Ansehen sinkt um 2.`}]]],
 ["m","Hinter den Ankertauen hockt {n}, ein Söldner. Sein Hauptmann schuldet ihm seit einem Jahr den Sold, also ist er gegangen.",[
  ["An Bord behalten","{v} schläft mit einem Auge offen und schärft allen die Messer."],
  ["Nachts laufen lassen","Am Morgen sind nur noch nasse Fußspuren da.",null,500,w=>`${w.n} hat seinen Sold doch noch bekommen und denkt an dich: ${stowGold(700)}.`],
  ["Seinem Hauptmann ausliefern","Der Hauptmann hat plötzlich doch Geld, allerdings für dich.",()=>stowGold(400)]]],
 ["f","Im Mehllager sitzt {n} mit einem Korb voller Kräuter. In ihrer Stadt hat man sie eine Hexe genannt, weil ihre Kranken gesund wurden.",[
  ["An Bord behalten","{v} hängt überall Kräuter auf. Die Kombüse riecht zum ersten Mal gut."],
  ["Im nächsten Hafen an Land setzen","{v} drückt dir ein Säckchen Kamille in die Hand.",null,600,w=>{const t=Math.floor(R()*24);fame(t,5);return`${w.n} hat in ${T[t][0]} viele Kranke geheilt und erzählt jedem, wer sie mitgenommen hat. Dein Ansehen dort steigt um 5.`}],
  ["Zurückbringen","Der Rat lobt dich. Deine Mannschaft redet zwei Tage kein Wort mit dir.",()=>fame(HOME,2)]]],
 ["m","Im Laderaum betet jemand sehr laut. {n} trägt eine Mönchskutte, und unter der Kutte klimpert es.",[
  ["An Bord behalten","{v} segnet jeden Morgen das Schiff und jeden Abend das Bier."],
  ["Den Beutel abnehmen","{v} schimpft gar nicht fromm und springt im nächsten Hafen von Bord.",()=>stowGold(600),500,()=>{fame(HOME,-3);return`In dem Beutel des Mönchs war die Kollekte einer Kirche. Das hat sich herumgesprochen, dein Ansehen in ${T[HOME][0]} sinkt um 3.`}],
  ["Im Hafen gehen lassen","{v} macht ein Kreuz in die Luft, leider falsch herum."]]],
 ["f","Zwischen den Kisten sitzt {n}. Eine der Kisten gehört nicht dir. Darin liegt feine Ware ohne Zollsiegel.",[
  ["An Bord behalten","{v} wirft die Kiste über Bord und will neu anfangen."],
  ["Die Ware mit ihr teilen","Ihr verkauft die Kiste leise und schnell.",()=>stowGold(500),500,()=>{fame(HOME,-3);return`Der Zoll hat nachgerechnet und ist auf die Kiste ohne Siegel gestoßen. Dein Ansehen in ${T[HOME][0]} sinkt um 3.`}],
  ["Der Zollwache übergeben","Der Zöllner schreibt deinen Namen in das gute Buch.",()=>fame(HOME,2)]]]];
const STOWEIN=4,STOWM=["Hinnerk","Matthes","Lorenz","Bartel","Eggert","Joost","Kersten","Henneke","Valentin","Drewes","Asmus","Titus"],STOWF=["Elsebe","Barbara","Grietje","Dorothea","Agneta","Lisbeth","Kunigunde","Wiebke","Birte","Antje","Ottilie","Marlene"],STOWN=["Kiekebusch","Wendland","Pagel","Sommerfeld","Quast","Hagedorn","Butenschön","Nachtigall","Rosenow","Tamm","Lerche","Overbeck","Struve","Zander"];
const stowName=w=>w.n||STOW[w.w][0],stowTx=(w,t)=>t.replaceAll("{n}",stowName(w)).replaceAll("{v}",stowName(w).split(" ")[0]).replaceAll("{haus}",S.houses[w.h]?.n||"Ihr Haus");
/* Wer an Bord bleibt, tut dem Schiff etwas (STOWW, je Teil von 1): gut = der Kapitän lernt einen halben Stern, nichts,
   klau = etwas Geld oder 3 bis 5 Fass weg, sonst übel = Ansehen weg und die Person ist fort (keine spätere Folge).
   STOWAB: Passagier/Antwort → [Wert in CSK, gut, nichts, klau, übel] */
const STOWW={gut:.2,nichts:.4,klau:.3},STOWREP=5,STOWAB={"0/0":[1,"Jöns klettert als Erster in die Wanten und meldet jede Bö. {kap} segelt dadurch sicherer.","Jöns macht sich nützlich, so gut er kann. Sonst ändert sich an Bord nichts.","Jöns hatte Hunger und Freunde am Kai. Eines Morgens fehlt etwas.","Jöns war der Späher einer Diebesbande. In {ort} haben sie nachts Häuser ausgeräumt, und alle wissen, auf wessen Schiff er kam. Jetzt ist er fort."],
 "1/0":[3,"Katharina kennt die Preise aus dem Kontor ihres Vaters und rechnet mit {kap} jeden Abend die Frachtbriefe durch.","Die Frachtbriefe sind jetzt schöner geschrieben. Sonst ändert sich an Bord nichts.","Katharina brauchte Geld für neue Kleider und hat sich heimlich bedient.","Katharina hat in {ort} unter deinem Namen Schulden gemacht und Kaufleute betrogen. Jetzt ist sie fort."],
 "3/1":[0,"{kap} sitzt jeden Abend bei Ansgar und lernt, Küsten zu lesen.","Ansgar zeichnet still vor sich hin. Sonst ändert sich an Bord nichts.","Ansgar hatte noch einen Gläubiger. Er hat ihn heimlich von deinem Hab und Gut bezahlt.","Ansgar hat in {ort} gefälschte Seekarten verkauft, und zwar in deinem Namen. Jetzt ist er fort."],
 "4/0":[1,"{v} bessert mit {kap} jede undichte Stelle aus. So versteht man ein Schiff erst richtig.","{v} schnitzt Löffel für alle. Sonst ändert sich an Bord nichts.","{v} wollte seiner Mutter etwas schicken und hat dafür in deine Vorräte gegriffen.","Das blaue Auge hatte {v} von einer Schlägerei. In {ort} fängt er gleich die nächste an, mit dem halben Rat. Jetzt ist er fort."],
 "5/0":[1,"Mit ihren Liedern zieht die Mannschaft im Takt. {kap} holt dadurch mehr aus den Segeln.","Alle kennen jetzt vierzehn Strophen über einen Hering. Sonst ändert sich an Bord nichts.","{v} ist nachts verschwunden, wiedergekommen und hat jetzt eine neue Laute. Bezahlt hast du sie.","{v} hat in {ort} in jeder Schenke auf deinen Namen angeschrieben und ist ohne zu zahlen verschwunden."],
 "6/0":[2,"{v} übt jeden Abend mit {kap} auf dem Achterdeck fechten.","{v} erzählt von Schlachten, die immer größer werden. Sonst ändert sich an Bord nichts.","{v} hat sich seinen Sold selbst ausgezahlt, leider bei dir.","{v} wird in {ort} erkannt: Er hat dort im Krieg geplündert. Jetzt ist er fort, und die Leute reden über dich."],
 "7/0":[5,"{v} zeigt {kap}, was an fremden Küsten wächst und wo man sicher an Land geht.","Alle trinken jetzt Brennnesseltee, freiwillig keiner. Sonst ändert sich an Bord nichts.","{v} brauchte seltene Kräuter und hat sie mit deinem Hab und Gut bezahlt.","{v} hat in {ort} gefärbtes Wasser als Wundermittel verkauft, direkt von deinem Schiff. Jetzt ist sie fort."],
 "8/0":[3,"{v} weiß erstaunlich viel über Preise und feilscht mit {kap} um die Wette.","{v} predigt gegen das Fluchen. Ohne Erfolg, sonst ändert sich an Bord nichts.","{v} hat eine Spende für die Armen genommen. Der Arme war er selbst.","{v} hat in {ort} falsche Ablassbriefe verkauft und dich als Bürgen genannt. Jetzt ist er fort."],
 "9/0":[0,"{v} erkennt jedes Segel am Horizont zuerst und zeigt {kap}, worauf es ankommt.","{v} hält sich an ihr Wort und schrubbt das Deck. Sonst ändert sich an Bord nichts.","{v} konnte es nicht ganz lassen. Diesmal war es deine eigene Ware.","{v} hat dein Schiff in {ort} als Schmuggelversteck benutzt, und der Zoll hat es gefunden. Jetzt ist sie fort."]};
// Gibt [Text, Folgen] zurück. Folgen: k Kapitän {id, i Wert, a vorher, b nachher (alle Werte)}, w gestohlen [Ware, Menge], g gestohlene Taler, u Ansehen verloren
function stowBord(w,k){const A=STOWAB[w.w+"/"+k],s=byShip(w.s);if(!A||!s)return null;const c=capOf(s)||capOf(convLead(s)),z=R(),W=STOWW,nix=[A[2],{}];
 if(z<W.gut){if(!c)return nix;let i=A[0];if(c.sk[i]>=5)i=c.sk.map((v,j)=>[v,j]).sort((a,b)=>a[0]-b[0])[0][1];if(c.sk[i]>=5)return nix;const a=[...c.sk];c.sk[i]=Math.min(5.4,c.sk[i]+.5);return[A[1].replace("{kap}",c.name),{k:{id:c.id,i,a,b:[...c.sk]}}]}
 if(z<W.gut+W.nichts)return nix;
 if(z<W.gut+W.nichts+W.klau){const L=members(convLead(s)).flatMap(v=>v.hold.map((n,g)=>n>=1?[v,g]:null).filter(Boolean)),g=Math.min(Math.max(0,Math.floor(S.gold)),50+10*Math.floor(R()*16));
  if(g&&(!L.length||R()<.5)){postGold("Geschenke",-g);return[A[3],{g}]}if(!L.length)return nix;
  const[v,q]=pick(L),x=Math.min(3+Math.floor(R()*3),Math.floor(v.hold[q]));v.paid[q]-=v.paid[q]*x/v.hold[q];v.hold[q]-=x;return[A[3],{w:[q,x]}]}
 const u=Math.min(STOWREP,S.rep[HOME]);fame(HOME,-u);return[A[4].replace("{ort}",T[HOME][0]),{u,weg:1}]}
const stowMood=(w,d)=>{const h=S.houses[w.h];if(h)h.mood=clamp((h.mood||0)+d,-100,100)};
const byShip=id=>S.ships.find(s=>s.id===id);
// Ferne Orte auf der Überseekarte eintragen, die noch niemand gesehen hat
function stowChart(n){const c=XPL.map((_,i)=>i).filter(i=>!S.exp.known.includes(i));let k=0;while(k<n&&c.length){const i=c.splice(Math.floor(R()*c.length),1)[0];S.exp.known.push(i);k++}return k}
const stowText=w=>stowTx(w,STOW[w.w][1]);
// Ergebnis für das Fenster: {n Name, t Text, x was an Bord geschah, k/w/g/u/weg siehe stowBord, d [[was, Änderung]], sp später meldet sich jemand}
function stowDo(k){const w=S.stow?.cur,W=w&&STOW[w.w][2][k];if(!W)return"";const h=S.houses[w.h],st=()=>[S.gold,h?.mood||0,S.rep[HOME]],a=st();W[2]?.(w);const b=st(),d=[["Taler",b[0]-a[0]],["Sympathie bei "+(h?.n||""),b[1]-a[1]],["Ansehen in "+T[HOME][0],b[2]-a[2]]].map(([n,v])=>[n,Math.round(v)]).filter(x=>x[1]);
 const B=stowBord(w,k),x=B&&stowTx(w,B[0]),t=stowTx(w,W[1]),sp=!!W[4]&&!B?.[1].weg;S.stow.done.push({w:w.w,c:k,h:w.h,s:w.s,...(w.n?{n:w.n}:{}),due:S.t+(W[3]||0)*(.85+.3*R()),...(sp?{}:{ok:1})});S.stow.cur=null;S.stow.nx=S.t+STOWT[0]+R()*(STOWT[1]-STOWT[0]);ev("passagier");say(`Der blinde Passagier: ${t}${x?" "+x:""}`);return{n:stowName(w),t,d,...(sp?{sp:1}:{}),...(B?{x,...B[1]}:{})}}
// Abstand zwischen zwei blinden Passagieren in Tagen
const STOWT=[250,350];
function stowDay(){const X=S.stow;for(const w of X.done)if(!w.ok&&S.t>=w.due){w.ok=1;finMsg(STOW[w.w][2][w.c][4](w));return}
 if(X.done.length>30)X.done=X.done.filter(w=>w.w<STOWEIN||!w.ok||w===X.done.at(-1));
 if(X.cur||S.t<X.nx||S.rank<1||R()>.3)return;const nah=X.done.slice(-3).map(w=>w.w),c=STOW.map((_,i)=>i).filter(i=>i<STOWEIN?!X.done.some(w=>w.w===i):!nah.includes(i)),v=S.ships.filter(s=>s.at<0&&!s.lead&&!s.away&&!s.fight&&!s.work);if(!c.length||!v.length)return;
 const w=pick(c),g=STOW[w][0];X.cur={w,s:pick(v).id,h:Math.floor(R()*S.houses.length),...(w>=STOWEIN?{n:pick(g==="f"?STOWF:STOWM)+" "+pick(STOWN)}:{})}}

function linInit(){S.vtr??={off:{},act:[],nx:S.t+20};S.cust??={};S.linie??=null;S.stow??={cur:null,done:[],nx:S.t+150+R()*150};if(S.stow.nx>S.t+STOWT[1])S.stow.nx=S.t+STOWT[0]+R()*(STOWT[1]-STOWT[0]);S.diff.handel??=1}
function linEv(k,t,g,n){if(k!=="verkauf"||!S.vtr)return;for(const v of S.vtr.act)if(v.t===t&&v.g===g)v.c+=n;if(S.linie?.st==="an"&&S.linie.t===t)S.linie.me+=n}
function linDay(){vtDay();linieDay();stowDay()}
