// Feste Linien ohne DOM: Nachbarschaft der Betriebe, Zustand der Routen, Routenvorschlag (nur auf Leicht),
// Lieferverträge S.vtr, Wettstreit mit einem Handelshaus S.linie, Stammkunden S.cust, blinde Passagiere S.stow.

/* Nachbarschaft: Betriebe, die sich zuarbeiten (Zutat neben Verarbeitung), bringen je Nachbar 6 % mehr, gleiche 3 %, höchstens NBMAX.
   Nachbar ist jedes der acht Felder ringsum im Stadtplan. Fischereien am Ufer beliefern die ganze Stadt und zählen überall als Nachbar. Verschieben im Umbau-Modus zählt sofort. */
const nbNah=(a,b)=>Math.abs(a.i-b.i)<2&&Math.abs(a.j-b.j)<2||istUfer(a.lot)!==istUfer(b.lot);
const NBMAX=.15,nbFit=(a,b)=>a===b?.03:(NEED[a]||[]).some(x=>x[0]===b)||(NEED[b]||[]).some(x=>x[0]===a)||BETR[a]?.n?.[0]===b||BETR[b]?.n?.[0]===a?.06:0;
function nbLots(t){const L=S.lots?.[t]||[],a=[];if(L.filter(l=>l?.w==="b").length<2)return a;
 for(const o of cityPlan(t).lots){const l=L[o.lot];if(l?.w==="b"&&!(l.end&&!(l.lv>1)))a.push({g:l.i,lv:l.end?l.lv-1:l.lv||1,i:o.i,j:o.j,lot:o.lot})}
 for(const x of a){x.with=a.filter(y=>y!==x&&nbNah(x,y)&&nbFit(x.g,y.g));x.plus=Math.min(NBMAX,sum(x.with.map(y=>nbFit(x.g,y.g))))}
 return a}
// Vorschau beim Bauen: Bonus, den ein neuer Betrieb g auf Bauplatz o durch seine Nachbarn bekäme
const nbVor=(t,g,o)=>Math.min(NBMAX,sum(cityPlan(t).lots.filter(q=>S.lots[t][q.lot]?.w==="b"&&nbNah(q,o)).map(q=>nbFit(g,S.lots[t][q.lot].i))));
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
 return{id:S.nid++,t,g,n:Math.max(15,Math.round(Math.min(baseT(t,g)*.6,20+15*S.rank)/5)*5),end:S.t+frist(45)}}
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
 S.linie={id:S.nid++,h,t,o:ts.find(q=>q!==t),rid:x.id,goal:Math.max(40,Math.round(sum(members(s).map(room))*laps/Math.max(1,ts.length-1)*(.45+.4*R()))),me:0,you:0,st:"neu",end:S.t+frist(14)}}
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

/* Der blinde Passagier. Nichts ist vorhersehbar: zufällige Leute, zufällige Vorgeschichte, drei zufällige Antworten in zufälliger
   Reihenfolge, und jede Antwort würfelt aus STOWK, was passiert. Beträge hängen am Vermögen (stowBetrag).
   STOW: [Name oder "m"/"f" (zufälliger Name w.n), Vorgeschichten, Wert in CSK, den der Kapitän lernen kann,
          An Bord [gleich, gut, nichts, klau, übel], [[Art aus STOWK, Knopf]...], Extra {gut: Chance fürs Lernen, spaet: spätere Folge}]
   Die ersten STOWEIN kommen je Spiel nur einmal. Neue nur hinten anhängen.
   Platzhalter: {n} Name, {v} Vorname, {er} {Er} {ihn} {ihm} {sein}, {haus} Handelshaus, {kap} Kapitän, {ort} Heimat, {stadt} Stadt der Folge */
const STOW=[
 ["Jöns",["Zwischen den Tauen hockt ein Junge, elf Jahre alt, mager, mit hellwachen Augen. „Ich kann klettern“, sagt er. „Und ich esse nicht viel.“"],1,
  ["Jöns schläft jetzt in der Kombüse und fragt der Mannschaft Löcher in den Bauch.","Jöns klettert als Erster in die Wanten und meldet jede Bö. {kap} segelt dadurch sicherer.","Jöns macht sich nützlich, so gut er kann.","Jöns hatte Hunger und Freunde am Kai. Eines Morgens fehlt etwas.","Jöns war der Späher einer Diebesbande. In {ort} haben sie nachts Häuser ausgeräumt, und alle wissen, auf wessen Schiff er kam. Jetzt ist er fort."],
  [["zahl","Mit Geld an Land setzen"],["wache","Der Hafenwache übergeben"],["land","Im nächsten Hafen absetzen"]],{spaet:"joens"}],
 ["Katharina",["Hinter den Tuchballen sitzt eine junge Frau in teurem Kleid. Sie ist vor ihrer eigenen Hochzeit davongelaufen. {haus} sucht sie schon."],3,
  ["Katharina bleibt an Bord und führt dort die Frachtbriefe.","Katharina kennt die Preise aus dem Kontor ihres Vaters und rechnet mit {kap} jeden Abend die Frachtbriefe durch.","Die Frachtbriefe sind jetzt schöner geschrieben.","Katharina brauchte Geld für neue Kleider und hat sich heimlich bedient.","Katharina hat in {ort} unter deinem Namen Schulden gemacht und Kaufleute betrogen. Jetzt ist sie fort."],
  [["vater","Nach Hause bringen"],["zahl","Ihr einen Neuanfang bezahlen"],["land","Im nächsten Hafen gehen lassen"]],{gut:.35,spaet:"haus"}],
 ["Veit",["In einem leeren Fass steckt ein Mann mit einem sehr vollen Beutel Silber. „Nicht gestohlen“, sagt Veit. „Umverteilt.“"],2,
  ["Veit verspricht, die Finger bei sich zu behalten, und kreuzt sie dabei.","Veit zeigt {kap}, wie man sich gegen drei Leute gleichzeitig wehrt.","Veit gewinnt jedes Würfelspiel.","Veit hat wieder umverteilt. Diesmal bei dir.","Veit hat in {ort} den Opferstock der Kirche geleert. Jetzt ist er fort, und alle zeigen auf dein Schiff."],
  [["nimm","Anteil nehmen und schweigen"],["wache","Der Hafenwache übergeben"],["land","Nachts von Bord lassen"]]],
 ["Meister Ansgar",["Im Kartenschrank findet ihr einen alten Kartenzeichner. Seine Gläubiger stehen noch am Kai."],0,
  ["Ansgar rollt in der Kapitänskajüte seine Karten aus.","{kap} sitzt jeden Abend bei Ansgar und lernt, Küsten zu lesen.","Ansgar zeichnet still vor sich hin.","Ansgar hatte noch einen Gläubiger. Er hat ihn heimlich von deinem Hab und Gut bezahlt.","Ansgar hat in {ort} gefälschte Seekarten verkauft, und zwar in deinem Namen. Jetzt ist er fort."],
  [["zahl","Seine Schulden zahlen"],["heim","Seinen Gläubigern übergeben"],["land","Im nächsten Hafen absetzen"]],{spaet:"karte"}],
 ["m",["Unter der Treppe zum Laderaum sitzt {n}, Lehrling bei einem Böttcher, mit einem blauen Auge. Zu seinem Meister will er nie wieder.","{n} hat sich in einem Salzfass versteckt und niest seit Stunden. Er war Lehrling bei einem Schmied und hat genug von Schlägen."],1,
  ["{v} bekommt eine Hängematte und flickt am ersten Tag drei Fässer.","{v} bessert mit {kap} jede undichte Stelle aus. So versteht man ein Schiff erst richtig.","{v} schnitzt Löffel für alle.","{v} wollte seiner Mutter etwas schicken und hat dafür bei dir zugegriffen.","Das blaue Auge hatte {v} von einer Schlägerei. In {ort} fängt er gleich die nächste an, mit dem halben Rat. Jetzt ist er fort."],
  [["zahl","Ihm eine neue Lehre bezahlen"],["heim","Zum Meister zurückbringen"],["land","Im nächsten Hafen absetzen"]],{gut:.35}],
 ["f",["Unter dem Ersatzsegel schläft {n} mit einer Laute im Arm. Geld für die Überfahrt hat sie keins, dafür hundert Lieder.","Aus dem Laderaum kommt Gesang. {n} zieht von Hafen zu Hafen und fand die Fahrpreise unverschämt."],1,
  ["Ab jetzt wird beim Segelsetzen gesungen.","Mit ihren Liedern zieht die Mannschaft im Takt. {kap} holt dadurch mehr aus den Segeln.","Alle kennen jetzt vierzehn Strophen über einen Hering.","{v} hat plötzlich eine neue Laute. Bezahlt hast du sie.","{v} hat in {ort} in jeder Schenke auf deinen Namen angeschrieben und ist verschwunden."],
  [["land","Im nächsten Hafen an Land setzen"],["nimm","Fahrgeld verlangen"],["zahl","Ihr eine neue Laute schenken"]]],
 ["m",["Hinter den Ankertauen hockt {n}, ein Söldner. Sein Hauptmann schuldet ihm seit einem Jahr den Sold, also ist er gegangen.","Im Segelraum putzt {n} in aller Ruhe sein Schwert. Er sagt, er habe Urlaub. Sein Hauptmann sieht das anders."],2,
  ["{v} schläft mit einem Auge offen und schärft allen die Messer.","{v} übt jeden Abend mit {kap} auf dem Achterdeck fechten.","{v} erzählt von Schlachten, die immer größer werden.","{v} hat sich seinen Sold selbst ausgezahlt, leider bei dir.","{v} wird in {ort} erkannt: Er hat dort im Krieg geplündert. Jetzt ist er fort, und die Leute reden über dich."],
  [["land","Nachts laufen lassen"],["heim","Seinem Hauptmann ausliefern"],["zahl","Ihm den Sold bezahlen"]]],
 ["f",["Im Mehllager sitzt {n} mit einem Korb voller Kräuter. In ihrer Stadt hat man sie eine Hexe genannt, weil ihre Kranken gesund wurden.","{n} hat sich hinter den Wasserfässern versteckt. Ein reicher Patient ist gestorben, und seine Erben geben ihr die Schuld."],5,
  ["{v} hängt überall Kräuter auf. Die Kombüse riecht zum ersten Mal gut.","{v} zeigt {kap}, was an fremden Küsten wächst und wo man sicher an Land geht.","Alle trinken jetzt Brennnesseltee, freiwillig keiner.","{v} brauchte seltene Kräuter und hat sie mit deinem Hab und Gut bezahlt.","{v} hat in {ort} gefärbtes Wasser als Wundermittel verkauft, direkt von deinem Schiff. Jetzt ist sie fort."],
  [["land","Im nächsten Hafen an Land setzen"],["wache","Dem Rat übergeben"],["zahl","Ihr eine Kräuterstube einrichten"]]],
 ["m",["Im Laderaum betet jemand sehr laut. {n} trägt eine Mönchskutte, und unter der Kutte klimpert es.","{n} nennt sich Bruder und will nach Rom pilgern. Dafür fährt er in die falsche Richtung und hat erstaunlich viel Gepäck."],3,
  ["{v} segnet jeden Morgen das Schiff und jeden Abend das Bier.","{v} weiß erstaunlich viel über Preise und feilscht mit {kap} um die Wette.","{v} predigt gegen das Fluchen. Ohne Erfolg.","{v} hat eine Spende für die Armen genommen. Der Arme war er selbst.","{v} hat in {ort} falsche Ablassbriefe verkauft und dich als Bürgen genannt. Jetzt ist er fort."],
  [["nimm","Den Beutel abnehmen"],["land","Im Hafen gehen lassen"],["wache","Der Kirche melden"]]],
 ["f",["Zwischen den Kisten sitzt {n}. Eine der Kisten gehört nicht dir. Darin liegt feine Ware ohne Zollsiegel.","{n} bittet dich, sehr leise zu sein. Zwei Zöllner suchen draußen nach ihr und nach ihrer Kiste."],0,
  ["{v} wirft die Kiste über Bord und will neu anfangen.","{v} erkennt jedes Segel am Horizont zuerst und zeigt {kap}, worauf es ankommt.","{v} hält sich an ihr Wort und schrubbt das Deck.","{v} konnte es nicht ganz lassen. Diesmal war es deine eigene Ware.","{v} hat dein Schiff in {ort} als Schmuggelversteck benutzt, und der Zoll hat es gefunden. Jetzt ist sie fort."],
  [["nimm","Die Ware mit ihr teilen"],["wache","Der Zollwache übergeben"],["land","Heimlich an Land bringen"]]],
 ["m",["In der Vorratskammer steht {n} und schmeckt eure Suppe ab. Er war Koch bei einem Grafen, bis der Graf Bauchweh bekam.","{n} hat sich in der Kombüse versteckt und schon mal aufgeräumt. Sein letzter Dienstherr sucht ihn wegen eines verbrannten Festessens."],1,
  ["{v} übernimmt die Kombüse. Es gibt zum ersten Mal Nachtisch.","Satte Leute segeln besser. {kap} bekommt mit {v} die ruhigste Mannschaft seit Jahren.","{v} salzt alles zweimal.","{v} hat Pfeffer und Safran gekauft, und zwar von deinem Geld oder gegen deine Ware.","{v} hat in {ort} ein Festmahl gekocht. Der halbe Rat liegt mit Bauchweh im Bett, und das Schiff kennt jeder. Jetzt ist er fort."],
  [["heim","Zum Dienstherrn zurückbringen"],["zahl","Ihm eine Garküche bezahlen"],["land","Im nächsten Hafen absetzen"]]],
 ["f",["{n} sitzt auf einer Kiste und mischt Karten. Ihre letzten Mitspieler stehen am Kai und haben keine Hemden mehr an.","Unter der Koje liegt {n} mit drei Würfeln und einem dicken Beutel. Sie sagt, das sei alles ehrlich gewonnen."],3,
  ["{v} spielt mit der Mannschaft nur noch um Zwieback.","{v} bringt {kap} bei, in Gesichtern zu lesen. Beim Feilschen ist das Gold wert.","{v} besitzt jetzt den gesamten Zwieback.","{v} hatte eine Pechsträhne und hat mit deinem Eigentum weitergespielt.","{v} hat in {ort} mit gezinkten Würfeln den Bürgermeister ausgenommen, an Bord deines Schiffs. Jetzt ist sie fort."],
  [["nimm","Um den Beutel spielen"],["heim","Ihren Mitspielern übergeben"],["wache","Der Hafenwache übergeben"],["land","Im nächsten Hafen absetzen"]]],
 ["m",["Ein alter Mann schläft auf den Segeln. {n} war vierzig Jahre Lotse und will noch einmal hinaus, bevor es zu spät ist.","{n} hat das Altenspital durchs Fenster verlassen. Er riecht am Wind und sagt dir das Wetter für morgen voraus."],5,
  ["{v} steht von früh bis spät am Bug und ist glücklich.","{v} kennt Untiefen, die auf keiner Karte stehen, und verrät sie {kap}.","{v} erzählt jede Geschichte dreimal.","{v} hat dem Falschen vertraut. Ein Fremder ist mit deinem Eigentum davongegangen.","{v} wollte noch einmal lotsen und hat in {ort} den Anleger gerammt. Jetzt ist er fort, und die Stadt ist sauer auf dich."],
  [["heim","Ins Spital zurückbringen"],["zahl","Ihm ein Häuschen am Hafen bezahlen"],["land","Im nächsten Hafen absetzen"]]],
 ["f",["Neben den Kanonenkugeln sitzt {n}, Tochter eines Geschützgießers. Der Vater will, dass sie stickt. Sie will, dass es knallt.","{n} hat Ruß im Gesicht und angesengte Zöpfe. Die Gießerei ihres Vaters steht noch, sagt sie. Größtenteils."],2,
  ["{v} prüft als Erstes jedes Pulverfass.","{v} zeigt {kap}, wie man schneller lädt und ruhiger zielt.","Einmal am Tag knallt es, und keiner fragt mehr.","{v} hat für einen Versuch Zutaten gebraucht und sie mit deinem Eigentum bezahlt.","{v} hat in {ort} zum Gruß geschossen, leider scharf. Das Rathaus braucht ein neues Dach. Jetzt ist sie fort."],
  [["heim","Zum Vater zurückbringen"],["zahl","Ihr eine eigene Werkstatt bezahlen"],["land","Im nächsten Hafen absetzen"]]],
 ["m",["{n} sitzt mit einem Stapel Bücher im Kielraum. Er ist Student und schuldet seiner Wirtin drei Jahre Miete.","Zwischen den Ballen liest {n} bei Kerzenlicht. Das Feuer habt ihr gerade noch ausgemacht. Er sei Student, sagt er, das passiere öfter."],3,
  ["{v} liest der Mannschaft abends vor, auf Latein.","{v} bringt {kap} das Rechnen mit Zinsen bei.","{v} hat herausgefunden, dass Seekrankheit auf Griechisch klüger klingt.","{v} hat Bücher gekauft. Sehr teure Bücher. Von dir bezahlt.","{v} hat in {ort} eine Rede gegen den Rat gehalten, von deinem Deck aus. Jetzt ist er fort."],
  [["zahl","Seine Schulden bezahlen"],["heim","Seiner Wirtin übergeben"],["nimm","Ihm die Bücher abnehmen"],["land","Im nächsten Hafen absetzen"]]],
 ["f",["{n} steht einfach am Steuer. Ihr Mann war Kapitän, sein Schiff haben die Schwäger verkauft, und an Land hält sie es nicht aus.","In der Kapitänskajüte sitzt {n} und verbessert eure Seekarte. Ihre Schwäger wollen sie ins Kloster stecken."],1,
  ["{v} übernimmt die Hundewache und sagt nicht viel.","{v} steht mit {kap} am Ruder. Nach einer Woche liegt das Schiff ruhiger im Wind.","{v} findet jeden falschen Knoten an Bord.","{v} hat etwas verkauft, um einen Anwalt gegen ihre Schwäger zu bezahlen. Es gehörte dir.","{v} hat in {ort} das alte Schiff ihres Mannes versenkt. Verstehen kann das jeder, nur bezahlt es keiner. Jetzt ist sie fort."],
  [["heim","Zu den Schwägern bringen"],["zahl","Ihr einen Anwalt bezahlen"],["land","Im nächsten Hafen absetzen"]]]];
const STOWEIN=4,STOWM=["Hinnerk","Matthes","Lorenz","Bartel","Eggert","Joost","Kersten","Henneke","Valentin","Drewes","Asmus","Titus"],STOWF=["Elsebe","Barbara","Grietje","Dorothea","Agneta","Lisbeth","Kunigunde","Wiebke","Birte","Antje","Ottilie","Marlene"],STOWN=["Kiekebusch","Wendland","Pagel","Sommerfeld","Quast","Hagedorn","Butenschön","Nachtigall","Rosenow","Tamm","Lerche","Overbeck","Struve","Zander"];
/* Was eine Antwort auslöst: [Gewicht, Text, Wirkung, später]. später: "dank" oder "rache" (STOWS).
   Wirkungen: geld Lohn (mal n), klau Diebstahl, ruf Ansehen in {stadt} (von, bis), heim Ansehen in der Heimat, haus Sympathie, lern Kapitän */
const STOWK={
 zahl:[[1,"„Ach, das hast du für mich bezahlt? Danke.“ {v} drückt dir lange die Hand. „Wir werden uns wiedersehen.“",null,"lehre"],[1,"{v} schaut auf das Geld, dann auf dich. „Danke. Ich mache etwas daraus, versprochen.“",null,"lehre"],[1,"„Das hat noch nie jemand für mich getan“, sagt {v} leise und geht von Bord. Am Kai dreht {er} sich noch einmal um.",null,"lehre"],[1,"{v} nickt nur und steckt das Geld ein. „Du hörst von mir.“",null,"lehre"]],
 land:[[32,"{v} verschwindet in der Menge."],[22,"{v} winkt, bis das Schiff nicht mehr zu sehen ist.",null,"dank"],[20,"„Danke fürs Mitnehmen“, sagt {v}. „Wir sehen uns bestimmt wieder.“",null,"dank"],[18,"Als {er} weg ist, fehlt etwas.",x=>x.klau(.8)],[8,"{v} hatte auf mehr gehofft und schimpft noch lange vom Kai herüber.",null,"rache"]],
 wache:[[26,"Der Rat von {ort} nickt anerkennend.",x=>x.heim(2,5)],[24,"Auf {v} war eine Belohnung ausgesetzt.",x=>x.geld(1)],[20,"{v} schaut dir lange nach. Das vergisst {er} dir nicht.",null,"rache"],[18,"Nach einer Stunde ist {v} wieder frei: unschuldig. In {ort} redet man darüber, und nicht nett.",x=>x.heim(-5,-2)],[12,"Die Wache winkt ab. {v} spaziert pfeifend davon."]],
 heim:[[30,"Dort hat man {ihn} schon gesucht und zahlt dir einen Finderlohn.",x=>x.geld(1.1)],[24,"Erst wird geschrien, dann geweint, am Ende geben sich alle die Hand. {v} ist dir dankbar.",null,"dank"],[18,"Die Tür geht auf, {v} geht hinein, die Tür geht zu. Kein Wort, kein Taler."],[16,"{v} sagt auf dem ganzen Weg kein Wort und merkt sich deinen Namen.",null,"rache"],[12,"Man glaubt, du hättest {ihn} versteckt. In {ort} wird getuschelt.",x=>x.heim(-4,-2)]],
 vater:[[50,"Sie fällt ihrem Vater um den Hals. Die Hochzeit ist abgesagt, und du bekommst einen dicken Beutel.",x=>{x.geld(1.4);x.haus(12)},"haus"],[30,"Der Vater hatte sich große Sorgen gemacht. Die beiden vertragen sich, und du sitzt beim Essen auf dem Ehrenplatz.",x=>x.haus(20),"haus"],[20,"Der Vater ist auf Reisen, aber Katharina strahlt: Der Bräutigam hat längst eine andere geheiratet. Sie vergisst dir das nicht.",x=>x.haus(5),"haus"]],
 nimm:[[36,"Es lohnt sich.",x=>x.geld(1.2)],[22,"Es lohnt sich, aber {v} schreibt sich etwas auf.",x=>x.geld(1),"rache"],[16,"Das Silber ist falsch. In {ort} merkt man es schneller als du.",x=>x.heim(-5,-2)],[14,"Lauter Steine und ein alter Käse. {v} lacht noch, als {er} von Bord geht."],[12,"Während du zählst, bedient sich {v} an anderer Stelle.",x=>x.klau(1)]]};
// Spätere Folgen: [Gewicht, Funktion → Meldung]. null: diese Folge passt gerade nicht, dann kommt die erste
/* Bezahltes zahlt sich erst nach Monaten aus (stowLehre), manchmal gar nicht. Je Person: was du bezahlt hast, was daraus wurde.
   STOWNIX: warum es nichts wurde. Die ersten STOWALLE Gründe passen für jeden, der Rest nur für Leute in Ausbildung */
const STOWLEHR={0:["mir Geld für einen Anfang gegeben","Ich war zwei Jahre bei einem Segelmacher und klettere immer noch schneller als alle anderen"],1:["mir einen Neuanfang bezahlt","Ich führe jetzt mein eigenes kleines Kontor und kenne die Preise von hier bis Nowgorod"],3:["meine Schulden bezahlt","Ich zeichne wieder Karten, und diesmal stimmen sie"],
 4:["mir eine neue Lehre bezahlt","Ich bin jetzt Geselle und sehe jedem Schiff an, wo es leckt"],5:["mir eine Laute geschenkt","Ich singe jetzt auf Hochzeiten, und jede Mannschaft zieht im Takt"],6:["mir meinen Sold bezahlt","Ich habe damit eine Fechtschule aufgemacht"],7:["mir die Kräuterstube eingerichtet","Ich weiß jetzt genau, was an welcher Küste wächst"],
 10:["mir die Garküche bezahlt","Sie läuft so gut, dass sogar der Graf wieder bei mir isst"],12:["mir das Häuschen am Hafen bezahlt","Von meinem Fenster aus habe ich jede Untiefe aufgezeichnet"],13:["mir die Werkstatt bezahlt","Es knallt nur noch dann, wenn es soll"],14:["meine Schulden bezahlt","Ich habe mein Studium wirklich geschafft"],15:["mir den Anwalt bezahlt","Ich habe den Prozess gewonnen und fahre wieder zur See"]};
const STOWALLE=5,STOWNIX=["Der Wein war stärker als ich.","Ich habe mit Würfeln versucht, das Geld zu verdoppeln. Frag nicht.","Ein Freund wollte darauf aufpassen. Er ist kein Freund mehr.","Eines Nachts hat es gebrannt. Ich war es nicht, aber alles war weg.","Ich lag den halben Winter mit Fieber im Bett, und der Bader wollte bezahlt werden.",
 "Ich bin durch die Prüfung gefallen. Zweimal. Beim zweiten Mal hat der Meister geweint.","Meine Mutter wurde krank, und ich musste nach Hause.","Auf dem Hof meiner Eltern fehlten Hände. Erst kam die Ernte, dann die Aussaat, und dann war mein Platz vergeben.","Ich habe mich verliebt und bin bis Riga hinterhergereist. Es hat nicht gehalten.","Wir haben Zwillinge bekommen. Seitdem habe ich keine Nacht mehr geschlafen und nichts mehr gelernt.","Ich habe verschlafen. Jeden Tag, vier Wochen lang.","Der Meister hat das Lehrgeld genommen und ist damit nach Flandern verschwunden."];
const STOWGUT=.62;
function stowLehre(w,x){const[d,g]=STOWLEHR[w.w]||["mir geholfen","Ich habe etwas daraus gemacht"],an="„Weißt du noch? Damals hast du "+d+". ";
 if(R()>=STOWGUT)return{t:`${an}Es tut mir leid, daraus ist nichts geworden. ${w.w===3||w.w===12?STOWNIX[Math.floor(R()*STOWALLE)]:pick(STOWNIX)}“ Das Geld ist weg.`};
 const i=STOW[w.w][2],z=R();if(z<.6&&S.caps.some(c=>!c.train&&c.sk[i]<5))return{i,t:`${an}${g}. Jetzt gebe ich etwas zurück: Such dir einen Kapitän aus, dem bringe ich bei, was ich kann.“`};
 if(z>=.92){S.jokers=(S.jokers||0)+1;return{t:`${an}${g}. Ich kenne inzwischen die richtigen Leute.“ Dazu liegt ein Meisterbrief für dich im Umschlag.`}}
 if(z>=.8){const v=x.ruf(4,8);return{t:`${an}${g}. In {stadt} erzähle ich jedem davon.“ Dein Ansehen dort steigt um ${v}.`}}
 return{t:`${an}${g}. Hier hast du dein Geld zurück, mit Zinsen.“ Im Beutel liegen ${x.geld(1.6+R())} Taler.`}}
// Fenster bestätigen. Wer etwas beibringen will, braucht einen Kapitän (id)
function stowPost(id,cap){const X=S.stow,q=X?.post?.find(q=>q.id===id);if(!q)return"";let k;if(q.i!=null&&S.caps.some(c=>!c.train&&c.sk[q.i]<5)){const c=S.caps.find(c=>c.id===cap&&!c.train&&c.sk[q.i]<5);if(!c)return"";const a=[...c.sk];c.sk[q.i]=Math.min(5.4,c.sk[q.i]+.5);k={id:c.id,i:q.i,a,b:[...c.sk]};say(`${q.n} hat ${c.name} etwas beigebracht: ${CSK[q.i]}.`)}
 X.post=X.post.filter(o=>o!==q);return k?{n:q.n,t:"„Danke noch einmal. Jetzt sind wir quitt.“",d:[],k}:"ok"}
const STOWS={
 bord:[[0,x=>`{n} war lange an Bord und hat gut gespart. Zum Abschied liegen ${x.geld(1.2+R())} Taler auf deinem Tisch.`],[1,x=>{const k=x.lern();return k?`Nach Monaten an Bord zeigt sich, dass es richtig war. ${STOW[x.w][3][1]} ${CSK[k.i]}: ${stowHalb(k.a[k.i])} → ${stowHalb(k.b[k.i])} Sterne.`:null}]],
 dank:[[34,x=>`Erinnerst du dich an ${x.n}? {Er} hat es zu etwas gebracht und dankt es dir mit ${x.geld(1.5+R())} Talern.`],[14,x=>{S.jokers=(S.jokers||0)+1;return`{n} kennt inzwischen die richtigen Leute und schickt dir einen Meisterbrief.`}],[22,x=>{const v=x.ruf(4,8);return`In {stadt} spricht {n} gut über dich. Dein Ansehen dort steigt um ${v}.`}],[12,x=>stowChart(1)?"{n} schickt dir eine Seekarte mit einem fernen Ort, den noch keiner deiner Leute gesehen hat.":null],[18,x=>{const k=x.lern();return k?`{n} war zu Besuch und hat {kap} etwas beigebracht. ${CSK[k.i]}: ${stowHalb(k.a[k.i])} → ${stowHalb(k.b[k.i])} Sterne.`:null}]],
 rache:[[30,x=>`{n} hat dich beim Zoll angeschwärzt. Die Strafe kostet dich ${x.weg(1)} Taler.`],[26,x=>`{n} erzählt in {ort} Geschichten über dich, und nicht die netten. Dein Ansehen sinkt um ${-x.heim(-6,-3)}.`],[16,x=>{const p=spawnPirate();if(!p)return null;p.name=x.v+" der Vergessene";return"{n} ist unter die Piraten gegangen und fragt in jedem Hafen nach deinen Schiffen."}],[12,x=>{const h=pick(S.houses);h.mood=clamp((h.mood||0)-15,-100,100);return`{n} arbeitet jetzt für ${h.n} und redet schlecht über dich. Die Sympathie sinkt um 15.`}],[16,x=>"{n} wollte sich an dir rächen, hat es sich anders überlegt und trinkt jetzt auf dein Wohl."]],
 haus:[[1,x=>{x.haus(45);return"Katharina führt jetzt {haus}. Sie hat nicht vergessen, wer ihr geholfen hat: Das Haus ist dir sehr gewogen."}]],
 karte:[[1,x=>{const n=stowChart(2);S.jokers=(S.jokers||0)+1;return`Meister Ansgar hat sein Lebenswerk vollendet und schenkt es dir: ${n?`eine Seekarte mit ${n===1?"einem fernen Ort":n+" fernen Orten"}`:"eine Seekarte"} und einen Meisterbrief.`}]],
 joens:[[1,()=>{const c=newCap(HOME,false);c.name="Jöns Taunest";c.age=16;c.sk=c.sk.map(v=>Math.max(v,2.2));c.sk[1]=4.3;c.sk[3]=3.2;delete c.until;S.caps.push(c);return"Der Junge aus den Tauen ist erwachsen: Jöns wartet in {ort} als Kapitän auf dein Schiff und nimmt nur die übliche Heuer."}]]};
// An Bord behalten: gut = nach Monaten lernt der Kapitän einen halben Stern (STOWS.bord), nichts, klau, Rest übel = Ansehen weg und die Person ist fort
const STOWW={gut:.2,nichts:.4,klau:.3},stowHalb=v=>(Math.min(10,Math.floor(v*2+1e-6))/2).toLocaleString("de-DE");
const byShip=id=>S.ships.find(s=>s.id===id);
// Ferne Orte auf der Überseekarte eintragen, die noch niemand gesehen hat
function stowChart(n){const c=XPL.map((_,i)=>i).filter(i=>!S.exp.known.includes(i));let k=0;while(k<n&&c.length){const i=c.splice(Math.floor(R()*c.length),1)[0];S.exp.known.push(i);k++}return k}
// Ein Betrag, der spürbar ist: 1 bis 2 % des Vermögens, bei kleinem Vermögen etwas mehr (50.000 → rund 1.000, 1 Mio → 10.000 bis 20.000)
function stowBetrag(n=1){const w=Math.max(0,worth()),x=Math.max(60,w*.01*(1+R())*clamp(1.5-w/1e6,1,1.5)*n),p=10**Math.max(1,Math.floor(Math.log10(x))-1);return Math.round(x/p)*p}
const stowWahl=L=>{let u=R()*sum(L.map(x=>x[0]));return L.find(x=>(u-=x[0])<0)||L[0]};
const stowName=w=>w.n||STOW[w.w][0],stowBez=w=>stowName(w).replace(/^Meister /,"").split(" ")[0];
function stowTx(w,t,x){const p=STOW[w.w][0]==="f"||w.w===1?["sie","Sie","sie","ihr","ihr"]:["er","Er","ihn","ihm","sein"],M={n:stowName(w),v:stowBez(w),er:p[0],Er:p[1],ihn:p[2],ihm:p[3],sein:p[4],haus:S.houses[w.h]?.n||"ihr Haus",ort:T[HOME][0],kap:x?.kap||"dein Kapitän",stadt:T[x?.t??HOME][0]};return t.replace(/\{(\w+)\}/g,(a,k)=>M[k]??a)}
const stowText=w=>stowTx(w,STOW[w.w][1][w.x||0]);
// Werkzeug für die Wirkungen. e sammelt, was das Fenster zeigt: k Kapitän {id, i, a vorher, b nachher}, w gestohlene Ware [g, n], g gestohlene Taler
function stowX(w){const s=byShip(w.s)||S.ships[0],c=s&&(capOf(s)||capOf(convLead(s))),e={},zw=(a,b)=>a+Math.floor(R()*(b-a+1)),frei=S.rep.map((_,t)=>t).filter(t=>t<24&&S.rep[t]<90),t=frei.length?pick(frei):0,mal=(t,v)=>{const a=S.rep[t];fame(t,v);return Math.round(S.rep[t]-a)},
 weg=n=>{const g=Math.min(stowBetrag(n),Math.max(0,Math.floor(S.gold)));postGold("Geschenke",-g);return g};
 return{e,t,w:w.w,n:stowName(w),v:stowBez(w),kap:c?.name,
  geld:n=>{const g=stowBetrag(n);postGold("Geschenke",g);return f0(g)},weg:n=>f0(weg(n)),ruf:(a,b)=>mal(t,zw(a,b)),heim:(a,b)=>mal(HOME,zw(a,b)),
  haus:d=>{const h=S.houses[w.h];if(h)h.mood=clamp((h.mood||0)+d,-100,100)},
  // Meist der Wert, der zur Person passt, manchmal etwas anderes. Volle Werte wachsen nicht
  lern:()=>{if(!c)return null;let i=R()<.75?STOW[w.w][2]:pick([0,1,2,3,5]);if(c.sk[i]>=5)i=[0,1,2,3,5].sort((a,b)=>c.sk[a]-c.sk[b])[0];if(c.sk[i]>=5)return null;const a=[...c.sk];c.sk[i]=Math.min(5.4,c.sk[i]+.5);return e.k={id:c.id,i,a,b:[...c.sk]}},
  // Geld oder Ware im selben Wert, höchstens ein Viertel einer Ware
  klau:n=>{const L=s?members(convLead(s)).flatMap(v=>v.hold.map((n,g)=>n>=1?[v,g]:null).filter(Boolean)):[];
   if(!L.length||S.gold>=1&&R()<.5){const g=weg(n);if(g)e.g=g;return}
   const[v,q]=pick(L),x=Math.min(Math.floor(v.hold[q]),clamp(Math.round(stowBetrag(n)/G[q][1]),3,Math.max(3+Math.floor(R()*3),Math.floor(v.hold[q]/4))));v.paid[q]-=v.paid[q]*x/v.hold[q];v.hold[q]-=x;e.w=[q,x]}}}
// Wer an Bord bleibt → [Text, später]
function stowBord(w,x){const P=STOW[w.w],B=P[3],X=P[5]||{},gut=X.gut||STOWW.gut,z=R(),sp=X.spaet||(R()<.5?"dank":0);
 if(z<gut)return[B[2],X.spaet||"bord"];if(z<STOWW.gut+STOWW.nichts)return[B[2],sp];
 if(z<STOWW.gut+STOWW.nichts+STOWW.klau){x.klau(1);return[x.e.g||x.e.w?B[3]:B[2],X.spaet||(R()<.3?"dank":0)]}
 x.heim(-7,-3);x.e.weg=1;return[B[4],0]}
// Drei Antworten auswürfeln: an Bord behalten ist immer dabei. m: was „bezahlen“ kostet
function stowFill(w){const P=STOW[w.w],A=P[4].map((_,i)=>i),z=L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
 w.x=Math.floor(R()*P[1].length);w.m=stowBetrag(1);w.a=z([-1,...z(A).slice(0,2)]);return w}
const stowAnt=w=>w.a.map(i=>{const q=i<0?["bord","An Bord behalten"]:STOW[w.w][4][i],m=q[0]==="zahl"?w.m:0;return{art:q[0],l:q[1],m,ok:S.gold>=m}});
// Ergebnis für das Fenster: {n Name, t was gleich passiert, x was daraus wird, d [[was, Änderung]], sp vielleicht später mehr, dazu e aus stowX}
// Was sich für den Spieler geändert hat: Stand vorher (a) gegen nachher als [[Name, Unterschied], …]
const stowStand=w=>[S.gold,S.houses[w.h]?.mood||0,S.jokers||0,...S.rep],stowDiff=(w,a,g=0)=>stowStand(w).map((v,i)=>[i?i===1?"Sympathie bei "+S.houses[w.h]?.n:i===2?"Meisterbriefe":"Ansehen in "+T[i-3][0]:"Taler",Math.round(v-a[i]+(i?0:g))]).filter(q=>q[1]);
function stowDo(k){const w=S.stow?.cur,A=w?.a&&stowAnt(w)[k];if(!A||!A.ok)return"";const x=stowX(w),a=stowStand(w);let t="",r,sp;
 if(A.m)postGold("Geschenke",-A.m);
 if(A.art==="bord"){t=STOW[w.w][3][0];[r,sp]=stowBord(w,x)}else{let o=stowWahl(STOWK[A.art]);if(o[2]?.(x)===null)o=STOWK[A.art][0];r=o[1];sp=o[3]}
 if(w.w===1&&A.art!=="vater"&&!x.e.weg){t=(t+" {haus} sucht sie überall und ist sauer auf dich.").trim();x.haus(-10)}
 const d=stowDiff(w,a,x.e.g||0),X=S.stow;t=stowTx(w,t,x);r=stowTx(w,r,x);
 X.done.push({w:w.w,h:w.h,s:w.s,...(w.n?{n:w.n}:{}),...(sp?{p:sp}:{ok:1}),due:S.t+(sp==="lehre"||sp==="bord"?90+R()*240:200+R()*700)});X.cur=null;X.nx=S.t+STOWT[0]+R()*(STOWT[1]-STOWT[0]);ev("passagier");say(`Der blinde Passagier: ${t} ${r}`);
 return{n:stowName(w),t,x:r,d,...(x.e.weg?{}:{sp:1}),...x.e}}
function stowSpaet(w){const x=stowX(w),a=stowStand(w);let q;if(w.p==="lehre")q=stowLehre(w,x);else{const L=STOWS[w.p]||STOWS.dank;q={t:stowWahl(L)[1](x)??L[0][1](x)}}
 const d=stowDiff(w,a),h=S.houses[w.h],sy=(w.p==="haus"||d.some(z=>z[0].startsWith("Sympathie")))&&h?`Sympathie jetzt ${Math.round(h.mood)} von 100. ${h.ally?`Ihr seid verbündet, das gibt bessere Preise in ${T[h.t][0]}.`:h.feud?"Die Fehde läuft noch, Frieden kostet Sühne.":h.mood>=ALLYMOOD?`Das reicht für ein Bündnis: bessere Preise in ${T[h.t][0]} und eine Stimme mehr am Hansetag.`:`Ab ${ALLYMOOD} kannst du ein Bündnis schließen: bessere Preise in ${T[h.t][0]} und eine Stimme mehr am Hansetag.`} Zu finden im Kontorbuch unter Lage, Handelshäuser.`:"";
 return{id:S.nid++,n:stowName(w),...q,...(d.length?{d}:{}),...(sy?{sy}:{}),t:stowTx(w,q.t,x),...(x.e.k?{k:x.e.k}:{})}}
// Abstand zwischen zwei blinden Passagieren in Tagen
const STOWT=[250,350];
function stowDay(){const X=S.stow;for(const w of X.done)if(!w.ok&&S.t>=w.due){w.ok=1;const q=stowSpaet(w);(X.post??=[]).push(q);if(X.post.length>5)X.post.shift();say(`Der blinde Passagier von damals, ${q.n}, meldet sich: ${q.t}`);return}
 if(X.done.length>30)X.done=X.done.filter(w=>w.w<STOWEIN||!w.ok||w===X.done.at(-1));
 if(X.cur||S.t<X.nx||S.rank<1||R()>.3)return;const nah=X.done.slice(-5).map(w=>w.w),c=STOW.map((_,i)=>i).filter(i=>i<STOWEIN?!X.done.some(w=>w.w===i):!nah.includes(i)),v=S.ships.filter(s=>s.at<0&&!s.lead&&!s.away&&!s.fight&&!s.work);if(!c.length||!v.length)return;
 const w=pick(c),g=STOW[w][0];X.cur=stowFill({w,s:pick(v).id,h:Math.floor(R()*S.houses.length),...(w>=STOWEIN?{n:pick(g==="f"?STOWF:STOWM)+" "+pick(STOWN)}:{})})}
// Stände vor kz-97: offene Fälle hatten eine feste Folge je Antwort (c), jetzt p. Ein wartender Passagier bekommt neue Antworten
const STOWALT={"0/0":"joens","0/2":"rache","1/0":"haus","1/1":"haus","2/0":"rache","3/0":"karte","3/1":"karte","5/2":"rache","8/1":"rache","9/1":"rache"};
function stowInit(){const X=S.stow??={cur:null,done:[],nx:S.t+150+R()*150};if(X.nx>S.t+STOWT[1])X.nx=S.t+STOWT[0]+R()*(STOWT[1]-STOWT[0]);
 for(const w of X.done)if(w.c!=null){if(!w.ok)w.p=STOWALT[w.w+"/"+w.c]||"dank";delete w.c}if(X.cur&&!X.cur.a)stowFill(X.cur)}

function linInit(){S.vtr??={off:{},act:[],nx:S.t+20};S.cust??={};S.linie??=null;stowInit();S.diff.handel??=1}
function linEv(k,t,g,n){if(k!=="verkauf"||!S.vtr)return;for(const v of S.vtr.act)if(v.t===t&&v.g===g)v.c+=n;if(S.linie?.st==="an"&&S.linie.t===t)S.linie.me+=n}
function linDay(){vtDay();linieDay();stowDay()}
