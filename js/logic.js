// Spielregeln ohne Oberfläche: Markt, Schiffe, Kontore, Betriebe, Piraten, Aufträge, Ansehen, Zeit
const NG=G.length;
// Schiffstyp: Name, Laderaum, Tempo, Preis, Farbe, Mannschaft mindestens, höchstens, Kanonen höchstens, ab Rang
// Schiffstyp: Name, Laderaum, Tempo, Preis, Farbe, Mannschaft mindestens, höchstens, Waffenplätze, ab Rang, Rumpf, Rolle. Nur hinten anhängen.
const KINDS=[["Schnigge",40,1.15,900,"#b92f1d",5,14,2,0,.8,"Kleiner, flinker Händler"],["Kogge",90,1,2600,"#1d6b74",10,26,0,0,1,"Solides Arbeitspferd für Handel und Wehr"],["Holk",170,.85,6500,"#6b3a7a",16,40,4,2,1.1,"Großer Frachter mit Platz für Geschütze"],["Kraweel",260,1.05,14000,"#2d6a3a",22,60,8,4,1.2,"Groß und trotzdem schnell"],["Karacke",380,.8,26000,"#8a6a1d",30,80,12,5,1.5,"Schwimmende Festung mit riesigem Laderaum"],
 ["Ewer",60,.9,1400,"#7a7f3a",4,10,0,0,.7,"Billiger Lastkahn, fast nur für den Handel"],["Kaperjolle",30,1.3,3200,"#30343a",12,30,6,1,1,"Schnelles Kampfschiff, kaum Laderaum"],["Hulk",320,.7,9000,"#8b5a2b",14,30,0,2,.8,"Riesiger, träger Frachter, fast wehrlos"],["Orlogkogge",70,1,9000,"#3b4f8a",25,60,12,3,1.5,"Kriegsschiff, ideal als Geleitschutz"],["Windläufer",140,1.25,16000,"#2a8a8a",18,40,4,4,1,"Schnell und geräumig, für eilige Fracht"],["Kriegsholk",120,.85,20000,"#5a1d1d",40,100,20,5,1.9,"Das stärkste Kriegsschiff der See"]];
// Unbekannte Risse erscheinen erst nach einer Bergung in der Werft.
// Vorlage für die Bauzeit und Deckform, Lehrzeit in Tagen, Preis der Vermessung.
// Der Holk, der Ewer, der Windläufer …: Artikel zur Bauart (ein/eine, mit akk einen/eine)
const KMASK=new Set([2,5,9,10,13,14,16]),kEin=(k,akk)=>KMASK.has(+k)?akk?"einen":"ein":"eine",kZur=k=>KMASK.has(+k)?"zum":"zur";
const foreignHulls=[
 ["Sturmschwalbe",55,1.85,48000,"#168983",7,20,2,0,1,"Flacher Rumpf und zwei große Lateinersegel",6,100,220000,360,2],
 ["Eisenkrone",456,.72,155000,"#82282a",60,140,40,0,2.4,"Zwei Geschützdecks und ein gepanzerter Heckaufbau",10,120,600000,540,5],
 ["Sonnenfalke",340,1.29,95000,"#213a71",25,78,16,0,1.7,"Schneller, schwer bewaffneter Fernhändler",3,115,380000,500,5],
 ["Walrücken",760,.68,128000,"#ae5625",30,72,0,0,1.5,"Bauchiger Frachter ohne Waffenplätze",7,110,450000,440,2],
 ["Seegurke",14,.35,500,"#7c7941",2,4,0,0,.4,"Die Eimer gehören zur Lenzpumpe. Das Huhn ist der Erste Offizier.",5,90,120000,300,1],
 ["Nachtrochen",185,1.45,78000,"#202449",12,40,4,0,1.2,"Zwei schmale Rümpfe, ideal für Entdeckungsfahrten",9,105,300000,400,2]
];
const nativeCount=KINDS.length;
KINDS.push(...foreignHulls);
const foreign=k=>k>=nativeCount&&k<KINDS.length;
const yardPlan=k=>S.rigs?.[k];
const trained=k=>foreign(k)&&!!yardPlan(k)&&yardPlan(k).end<=S.t;
const repairFactor=s=>foreign(s.k)&&!trained(s.k)?2:1;
// Jede Ausbaustufe macht die Werft um ein Drittel schneller: Neubau, Reparatur, Umbau, Ausbau, Meisterwerk und Lernen. werftT: so viele Tage werden aus d Tagen in der Werft von t
const YARDSPD=1.33,werftV=lv=>YARDSPD**(lv-1),werftT=(t,d)=>t>=0?Math.max(1,Math.round(d/werftV(yardLv(t)))):d;
const repairDays=(s,p)=>werftT(s.at,Math.ceil(p/FIXDAY)*repairFactor(s));
function teachYard(s,t){
 if(!s||!S.ships.includes(s)||s.at!==t||t<0||!foreign(s.k)||s.work||s.route||s.lead||flock(s).length||yardPlan(s.k)||banned(t))return false;
 const k=s.k,K=KINDS[k];if(S.gold<K[13])return false;
 postGold("Werft",-K[13]);S.rigs??={};
 const end=Math.floor(S.t)+werftT(t,K[12]);S.rigs[k]={t,end};s.work={w:"lern",b:Math.floor(S.t),end};say(`Der Werftmeister in ${T[t][0]} übernimmt die ${s.name} und lernt ihre Bauweise. Das Schiff bleibt bis ${dstr(end)} in der Werft.`);return true
}
// Fünf der sechs fremden Bauweisen, je 1 von 600 Prisen. Das Boot mit dem Huhn (Nummer 4) gibt es nur auf Expeditionen (korsar.js)
function rarePrize(roll){const i=roll<.01?Math.floor(roll*100*foreignHulls.length):-1;return i<0||i===4?-1:nativeCount+i}
// Bonus eines Schiffs: +0 bis +100 auf Laderaum, Rumpf oder Tempo. Je höher, desto seltener.
const TRAIT={cap:"Laderaum",hull:"Rumpf",spd:"Tempo",arm:"Waffenplätze"};
// Waffenplätze: Grundzahl des Schiffstyps plus Geschützdeck aus dem Meisterwerk
// Waffenplätze je Seite: KINDS[k][7] ist der Anfang (beide Seiten zusammen), SLOTX das Höchste je Seite nach Ausbau (Geschützdeck: je 10 Punkte +1 je Seite)
const SLOTX=[2,6,10,12,15,1,5,4,8,6,15,1,20,12,0,0,4],SLOTCAP=40,slotTop=k=>2*SLOTX[k],slotMax=(s,k=s.k)=>Math.min(SLOTCAP,slotTop(k),KINDS[k][7]+2*Math.floor(Math.max(0,s.up?.arm||0)/10));
/* Güte von außen (Werftangebot, Händler, Piraten, Funde) höchstens 130 %. Mehr gibt es nur über das Meisterwerk mit Risiko,
   Belohnungsschiffe höchstens 160 % (QREWARD). Werftangebote: über 105 % steil teurer (QPRICE), ab 125 % ein Meisterbrief (QBRIEF). */
const QMAX=30,QREWARD=60,QBRIEF=25,QPRICE=[[0,1],[5,1.05],[10,1.4],[15,3],[20,5],[25,8],[30,12]];
const qPrem=q=>{if(q<=0)return 1;for(let i=1;i<QPRICE.length;i++){const[a,x]=QPRICE[i-1],[b,y]=QPRICE[i];if(q<=b)return x+(y-x)*(q-a)/(b-a)}return QPRICE.at(-1)[1]};
// Werftangebote nach Ausbau: Stufe 1 bis 115 %, 2 bis 120 %, 3 und 4 bis 125 %, voll ausgebaut (5) bis 130 %. Hohe Güte bleibt Glückssache.
const YARDQ=[0,15,20,25,25,30],yardQ=t=>{const cap=YARDQ[yardLv(t)]??QMAX;let q=rollQ();for(let i=0;q>cap&&i<50;i++)q=rollQ();return Math.min(q,cap)};
const rollQ=()=>R()<.35?0:Math.max(1,Math.round(QMAX*R()**3)),rollTr=()=>pick(["cap","hull","spd"]);
const shipPrice=(k,q=0)=>Math.round(KINDS[k][3]*(1+q/100*.8)/50)*50;
// Gesamtbonus eines Merkmals: Bonus ab Werft plus Veredelungen, höchstens +100
// Güte: 100 ist ein gewöhnliches Schiff, 200 (reiche Häuser bis 300, siehe GUETEW) das beste, unter 100 wird es ranzig
const bonus=(s,tr)=>clamp((s.tr===tr?s.q||0:0)+(s.up?.[tr]||0),-50,100),plus=s=>clamp((s.q||0)+sum(Object.values(s.up||{})),-50,200),grade=s=>100+plus(s);
/* Ausbau der Werft: drei Stufen je Schiff (s.aus 0 bis 3), kosten nur Geld und Zeit, gelingen immer und zählen nicht zur Güte.
   AUSBAU: Name, Anteil am Schiffspreis, Mindestpreis, Tage, Beschreibung. AUSPLUS: Prozent je Stufe auf jeden Wert */
const AUSBAU=[["Überholte Takelage",.5,2000,8,"Neues Tauwerk, frisch gekalfaterte Planken, ein sauberer Kiel."],["Verstärkte Spanten",1.25,5000,14,"Dickere Spanten tragen mehr Last und mehr Segel."],["Kupferne Beschläge",3,12000,21,"Kupfer am Kiel, Eisen an den Masten, die Laderäume neu geteilt."]],AUSPLUS={cap:5,spd:3};
// Tempo je Gütepunkt: 100 Punkte sind +50 % (½ % je Punkt), Laderaum und Rumpf 1 % je Punkt
const TEMPOT=200;
const ausF=(s,tr)=>1+(s.aus||0)*(AUSPLUS[tr]||0)/100,ausKost=(k,i)=>Math.max(AUSBAU[i][2],Math.round(KINDS[k][3]*AUSBAU[i][1]/100)*100);
// Umbau in ein teureres Schiff: Die Stufen gehen mit, der Preisunterschied wird nachgezahlt
const ausNach=(s,k)=>sum(AUSBAU.slice(0,s.aus||0).map((_,i)=>Math.max(0,ausKost(k,i)-ausKost(s.k,i))));
const wCap=(s,k=s.k)=>KINDS[k][1]*(1+bonus(s,"cap")/100)*ausF(s,"cap"),wSpd=s=>KINDS[s.k][2]*(1+bonus(s,"spd")/TEMPOT)*ausF(s,"spd");
const tough=s=>(KINDS[s.k]?.[9]??1)*(1+bonus(s,"hull")/100);
const refit=s=>{s.cap=Math.round(wCap(s));s.spd=wSpd(s)};
const label=s=>KINDS[s.k][0]+" "+grade(s);
/* Visitenkarte: fünf Werte in Sternen (0 bis 5). VKSK: Stützpunkte [Wert, Sterne], dazwischen wird gemittelt.
   grund = was der Schiffstyp mitbringt (auf halbe Sterne gerundet), jetzt = samt Güte ab Werft und Meisterwerk. */
const VKSK={cap:[[20,0],[30,.5],[60,1],[90,1.5],[140,2],[200,2.5],[280,3],[380,3.5],[500,4],[620,4.5],[750,5]],spd:[[.5,0],[.6,.5],[.7,1],[.8,1.5],[.9,2],[1,2.5],[1.1,3],[1.2,3.5],[1.3,4],[1.45,4.5],[1.6,5]],hull:[[.4,0],[.6,.5],[.8,1],[.9,1.5],[1,2],[1.2,2.5],[1.5,3],[1.9,3.5],[2.4,4],[3,4.5],[3.6,5]],arm:[[0,0],[2,1],[4,1.5],[6,2],[8,2.5],[12,3],[16,3.5],[20,4],[26,4.5],[30,5]],crew:[[0,0],[10,1],[26,1.5],[30,2],[40,2.5],[60,3],[80,4],[100,4.5],[140,5]]};
const vkZahl=(w,v)=>{const L=VKSK[w];if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<=L[i][0]){const[a,x]=L[i-1],[b,y]=L[i];return x+(y-x)*(v-a)/(b-a)}return 5};
// p = was Güte, Meisterwerk und Ausbau zum gewöhnlichen Schiff dieses Typs dazugeben, in der angezeigten Einheit
function vkWerte(s){const K=KINDS[s.k],cap=wCap(s),spd=wSpd(s),arm=slotMax(s),top=slotTop(s.k);
 return[["cap","Laderaum",K[1],cap,`${Math.round(cap)} Fass`],["spd","Tempo",K[2],spd,`${Math.round(spd*100)}`],["hull","Rumpf",K[9],tough(s),`${Math.round(tough(s)*100)}`],["arm","Waffen",K[7],arm,top>arm?`${arm}, bis ${top}`:`${arm} Plätze`],["crew","Mannschaft",K[6],K[6],`${minK(s.k)} bis ${K[6]}`]].map(([w,n,g,j,tx])=>{const a=Math.round(vkZahl(w,g)*2)/2,d=vkZahl(w,j)-vkZahl(w,g);const e=w==="spd"||w==="hull"?100:1;return{w,n,tx,p:Math.round(j*e)-Math.round(g*e),z:Math.round(j*e),grund:a,jetzt:clamp(a+(Math.abs(d)<.01?0:d>0?Math.max(.35,d):Math.min(-.35,d)),0,5)}})}
// Woher die Güte kommt: je Wert die Punkte von der Werft (q, tr) und aus Meisterwerken (up). Gibt Zeilen und die nicht verbesserten Werte.
const traitEffect=(k,v)=>k==="spd"?`Tempo ${v>0?"+":"−"}${String(Math.abs(v*100/TEMPOT)).replace(".",",")} %`:k==="arm"?`${v>=10?"+"+2*Math.floor(v/10)+" Waffenplätze (je Seite "+Math.floor(v/10)+")":"noch kein zusätzlicher Waffenplatz, erst ab 10 Punkten"}`:`${TRAIT[k]} ${v>0?"+":"−"}${Math.abs(v)} %`;
function gradeParts(q=0,tr="cap",up={},npc=false){const rows=[],done=new Set();
 if(q){rows.push(`${q>0?"+":"−"}${Math.abs(q)} Punkte ab Werft: ${traitEffect(tr,q)}`);done.add(tr)}
 for(const k of["cap","hull","spd","arm"]){const v=up?.[k]||0;if(!v)continue;rows.push(`${v>0?"+":"−"}${Math.abs(v)} Punkte ${npc?"aus Verbesserungen":"aus Meisterwerken"}: ${traitEffect(k,v)}`);done.add(k)}
 return{rows,plain:["cap","hull","spd","arm"].filter(k=>!done.has(k)).map(k=>TRAIT[k])}}
function gradeInfo(g,q,tr,up,npc=false){const{rows,plain}=gradeParts(q,tr,up,npc);
 return`<b>Güte ${g}</b><br>${g===100?"Ein gewöhnliches Schiff.":`${g>100?"+":"−"}${Math.abs(g-100)} Punkte gegenüber einem gewöhnlichen Schiff:`}${rows.length?"<br>· "+rows.join("<br>· "):""}${plain.length&&g!==100?`<br><br>Gewöhnlich, nicht verbessert: ${plain.join(", ")}.`:""}<br><br><small>Die Güte ist die Summe der Punkte. Jeder Punkt wirkt nur auf seinen Wert: Laderaum und Rumpf +1 % je Punkt, Tempo +½ %, Geschützdeck je 10 Punkte zwei Waffenplätze. ${npc?"Fremde Schiffe verbessern ihre Besitzer selbst. Kaperst du eins, behält es seine Güte.":`Höher kommt ein Schiff nur über das Meisterwerk der Werft: bis 200, ${GUETEW.slice(1).map(([v,m])=>`ab ${v/1e6} Mio. Vermögen bis ${m}`).join(", ")} (höchstens ${FLAGMAX} Schiffe über ${GUETEFLAG}). Ein einzelner Wert geht bis 100 Punkte.`}</small>`}
const bonusText=(q,tr)=>q?`Güte ${100+q}: ${TRAIT[tr]} ${q>0?"+":"−"}${String(Math.abs(tr==="spd"?Math.round(q*1000/TEMPOT)/10:q)).replace(".",",")} %`:"Güte 100, gewöhnlich";
// Waffe: Name, Preis, Laderaum, Reichweite, Schaden, Nachladen in Sekunden, Wucht (Schnellkampf), Waffenplätze, Besonderheit, Beschreibung. Nur hinten anhängen.
const WPN=[["Steinschleuder",150,3,240,6,3.2,4,1,"","Billig und robust, aber kurze Reichweite."],["Kanone",1200,4,372,8,2.6,6,1,"","Der Allrounder: gute Reichweite, ordentlicher Schaden."],["Bombarde",2100,8,216,16,4.4,9,1,"","Schwer und wuchtig, schlägt große Lecks."],
 ["Armbrustbatterie",90,1,192,3,1.2,3,1,"crew","Leicht und günstig, lädt schnell. Trifft vor allem die Mannschaft."],["Langrohr",1950,5,552,5,3.4,5,1,"","Schießt am weitesten, macht aber wenig Schaden."],["Kettenschleuder",380,4,276,4,3,5,1,"sails","Zerfetzt Segel und Takelage: der Gegner wird langsam."],
 ["Brandtopf-Blide",450,7,264,7,3.8,7,1,"fire","Wirft brennendes Pech. Das Feuer frisst weiter."],["Donnerbüchse",5250,16,324,34,6.5,18,1,"","Riesiges Rohr, verheerender Schaden, sehr schwer."]];
const FXT={crew:"tötet Mannschaft",sails:"bremst",fire:"setzt in Brand"};
// Mehrspieler: Fristen sind anderthalbmal so lang. Allein kann man in Ruhe pausieren, zu zweit läuft die Uhr beim Klicken weiter
const FRISTMP=1.5,frist=n=>Object.keys(S.players||{}).length>1?Math.round(n*FRISTMP):n;
const KNIFE=.5,KNIFEP=80,NOARMS=()=>WPN.map(()=>0),armRoom=s=>sum((s.arms||[]).map((n,i)=>n*WPN[i][2]))+Math.ceil((s.knives||0)/10),armPow=x=>x.arms?sum(x.arms.map((n,i)=>n*WPN[i][6])):(x.guns||0)*6,armVal=s=>sum((s.arms||[]).map((n,i)=>n*WPN[i][1])),slotsUsed=s=>sum((s.arms||[]).map((n,i)=>n*WPN[i][7]));
// Rang: Titel, nötiges Vermögen, nötiges Ansehen in der Heimatstadt
const RANKS=[["Hausierer",0,0],["Krämer",4000,8],["Händler",12000,15],["Kaufmann",35000,25],["Großkaufmann",90000,35],["Ratsherr",200000,50],["Ratsältester",400000,65],["Bundesvogt",800000,80],
 // Ab hier: Vermögen, Ansehen und Meisterbriefe [3]. Jeder Rang bringt +1 Kontor, +2 Schiffe, 10 % weniger Sundzoll und Rangsold (RANKPAY).
 ["Herr der Ostsee",1500000,85,3],["Fürst der Kaufleute",3000000,90,5],["Erster der Hanse",6000000,95,8]];
const RANKPAY=[0,0,0,0,0,0,0,0,150,300,500],rankBriefe=r=>r?.[3]||0;
// „ernennt dich zum …“ braucht bei diesen Titeln eine andere Endung
const RANKZUM={5:"Ratsherrn",6:"Ratsältesten",8:"Herrn der Ostsee",9:"Fürsten der Kaufleute",10:"Ersten der Hanse"};
const SEASON=["Frühling","Sommer","Herbst","Winter"],FARM=[0,8,9,13,16,21,30];
// Heimatstadt: im freien Spiel wählbar (S.home), die Karriere startet in CAREER_HOME
let HOME=CAREER_HOME;const HIRE=15,WAGE=.4,KONTOR=3000,STOREUP=1500,MAXBIZ=10;
// Angestellte an Land: Lagerknechte im Kontor, Arbeiter in den Betrieben, ein Verwalter. Jeder kostet WORKER pro Woche.
const WORKER=1.5;
// Betriebe: Zutaten je hergestelltem Stück
const NEED={4:[[0,.4],[9,.1]],5:[[20,.4],[1,.15]],6:[[8,.8]],10:[[22,.55],[1,.1]],11:[[18,.25],[3,.1]],12:[[21,.45],[3,.05]],15:[[5,.5],[1,.3]],17:[[1,.6]],23:[[2,.5],[3,.2]],24:[[16,.45]],25:[[6,.35],[16,.15]],26:[[14,.6],[6,.3]],27:[[1,.4],[5,.1]],28:[[7,.4],[5,.1]],29:[[9,.35]],31:[[30,.55]],32:[[31,.5]],34:[[33,.3]],36:[[35,1.3],[1,.65]]};
// Betriebe je Ware, eine Stufe: w Stück pro Woche, p Arbeiter, u Unterhalt pro Woche (Werkzeug, Futter, Saatgut, Gebäude),
// c Baukosten, d Bautage, s Jahreszeiten (Frühling, Sommer, Herbst, Winter), n Nebenprodukt [Ware, je Stück].
// Grob abgestimmt mit werkzeug/oekonomie.js: vor Ort mit gekauften Zutaten knapp 15 bis 20 % Gewinn, mit eigener Kette und im Fernhandel deutlich mehr.
// NEED-Mengen gelten nur für eigene Betriebe; die Städte prüfen nur, ob die Zutaten da sind.
const BETR={0:{w:64,p:5,u:365,c:2100,d:10,s:[0.7,1.2,1.6,0.3]},
 1:{w:85,p:6,u:320,c:2600,d:12,s:[1,1,1.1,0.9]},
 2:{w:48,p:6,u:480,c:3700,d:12,s:[1,1.2,1.1,0.5]},
 3:{w:35,p:6,u:390,c:3100,d:12,s:[1,1.2,1,0.8]},
 4:{w:29,p:6,u:60,c:3500,d:16},
 5:{w:20,p:6,u:120,c:3400,d:16},
 6:{w:15,p:6,u:265,c:3700,d:16},
 7:{w:8,p:8,u:475,c:7000,d:20},
 8:{w:43,p:5,u:385,c:2200,d:10,s:[1.4,1,1,0.6]},
 9:{w:26,p:5,u:385,c:2100,d:10,s:[1.2,1.8,0.7,0.1],n:[33,0.25]},
 10:{w:77,p:6,u:80,c:2900,d:16,s:[1,1.2,1.1,0.5]},
 11:{w:22,p:6,u:70,c:3400,d:16},
 12:{w:32,p:6,u:105,c:3300,d:16},
 13:{w:13,p:8,u:395,c:5600,d:20,s:[0.5,1,2,0.2]},
 14:{w:10,p:8,u:360,c:5100,d:20,s:[0.8,0.6,1.1,1.5]},
 15:{w:12,p:6,u:165,c:3300,d:16},
 16:{w:39,p:5,u:360,c:2100,d:10,s:[0.6,1.3,1.6,0.3]},
 17:{w:27,p:6,u:235,c:3000,d:16},
 18:{w:24,p:6,u:380,c:2900,d:12},
 20:{w:39,p:6,u:355,c:2700,d:12},
 21:{w:77,p:5,u:335,c:1900,d:10,s:[1.2,1.3,1,0.5]},
 22:{w:154,p:6,u:260,c:2100,d:12,s:[1,1.2,1.1,0.4]},
 23:{w:18,p:6,u:115,c:3400,d:16},
 24:{w:24,p:6,u:100,c:3600,d:16},
 25:{w:11,p:6,u:115,c:3800,d:16},
 26:{w:4,p:8,u:150,c:4400,d:20},
 27:{w:27,p:6,u:75,c:3200,d:16},
 28:{w:4,p:8,u:350,c:5800,d:20},
 29:{w:17,p:6,u:105,c:3100,d:16},
 30:{w:48,p:5,u:360,c:2100,d:10,s:[0.6,1.3,1.6,0.3]},
 31:{w:21,p:6,u:120,c:3400,d:16},
 32:{w:11,p:6,u:125,c:3700,d:16},
 34:{w:13,p:6,u:130,c:3200,d:16},
 35:{w:128,p:6,u:305,c:2400,d:12},
 36:{w:16,p:6,u:135,c:3400,d:16}};
const bizInfo=g=>{const b=BETR[g]||{w:7,p:6,u:10,c:2000,d:14};return{...b,lohn:b.p*WORKER,sAvg:b.s?b.s.reduce((a,c)=>a+c)/4:1}},
 bizOut=g=>Math.round((BETR[g]?.w||7)/.7)/10,bizCost=g=>BETR[g]?.c||2000,bizSeason=g=>BETR[g]?.s?.[season()]??1,
 bizBonus=n=>n>=9?1.15:n>=6?1.1:n>=3?1.05:1,bizWeek=g=>bizInfo(g).lohn+bizInfo(g).u,canBiz=(t,g)=>(g===2||T[t][3].includes(g))&&g!==19&&g!==33;
const PIRN=["Einaug-Jörn","Rote Gesche","Hinnerk Schlagetot","Die Nebelkrähe","Mads Messer","Grete Grimm","Sturmbart","Lütte Lorenz","Der Graue Abt","Kalle Klabaster","Wilde Wiebke","Ole Ohnefurcht"];
// Wappen der Handelshäuser (Reihenfolge wie HOUSES): Feld, Farbe des Zeichens, Zeichen im Kasten 40 x 46
const HSCHILD="M3 3H37V24C37 34 29 40 20 44C11 40 3 34 3 24Z",HWAPPEN=[["#f6f2e4","#1f5fae","M16 3H24V17H37V25H24V42L20 44L16 42V25H3V17H16Z"],["#f5c518","#1c1a17","M4 21L20 9L36 21V29L20 17L4 29ZM8 34L20 25L32 34L29 38L20 32L11 38Z"],["#5b2a7a","#f6f2e4","M26 8A14 14 0 1 0 26 34A11.500 11.500 0 1 1 26 8Z"],["#b3261e","#ffd766","M20.0 7.5L23.3 16.5L32.8 16.8L25.3 22.7L27.9 31.9L20.0 26.6L12.1 31.9L14.7 22.7L7.2 16.8L16.7 16.5Z"],["#1f7a3d","#f6f2e4","M20 6L30 20H25L33 32H22V39H18V32H7L15 20H10Z"],["#18a0a8","#f6f2e4","M20 9A12 12 0 1 0 20 33A12 12 0 1 0 20 9ZM20 15.500A5.500 5.500 0 1 1 20 26.500A5.500 5.500 0 1 1 20 15.500Z"]];
const HOUSES=["Haus Vandersee","Familie Grotkop","Witwe Ahlers","Gebrüder Tamm","Haus Brodersen","Familie Quandt"];

let S;
// Sperrigkeit: so viel Laderaum braucht ein Fass der Ware (1 = normal). Holz, Eisen, Erz, Ziegel, Lehm sind schwer und sperrig, Tuch, Pelze, Gewürze, Schmuck klein und leicht
const BULK=[1,1.6,1,1.2,1.2,2,.4,.2,.8,.6,1.8,.6,.6,1.2,.4,1.2,.8,1.2,1,.2,2,1,1.8,1,.8,.4,.4,1,.1,1.2,.7,.5,.8,.4,.5,1.6,.7];
const sum=a=>a.reduce((x,y)=>x+y,0),load=s=>Math.round(sum(s.hold.map((n,g)=>n*BULK[g]))*10)/10,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Datum als TT.MM.JJJJ, Spielbeginn im Jahr 1400
const p2=n=>String(n).padStart(2,"0"),year=t=>1400+Math.floor((Math.floor(t)+60)/360),dstr=t=>{const d=Math.floor(t)+60;return`${p2(d%30+1)}.${p2((d/30|0)%12+1)}.${year(t)}`};
const say=x=>{S.log.unshift([Math.floor(S.t),x]);S.log.length=Math.min(S.log.length,60);note(x)};
// Fertig gebaut: kommt ins Logbuch und als Fenster auf den Schirm (DONE liest main.js)
const DONE=[],finMsg=x=>{say(x);DONE.push(x)};
// Was die Werft gerade fertig hat (Neubau, Reparatur, Umbau, Meisterwerk): Dafür hält main.js den Zeitraffer an. Werftpausen auf Routen (work.w "f") zählen nicht
const FERTIG=[];
// Karriere: Zähler für Missionen (nur mit S.car). Schlüssel: name, name@Stadt, name#Ware, name@Stadt#Ware

let MGR=false;// handelt gerade der Verwalter eines Kontors?
function ev(k,t,g,n=1){if(!n)return;if(MEMK.includes(k)&&k!=="kapern"&&k!=="buendnis")remember(k,t);yrEv(k,t,g,n);linEv(k,t,g,n);bitEv(k,t,g,n);gvEv(k,t,g,n);maEv(k,t,g,n);zwEv(k,t,g,n);const c=S.car?.c;if(!c)return;const a=[k];if(t!=null&&t>=0)a.push(k+"@"+t);if(g!=null&&g>=0){a.push(k+"#"+g);if(t!=null&&t>=0)a.push(k+"@"+t+"#"+g)}for(const x of a)c[x]=(c[x]||0)+n}
// Kalender: Spielbeginn ist der 1. März
const month=()=>Math.floor((S.t+60)/30)%12,season=()=>[3,3,0,0,0,1,1,1,2,2,2,3][month()];
const ICE_Y=380,iceOn=()=>[11,0,1].includes(month()),iceF=y=>y<ICE_Y?(month()===11?.7:month()<2?.45:1):1;

/* Markt */
const popK=t=>S.pop[t]/4000;
const baseT=(t,g)=>G[g][2]*popK(t)*(T[t][4].includes(g)?1.4:1);
const prodS=g=>FARM.includes(g)?[.9,1.2,1.5,.45][season()]:g===2?[1,1.1,1,.6][season()]:1;
const demS=g=>g===34&&season()===3?2:g===1||g===14?[1,.8,1.1,1.6][season()]:g===4||g===13?[1,1.25,1,.9][season()]:1;
const evt=(t,g)=>S.ev.find(e=>e.t===t&&e.g===g);
// Verarbeitete Waren: Die Stadt stellt weniger her, wenn ihr die Zutaten fehlen
const inputs=(t,g)=>NEED[g]?.45+.55*Math.min(...NEED[g].map(([h])=>{const v=S.stock?.[t]?.[h];return v==null?1:Math.min(1,v/(baseT(t,h)*.6))})):1;
const natural=(t,g)=>{const e=evt(t,g),own=T[t][3].includes(g);return baseT(t,g)*(e?e.k:own?1.7*prodS(g)*inputs(t,g):isOwn(t)?.15:T[t][4].includes(g)?.3:.85)/demS(g)/(g===34&&S.fest?.[t]>S.t?1.5:1)};
// Bauen verbraucht Ware in der Stadt: Schiffe Holz, Pech, Seile, Segeltuch; Waffen Eisen und Holz
function useUp(t,list){for(const[g,n]of list)S.stock[t][g]=Math.max(0,S.stock[t][g]-n)}
const shipMat=k=>{const c=KINDS[k][1];return[[1,Math.ceil(c*.5)],[17,Math.ceil(c*.12)],[24,Math.ceil(c*.1)],[32,Math.ceil(c*.05)]]};
/* Schiffbau braucht Baustoffe: Holz, Pech, Seile, Segeltuch. Erst aus deinen Schiffen im Hafen und dem Kontor, den Rest kauft die Werft
   auf dem Markt (15 % Aufschlag). Was der Markt nicht hat, muss man herbringen. Der Werftlohn ist der Schiffspreis ohne Baustoffe. */
const matHave=(t,g)=>sum(S.ships.filter(v=>v.at===t&&!v.away).map(v=>v.hold[g]))+(S.kon[t]?.hold[g]||0);
const matPlan=(t,list)=>list.filter(([,n])=>n>0).map(([g,n])=>{const own=Math.min(n,t>=0?matHave(t,g):0);return[g,n,own,n-own]});
const matShort=(t,list)=>matPlan(t,list).filter(([g,,,buy])=>buy>Math.floor(S.stock[t][g]));
const matBuy=(t,list)=>Math.round(sum(matPlan(t,list).map(([g,,,buy])=>buy*price(t,g)*1.15)));
const matText=(t,list)=>matShort(t,list).map(([g,,,buy])=>`${buy-Math.floor(S.stock[t][g])} ${G[g][0]}`).join(", ");
function matTake(t,list){for(const[g,,own,buy]of matPlan(t,list)){let m=own;for(const x of[...S.ships.filter(v=>v.at===t&&!v.away),S.kon[t]].filter(Boolean)){const u=Math.min(m,x.hold[g]);if(u>0){x.paid[g]-=x.paid[g]/x.hold[g]*u;x.hold[g]-=u;m-=u}}S.stock[t][g]=Math.max(0,S.stock[t][g]-buy)}}
const shipWage=(k,q=0)=>Math.round(Math.max(shipPrice(k,q)*.4,shipPrice(k,q)-sum(shipMat(k).map(([g,n])=>n*G[g][1])))/50)*50;
const buildCost=(t,k,q=0)=>shipWage(k,q)+matBuy(t,shipMat(k));
function buildWhy(t,k,q=0){const K=KINDS[k];if(!built(t,"werft"))return"Hier steht noch keine Werft.";if(tiefK(k,t))return`Der Fluss ist zu flach. Hier baut man nur ${flachTxt(t)}.`;if(foreign(k)){if(!trained(k))return"Diese Bauweise kennt die Werft nicht.";if(yardLv(t)<3)return"Fremde Bauweisen baut nur eine Werft der Stufe 3.";if((S.orders||[]).some(o=>o.t===t&&foreign(o.s.k)))return"Diese Werft baut schon ein Schiff fremder Bauweise.";if((S.jokers||0)<foreignBriefs(k))return`Der Bau braucht ${foreignBriefs(k)} Meisterbrief${foreignBriefs(k)>1?"e":""}.`}if(S.rank<K[8])return`Erst ab Rang ${RANKS[K[8]][0]}.`;if(fleetFull())return"Deine Flotte ist voll.";
 if(!yardFree(t))return`Alle Neubauplätze sind belegt.${isFinite(yardNext(t))?` Der nächste wird am ${dstr(yardNext(t))} frei.`:""}`;const m=matText(t,shipMat(k));if(m)return`Es fehlen Baustoffe: ${m}. Bring sie mit dem Schiff oder ins Kontor.`;if(S.gold<buildCost(t,k,q))return"Zu wenig Geld.";return""}
// Preis nach Vorrat: r = Lager im Verhältnis zum üblichen Bestand. Herstellerstadt (r≈1,7) etwa 70 %, neutral (r≈0,85) 100 %, Bedarfsstadt (r≈0,3) etwa 140 %, leer bis gut 220 % des Grundpreises; nie unter PMIN.
const PMIN=.475,PAMP=1.23,PK=1,PNOT=.5,price=(t,g,s=S.stock[t][g])=>G[g][1]*(PMIN+PAMP*Math.exp(-PK*Math.max(0,s)/baseT(t,g))+PNOT*Math.max(0,1-s/25)**1.5);
// Eisige Städte: eigene Ware billiger, alles andere bringt dort mehr
const icy=t=>ICY.includes(t),ICYBUY=.85,ICYSELL=1.3;
function storyPrice(t,g){
 const d=S.car?.tales?.done;if(!d)return 1;
 if(d.S05&&t===21&&g===10||d.S08&&g===14||d.S25&&g===0&&(t===20||t===23))return .90;
 if(d.S15&&t===10||d.S20&&(t===5||t===9))return .95;
 return 1
}
// Bedarf vor Ort (Messe, dringender Bedarf) hebt Kauf und Verkauf gleich, sonst ließe sich an Ort und Stelle mit Gewinn zurückverkaufen.
const demF=(t,g)=>(wanted(t,g)?WANTED:1)*(fairOn(t,g)?FAIRSELL:1);
const buyP=(t,g,s=S.stock[t][g])=>{const p=Math.ceil(price(t,g,s)*nachtP(t,g,0)*storyPrice(t,g)*1.04*demF(t,g)*(icy(t)&&T[t][3].includes(g)?ICYBUY:1)*houseP(t,0)*lawP(t,0));return lawOn("korn")&&g===0?Math.min(p,Math.ceil(G[0][1]*KORNMAX)):p},
// Verkauf nie über SELLCAP mal dem Kaufpreis desselben Stücks (Lager eins höher), auch mit Kapitän: kein Gewinn durch Kaufen und sofort Zurückverkaufen
 SELLCAP=.97,sellRaw=(t,g)=>price(t,g,S.stock[t][g]+1)*nachtP(t,g,1)*.96*demF(t,g)*(icy(t)&&!T[t][3].includes(g)?ICYSELL:1)*houseP(t,1)*lawP(t,1),
 sellP=(t,g)=>Math.max(1,Math.floor(Math.min(sellRaw(t,g),buyP(t,g,S.stock[t][g]+1)*SELLCAP))),
 sellX=(t,g,x)=>{const d=capDeal(x);return d===1?sellP(t,g):Math.max(1,Math.min(Math.round(sellRaw(t,g)*(2-d)),Math.floor(Math.round(buyP(t,g,S.stock[t][g]+1)*d)*SELLCAP)))};
// Eiszonen um die eisigen Städte: halbe Fahrt und etwa 5 % mehr Schaden pro Anreise
const ICEZ=ICY.map(t=>[T[t][1],T[t][2],t===5?520:t===3?420:280]),iceZone=(x,y)=>ICEZ.find(([a,b,r])=>Math.hypot(x-a,y-b)<r);
// Eisberge: feste Felder in den Eisgebieten (fester Samen). Jeder sperrt 3×3 Zellen in offener See, die Wege führen drumherum.
const BERGS=(()=>{let sd=4242;const rr=()=>(sd=sd*16807%2147483647)/2147483647,out=[],ok3=i=>{const x=i%NX,y=i/NX|0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(!free[(y+j)*NX+x+k])return false;return true};
 // erst große (3×3 gesperrt, braucht offene See), dann kleine (1 Zelle, braucht 8 freie Nachbarn); Abstände halten den Ring drumherum frei
 for(const big of[1,0])for(const[cx,cy,r]of ICEZ){let n=out.filter(b=>Math.hypot(b[0]-cx,b[1]-cy)<r).length;for(let k=0;k<4000&&n<Math.round(r/28);k++){const a=rr()*6.283,d=Math.sqrt(rr())*r,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(x<40||y<40||x>=W-40||y>=H-40)continue;const i=(y/C|0)*NX+(x/C|0);
  if(!(big?openSea[i]:ok3(i))||PORT.some(p=>Math.hypot(xy(p)[0]-x,xy(p)[1]-y)<110)||out.some(b=>Math.hypot(b[0]-x,b[1]-y)<(big&&b[3]?106:72)))continue;const[X,Y]=xy(i);out.push([X,Y,big?Math.floor(rr()*3):2+Math.floor(rr()*2),big]);n++;if(big){for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++)free[i+j*NX+q]=0}else free[i]=0}}
 return out})();
// Kostbares Treibgut im Eis: Bernstein, Pelzmantel, Schmuck, Gewürze
const ICELOOT=[7,26,28,19];
// Dringend gesuchte Ware bringt beim Verkauf etwas mehr
const WANTED=1.15,wanted=(t,g)=>{const u=urgent(t);return!!u&&u.g===g&&u.d>0};
// Preis für n Stück vorab berechnen, ohne etwas zu ändern: n > 0 kaufen, n < 0 verkaufen
function quote(x,g,n){const t=x.at,st0=S.stock[t][g];let k=0,tot=0;
 if(n>0)for(;k<n&&st0-k>=1;k++){S.stock[t][g]=st0-k;tot+=Math.round(buyP(t,g)*capDeal(x))}else for(;k<-n&&k<x.hold[g];k++){S.stock[t][g]=st0+k;tot+=sellX(t,g,x)}
 S.stock[t][g]=st0;return[k,tot]}
const see=t=>{const u=urgent(t);S.known[t]={d:Math.floor(S.t),p:G.map((_,g)=>sellP(t,g)),b:G.map((_,g)=>buyP(t,g)),s:S.stock[t].map(Math.round),u:u?.g??-1,ud:u?.d??0};hochMerk(t)};
// Höchster bekannter Verkaufspreis je Stadt und Ware der letzten 90 Tage: S.phoch[t] = [[Abschnitt, [Preis je Ware]], …], ein Abschnitt sind HOCHT Tage.
// Gemerkt wird nur, was du wirklich weißt: Schiff im Hafen, Kontor, Heimat oder Informant
const HOCHT=10,HOCHN=9;
function hochMerk(t){if(!S.inf||!S.kon||!infoLive(t))return;const n=Math.floor(S.t/HOCHT),H=(S.phoch??=[])[t]??=[];let h=H[0];if(h?.[0]!==n){h=[n,[]];H.unshift(h);while(H[H.length-1][0]<=n-HOCHN)H.pop()}S.known[t].p.forEach((v,g)=>{if(!(h[1][g]>=v))h[1][g]=v})}
const preisHoch=(t,g)=>{const n=Math.floor(S.t/HOCHT);return Math.max(0,...(S.phoch?.[t]||[]).filter(h=>h[0]>n-HOCHN).map(h=>h[1][g]||0))};
// Wissen über fremde Städte: live nur mit Informant, Kontor oder eigenem Schiff im Hafen. Sonst gilt der letzte Stand, nach KNOWDAYS Tagen ist er vergessen.
const KNOWDAYS=90,infoLive=t=>t===HOME||S.inf.includes(t)||!!S.kon[t]||S.ships.some(s=>s.at===t&&!s.away),
 knownOk=t=>!!S.known[t]&&(infoLive(t)||S.t-S.known[t].d<=KNOWDAYS),
 knownUrg=t=>infoLive(t)?urgent(t):knownOk(t)&&S.known[t].u>=0?{g:S.known[t].u,d:S.known[t].ud||1}:null;
// Informanten: in Städten, in denen du schon warst, melden sie jeden Tag Preise und Lager. INFPAY Taler die Woche
// Lohn je Informant und Woche nach Vermögen (Stufen INFSTEP: [ab Vermögen, Taler])
const INFSTEP=[[0,5],[1e5,10],[2e5,20],[4e5,30],[1e6,50],[5e6,80],[2e7,100],[6e7,200]];
const INFPAY=5,infPay=()=>{const w=worth();let p=INFPAY;for(const[a,v]of INFSTEP)if(w>=a)p=v;return p},beenAt=t=>{if(!S.been.includes(t))S.been.push(t)};
// Warum hier kein Informant möglich ist: Heimat und Kontor melden selbst, sonst muss ein Schiff im Hafen liegen
const infWhy=t=>t===HOME?`${T[t][0]} ist deine Heimat, hier hörst du alles auch so.`:S.kon[t]?"Dein Kontor meldet hier schon alles.":!S.ships.some(s=>s.at===t&&!s.away)?`Anheuern geht nur mit einem Schiff im Hafen von ${T[t][0]}.`:"";
function hireInf(t){if(S.inf.includes(t)){S.inf=S.inf.filter(x=>x!==t);return"fire"}if(!S.been.includes(t))return`In ${T[t][0]} warst du noch nie. Fahr einmal hin, dann findet sich dort jemand.`;const w=infWhy(t);if(w)return w;S.inf.push(t);see(t);ev("informant",t);return"ok"}
// Versorgung einer Stadt mit den Waren, die sie braucht (0 bis 1)
// Wichtigkeit der Waren für die Leute (Gewicht in der Versorgung): Grundbedarf zählt am meisten, dann Alltagsware, dann Feines, Rohstoffe wenig.
// Getreide, Fisch, Bier und Holz braucht jede Stadt (GRUND), dazu ihre eigenen Bedarfswaren T[t][4].
const WICHT=[16,10,12,7,12,3,6,3,6,4,2,6,7,5,4,4,2,2,8,4,1,7,1,8,3,6,3,4,3,4,2,5,2,3,5,1,3],GRUND=[0,2,4,1],
 needs=t=>[...new Set([...GRUND,...T[t][4]])],
 supply=t=>{const n=needs(t),w=sum(n.map(g=>WICHT[g]));return sum(n.map(g=>WICHT[g]*Math.min(1,S.stock[t][g]/(baseT(t,g)*.5))))/w};

/* Schiffe */
const room=s=>Math.round((s.cap-armRoom(s))*10-(s.crew||0))/10,space=x=>(x.kon?x.cap:room(x))-load(x);const fits=(x,g)=>Math.max(0,Math.floor((space(x)+1e-6)/BULK[g]));
// Zustand bremst: bis 60 % kaum, darunter immer stärker, unter 20 % fast Stillstand
const HPC=[[0,.04],[10,.12],[15,.22],[20,.35],[60,.86],[100,1]],hpF=h=>{h=clamp(h,0,100);for(let i=1;i<HPC.length;i++)if(h<=HPC[i][0]){const[a,x]=HPC[i-1],[b,y]=HPC[i];return x+(y-x)*(h-a)/(b-a)}return 1};
const cond=s=>s.hp==null?1:hpF(s.hp)*(s.crew>=minK(s.k)?1:.7);
// Mindestmannschaft zum Fahren: MINQ der Grundmannschaft KINDS[k][5]. Routen heuern bei Bedarf bis zur Grundmannschaft an
const MINQ=.2,minK=k=>Math.max(1,Math.ceil(KINDS[k][5]*MINQ)),minCrew=s=>minK(s.k),short=s=>s.crew<minCrew(s),NOSAIL=15;
// Warum ein Schiff (mit seinem Geleit) nicht aus dem Hafen auslaufen darf
function blocker(s){if(s.at<0)return null;for(const m of members(s))if(m.at===s.at&&(m.work||m.hp<NOSAIL||short(m)))return m;return null}
function dissolve(L){const f=flock(L);for(const x of f)x.lead=null;if(f.length)ev("trennen");return f.length}
function stuck(s){if(s.at<0)return"";for(const m of members(s)){if(m.at!==s.at)continue;if(m.work)return m.work.w==="x"?`Die ${m.name} ist auf Expedition.`:`${m.name} liegt in der Werft.`;if(m.hp<NOSAIL)return`Die ${m.name} ist zu beschädigt zum Auslaufen (${Math.round(m.hp)} %, nötig ${NOSAIL} %). Erst in der Werft reparieren.`;if(short(m))return`Auf der ${m.name} fehlen Leute: ${m.crew} von mindestens ${minCrew(m)}. Heuere in Schenke oder Werft Matrosen an.`}return""}
// Wracks: ab 5 % Warnung, bei 1 % sinkt das Schiff, die Ladung treibt als Treibgut
function wrecks(){for(const s of[...S.ships]){if(s.hp>5){s.warn5=false;continue}if(s.at>=0)continue;
 if(s.hp<=1){const[x,y]=here(s),goods=s.hold.map((n,g)=>[n,g]).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]),loot=goods[0],treibt=loot?Math.floor(loot[0]*WEGMAX):0;const floating=treibt>0&&addDrift({x,y,g:loot[1],n:treibt,wreck:1}),V=bergen(s,members(convLead(s)).filter(m=>m!==s&&m.hp>1),verlNeu());
  finMsg(`Die ${s.name} ist gesunken!${floating?" Ein Teil der Ladung treibt jetzt dort als Treibgut.":""}${verlTx(V)}`);lose(s);continue}
 if(!s.warn5){s.warn5=true;finMsg(`Achtung: Die ${s.name} ist nur noch zu ${Math.max(1,Math.round(s.hp))} % heil und kann jeden Moment sinken! Sofort in eine Werft.`)}}}
// Zu wenig Leute an Bord: das Schiff läuft den nächsten Hafen an und bleibt dort, bis genug angeheuert sind
function shortCrew(){for(const s of S.ships){if(s.route&&s.at>=0&&!s.lead&&!s.work){const w=stuck(s);if(w&&!s.stuckSaid){s.stuckSaid=1;say(`Route angehalten: ${w}`)}else if(!w&&s.stuckSaid){s.stuckSaid=0;doStop(s)}}if(s.lead||s.at>=0||!short(s)||s.work)continue;const t=nahHafen(s);if(s.to===t&&!s.anchor)continue;s.route=null;s.chase=null;order(s,{t});say(`Auf der ${s.name} fehlen Leute (${s.crew} von mindestens ${minCrew(s)}). Sie läuft ${T[t][0]} an.`)}}
// Konvoi: Folgeschiffe (lead) fahren mit dem Führungsschiff, der Langsamste bestimmt das Tempo
const flock=s=>S.ships?S.ships.filter(x=>x.lead===s.id):[];
// Volle Ladung macht bis zu 22 % langsamer (Händler zählen r.n)
const loadF=x=>{const h=x.house!=null&&!x.hold,c=x.hold?room(x):h?rivHold(x):KINDS[x.k??1][1],l=x.hold?load(x):h?rivPlatz(x):(x.n||0);return 1-.22*Math.min(1,l/Math.max(1,c))};
const eff=s=>Math.min(s.spd*cond(s)*loadF(s)*capF(s),...flock(s).map(x=>x.spd*cond(x)*loadF(x)*capF(x)));
// Gefahr in Bomben: 0,5 schwach bis 5 übermächtig, gemessen an der eigenen Stärke
const bombs=(a,b)=>clamp(Math.round((1-winChance(a,b))*10)/2,.5,5);
const newShip=(k,at,q=0,tr="cap")=>({id:S.nid++,name:schiffsName(k),k,q,tr,cap:Math.round(KINDS[k][1]*(tr==="cap"?1+q/100:1)),spd:KINDS[k][2]*(tr==="spd"?1+q/TEMPOT:1),val:Math.round(shipPrice(k,q)*.6),lead:null,up:{},hold:G.map(()=>0),paid:G.map(()=>0),at,from:at,to:at,dist:0,route:null,hp:100,crew:KINDS[k][5],guns:0,arms:NOARMS()});
const windF=a=>1+.45*Math.cos(a-S.wind),SPEED=110;
const inStorm=(x,y)=>S.storms.some(o=>Math.hypot(o.x-x,o.y-y)<o.r);
// Nebelbänke S.fog {x,y,r,end}: Schiffe darin sieht man erst aus nächster Nähe, das gilt auch für Piraten
const NEBELSICHT=60,imNebel=(x,y)=>S.fog.some(o=>Math.hypot((o.x-x)*.8,(o.y-y)*1.25)<o.r*.8);
const verhuellt=(x,y)=>imNebel(x,y)&&!S.ships.some(s=>{const q=here(s);return Math.hypot(q[0]-x,q[1]-y)<NEBELSICHT});
// Gewitter umfahren: Wo steht es in n Tagen? Es zieht mit STZUG je Tag vor dem Wind
const STZUG=25,stormAt=(x,y,n,rand=22)=>S.storms.some(o=>S.t+n<o.end+.5&&Math.hypot(o.x+Math.cos(S.wind)*STZUG*n-x,o.y+Math.sin(S.wind)*STZUG*n-y)<o.r+rand)&&!safe(x,y);
// Wie viele Karteneinheiten des restlichen Wegs liegen im Gewitter?
function stormLen(s,w,d0=0){if(!S.storms.length)return 0;const v=SPEED*eff(s);let n=0;for(let d=d0;d<=w.len;d+=20){const a=along(w,d);if(stormAt(a.x,a.y,(d-d0)/v,0))n+=20}return n}
function umfahren(s){if(!S.storms.length||!moving(s)||s.to<0||s.lead)return false;const w0=wayOf(s),l0=stormLen(s,w0,s.dist);if(l0<40)return false;const a0=here(s),rv=riverAt(a0),a=rv?xy(PORT[rv.t]):a0;if(rv&&rv.t===s.to)return false;
 const v=SPEED*eff(s),m=new Uint8Array(NX*NY);for(let i=0;i<m.length;i++)if(free[i]){const[x,y]=xy(i);if(stormAt(x,y,Math.hypot(x-a[0],y-a[1])/v))m[i]=1}
 const e=PORT[s.to];let w=withRiver(-1,find(nearFree(a),e,a,xy(e),m),s.to);if(rv)w=measure([a0,...RIV[rv.t].slice(0,rv.i).reverse(),...w.p.slice(1)]);if(stormLen(s,w)>=l0*.7)return false;s.w=w;s.dist=0;s.um=1;return true}
const sailT=(w,spd,d0=0)=>{let t=0;for(let i=1;i<w.p.length;i++){const l=w.s[i]-Math.max(d0,w.s[i-1]);if(l>0)t+=l/(SPEED*spd*windF(Math.atan2(w.p[i][1]-w.p[i-1][1],w.p[i][0]-w.p[i-1][0]))*iceF(w.p[i][1]))}return t};
const etaW=(w,spd,d0)=>Math.max(1,Math.ceil(sailT(w,spd,d0))),eta=(a,b,spd,d0)=>etaW(way(a,b),spd,d0);
// Schiff liegt im Hafen (at), vor Anker (anchor) oder fährt; w ist ein freier Weg, sonst gilt from-to
const moving=s=>s.at<0&&!s.anchor,wayOf=s=>s.w||way(s.from,s.to);
const here=s=>{if(s.at>=0)return xy(PORT[s.at]);if(s.anchor)return s.anchor;const p=along(wayOf(s),s.dist);return[p.x,p.y]};
const plan=(s,d)=>{if(s.at>=0&&d.t>=0)return way(s.at,d.t);
 const a0=s.at<0?here(s):null,rv=a0&&riverAt(a0);
 if(rv){const r=RIV[rv.t];if(d.t===rv.t)return measure([a0,...r.slice(rv.i)]);const e=d.t>=0?PORT[d.t]:nearFree(d.p),w=withRiver(-1,find(PORT[rv.t],e,xy(PORT[rv.t]),d.t>=0?xy(e):isFree(d.p)?d.p:xy(e)),d.t>=0?d.t:-1);return measure([a0,...r.slice(0,rv.i).reverse(),...w.p.slice(1)])}const out=s.at>=0&&RIV[s.at]?s.at:-1,a=out>=0?xy(PORT[out]):here(s),e=d.t>=0?PORT[d.t]:nearFree(d.p);return withRiver(out,find(out>=0?PORT[out]:nearFree(a),e,a,d.t>=0?xy(e):isFree(d.p)?d.p:xy(e)),d.t>=0?d.t:-1)};
// Seeenge im Südwesten: Alles südlich davon ist gesperrt, bis das Logbuch gefunden ist oder du in ENGEAMT Städten Bürgermeister bist
const ENGEAMT=2,ENGEMSG=`Durchfahrt gesperrt: Erst als Bürgermeister von mindestens ${ENGEAMT} Städten lassen dich die Wächter der Seeenge passieren.`;
const engeZu=p=>{if(!p||S.logbook||(S.mayor?.length||0)>=ENGEAMT||p[0]>740||p[1]<1700)return false;const q=isFree(p)?p:xy(nearFree(p));return q[0]<700&&q[1]>=1940};
// Flusshäfen mit flacher Fahrrinne: Stadt → größter Laderaum der Schiffsart, die noch hinkommt. Weitere Städte (z. B. Hamburg 19, Bremen 20) einfach eintragen, alles andere richtet sich danach.
const FLUSS={5:60,21:60};
const tiefK=(k,t)=>!!FLUSS[t]&&KINDS[k??1][1]>FLUSS[t],flachK=t=>BASE.concat([5,6,7,8,9,10]).filter(k=>!tiefK(k,t));
const flachTxt=t=>flachK(t).map(k=>KINDS[k][0]).join(", ").replace(/, ([^,]*)$/," und $1");
// Erstes Schiff eines Verbands (deiner oder ein Händler mit Begleitung), das zu tief für die Stadt liegt, sonst null
const zuTief=(s,t)=>!FLUSS[t]?null:(s.esc?[s,...s.esc]:s.hold?members(s):[s]).find(m=>tiefK(m.k,t)&&!(m.id&&S.car?.tales?.runs?.S05?.ship===m.id))||null;
const tiefTxt=(s,t)=>{const m=zuTief(s,t);return m?`Der Fluss nach ${T[t][0]} ist zu flach für die ${m.name} (${KINDS[m.k][0]}). Dorthin kommen nur ${flachTxt(t)}.`:""};
const nahHafen=s=>{const q=here(s);let b=nearest(q);if(!zuTief(s,b))return b;let d=1e9;T.forEach((t,i)=>{const e=Math.hypot(t[1]-q[0],t[2]-q[1]);if(e<d&&!zuTief(s,i)){d=e;b=i}});return b};
// Route: Halte überspringen, die für den Verband zu flach sind. false = kein anderer Halt übrig
function routeTief(s){const r=s.route,n=r.stops.length;let c=0;while(c<n&&zuTief(s,r.stops[r.i].t)){const t=r.stops[r.i].t;if(!(r.tief||=[]).includes(t)){r.tief.push(t);say(tiefTxt(s,t)+" Die Route lässt den Halt aus.")}r.i=(r.i+1)%n;c++}
 if(c<n&&(s.at<0||r.stops[r.i].t!==s.at||!c))return true;s.oldRoute=r;s.route=null;say(`Die ${s.name} hält ihre Route an: Kein anderer Halt ist für sie tief genug.`);return false}
function order(s,d){if(s.lead||s.work||d.p&&!(d.t>=0)&&engeZu(d.p))return;if(s.at>=0&&stuck(s))return;if(short(s))d={t:nahHafen(s)};if(d.t>=0&&d.t!==s.at&&zuTief(s,d.t))return;s.lead=null;delete s.vor;if(s.at>=0&&d.t>=0)return depart(s,d.t);const w=plan(s,d);if(s.at>=0)s.from=s.at;s.w=w;s.at=-1;s.anchor=null;s.to=d.t>=0?d.t:-1;s.dist=0;windEv(s)}
function halt(s){s.anchor=here(s);s.w=null;s.to=-1;s.dist=0}
function depart(s,to){if(s.work||stuck(s)||s.at<0||s.at===to||zuTief(s,to))return;s.from=s.at;s.to=to;s.dist=0;s.at=-1;s.w=s.anchor=null;delete s.sl;delete s.um;if(s.route||s.k!=null&&!s.hold)umfahren(s);windEv(s)}
// Karriere: mit Rückenwind losgeschickt (wie die Anzeige beim Losschicken)
function windEv(s){if(!S.car||!S.ships.includes(s))return;const w=wayOf(s);if(w.len/(SPEED*s.spd)/(sailT(w,s.spd)||1)>1.1)ev("rueckenwind")}

/* Handel. x ist ein Schiff oder ein Kontor; gehandelt wird nur in der Stadt, in der x gerade liegt. */
// Rückgabe im selben Hafen zum selben Preis: m>0 gibt Gekauftes zurück, m<0 kauft Verkauftes zurück
// Zurückgegebene Ware (S.undo, Schlüssel Stadt:Ware:k/v): die nächsten so vielen Stück bringen kein Ansehen, keine Verdienste und keinen Aufgabenfortschritt.
// x.sl merkt den Einstand der hier verkauften Ware, damit er beim Zurückkaufen wieder stimmt.
const undoKey=(t,g,dir)=>t+":"+g+(dir>0?":k":":v");
function undoTrade(x,g,m,money){const t=x.at;if(!(t>=0)||banned(t)||!m)return false;const n=Math.abs(m);
 if(m>0){if(x.hold[g]<n)return false;const c=x.paid[g]/x.hold[g]*n;x.paid[g]-=c;x.hold[g]-=n;S.stock[t][g]+=n;postGold("Rückgabe",money)}
 else{if(S.gold<money||fits(x,g)<n||S.stock[t][g]<n)return false;const o=x.sl?.t===t?x.sl.g[g]:null;let c=money;if(o&&o[0]>=n){c=o[1]/o[0]*n;o[0]-=n;o[1]-=c}x.hold[g]+=n;x.paid[g]+=c;S.stock[t][g]-=n;postGold("Rückgabe",-money);S.turn-=money}
 if(!x.kon)flow(x,m>0?money:-money);const u=S.undo??={},k=undoKey(t,g,m);u[k]=(u[k]||0)+n;ev("rueckgabe",t,g);return true}
// Gewinn je Schiff: Einnahmen minus Einkauf, je Monat (30 Tage); pm = [Monat, dieser, letzter]
function flow(x,v){const m=Math.floor(S.t/30);if(!x.pm||x.pm[0]!==m)x.pm=[m,0,x.pm&&x.pm[0]===m-1?x.pm[1]:0];x.pm[1]+=v}
const shipPL=x=>{const m=Math.floor(S.t/30);return!x.pm?[0,0]:x.pm[0]===m?[x.pm[1],x.pm[2]]:x.pm[0]===m-1?[0,x.pm[1]]:[0,0]};
// Vorschau: was n Stück kosten oder bringen. Jedes Stück verschiebt den Preis, weil sich das Lager der Stadt ändert.
function tradeQuote(t,g,n,x){const s0=S.stock[t][g];let k=0,tot=0;try{if(n>0){const room=x.conv?sum(x.conv.map(v=>fits(v,g))):fits(x,g);while(k<n&&k<room&&S.stock[t][g]>=1&&tot+buyP(t,g)<=S.gold){tot+=Math.round(buyP(t,g)*capDeal(x));S.stock[t][g]--;k++}}
 else while(k<-n&&k<x.hold[g]){tot+=sellX(t,g,x);S.stock[t][g]++;k++}}finally{S.stock[t][g]=s0}return[k,tot]}
// „Max“: so viele Stück, wie Geld, Platz und Lager hergeben. Jedes Stück verschiebt den Kurs, darum kann das sehr teuer werden;
// die Anzeige zeigt den echten Durchschnitt über alle Stück (tradeQuote). Gibt die Stückzahl zurück.
function maxN(t,g,dir,x){if(!(t>=0)||!S.stock[t]||dir>0&&rathausSucht(t,g))return 0;const s0=S.stock[t][g],room=x.conv?sum(x.conv.map(v=>fits(v,g))):fits(x,g),have=x.conv?sum(x.conv.map(v=>v.hold[g])):x.hold[g];let k=0,tot=0;
 try{if(dir>0){while(k<room&&S.stock[t][g]>=1){const p=Math.round(buyP(t,g)*capDeal(x));if(tot+p>S.gold)break;tot+=p;S.stock[t][g]--;k++}}
  else k=have}finally{S.stock[t][g]=s0}return k}
/* Was das Rathaus einer Stadt sucht, gibt es dort nicht am Markt: Der Rat kauft selbst alles auf. Sonst kaufte man es nebenan und gäbe es gleich ab.
   Zählt für Aushänge und Aufträge (auch Großaufträge), Karriere, Geschichten, versiegelte Briefe, Aufgaben für zwei und Korn im Hungerwinter.
   Verkaufen und Zurückkaufen (undoTrade) geht weiter, und die Betriebe im Kontor holen ihre Zutaten auch weiter (zutatHol). */
function rathausSucht(t,g){
 if(S.offers.some(o=>o.type==="lief"&&o.g===g&&dest(o)===t)||S.jobs.some(o=>o.type==="lief"&&o.g===g&&dest(o)===t))return true;
 if(g===0&&S.hunger?.ts.includes(t))return true;
 const z=S.zwei?.o,c=S.car;if(z?.t===t&&z.need.some(x=>x[0]===g))return true;
 if(openLetters().some(i=>{const l=letterStep(i);return l&&l.t===t&&l.g===g&&l.left>0}))return true;
 if(!c||typeof CARM==="undefined")return false;
 for(const id in c.act||{})for(const x of CARM[id]?.go||[])if(x.k==="abgabe"&&x.t===t&&x.g===g&&(c.c[carKey(x)]||0)-(c.act[id].b[carKey(x)]||0)<x.x)return true;
 for(const[id,r]of Object.entries(c.tales?.runs||{})){const q=taleStep(id,r);if(q?.t===t&&q.cargo?.some(([w,n])=>w===g&&(r.paid[w]||0)<n))return true}
 return false}
const suchtRat=t=>t>=0?G.map((_,g)=>g).filter(g=>rathausSucht(t,g)):[];
// Wo es Ware g zuletzt am billigsten gab, ohne die Stadt t (nur bekannte Preise): [Stadt, Preis] oder null
function woKauf(g,t){let b=null;S.known.forEach((k,i)=>{if(i!==t&&k?.b?.[g]>0&&k.s?.[g]>=1&&!banned(i)&&(!b||k.b[g]<b[1])&&!rathausSucht(i,g))b=[i,k.b[g]]});return b}
function trade(x,g,n,ok=()=>true){const t=x.at;if(!(t>=0)||!S.stock[t]||banned(t)||n>0&&rathausSucht(t,g))return[0,0];let k=0,tot=0,c1=0,t1=0,r1=0;const cheap=n>0&&price(t,g)/G[g][1]<.8,uk=undoKey(t,g,n),old=S.undo?.[uk]||0;
 if(n>0)while(k<n&&fits(x,g)>0&&S.stock[t][g]>=1&&S.gold>=buyP(t,g)&&ok(buyP(t,g))){const p=Math.round(buyP(t,g)*capDeal(x));postGold(tradeSource(x),-p);x.paid[g]+=p;S.stock[t][g]--;x.hold[g]++;k++;tot+=p;if(!x.kon)flow(x,-p)}
 else while(k<-n&&x.hold[g]>0&&ok(sellP(t,g))){const p=sellX(t,g,x),c=x.paid[g]/x.hold[g],neu=k>=old;if(neu&&S.stock[t][g]<baseT(t,g)*.6){fame(t,G[g][1]/(S.rep[t]<50?1250:2500));merit(t,G[g][1]/1500)}postGold(tradeSource(x),p);S.turn+=p;if(!x.kon)flow(x,p);
  if(!MGR){const d=Math.floor(S.t);if(x.sl?.t!==t||x.kon&&x.sl.d!==d)x.sl={t,d,g:{}};const o=x.sl.g[g]??=[0,0];o[0]++;o[1]+=c}
  x.paid[g]-=c;S.stock[t][g]++;x.hold[g]--;k++;tot+=p-c;if(neu){t1+=p-c;r1+=p}}
 see(t);c1=Math.max(0,k-old);if(k&&old){if(old>k)S.undo[uk]=old-k;else delete S.undo[uk]}
 if(r1)custPay(t,x,r1);
 if(c1){houseTrade(t,g,c1);if(n<0)preisVerkauf(t,g);if(n>0){ev("kauf",t,g,c1);if(cheap)ev("guenstig",t,g,c1)}else{const w=Math.round(t1);ev("verkauf",t,g,c1);if(fairOn(t,g)){ev("messe",t,g,c1);if(t1>0)ev("messegewinn",t,g,w)}if(g===0&&S.hunger?.ts.includes(t))ev("hunger",t,0,c1);if(season()===3){ev("winter",t,g,c1);if(t1>0)ev("wintergewinn",t,g,w)}if(t1>0)ev("gewinn",t,g,w);if(ICY.includes(t))ev("eisverkauf",t,g,c1)}if(MGR)ev("verwalter",t,g,c1);else if(x.kon)ev("kontorhandel",t,g,c1)}return[k,tot]}
// Umladen zwischen Schiff und Kontor derselben Stadt; n > 0 bringt Ware ins Kontor
function shift(s,ko,g,n){
 if(s.conv){let done=0;for(const m of s.conv){done+=shift(m,ko,g,Math.sign(n)*(Math.abs(n)-done));if(done>=Math.abs(n))break}return done}
 if(s.at<0||s.at!==ko.at)return 0;const[a,b]=n>0?[s,ko]:[ko,s],m=Math.min(Math.abs(n),a.hold[g],fits(b,g));if(m<=0)return 0;
 const c=a.paid[g]/a.hold[g]*m;a.hold[g]-=m;a.paid[g]-=c;b.hold[g]+=m;b.paid[g]+=c;ev("umladen",s.at,g,m);return m}

/* Ansehen und Rang */
const fame=(t,x)=>{S.rep[t]=clamp(S.rep[t]+Math.min(10,x),0,100)};
// Bezahlte Gefälligkeiten werden mit wachsendem Vermögen teurer.
const patronScale=()=>1+Math.sqrt(Math.max(0,worth()-20000)/100000);
const patronCost=x=>Math.ceil(x*patronScale());
const civicLeft=t=>Math.max(0,10-(S.civic?.[t]?.earned||0));
function civicGain(t,x){
 S.civic??={};const p=S.civic[t]??={earned:0};
 const gain=Math.min(civicLeft(t),Math.max(0,x),100-S.rep[t]);
 fame(t,gain);p.earned+=gain;return gain
}
const giftPoints=(t,x)=>S.t<(S.civic?.[t]?.next??0)?0:Math.min(civicLeft(t),100-S.rep[t],Math.floor(10*x/(500*patronScale()))/10);
const houseRep=h=>h.rep??50;
// Gerüchte: h.gz = [[Tag, Stadt], …]. Je Handelshaus und je Badehaus höchstens GERMAX in GERZEIT Tagen, danach glaubt es keiner mehr
const GERMAX=2,GERZEIT=180,gerNeu=h=>(h.gz||[]).filter(x=>x[0]>S.t-GERZEIT),gerStadt=t=>S.houses.flatMap(gerNeu).filter(x=>x[1]===t);
function rumorTarget(){return S.houses.filter(h=>!h.ally&&houseRep(h)>0&&gerNeu(h).length<GERMAX).sort((a,b)=>b.w-a.w)[0]}
// Leer heißt: geht. Sonst, warum gerade niemand zuhört und wie lange noch
function rumorNo(t){const rest=a=>Math.max(1,Math.ceil(Math.min(...a.map(x=>x[0]))+GERZEIT-S.t)),a=gerStadt(t);
 if(a.length>=GERMAX)return`Hier wurde schon ${GERMAX}-mal getratscht, das glaubt gerade keiner mehr. Wieder in ${rest(a)} Tagen.`;
 if(rumorTarget())return"";const b=S.houses.filter(h=>!h.ally&&houseRep(h)>0).flatMap(gerNeu);return b.length?`Über alle Handelshäuser ist genug geredet. Wieder in ${rest(b)} Tagen.`:"Kein geeignetes Handelshaus."}

// Schiffe: bei jedem Rang so viele, wie Anzeige und Rechnung gut vertragen. Früher wuchs die Grenze mit dem Rang (4 + 2 je Stufe)
const FLOTTE=50,maxShips=()=>FLOTTE,maxKontor=()=>1+S.rank+ownMine().length;
const kontors=()=>S.kon.filter(Boolean);
// Vermögen: Geld minus Schulden plus Besitz zum Marktwert (Kauf ändert das Vermögen kaum). Verkauf bringt SELLF (30 % unter Marktwert).
const SELLF=.7,shipMarket=s=>Math.round(shipPrice(s.k,s.q||0)*(.5+.5*Math.min(100,s.hp??100)/100))+armVal(s),kontorMarket=k=>KONTOR+Math.max(0,k.cap-LAG0)/LAGUP*2*STOREUP+sum(k.biz.map((n,g)=>n*bizCost(g)));
const worth=()=>S.gold+lohnOffen()-S.debt+ownWorth()+sum((S.orders||[]).map(o=>shipPrice(o.s.k,o.s.q||0)))+sum(S.ships.map(s=>shipMarket(s)+sum(s.hold.map((n,g)=>n*G[g][1]))))+sum(kontors().map(k=>kontorMarket(k)+sum(k.hold.map((n,g)=>n*G[g][1]))+sum((k.arms||[]).map((n,i)=>n*WPN[i][1]))))+sum(S.homes.map(a=>sum(a.map((n,i)=>n*HOUSE[i][1]))));
const nextRank=()=>RANKS[S.rank+1];
const rankDays=()=>30*(S.rank+2),rankLeft=()=>Math.max(0,rankDays()-(Math.floor(S.t)-S.rankSince));
function checkRank(){const nx=nextRank();
 if(!nx||rankLeft()>0||worth()<nx[1]||S.rep[HOME]<nx[2]||(S.jokers||0)<rankBriefe(nx))return false;
 S.rank++;S.rankSince=Math.floor(S.t);if(rankBriefe(nx))S.jokers-=rankBriefe(nx);
 say(`Der Rat von ${T[HOME][0]} ernennt dich zum ${RANKZUM[S.rank]||RANKS[S.rank][0]}. Du darfst jetzt ${maxKontor()} Kontore haben.${RANKPAY[S.rank]?` Rangsold ${RANKPAY[S.rank]} Taler am Tag, Sundzoll ${(S.rank-7)*10} % billiger. ${rankBriefe(nx)} Meisterbriefe gehen an die Zunft.`:""}`);return true}

// Konvoi: im selben Hafen oder auf See dicht beieinander
const closeTo=(s,L)=>s.at<0&&L.at<0&&Math.hypot(here(s)[0]-here(L)[0],here(s)[1]-here(L)[1])<40;
function joinConv(s,L){if(convWhy(L))return false;if(s.lead||s.work||L.work||s===L||L.lead||flock(s).length)return false;if(L.at<0&&L.to>=0&&zuTief(s,L.to))return false;if(!(s.at>=0&&L.at===s.at)&&!closeTo(s,L))return false;const sea=s.at<0;s.lead=L.id;if(s.route)s.oldRoute=s.route;s.route=null;s.chase=null;
 if(s.at<0)Object.assign(s,{at:L.at,from:L.from,to:L.to,w:L.w,anchor:L.anchor,dist:L.dist});ev("konvoi");if(sea)ev("seekonvoi");return true}
// Konvoi als ein Lager: kaufen füllt das Schiff mit dem meisten Platz, verkaufen nimmt vom vollsten
function tradeConv(sh,g,n){let k=0,tot=0;for(let i=0;i<Math.abs(n);i++){const v=n>0?sh.filter(x=>fits(x,g)>0).sort((a,b)=>space(b)-space(a))[0]:sh.filter(x=>x.hold[g]>0).sort((a,b)=>b.hold[g]-a.hold[g])[0];if(!v)break;const[a,b]=trade(v,g,n>0?1:-1);if(!a)break;k+=a;tot+=b}if(k&&n>0)ev("konvoikauf",null,g,k);return[k,tot]}
function undoConv(sh,g,m,money){const per=money/Math.abs(m);let d=0;for(let i=0;i<Math.abs(m);i++){const v=m>0?sh.filter(x=>x.hold[g]>0).sort((a,b)=>b.hold[g]-a.hold[g])[0]:sh.filter(x=>fits(x,g)>0).sort((a,b)=>space(b)-space(a))[0];if(!v||!undoTrade(v,g,Math.sign(m),Math.round(per)))break;d++}return d>0}
/* Meisterwerk der Werft: Veredelung mit Waren, je mehr Wagnis, desto mehr Gewinn und Gefahr */
// Rezept: Name, Merkmal, Waren [[Ware, Menge]], Lohn des Meisters, Beschreibung
const REFIT_FEES=[2000,5000,12000,30000,75000];
// Alte Spielstände kennen nur Gütepunkte. Vier Punkte entsprechen dem Wagnis „Sicher“.
const refitStep=(s,tr)=>Math.min(5,1+(s.mastery?.[tr]??Math.ceil(Math.max(0,s.up?.[tr]||0)/4)));
const refitFee=(s,i)=>REFIT_FEES[refitStep(s,REFIT[i][1])-1];
const REFIT=[["Wachssegel","spd",[[32,15],[33,6]],"Segeltuch, mit Wachs getränkt: fängt jeden Hauch."],["Doppelrumpf","hull",[[1,40],[17,10]],"Eine zweite Haut aus Eichenplanken, mit Pech gedichtet."],
 ["Zwischendeck","cap",[[1,25],[15,5]],"Ein zweites Deck schafft Platz für Fracht."],["Geschützdeck","arm",[[1,30],[5,10]],"Verstärkte Planken und Pforten: je 10 Punkte ein Waffenplatz mehr auf jeder Seite, bis zum Höchsten des Schiffs."],["Rumpfverbreiterung","cap",[[1,40],[5,10],[17,8]],"Breitere Spanten schaffen mehr Laderaum."]];
// Wagnis: Name, Erfolgschance, Gewinn an Güte, Verlust bei Fehlschlag
const RISK=[["Sacht",.9,2,0],["Sicher",.75,4,1],["Mutig",.45,10,3],["Kühn",.25,18,6],["Toll",.1,30,10],["Irre",.04,50,15]];
const refitGain=r=>r[2];
/* Höchste Güte nach Vermögen [ab Vermögen, Güte]. Über GUETEFLAG kommen nur FLAGMAX Schiffe zugleich, laufende Versuche zählen mit (s.work.max).
   Ein einzelner Wert geht immer nur bis 100 Punkte, mehr Güte heißt also: mehrere Werte gut. Sinkt das Vermögen, behält ein Schiff seine Güte */
const GUETEW=[[0,200],[2e7,250],[4e7,275],[1e8,300]],GUETEFLAG=275,FLAGMAX=5;
const flagN=s=>S.ships.filter(o=>o!==s&&(grade(o)>GUETEFLAG||o.work?.max>GUETEFLAG)).length;
function guteMax(s){const w=worth(),m=GUETEW.filter(x=>w>=x[0]).at(-1)?.[1]??200;return m>GUETEFLAG&&grade(s)<=GUETEFLAG&&flagN(s)>=FLAGMAX?GUETEFLAG:m}
const guteNext=()=>{const w=worth();return GUETEW.find(x=>w<x[0])};
const wertRoh=(s,tr)=>(s.tr===tr?s.q||0:0)+(s.up?.[tr]||0);
// Was ein gelungener Versuch wirklich bringt: höchstens bis zur Obergrenze des Schiffs und bis 100 Punkte je Wert
const refitPlus=(s,i,r,max=guteMax(s))=>Math.max(0,Math.min(refitGain(RISK[r]),max-grade(s),100-wertRoh(s,REFIT[i][1])));
// Was fürs Meisterwerk fehlt, kauft die Werft auf dem Markt dazu, mit 15 % Aufschlag wie bei jedem Bau: [[Ware, nötig, eigenes, Zukauf]]
const refitMat=(s,need)=>{const k=S.kon[s.at];return need.map(([g,n])=>{const own=Math.min(n,s.hold[g]+(k?k.hold[g]:0));return[g,n,own,n-own]})};
const refitKauf=(s,need)=>s.at<0?0:Math.round(sum(refitMat(s,need).map(([g,,,z])=>z*price(s.at,g)*1.15)));
const refitLeer=(s,need)=>s.at<0?[]:refitMat(s,need).filter(([g,,,z])=>z>Math.floor(S.stock[s.at][g])).map(([g,,,z])=>[g,z-Math.floor(S.stock[s.at][g])]);
function useStuff(s,need){for(const[g,,,z]of refitMat(s,need))S.stock[s.at][g]=Math.max(0,S.stock[s.at][g]-z);const k=S.kon[s.at];for(const[g,n]of need){let m=n;const take=x=>{const u=Math.min(m,x.hold[g]);if(u){x.paid[g]-=x.paid[g]/x.hold[g]*u;x.hold[g]-=u;m-=u}};take(s);if(m&&k)take(k)}}
// Meisterbrief: Joker für schwere Aufträge, schützt bei einem Fehlschlag vor dem Güteverlust
function upgradeShip(s,i,r,joker=false){const F=REFIT[i],fee=refitFee(s,i)+refitKauf(s,REFIT[i][2]);const max=guteMax(s),zu=refitPlus(s,i,r,max);if(!zu||foreign(s.k)&&F[1]==="arm"&&slotMax(s)>=slotTop(s.k)||s.at<0||s.work||s.route||s.lead||flock(s).length||refitLeer(s,F[2]).length||S.gold<fee||(joker&&!S.jokers))return null;useStuff(s,F[2]);postGold("Werft",-fee);
 const end=Math.floor(S.t)+refitDays(r,s.at);s.work={w:"r",i,r,j:joker,b:Math.floor(S.t),end,max:grade(s)+zu>GUETEFLAG?max:Math.min(max,GUETEFLAG)};const x=`Der Meister beginnt mit ${F[0]} an der ${s.name}. Fertig am ${dstr(end)}, bis dahin bleibt das Schiff in der Werft.`;say(x);return{start:true,text:x}}
function refitRoll(s,i,r,joker,max){const F=REFIT[i],Rk=RISK[r];s.up??={};const tr=F[1],step=refitStep(s,tr);s.mastery??={};s.mastery[tr]=step-1;if(joker&&!S.jokers)joker=false;const g0=grade(s);ev("werkversuch",null,i);if(joker)ev("brief");
 if(R()<Rk[1]){ev("meisterwerk",null,i);s.mastery[tr]=step;const g=refitPlus(s,i,r,max);s.up[tr]=(s.up[tr]||0)+g;refit(s);const x=`Meisterwerk! ${F[0]} an der ${s.name} ist gelungen: Güte ${g0} → ${grade(s)}.`;finMsg(x);return{ok:true,text:x}}
 let x;if(!Rk[3])x=`${F[0]} ist misslungen. Die Waren sind verbraucht, das Schiff bleibt, wie es war.`;
 else if(joker){S.jokers--;x=`${F[0]} ist misslungen, aber der Meisterbrief bewahrt die ${s.name} vor Schaden.`}
 else{s.up[tr]=(s.up[tr]||0)-Rk[3];if(plus(s)<=-50)s.up[tr]+=-50-plus(s);x=`${F[0]} ist misslungen. Die ${s.name} verliert an Güte: ${g0} → ${grade(s)}.`}
 refit(s);finMsg(x);return{ok:false,text:x}}
const award=why=>{S.jokers=(S.jokers||0)+1;say(`Die Zunft der Schiffbauer schickt dir einen Meisterbrief: ${why}.`)};
/* Werft und Schenke */
// Werftangebot: wechselnde Schiffe mit Bonus, kleine Städte bauen nur kleine Schiffe
// Neu gebaut werden nur fünf Grundtypen. Die übrigen entstehen durch Umbau: man gewinnt etwas und gibt dafür etwas her.
const BASE=[0,1,2,3,4];
const UMBAU={0:[[1,"Größer: mehr Laderaum und Waffenplätze, etwas langsamer"],[6,"Kaperjolle: sehr schnell und wehrhaft, dafür kaum Laderaum"],[5,"Ewer: mehr Laderaum, aber langsamer und fast ohne Waffen"]],
 1:[[2,"Größer: viel mehr Laderaum, aber langsamer"],[8,"Orlogkogge: Kriegsschiff mit starkem Rumpf, dafür weniger Laderaum"]],
 2:[[3,"Größer und schneller, braucht mehr Mannschaft"],[7,"Hulk: riesiger Laderaum, dafür sehr träge und fast wehrlos"],[10,"Kriegsholk: das stärkste Kriegsschiff, dafür wenig Laderaum"]],
 3:[[4,"Größer: gewaltiger Laderaum und dicker Rumpf, aber langsam"],[9,"Windläufer: noch schneller, dafür weniger Laderaum"]],
 5:[[0,"Zurück zur Schnigge"]],6:[[0,"Zurück zur Schnigge"]],7:[[2,"Zurück zum Holk"]],8:[[1,"Zurück zur Kogge"]],9:[[3,"Zurück zum Kraweel"]],10:[[2,"Zurück zum Holk"]]};
const umbauMat=(s,k)=>shipMat(k).map(([g,n],i)=>[g,Math.max(0,n-shipMat(s.k)[i][1])]);
const umbauWage=(s,k)=>Math.round((Math.max(0,shipPrice(k,s.q)-shipPrice(s.k,s.q))*.6+KINDS[k][3]*.15)/50)*50,umbauCost=(s,k)=>umbauWage(s,k)+ausNach(s,k)+(s.at>=0?matBuy(s.at,umbauMat(s,k)):0);
function umbauWhy(s,k){const K=KINDS[k];if(s.at<0)return"Nur im Hafen.";if(tiefK(k,s.at))return"Der Fluss ist hier zu flach dafür.";if(s.work)return"Das Schiff ist schon in der Werft.";if(s.lead||flock(s).length)return"Erst den Konvoi auflösen.";if(s.route)return"Erst die Route beenden.";if(S.rank<K[8])return`Erst ab Rang ${RANKS[K[8]][0]}.`;
 if(slotsUsed(s)>slotMax(s,k))return`Erst Waffen abbauen: nur ${slotMax(s,k)} Waffenplätze.`;const cap=Math.round(wCap(s,k));if(load(s)>cap-armRoom(s)-s.crew/10)return"Erst Ladung löschen, sie passt nicht in den neuen Laderaum.";
 {const m=matText(s.at,umbauMat(s,k));if(m)return`Es fehlen Baustoffe: ${m}.`}if(S.gold<umbauCost(s,k))return"Zu wenig Geld.";return""}
function umbau(s,k){if(!(UMBAU[s.k]||[]).some(o=>o[0]===k)||umbauWhy(s,k))return false;const end=Math.floor(S.t)+umbauDays(s,k);postGold("Werft",-(umbauCost(s,k)));matTake(s.at,umbauMat(s,k));s.work={w:"u",k,b:Math.floor(S.t),end};ev("umbau",s.at,k);
 say(`Die Werft beginnt den Umbau der ${s.name} ${kZur(k)} ${KINDS[k][0]}. Fertig am ${dstr(end)}.`);return true}
function doUmbau(s,k){s.k=k;refit(s);s.val=Math.round(shipPrice(k,s.q)*.6);s.crew=Math.min(s.crew,KINDS[k][6]);s.hp=100;
 finMsg(`Die Werft hat die ${s.name} umgebaut, sie ist jetzt ${kEin(k)} ${KINDS[k][0]}.`);return true}
// Ausbau ohne Risiko: nächste Stufe, warum es nicht geht, beginnen, fertig
function ausWhy(s){const i=s.aus||0;if(i>=AUSBAU.length)return"Voll ausgebaut.";if(s.at<0||!built(s.at,"werft"))return"Nur in einem Hafen mit Werft.";if(s.work)return"Das Schiff ist schon in der Werft.";if(s.lead||flock(s).length)return"Erst den Konvoi auflösen.";if(s.route)return"Erst die Route beenden.";if(S.gold<ausKost(s.k,i))return`Dir fehlen ${ausKost(s.k,i)-Math.floor(S.gold)} Taler.`;return""}
const ausDays=(i,t)=>werftT(t,AUSBAU[i][3]);
function ausbau(s){if(ausWhy(s))return false;const i=s.aus||0,end=Math.floor(S.t)+ausDays(i,s.at);postGold("Werft",-ausKost(s.k,i));s.work={w:"a",b:Math.floor(S.t),end};say(`Die Werft beginnt mit dem Ausbau der ${s.name}: ${AUSBAU[i][0]}. Fertig am ${dstr(end)}.`);return true}
function doAusbau(s){const i=s.aus||0;s.aus=Math.min(AUSBAU.length,i+1);refit(s);finMsg(`Der Ausbau der ${s.name} ist fertig: ${AUSBAU[i][0]}, Stufe ${s.aus} von ${AUSBAU.length}.`)}
function stockYard(t){const big=S.pop[t]>=4500,ks=[...BASE,...(FLUSS[t]?[5]:[])].filter(k=>(big||KINDS[k][3]<=9000)&&!tiefK(k,t));S.yard[t]=Array.from({length:3},()=>({id:S.nid++,k:pick(ks),q:yardQ(t),tr:rollTr(),f:R()<.4?Math.round((.85+R()*.12)*100)/100:1}))}
/* Werftangebot: bis Güte 105 immer mindestens 5 % billiger als der Neubau nach Liste. Darüber Aufschlag für Güte (Tempo die Hälfte,
   es wirkt nur zur Hälfte) und manchmal Nachlass (o.f), nie teurer als ein größeres Schiff, das alles mindestens genauso gut kann,
   und immer billiger, als neu zu bauen und selbst zu verbessern (diyCost).
   Ab Güte 125 zusätzlich ein Meisterbrief */
const offerShip=o=>{const K=KINDS[o.k],b=x=>o.tr===x?o.q||0:0;return{cap:Math.round(K[1]*(1+b("cap")/100)),spd:K[2]*(1+b("spd")/TEMPOT),hull:K[9]*(1+b("hull")/100),arm:K[7]}};
const offerTop=(t,o)=>{const a=offerShip(o);return Math.min(...BASE.filter(k=>k!==o.k&&!tiefK(k,t)&&KINDS[k][1]>=a.cap&&KINDS[k][2]>=a.spd&&KINDS[k][7]>=a.arm&&KINDS[k][9]>=a.hull*.9).map(k=>buildCost(t,k)))};
const offerPrem=o=>o.tr==="spd"?1+(qPrem(o.q)-1)/2:qPrem(o.q);
// Was es im Schnitt kostet, ein Merkmal selbst um q Punkte zu verbessern (Lohn, Waren, Fehlschläge, bestes Wagnis je Schritt)
const DIY={};
function diyCost(tr,q){if(!(q>0))return 0;if(DIY[tr+q])return DIY[tr+q];const w=Math.min(...REFIT.filter(r=>r[1]===tr).map(r=>sum(r[2].map(([g,n])=>G[g][1]*n)))),o=20,V=Array.from({length:6},()=>Array(q+o).fill(0));
 for(let z=0;z<300;z++)for(let m=0;m<6;m++)for(let g=-o;g<q;g++){const fee=REFIT_FEES[Math.min(5,1+m)-1]+w;V[m][g+o]=Math.min(...RISK.map(([,p,a,l])=>fee+p*(g+a>=q?0:V[Math.min(5,m+1)][g+a+o])+(1-p)*V[m][Math.max(-o,g-l)+o]))}
 return DIY[tr+q]=Math.round(V[0][o])}
function offerCost(t,o){const ab=x=>Math.max(50,Math.floor(x/50)*50),f=o.f||1;if((o.q||0)<=5)return ab(buildCost(t,o.k)*Math.min(f,.95));
 return Math.min(Math.round(buildCost(t,o.k,o.q)*offerPrem(o)*f/50)*50,ab(offerTop(t,o)*.95),ab(buildCost(t,o.k)+diyCost(o.tr,o.q)*.85))}
function offerWhy(t,o){const w=buildWhy(t,o.k,o.q);if(w&&w!=="Zu wenig Geld.")return w;if(S.gold<offerCost(t,o))return"Zu wenig Geld.";if(o.q>=QBRIEF&&!(S.jokers>0))return`Ab Güte ${100+QBRIEF} verlangt die Werft einen Meisterbrief.`;return""}
function buyOffer(t,id){const o=(S.yard[t]||[]).find(x=>x.id===id);if(!o||offerWhy(t,o))return null;const n=buyShip(t,o.k,o.q,o.tr,offerCost(t,o));if(n){S.yard[t]=S.yard[t].filter(x=>x!==o);if(o.q>=QBRIEF)S.jokers--}return n}
function buyShip(t,k,q=0,tr="cap",cost){const K=KINDS[k];if(!K)return null;const w=buildWhy(t,k,q);if(w&&!(cost!=null&&w==="Zu wenig Geld."&&S.gold>=cost))return null;const c=cost??buildCost(t,k,q);postGold("Schiffbau",-(c));matTake(t,shipMat(k));if(foreign(k))S.jokers-=foreignBriefs(k);const n=newShip(k,t,q,tr),end=Math.floor(S.t)+bauDays(t,k,q);S.orders.push({s:n,t,b:Math.floor(S.t),end});ev("bestellt",t);say(`In ${T[t][0]} wird der Kiel für die ${n.name} (${K[0]}) gelegt. Stapellauf am ${dstr(end)}.`);return n}
/* Werftarbeit braucht Zeit: Neubau je nach Preis sehr lange, Umbau und Meisterwerk Wochen. Solange liegt das Schiff fest. */
/* Fremde Bauweise: [12] Lerntage (Schiff liegt so lange in der Werft), [14] Bautage, [15] Meisterbriefe je Neubau. Nur Werftstufe 3, je Werft ein fremder Neubau. */
const foreignBriefs=k=>foreign(k)?KINDS[k][15]||2:0;
const newDays=(k,q=0)=>foreign(k)?KINDS[k][14]||2*newDays(KINDS[k][11],q):Math.round(15+shipPrice(k,q)/120),bauDays=(t,k,q=0)=>werftT(t,newDays(k,q)),umbauDays=(s,k)=>werftT(s.at,Math.max(14,Math.round(10+umbauWage(s,k)/150))),refitDays=(r,t)=>werftT(t,14+r*6);
const fleetFull=()=>S.ships.length+S.orders.length>=maxShips();
function yardWork(){const n0=DONE.length;yardFertig();FERTIG.push(...DONE.slice(n0))}
function yardFertig(){
 for(const [k,p] of Object.entries(S.rigs||{})){
  if(foreign(+k)&&p.end<=S.t&&!p.told){p.told=true;finMsg(`Die Werft in ${T[p.t][0]} hat die Pläne für „${KINDS[k][0]}“ fertiggestellt. Neubau und normale Reparaturen sind nun in allen Werften möglich.`)}
 }
 S.orders=S.orders.filter(o=>{if(o.end>S.t)return true;o.s.at=o.t;S.ships.push(o.s);finMsg(`Die ${o.s.name} (${KINDS[o.s.k][0]}) läuft in ${T[o.t][0]} vom Stapel und liegt dort im Hafen, mit Mannschaft an Bord.`);return false});
 for(const s of S.ships)if(s.work&&s.work.w!=="x"&&s.work.end<=S.t){const w=s.work;delete s.work;if(w.w==="repair"){s.hp=Math.min(100,s.hp+w.points);ev("ausbessern",s.at);if(!w.quiet)finMsg(w.conv?`Der Konvoi der ${s.name} ist repariert: ${w.conv} Schiffe sind wieder einsatzbereit.`:`${s.name} ist repariert und wieder einsatzbereit.`)}else if(w.w==="f"){if(s.route&&s.at>=0)depart(s,w.to)}else if(w.w==="u")doUmbau(s,w.k);else if(w.w==="a")doAusbau(s);else if(w.w==="lern")finMsg(`Der Werftmeister gibt die ${s.name} zurück. Sie kann wieder auslaufen.`);else refitRoll(s,w.i,w.r,w.j,w.max)}}
const shipSale=(s,ohne=false)=>Math.round((shipMarket(s)-(ohne?armVal(s):0))*SELLF);
// Warum das Schiff gerade nicht zu verkaufen ist, "" wenn es geht. ohne: Waffen vorher ins eigene Kontor der Stadt
const sellWhy=(s,ohne=false)=>s.at<0?"Verkaufen geht nur im Hafen.":s.work?"Das Schiff liegt noch in der Werft.":s.route?"Erst die Route beenden.":flock(s).length?"Es führt einen Konvoi. Erst den Konvoi auflösen.":S.ships.length<2?"Dein letztes Schiff bleibt bei dir.":ohne&&!S.kon[s.at]?`Die Waffen behalten geht nur mit eigenem Kontor in ${T[s.at][0]}.`:"";
// Ladung geht beim Verkauf mit: der Käufer zahlt vier Fünftel vom Marktpreis
const ladWert=s=>s.at<0?0:Math.round(sum(s.hold.map((n,g)=>n>=1?tradeQuote(s.at,g,-Math.floor(n),s)[1]:0))*(banned(s.at)?HEHLER:.8));
/* Ganze Ladung in einem Zug verkaufen, in jeder Stadt. Wer dort geächtet ist, wird sie nur beim Hehler los: HEHLER vom Marktpreis */
const HEHLER=.6,ladWeg=s=>s.at<0||s.away?0:Math.round(sum(s.hold.map((n,g)=>n>=1?tradeQuote(s.at,g,-Math.floor(n),s)[1]:0))*(banned(s.at)?HEHLER:1));
function ladVerkauf(s){const t=s.at,geld=ladWeg(s);if(!geld)return 0;const g0=S.gold;if(!banned(t))s.hold.forEach((n,g)=>{if(n>=1)trade(s,g,-Math.floor(n))});else{postGold(tradeSource(s),geld);s.hold.forEach((n,g)=>{const k=Math.floor(n);if(k<1)return;s.paid[g]*=(n-k)/n;s.hold[g]-=k;S.stock[t][g]+=k})}
 const e=Math.round(S.gold-g0);say(`Die Ladung der ${s.name} ist in ${T[t][0]} verkauft${banned(t)?", beim Hehler":""}: ${f0(e)} Taler.`);return e}
function sellShip(s,ohne=false){if(sellWhy(s,ohne))return false;const lw=ladWert(s);postGold("Schiffsverkauf",shipSale(s,ohne));if(lw){postGold("Schiffsverkauf",lw);s.hold.forEach((n,g)=>{S.stock[s.at][g]+=Math.floor(n)})}s.lead=null;if(ohne){const k=S.kon[s.at];k.arms??=WPN.map(()=>0);s.arms.forEach((n,i)=>k.arms[i]=(k.arms[i]||0)+n)}const leute=s.crew;ashore(s);S.ships.splice(S.ships.indexOf(s),1);jobsWeg(s);ev("schiffverkauf",s.at);say(`Die ${s.name} ist verkauft${lw?` samt Ladung (${f0(lw)} Taler dafür)`:""}${ohne?", ihre Waffen liegen in deinem Kontor":""}.${leute?` ${leute} Mann sind abgemustert und kosten keine Heuer mehr.`:""}`);return true}
// Reparieren: Heimatstadt am billigsten, mit Kontor billiger, fremde Stadt 20 % teurer
const yardF=t=>t===HOME?.6:t>=0&&S.kon[t]?.75:1.2;
const fixPer=s=>KINDS[s.k][3]/260*(s.at>=0&&has(s.at,1)?.7:1)*yardF(s.at),fixCost=s=>Math.ceil((100-s.hp)*fixPer(s));
// Reparieren von Hand immer ganz (repair), nur auf Routen automatisch so weit, wie Geld und Ware reichen
// Reparieren braucht Holz und Eisen: erst aus Schiff und Kontor, sonst vom Markt der Stadt
const repMat=(s,p)=>[[1,Math.ceil(p*KINDS[s.k][1]/450)],[5,Math.ceil(p*KINDS[s.k][1]/1400)]];
const repOwn=(s,g)=>s.hold[g]+(S.kon[s.at]?.hold[g]||0),repHave=(s,g)=>repOwn(s,g)+Math.floor(S.stock[s.at]?.[g]||0);
const repMax=s=>{let p=Math.ceil(100-s.hp);while(p>0&&repMat(s,p).some(([g,n])=>repHave(s,g)<n))p--;return p};
const repCost=(s,p)=>Math.ceil(p*fixPer(s))+Math.round(sum(repMat(s,p).map(([g,n])=>Math.max(0,n-repOwn(s,g))*buyP(s.at,g))));
function repWhy(s){if(s.route)return"Für manuelle Reparaturen erst die Route beenden.";if(s.work)return"Das Schiff liegt bereits in der Werft.";if(s.at<0)return"Nur im Hafen.";if(s.hp>=100)return"";const c=convCost([s]);return S.gold<c?`Zu wenig Geld: ${f0(c)} Taler nötig.`:""}
function useRep(s,p){const k=S.kon[s.at];for(const[g,n]of repMat(s,p)){let m=n;for(const x of[s,k].filter(Boolean)){const u=Math.min(m,x.hold[g]);if(u){x.paid[g]-=x.paid[g]/x.hold[g]*u;x.hold[g]-=u;m-=u}}S.stock[s.at][g]=Math.max(0,S.stock[s.at][g]-m)}}
function repair(s,automatic=false){if(s.work||s.at<0||s.hp>=100||!automatic&&repWhy(s))return false;let p=Math.ceil(100-s.hp);if(automatic){p=Math.min(p,repMax(s));while(p>0&&repCost(s,p)>S.gold)p--}if(p<1)return false;const own=S.car&&repMat(s,p).every(([g,n])=>s.hold[g]+(S.kon[s.at]?.hold[g]||0)>=n);postGold("Werft",-(automatic?repCost(s,p):convCost([s])));useRep(s,p);
 if(automatic){s.hp=Math.min(100,s.hp+p);ev("ausbessern",s.at)}
 else s.work={w:"repair",b:S.t,end:S.t+repairDays(s,p),points:p};
 if(own)ev("eigenholz",s.at);return true}
// Ganzer Konvoi auf einmal in die Werft: belegt keinen Neubauplatz und bleibt, bis der Schaden aller Schiffe zusammen behoben ist
function convFix(s){const L=s.lead&&S.ships.find(x=>x.id===s.lead)||s;return members(L).filter(m=>m.at===L.at&&m.at>=0&&m.hp<100&&!m.work)}
const convDays=ms=>werftT(ms[0].at,Math.max(1,...ms.map(repairFactor))*Math.ceil(sum(ms.map(m=>Math.ceil(100-m.hp)))/FIXDAY));
// Baustoffe für alle zusammen: erst aus den Schiffen, dann Kontor, dann Markt. Was auch der Markt nicht hat, holt die Werft von auswärts zum doppelten Preis (fern)
function convMat(ms){const t=ms[0].at;return[1,5].map(g=>{let n=0,own=0;for(const m of ms){const q=repMat(m,Math.ceil(100-m.hp)).find(x=>x[0]===g)[1];n+=q;own+=Math.min(q,m.hold[g])}own+=Math.min(n-own,S.kon[t]?.hold[g]||0);const kauf=Math.ceil(n-own),fern=Math.max(0,kauf-Math.floor(S.stock[t][g]));return{g,n,kauf,fern,p:(kauf+fern)*buyP(t,g)}})}
const convCost=ms=>ms.length?Math.round(sum(ms.map(m=>Math.ceil(Math.ceil(100-m.hp)*fixPer(m))))+sum(convMat(ms).map(x=>x.p))):0;
function convRepWhy(s){const ms=convFix(s),L=s.lead&&S.ships.find(x=>x.id===s.lead)||s;if(ms.length<2)return"Im Konvoi braucht höchstens ein Schiff die Werft.";if(L.route)return"Erst die Route beenden.";
 if(S.gold<convCost(ms))return`Zu wenig Geld: ${f0(convCost(ms))} Taler nötig.`;return""}
function repairConvoy(s){if(convRepWhy(s))return false;const ms=convFix(s),end=S.t+convDays(ms),L=s.lead&&S.ships.find(x=>x.id===s.lead)||s;postGold("Werft",-convCost(ms));
 ms.forEach((m,i)=>{const p=Math.ceil(100-m.hp);useRep(m,p);m.work={w:"repair",b:S.t,end,points:p,quiet:i>0,conv:i?0:ms.length}});ev("ausbessern",L.at);
 say(`Der Konvoi der ${L.name} geht mit ${ms.length} Schiffen in die Werft. Fertig am ${dstr(end)}.`);return true}
// So viele Entermesser gehen noch an Bord: Leute ohne Messer, Geld, Platz
const kMehr=s=>{const k=s.knives||0;return Math.max(0,Math.min(s.crew-k,Math.floor(S.gold/KNIFEP),Math.floor(space(s))*10+(10-k%10)%10))};
function knives(s,n){if(s.at<0)return 0;s.knives??=0;const m=n>0?Math.min(n,kMehr(s)):Math.max(n,-s.knives);if(!m)return 0;if(m>0)ev("messer",s.at,null,m);s.knives+=m;postGold("Waffen",-(m>0?m*KNIFEP:Math.round(m*KNIFEP*.5)));return m}
const handMoney=()=>taleDone("S32")?10:HIRE;
function hire(s,n){if(s.at<0)return 0;const max=KINDS[s.k][6],m=n>0?Math.min(n,Math.max(0,Math.floor(space(s)*10+1e-6)),max-s.crew,Math.floor(S.sail[s.at]),Math.floor(S.gold/handMoney())):Math.max(n,-s.crew);if(!m)return 0;s.crew+=m;if(m>0){postGold("Personal",-(m*handMoney()));S.sail[s.at]-=m;ev("matrosen",s.at,null,m)}else S.sail[s.at]-=m;return m}
// Alle Schiffe in der Stadt t auf Mindestmannschaft: Liste derer, denen Leute fehlen, und das Auffüllen in einem Zug
const minFehlt=t=>S.ships.filter(s=>s.at===t&&!s.away&&short(s));
function hireMin(t){let n=0;for(const s of minFehlt(t).sort((a,b)=>minCrew(a)-a.crew-minCrew(b)+b.crew))n+=hire(s,minCrew(s)-s.crew);return n}
/* Waffenschmiede: Waffen in Auftrag geben, sie landen im Kontor. Eisen und Holz kommen aus dem Kontor, was fehlt, kauft der Schmied auf dem Markt. */
// Was der Schmied selbst auf dem Markt kauft, kostet 25 % Aufschlag
const FORGEUP=1.25,konArms=(k,w)=>k?.arms?.[w]||0;
const forgeNeed=(w,n)=>[[5,(2+WPN[w][2])*n],[1,n*2]],forgeWage=(w,n)=>Math.round(WPN[w][1]*.5*n),forgeDays=(w,n)=>Math.ceil(2+n*(1+WPN[w][2]/4));
const forgeBuy=(t,w,n)=>forgeNeed(w,n).map(([g,m])=>[g,m,Math.min(m,S.kon[t]?.hold[g]||0)]);
const forgeCost=(t,w,n)=>Math.round(fearArm()*(forgeWage(w,n)+Math.round(sum(forgeBuy(t,w,n).map(([g,m,o])=>(m-o)*buyP(t,g)*FORGEUP)))));
function forgeWhy(t,w,n){const k=S.kon[t];if(!(n>0))return"Wähle eine Menge.";if(banned(t))return"Hier bist du geächtet.";if(!k)return"Nur mit eigenem Kontor in der Stadt.";if(k.forge)return`Der Schmied arbeitet schon für dich (fertig am ${dstr(k.forge.end)}).`;
 for(const[g,m,o]of forgeBuy(t,w,n))if(o+Math.floor(S.stock[t][g])<m)return`Zu wenig ${G[g][0]}: ${m} nötig, ${o} im Kontor, ${Math.floor(S.stock[t][g])} auf dem Markt.`;
 if(S.gold<forgeCost(t,w,n))return"Zu wenig Geld.";return""}
function forge(t,w,n){if(forgeWhy(t,w,n))return false;ev("schmiede",t);const k=S.kon[t];postGold("Waffen",-(forgeCost(t,w,n)));
 for(const[g,m,o]of forgeBuy(t,w,n)){if(o){k.paid[g]-=k.paid[g]/k.hold[g]*o;k.hold[g]-=o}S.stock[t][g]=Math.max(0,S.stock[t][g]-(m-o))}
 const end=Math.floor(S.t)+forgeDays(w,n);k.forge={w,n,b:Math.floor(S.t),end};say(`Die Waffenschmiede in ${T[t][0]} fertigt ${n} × ${WPN[w][0]}. Fertig am ${dstr(end)}, dann liegen sie in deinem Kontor.`);return true}
function forgeDay(){for(const k of kontors())if(k.forge&&k.forge.end<=S.t){const{w,n}=k.forge;k.arms??=WPN.map(()=>0);k.arms[w]+=n;delete k.forge;ev("schmiedefertig",k.at);finMsg(`Die Waffenschmiede in ${T[k.at][0]} liefert ${n} × ${WPN[w][0]} in dein Kontor. In der Werft kannst du sie auf ein Schiff bringen.`)}}
// Waffen gibt es nur, wo du ein Kontor hast, und nur so viele, wie die Stadt vorrätig hat (wächst wöchentlich nach)
const WSTF=[1.4,1,.6,1.6,.6,.7,.6,.25],wMax=(t,w)=>Math.max(w===7?0:1,Math.round((2+S.pop[t]/2500)*WSTF[w]));
const wHave=(t,w)=>{S.wst??=[];S.wst[t]??=WPN.map((_,i)=>wMax(t,i));return Math.floor(S.wst[t][w]??0)};
const wRestock=()=>T.forEach((_,t)=>{if(!S.wst?.[t])return;WPN.forEach((_,w)=>{if(S.wst[t][w]<wMax(t,w))S.wst[t][w]=Math.min(wMax(t,w),S.wst[t][w]+Math.max(.34,wMax(t,w)/4))})});
// Warum keine Waffe mehr dazu kann
function armWhy(s,w,t=s.at){const W=WPN[w];if(t<0)return"Nur im Hafen";if(!S.kon[t])return"Kein Kontor hier";if(slotsUsed(s)+W[7]>slotMax(s))return"Alle Plätze voll";if(space(s)<W[2])return"Kein Laderaum";if(konArms(S.kon[t],w))return"";if(wHave(t,w)<1)return"Ausverkauft";if(S.gold<W[1])return"Zu wenig Geld";return""}
/* Waffen im Kontor: am Markt kaufen und verkaufen (n > 0 kauft), dann zwischen Schiff und Kontor umladen (n > 0 aufs Schiff). Kostet beim Umladen nichts */
function konWaffeWhy(t,w){if(!S.kon[t])return"Kein Kontor hier";if(banned(t))return"Hier bist du geächtet";if(wHave(t,w)<1)return"Ausverkauft";if(S.gold<WPN[w][1])return"Zu wenig Geld";return""}
function konWaffe(t,w,n){const k=S.kon[t],W=WPN[w];if(!k||!W||banned(t))return 0;let m=0;k.arms??=NOARMS();while(k.arms.length<WPN.length)k.arms.push(0);
 if(n>0)while(m<n&&!konWaffeWhy(t,w)){postGold("Waffen",-W[1]);S.wst[t][w]--;useUp(t,[[5,2+W[2]],[1,1]]);k.arms[w]++;m++}else while(m<-n&&k.arms[w]>0){k.arms[w]--;postGold("Waffen",Math.round(W[1]*SELLF));wHave(t,w);S.wst[t][w]++;m++}return m}
function waffeUmWhy(s,w){const k=S.kon[s.at];if(!k)return"Kein Kontor hier";if(!konArms(k,w))return"Keine im Kontor";return armWhy(s,w)}
function waffeUm(s,w,n){const k=S.kon[s.at];if(s.at<0||!k||!WPN[w])return 0;k.arms??=NOARMS();while(k.arms.length<WPN.length)k.arms.push(0);let m=0;if(n>0){while(m<n&&!waffeUmWhy(s,w)){s.arms[w]++;s.guns++;k.arms[w]--;m++}if(m)ev("waffe",s.at,null,m)}else while(m<-n&&s.arms[w]>0){s.arms[w]--;s.guns--;k.arms[w]++;m++}return m}
function arm(s,n,w=1){const r=arm0(s,n,w);if(r>0)ev("waffe",s.at,null,r);return r}
function arm0(s,n,w=1){if(s.at<0||n>0&&!S.kon[s.at])return 0;const W=WPN[w],k=S.kon[s.at];let m=0;if(n>0)while(m<n&&!armWhy(s,w)){s.arms[w]++;s.guns++;if(konArms(k,w))k.arms[w]--;else{postGold("Waffen",-(W[1]));S.wst[s.at][w]--;useUp(s.at,[[5,2+W[2]],[1,1]])}m++}else while(m<-n&&s.arms[w]>0){s.arms[w]--;s.guns--;postGold("Waffen",+(Math.round(W[1]*SELLF)));wHave(s.at,w);S.wst[s.at][w]++;m++}return m}

/* Kontore und Betriebe */
// Lager im Kontor: Start LAG0, je Ausbau LAGUP mehr, 12 Stufen. Seit kz-94 viermal so groß wie früher (da 24 Stufen), alte Stände wachsen einmal mit (S.lag4) und landen auf der nächsthöheren Stufe
const LAG0=1200,LAGUP=1600,LAGST=[2800,6000,12400,20400];
const newKontor=t=>({at:t,kon:1,cap:LAG0,hold:G.map(()=>0),paid:G.map(()=>0),biz:G.map(()=>0),mgr:G.map(()=>[0,0,0]),idle:-1});
function buildKontor(t){if(S.kon[t]||kontors().length>=maxKontor()||S.gold<KONTOR)return false;postGold("Bau",-(KONTOR));S.kon[t]=newKontor(t);const v=verwHeim(t);fame(t,3);see(t);ev("kontor",t);say(`Dein Kontor in ${T[t][0]} ist eröffnet.${v?" Dein alter Verwalter ist wieder da und macht mit seinen Aufträgen weiter.":""}`);return true}
const STOREMAX=LAGST[3],storeCost=k=>Math.round(STOREUP*(1.5+(k.cap-LAG0)/LAGUP)/100)*100;
function storeUp(t){const k=S.kon[t];if(!k||k.cap>=STOREMAX||S.gold<storeCost(k))return false;postGold("Bau",-(storeCost(k)));k.cap+=LAGUP;ev("lagerausbau",t);return true}
const shipTier=g=>g>=175?4:g>=150?3:g>=125?2:g>100?1:0;
const storeStage=k=>LAGST.filter(c=>k.cap>=c).length;
function bizUpgradeBlock(t,l){
 const k=S.kon[t];
 if(!k||l?.w!=="b"||l.end||l.lv>=3||!canBiz(t,l.i))return "Kein Ausbau möglich";
 if(sum(k.biz)+sites(t).filter(x=>x.w==="b").length>=MAXBIZ)return "Betriebslimit erreicht";
 return buildRight(t,"b")||(S.gold<bizCost(l.i)+matCost(t,"b",l.i)?"Zu wenig Geld":"")
}
function improveBiz(t,j){
 const l=S.lots[t][j];if(bizUpgradeBlock(t,l))return false;
 // Die bisherigen Stufen arbeiten bis zur Fertigstellung weiter.
 startWork(t,"b",l.i,j,bizCost(l.i));S.lots[t][j].lv=(l.lv||1)+1;return true
}
function buildBiz(t,g,lot=freeLot(t,g===2)){const k=S.kon[t],c=bizCost(g);if(!k||!canBiz(t,g)||sum(k.biz)+sites(t).filter(x=>x.w==="b").length>=MAXBIZ||buildRight(t,"b")||!lotOk(t,lot,"b",g)||S.gold<c+matCost(t,"b",g))return false;return startWork(t,"b",g,lot,c)}
function sellBiz(t,g){const k=S.kon[t];if(!k||!k.biz[g])return false;const a=S.lots[t],j=a.findIndex(l=>l?.w==="b"&&l.i===g&&!l.end);
 if(j<0)return false;
 if(a[j].lv>1)a[j].lv--;else a[j]=null;
 k.biz[g]--;if(!k.biz[g]&&k.last)delete k.last[g];postGold("Betriebsverkauf",Math.round(bizCost(g)*SELLF));return true}
// Einkäufe des Verwalters je Ware, dieser und der vorige Monat: k.ek[Ware] = [Monat, Stück, Taler, Stück davor, Taler davor]
function mgrBuch(k,g,n,p){if(!n)return;const m=Math.floor(S.t/30),e=(k.ek??={})[g];if(!e||e[0]!==m)k.ek[g]=[m,0,0,...(e?.[0]===m-1?[e[1],e[2]]:[0,0])];k.ek[g][1]+=n;k.ek[g][2]+=p}
const mgrEk=(k,g)=>{const e=k.ek?.[g],d=e?Math.floor(S.t/30)-e[0]:9;return d===0?[e[1]+e[3],e[2]+e[4]]:d===1?[e[1],e[2]]:[0,0]};
/* Vorschlag für den Verwalter: [kaufen bis, verkaufen ab]. Vom Grundpreis aus würde er in der Stadt, die die Ware herstellt, nie verkaufen und Veredeltes nie einkaufen.
   Darum zählt der übliche Preis dieser Stadt (Lager wie sonst auch). Selbst Hergestelltes geht nie unter den eigenen Kosten weg */
function vwVor(t,g){const M=S.stock[t],x=M[g],b=G[g][1],k=S.kon[t],eigen=k&&k.hold[g]>=1?k.paid[g]/k.hold[g]*1.05:0;let kauf,vk;try{M[g]=natural(t,g);kauf=buyP(t,g);vk=sellP(t,g)}finally{M[g]=x}
 return[Math.max(1,Math.round(Math.max(b*.85,kauf*1.02))),Math.max(1,Math.round(Math.max(Math.min(b*1.15,vk),eigen)))]}
/* Der Verwalter kündigt nie, auch nicht bei leerer Kasse. Was der Spieler ausschaltet, ist nur pausiert: Die Zeile merkt sich in Stelle 7, womit es weitergeht (1 verkaufen, 2 kaufen, 3 beides), erst verwalterWeg vergisst den Auftrag.
   Fällt das ganze Kontor an ein Handelshaus (warEnd), warten seine Aufträge in S.mgrAlt auf das nächste Kontor in dieser Stadt */
const mgrAn=k=>k.mgr.filter(m=>m[0]).length,mgrPau=m=>m[0]?0:m[7]||0;
function verwHeim(t){const a=S.mgrAlt?.[t],k=S.kon[t];if(!a||!k)return false;k.mgr=G.map((_,g)=>[...(a[g]||[0,0,0])]);delete S.mgrAlt[t];return mgrAn(k)>0}
const konHands=k=>Math.ceil(load(k)/250),konMgrs=k=>Math.ceil(mgrAn(k)/6);
// Auslastung je Ware im Kontor (k.last[g], fehlt = normal): Leistung, Name, Lohn je Arbeiter, Unterhalt, Ansehen am Tag, Zufriedenheit
const LAST=[[0,"Geschlossen",1,.25,0,0],[.5,"Halbe Kraft",1,.6,0,0],[.75,"Gemütlich",1,.8,0,0],[1,"Normal",1,1,0,0],[1.2,"Fleißig",1.1,1.2,-.04,-3],[1.4,"Schinderei",1.25,1.4,-.12,-9]];
const lastLv=(k,g)=>k.last?.[g]??3,lastVon=(k,g)=>LAST[lastLv(k,g)]||LAST[3],bizLeute=(k,g,l=lastVon(k,g))=>Math.ceil((k.biz[g]||0)*bizInfo(g).p*Math.min(1,l[0])),bizWoche=(k,g,l=lastVon(k,g))=>bizLeute(k,g,l)*WORKER*l[2]+(k.biz[g]||0)*bizInfo(g).u*l[3];
function lastSetz(t,g,n){const k=S.kon[t];if(!k?.biz[g]||!LAST[n])return false;k.last??={};if(n===3)delete k.last[g];else k.last[g]=n;return true}
// Wie sehr Überarbeitung drückt: 0 bis 1 nach Zahl der betroffenen Arbeiter
const lastDruck=(t,q)=>{const k=S.kon[t];return k?.last?sum(k.biz.map((n,g)=>n?lastVon(k,g)[q]*Math.min(1,.3+bizLeute(k,g)/40):0)):0},lastMuede=t=>Math.max(-12,lastDruck(t,5));
function lastMood(){for(const k of kontors()){const d=Math.max(-.2,lastDruck(k.at,4));if(d<0)fame(k.at,d)}}
const bizStaff=k=>sum(k.biz.map((n,g)=>n?bizLeute(k,g):0)),bizUp=k=>sum(k.biz.map((n,g)=>n?bizWoche(k,g)-bizLeute(k,g)*WORKER:0));
const konStaff=k=>2+konHands(k)+bizStaff(k)+konMgrs(k)*2,kontorCost=k=>konStaff(k)*WORKER+bizUp(k);
const staff=()=>sum(S.ships.map(s=>s.crew))+sum(kontors().map(konStaff));
// Tagesarbeit eines Kontors: Betriebe herstellen, Verwalter handelt
// Volle Tagesmenge eines Betriebs: Stufen, Arbeitskräfte, Jahreszeit, Bonus für viele gleiche Betriebe
const bizFull=(k,g,staffed=townLabor(k.at).rate)=>{const n=k.biz[g]||0;return staffed*lastVon(k,g)[0]*n*bizOut(g)*bizSeason(g)*bizBonus(n)*nbBonus(k.at,g)*(g===7&&S.car?.tales?.done.S16?.choice===1?2:1)};
/* Fehlende Zutaten kauft ein Betrieb selbst am Markt, solange es sich lohnt und die Kasse über 300 Talern bleibt. Abschalten je Betrieb: k.zaus[g]=1.
   zutatWert: so viel darf eine Zutat teurer werden als jetzt, bis nichts mehr übrig bleibt (unter 1 lohnt es nicht). Der Lohn zählt nicht mit, der läuft ohnehin */
const zutatAn=(k,g)=>!k.zaus?.[g],zutatKost=(t,g)=>sum((NEED[g]||[]).map(([i,q])=>q*buyP(t,i))),zutatWert=(t,g)=>Math.max(sellP(t,g),G[g][1])*.95/Math.max(.01,zutatKost(t,g));
function zutatWhy(k,g,i){const t=k.at;if(!zutatAn(k,g))return"Einkauf am Markt ist aus.";if(banned(t))return"Du bist hier geächtet, niemand verkauft dir etwas.";if(S.stock[t][i]<1)return`Auf dem Markt in ${T[t][0]} gibt es gerade auch keins. Bring es mit einem Schiff her.`;
 if(zutatWert(t,g)<1)return`Am Markt zu teuer: Die Zutaten kosten ${dezi(zutatKost(t,g))} Taler je Stück, das lohnt sich nicht.`;if(S.gold<300+buyP(t,i))return"Dir fehlt das Geld für den Einkauf.";if(fits(k,i)<1)return"Im Lager ist kein Platz dafür.";return""}
const dezi=n=>String(Math.round(n*10)/10).replace(".",","),zutatMarkt=(k,g,i)=>zutatWhy(k,g,i)?0:Math.floor(S.stock[k.at][i]);
function zutatHol(k,g,full){const t=k.at;for(const[i,q]of NEED[g]||[]){let n=Math.ceil(full*q-k.hold[i]);if(n<1||zutatWhy(k,g,i))continue;const max=buyP(t,i)*zutatWert(t,g);
 while(n-->0&&S.stock[t][i]>=1&&fits(k,i)>0){const p=buyP(t,i);if(p>max||S.gold-p<300)break;postGold("Zutaten · "+T[t][0],-p);k.paid[i]+=p;k.hold[i]++;S.stock[t][i]--}}}
const STILLT=20;
function work(k){const t=k.at,staffed=townLabor(t).rate;
 k.biz.forEach((n,g)=>{if(!n)return;const full=bizFull(k,g,staffed),need=NEED[g]||[];
  const ziel=Math.floor(full+R());if(need.length&&ziel&&fits(k,g))zutatHol(k,g,ziel);
  const out=Math.max(0,Math.min(ziel,fits(k,g),...need.map(([i,q])=>Math.floor(k.hold[i]/q))));
  {const a=(k.h7??={})[g]??=[];a.push(out);if(a.length>7)a.shift()}
  // Ein stockender Betrieb meldet sich einmal, danach erst wieder, wenn er STILLT Tage lief. k.still[g]: bis zu diesem Tag schweigt er
  if(out<full*.5){const d=Math.floor(S.t),q=k.still??={};k.idle=g;if(!(q[g]>=d)){const miss=need.find(([i,q])=>k.hold[i]<full*q);say(`${bizName(g)} in ${T[t][0]} stockt: ${miss?"es fehlt "+G[miss[0]][0]:"das Lager ist voll"}.`)}q[g]=d+STILLT}else if(k.idle===g)k.idle=-1;
  if(!out)return;for(const[i,q]of need){const u=Math.min(k.hold[i],Math.floor(out*q+R())),c=k.hold[i]?k.paid[i]/k.hold[i]*u:0;k.hold[i]-=u;k.paid[i]-=c;k.paid[g]+=c}
  k.paid[g]+=bizWoche(k,g)/7;k.hold[g]+=out;
  const by=BETR[g]?.n;
  if(by){
   const acc=k.byp??={};acc[g]=(acc[g]||0)+out*by[1];
   const x=Math.min(Math.floor(acc[g]),fits(k,by[0]));acc[g]-=Math.floor(acc[g]);
   if(x){k.hold[by[0]]+=x;ev("produziert",t,by[0],x)}
  }
  const arc=S.arcs?.[t];if(arc?.i===2&&CITY_ARCS[t][6]===g)arc.n+=out;
  ev("produziert",t,g,out)});
 const holt=(g,n,p)=>{const r=trade(k,g,Math.min(30,Math.ceil(n-k.hold[g])),x=>x<=p&&S.gold-x>=300);mgrBuch(k,g,...r);return r[0]};
 MGR=true;try{k.mgr.forEach(([m,p,n,p2,n2],g)=>{if(m===3){if(k.hold[g]<n&&holt(g,n,p))return;n2=Math.max(n2??0,bleibt(k,g));if(k.hold[g]>n2)trade(k,g,-Math.min(30,Math.floor(k.hold[g]-n2)),x=>x>=(p2??1e9));return}if(m===1){n=Math.max(n,bleibt(k,g));if(k.hold[g]>n)trade(k,g,-Math.min(30,Math.floor(k.hold[g]-n)),x=>x>=p)};if(m===2&&k.hold[g]<n)holt(g,n,p)})}finally{MGR=false}
 const full=k.mgr.some(([mode,price,goal],g)=>(mode===2||mode===3)&&k.hold[g]<goal&&!fits(k,g))||load(k)>=k.cap;
 // Das Fenster kommt einmal, danach erst wieder, wenn STILLT Tage lang Platz war (k.vollT: bis dahin still)
 if(full){const d=Math.floor(S.t);if(!(k.vollT>=d))finMsg(`Kontor in ${T[t][0]} voll. Verkaufe Ware, lade um oder erweitere das Lager.`);k.vollT=d+STILLT}delete k.fullNotice
}

/* Wohnhäuser und Stiftungen: Name, Preis, Miete am Tag, ab Rang */
const HOUSE=[["Kate",1000,5,0],["Bürgerhaus",3000,12,1],["Giebelhaus",8000,28,3]];
// Stiftung: Name, Preis, ab Rang, Wirkung
const FOUND=[["Brunnen",2500,0,"Frisches Wasser: Die Stadt wächst schneller."],["Hafenkran",4000,1,"Reparieren 30 % billiger, mehr Seeleute in der Schenke."],["Leuchtturm",5000,2,"Im Umkreis der Stadt keine Sturmschäden, und Piraten lauern hier seltener. Gegen einen Piraten, der wirklich angreift, hilft er nicht."],["Spital",6000,2,"Die Stadt schrumpft kaum, auch wenn Waren fehlen."],["Stadtmauer",12000,3,"Umschließt die Altstadt, schützt vor Feuer und bringt großes Ansehen."]];
const SALARY=60,SAFE=330;
// Bauplätze: fest verteilt in der Stadt, jeder trägt genau ein Bauwerk (Wohnhaus, Betrieb oder Spital)
// Bauplätze: LOTSIN wachsen mit der Stadt, dazu VORST Plätze vor der Mauer im Westen (Nummern ab LOTSIN), die von Anfang an frei sind
// Ab WL0 die Viertel hinter der erweiterten Stadtmauer: je Erweiterung ein Block von WLN Nummern, so viele Plätze wie weitLots (stadtplan.js) nennt.
// Uferplätze ab UF0: Dort stehen nur Fischereien, und Fischereien nur dort. Sie zählen nicht zu den Bauplätzen der Stadt
const WIDEMAX=6,LOTSIN=30,VORST=12,UF0=LOTSIN+VORST,UFER=4,WL0=UF0+UFER,WLN=30,vorstadt=t=>isOwn(t)&&own(t).st<1?0:VORST,lotDa=(t,j)=>j>=0&&(j<plotsIn(t)||j>=LOTSIN&&j<LOTSIN+vorstadt(t)||istUfer(j)||j>=WL0&&(j-WL0)%WLN<weitN(t,Math.floor((j-WL0)/WLN)+1)),istUfer=j=>j>=UF0&&j<WL0,weitN=(t,k)=>k<=(S.wide[t]||0)?weitLots(halb(t),k).length:0,amUfer=(w,i)=>w==="b"&&i===2,lotFuer=(j,w,i)=>istUfer(j)===amUfer(w,i),lotName=j=>istUfer(j)?`Uferplatz ${j-UF0+1}`:`Bauplatz ${j>=WL0?j+1-UFER:j+1}`,plots=t=>{let n=plotsIn(t)+vorstadt(t);for(let k=1;k<=(S.wide[t]||0);k++)n+=weitN(t,k);return n};
const plotsIn=t=>Math.min(LOTSIN,isOwn(t)?ownLots(t)+8*(S.wide[t]||0):6+Math.floor(S.pop[t]/1200)+8*(S.wide[t]||0)),usedPlots=t=>(S.lots[t]||[]).filter((l,j)=>l&&!istUfer(j)).length;
const freeLot=(t,ufer)=>{const a=S.lots[t];for(let j=ufer?UF0:0,m=ufer?WL0:WL0+WLN*WIDEMAX;j<m;j++)if(istUfer(j)===!!ufer)if(lotDa(t,j)&&!a[j]&&!lotTaken(t,j))return j;return -1};
// Bauen: Bauzeit in Tagen und Baustoffe [Holz, Ziegel]. Fehlendes kauft der Baumeister auf dem Markt.
const BAUREP=10,BUILD={h:[[8,8,4],[16,16,14],[26,26,28]],b:[12,14,8],f:[[15,4,14],[20,22,6],[35,10,36],[20,18,26],[40,10,70]]};
const bplan=(w,i)=>w==="b"?[bizInfo(i).d,BUILD.b[1],BUILD.b[2]]:BUILD[w][i];
const matNeed=(t,w,i)=>{const[,h,z]=bplan(w,i),k=S.kon[t];return[[1,h],[10,z],...(w==="h"&&i===2?[[36,6]]:[])].map(([g,n])=>[g,n,Math.min(n,k?k.hold[g]:0)])};
const matCost=(t,w,i)=>Math.round(sum(matNeed(t,w,i).map(([g,n,o])=>(n-o)*price(t,g)*1.15)));
function useMat(t,w,i){const k=S.kon[t];for(const[g,n,o]of matNeed(t,w,i)){if(k&&o){k.paid[g]*=1-o/k.hold[g];k.hold[g]-=o}S.stock[t][g]=Math.max(0,S.stock[t][g]-(n-o))}}
// Baurecht: eigenes Kontor (die Leute dort bauen auch ohne Schiff im Hafen) und für Wohnhäuser und Stiftungen genug Ansehen
function buildRight(t,w){if(isMine(t)&&S.kon[t])return"";if(isOwn(t)&&!isMine(t))return"Diese Stadt gehört einer anderen Familie.";if(banned(t))return"Hier bist du geächtet.";if(!S.kon[t])return`In ${T[t][0]} hast du kein Kontor. Bauen darfst du nur, wo du ein Kontor hast.`;
 if(w!=="b"&&S.rep[t]<BAUREP&&!mayor(t))return`Der Rat gibt dir erst Baurecht, wenn dein Ansehen hier steigt (${Math.floor(S.rep[t])} von ${BAUREP}).`;return""}
const sites=t=>[...(S.lots[t]||[]).map((l,j)=>l&&l.end?{...l,lot:j}:null).filter(Boolean),...(S.fwork[t]||[]).map(f=>({w:"f",...f}))];
const building=(t,w,i)=>sites(t).some(x=>x.w===w&&x.i===i)||w==="f"&&i===4&&S.wbau?.[t]?.k===0||w==="f"&&!!S.fams&&famOthers().some(f=>f.fwork?.[t]?.some(x=>x.i===i)||f.lots?.[t]?.some(l=>l?.w==="f"&&l.i===i&&l.end));
// Wie viele der fünf Stiftungen in der Stadt stehen, egal von wem
const foundN=t=>FOUND.filter((_,i)=>has(t,i)).length;
// Selbst gestiftet: Die sechs großen Städte hatten ihre Mauer schon immer, die zählt nicht
const MAUERALT=5500,stifter=t=>(S.found[t]||[]).some(i=>i!==4||!(T[t][5]>=MAUERALT));
const whatName=(w,i)=>w==="h"?HOUSE[i][0]:w==="b"?bizName(i):FOUND[i][0];
const BIZN=["Kornspeicher","Sägewerk","Fischerei","Saline","Brauerei","Eisenhütte","Weberei","Bernsteindreherei","Schäferei","Imkerei","Ziegelei","Gerberei","Käserei","Weinkelter","Pelzjägerhaus","Werkzeugschmiede","Hanffeld","Pechsiederei","Metzgerei","Gewürzkontor","Erzgrube","Kuhstall","Lehmgrube","Heringspackerei","Seilerei","Schneiderei","Kürschnerei","Böttcherei","Goldschmiede","Metsiederei"];
BIZN.push("Flachsröste","Leinenweberei","Segelmacherei","Imkerei","Kerzenzieherei","Sandgrube","Glashütte");
const bizName=g=>BIZN[g]||G[g][0];
function startWork(t,w,i,lot,cost){const kost=cost+matCost(t,w,i),k0=S.kon[t],mat=matNeed(t,w,i).map(([g,n,o])=>[g,o,o?k0.paid[g]*o/k0.hold[g]:0,n-o]);postGold("Bau",-kost);useMat(t,w,i);const end=Math.floor(S.t)+bplan(w,i)[0];
 if(lot>=0)S.lots[t][lot]={w,i,end,b:Math.floor(S.t),kost,mat};else S.fwork[t].push({i,end,b:Math.floor(S.t)});say(`Baubeginn in ${T[t][0]}: ${whatName(w,i)}. Fertig am ${dstr(end)}.`);return true}
const bauFertig=l=>{for(const k of["end","b","kost","mat","um"])delete l[k];return l};
// Baustelle abbrechen: am selben Tag kommt alles zurück, später die Hälfte des Geldes. War es ein Ausbau, steht wieder die alte Stufe
const stoppGeld=l=>l?.end&&l.kost?Math.round(l.kost*(S.t-l.b<1?1:.5)):0;
function bauStopp(t,lot){const l=S.lots[t]?.[lot],k=S.kon[t];if(!l?.end||!present(t))return false;const g=stoppGeld(l);
 if(S.t-l.b<1)for(const[x,o,p,m]of l.mat||[]){if(k&&o){k.hold[x]+=o;k.paid[x]+=p}S.stock[t][x]+=m}
 if(l.w==="b"&&l.lv>1){l.lv--;bauFertig(l)}else if(l.um){S.homes[t][--l.i]++;bauFertig(l)}else S.lots[t][lot]=null;
 if(g)postGold("Bau",g);return["ok",g]}
function finishWork(){T.forEach((_,t)=>{const a=S.lots[t];a.forEach(l=>{if(!l||!l.end||l.end>S.t)return;bauFertig(l);
  if(l.w==="h"){S.homes[t][l.i]++;ev("haus",t,l.i);fame(t,1+l.i);merit(t,3+l.i);finMsg(`${HOUSE[l.i][0]} in ${T[t][0]} ist fertig. Die ersten Mieter ziehen ein.`)}
  else if(l.w==="b"){if(S.kon[t])S.kon[t].biz[l.i]++;ev("betrieb",t,l.i);fame(t,2);merit(t,6);finMsg(`${bizName(l.i)} in ${T[t][0]} ist fertig und arbeitet für ${G[l.i][0]}.`)}
  else{S.found[t].push(l.i);ev("stiftung",t,l.i);civicGain(t,FOUND[l.i][1]/2400);merit(t,FOUND[l.i][1]/400);finMsg(`${T[t][0]} feiert deine Stiftung: ${FOUND[l.i][0]}.`)}});
 S.fwork[t]=S.fwork[t].filter(f=>{if(f.end>S.t)return true;if(!S.found[t].includes(f.i))S.found[t].push(f.i);ev("stiftung",t,f.i);civicGain(t,FOUND[f.i][1]/2400);merit(t,FOUND[f.i][1]/400);finMsg(`${T[t][0]} feiert deine Stiftung: ${FOUND[f.i][0]}.`);return false})})}
// Stiftungen stehen in der Stadt für alle, auch die einer anderen Familie
const has=(t,i)=>S.found[t].includes(i)||!!S.fams&&famOthers().some(f=>f.found?.[t]?.includes(i)),mayor=t=>!!S.mayor?.includes(t);
// Bürgermeister: Verdienste für die Stadt, erledigte Aufträge, Wahl. Stimmen kaufen geht, kann aber auffliegen.
const MERIT=60,VOTEREP=40,VOTEJOBS=2,VOTERANK=3,CAMPAIGN=500,VOTEDAYS=30;
const merit=(t,x)=>{S.merit[t]=Math.max(0,(S.merit[t]||0)+x)};
const voteNeed=t=>[...(otherMayor(t)?[[`Das Amt ist besetzt (${otherMayor(t).famName||"andere Familie"})`,false]]:[]),[`Verdienste ${Math.floor(S.merit[t]||0)} von ${MERIT}`,(S.merit[t]||0)>=MERIT],[`Ansehen ${Math.floor(S.rep[t])} von ${VOTEREP}`,S.rep[t]>=VOTEREP],[`Aufträge des Rathauses ${S.jobsDone[t]||0} von ${VOTEJOBS}`,(S.jobsDone[t]||0)>=VOTEJOBS],[`Rang ${RANKS[VOTERANK][0]}`,S.rank>=VOTERANK]];
const voteCost=t=>Math.round(S.pop[t]/5/100)*100+500,oppScore=t=>60+S.pop[t]/150,myScore=t=>(S.merit[t]||0)+S.rep[t]/2+(S.vote[t]?.buy||0);
const winP=t=>clamp((myScore(t)/(myScore(t)+oppScore(t))*1.25-.1)*fearVote(),.05,.95);
function runFor(t){if(isOwn(t)||fearOffice("mayor")||mayor(t)||S.vote[t]||banned(t)||!atTown(t)||S.gold<CAMPAIGN||!voteNeed(t).every(x=>x[1]))return false;postGold("Wahlkampf",-(CAMPAIGN));S.vote[t]={end:S.t+VOTEDAYS,buy:0,n:0};ev("kandidatur",t);say(`Du trittst in ${T[t][0]} zur Wahl an. Gewählt wird am ${dstr(S.vote[t].end)}.`);return true}
function buyVotes(t){const v=S.vote[t],c=voteCost(t);if(!v||S.gold<c)return false;postGold("Wahlkampf",-(c));v.n++;
 if(R()<.06*v.n){delete S.vote[t];fame(t,-25);merit(t,-20);S.ban[t]=Math.max(S.ban[t]||0,S.t+60);say(`Skandal in ${T[t][0]}! Gekaufte Stimmen fliegen auf. Deine Kandidatur ist geplatzt, und man jagt dich aus der Stadt.`);return"caught"}v.buy+=20;return true}
/* Wahltage (Bürgermeister, Eldermann, Hansetag): Gezählt wird erst, wenn der Spieler abgestimmt hat. Das Fenster wahlPop (panels.js) hält die Zeit an, zeigt Bewerber oder Gesetze
   und danach das Ergebnis. Wer URNE Tage nicht antwortet (Mehrspieler), wird ohne seine Stimme ausgezählt.
   wahlAn: die offene Abstimmung dieser Familie {k "stadt"|"elder"|"hanse", t} oder null. wahlStimme(k,t,x) stimmt ab, x: 1 für dich, 2 Amtsinhaber, 3 Herausforderer, 0 keine Stimme, am Hansetag {Gesetz: 1|0|-1}.
   S.erg: Ergebnisse, die noch keiner gesehen hat {id,k,t,d,win,kand:[[Name,Stimmen,ich,im Amt]]}, am Hansetag ges:[[Gesetz,dafür,dagegen,meine Stimme,Stadt]], nach einer Abwahl weg und neu. S.bgm: Bürgermeister je Stadt */
const URNE=5,ERGMAX=5,ergNeu=e=>{(S.erg??=[]).push({id:S.nid++,d:Math.floor(S.t),...e});if(S.erg.length>ERGMAX)S.erg.shift()};
const wahlName=n=>CVN[n%CVN.length]+" "+CNN[(n*5+2)%CNN.length],ichName=()=>S.fams?S.famName||"Du":"Du",bgmName=t=>otherMayor(t)?.famName||S.bgm?.[t]||wahlName(t*7+3);
// Wer gegen dich antritt: steht fest, sobald der Wahltag feststeht
const gegName=t=>{const n=Math.floor(S.vote[t]?.end||0)+t*13,a=wahlName(n);return a===bgmName(t)?wahlName(n+1):a};
function wahlAn(){for(const k in S.vote)if(S.vote[k].end<=S.t)return{k:"stadt",t:+k};const e=S.elder,h=S.htag;if(e?.vote&&e.vote<=S.t)return{k:"elder",t:S.hanse};
 return h&&!h.done&&S.t>=h.d&&!h.vote.zu&&myVotes().length?{k:"hanse",t:S.hanse??10}:null}
function wahlStimme(k,t,x){const a=wahlAn();if(!a||a.k!==k||a.t!==t)return"";x=k==="hanse"?x&&typeof x==="object"?x:{}:[0,1,2,3].includes(+x)?+x:0;
 if(k==="stadt")wahlStadt(t,x);else if(k==="elder")wahlElder(x);else{let da=0;for(const g of S.htag.ag){const v=[1,-1].includes(+x[g])?+x[g]:0;S.htag.vote[g]=v;if(v)da=1}if(da)ev("htagstimme");S.htag.vote.zu=1;if(htagAlle())htagZaehl()}return"ok"}
const wahlGesehen=id=>{const n=S.erg?.length||0;S.erg=(S.erg||[]).filter(e=>e.id!==id);return S.erg.length<n};
// Auszählen: Die Zahlen passen immer zum Ausgang. Deine eigene Stimme bringt 2 Prozentpunkte, eine für die Gegenseite kostet 3, wird dir aber hoch angerechnet
function wahlStadt(t,x=0){const v=S.vote[t];if(!v)return;const p=clamp(winP(t)+(x===1?.02:x?-.03:0),.05,.97),amt=bgmName(t),geg=gegName(t),win=!otherMayor(t)&&R()<p,N=Math.round(S.pop[t]/9)+Math.floor(R()*40);let a,b,c;delete S.vote[t];if(x>1)fame(t,2);
 if(win){a=clamp(.38+R()*.16+(p-.5)*.2,.38,.74);b=(1-a)*(.35+R()*.3);c=1-a-b;const o=a-.02;if(b>o){c+=b-o;b=o}else if(c>o){b+=c-o;c=o}}
 else{const w=.4+R()*.12;a=Math.min(w-.01-R()*.1,1-w-.05);[b,c]=otherMayor(t)||R()<.7?[w,1-w-a]:[1-w-a,w]}
 const na=Math.round(N*a),nb=Math.round(N*b),nc=N-na-nb,sieger=nb>nc?amt:geg;ergNeu({k:"stadt",t,win:win?1:0,kand:[[ichName(),na,1,0],[amt,nb,0,1],[geg,nc,0,0]]});
 if(win){S.mayor.push(t);fame(t,10);ev("gewaehlt",t);say(`Die Bürger von ${T[t][0]} wählen dich zum Bürgermeister! ${f0(na)} von ${f0(N)} Stimmen. ${SALARY} Taler Amtsgehalt am Tag, Stiftungen zum halben Preis, und du baust Türme.`)}
 else{(S.bgm??={})[t]=sieger;merit(t,-15);say(`Die Wahl in ${T[t][0]} geht verloren: ${sieger} gewinnt mit ${f0(Math.max(nb,nc))} Stimmen, du hast ${f0(na)}. Mehr Verdienste helfen beim nächsten Mal.`)}}
function elections(){if(supply(HOME)>=.8)ev("versorgt",HOME);for(const k in S.vote)if(S.vote[k].end+URNE<=S.t)wahlStadt(+k);
 for(const t of [...S.mayor])if(!isOwn(t)&&S.rep[t]<20){S.mayor=S.mayor.filter(x=>x!==t);const neu=(S.bgm??={})[t]=wahlName(Math.floor(S.t)+t*3);ergNeu({k:"stadt",t,weg:1,neu});say(`Die Bürger von ${T[t][0]} haben genug: Du bist als Bürgermeister abgewählt. Neu im Amt ist ${neu}.`)}}
/* Eldermann der Hanse: höchstes Amt, nur für Bürgermeister, sitzt in der Hansehauptstadt S.hanse */
const ELDERPAY=250,ELDERCOST=8000,ELDERDAYS=60;
const elderNeed=()=>{const h=S.hanse;return[...(S.elder?.who!=null&&S.elder.who!==(S.fi||0)?[[`Das Amt ist besetzt (${S.elder.name})`,false]]:[]),[`Bürgermeister in mindestens 2 Städten (${S.mayor.length})`,S.mayor.length>=2],[`Rang ${RANKS[5][0]}`,S.rank>=5],[`Ansehen in ${T[h][0]} ${Math.floor(S.rep[h])} von 70`,S.rep[h]>=70],[`Verdienste in ${T[h][0]} ${Math.floor(S.merit[h]||0)} von 120`,(S.merit[h]||0)>=120]]};
const elderP=()=>clamp((S.elderPlus||0)+.15+.12*(S.mayor.length-2)+(S.rep[S.hanse]-70)/300+(S.merit[S.hanse]-120)/1200,.1,.6);
function runElder(){if(fearOffice("elder")||S.elder.me||S.elder.who!=null&&S.elder.who!==(S.fi||0)||S.elder.vote||!atTown(S.hanse)||S.gold<ELDERCOST||!elderNeed().every(x=>x[1]))return false;postGold("Wahlkampf",-(ELDERCOST));ev("elderbewerbung");S.elder.vote=S.t+ELDERDAYS;say(`Du bewirbst dich als Eldermann der Hanse. Die Bürgermeister stimmen am ${dstr(S.elder.vote)} ab.`);return true}
// Abgestimmt wird je Stadt, 24 Stimmen. Deine Städte stimmen wie du, mit der Hälfte aller Städte hast du sicher gewonnen
function wahlElder(x=0){const e=S.elder;if(!e?.vote)return;const alt=e.name,mein=x>1?[]:S.mayor.filter(t=>t<T0),frei=!(e.who!=null&&e.who!==(S.fi||0)),win=frei&&(mein.length*2>=T0||R()<elderP()*(x>1?.4:1)),rest=T.map((_,t)=>t).filter(t=>t<T0&&!S.mayor.includes(t)).sort(()=>R()-.5);
 const ja=win?Math.max(mein.length,13+Math.floor(R()*5)):clamp(5+Math.floor(R()*6),mein.length,11),tw=[...mein,...rest].slice(0,ja);delete e.vote;ergNeu({k:"elder",t:S.hanse,win:win?1:0,kand:[[ichName(),tw.length,1,0],[alt,T0-tw.length,0,1]],tw});
 if(win){e.me=true;e.since=S.t;if(S.fams){e.who=S.fi;e.name=S.famName||e.name}fame(S.hanse,20);say(`Die Hanse wählt dich zum Eldermann! ${tw.length} von ${T0} Städten stimmen für dich. ${ELDERPAY} Taler am Tag, Aufträge der Hanse zahlen mehr, und in jeder Stadt achtet man dich.`)}else{merit(S.hanse,-40);say(`Die Bürgermeister wählen ${alt} wieder zum Eldermann, mit ${T0-tw.length} von ${T0} Stimmen. Vielleicht beim nächsten Mal.`)}}
function elderDay(){const e=S.elder;if(e.vote&&e.vote+URNE<=S.t)wahlElder();
 if(e.me&&(S.mayor.length<1||S.rep[S.hanse]<45)){e.me=false;delete e.who;e.name=pick(CVN)+" "+pick(CNN);ergNeu({k:"elder",t:S.hanse,weg:1,neu:e.name});say(`Die Hanse setzt dich als Eldermann ab. Neuer Eldermann ist ${e.name}.`)}
 if(e.me&&Math.floor(S.t)%30===0)T.forEach((_,t)=>{S.rep[t]=Math.min(100,S.rep[t]+.5)})}
/* Gerüchte in der Schenke: billig, ungenau */
const TIPCOST=[60,120];
function buyTip(t,k,id){if(!atTown(t))return"Gerüchte hörst du nur vor Ort: mit einem Schiff im Hafen oder einem Kontor in der Stadt.";if(S.gold<TIPCOST[k])return"Dafür fehlt das Geld.";if((S.tipT[t]||0)>S.t)return`Hier weiß gerade keiner etwas Neues. Frag ab dem ${dstr(S.tipT[t])} wieder.`;
 if(k===0){let l=S.loot.find(l=>!l.tip&&!l.rich&&!lootSeen(l));if(!l){drift(false,!!S.car?.act.L44&&(S.car.c.tipp0||0)<=(S.car.act.L44.b.tipp0||0));l=S.loot.find(l=>!l.tip&&!l.rich&&!lootSeen(l))}if(!l)return"Keiner hat etwas treiben sehen.";
  postGold("Hinweise",-(TIPCOST[0]));S.tipT[t]=S.t+7;ev("tipp0",t);l.tip=l.quest?tipAt(l.x,l.y):tipGeruecht(l.x,l.y);const bei=o=>T[nearest([o.x,o.y])][0];return l.tip.b?`Ein alter Fischer flüstert: „Da treibt etwas, entweder bei ${bei(l.tip)} oder bei ${bei(l.tip.b)}. Mehr weiß ich nicht.“ Beide Gegenden sind auf der Karte markiert, nur in einer liegt etwas.`:`Ein alter Fischer flüstert: „Irgendwo bei ${bei(l.tip)} treibt etwas.“ Auf der Karte ist die Gegend markiert.`}
 const L=nestFrei(),n=id!=null?L.find(n=>n.id===id):L.find(n=>!n.tips)||(nestNeuWhy()?null:S.rank<3?newLager(t):newNest())||L[0];if(!n)return nestNeuWhy()||"Von Verstecken weiß hier keiner etwas Neues.";
 postGold("Hinweise",-(TIPCOST[1]));S.tipT[t]=S.t+7;ev("tipp1",t);const neu=!n.tips;nestTip(n,n.lager?Math.max(LAGERTIP,n.tips+1):n.tips+1);const o=T[n.hint.t][0];return n.lager&&neu?`Ein Fischer hat Rauch gesehen: „Zwei Boote, eine Schanze aus Treibholz. ${n.name} nennen sie es, irgendwo bei ${o}.“ Die Gegend steht auf der Karte.`:n.tips===1?`Ein Matrose mit einer Narbe raunt: „${n.name}? Irgendwo in der Gegend von ${o}, mehr weiß ich nicht.“ Auf der Karte ist ein riesiges Suchgebiet. Frag in anderen Schenken weiter.`:n.tips<NESTKREIS.length?`Ein Fischer hat Rauch gesehen: „${n.name}? Eher bei ${o}.“ Das Suchgebiet auf der Karte ist jetzt kleiner.`:`Ein alter Lotse zeichnet mit Bier auf den Tisch: „${n.name}. Genau da, an der Küste.“ Mehr weiß keiner. Fahr hin und such das Ufer ab.`}
// Griff in die Stadtkasse, höchstens einmal im Monat
const skimSum=t=>Math.floor(Math.min(S.pop[t]*.3,kasOf(t)*.3)/50)*50;
/* Stadtkasse (S.kas je Stadt): Kopfsteuer rein, Wache und Türme raus. Mauer, Türme, Erweiterung und Fest bezahlt die Stadt.
   Eigene Städte haben keine eigene Kasse, dort ist es deine Börse (Steuern gehen direkt an dich). */
const KASKOPF=2.5,KASMAX=10,WACHSOLD=3,TURMSOLD=2.4,FESTDAYS=30,FESTREST=60,XTAXREST=180;
// Kopfsteuer: Name, Taler je Einwohner und Tag, Zuzug, Zufriedenheit, Ansehen am Tag
const KTAX=[["Niedrig",.012,.03,4,.02],["Normal",.02,0,0,0],["Hoch",.03,-.06,-7,-.03]];
const kasOf=t=>isOwn(t)?S.gold:S.kas?.[t]||0,kTax=t=>isOwn(t)?1:S.ktax?.[t]??1,kasLeer=t=>!isOwn(t)&&S.kas?.[t]<=0;
function kasPay(t,x,src="Bau"){if(kasOf(t)<x)return false;if(isOwn(t))postGold(src,-x);else S.kas[t]-=x;return true}
const festGeld=t=>S.pop[t]*.012*clamp(supply(t)*1.4,.3,1.4);
const kasIn=t=>S.pop[t]*KTAX[kTax(t)][1],kasOut=t=>(8+4*(S.tow[t]?.lv||0))*WACHSOLD+towPts(S.tow[t])*TURMSOLD;
function kasSet(t,v){if(!mayor(t)||isOwn(t)||!KTAX[v])return false;S.ktax[t]=v;return true}
// Sondersteuer: Der Rat stimmt nur zu, wenn die Kasse knapp ist. Es zahlen alle mit Besitz in der Stadt, auch du.
const xTaxOwn=t=>Math.round((sum((S.kon[t]?.biz||[]).map((n,g)=>n*bizCost(g)))+sum(S.homes[t].map((n,i)=>n*HOUSE[i][1])))*.03/10)*10,xTaxSum=t=>Math.round(S.pop[t]*.7/100)*100,xTaxP=t=>{const m=S.kas[t]/S.pop[t];return m<1?.9:m<2?.6:m<4?.25:.05};
function extraTax(t){if(!mayor(t)||isOwn(t)||S.kasX[t]>S.t)return false;const own=Math.min(Math.max(0,S.gold),xTaxOwn(t)),p=xTaxP(t);
 if(R()>=p){S.kasX[t]=S.t+45;fame(t,-2);say(`Der Rat von ${T[t][0]} lehnt die Sondersteuer ab: Die Kasse sei voll genug.`);return"nein"}
 S.kasX[t]=S.t+XTAXREST;if(own)postGold("Stadtkasse",-own);S.kas[t]+=own+xTaxSum(t);S.houses.forEach((h,i)=>{if(h.t===t)h.w=Math.round(h.w*.985)});fame(t,-5);ev("sondersteuer",t);
 say(`Sondersteuer in ${T[t][0]}: ${f0(own+xTaxSum(t))} Taler für die Stadtkasse${own?`, davon ${f0(own)} von dir`:""}. Die Kaufleute murren.`);return true}
// Was Räuber mitnehmen: ein Teil der Kasse, begrenzt durch die Leute, die tragen
function kasRaub(t,teil,max=1e9){if(isOwn(t))return 0;const x=Math.round(Math.min(S.kas[t]*teil,max));S.kas[t]-=x;return x}
function kasDay(){T.forEach((_,t)=>{if(isOwn(t))return;const amt=mayor(t)||otherMayor(t);if(!amt)S.ktax[t]=1;const v=S.kas[t];S.kas[t]=Math.max(0,v+kasIn(t)-kasOut(t)+(S.fest[t]>S.t?festGeld(t):0));
  if(!amt)S.kas[t]=Math.min(S.kas[t],S.pop[t]*KASMAX);if(v>0&&!S.kas[t]&&mayor(t))finMsg(`Die Stadtkasse von ${T[t][0]} ist leer. Die Wache bekommt keinen Sold und kämpft nur halbherzig.`)})}
/* Einwohner: Arbeit und Wohnraum gehören zusammen. Jede Stelle in einem Betrieb und jeder Wohnplatz trägt JOBP Leute (Familie, Gesinde, Krämer).
   S.pb[t] = Leute, die von den alten Gewerben der Stadt leben. Die Stadt wächst bis zum kleineren von beidem, mal Versorgung und Steuern. */
const JOBP=12,WIDEP=1200;
function popPlan(t){const all=[S,...famOthers()],jobs=sum(all.map(F=>F.kon?.[t]?bizStaff(F.kon[t]):0)),beds=sum(all.map(F=>sum((F.homes?.[t]||[]).map((n,i)=>Math.max(0,n-(F.hzu?.[t]?.[i]||0))*HOUSE[i][2]))))+(S.arcs?.[t]?.publicBeds||0),pb=S.pb[t];
 const arbeit=pb*(has(t,1)?1.02:1)+jobs*JOBP,wohn=pb*1.08+beds*JOBP+(S.wide[t]||0)*WIDEP,su=supply(t),gut=(.7+.5*su)*(1+KTAX[kTax(t)][2])*(has(t,0)?1.03:1)*(has(t,3)?1.02:1);
 return{jobs,beds,arbeit,wohn,gut,su,ziel:clamp(Math.min(arbeit,wohn)*gut,1500,25000)}}
function popDay(t){const q=popPlan(t),p=S.pop[t];S.pb[t]=clamp(S.pb[t]*(1+.0004*(q.su-.55)),T[t][5]*.8,T[t][5]*2.5);
 S.pop[t]=clamp(p+clamp((q.ziel-p)*.006,-p*(has(t,3)?.0002:.001),p*.0025),1500,25000)}
function popInit(){S.pb??=T.map((x,t)=>t>=T0?0:Math.max(x[5]*.8,(S.pop[t]||x[5])-(S.kon?.[t]?bizStaff(S.kon[t])*JOBP:0)));S.kas??=T.map((_,t)=>t>=T0?0:Math.round(S.pop[t]*KASKOPF));S.ktax??=T.map(()=>1);S.kasX??=T.map(()=>0)}
function skim(t){const x=skimSum(t);if(!mayor(t)||isOwn(t)||(S.skim[t]||0)>S.t||x<=0)return false;postGold("Stadtkasse",x);S.kas[t]-=x;S.skim[t]=S.t+30;ev("kasse",t);
 if(R()<.25){S.mayor=S.mayor.filter(x=>x!==t);fame(t,-30);merit(t,-40);say(`Die Stadtkasse von ${T[t][0]} stimmt nicht! Der Rat setzt dich als Bürgermeister ab.`);return"caught"}fame(t,-2);say(`${f0(x)} Taler aus der Stadtkasse von ${T[t][0]} wandern in deine Tasche. Noch merkt es keiner.`);return true}
/* Mieter kommen nur, wenn es Arbeit gibt: je Stelle in deinen Betrieben und im Kontor sucht einer eine Wohnung, dazu ein paar Zuzügler (1 je 400
   Einwohner). Miethöhe und Versorgung entscheiden, wie viele davon einziehen. Leere Häuser kosten Unterhalt. Geschlossene Häuser
   (S.hzu[Stadt][Haustyp] = Anzahl) haben keine Mieter und kosten nur ein Viertel */
const hzu=(t,i)=>Math.min(S.hzu?.[t]?.[i]||0,S.homes[t][i]),hauf=(t,i)=>S.homes[t][i]-hzu(t,i);
function hausZu(t,i,n){if(!S.homes[t]||!(n>=0&&n<=S.homes[t][i]))return false;((S.hzu??={})[t]??=[0,0,0])[i]=Math.floor(n);return true}
// Öffentliche Stellen binden zunächst die örtlichen Arbeitskräfte. Wohnungen ziehen Fachkräfte an.
function townLabor(t,lv=rentLv(t)){
 const k=S.kon[t],militia=8+4*(S.tow[t]?.lv||0),smiths=4+(k?.forge?4:0);
 const fish=k?.biz[2]?bizLeute(k,2):0,shops=k?konStaff(k)-fish:0;
 const jobs=militia+smiths+fish+shops,beds=sum(HOUSE.map((H,i)=>hauf(t,i)*H[2]));
 const locals=Math.round(S.pop[t]/150);
 const potential=clamp(.65+.4*supply(t)+RENT[lv][2],0,1);
 const zuzug=Math.round(Math.max(8,S.pop[t]/400)*(1+2*RENT[lv][2])),arbeiter=Math.round((fish+shops)*(1+RENT[lv][2])),suchen=zuzug+arbeiter;
 const tenants=Math.min(Math.round(beds*potential),suchen);
 const publicPeople=Math.round((S.arcs?.[t]?.publicBeds||0)*clamp(.65+.4*supply(t),0,1));
 const available=locals+tenants+publicPeople,missing=Math.max(0,jobs-available);
 return{jobs,beds,suchen,zuzug,arbeiter,available,publicPeople,militia,smiths,fish,shops,tenants,missing,locals,rate:clamp((available-militia-smiths)/Math.max(1,fish+shops),0,1)}
}
const satisfaction=t=>Math.round(clamp(10+80*supply(t)+Math.min(10,S.found[t].length*2)-Math.min(20,townLabor(t).missing)+(S.fest[t]>S.t?5:0)+KTAX[kTax(t)][3]-(!isOwn(t)&&S.kasX?.[t]-S.t>XTAXREST-60?6:0)+lastMuede(t),0,100));
const occ=(t,i,lv)=>{const a=townLabor(t,lv);return a.beds?a.tenants/a.beds:0};
// Miethöhe je Stadt: niedrig bringt Ansehen und volle Häuser, hoch bringt Geld und Ärger. Normal deckt die Kosten mit etwas Gewinn.
// Stufe: Name, Faktor auf die Grundmiete, Belegung, Ansehen am Tag
const RENT=[["Sehr niedrig",.4,.15,.08],["Niedrig",.65,.1,.04],["Normal",.85,0,0],["Hoch",1.25,-.1,-.05],["Sehr hoch",1.7,-.25,-.12]];
const rentLv=t=>S.rentLv?.[t]??2,occAt=(t,i,lv=rentLv(t))=>occ(t,i,lv);
const houseRent=(t,i,lv=rentLv(t))=>HOUSE[i][2]*RENT[lv][1]*occAt(t,i,lv),houseUp=i=>HOUSE[i][2]*2;
const rentOf=t=>sum(HOUSE.map((_,i)=>hauf(t,i)*houseRent(t,i))),homeCost=t=>sum(HOUSE.map((_,i)=>(hauf(t,i)+hzu(t,i)*.25)*houseUp(i)));
// Miete am Tag bei vollem Haus und normaler Miethöhe
const rentVoll=i=>HOUSE[i][2]*RENT[2][1];
// Ansehen durch die Miethöhe am Tag, wächst bis zu vier Häusern
const mietRuf=(t,lv=rentLv(t))=>RENT[lv][3]*Math.min(1.5,.5+sum(S.homes[t])*.25);
function rentMood(){T.forEach((_,t)=>{const n=sum(S.homes[t]);if(!n)return;const lv=rentLv(t),m=Math.round(rentOf(t));fame(t,mietRuf(t,lv));ev("miete",t,null,m);if(lv<=1)ev("niedrigtag",t)})}
// Die Mauer hat einen festen Preis wie ihre Erweiterungen, Stiftungen werden mit dem Vermögen teurer
const foundCost=(t,i)=>patronCost(FOUND[i][1]*(mayor(t)?.5:1));
const safe=(x,y)=>T.some((c,t)=>Math.hypot(c[1]-x,c[2]-y)<SAFE&&has(t,2));
const lotOk=(t,lot,w,i)=>lotDa(t,lot)&&!S.lots[t][lot]&&!lotTaken(t,lot)&&(!w||lotFuer(lot,w,i));
// Alte Stände: Fischereien ziehen aus der Stadt ans Ufer, der alte Bauplatz wird frei. Reichen die Uferplätze nicht, wachsen sie zu höheren Stufen zusammen.
// Die Zahl der Stufen (kon.biz) bleibt gleich. Was gar nicht passt (mehrere Familien), arbeitet weiter, wo es steht
function fischUmzug(){let n=0;const F=[S,...(S.fams||[]).filter((f,i)=>f&&i!==S.fi)];T.forEach((_,t)=>{const frei=()=>{for(let j=UF0;j<UF0+UFER;j++)if(!F.some(f=>f.lots?.[t]?.[j]))return j;return-1};
 for(const f of F){const a=f.lots?.[t];if(!a)continue;const alt=a.map((l,j)=>!istUfer(j)&&l&&amUfer(l.w,l.i)?j:-1).filter(j=>j>=0).sort((x,y)=>(a[y].end?1:0)-(a[x].end?1:0));
  for(const j of alt){const l=a[j],z=frei();if(z>=0){a[z]=l;a[j]=null;n+=f===S;continue}if(l.end)continue;let lv=l.lv||1;
   for(let k=UF0;k<UF0+UFER;k++){const u=a[k];while(lv&&u&&!u.end&&(u.lv||1)<3){u.lv=(u.lv||1)+1;lv--}}
   if(lv)l.lv=lv;else a[j]=null;n+=f===S}}});
 if(n)say("Deine Fischereien stehen jetzt am Ufer. Die alten Bauplätze in der Stadt sind wieder frei.")}
function buildHouse(t,i,lot=freeLot(t)){const H=HOUSE[i];if(S.rank<H[3]||buildRight(t,"h")||!lotOk(t,lot,"h",i)||S.gold<H[1]+matCost(t,"h",i))return false;return startWork(t,"h",i,lot,H[1])}
const dropLot=(t,w,i)=>{const a=S.lots[t],j=a.findIndex(l=>l&&l.w===w&&l.i===i&&!l.end);if(j>=0)a[j]=null};
function improveHouse(t,lot){
 const old=S.lots[t][lot],i=old?.i+1;
 if(old?.w!=="h"||old.end||!HOUSE[i]||S.rank<HOUSE[i][3]||buildRight(t,"h"))return false;
 const price=HOUSE[i][1]-HOUSE[i-1][1];if(S.gold<price+matCost(t,"h",i))return false;
 S.homes[t][i-1]--;startWork(t,"h",i,lot,price);S.lots[t][lot].um=1;return true
}
function tearDown(t,lot){
 const a=S.lots[t][lot];if(!a||!present(t))return false;
 if(a.w==="b"&&S.kon[t])S.kon[t].biz[a.i]=Math.max(0,S.kon[t].biz[a.i]-((a.lv||1)-(a.end?1:0)));
 if(!a.end){
  if(a.w==="h")S.homes[t][a.i]--;
  if(a.w==="f")S.found[t]=S.found[t].filter(i=>i!==a.i)
 }
 S.lots[t][lot]=null;return true
}
function sellHouse(t,i){if(!S.homes[t][i])return false;if(hzu(t,i))S.hzu[t][i]=hzu(t,i)-1;S.homes[t][i]--;dropLot(t,"h",i);postGold("Hausverkauf",Math.round(HOUSE[i][1]*SELLF));return true}
// Die Stadtmauer baut die Stadt (requestWall). Die anderen Stiftungen sind dein Geschenk
function found(t,i,lot){if(i===4)return!has(t,4)&&requestWall(t);const F=FOUND[i],c=foundCost(t,i);if(i===3&&lot==null)lot=freeLot(t);if(has(t,i)||building(t,"f",i)||S.rank<F[2]||buildRight(t,"f")||(i===3&&!lotOk(t,lot,"f",i))||S.gold<c+matCost(t,"f",i))return false;return startWork(t,"f",i,i===3?lot:-1,c)}

// Stadtgespräch: was man sich auf dem Markt erzählt, wechselt täglich
function gossip(t){const day=Math.floor(S.t),a=[];
 for(const e of S.ev)if(e.t!==t)a.push(e.k<1?`In ${T[e.t][0]} soll ${G[e.g][0]} knapp sein.`:`In ${T[e.t][0]} gibt es ${G[e.g][0]} angeblich spottbillig.`);
 for(const p of S.pir){const n=nearest([p.x,p.y]);a.push(`Fischer haben ${p.name} vor ${T[n][0]} gesehen.`)}
 const lg=legendObj();if(lg){const q=lg.x!=null?[lg.x,lg.y]:here(lg),n=nearest(q),w=`Seeleute schwören, sie hätten die ${lg.legend} vor ${T[n][0]} gesehen, mit goldenem Schimmer am Rumpf.`;for(let i=0;i<4;i++)a.push(w)}
 for(const o of S.riv)if(!o.legend&&grade(o)>=PRACHT){const n=o.at>=0?o.at:nearest(here(o));a.push(`Ein Prachtschiff von ${S.houses[o.house||0]?.n||"einem Handelshaus"} soll bei ${T[n][0]} unterwegs sein.`)}
 const u=urgent(t);if(u)a.push(u.d>0?`Wer bringt uns endlich ${G[u.g][0]}?`:`Wir ersticken in ${G[u.g][0]}!`);
 if(supply(t)<.4)a.push("Die Leute murren, es fehlt an allem.");if(S.rep[t]>50)a.push(mayor(t)?"Da kommt unser Bürgermeister!":`Da kommt der ehrbare Kaufmann aus ${T[HOME][0]}!`);
 if(iceOn()&&T[t][2]<ICE_Y+80)a.push("Das Eis im Hafen knarzt die ganze Nacht.");
 a.push(pick(["Der Hering zieht dieses Jahr spät.","Der Wind dreht, sagt der alte Lotse.","Im Hafen wird wieder gebaut.","Man sagt, Bernstein bringt Glück auf See."]));
 return a[(day*7+t)%a.length]}

/* Wehrtürme: wenige, aber starke. Vier Plätze an den Ecken der Stadt (Reihenfolge wie P.tow), jeder mit Stufe 0 bis 3 in S.tow[t].at. lv ist die Stufe der ganzen Wehranlage aus der Summe.
   Fällt ein Turm im Gefecht, ist er weg: r={Platz: Tag} ist eine Ruine. Bürgermeister bauen ihn gegen Geld neu, fremde Städte fangen erst nach RUINE Tagen wieder an.
   d={Platz: [Rest 0 bis 1, Tag]} ist ein beschossener Turm, er wird mit HEILT am Tag ausgebessert. w={n, t}: so viele Wachschiffe sind seit Tag t gesunken, Ersatz kommt nach WACHNEU Tagen */
const TOWER=[["keine",0],["Wachturm",35],["Wehrturm",70],["Steinturm",105],["Bastion",145],["Festung",200]],TOWERDAYS=30,AITOWER=120,RUINE=720,HEILT=.01,WACHNEU=60;
// Türme und Viertel heißen nach der Himmelsrichtung, in der sie im Bild liegen (oben ist Norden), also je nach Blickrichtung der Stadt anders
const turmName=(t,k)=>(k<2?"Eckturm ":"Hafenturm ")+[["Nord","Ost","West","Süd"],["Nord","West","Ost","Süd"],["West","Süd","Nord","Ost"],["Ost","Süd","Nord","West"]][blickVon(t)][k],TSTAGE=[["kein Turm",0],["Wachturm",6000],["Geschützturm",12000],["Bastion",20000]],TPTS=[0,1,3,5,8,11];
const towPts=w=>sum(w.at),towLv=n=>TPTS.reduce((l,x,i)=>n>=x?i:l,0),towNeu=w=>{w.lv=towLv(towPts(w));return w};
// So viele Türme leistet sich eine fremde Stadt: kleine einen, große ein paar. Zuerst die am Hafen. Höhere Stufen kommen mit den Jahren
const towZahl=t=>S.pop[t]<4500?1:S.pop[t]<7000?2:S.pop[t]<14000?3:4,towReihe=t=>t%2?[2,3,1,0]:[3,2,0,1],towMaxSt=t=>clamp(Math.floor((S.t-180)/720)+1,0,S.pop[t]<5500?2:3);
// Nächster Platz, an dem eine fremde Stadt baut: der mit der kleinsten Stufe. Ruinen bleiben lange liegen. null: nichts zu tun
function towNext(t){const w=S.tow[t],L=towReihe(t).slice(0,towZahl(t)).filter(k=>w.at[k]<towMaxSt(t)&&!(w.r?.[k]>S.t-RUINE));return L.length?L.reduce((a,b)=>w.at[b]<w.at[a]?b:a):null}
// Alte Stände hatten acht Plätze. Fremde Städte behalten, was zu ihrer Größe passt, wer selbst regiert, behält seine Stufe
function towFix(){let alt=false;S.tow.forEach((w,t)=>{if(w.at?.length===4)return;const mein=isOwn(t)||[S,...S.fams||[]].some(x=>x?.mayor?.includes(t)),lv=Math.min(5,w.lv||0),R4=mein?towReihe(t):towReihe(t).slice(0,towZahl(t)),st=mein?3:Math.max(1,towMaxSt(t)),bau=w.b;alt||=!!w.at&&lv>0;
  w.at=[0,0,0,0];for(let n=TPTS[lv];n>0;n--){const k=R4.reduce((a,b)=>w.at[b]<w.at[a]?b:a);if(w.at[k]>=st)break;w.at[k]++}towNeu(w);w.b=0;delete w.bk;delete w.bl;if(bau){const k=mein?w.at.indexOf(Math.min(...w.at)):towNext(t);if(k!=null&&w.at[k]<3){w.b=bau;w.bk=k}}});
 if(alt)S.log?.unshift([S.t,"Die Städte haben ihre Wehranlagen neu geordnet: Statt acht kleiner Türme stehen jetzt höchstens vier starke an den Ecken."])}
const turmHp=(w,k)=>{const d=w.d?.[k];return d?Math.min(1,d[0]+(S.t-d[1])*HEILT):1},towStr=n=>{const l=towLv(n);return Math.round(l<5?TOWER[l][1]+(TOWER[l+1][1]-TOWER[l][1])*(n-TPTS[l])/(TPTS[l+1]-TPTS[l]):200+(n-11)*25)};
const towerStr=t=>{const w=S.tow[t],n=towPts(w);return n?Math.round(towStr(n)*sum(w.at.map((x,k)=>x*turmHp(w,k)))/n*(kasLeer(t)?.6:1)):0};
function buildTower(t,k){const w=S.tow[t];k??=w.at.indexOf(Math.min(...w.at));if(!mayor(t)||w.b||!(w.at[k]<3))return false;const q=TSTAGE[w.at[k]+1],neu=w.r?.[k]!=null;if(!kasPay(t,q[1]))return false;w.b=Math.floor(S.t)+TOWERDAYS*(neu?2:1);w.bk=k;w.by=S.fi||0;say(`In ${T[t][0]} beginnt der Bau: ${turmName(t,k)}, ${neu?"Wiederaufbau aus der Ruine":q[0]}. Fertig am ${dstr(w.b)}.`);return true}
function towerDone(t){const w=S.tow[t],k=w.bk??w.at.indexOf(Math.min(...w.at));w.at[k]=Math.min(3,w.at[k]+1);w.b=0;delete w.bk;delete w.by;delete w.r?.[k];delete w.d?.[k];towNeu(w);return`${T[t][0]}: ${turmName(t,k)} ist jetzt ${TSTAGE[w.at[k]][0]} (Stufe ${w.at[k]} von 3).`}
// Ein Turm fällt: zurück bleibt eine Ruine, auch ein laufender Ausbau ist hin
function turmFaellt(t,k){const w=S.tow[t];if(!w.at[k])return false;w.at[k]=0;(w.r??={})[k]=Math.floor(S.t);delete w.d?.[k];if(w.bk===k){w.b=0;delete w.bk}towNeu(w);return true}
// Folgen eines Gefechts vor der Stadt: L=[[Platz, Rest in Prozent]], weg = gesunkene Wachschiffe. Gibt die gefallenen Türme zurück
function wehrSchaden(t,L,weg=0){const w=S.tow[t],aus=[];for(const[k,hp]of L||[])if(!(hp>0)){if(turmFaellt(t,k))aus.push(turmName(t,k))}else if(hp<100&&w.at[k])(w.d??={})[k]=[hp/100,Math.floor(S.t)];if(weg>0)w.w={n:wachWeg(t)+weg,t:Math.floor(S.t)};if(aus.length)say(T[t][0]+":"+turmTx(aus));return aus}
const wachWeg=t=>{const q=S.tow[t].w;return q&&S.t<q.t+WACHNEU?q.n:0},turmTx=L=>L.length?` ${L.length>1?`${L.slice(0,-1).join(", ")} und ${L.at(-1)} sind`:`Der ${L[0]} ist`} nur noch ${L.length>1?"Ruinen":"eine Ruine"}, der Wiederaufbau dauert Jahre.`:"";
// Weitere Vorhaben des Bürgermeisters
/* Stadtmauer: Die Stadt baut. Als Bürgermeister gibst du den Auftrag, und die Stadtkasse zahlt den Lohn. Ohne Amt baut der Rat, sobald du den Lohn spendest.
   Ziegel und Holz kauft die Stadtkasse jeden Tag am Markt. Gespendetes (mauerSpende) wird zuerst verbaut. In der eigenen Stadt bist du die Stadtkasse, dort zählt auch, was im Kontor liegt.
   k 0 ist die Mauer um die Altstadt (danach steht FOUND 4), 1 bis WIDEMAX die Viertel davor.
   S.wbau[t]={k, p Fortschritt 0 bis 1, z und h verbaute Ziegel und Holz, sp [Ziegel, Holz] gespendet und noch nicht verbaut, f Familie, w ruht seit, m letzte Meldung (höchstens alle 30 Tage), g Taler für Zugekauftes} */
const FEAST=1500,wideK=t=>has(t,4)?(S.wide[t]||0)+1:0,wideCost=t=>8000*wideK(t)||FOUND[4][1],wideMat=k=>k?[150+100*(k-1),40+20*(k-1)]:[BUILD.f[4][2],BUILD.f[4][1]],wideTage=k=>k?30+10*k:BUILD.f[4][0],
 WSEITE=[["Südosten","Nordwesten","Nordosten"],["Südwesten","Nordosten","Nordwesten"],["Südosten","Nordwesten","Südwesten"],["Südwesten","Nordosten","Südosten"]],wideSeite=(k,t)=>WSEITE[blickVon(t)][(k-1)%3],MAUERG=[10,1],
 // Neue Bauplätze durch die k-te Erweiterung: das Viertel selbst und bis zu 8 weitere in der Altstadt
 wideGain=(t,k)=>{const b=isOwn(t)?ownLots(t):6+Math.floor(S.pop[t]/1200),n=x=>Math.min(LOTSIN,b+8*x);return weitLots(halb(t),k).length+n(k)-n(k-1)},widePlus=t=>wideGain(t,wideK(t));
const wideKasse=t=>mayor(t)&&!isOwn(t),wideGeld=t=>wideKasse(t)?kasOf(t):S.gold;
// Leer heißt: geht
function wideNo(t){const k=wideK(t);if(k>WIDEMAX)return"Weiter lässt sich die Mauer nicht hinausschieben.";if(S.wbau?.[t]||building(t,"f",4))return"Die Stadt baut schon an der Mauer.";
 return!wideKasse(t)&&buildRight(t,"f")||(!k&&!wideKasse(t)&&S.rank<FOUND[4][2]?`Erst ab Rang ${RANKS[FOUND[4][2]][0]}.`:wideGeld(t)<wideCost(t)?wideKasse(t)?"In der Stadtkasse fehlt Geld.":"Zu wenig Geld.":"")}
function requestWall(t){if(wideNo(t))return false;const k=wideK(t),c=wideCost(t);
 // Ohne Amt läuft der Lohn als Spende durch die Stadtkasse und bringt Ansehen wie jede Spende
 if(!wideKasse(t)&&!isOwn(t)&&!donate(t,c)||!kasPay(t,c))return false;
 (S.wbau??={})[t]={k,p:0,z:0,h:0,sp:[0,0],f:S.fi??0,w:0};say(`${T[t][0]} baut ${k?`die Stadtmauer weiter nach ${wideSeite(k,t)}`:"eine Stadtmauer um die Altstadt"}. ${isOwn(t)?"Ziegel und Holz holen die Maurer aus deinem Kontor, was fehlt, vom Markt.":"Ziegel und Holz kauft die Stadt am Markt."}`);return true}
// Was heute verbaut wird: p neuer Fortschritt, L=[[Ware, gespendet, aus dem Kontor, vom Markt]], zu Taler. Fehlt etwas, geht es langsamer. no: Geld, Ziegel oder Holz, wenn gar nichts geht
function mauerTag(t){const b=S.wbau[t],M=wideMat(b.k),da0=[b.z,b.h],ko=isMine(t)?S.kon[t]:null,sp=i=>b.sp?.[i]||0,im=i=>ko?Math.floor(ko.hold[MAUERG[i]]):0,da=[0,1].map(i=>sp(i)+im(i)+Math.floor(S.stock[t][MAUERG[i]]));
 const soll=p=>M.map((m,i)=>Math.round(m*p)-da0[i]);let p=Math.min(1,b.p+1/wideTage(b.k)),n=soll(p);const q=n.map((x,i)=>x>0?Math.min(1,da[i]/x):1),k=q[0]<=q[1]?0:1;
 if(q[k]<.25)return{no:k?"Holz":"Ziegel"};if(q[k]<1){p=b.p+q[k]/wideTage(b.k);n=soll(p).map((x,i)=>Math.min(x,da[i]))}
 const L=n.map((x,i)=>{const s=Math.min(x,sp(i)),o=Math.min(x-s,im(i));return[MAUERG[i],s,o,x-s-o]}),zu=Math.round(sum(L.map(([g,,,m])=>m*price(t,g))));
 return{p:p>.9999?1:p,L,zu,no:zu>kasOf(t)?"Geld":""}}
function mauerDay(){for(const id of Object.keys(S.wbau||{})){const t=+id,b=S.wbau[t];if(b.f!==(S.fi??0))continue;const x=mauerTag(t);
  // Erst nach drei Tagen Stillstand melden: Am Markt kommt oft am nächsten Tag wieder etwas herein
  if(x.no){b.w||=Math.floor(S.t);if(S.t-b.w>=3&&(!b.m||S.t-b.m>=30)){b.m=Math.floor(S.t);finMsg(`Der Mauerbau in ${T[t][0]} ruht: ${mauerWarum(t,x.no)}`)}continue}
  x.L.forEach(([g,s,o,m],i)=>{if(s)b.sp[i]-=s;if(o){const k=S.kon[t];k.paid[g]*=1-o/k.hold[g];k.hold[g]-=o}S.stock[t][g]-=m;b[i?"h":"z"]+=s+o+m});
  if(x.zu){kasPay(t,x.zu);b.g=(b.g||0)+x.zu}b.p=x.p;b.w=0;if(b.p>=1)widen(t)}}
const mauerWarum=(t,no)=>no==="Geld"?isOwn(t)?"Dir fehlt das Geld für Ziegel und Holz.":"Die Stadtkasse ist leer. Eine Spende hilft.":`Am Markt gibt es ${no==="Holz"?"kein Holz":"keine Ziegel"}. ${isOwn(t)?"Bring welche ins Kontor.":"Wer welche hat, kann sie spenden."}`;
// Ziegel oder Holz spenden, aus den Schiffen im Hafen und dem Kontor, höchstens was noch fehlt. Bringt Ansehen wie jede Wohltat und immer Verdienste
const mauerFehlt=(t,g)=>{const b=S.wbau?.[t],i=MAUERG.indexOf(g);return b&&i>=0?Math.max(0,wideMat(b.k)[i]-(i?b.h:b.z)-(b.sp?.[i]||0)):0},mauerLob=(t,g,n)=>Math.min(civicLeft(t),100-S.rep[t],Math.floor(10*n*G[g][1]/(500*patronScale()))/10);
function mauerSpende(t,g,n){n=Math.floor(Math.min(+n||0,mauerFehlt(t,g),haveAt(t,g)));if(n<1||banned(t))return 0;const k=give(t,g,n);if(!k)return 0;const b=S.wbau[t];(b.sp??=[0,0])[MAUERG.indexOf(g)]+=k;
 const r=isOwn(t)?0:civicGain(t,mauerLob(t,g,k));merit(t,Math.max(r,k*G[g][1]/500));ev("mauerspende",t,g,k);say(`Du spendest ${k} ${G[g][0]} für die Stadtmauer von ${T[t][0]}.${r>=.1?` Ansehen +${String(+r.toFixed(1)).replace(".",",")}.`:""}`);return k}
function widen(t){const k=S.wbau[t].k,a=plots(t);delete S.wbau[t];if(!has(t,4))S.found[t].push(4);
 if(!k){ev("stiftung",t,4);civicGain(t,5);merit(t,30);finMsg(`Die Stadtmauer um die Altstadt von ${T[t][0]} steht. Alle wissen, wer das angestoßen hat.`);return}
 S.wide[t]=(S.wide[t]||0)+1;fame(t,4);merit(t,20);ev("erweitern",t);finMsg(`Die neue Stadtmauer von ${T[t][0]} steht! Im ${wideSeite(S.wide[t],t)} ist ein ganzes Viertel dazugekommen: ${plots(t)-a} neue Bauplätze.`)}
function feast(t){if(!mayor(t)||(S.fest[t]||0)+FESTREST>S.t&&S.fest[t]>0||!kasPay(t,FEAST,"Stadtfest"))return false;S.fest[t]=S.t+FESTDAYS;fame(t,6);ev("fest",t);say(`Ganz ${T[t][0]} feiert dein Stadtfest. Neue Bürger strömen herbei, und die Standgelder füllen die Stadtkasse.`);return true}
// Überfall auf eine Stadt: Türme gegen Piraten
function assault(t,p){const a=towerStr(t)*(.8+R()*.4),b=pstr(p),w=S.tow[t];
 if(a&&R()<winChance(a,b)){sinkPirate(p);say(`Die Türme von ${T[t][0]} schlagen ${p.name} in die Flucht. Der Pirat ist versenkt.`);return true}
 // Der höchste Turm verliert eine Stufe. War es die letzte, bleibt eine Ruine. In der eigenen Stadt räumen die Maurer gleich auf
 if(w.lv){const k=w.at.indexOf(Math.max(...w.at));if(w.at[k]>1){w.at[k]--;towNeu(w)}else turmFaellt(t,k);if(mayor(t)&&!w.b){w.b=Math.floor(S.t)+TOWERDAYS*2;w.bk=k}}
 const beute=kasRaub(t,.2+R()*.4);p.raub=(p.raub||0)+beute;T[t][3].forEach(g=>S.stock[t][g]*=.6);S.pop[t]*=.96;p.cool=S.t+5;say(`${p.name} überfällt ${T[t][0]}${a?" und schießt einen Turm zusammen":""}. Die Speicher sind geplündert${beute?`, und aus der Stadtkasse fehlen ${f0(beute)} Taler. Wer ihn versenkt, bekommt sie`:""}.`);return false}

/* Kapern: Piratenschiffe immer, Handelsschiffe anderer Häuser nur unter Piratenflagge */
/* Piraterie: hissen nur mit Kapitän und nur ungesehen (weit weg von Häfen und fremden Schiffen). Die Flagge bleibt oben, bis man sie einholt.
   SEEN: so weit weg müssen andere beim Hissen sein (Häfen HAFENSICHT weiter, Piraten zählen nicht). KSICHT: so nah muss ein Zeuge beim Kapern sein, KLAGEP: so oft zeigt er dich an.
   Je Stern Piraterie des Kapitäns sehen andere 8 % kürzer, im Nebel höchstens NEBELSICHT */
const SEEN=90,HAFENSICHT=30,KSICHT=45,KLAGEP=.4,sichtAuf=(s,r)=>{const q=here(s),n=r*(1-.08*Math.max(0,sk(s,4)-1));return imNebel(...q)?Math.min(NEBELSICHT,n):n};
function seenBy(s){const[x,y]=here(s),w=sichtAuf(s,SEEN);for(const t of T.keys())if(Math.hypot(T[t][1]-x,T[t][2]-y)<w+HAFENSICHT)return`die Leute von ${T[t][0]}`;
 const r=S.riv.find(r=>r.at<0&&Math.hypot(here(r)[0]-x,here(r)[1]-y)<w);return r?`ein Händler von ${S.houses[r.house||0].n}`:""}
function hoistWhy(s){if(s.jolly)return"";if(s.lead)return"Das macht das Führungsschiff des Konvois.";if(!capOf(s))return"Dafür braucht es einen Kapitän an Bord.";if(!s.guns&&!members(s).some(m=>m.guns))return"Dafür braucht es Waffen.";
 if(s.at>=0)return"Im Hafen sieht dich jeder. Erst raus aufs Meer.";const w=seenBy(s);if(w)return`Hier sieht dich ${w}. Erst verstecken, außer Sicht von Häfen und anderen Schiffen.`;return""}
const hoist=s=>{if(s.jolly){s.jolly=false;return true}if(hoistWhy(s))return false;if(s.route){s.oldRoute=s.route;s.route=null}s.jolly=true;fear(1);ev("flagge");return true};
/* Klagen: sieht jemand das Kapern, klagt der nächste Hafen. Teuer, außer mit gutem Ansehen oder geschmiertem Richter. */
// Wer das Kapern sehen könnte: Händler oder Hafen in Sichtweite, "" wenn keiner
function sehWer(s,r){const[x,y]=here(s),w=sichtAuf(s,KSICHT);const o=S.riv.find(v=>v!==r&&v.at<0&&Math.hypot(here(v)[0]-x,here(v)[1]-y)<w);if(o)return`ein Händler von ${S.houses[o.house||0].n}`;if(nearPort(x,y,w))return"die Hafenwache";return""}
const witness=(s,r)=>R()<KLAGEP?sehWer(s,r):"";
const suitF=t=>S.rep[t]>=60?.5:S.rep[t]>=35?.8:1;
// Wo der Ruf ganz unten ist, klagt die Stadt auch ohne Zeugen (früher hat sie dafür geächtet)
const RUFKLAGE=12,rufWeg=t=>S.rep[t]<RUFKLAGE;
function sue(s,r,pz,goods,ruf){const who=witness(s,r);if(!who&&!ruf)return"";const t=nearest(here(s)),base=pz?Math.max(400,shipPrice(pz.k,pz.q)*.85-fixCost(pz)):300+goods*.6,amt=Math.round(base*suitF(t)/50)*50;
 if(who)ev("klage");S.suits??=[];const c={id:S.nid++,t,amt,gain:Math.round(pz?shipPrice(pz.k,pz.q)*.6+goods:goods),due:Math.floor(S.t)+frist(30),who,ship:s.name};S.suits.push(c);const x=`${who?`Gesehen! ${who[0].toUpperCase()+who.slice(1)} hat das Kapern beobachtet.`:`Niemand hat euch gesehen, aber in ${T[t][0]} traut man dir inzwischen alles zu.`} ${T[t][0]} verklagt dich: ${f0(amt)} Taler, zu zahlen bis ${dstr(c.due)} im Rathaus von ${T[t][0]}. Wer dort den Richter schmiert, kommt billiger davon. Wer nicht zahlt, wird gepfändet, mit ${PFANDZINS*100} % Aufschlag.`;finMsg(x);return x}
function paySuit(id){const c=S.suits?.find(x=>x.id===id);if(!c||S.gold<c.amt)return false;postGold("Strafen",-(c.amt));S.suits=S.suits.filter(x=>x!==c);fame(c.t,2);say(`Die Klage in ${T[c.t][0]} ist bezahlt.`);return true}
// Schmieren geht nur vor Ort mit Kapitän. Je mehr Handel-Sterne, desto billiger; nie mehr als das Doppelte der Beute.
const judgeCap=t=>S.ships.filter(v=>v.at===t&&!v.away).map(capOf).filter(Boolean).sort((a,b)=>stars(b,3)-stars(a,3))[0];
const judgeCost=c=>{const k=judgeCap(c.t),g=c.gain??c.amt;return Math.round(Math.min(2*g,Math.max(100,g*.8*(1.5-.2*(k?stars(k,3):1))))/10)*10},bribeP=c=>clamp(.45+S.rep[c.t]/200,.45,.9);
function bribeJudge(id){const c=S.suits?.find(x=>x.id===id);if(!c||!judgeCap(c.t)||S.gold<judgeCost(c))return null;postGold("Bestechung",-(judgeCost(c)));if(R()<bribeP(c)){S.suits=S.suits.filter(x=>x!==c);say(`Der Richter in ${T[c.t][0]} hat ein Auge zugedrückt. Die Klage ist vom Tisch.`);return"ok"}
 c.amt=Math.round(c.amt*1.3/50)*50;fame(c.t,-5);say(`Der Richter in ${T[c.t][0]} ist empört über den Bestechungsversuch. Die Strafe steigt auf ${f0(c.amt)} Taler.`);return"bad"}
/* Wer eine Strafe nicht bezahlt, wird gepfändet statt geächtet: Strafe plus PFANDZINS. Erst die Kasse, dann Waren aus dem Kontor in der Stadt und von Schiffen im Hafen.
   Reicht beides nicht, bleibt der Rest als Klage für 30 weitere Tage stehen, dann wieder mit Aufschlag */
const PFANDZINS=.2,pfandSoll=c=>Math.round(c.amt*(1+PFANDZINS)/10)*10;
function pfaenden(c){const t=c.t,O=T[t][0],soll=pfandSoll(c),bar=Math.min(soll,Math.max(0,Math.floor(S.gold))),w={};let rest=soll-bar;if(bar)postGold("Strafen",-bar,`Pfändung in ${O}`);
 for(const x of rest>0?[S.kon[t],...S.ships.filter(x=>x.at===t&&!x.away)].filter(Boolean):[])for(const g of[...x.hold.keys()].sort((a,b)=>x.hold[b]*G[b][1]-x.hold[a]*G[a][1])){const n=Math.min(Math.floor(x.hold[g]),Math.ceil(rest/G[g][1]));if(rest<=0||!(n>0))continue;if(x.paid)x.paid[g]*=1-n/x.hold[g];x.hold[g]-=n;w[g]=(w[g]||0)+n;rest-=n*G[g][1]}
 S.suits=S.suits.filter(x=>x!==c);rest=Math.max(0,Math.round(rest/10)*10);const W=Object.entries(w).map(([g,n])=>`${n} ${G[g][0]}`).join(", "),was=[bar?`${f0(bar)} Taler aus deiner Kasse`:"",W?`${W} aus Kontor und Schiffen`:""].filter(Boolean).join(" und ");
 let x=`Pfändung in ${O}! Du hast die Strafe nicht bezahlt: ${f0(c.amt)} Taler, mit ${PFANDZINS*100} % Aufschlag sind das ${f0(soll)}. `+(was?`Die Stadt holt sich ${was}.`:"Bei dir war nichts zu holen.");
 if(rest>0){S.suits.push({...c,id:S.nid++,amt:rest,due:Math.floor(S.t)+frist(30)});x+=` Es fehlen noch ${f0(rest)} Taler, zu zahlen bis ${dstr(S.t+frist(30))}.`}else x+=" Damit ist die Sache erledigt.";finMsg(x);return x}
function suitsDue(){for(const c of[...(S.suits||[])])if(c.due<=S.t)pfaenden(c)}
// Eine volle Flotte nimmt keine Prise mehr auf, nur ein Schiff fremder Bauweise darf immer mit
function prize(s,foe,roll=R()){const found=grade(foe)>=PRACHT?-1:rarePrize(roll);if(found<0&&fleetFull())return null;const n=found>=0?newShip(found,-1):newShip(foe.k??1,-1,foe.q||0,foe.tr||"cap");if(found<0&&foe.up)n.up={...foe.up};if(foe.legend)n.name=foe.legend;if(grade(foe)>=PRACHT){S.leg??={};S.leg.fine=(S.leg.fine||0)+1}
 if(found>=0)finMsg(`Deine Mannschaft hat ${kEin(found,1)} ${KINDS[found][0]} erbeutet! Bring sie in eine Werft, um ihre Bauweise zu erlernen.`);n.at=-1;n.anchor=here(s);n.from=nearest(n.anchor);n.hp=30;// Notbesatzung: nie so viele, dass dem Sieger selbst die Leute fehlen
 const c=Math.max(0,Math.min(minK(n.k),s.crew-1,Math.max(1,Math.min(s.crew-minK(s.k),Math.floor(s.crew*.35)))));n.crew=c;s.crew-=c;n.arms=WPN.map((_,i)=>Math.floor((foe.arms?.[i]||0)/2));while(slotsUsed(n)>KINDS[n.k][7]||armRoom(n)+n.crew/10+1>n.cap){const i=n.arms.findIndex(x=>x>0);n.arms[i]--}n.guns=sum(n.arms);refit(n);n.lead=s.id;Object.assign(n,{at:s.at,from:s.from,to:s.to,w:s.w,anchor:s.anchor,dist:s.dist});S.ships.push(n);return n}
// Die Prise fährt mit der Notbesatzung allein in den nächsten Hafen, ihre Beute bleibt an Bord. n.prise = {v: vorher, von: Sieger, d: Tag, f: 1 solange sie unterwegs ist}
function prizeHeim(n,s,v){n.prise={v,von:s.id,d:Math.floor(S.t),f:1};n.hullWarned=true;n.trackHull=true;if(s.pl!=null)n.pl=s.pl;n.crew=Math.max(1,n.crew);if(s.at>=0){n.lead=null;n.prise.f=0;return}
 n.lead=null;n.w=null;n.dist=0;n.anchor=here(s);order(n,{t:nahHafen(n)});if(n.anchor){n.lead=s.id;Object.assign(n,{from:s.from,to:s.to,w:s.w,anchor:s.anchor,dist:s.dist})}}
/* Weitere geenterte Schiffe aus demselben Gefecht (Verband, Begleitschiffe, Wachschiffe). L: [{k,q,tr,arms}], v: Vorbesitzer.
   W: Ware, die noch verteilt wird ([[Ware, Fass], …], zählt herunter). voll: so viele hatten schon vorher keinen Platz mehr.
   Fremde Bauweisen gibt es nur beim ersten Schiff. Gibt einen Satz für die Meldung zurück. */
function mehrPrisen(s,L,v,W=[],voll=0){const da=[];for(const e of(L||[]).slice(0,12)){if(!KINDS[e?.k])continue;const p=prize(s,{...e},.99);if(p){beuteRein([p],W);prizeHeim(p,s,v);da.push(p)}else voll++}
 const wo=p=>p.lead?"fährt vorerst im Konvoi mit":p.at>=0?`liegt in ${T[p.at][0]}`:`fährt nach ${T[p.to][0]}`;
 return(da.length?` ${da.length===1?"Auch dieses geenterte Schiff":"Auch diese geenterten Schiffe"} gehör${da.length===1?"t":"en"} jetzt dir: ${da.map(p=>`die ${p.name} (${label(p)}), ${wo(p)}`).join("; ")}.`:"")
  +(voll?` ${voll===1?"Ein geentertes Schiff habt":voll+" geenterte Schiffe habt"} ihr ausgeräumt und versenkt: Deine Flotte ist voll (${S.ships.length+S.orders.length} von ${maxShips()}).`:"")}
// Schneller Kampf gegen einen Zug oder Verband: Von den übrigen Schiffen ergeben sich die meisten, der Rest sinkt.
const ZUGP=.85,WACHP=.6;
const prizeLad=n=>[...n.hold.map((x,g)=>x>0?`${Math.floor(x)} ${G[g][0]}`:""),...n.arms.map((x,i)=>x>0?`${x}× ${WPN[i][0]}`:"")].filter(Boolean).join(", ")||"nichts";
const prizeTx=n=>`Die ${n.name} ${n.lead?"fährt vorerst im Konvoi mit":n.at>=0?`liegt in ${T[n.at][0]}`:`fährt mit ${n.crew===1?"einem Mann":n.crew+" Mann"} Notbesatzung nach ${T[n.to][0]}. Dort kannst du Leute anheuern, sie reparieren oder verkaufen`}. An Bord: ${prizeLad(n)}.`;
function prizeDa(s){s.prise.f=0;finMsg(`Deine Prise ist da: Die ${s.name} liegt in ${T[s.at][0]}, Zustand ${Math.round(s.hp)} %, ${s.crew} von mindestens ${minCrew(s)} Leuten. An Bord: ${prizeLad(s)}. ${built(s.at,"werft")?"Heuere Matrosen an und lass sie in der Werft reparieren, oder verkauf sie.":"Eine Werft gibt es hier nicht: Verkauf sie im Schiffsblatt, oder heuere Matrosen an und fahr sie in eine Stadt mit Werft."}`)}
// Nächste Stadt mit Werft, die das Schiff anlaufen kann, -1 wenn keine
const nahWerft=s=>{const q=here(s);let b=-1,d=1e9;T.forEach((t,i)=>{const e=Math.hypot(t[1]-q[0],t[2]-q[1]);if(e<d&&built(i,"werft")&&!banned(i)&&!zuTief(s,i)){d=e;b=i}});return b};
// Beute verteilen: erst auf die Prise, was nicht passt auf den Sieger
const beuteLad=(L,g,n)=>{let k=0;for(const x of L){const m=Math.min(fits(x,g),n-k);if(m>0){x.hold[g]+=m;k+=m}}return k};
/* Beute: Jedes besiegte Schiff zählt. Ein Händlerzug trägt seine Ladung nach Laderaum verteilt (Wachen haben keine), dazu hat jedes Schiff eine Bordkasse.
   los sagt, was aus jedem Schiff wurde, erst das Handelsschiff, dann r.esc: 2 geentert = alles, 1 versenkt = BERGT der Fässer und die halbe Kasse, 0 entkommen = nichts */
const BERGT=.6,bordkasse=(k,w)=>Math.round(shipPrice(k??1)*(.04+R()*.05)*clamp((Math.max(1,w)/2e4)**.25,1,4)/10)*10;
function zugBeute(r,los){const A=[r,...(r.esc||[])],P=A.map((e,i)=>!i||e.cargo?escHold(e):0),ges=Math.max(1,sum(P)),teil=sum(P.map((x,i)=>x*[0,BERGT,1][los[i]||0]))/ges,w=S.houses[r.house||0]?.w||0;
 return{W:rivWaren(r).map(([g,n])=>[g,Math.round(n*teil)]).filter(x=>x[1]>0),geld:sum(A.map((e,i)=>los[i]?Math.round(bordkasse(e.k,w)*(los[i]===2?1:.5)/10)*10:0)),weg:sum(P.map((x,i)=>los[i]?x:0))/ges}}
const beuteRein=(L,W)=>{for(const x of W)x[1]-=beuteLad(L,x[0],x[1])};
// Sätze für die Meldung, die Kampffenster machen daraus große Zahlen und einen Kasten (siegHtml in panels.js): „3 Schiffe geentert und 2 versenkt“, „ Beute: 17 Kerzen, 5 Wein und 1.240 Taler.“
const zugTx=(ent,tot)=>undTx([ent?`${ent} ${ent===1?"Schiff":"Schiffe"} geentert`:"",tot?`${tot}${ent?"":tot===1?" Schiff":" Schiffe"} versenkt`:""].filter(Boolean));
// voll: alle Fässer am Anfang, W: was davon keinen Platz fand
function beuteTx(voll,W,geld){const L=voll.map(([g,n],i)=>[g,n-W[i][1]]).filter(x=>x[1]>0).sort((a,b)=>b[1]*G[b[0]][1]-a[1]*G[a[0]][1]).map(([g,n])=>`${f0(n)} ${G[g][0]}`),r=sum(W.map(x=>x[1]));if(geld)L.push(f0(geld)+" Taler");
 return(L.length?` Beute: ${undTx(L)}.`:"")+(r>0?` Für ${f0(r)} ${L.length?"weitere ":""}Fässer war kein Platz.`:"")}
const escStr=e=>(armPow(e)+e.crew)*Math.sqrt(npcTough(e)),rstr=r=>escStr(r)+sum((r.esc||[]).map(escStr));
// Händler werfen manchmal Ladung über Bord, um schneller zu sein: sie treibt als Treibgut
function jettison(r,x,y){if(!(r.n>1))return 0;const m=Math.ceil(r.n/2);r.n-=m;addDrift({x,y,g:r.g,n:m,dropped:true});return m}
// Was das Kapern nach sich zieht: n Schiffe sind weg, ent davon geentert. Ansehen, Furcht, Krieg, Vermögen des Hauses, alle Zähler. Gibt [Krieg?, nächste Stadt, klagt sie auf jeden Fall?] zurück
function raubFolgen(s,r,n,ent){const hi=r.house||0,h=S.houses[hi],wr=warOn(hi),t=nearest(here(s)),ruf=!wr&&rufWeg(t);dunkelZahl(hi,n);if(!wr)T.forEach((_,i)=>fame(i,-.5));fear(wr?2:4);remember(ent?"kapern":"versenkt",t,hi);
 if(wr){warAdd(ent?4:3);h.w=Math.round(h.w*.97)}ev("kapern",null,null,n);if(S.shady)S.shady.k[hi]=(S.shady.k[hi]||0)+n;learn(s,4,.3);learn(s,2,.1);
 h.w=Math.round(h.w*.96*.985**(n-1));hausWeh(h,.97*.99**(n-1));mood(hi,-15);if(!wr){fame(t,-6);T.forEach((_,i)=>fame(i,-1))}S.raids=(S.raids||0)+1;return[wr,t,ruf]}
const wareWert=(voll,W)=>sum(voll.map(([g,n],i)=>(n-W[i][1])*G[g][1]));
/* Ein Händler ist besiegt. vor = {kopf, esc, ent, mehr}: was aus dem Handelsschiff wurde (2 geentert, 1 versenkt, 0 entkommen), welche Begleiter weg sind (Stellen in r.esc),
   welche davon geentert sind, und die weiteren Prisen [{k,q,tr,arms}]. Ohne vor teilt der ganze Zug das Schicksal des ersten Schiffs */
function rivalWon(s,r,take,vor){const h=S.houses[r.house||0],E=r.esc||[],kopf=vor?.kopf??(take?2:1),los=[kopf,...E.map((_,i)=>vor?.esc?vor.esc.includes(i)?vor.ent?.includes(i)?2:1:0:kopf)],
  N=los.length,ent=los.filter(x=>x===2).length,tot=los.filter(x=>x===1).length,n=Math.max(1,ent+tot),von=`einem Händler von ${h.n}`;
 if(kopf===2&&S.car?.act?.F114&&r.id===S.car.silber){ev("silberschiff");delete r.silver}gvRival(r,kopf===2,n);const[wr,t,ruf]=raubFolgen(s,r,n,ent);
 const B=zugBeute(r,los),W=B.W.map(x=>[...x]),p=kopf===2?prize(s,r):null,schade=kopf===2&&!p&&(r.legend||grade(r)>=PRACHT);if(p)beuteRein([p],W);
 const mehr=mehrPrisen(s,vor?.mehr,von,W,N>1&&kopf===2&&!p&&!schade?1:0);beuteRein(members(s),W);
 if(r.legend&&(p||kopf===1)&&S.leg)S.leg.end=p?"taken":"sunk";const chest=kopf===2?r.chest||0:0;if(B.geld+chest)postGold("Beute",B.geld+chest);
 // Volle Flotte: Ein ausgeräumtes Schiff wird versenkt. Nur Legenden und Prachtschiffe lasst ihr ziehen, die kann man noch einmal stellen
 if(schade){rivLeer(r);r.chest=0;r.esc=[];r.cool=S.t+4}else if(kopf)sinkRival(r);else zugRest(r,los,B.weg);h.lost=(h.lost||0)+n-(kopf&&!schade?1:0);
 if(p)prizeHeim(p,s,von);const platz=`Deine Flotte ist voll (${S.ships.length+S.orders.length} von ${maxShips()})`,wer=r.legend?`Die ${r.legend}`:"Das Prachtschiff";
 const x=(N>1?`Die ${s.name} schlägt einen ${n===N?"ganzen ":""}Konvoi von ${h.n}: ${zugTx(ent,tot)}!${N>n?` ${N-n===1?"Ein Schiff entkommt":N-n+" entkommen"}.`:""}${p?` Das Handelsschiff gehört jetzt dir: die ${p.name} (${label(p)}), schwer beschädigt (Zustand ${p.hp} %). ${prizeTx(p)}`:""}`
   :p?`Die ${s.name} entert ein Schiff von ${h.n}. Es gehört jetzt dir: die ${p.name} (${label(p)}), schwer beschädigt (Zustand ${p.hp} %). ${prizeTx(p)}`
   :kopf===2?`Die ${s.name} entert ein Schiff von ${h.n}.${schade?"":` Ihr räumt es aus und versenkt es: ${platz}.`}`:`Die ${s.name} versenkt ein Schiff von ${h.n}.`)
  +(schade?` ${platz}. ${wer} ist zum Versenken zu schade, ihr lasst es leer ziehen. Mach Platz und stell es noch einmal.`:"")+mehr+beuteTx(B.W,W,B.geld)+(chest?` In der Kajüte findet ihr eine Truhe mit ${f0(chest)} Talern.`:"")
  +` In ${T[t][0]} spricht man von Piraterei.`+(wr?` Es ist Krieg: keine Klage. Kriegsstand ${S.war.pts>0?"+":""}${S.war.pts}.`:"");
 say(x);const law=wr?"":sue(s,r,p,wareWert(B.W,W)+B.geld,ruf);return law?x+" "+law:x}
// Der Rest des Zugs fährt weiter, ohne die verlorenen Schiffe und ohne deren Ladung (weg = ihr Anteil)
function zugRest(r,los,weg){r.esc=(r.esc||[]).filter((_,i)=>!los[i+1]);const k=n=>Math.round((n||0)*(1-weg));r.n=k(r.n);if(r.lad)r.lad=r.lad.map(([g,n,c])=>[g,k(n),c]).filter(x=>x[1]>0);r.cool=S.t+4}
// Nur Begleiter versenkt, das Handelsschiff entkommt oder du brichst ab: Auch diese Schiffe zählen und bringen Beute. Gibt den Satz für die Meldung zurück
function zugTeil(s,r,vor){const los=[0,...(r.esc||[]).map((_,i)=>vor?.esc?.includes(i)?1:0)],n=sum(los);if(!n)return"";gvRival(r,false,n);const[wr,,ruf]=raubFolgen(s,r,n,0),B=zugBeute(r,los),W=B.W.map(x=>[...x]);beuteRein(members(s),W);if(B.geld)postGold("Beute",B.geld);
 S.houses[r.house||0].lost=(S.houses[r.house||0].lost||0)+n;zugRest(r,los,B.weg);const law=wr?"":sue(s,r,null,wareWert(B.W,W)+B.geld,ruf);return` Aus dem Konvoi habt ihr ${zugTx(0,n)}.${beuteTx(B.W,W,B.geld)}${law?" "+law:""}`}
function rivalLost(s,r){r.cool=S.t+4;hurtRival(r,8+R()*15);fame(nearest(here(s)),-3);const x=`Die Händler wehren sich, die ${s.name} dreht beschädigt ab.`;say(x);return x}
function board(s,r,take=R()<.5){const a=fleetStr(s)*(take?.85:1)*fearBoard(),b=rstr(r),raw=winRaw(a,b),ch=raw,z=R(),win=z<raw;const q=here(s),j=R()<.35?jettison(r,q[0],q[1]):0;if(j)say(`Die Händler werfen ${j} ${G[r.g][0]} über Bord, um schneller zu sein.`);
 // Wird geentert, ergeben sich die meisten Begleiter, der Rest sinkt
 const E=r.esc||[],zug=k=>{const ent=E.map((e,i)=>R()<(e.cargo?ZUGP:WACHP)?i:-1).filter(i=>i>=0);return{kopf:k,esc:E.map((_,i)=>i),ent,mehr:ent.map(i=>E[i])}};if(win){hurt(s,a,b,2,12,.08);for(const m of members(s))m.hp=Math.max(3,m.hp);if(z>=AUTOMAX||R()<slip(s,r)*.8){r.cool=S.t+4;ev("entkommen");const x=`Die Händler sind schneller und entkommen der ${s.name}.`+badLuck(s,ch);say(x);return x}
  const dead=take?enterLoss(s,r.crew+sum((r.esc||[]).map(e=>e.crew||0))*.3|0):0;if(dead)say(`Beim Entern ${dead===1?"fällt einer deiner Leute":`fallen ${dead} deiner Leute`}.`);
  // Beim Entern kann es schiefgehen: Feuer an Bord, die Prise sinkt, nur ein Teil der Beute bleibt
  if(take&&R()<.12+(1-ch)*.3){say(`Pech beim Entern: Auf dem Händler bricht Feuer aus, das Schiff sinkt. Die Prise ist verloren.`);ev("prisefeuer");const x=rivalWon(s,r,false,zug(1)),y=badLuck(s,ch);if(y)say(y.trim());return"Die Prise ist gesunken. "+x+y}
  const x=rivalWon(s,r,take,take?zug(2):null)+(dead?` Beim Entern ${dead===1?"fällt einer deiner Leute":`fallen ${dead} deiner Leute`}.`:""),y=badLuck(s,ch);if(y)say(y.trim());return x+y}hurt(s,a,b,12,20,.3);for(const m of members(s))m.hp=Math.max(1,m.hp);return rivalLost(s,r)}

/* Selbst Pirat spielen: eine Stadt überfallen. Hohe Beute, aber Ächtung. */
const guard=t=>({name:"Stadtwache von "+T[t][0],arms:kit(14+S.pop[t]/700+S.t/60,12),crew:Math.round(14+S.pop[t]/450),k:8});
// Große Städte halten zwei Wachschiffe. Wer geplündert wurde, heuert für zwei Jahre eins dazu an
const guardN=t=>Math.max(0,(S.pop[t]<7000?1:2)+(S.raubT?.[t]!=null&&S.t<S.raubT[t]+RUINE?1:0)-wachWeg(t)),defense=t=>towerStr(t)+guardN(t)*pstr(guard(t));
/* Stadt angreifen: unter Piratenflagge vor den Hafen segeln (s.vor = Stadt, vor der das Schiff liegt).
   Beute: Stadtkasse, Geld der Kaufleute (RAUBKOPF je Einwohner, wächst in einem Jahr nach) und Waren. Jeder Mann trägt höchstens RAUBMANN Taler */
const RAUBKOPF=30,RAUBMANN=1500,RAUBREST=90;
const raubVoll=t=>S.raubT?.[t]!=null?clamp((S.t-S.raubT[t])/360,0,1):1,raubMax=s=>sum(members(s).map(m=>m.crew||0))*RAUBMANN,raubGeld=(s,t)=>Math.min(raubMax(s),Math.round(S.kas[t]*.8+S.pop[t]*RAUBKOPF*raubVoll(t)*(1+.1*(sk(s,4)-1))));
function raidWhy(s,t){if(!s.jolly)return"Nur unter Piratenflagge.";if(s.at>=0||s.vor!==t)return"Erst vor die Stadt segeln.";if(t===HOME)return"Deine Heimatstadt greifen deine Leute nicht an.";if(isOwn(t))return"Eine eigene Stadt greifst du nicht an.";if(!members(s).some(m=>m.guns))return"Dafür braucht es Geschütze an Bord.";
 if(S.raubT?.[t]!=null&&S.t<S.raubT[t]+RAUBREST)return`Hier ist nach dem letzten Überfall nichts zu holen. Wieder ab dem ${dstr(S.raubT[t]+RAUBREST)}.`;return""}
const banned=t=>!isMine(t)&&(S.ban?.[t]||0)>S.t;
// Badehaus: Ratsherren schmieren hebt die Ächtung auf, Gerüchte schaden der Konkurrenz
const atTown=t=>S.ships.some(s=>s.at===t&&!s.away)||!!S.kon[t];
const bribeCost=t=>banned(t)?patronCost(Math.round(((S.ban[t]-S.t)*S.pop[t]/80+500)/100)*100):0;
function bribe(t){const c=bribeCost(t);if(!c||!atTown(t)||S.gold<c)return false;postGold("Bestechung",-(c));S.ban[t]=S.t;S.rep[t]=Math.max(S.rep[t],5);ev("bestechung",t);say(`Ein paar Beutel Taler im Badehaus von ${T[t][0]}: Die Ratsherren haben plötzlich alles vergessen.`);return true}
const rumorCost=t=>patronCost(Math.round((200+S.pop[t]/20)/50)*50);
function rumor(t){
 const c=rumorCost(t),h=rumorTarget();if(!h||rumorNo(t)||banned(t)||!atTown(t)||S.gold<c)return false;
 postGold("Gerüchte",-c);const drop=Math.min(3,houseRep(h));h.rep=houseRep(h)-drop;h.gz=[...gerNeu(h),[Math.floor(S.t),t]];
 ev("geruecht",t);say(`Das Ansehen von ${h.n} sinkt um ${drop} auf ${h.rep}.`);return true
}
function townWon(s,t){const ms=members(s);let n=0;for(const m of ms){m.hp=Math.max(5,m.hp);const goods=G.map((_,g)=>g).sort((a,b)=>G[b][1]-G[a][1]);for(const g of goods){const k=Math.min(Math.floor(S.stock[t][g]*.8),fits(m,g));if(k>0){m.hold[g]+=k;S.stock[t][g]-=k;n+=k}}}
 const max=raubMax(s),kas=kasRaub(t,.6+R()*.4,max),haus=isOwn(t)?0:Math.min(max-kas,Math.round(S.pop[t]*RAUBKOPF*(.75+R()*.5)*raubVoll(t)*(1+.1*(sk(s,4)-1)))),gold=kas+haus;postGold("Beute",gold);(S.raubT??={})[t]=S.t;delete s.vor;fear(8);learn(s,4,.5);ev("stadtraub",t);S.rep[t]=0;T.forEach((_,i)=>fame(i,-8));S.ban[t]=S.t+180;S.pop[t]*=.95;S.raids=(S.raids||0)+1;
 const r=`Die ${s.name} plündert ${T[t][0]}: ${f0(gold)} Taler (${f0(kas)} aus der Stadtkasse, ${f0(haus)} aus den Häusern der Kaufleute) und ${n} Fässer Waren.${gold>=max?" Mehr konnten deine Leute nicht tragen.":""} Die Stadt ächtet dich für ein halbes Jahr, überall spricht man schlecht über dich.`;say(r);return r}
function townLost(s,t){delete s.vor;const V=verlNeu(),gone=members(s).filter(m=>m.hp<=0),da=members(s).filter(m=>m.hp>0);for(const m of da)loot(m,.3,V);for(const m of members(s))m.crew=Math.ceil(m.crew*.5);fame(t,-15);S.ban[t]=S.t+90;for(const m of members(s))m.hp=Math.max(m.hp,1);gone.forEach(m=>{say(`Die ${m.name} sinkt vor ${T[t][0]}.`);bergen(m,da,V);lose(m)});
 const r=`Der Überfall auf ${T[t][0]} ist gescheitert. Die Stadtwache hat die ${s.name} zurückgeschlagen.${verlTx(V)}`;say(r);return r}
function assaultTown(s,t){if(isOwn(t))return"";const a=fleetStr(s),b=defense(t),win=R()<winChance(a,b),da=S.tow[t].at.flatMap((n,k)=>n?[k]:[]);S.fights++;
 // Beim Sieg liegen alle Türme in Trümmern, bei einer Niederlage hat vielleicht einer dran glauben müssen
 if(win){const N=guardN(t);hurt(s,a,b,10,30,.15);const r=townWon(s,t);return r+turmTx(wehrSchaden(t,da.map(k=>[k,0]),N))}
 hurt(s,a,b,30,40,.35);const aus=da.length&&R()<Math.min(.6,a/Math.max(1,b)*.6)?wehrSchaden(t,[[pick(da),0]]):[];return townLost(s,t)+turmTx(aus)}

/* Aufträge im Rathaus */
// Großauftrag im Heimatrathaus: etwa drei im Jahr (frühestens alle BULKGAP Tage), dafür gut bezahlt. 60 Tage zum Annehmen, 180 zum Liefern
const BULKGAP=120;
function grandOrder(day){
 if(day<30||day-(S.bulkT??-BULKGAP)<BULKGAP||S.jobs.some(j=>j.bulk)||S.offers.some(o=>o.bulk))return;
 const wealth=worth(),level=wealth>=1e6?3:wealth>=500000?2:wealth>=200000?1:0;
 if(!level)return;
 const to=pick(T.map((_,t)=>t).filter(t=>t!==HOME&&!banned(t)));
 if(to==null)return;
 const g=pick([0,1,2,3,4,5,6,10]),n=level*500,pay=level*100000;
 S.bulkT=day;S.offers.push({type:"lief",bulk:n,id:S.nid++,t:HOME,to,g,n,pay,end:day+frist(60),due:day+frist(180)});
 say(`Großauftrag im Rathaus von ${T[HOME][0]}! ${n} ${G[g][0]} nach ${T[to][0]} für ${f0(pay)} Taler. Teillieferungen möglich.`)
}
// Lieferauftrag: Warenwert × 1,15–1,4 plus (100 + 30 je Reisetag) × F. Der Warenwert wächst nicht mit dem Vermögen.
const orderReward=o=>o.bulk?o.pay:o.ware!=null?o.ware+scaledReward(o.pay-o.ware):scaledReward(o.pay);
// Höchstens ein Lieferauftrag je 30 Tage (Großaufträge, Briefe und Gäste zählen nicht)
const LIEFGAP=30,liefWait=()=>S.liefT==null?0:Math.max(0,Math.ceil(S.liefT+LIEFGAP-S.t));
function newOffer(t){const o=newOffer0(t);if(o&&(t===S.hanse||S.elder?.me)){const x=(t===S.hanse?1.5:1)*(S.elder?.me?1.2:1);if(o.ware!=null)o.ware=Math.round(o.ware*x/10)*10;o.pay=Math.round(o.pay*x/10)*10;if(t===S.hanse)o.hanse=true}return o}
// Reisetage für eine Lieferung nach „to“: von der ausschreibenden Stadt t über den nächsten Ort, der die Ware herstellt (am Ziel gibt es sie nicht zu kaufen)
const holWeg=(t,to,g)=>{const d=Math.min(...T.map((x,i)=>i!==to&&x[3].includes(g)?(i===t?0:eta(t,i,1))+eta(i,to,1):1e9));return d<1e9?d:to===t?0:eta(t,to,1)};
function newOffer0(t){const r=R(),id=S.nid++;
 if(r<.12&&S.nests.length){const n=pick(S.nests);if(!S.offers.some(o=>o.nid===n.id)&&!S.jobs.some(o=>o.nid===n.id))return{id,type:"nest",t,nid:n.id,name:n.name,...(n.lager?{lager:1}:{}),pay:n.lager?Math.round((400+n.guns*80)/50)*50:Math.round((1500+n.guns*150)/100)*100,rep:n.lager?0:8,due:S.t+frist(150),end:S.t+frist(30)}}
 if(r<.3&&S.pir.length){const p=pick(S.pir);if(!p.flot&&!hatRaub(p)&&!S.offers.some(o=>o.pid===p.id)&&!S.jobs.some(o=>o.pid===p.id))return{id,type:"jagd",t,pid:p.id,name:p.name,pay:kopfLohn(p),due:S.t+frist(90),end:S.t+frist(25)}}
 // Lieferauftrag: für die eigene Stadt oder ausgeschrieben für eine andere
 if(r<.65){const to=R()<.6?pick(T.map((_,i)=>i).filter(i=>i!==t)):t,g=pick(T[to][4]),n=clamp(Math.round(G[g][2]*popK(to)*(.25+R()*.35)/5)*5,10,120),d=holWeg(t,to,g),eil=R()<.2;
  const ware=Math.round(n*G[g][1]*(1.15+R()*.25)*(eil?1.4:1)/10)*10,pay=ware+Math.round((100+d*30)*(eil?1.4:1)/10)*10;
  return{id,type:"lief",t,to,g,n,eil,ware,pay,rep:pay>2500?20:pay>1300?8:0,due:S.t+frist(eil?Math.ceil(d*1.3)+10:25+d+Math.floor(R()*20)),end:S.t+frist(20)}}
 let to;do to=Math.floor(R()*T.length);while(to===t);const d=eta(t,to,1);
 return{id,type:R()<.5?"brief":"gast",t,to,pay:Math.round((120+d*45+(R()*80))/10)*10,due:S.t+frist(Math.ceil(d*1.7)+4),end:S.t+frist(15)}}
// Aufträge gibt es nur persönlich im Rathaus: mit einem Schiff im Hafen oder über das eigene Kontor
const present=t=>!banned(t)&&atTown(t);
/* Lohnregel: Lohn = max(Grundlohn × F, Anteil × Rechenwert). F wächst mit dem Vermögen bis 4.
   Anteil nach Aufwand A1–A5 (0,2 / 0,5 / 1,5 / 3 / 6 %). Über 2 Mio zählt das Vermögen nur zu einem Viertel, ohne Deckel.
   A4 bringt 1 Meisterbrief, A5 2 oder 3. Gilt für Karriere, Geschichten, Stadtgeschichten Stufe 3 und Ehrenaufgaben, nicht für Großvorhaben. */
const AUFWAND=[.002,.005,.015,.03,.06],lohnF=()=>clamp(Math.sqrt(Math.max(0,worth())/6000),1,4);
const rechenwert=(V=worth())=>{V=Math.max(0,V);return V<=2e6?V:2e6+(V-2e6)/4};
const aufwand=g=>g<500?0:g<2000?1:g<6000?2:g<15000?3:4;
const lohn=(pay,a=aufwand(pay))=>pay>=100?Math.round(Math.max(pay*lohnF(),AUFWAND[clamp(a,0,4)]*rechenwert())/10)*10:pay;
const lohnBriefe=(a,g=0)=>a>=4?(g>=20000?3:2):a===3?1:0;
// Kleine Aufträge (Kopfgeld, Briefe, Gäste) und der Lohnanteil von Lieferungen und Bitten: nur Grundlohn × F
const scaledReward=pay=>pay>=100?Math.round(pay*lohnF()/10)*10:pay;
function accept(o,sel){if(S.jobs.length>=4)return"Du hast schon vier offene Aufträge.";if(o.type==="lief"&&!o.bulk&&liefWait())return`Einen Lieferauftrag nimmst du höchstens alle ${LIEFGAP} Tage an. Der nächste geht in ${liefWait()} Tag${liefWait()>1?"en":""}.`;if(!present(o.t))return`Aufträge holst du persönlich im Rathaus von ${T[o.t][0]} ab: Leg dort mit einem Schiff an oder eröffne ein Kontor.`;
 if(S.rep[o.t]<(o.rep||0))return`Der Rat von ${T[o.t][0]} vertraut dir so einen großen Auftrag noch nicht an. Dein Ansehen dort muss erst wachsen.`;const ship=(o.type==="brief"||o.type==="gast")?(sel&&sel.at===o.t&&!sel.away?sel:S.ships.find(s=>s.at===o.t&&!s.away)):null;
 if((o.type==="brief"||o.type==="gast")&&!ship)return"Dafür muss ein Schiff von dir im Hafen liegen.";
 S.offers=S.offers.filter(x=>x!==o);if(o.type==="lief"&&!o.bulk)S.liefT=Math.floor(S.t);S.jobs.push({...o,pay:orderReward(o),ship:ship?.id});ev("annahme",o.t);ev("annahme."+o.type,o.t);say(`Auftrag angenommen: ${jobText(o)}.`);return null}
const dest=j=>j.type==="lief"?j.to??j.t:j.type==="jagd"||j.type==="nest"?-1:j.to;
const jobText=o=>o.type==="nest"?`Hebe das ${o.lager?"Räuberlager":"Versteck"} ${o.name} aus`:o.type==="lief"?`${o.bulk?"Großauftrag · noch ":""}${o.n} ${G[o.g][0]} nach ${T[dest(o)][0]}`:o.type==="jagd"?`Kopfgeld auf ${o.name}${o.raub?o.raub>1?`, ${o.raub} Schiffe zurückgeholt`:", dein Schiff zurückgeholt":""}`:o.type==="brief"?`Brief nach ${T[o.to][0]}`:`Reisende nach ${T[o.to][0]}`;
// Lieferung aus einem Schiff oder Kontor in der Auftragsstadt
function deliver(j,x){if(j.bulk)return deliverTogether(j,x.at,x);if(j.type!=="lief"||x.at!==dest(j)||x.hold[j.g]<j.n)return false;const c=x.paid[j.g]/x.hold[j.g]*j.n;x.hold[j.g]-=j.n;x.paid[j.g]-=c;S.stock[dest(j)][j.g]+=j.n;done(j);return true}
/* Karten am Rand (S.abh, Anzeige in glockui.js): geschafft (ok 1, der Lohn g wartet aufs Abholen) oder geplatzt (ok 0).
   Verloren geht nichts: Reicht das Geld am Zahltag nicht oder liegt ein Lohn LOHNT Tage, kommt er von allein in die Kasse. */
const LOHNT=30,LOHNMAX=12;
function karte(ok,ti,tx,g=0,b="Aufträge",x=""){const A=S.abh??=[];A.push({id:S.nid++,ok:ok?1:0,ti,tx,g:Math.round(g),b,d:Math.floor(S.t),...(x?{x}:{})});
 const w=A.filter(o=>!o.ok);if(w.length>4)karteWeg(w[0].id);const v=S.abh.filter(o=>o.ok);if(v.length>LOHNMAX)lohnHolen(v[0].id)}
// Worum es ging (Antippen des Textes auf der Karte): je Zeile ein Absatz
function jobInfo(j,ok){const z=dest(j)>=0?T[dest(j)][0]:"",was=j.type==="lief"?`Liefere ${j.n} ${G[j.g][0]} im Rathaus von ${z} ab.`:j.type==="brief"?`Bring einen Brief nach ${z}.`:j.type==="gast"?`Bring Reisende nach ${z}.`:j.type==="jagd"?`Finde und besiege ${j.name}${j.raub?" und hol zurück, was dir gehört":""}.`:`Finde das Versteck ${j.name} und heb es aus.`;
 return[`Vom Rathaus in ${T[j.t][0]}${j.eil?", eilig":""}:`,was,j.raub?"":`Frist war der ${dstr(j.due)}.`,ok?`Dazu gab es Ansehen in ${T[j.t][0]}${z&&dest(j)!==j.t?" und "+z:""}.`:""].filter(Boolean).join("\n")}
const bitInfo=b=>[`${b.jz?"Aufgabe der Jahreszeit":`${b.who} in ${T[b.t][0]}`}:`,`„${b.tx}“`,"Gefordert: "+b.go.map(o=>o.l).join(", ")+".","Lohn: "+bitPayText(b)+"."].join("\n");
const karteWeg=id=>{const n=S.abh?.length||0;S.abh=(S.abh||[]).filter(o=>o.id!==+id||o.g);return S.abh.length<n};
// Lohn abholen: eine Karte oder "all", gibt die Taler zurück
function lohnHolen(id){const L=(S.abh||[]).filter(o=>o.ok&&(id==="all"||o.id===+id));if(!L.length)return 0;S.abh=S.abh.filter(o=>!L.includes(o));for(const o of L)if(o.g)postGold(o.b,o.g,`${o.ti}: ${o.tx}`);return sum(L.map(o=>o.g))}
const lohnOffen=()=>sum((S.abh||[]).map(o=>o.g));
function lohnTag(day){for(const o of[...S.abh||[]])if(day-o.d>=LOHNT)o.ok?lohnHolen(o.id):karteWeg(o.id)}
// Mit einem Schiff gehen auch die Briefe und Gäste an Bord verloren
function jobsWeg(s){for(const j of S.jobs.filter(j=>j.ship===s.id)){const x=`${jobText(j)}. Die ${s.name} ist nicht mehr da.`;say("Auftrag geplatzt: "+x);karte(0,"Auftrag geplatzt",x,0,"",jobInfo(j))}S.jobs=S.jobs.filter(j=>j.ship!==s.id)}
function done(j){S.jobs=S.jobs.filter(x=>x!==j);ev("auftrag",j.t);if(j.t===S.hanse||j.hanse)ev("auftrag.hanse");if(j.car)ev("auftrag."+j.car,j.t);if(j.arc!=null&&S.arcs?.[j.arc]?.i===1)S.arcs[j.arc].n=1;ev("auftrag."+j.type,j.t);if(j.type==="brief"||j.type==="gast")ev("auftrag.post",j.t);if(j.type==="nest"&&!j.lager||j.type==="jagd"||j.eil||j.pay>=2000)award("für einen schweren Auftrag");karte(1,"Auftrag erfüllt",jobText(j),+j.pay,"Aufträge",jobInfo(j,1));S.turn+=j.pay;fame(j.t,6);merit(j.t,5);S.jobsDone[j.t]=(S.jobsDone[j.t]||0)+1;if(dest(j)>=0&&dest(j)!==j.t)fame(dest(j),4);say(`Auftrag erfüllt: ${jobText(j)}. Lohn ${j.pay} Taler.`)}
function donate(t,x){
 if(!Number.isSafeInteger(x)||x<=0||S.gold<x)return false;
 const gain=civicGain(t,giftPoints(t,x));if(gain>0)S.civic[t].next=S.t+90;
 postGold("Spenden",-x);if(!isOwn(t))S.kas[t]+=x;ev("spende",t,null,x);merit(t,gain);
 say(`${T[t][0]} dankt für ${f0(x)} Taler in der Stadtkasse. ${gain?"Ansehen +"+String(+gain.toFixed(1)).replace(".",","):"Das Ansehen bleibt unverändert."}`);return true
}
const loanMax=()=>Math.max(0,Math.round((1500+S.rank*4000+Math.max(0,worth())*.25)/100)*100-S.debt);
/* Pfandhaus: Bürger leihen sich Geld bei dir. Zahlen sie nicht, bleibt nur ihr Pfand, und das ist immer etwas weniger wert als der Kredit (kz-178).
   RISKW: [Ausfallrisiko, Wort, Anteil vom Kredit, der dann fehlt]. PFANDLOHN behält der Pfandmeister, wenn er für dich verkauft, weil kein Platz ist */
const BORROW=["Schuster Hinrik","Witwe Gesa","Fischer Ole","Böttcher Jasper","Krämerin Telse","Schmied Albrecht","Bäcker Wilm","Seiler Marten","Färber Detlev","Gerberin Elsbe","Zimmermann Tönnies","Brauer Hartwig"];
const RISKW=[[.05,"grundsolide",.05],[.12,"zuverlässig",.1],[.25,"wackelig",.15],[.55,"windig",.25]],PFANDLOHN=.1;
const rundZ=n=>f0(Math.round(n/10)*10);// ungefähre Beträge auf Zehner
// Wert je Stück: was die Stadt heute dafür zahlt, mindestens der Grundpreis
const pfandPreis=(t,g)=>Math.max(G[g][1],sellP(t,g)),kreditSoll=l=>l.amount*(1-(RISKW.find(r=>r[1]===l.word)?.[2]??.1)),pfandZiel=t=>[S.kon[t],...S.ships.filter(s=>s.at===t&&!s.away)].filter(Boolean);
// Wie viele Stück dem Kredit ohne den fehlenden Anteil entsprechen, nie so viele, dass du ihn ganz zurückbekommst. pfandWert: was ein Pfand demnach in Stadt t bringt
const pfandZahl=(l,p)=>{const s=kreditSoll(l)/p,r=Math.round(s);return Math.max(1,r*p<l.amount*.99?r:Math.floor(s))},pfandWert=(l,t)=>{const p=pfandPreis(t,l.g);return Math.round(Math.min(l.n,pfandZahl(l,p))*p)};
// Als Pfand nur Ware, die die Stadt selbst braucht: Dort ist sie teuer, Weiterfahren bringt kaum mehr. Mindestens 20 Stück (sonst rundet es zu grob), wenn es geht höchstens 1500
function newPawn(t){const[risk,word]=pick(RISKW),amount=Math.round((300+Math.max(700+S.rank*1400,Math.max(0,worth())*.18)*(.25+.75*R()))/50)*50,days=pick([30,60,90]),rate=.035+risk*1.35+days/1500,soll=kreditSoll({amount,word}),A=[...(T[t][4].length?T[t][4]:GRUND)].sort((a,b)=>pfandPreis(t,a)-pfandPreis(t,b)),L=A.filter(g=>soll>=20*pfandPreis(t,g)),M=L.filter(g=>soll<=1500*pfandPreis(t,g)),g=M.length?pick(M):L.length?L[L.length-1]:A[0],n=pfandZahl({amount,word},pfandPreis(t,g));
 return{id:S.nid++,name:pick(BORROW),amount,days,back:Math.round(amount*(1+rate)/10)*10,risk,word,g,n}}
// v:2 seit kz-178, ältere Bittsteller hatten noch zu gute Pfänder und werden ersetzt
function pawnOffers(t){const p=S.pawn[t];if(p&&p.v===2&&p.day>S.t-30)return p.o;if(beimHost("pawnOffers",t))return p?.o||[];return(S.pawn[t]={v:2,day:Math.floor(S.t),o:Array.from({length:3},()=>newPawn(t))}).o}
function lend(t,id){const a=pawnOffers(t),o=a.find(x=>x.id===id);if(!o||!present(t)||S.gold<o.amount)return false;postGold("Kredite",-(o.amount));a.splice(a.indexOf(o),1);S.loans.push({...o,t,due:Math.floor(S.t)+o.days,late:false});ev("verleihen",t);say(`${o.name} in ${T[t][0]} leiht sich ${o.amount} Taler und gibt ${o.n} ${G[o.g][0]} als Pfand.`);return true}
function loansDue(){for(const l of[...S.loans]){if(l.late||l.due>S.t)continue;if(R()>l.risk){postGold("Kredite",+(l.back));S.loans.splice(S.loans.indexOf(l),1);ev("kreditende",l.t);say(`${l.name} aus ${T[l.t][0]} zahlt pünktlich zurück: ${l.back} Taler.`)}else{l.late=true;say(`${l.name} aus ${T[l.t][0]} kann nicht zahlen${l.st?", auch nach dem Stunden nicht! Jetzt bleibt nur das Pfand.":"! Im Pfandhaus kannst du das Pfand holen oder einmal stunden."}`)}}}
// Was das Pfand heute bringt: n Stück für dich, rest davon ohne Platz, geld vom Pfandmeister dafür, wert zusammen, fehlt am Kredit. Ist die Ware teurer geworden, geht der Überschuss an den Schuldner zurück
function pfandStand(l){const p=pfandPreis(l.t,l.g),n=Math.min(l.n,pfandZahl(l,p));let rest=present(l.t)?n:0;if(rest)for(const x of pfandZiel(l.t))rest-=Math.min(rest,Math.max(0,fits(x,l.g)));
 const geld=Math.round(rest*p*(1-PFANDLOHN)),wert=Math.round((n-rest)*p)+geld;return{n,rest,geld,wert,fehlt:Math.max(0,l.amount-wert)}}
// Pfänden: Ware ins Kontor oder aufs Schiff im Hafen, sonst verkauft der Pfandmeister sie für dich. Als Einkaufspreis zählt der Kredit
function seize(id){const l=S.loans.find(x=>x.id===id);if(!l||!l.late||!present(l.t))return null;const q=pfandStand(l),w=G[l.g][0];let n=q.n;
 for(const x of pfandZiel(l.t)){const m=Math.min(n,Math.max(0,fits(x,l.g)));if(m>0){x.hold[l.g]+=m;x.paid[l.g]+=m*l.amount/q.n;n-=m}}
 let r=n<q.n?`Du pfändest ${f0(q.n-n)} ${w} von ${l.name}.`:`Für das Pfand von ${l.name} ist kein Platz.`;if(n>0){postGold("Pfändung",q.geld);r+=` ${n<q.n?"Den Rest":`Die ${f0(n)} ${w}`} verkauft der Pfandmeister für ${f0(q.geld)} Taler.`}
 if(l.n>q.n)r+=` Die Ware ist teurer geworden, ${f0(l.n-q.n)} davon ${l.n-q.n===1?"geht":"gehen"} zurück.`;r+=` Vom Kredit fehlen dir rund ${rundZ(q.fehlt)} Taler.`;
 S.loans.splice(S.loans.indexOf(l),1);fame(l.t,-1);ev("kreditende",l.t);say(r);return r}
// Stunden geht einmal je Kredit (l.st), sonst wäre Warten immer besser als Pfänden. Danach zahlt höchstens jeder Zweite
function defer(id){const l=S.loans.find(x=>x.id===id);if(!l||!l.late||l.st)return false;const alt=l.back;l.st=1;l.late=false;l.due=Math.floor(S.t)+30;l.back=Math.round(l.back*1.1/10)*10;l.risk=Math.max(.5,Math.min(.8,l.risk+.1));fame(l.t,1);ev("kreditende",l.t);say(`Du stundest ${l.name} die Schuld um 30 Tage, gegen ${f0(l.back-alt)} Taler Aufschlag.`);return true}
function borrow(x){x=Math.min(x,loanMax());if(x<=0)return false;S.debt+=x;postGold("Darlehen",x);ev("leihen");return true}
function repay(x){x=Math.min(x,S.debt,S.gold);if(x<=0)return false;S.debt-=x;postGold("Tilgung",-x);if(S.debt<1){S.debt=0;ev("schuldenfrei")}return true}

/* Piraten */
const strength=s=>!s.crew?0:(armPow(s)+s.crew)*(.5+.5*s.hp/100)*Math.sqrt(tough(s)),fleetStr=s=>(strength(s)+sum(flock(s).map(strength)))*capFight(s),pstr=p=>(armPow(p)+p.crew)*(.5+.5*(p.hp??70)/100)*Math.sqrt(npcTough(p))+sum(kaptOf(p).map(e=>strength(e.s)));
// Waffen zufällig verteilen, bis die gewünschte Wucht erreicht ist
const WGT=[3,5,2,3,2,2,2,.3],kit=(pow,max)=>{const a=NOARMS();let w=0;while(w<pow&&sum(a)<max){let r=R()*sum(WGT),i=0;while(r>WGT[i]){r-=WGT[i];i++}a[i]++;w+=WPN[i][6]}return a};
// Schnellkampf: nie sicherer als AUTOMAX. Wer haushoch überlegen ist, verliert zwar nicht, aber der Gegner kann entkommen (Rest bis winRaw; ab vierfacher Stärke ist eine Niederlage ausgeschlossen).
// Verstecke und Festungen (Exponent NESTX) belohnen viele Schiffe: unter vier bis fünf ist es sehr schwer.
const AUTOMAX=.9,NESTX=2.5,winRaw=(a,b,e=1.5)=>{const p=a**e/(a**e+b**e);return p+(1-p)*clamp(a/Math.max(.01,b)-3,0,1)},winChance=(a,b,e)=>Math.min(AUTOMAX,winRaw(a,b,e));
// Ein geschlagener Gegner entkommt immer mal wieder, schnelle öfter
const slip=(s,o)=>Math.max(.05,escChance(foeSpd(o),eff(s)));
// Aussichten im Schnellkampf für die Anzeige: Sieg, Gegner entkommt, Niederlage (typ p Pirat, n Versteck, r Händler)
function autoOdds(s,x,typ,k=1){const a=fleetStr(s)*k*(typ==="r"?fearBoard():1),b=typ==="r"?rstr(x):pstr(x),raw=winRaw(a,b,typ==="n"?NESTX:1.5),ch=Math.min(AUTOMAX,raw),e=typ==="n"?0:slip(s,x)*(typ==="r"?.8:1);return{win:ch*(1-e),esc:raw-ch+ch*e,lose:1-raw}}
// Gefallene verteilen: je mehr Leute ein Schiff schickt, desto öfter trifft es seine. Einer bleibt immer an Bord.
function fallen(L,n){let k=0;for(;k<n;k++){const c=L.filter(m=>m.crew>1);if(!c.length)break;let r=R()*sum(c.map(m=>m.crew)),i=0;while(i<c.length-1&&(r-=c[i].crew)>0)i++;c[i].crew--;c[i].knives=Math.min(c[i].knives||0,c[i].crew)}return k}
// Entern im Schnellkampf kostet immer Leute, auch den Sieger. Alle Schiffe im Geleit machen mit; mehr als dreifache Übermacht passt nicht aufs Deck.
function enterLoss(s,crew,kn=0){const L=members(s),my=sum(L.map(m=>m.crew+KNIFE*Math.min(m.knives||0,m.crew))),b=crew*(1+KNIFE*kn);if(!my||!b)return 0;return fallen(L,Math.max(1,Math.round(crew*.8*b/Math.min(Math.max(my,b),b*3)*(.8+R()*.6))))}
const PKNIFE=.6; // so viele Piraten tragen ein Entermesser
// Kampfkraft als Stufe 0 bis 20, zwei Stufen je Kanone. Log-Skala: jedes weitere Schiff im Verband macht stärker, aber immer weniger.
// Schnigge ohne Waffen 3, Kogge voll bewaffnet 8, Kriegsholk 13, zehn Kriegsschiffe 20.
const KLV=3.12,kLv=a=>clamp(Math.round(KLV*Math.log(1+Math.max(0,a)/5)),0,20);
// Tempo eines fremden Schiffs; der Verlierer eines Schnellkampfs entkommt manchmal, wenn er schneller ist
const foeSpd=o=>KINDS[o.k??1][2]*npcSpdF(o)*loadF(o)*(o.hp!=null?cond(o):1),escChance=(lo,hi)=>clamp((lo/Math.max(.1,hi)-.9)*1.5,0,.55);
// Pech trotz Sieg: das schwächste Geleitschiff kann sinken, je knapper der Kampf, desto eher
function badLuck(s,ch){const f=flock(s);if(!f.length||R()>=(1-ch)*.35)return"";const m=f.sort((x,y)=>strength(x)-strength(y))[0],V=bergen(m,members(s).filter(x=>x!==m),verlNeu());lose(m);ev("pech");return` Pech: Die ${m.name} aus dem Geleit sinkt im Gefecht.${verlTx(V)}`}
// Angeschlagene Piraten sind langsam: gegen sie flieht es sich leichter
const fleeChance=(s,p)=>clamp(.65+(p?Math.max(0,88-(p.hp??70))*.004:0)+(eff(s)-.9)*1.3+.04*(sk(s,2)-1)-(capOf(s)?.tr===5?.08:0),.3,.95);
// Hinweis auf ein Versteck: ungefähre Gegend, alle vier Tage neu
const hintOf=p=>({x:p.x+(R()-.5)*220,y:p.y+(R()-.5)*220,t:nearest([p.x,p.y]),d:Math.floor(S.t)});
/* Was man über ein Versteck weiß: n.tips Gerüchte, n.hint {x,y,r,t} das Suchgebiet. Jedes Gerücht macht den Kreis kleiner, er liegt immer im alten und enthält das Versteck.
   Selbst sieht man es erst ab NESTSEE, also direkt davor */
const NESTKREIS=[700,430,270,170,100],NESTSEE=75;
const nestFrei=()=>S.nests.filter(n=>!n.found&&(n.tips||0)<NESTKREIS.length);
// Wer nach einem Versteck fragt, bekommt auch eins: gibt es kein unbekanntes, entsteht es mit dem ersten Gerücht. Ohne Aufgabe höchstens eins, mit Aufgabe eins mehr
function nestNeuWhy(){if(S.nests.some(n=>!n.found&&!n.tips))return"";if(S.rank<2)return`Über Räuberlager reden sie erst mit dir, wenn du ${RANKS[2][0]} bist.`;
 if(S.rank<3){const l=S.nests.find(n=>n.lager);return l?`Mehr weiß gerade keiner. Heb erst das Räuberlager ${l.name} aus.`:(S.lagT||0)>S.t?`An der Küste ist es gerade ruhig. Frag ab dem ${dstr(S.lagT)} wieder.`:""}
 const L=S.nests.filter(n=>!n.gv&&!n.ma&&!n.lager);if(L.length<1+nestWant())return"";
 return`Mehr weiß gerade keiner. Heb erst ${L.length>1?"die Verstecke":"das Versteck"} ${L.map(n=>n.name).join(" und ")} aus.`}
function nestTip(n,bis=(n.tips||0)+1){const alt=n.tips&&n.hint?.r?n.hint:null;n.tips=Math.min(NESTKREIS.length,Math.max(n.tips||0,bis));const r=NESTKREIS[n.tips-1];if(!alt||alt.r>r){let x=n.x,y=n.y;
  for(let i=0;i<60;i++){const a=R()*6.283,d=Math.sqrt(R())*r*.8,X=n.x+Math.cos(a)*d,Y=n.y+Math.sin(a)*d;if(X<0||Y<0||X>W||Y>H||alt&&Math.hypot(X-alt.x,Y-alt.y)>alt.r-r)continue;x=X;y=Y;break}
  n.hint={x,y,r,t:nearest([x,y]),d:Math.floor(S.t)}}if(!S.tipNest.includes(n.id))S.tipNest.push(n.id);return n}
const nestWo=n=>n.found?"Gefunden, auf der Karte markiert":!n.tips?"Keine Spur. Frag in den Schenken nach Piratenverstecken":n.tips<NESTKREIS.length?"Suchgebiet rot auf der Karte. Mehr Gerüchte aus den Schenken machen es kleiner":"Suchgebiet rot auf der Karte. Jetzt die Küste absuchen, sehen kannst du es erst direkt davor";
// Piraten siehst du nur in der Nähe deiner Schiffe und Kontore
const sighted=p=>!!p.flot||!verhuellt(p.x,p.y)&&S.ships.some(s=>{const q=here(s);return Math.hypot(q[0]-p.x,q[1]-p.y)<seeR(s)})||kontors().some(k=>Math.hypot(T[k.at][1]-p.x,T[k.at][2]-p.y)<300);
// Von selbst entstehen Verstecke nur, wenn eine laufende Aufgabe eins verlangt (Karriere, Bitten, Geschichten, ab Rang Kaufmann); Großvorhaben legen eigene Festungen an
const NESTK=["tipp1","versteckgefunden","versteck","schatznest"];
function nestWant(){if(S.rank<3)return 0;const c=S.car;if(c?.act&&typeof CARM!=="undefined"&&Object.keys(c.act).some(id=>CARM[id]?.go?.some(o=>NESTK.includes(o.k))))return 1;
 if(S.bit?.act?.some(b=>b.go.some(o=>NESTK.includes(o.k))))return 1;if(c?.tales?.runs&&typeof taleStep!=="undefined"&&Object.entries(c.tales.runs).some(([id,r])=>NESTK.includes(taleStep(id,r)?.key)))return 1;return 0}
/* Piratenverstecke an abgelegenen Küsten. Von dort laufen die Piraten aus. */
const NESTN=["Rabenklippe","Nebelschlund","Totenmannsriff","Galgenbucht","Schmugglerkuhle","Schwarze Grotte"];
const coast=(x,y)=>[[50,0],[-50,0],[0,50],[0,-50],[36,36],[-36,36],[36,-36],[-36,-36]].some(([a,b])=>isLand(x+a,y+b));
// Ein Versteck ist etwa fünfmal so stark wie dein bestes Schiff (lo bis lo+span); Festungen der Vorhaben rechnen selbst hoch
function newNest(lo=4.6,span=.8){for(let k=0;k<3000;k++){const i=Math.floor(R()*free.length),[x,y]=xy(i);if(!free[i]||!coast(x,y)||!imRand(x,y)||PORT.some(p=>Math.hypot(xy(p)[0]-x,xy(p)[1]-y)<230)||safe(x,y)||S.nests.some(n=>Math.hypot(n.x-x,n.y-y)<600))continue;
 const aim=bestShip(12)*(lo+R()*span)/.85*dif("kampf"),{arms,guns,crew}=gang(aim,Math.max(2,Math.ceil(aim/120)),60,.6);
 const n={id:S.nid++,name:NESTN.find(m=>!S.nests.some(o=>o.name===m))||"Piratenversteck",x,y,found:false,guns,arms,crew:Math.max(10,crew),loot:Math.round((2500+S.rank*1200+R()*1500)*(lo>3?2:1)/100)*100,cool:0,tips:0};S.nests.push(n);return n}}
/* Kleine Räuberlager für den Anfang (ab Händler): eine Schanze und zwei Boote. Ihre Kampfkraft liegt zwischen LAGERK[0] und LAGERK[1], etwa zwei Drittel von deinem besten Schiff:
   Zwei Schniggen mit Waffen schaffen das, ein Holk allein nur jedes zweite Mal. Sie liegen nicht weit von der Stadt nah.
   Danach ist LAGERPAUSE Tage Ruhe. LAGERTIP: schon das erste Gerücht zeigt eine kleine Gegend */
const LAGERN=["Krähenwinkel","Möwenloch","Strandgutkuhle","Aalbucht","Lumpenhafen","Dünenloch"],LAGERPAUSE=60,LAGERTIP=3,LAGERK=[24,60];
function newLager(nah=HOME){const[cx,cy]=[T[nah][1],T[nah][2]];for(let k=0;k<4000;k++){const i=Math.floor(R()*free.length),[x,y]=xy(i);if(!free[i]||!coast(x,y)||!imRand(x,y)||Math.hypot(x-cx,y-cy)>(k<2500?800:9e9)||hafenWeit(x,y)<120||safe(x,y)||S.nests.some(n=>Math.hypot(n.x-x,n.y-y)<300))continue;
 const aim=clamp(bestShip(12)*(.5+R()*.25)/.85,...LAGERK)*dif("kampf"),{arms,guns,crew}=gang(aim,2,14,.5);
 const n={id:S.nid++,name:LAGERN.filter(m=>!S.nests.some(o=>o.name===m))[Math.floor(R()*3)]||"Räuberlager",lager:1,x,y,found:false,guns,arms,crew:Math.max(12,crew),loot:Math.round((1400+S.rank*350+R()*900)/100)*100,cool:0,tips:0};S.nests.push(n);return n}}
// Eine Aufgabe schickt dich zu einem Räuberlager: gibt es keins, entsteht eins, und die Gegend steht gleich auf der Karte
function lagerAuf(t=HOME){const n=S.nests.find(n=>n.lager)||newLager(t);if(n&&!n.found)nestTip(n,Math.max(LAGERTIP,n.tips||0));return n}
const lagerSoll=()=>!S.nests.some(n=>n.lager)&&(S.bit?.act?.some(b=>b.go.some(o=>o.k==="lager"&&o.c<o.x))||typeof CARM!=="undefined"&&Object.keys(S.car?.act||{}).some(id=>CARM[id]?.go?.some(o=>o.k==="lager")&&!carMet(id)));
// Freie Wasserzellen einmal sammeln, daraus wählen Piraten ihren Startplatz
let seaCells=null;
// Stärke des besten eigenen Schiffs, heil gerechnet: daran messen sich Piraten und Verstecke
const bestShip=lo=>Math.max(lo,...S.ships.filter(s=>!s.away).map(s=>(armPow(s)+s.crew)*Math.sqrt(tough(s))));
// Waffen und Leute zu einer Stärke: nie mehr Leute, als auf n Schiffe passen, der Rest wird Bewaffnung
function gang(aim,n,cap,share=.45){let arms=kit(aim*share,12+n*4);const crew=Math.max(6*n,Math.min(cap*n,Math.round(aim-armPow({arms}))));if(aim-armPow({arms})-crew>3)arms=kit(aim-crew,24*n);return{arms,guns:sum(arms),crew}}
/* Piraten lauern an den Handelswegen (seit kz-99, vorher blieb wegen 380 Abstand zum Hafen fast nur der leere Nordatlantik).
   Ein Punkt auf dem Weg zwischen zwei Häfen, mindestens PIRWEIT vom nächsten Hafen weg, oft auf den Wegen deiner Schiffe */
const PIRWEIT=80,PIRRUHE=45;
// Piraten sind nie ganz heil: jeder kommt nur auf 58 bis 79 % (Kriegsgegner und Legenden bis 88 %). Deshalb sind sie langsamer
const pirHeil=p=>p.war||p.rache||p.legend||p.block!=null?88:58+(p.id||0)%22;
/* Je reicher ein Handelshaus im Vergleich zum reichsten, desto lohnender (0 bis 1): Piraten sehen seine Schiffe weiter, trauen sich an stärkere heran und lassen sie schwerer entkommen */
const reizL=()=>{const m=Math.max(1,...(S.houses||[]).map(h=>h.w));return(S.houses||[]).map(h=>Math.max(0,h.w/m)**2)};
const pirTraut=(p,r,z)=>rivWehr(r)<pstr(p)*(1.2+2.3*(z||0));
// Überfälle der letzten 360 Tage auf ein Haus
const uebJahr=h=>(h.ueb||[]).filter(d=>d>S.t-360).length;
function pirWeg(){const N=PORT.length,own=S.ships.filter(s=>!s.away&&!s.lead).map(s=>s.at<0&&s.to>=0?s.to:s.at).filter(t=>t>=0&&t<N);
 // Sonst zieht sie das reichste Handelshaus an: Sie lauern am Weg eines seiner Schiffe
 const Z=reizL(),fett=S.riv.filter(r=>r.at<0&&r.from!==r.to&&(Z[r.house||0]||0)>.3);
 for(let k=0;k<60;k++){const o=own.length&&R()<.55?pick(own):-1,f=o<0&&fett.length&&R()<.7?fett.reduce((x,r)=>(Z[r.house||0]||0)*R()>x[1]?[r,(Z[r.house||0]||0)*R()]:x,[fett[0],0])[0]:null,a=f?f.from:o>=0?o:Math.floor(R()*N),b=f?f.to:Math.floor(R()*N);if(a===b)continue;const w=way(a,b);if(!w?.len)continue;const q=along(w,R()*w.len),x=q.x+(R()-.5)*60,y=q.y+(R()-.5)*60;
  if(isFree([x,y])&&!nearPort(x,y,PIRWEIT)&&!safe(x,y))return[x,y]}return null}
// still: ohne Warnung der Seeleute (Gegner einer Aufgabe bekommen gleich danach einen eigenen Namen)
function spawnPirate(still){const home=pick(S.nests);seaCells??=[...free.keys()].filter(i=>free[i]);for(let k=0;k<1200;k++){const i=seaCells[Math.floor(R()*seaCells.length)],[x,y]=home&&k<300?[home.x+(R()-.5)*300,home.y+(R()-.5)*300]:k<900&&pirWeg()||xy(i);if(!isFree([x,y])||nearPort(x,y,PIRWEIT)||safe(x,y)||k<900&&S.ships.some(s=>s.at<0&&Math.hypot(here(s)[0]-x,here(s)[1]-y)<200))continue;
 // Piraten sind etwa so stark wie dein bestes Schiff, mal etwas schwächer, mal stärker
 const n=S.rank>=5&&R()<.15?3:R()<Math.min(.5,.15+S.rank*.05)?2:1,aim=bestShip(8)*(.5+Math.min(.2,S.rank*.04)+R()*.4)*(1+.45*(n-1))*dif("kampf"),hull=pick(aim/n>70?[8,8,3,6]:aim/n>30?[1,6,6,8]:[0,1,6,6]),{arms,guns,crew}=gang(aim,n,Math.round(KINDS[hull][6]*1.2));
 const p={n,id:S.nid++,name:PIRN.find(n=>!S.pir.some(q=>q.name===n))||"Namenloser Freibeuter",x,y,w:null,dist:0,guns,arms,crew,hp:Math.round(45+R()*20),cool:0,k:hull,q:R()<.45?-Math.round(45*R()):rollQ(),tr:rollTr(),bounty:Math.round((150+armPow({arms})*15+crew*12)/10)*10};if(fineOk(1/150)){makeFine(p,40+Math.round(R()*30));p.arms=p.arms.map(x=>Math.round(x*1.3));p.guns=sum(p.arms);p.bounty=Math.round(p.bounty*2/10)*10}p.hint=hintOf(p);
 S.pir.push(p);if(!still)say(`Seeleute warnen: ${p.name} kapert Schiffe auf See${n>1?`, im Verband mit ${n} Schiffen`:""}.`);return p}}
// Piraten denken mit: Sie jagen nur fern der Häfen, lassen starke Schiffe ziehen, bevorzugen volle Laderäume und
// laufen angeschlagen ins Versteck zum Reparieren. Ganz heil sind sie nie.
const nearPort=(x,y,r)=>PORT.some(o=>Math.hypot(xy(o)[0]-x,xy(o)[1]-y)<r);
function pirMove(p,d){p.hp??=70;if(p.flot)return flotFahrt(p,d);if(p.arc!=null){p.hp=Math.min(60,p.hp+.3*d);return}if(p.block!=null){p.hp=Math.min(90,p.hp+.3*d);return}const nest=S.nests.length?S.nests.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b):null;
 if(p.hp<45)p.mend=1;if(p.mend&&nest){const l=Math.hypot(nest.x-p.x,nest.y-p.y);if(l<90||p.goHome&&p.w&&p.dist>=p.w.len){p.hp=Math.min(pirHeil(p),p.hp+4*d);if(p.hp>=pirHeil(p)-1)p.mend=0;return}
  if(!p.w||!p.goHome||p.dist>=p.w.len){const a=nearFree([p.x,p.y]),b=nearFree([nest.x,nest.y]);if(a!=null&&b!=null){p.w=find(a,b,[p.x,p.y],xy(b));p.dist=0;p.goHome=1}}
  if(p.w){p.dist+=SPEED*.32*npcSpdF(p)*d;const q=along(p.w,p.dist);p.x=q.x;p.y=q.y;p.ang=q.ang}return}
 p.goHome=0;if(!nest&&p.hp>=45)p.mend=0;p.hp=p.hp>pirHeil(p)?p.hp-.3*d:Math.min(pirHeil(p),p.hp+.15*d);
 const tg=S.ships.filter(s=>s.at<0&&strength(s)*(p.war?1:1+Math.max(0,(S.fear||0)-40)/60)<pstr(p)*1.4&&(p.war||p.rache||sum(members(s).map(m=>sum(m.hold.map((h,g)=>h*G[g][1]))))>=1500)).map(s=>[s,here(s)]).map(([s,q])=>[s,q,Math.hypot(q[0]-p.x,q[1]-p.y)]).filter(a=>a[2]<(imNebel(...a[1])?NEBELSICHT:PIRSEE)&&!nearPort(...a[1],PIRRUHE)&&clear([p.x,p.y],a[1])).sort((a,b)=>a[2]-b[2])[0];
 if(tg&&p.cool<=S.t){const[,q,l]=tg,v=Math.min(l,SPEED*Math.min(.5,eff(tg[0])*.6)*d);p.x+=(q[0]-p.x)/l*v;p.y+=(q[1]-p.y)/l*v;p.ang=Math.atan2(q[1]-p.y,q[0]-p.x);p.w=null;return}
 // Sonst Händler: am liebsten die des reichsten Hauses und schlecht gewartete, die sind langsam. Gesunde fahren oft davon
 if(p.cool<=S.t&&(p.satt||0)<=S.t&&!p.mend){let g=null,gl=1e9;const Z=reizL();for(const r of S.riv)if(r.at<0&&r.n&&!r.fight&&(r.flieh||0)<=S.t){const z=Z[r.house||0]||0,q=here(r),l=Math.hypot(q[0]-p.x,q[1]-p.y),m=(l-(r.dmg||0))/(1+2*z);if(l<PIRSEE*(1+1.2*z)&&m<gl&&!nearPort(...q,PIRRUHE)&&pirTraut(p,r,z)&&clear([p.x,p.y],q)){gl=m;g=[q,l]}}
  if(g){const[q,l]=g,v=Math.min(l,SPEED*.5*npcSpdF(p)*(.5+.5*p.hp/100)*d);if(l>1){p.x+=(q[0]-p.x)/l*v;p.y+=(q[1]-p.y)/l*v;p.ang=Math.atan2(q[1]-p.y,q[0]-p.x)}p.w=null;return}}
 if(!p.w||p.dist>=p.w.len){// Nächstes Revier: ein Handelsweg in der Nähe, sonst der nächstgelegene von einigen
  let e=null,ed=1e9;for(let k=0;k<12&&ed>700;k++){const c=pirWeg();if(!c)break;const l=Math.hypot(c[0]-p.x,c[1]-p.y);if(l>120&&l<ed){const i=nearFree(c);if(i!=null){ed=l;e=i}}}if(e==null)return;p.w=find(nearFree([p.x,p.y]),e,[p.x,p.y],xy(e));p.dist=0}
 p.dist+=SPEED*.32*npcSpdF(p)*d;const a=along(p.w,p.dist);p.x=a.x;p.y=a.y;p.ang=a.ang}
/* Eigene Ladung geht nie ganz verloren: Piraten und andere Feinde nehmen höchstens WEGMAX der Ware, wer aufgibt, verliert WEGGIB. Auch von einem gesunkenen oder gekaperten Schiff
   fehlt nur WEGMAX, den Rest retten die Leute (bergen): auf die anderen Schiffe, sonst ins Kontor, sonst wird er verkauft.
   V sammelt mit (verlNeu): w = {Ware: [Fass, Einkaufswert]}, um/kon/geld = gerettet auf Schiffe, ins Kontor kt, verkauft. verlTx macht daraus den Satz für die Meldung */
const WEGMAX=.4,WEGGIB=.3,verlNeu=()=>({w:{},um:0,kon:0,kt:-1,geld:0}),undTx=L=>L.length>1?L.slice(0,-1).join(", ")+" und "+L.at(-1):L[0]||"";
function wareWeg(s,g,m,V){const c=s.paid[g]/s.hold[g]*m;s.paid[g]-=c;s.hold[g]-=m;if(V){const e=V.w[g]??=[0,0];e[0]+=m;e[1]+=c>0?c:m*G[g][1]}return m}
const loot=(s,k,V)=>{let n=0;s.hold.forEach((h,g)=>{const m=Math.floor(h*k);if(m)n+=wareWeg(s,g,m,V)});return n};
const beuteKon=q=>S.kon[HOME]||kontors().sort((a,b)=>Math.hypot(T[a.at][1]-q[0],T[a.at][2]-q[1])-Math.hypot(T[b.at][1]-q[0],T[b.at][2]-q[1]))[0];
// x geht verloren. L: Schiffe, die etwas übernehmen können. fern: in Übersee, dort gibt es weder Kontor noch Käufer
function bergen(x,L,V,fern=false){const k=fern?null:beuteKon(here(x));let geld=0;for(let g=0;g<x.hold.length;g++){if(!(x.hold[g]>0))continue;const c=x.paid[g]/x.hold[g],m=Math.floor(x.hold[g]*WEGMAX);if(m)wareWeg(x,g,m,V);let n=Math.floor(x.hold[g]+1e-9);
  for(const y of k?[...L,k]:L){const u=Math.min(fits(y,g),n);if(!(u>0))continue;y.hold[g]+=u;y.paid[g]+=c*u;n-=u;if(y===k){V.kon+=u;V.kt=k.at}else V.um+=u}
  if(n>0&&fern)wareWeg(x,g,n,V);else if(n>0)geld+=n*G[g][1]*.5;x.hold[g]=x.paid[g]=0}
 geld=Math.round(geld/10)*10;if(geld){postGold("Bergung",geld);V.geld+=geld}return V}
// „ Verlorene Ware: 14 Tuch und 6 Wein, im Einkauf etwa 1.240 Taler. Gerettet: 40 Fass auf deine anderen Schiffe.“ (carui und Kampffenster malen daraus einen Kasten, siehe verlBox)
function verlTx(V){const W=Object.entries(V.w).filter(x=>x[1][0]>0).sort((a,b)=>b[1][1]-a[1][1]),L=W.slice(0,5).map(([g,[n]])=>`${f0(n)} ${G[g][0]}`),r=sum(W.slice(5).map(x=>x[1][0]));if(r)L.push(`${f0(r)} Fass andere Ware`);
 const gut=undTx([V.um?`${f0(V.um)} Fass auf deine anderen Schiffe`:"",V.kon?`${f0(V.kon)} Fass ins Kontor in ${T[V.kt][0]}`:"",V.geld?`der Rest für ${f0(V.geld)} Taler verkauft`:""].filter(Boolean));
 return(L.length?` Verlorene Ware: ${undTx(L)}, im Einkauf etwa ${f0(Math.max(1,Math.round(sum(W.map(x=>x[1][1])))))} Taler.`:"")+(gut?` Gerettet: ${gut}.`:"")}
function sinkPirate(p){S.pir=S.pir.filter(q=>q!==p);S.calm=S.t+45;S.offers=S.offers.filter(o=>o.pid!==p.id);const j=S.jobs.find(o=>o.pid===p.id);if(j)done(j)}
// Kapitän ohne Schiff: wartet in der Stadt t oder im nächsten Hafen
function ashore(s,t=s.at>=0?s.at:nearest(here(s))){const c=S.caps?.find(c=>c.ship===s.id);if(!c)return;c.ship=null;c.t=t;return c}
function lose(s){if(!S.ships.includes(s))return;const cap=ashore(s);if(cap)say(`Kapitän ${cap.name} rettet sich an Land und wartet in ${T[cap.t][0]}.`);S.ships.splice(S.ships.indexOf(s),1);for(const x of S.ships)if(x.lead===s.id)x.lead=null;jobsWeg(s);
 if(!S.ships.length){const n=newShip(0,HOME);S.ships.push(n);fame(HOME,-8);say(`Der Rat von ${T[HOME][0]} leiht dir die ${n.name}, damit dein Handel weitergeht.`)}}
// Ausgang eines Kampfes. Die Teile won/lost nutzt auch das selbst gesteuerte Seegefecht.
const members=s=>[s,...flock(s)];
const hurt=(s,a,b,base,spread,crew)=>{for(const m of members(s)){m.hp=Math.round(m.hp-(base+spread*R()*b/(a+b))/tough(m));m.crew=Math.max(0,m.crew-Math.ceil(m.crew*crew*R()));loseArm(m)}};
// Schwer beschädigt geht ab und zu eine Waffe verloren
function loseArm(m){if(!(m.guns>0)||m.hp>=35||R()>(35-m.hp)/70)return;const i=pick(m.arms.map((n,i)=>n>0?i:-1).filter(i=>i>=0));m.arms[i]--;m.guns=sum(m.arms);say(`Auf der ${m.name} geht eine ${WPN[i][0]} über Bord.`)}
/* z = {ent, tot, mehr}: wie viele Schiffe des Verbands geentert und versenkt sind, und die weiteren Prisen. Ohne z: alle, das erste geentert, wenn take. Jedes bringt Ware und Bordkasse */
function pirateWon(s,p,take,z){const N=Math.max(1,p.n||1),ent=z?.ent??(take?1:0),tot=z?.tot??N-ent;gvPir(p);maPir(p);arcSieg(p);const heil=p.flot?flotRettung(p,s):"";if(p.block!=null){ev("blockade",p.block);say(`Die Blockade vor ${T[p.block][0]} ist gebrochen! Die Stadt atmet auf.`);fame(p.block,8)}const pz=take?prize(s,p):null;if(p.legend&&S.leg)S.leg.end=pz?"taken":"sunk";if(p.war)warAdd(5);fear(1);ev("sieg");if(p.name==="Der Graue Abt")ev("abt");if(pz)ev("prise");for(const m of members(s))m.hp=Math.max(5,m.hp);postGold("Kopfgeld",+(p.bounty));if(p.raub)postGold("Beute",p.raub);S.bounty+=p.bounty;S.wins++;const bt=pirBeute(s,p,pz),alle=[];let kasse=0;for(let i=0;i<Math.max(1,ent+tot);i++){const g=Math.floor(R()*NG),k=i<ent?2:1,n=Math.max(1,Math.round(80/G[g][1]*(1+R()*2)*k)),e=alle.find(x=>x[0]===g);e?e[1]+=n:alle.push([g,n]);kasse+=Math.round(bordkasse(p.k,worth())*k/20)*10}
 const W=alle.map(x=>[...x]);if(pz){beuteRein([pz],W);prizeHeim(pz,s,p.name)}const mehr=mehrPrisen(s,z?.mehr,p.name,W,N>1&&take&&!pz?1:0);beuteRein(members(s),W);if(kasse)postGold("Beute",kasse);
 learn(s,2,.25);const t=nearest(here(s));fame(t,4);fame(HOME,2);const zur=kaptTx(kaptOf(p).map(e=>kaptHeim(e,s,p)));sinkPirate(p);const r=`Sieg! ${N>1?`Die ${s.name} schlägt ${p.name}: ${zugTx(ent,tot)}!${pz?` Das erste gehört jetzt dir: die ${pz.name} (${label(pz)}), schwer beschädigt. ${prizeTx(pz)}`:""}`:pz?`Die ${s.name} entert ${p.name}. Das Schiff gehört jetzt dir: die ${pz.name} (${label(pz)}), schwer beschädigt. ${prizeTx(pz)}`:take?`Die ${s.name} entert ${p.name}, aber deine Flotte ist voll (${S.ships.length+S.orders.length} von ${maxShips()}), ihr versenkt es.`:`Die ${s.name} versenkt ${p.name}.`}${mehr} Kopfgeld ${f0(p.bounty)} Taler${p.raub?`, dazu ${f0(p.raub)} Taler geraubtes Stadtgeld`:""}.${beuteTx(alle,W,kasse)}${bt}${zur}${heil||` Dein Ansehen in ${T[t][0]} steigt.`}`;say(r);return r}
/* Gekaperte eigene Schiffe: S.kapt = [{p Pirat, s das Schiff, t nächste Stadt, d Tag}]. Der Pirat fährt mit ihnen weiter, sie kämpfen gegen dich.
   Wer ihn besiegt, bekommt sie zurück (kaptHeim). Verschwindet der Pirat anders, bringen Fischer sie in den Hafen (kaptTag). Den Kopfgeldauftrag dazu und die Hinweise macht spur.js */
const kaptOf=p=>p?.id==null?[]:(S.kapt||[]).filter(e=>e.p===p.id);
function kaptNimm(p,x,V=verlNeu(),L=[]){const t=nearest(here(x)),g=x.hold.reduce((b,n,i)=>n*G[i][1]>x.hold[b]*G[b][1]?i:b,0),m=Math.floor(x.hold[g]*WEGMAX);if(!p.ware&&m>=1)p.ware=[g,m];bergen(x,L,V);lose(x);x.hold.fill(0);x.paid.fill(0);for(const k of["jolly","vor","prise","chase","work","fight","lead","route"])delete x[k];
 x.lead=null;x.route=null;x.hp=Math.max(30,Math.round(x.hp));x.crew=clamp(Math.round(p.crew*.3),4,KINDS[x.k][6]);x.knives=Math.round(x.crew*PKNIFE);(S.kapt??=[]).push({p:p.id,s:x,t,d:Math.floor(S.t)});p.report={x:p.x,y:p.y,t:nearest([p.x,p.y]),d:Math.floor(S.t)};spurNeu(p);return x.name}
// Meldung nach dem Kampf: wer gekapert ist und wie es weitergeht
const kaptSatz=(p,L)=>` ${p.name} hat ${undTx(L.map(x=>"die "+x.name))} gekapert und segelt damit weiter. Besiegst du ihn, bekommst du ${L.length>1?"sie":"das Schiff"} zurück.${spurSatz(L.length)}`;
const kaptVoll=n=>{for(const[a,l]of[[n.hold,NG],[n.paid,NG],[n.arms,WPN.length]])while(a.length<l)a.push(0)};
function kaptHeim(e,s,p,leute=0){S.kapt=S.kapt.filter(x=>x!==e);const n=e.s;kaptVoll(n);n.hp=Math.max(20,n.hp);if(!leute){leute=Math.max(0,Math.min(minK(n.k),s.crew-minK(s.k)));s.crew-=leute}n.crew=leute;n.knives=0;Object.assign(n,{lead:s.id,at:s.at,from:s.from,to:s.to,w:s.w,anchor:s.anchor||(s.at<0&&!s.w?here(s):null),dist:s.dist});
 S.ships.push(n);prizeHeim(n,s,p.name);const o=spurOf(p);if(o)o.z++;spurPruef();return n}
const kaptTx=L=>L.length?` ${L.map(n=>`Die ${n.name} gehört wieder dir und ${n.lead?"fährt im Konvoi mit":n.at>=0?`liegt in ${T[n.at][0]}`:`fährt nach ${T[n.to][0]}`}.`).join(" ")}`:"";
function kaptTag(){if(!S.kapt?.length&&!S.spur?.length)return;for(const e of[...S.kapt||[]]){if(S.pir.some(p=>p.id===e.p))continue;
  S.kapt=S.kapt.filter(x=>x!==e);const n=e.s,t=zuTief(n,e.t)?HOME:e.t;kaptVoll(n);Object.assign(n,{at:t,from:t,to:t,w:null,anchor:null,dist:0,lead:null,crew:0,knives:0});S.ships.push(n);finMsg(`Der Pirat ist fort. Fischer haben deine ${n.name} herrenlos gefunden und nach ${T[t][0]} geschleppt. Sie braucht neue Leute.`)}
 spurPruef("Der Pirat ist fort, Fischer haben dein Schiff in den Hafen gebracht.");spurTag()}
function pirateLost(s,p,weg,V0){const V=V0||verlNeu(),gone=weg?[]:members(s).filter(m=>m.hp<=0),bleibt=members(s).filter(m=>!gone.includes(m)&&!weg?.includes(m));if(p.war)warAdd(-4);p.hp=Math.max(20,(p.hp??70)-10-R()*20);for(const m of bleibt)loot(m,WEGMAX,V);p.cool=S.t+5;if(p.guns<14){p.arms[1]++;p.guns++}
 for(const m of members(s))m.hp=Math.max(m.hp,1);gone.forEach(m=>{say(`Die ${m.name} wurde von ${p.name} gekapert.`);kaptNimm(p,m,V,bleibt)});
 const r=`Niederlage gegen ${p.name}.${weg?.includes(s)||gone.includes(s)?"":` Die ${s.name} ist schwer beschädigt.`}`+(gone.length?kaptSatz(p,gone):"")+(V0?"":verlTx(V));say(r);return r}
// Piraten im Schnellkampf, art: "entern" bringt das Schiff, kostet Leute und ist etwas schwerer, "sink" nur Beute. Ohne Angabe entscheidet das Glück
const ENTERK=.85;
function fight(s,p,k=1,art){const a=fleetStr(s)*k*(art==="entern"?ENTERK:1),b=pstr(p),raw=winRaw(a,b),ch=raw,z=R(),win=z<raw;S.fights++;
 if(win){hurt(s,a,b,4,26,.2);if(z>=AUTOMAX||R()<slip(s,p)){p.hp=Math.max(15,(p.hp??70)-15-R()*20);p.cool=S.t+5;for(const m of members(s))m.hp=Math.max(5,m.hp);ev("entkommen");const x=`${p.name} ist geschlagen, aber schneller als du und entkommt.`+badLuck(s,ch);say(x);return x}const take=art?art==="entern":R()<.35,n=take?enterLoss(s,p.crew,PKNIFE):0,mehr=take?Array.from({length:(p.n||1)-1},()=>({k:p.k,q:p.q,tr:p.tr,arms:p.arms.map(c=>Math.floor(c/p.n))})).filter(()=>R()<WACHP):[],x=pirateWon(s,p,take,{ent:take?1+mehr.length:0,tot:(p.n||1)-(take?1+mehr.length:0),mehr})+(n?` Beim Entern ${n===1?"fällt einer deiner Leute":`fallen ${n} deiner Leute`}.`:""),y=badLuck(s,ch);if(y)say(y.trim());return x+y}
 if(R()<escChance(eff(s),foeSpd(p))){hurt(s,a,b,14,24,.15);for(const m of members(s))m.hp=Math.max(5,m.hp);p.cool=S.t+3;ev("flucht");const x=`Die ${s.name} unterliegt ${p.name}, ist aber schneller und entkommt schwer beschädigt.`;say(x);return x}
 hurt(s,a,b,25,35,.3);return pirateLost(s,p)}
function flee(s,p){if(R()<fleeChance(s,p)){p.cool=S.t+3;ev("flucht");const r=`Die ${s.name} entkommt ${p.name}.`;say(r);return r}return"Flucht misslungen. "+fight(s,p,.8)}
function yieldTo(s,p){p.cool=S.t+6;const V=verlNeu();let n=0;for(const m of members(s))n+=loot(m,WEGGIB,V);let r;if(n)r=`${p.name} plündert die ${s.name}: ${n} Fässer Ladung sind weg.${verlTx(V)}`;else{const x=Math.min(800,Math.floor(S.gold*.1));postGold("Piraten",-(x));r=`${p.name} findet keine Ladung und erpresst ${f0(x)} Taler.`}say(r);return r}
// Versteck ausheben: stärker bewacht als ein Schiff, aber reiche Beute
function nestWon(s,n){if(n.rescue)ev("befreit");if(n.lager){ev("lager");S.lagT=S.t+LAGERPAUSE}else ev("versteck");if(n.gv){const a=S.gv?.act.find(a=>a.id===n.gv);if(a)gvHit(a,"festung");ev("festung")}if(n.ma)maNest(n);if(n.name==="Nebelschlund")ev("nebelschlund");for(const m of members(s))m.hp=Math.max(5,m.hp);postGold("Kopfgeld",+(n.loot));S.bounty+=n.loot;S.wins++;S.nests=S.nests.filter(o=>o!==n);if(!n.lager)award("für das ausgehobene Versteck");
 const t=nearest([n.x,n.y]);fame(t,n.lager?4:8);fame(HOME,n.lager?2:5);if(!n.lager)T.forEach((_,i)=>fame(i,1));S.offers=S.offers.filter(o=>o.nid!==n.id);const j=S.jobs.find(o=>o.nid===n.id);if(j)done(j);
 const r=`${n.gv?"Die Festung":n.lager?"Das Räuberlager":"Das Versteck"} ${n.name} ist ausgehoben! Die ${s.name} bringt ${f0(n.loot)} Taler Beute heim.${n.lager?" An der Küste kehrt Ruhe ein.":" Von hier läuft kein Pirat mehr aus."}`;say(r);return r}
function nestLost(s,n){const V=verlNeu(),gone=members(s).filter(m=>m.hp<=0),da=members(s).filter(m=>m.hp>0);for(const m of da)loot(m,WEGMAX,V);n.cool=S.t+6;n.crew+=n.lager?1:4;for(const m of members(s))m.hp=Math.max(m.hp,1);gone.forEach(m=>{say(`Die ${m.name} ist vor ${n.name} gesunken.`);bergen(m,da,V);lose(m)});
 const r=(gone.includes(s)?`Die ${s.name} ist vor ${n.name} gesunken.`:`Angriff auf ${n.name} abgeschlagen. Die ${s.name} zieht sich schwer beschädigt zurück.`)+verlTx(V);say(r);return r}
function raid(s,n){const a=fleetStr(s),b=pstr(n),raw=winRaw(a,b,NESTX),z=R();S.fights++;if(z<Math.min(raw,AUTOMAX)){hurt(s,a,b,8,30,.25);return nestWon(s,n)}
 // Haushoch überlegen und doch kein Glück: Der Sturm bleibt stecken, mehr nicht
 if(z<raw){hurt(s,a,b,8,20,.2);for(const m of members(s))m.hp=Math.max(5,m.hp);n.cool=S.t+4;const x=`Der Sturm auf ${n.name} bleibt im Geschützfeuer stecken. Die ${s.name} zieht sich zurück und sammelt die Leute.`;say(x);return x}hurt(s,a,b,30,35,.35);return nestLost(s,n)}
const f0=n=>Math.round(n).toLocaleString("de-DE");
// Schiffe auf Routen entscheiden selbst
// „Kapitän machen lassen“: Bei guten Aussichten greift er an, sonst sucht er das Weite. Klappt das nicht, gibt er Ladung her oder kämpft
function kapMacht(s,p,jagd=false){const c=capOf(s),w=c?`Kapitän ${c.name}`:"Der Steuermann";if(jagd||winRaw(fleetStr(s),pstr(p))>=.55){const e=!fleetFull()&&winRaw(fleetStr(s)*ENTERK,pstr(p))>=.55;return`${w} lässt ${e?"entern":"angreifen"}. `+fight(s,p,1,e?"entern":"sink")}
 if(R()<fleeChance(s,p)){p.cool=S.t+6;ev("flucht");const r=`${w} dreht ab: Die ${s.name} entkommt ${p.name}.`;say(r);return r}
 return`${w} will fliehen, aber ${p.name} holt euch ein. `+(load(s)?yieldTo(s,p):fight(s,p,.8))}
// Beute vom versenkten oder geenterten Piraten: was er Händlern geraubt hat, dazu ein Teil seiner Waffen (geentert mehr). Erst auf die Prise, dann auf den eigenen Konvoi, der Rest geht ins Kontor (Heimat, sonst das nächste). Nur ohne Kontor wird er verkauft
function pirBeute(sieger,p,pz=null){const wer=[...(pz?[pz]:[]),...members(sieger).filter(x=>x!==pz)],kon=beuteKon(here(sieger)),t=[];if(p.ware){const[g,n]=p.ware,m=beuteLad(pz?[pz,sieger]:[sieger],g,n);if(m>0){t.push(`${m} ${G[g][0]} aus seinem Raubgut`)}p.ware=null}
 let an=0,geld=0,lag=0;(p.arms||[]).forEach((n,i)=>{const W=WPN[i];if(!W)return;let k=0;for(let j=0;j<n;j++)if(R()<(pz?.7:.4))k++;for(;k>0;k--){const s=wer.find(s=>s.arms&&slotsUsed(s)+W[7]<=slotMax(s)&&space(s)>=W[2]);if(s){s.arms[i]++;s.guns=sum(s.arms);an++}else if(kon){kon.arms??=NOARMS();while(kon.arms.length<WPN.length)kon.arms.push(0);kon.arms[i]++;lag++}else geld+=Math.round(W[1]*.25)}});
 if(an)t.push(an===1?"eine Waffe, gleich an Bord aufgestellt":an+" Waffen, gleich an Bord aufgestellt");if(lag)t.push(`${lag===1?"eine Waffe geht":lag+" Waffen gehen"} in dein Kontor in ${T[kon.at][0]}`);if(geld){postGold("Beute",geld);t.push(`übrige Waffen für ${f0(geld)} Taler verkauft`)}return t.length?" Dazu: "+t.join(", ")+".":""}
const nearest=q=>{let b=0,d=1e9;T.forEach((t,i)=>{const e=Math.hypot(t[1]-q[0],t[2]-q[1]);if(e<d){d=e;b=i}});return b};

/* Routen: Halt {t, load:[Waren], mode:"sell"|"kontor"} */
function doStop(s){const why=routeWhy(s);if(why){s.oldRoute=s.route;s.route=null;say(`Die ${s.name} hält ihre Route in ${T[s.at][0]} an. ${why}`);return}const r=s.route,st=r.stops[r.i],t=s.at,k=S.kon[t],keep=new Set(st.load||[]);if(st.items)return doStopX(s);ev("routenhalt",t);
 const earnBefore=r.earn,cashBefore=S.gold;

 const fleet=members(s);
 // Die Ankunft des Führers wird vor der Positionsübernahme der Begleiter ausgewertet.
 for(const v of fleet.slice(1))Object.assign(v,{at:t,from:t,to:t,w:null,anchor:null,dist:0});
 for(const v of fleet)if(short(v))hire(v,KINDS[v.k][5]-v.crew);
 routeEntry(s,S.gold-cashBefore,"Mannschaft");
 if(st.mode==="kontor"){
  if(k)for(const v of fleet)G.forEach((_,g)=>shift(v,k,g,v.hold[g]));
  if(!k||fleet.some(v=>load(v)>0)){
   s.oldRoute=r;s.route=null;
   finMsg(`Route der ${s.name} wartet in ${T[t][0]}. ${k?"Lager voll. Schaffe Platz oder erweitere das Kontor.":"Kontor fehlt."} Restladung bleibt an Bord.`);return
  }
 }else{const g0=S.gold;for(const v of fleet)G.forEach((_,g)=>{
  if(!v.hold[g]||keep.has(g))return;
  const cost=v.paid[g]/v.hold[g];r.earn+=trade(v,g,-v.hold[g],p=>p>=cost)[1];
  if(v.hold[g])r.earn+=trade(v,g,-Math.ceil(v.hold[g]/2))[1]
 });famPay(s,S.gold-g0)}
 routeEntry(s,r.earn-earnBefore);routeArrival(s);r.i=(r.i+1)%r.stops.length;lapStep(s);if(!routeTief(s))return;const nx=r.stops[r.i],toK=nx.mode==="kontor"&&S.kon[nx.t];
 st.load.forEach((g,i)=>{
  const available=sum(fleet.map(v=>Math.max(0,space(v))));
  const limit=st.limits?.[g]??Infinity;
  let left=Math.min(Math.max(0,limit-sum(fleet.map(v=>v.hold[g]))),Math.floor((available+1e-6)/(st.load.length-i)/BULK[g]));
  if(k&&left>0)left-=shift({conv:fleet},k,g,-Math.min(left,Math.max(0,Math.floor(k.hold[g]-bleibt(k,g)))));
  if(st.mode==="kontor")return;
  for(const v of fleet)if(left>0)left-=trade(v,g,left,p=>S.gold-p>=200&&(toK?p<=G[g][1]*1.15:p<S.known[nx.t].p[g]*.92))[0]
 });
 if(!routeFix(s,nx.t))depart(s,nx.t)}
// Routen mit Einstellungen je Ware (st.items, Reihenfolge = Vorrang): a = "kauf" (Markt → Schiff, Höchstpreis p), "verk" (Schiff → Markt, Mindestpreis p),
// "ein" (Kontor → Schiff), "aus" (Schiff → Kontor); n = Menge (-1 = so viel wie geht; beim Kaufen und Einladen: bis so viel an Bord ist).
// p = 0 heißt automatisch: Kaufen nur, wenn es am nächsten Halt mehr bringt, Verkaufen nicht unter Einstand. Erst wird verkauft und abgeladen, dann geladen.
// Halt: "normal", "werft" (nur anlegen, wenn ein Schiff unter RWERFT % ist, dann reparieren), "aus" (überspringen). Halte ohne Arbeit werden übersprungen.
// rest: übrige Ware (nicht in der Liste) wird mit Gewinn verkauft. Waren, die der Kontorverwalter einkauft, bleiben bis zu seiner Zielmenge im Kontor.
// "konx" hält n Fässer im Kontor (füllt auf, nimmt Überschuss mit), "bordx" hält n Fässer an Bord (lädt Überschuss ab, füllt aus dem Kontor auf).
// fix = hier reparieren, wenn ein Schiff unter fix % ist (0 = nie). Hat kein Halt ein fix, gilt s.fixAt wie früher.
// "w" = alles in einer Zeile: k Höchstpreis beim Kaufen, v Mindestpreis beim Verkaufen (-1 = nicht, 0 = automatisch), l Menge im Kontor (-1 = kein Umladen,
// -2 = alles Übrige abladen, sonst bis dahin auffüllen, was darüber liegt, darf an Bord), n Menge an Bord (-1 = so viel wie geht). Verarbeitung in wareA (abladen, verkaufen) und wareB (laden).
// m = höchstens so viel verkaufen oder ins Kontor legen (-1 oder fehlt = alles). Dieselbe Stadt darf mehrmals hintereinander stehen: Die Halte laufen dann ohne Ablegen nacheinander ab.
// fu = {g Ware, k Höchstpreis}: füllt zum Schluss den freien Platz vom Markt auf. Die Menge steht in s.fuA {g,n} und kommt im nächsten Kontor der Route von Bord, außer der Halt hat für die Ware einen eigenen Auftrag
// gew = Mindestgewinn in % beim automatischen Verkaufen, ab = was dann noch an Bord ist, kommt ins Kontor.
const RACT=["kauf","verk","ein","aus","konx","bordx","w"],RHALT=a=>a==="konx"||a==="bordx",RWERFT=90;
// Ältere Einträge (je Handgriff eine Zeile) zu einer Zeile je Ware zusammenfassen
function rWaren(it){if(it.every(o=>o.a==="w"))return it;const m=new Map();for(const o of it){if(o.a==="w"){m.set(o.g,o);continue}const w=m.get(o.g)||{g:o.g,a:"w",k:-1,v:-1,l:-1,n:-1,p:0};
  if(o.a==="kauf"){w.k=o.p||0;w.n=o.n}else if(o.a==="verk"){w.v=o.p||0;if(o.n>=0)w.m=o.n}else if(o.a==="ein"){w.l=0;w.n=o.n}else if(o.a==="aus"){w.l=-2;if(o.n>=0&&w.v<0)w.m=o.n}else if(o.a==="konx")w.l=Math.max(0,o.n);else{w.l=-2;w.n=Math.max(0,o.n)}m.set(o.g,w)}return[...m.values()]}
// Fester Bestand k.keep {Ware: Menge}: Das bleibt immer im Kontor, Routen und Verwalter rühren es nicht an (Betriebe und du selbst schon).
// Die Einkaufsmenge des Verwalters sperrt nichts: Er kauft auf Vorrat, die Route holt ab, er füllt wieder auf
const bleibt=(k,g)=>k?.keep?.[g]||0;
function stopUseful(s,st){if(zuTief(s,st.t)&&s.at!==st.t)return false;if(!st.items)return true;if(st.halt==="aus")return false;const fl=members(s);if(st.halt==="werft")return fl.some(m=>m.hp<RWERFT);if(st.fix>0&&fl.some(m=>m.hp<st.fix))return true;
 if(st.ab&&S.kon[st.t]&&fl.some(v=>load(v)>0))return true;if(st.items.some(o=>o.a==="w"&&(o.k>=0||o.l!==-1&&S.kon[st.t]||o.v>=0&&sum(fl.map(v=>v.hold[o.g]))>0)))return true;
 if(st.fu)return true;if(st.items.some(o=>o.a==="kauf"||(o.a==="ein"||RHALT(o.a))&&S.kon[st.t]))return true;if(st.items.some(o=>(o.a==="verk"||o.a==="aus"&&S.kon[st.t])&&sum(fl.map(v=>v.hold[o.g]))>0))return true;return!!st.rest&&fl.some(v=>load(v)>0)}
// Entwurf einer Route sichern. Hat das Schiff schon eine (laufend oder pausiert) und ist der Entwurf fertig, wird sie im Lauf geändert: Gewinn, Runden und
// Tagebuch bleiben. Sonst liegt der Entwurf in s.rplan. Gibt "neu" (geändert), "halb" (Entwurf unfertig, alte Route gilt weiter), "plan" oder "weg"
function routeSave(s,stops,nurPlan){if(!stops){delete s.rplan;return"weg"}const N=routeStops(stops),r=s.route||s.oldRoute;
 const fertig=new Set(N.map(x=>x.t)).size>1&&N.every(x=>x.halt==="aus"||!zuTief(s,x.t))&&N.some(x=>x.items?.length)&&N.some(x=>stopUseful(s,x));
 if(nurPlan||!r||!fertig){s.rplan=N;return r&&!fertig?"halb":"plan"}
 delete s.rplan;const ziel=r.stops[r.i]?.t,gleich=N.map(x=>x.t).join()===r.stops.map(x=>x.t).join();r.stops=N;delete r.tief;
 if(!gleich){r.prot={};r.n=0;r.i=Math.max(0,N.findIndex(x=>x.t===ziel))}
 if(s.route){if(!stopUseful(s,N[r.i])){const i=routeNext(s);if(i>=0)r.i=i}const t=N[r.i].t;if(t!==ziel){if(s.at<0)order(s,{t});else depart(s,t)}}return"neu"}
function routeNext(s){const r=s.route,n=r.stops.length;for(let k=1;k<=n;k++){const i=(r.i+k)%n;if(stopUseful(s,r.stops[i]))return i}return -1}
// Nächster Halt in einer anderen Stadt: Nach dessen Preisen richtet sich das automatische Kaufen
function routeZiel(s){const r=s.route,n=r.stops.length;for(let k=1;k<n;k++){const x=r.stops[(r.i+k)%n];if(x.t!==s.at&&stopUseful(s,x))return x.t}return s.at}
// Hafenzettel s.hz, neueste zuerst: {d Zeit, t Stadt, v verkauft, k gekauft, a ins Kontor, h aus dem Kontor (je {Ware: [Menge, Taler, beim Verkauf Gewinn]}), b Stammkunden-Zuschlag,
// w Gründe [Art, Ware, Grund, Zahl, Zahl, Stadt], l [Ladung, Platz], s ausgelassene Städte, f Tage in der Werft}. Dieselbe Stadt gleich noch einmal zählt zum selben Zettel
const HZMAX=8;
function zettelZu(s,z,dep){const l=s.hz??=[],p=l[0];if(dep&&p?.t===z.t&&p.d===z.d){for(const m of["v","k","a","h"])for(const g in z[m]){const e=(p[m]??={})[g]??=[0,0];e[0]+=z[m][g][0];e[1]+=z[m][g][1];if(z[m][g][2]!=null)e[2]=(e[2]||0)+z[m][g][2]}p.w=[...(p.w||[]),...z.w];p.b=(p.b||0)+(z.b||0);p.l=z.l}else l.unshift(z);
 const x=l[0];for(const m of["v","k","a","h"])if(x[m]&&!Object.keys(x[m]).length)delete x[m];if(!x.w?.length)delete x.w;if(!x.b)delete x.b;if(l.length>HZMAX)l.length=HZMAX}
function doStopX(s,dep=0){const r=s.route,st=r.stops[r.i],t=s.at,k=S.kon[t],fl=members(s),earn0=r.earn,cash0=S.gold;
 for(const v of fl.slice(1))Object.assign(v,{at:t,from:t,to:t,w:null,anchor:null,dist:0});
 // Hafenzettel: was an diesem Halt geschah und warum etwas nicht ging (Aufbau bei zettelZu)
 const z={d:S.t,t,v:{},k:{},a:{},h:{},w:[]},zu=(m,g,n,x,w)=>{if(!n)return;const e=m[g]??=[0,0];e[0]+=n;e[1]+=x;if(w!=null)e[2]=(e[2]||0)+w},nicht=(...a)=>z.w.push(a);
 const tr=(v,g,n,ok)=>{const c0=v.paid[g],q=trade(v,g,n,ok);zu(n>0?z.k:z.v,g,q[0],Math.round(n>0?-q[1]:q[1]+c0-v.paid[g]),n>0?null:Math.round(q[1]));return q};
 const um=(g,x)=>{const q=shift({conv:fl},k,g,x);zu(x>0?z.a:z.h,g,q,0);return q};
 for(const v of fl)if(short(v))hire(v,KINDS[v.k][5]-v.crew);
 routeEntry(s,S.gold-cash0,"Mannschaft");
 if(st.halt!=="werft"){if(!dep)ev("routenhalt",t);
  const nt=routeZiel(s),on=g=>sum(fl.map(v=>v.hold[g]));
  // Feste Menge im Kontor oder an Bord: abladen, was dafür zu viel an Bord ist
  const halt=o=>{const n=Math.max(0,o.n),x=Math.min(on(o.g),o.a==="konx"?n-k.hold[o.g]:on(o.g)-n);if(x>0)um(o.g,x)};
  const mk={kv:{},un:{},nk:{}},ein=(g,x)=>{const q=um(g,x);if(q<x){mk.kv[g]=Math.round(x-q);nicht("a",g,"voll",mk.kv[g])}};
  const gp=1+(st.gew||0)/100,sold=new Set(),bord=o=>Math.max(0,o.n);
  const wareA=o=>{const g=o.g;if(k&&o.l>=0){const x=Math.min(on(g),o.l-k.hold[g]);if(x>0)ein(g,x)}
   if(o.v>=0){if(on(g)<1)nicht("v",g,"leer");let left=Math.min(on(g)-bord(o),o.m>=0?o.m:Infinity);for(const v of fl){if(left<=0)break;if(!v.hold[g])continue;const c=v.paid[g]/v.hold[g],[q,w]=tr(v,g,-Math.min(left,v.hold[g]),p=>o.v>0?p>=o.v:p>=c*gp);left-=q;rWin(r,g,q,w);if(q)sold.add(g)}if(left>0){if(!(k&&(o.l===-2||st.ab)))mk.un[g]=left;const v=fl.find(v=>v.hold[g]>0);if(v)nicht("v",g,o.v>0?"preis":"auto",sellP(t,g),o.v>0?o.v:Math.ceil(v.paid[g]/v.hold[g]*gp))}}
   if(k&&o.l===-2){const x=Math.min(on(g)-bord(o),o.v<0&&o.m>=0?o.m:Infinity);if(x>0)ein(g,x)}};
  const wareB=(o,ok)=>{const g=o.g,ziel=o.n>=0?o.n:o.k>=0||o.v<0&&o.l>=0?Infinity:0;
   if(k&&(o.l>=0||o.l===-2&&o.n>=0)){const da=Math.floor(k.hold[g]-Math.max(0,o.l,bleibt(k,g))),x=Math.min(ziel-on(g),da),q=x>0?um(g,-x):0;
    if(o.k<0&&o.v<0&&ziel>on(g)){if(q<Math.max(0,da)){if(ziel<Infinity||!q)nicht("h",g,"platz")}else if(ziel<Infinity||!q)nicht("h",g,"lager",bleibt(k,g))}}
   if(o.k>=0&&sold.has(g))nicht("k",g,"eben");if(o.k>=0&&!sold.has(g)){const fehlt=k&&o.l>=0?Math.max(0,o.l-k.hold[g]):0;let left=ziel-on(g)+fehlt;const vor=on(g);for(const v of fl){if(left<=0)break;left-=tr(v,g,Math.min(left,fits(v,g)),ok)[0]}
    if(left>=1){const p=buyP(t,g);if(fl.every(v=>fits(v,g)<1)){if(ziel<Infinity||on(g)===vor)nicht("k",g,"platz")}else if(rathausSucht(t,g))nicht("k",g,"rat");else if(S.stock[t][g]<1)nicht("k",g,"aus");else if(S.gold-p<200)nicht("k",g,"geld");else nicht("k",g,o.k>0?"preis":"auto",p,o.k>0?o.k:Math.floor(S.known[nt].p[g]*.92),nt)}
    if(left>=1&&fl.every(v=>fits(v,g)<1)){if(ziel<Infinity)mk.nk[g]=[Math.round(left),"platz"]}else if(left>=1&&(ziel<Infinity||on(g)<1)){const p=buyP(t,g);mk.nk[g]=[left===Infinity?1:Math.round(left),S.stock[t][g]<1||rathausSucht(t,g)?"leer":S.gold-p<200?"geld":"teuer"]}
    const x=Math.min(fehlt,on(g));if(x>0)um(g,x)}};
  // 1. Verkaufen und abladen, in der Reihenfolge der Liste
  const g0=S.gold;
  for(const o of st.items){if(o.a==="w")wareA(o);else if(o.a==="verk"){let left=o.n<0?Infinity:o.n;for(const v of fl){if(left<=0)break;if(!v.hold[o.g])continue;const c=v.paid[o.g]/v.hold[o.g],[q,w]=tr(v,o.g,-Math.min(left,v.hold[o.g]),p=>o.p>0?p>=o.p:p>=c);left-=q;rWin(r,o.g,q,w)}}
   else if(o.a==="aus"&&k){const n=Math.min(o.n<0?Infinity:o.n,on(o.g));if(n>0)um(o.g,n)}
   else if(RHALT(o.a)&&k)halt(o)}
  // Aufgefüllte Ware: ins Kontor legen, unterwegs bis dahin nicht als Übriges verkaufen
  const fa=s.fuA,faE=fa&&st.items.some(o=>o.g===fa.g);if(fa&&k&&!faE){const x=Math.min(on(fa.g),fa.n);if(x>0)ein(fa.g,x);delete s.fuA}else if(faE)delete s.fuA;
  if(st.rest){const named=new Set(st.items.map(o=>o.g));if(s.fuA&&r.stops.some(x=>S.kon[x.t]&&(x.halt||"normal")==="normal"))named.add(s.fuA.g);for(const v of fl)G.forEach((_,g)=>{if(!v.hold[g]||named.has(g))return;const c=v.paid[g]/v.hold[g];rWin(r,g,...tr(v,g,-v.hold[g],p=>p>=c*gp));if(v.hold[g]&&!(st.ab&&k)&&!z.w.some(w=>w[1]===g))nicht("v",g,"auto",sellP(t,g),Math.ceil(c*gp))})}
  if(st.ab&&k)G.forEach((_,g)=>{const o=st.items.find(o=>o.g===g);if(o?.m>=0)return;const x=on(g)-(o?Math.max(0,o.n):0);if(x>0)ein(g,x)});
  {const g1=S.gold;famPay(s,S.gold-g0);z.b=Math.round(S.gold-g1)}
  // 2. Laden: aus dem Kontor oder vom Markt, bis die Menge an Bord ist
  for(const o of st.items){if(o.a==="w"){wareB(o,p=>S.gold-p>=200&&(o.k>0?p<=o.k:nt===t||p<S.known[nt].p[o.g]*.92));continue}if(o.a==="konx"&&k){const n=Math.floor(k.hold[o.g]-Math.max(0,o.n,bleibt(k,o.g)));if(n>0)um(o.g,-n);continue}
   const want=(o.n<0?o.a==="bordx"?0:Infinity:o.n)-on(o.g);if(want<=0)continue;
   if((o.a==="ein"||o.a==="bordx")&&k){const n=Math.min(want,Math.max(0,Math.floor(k.hold[o.g]-bleibt(k,o.g))));if(n>0)um(o.g,-n)}
   else if(o.a==="kauf"){let left=want;const ok=p=>S.gold-p>=200&&(o.p>0?p<=o.p:nt===t||p<S.known[nt].p[o.g]*.92);for(const v of fl){if(left<=0)break;left-=tr(v,o.g,Math.min(left,fits(v,o.g)),ok)[0]}}}
  rmMerk(r,r.i,{fr:Math.round(sum(fl.map(space))),...Object.fromEntries(Object.entries(mk).filter(([,o])=>Object.keys(o).length))});
  // Frisch gekaufte Ware füllt noch das Kontor auf
  if(k)for(const o of st.items)if(RHALT(o.a)&&st.items.some(q=>q.a==="kauf"&&q.g===o.g))halt(o)
  // 3. Ganz zum Schluss: freien Platz auffüllen
  if(st.fu&&fl.some(v=>fits(v,st.fu.g)>=1)){const{g,k:max}=st.fu;if(sold.has(g))nicht("k",g,"eben");else{let n=0;for(const v of fl){const f=fits(v,g);if(f>=1)n+=tr(v,g,f,p=>S.gold-p>=200&&p<=max)[0]}
   if(n)s.fuA={g,n:n+(s.fuA?.g===g?s.fuA.n:0)};if(fl.some(v=>fits(v,g)>=1)){const p=buyP(t,g);if(S.stock[t][g]<1)nicht("k",g,"aus");else if(S.gold-p<200)nicht("k",g,"geld");else nicht("k",g,"preis",p,max)}}}
 }
 routeEntry(s,r.earn-earn0);routeArrival(s);if(st.halt!=="werft"){if(banned(t))z.w=[["x",-1,"acht"]];z.l=[Math.round(sum(fl.map(load))),Math.round(sum(fl.map(room)))];zettelZu(s,z,dep)}
 const ni=routeNext(s);if(ni<0){s.oldRoute=r;s.route=null;say(`Die ${s.name} hält ihre Route in ${T[t][0]} an: An keinem Halt gibt es etwas zu tun.`);return}
 const wrap=ni<=r.i;if(s.hz?.[0]?.d===S.t){const x=[];for(let j=(r.i+1)%r.stops.length;j!==ni;j=(j+1)%r.stops.length){const y=r.stops[j];if((y.halt||"normal")==="normal"&&y.t!==t)x.push(y.t)}if(x.length)s.hz[0].s=[...new Set(x)]}r.i=ni;lapStep(s,wrap);const nt=r.stops[ni].t;
 if(st.halt==="werft"&&routeFix(s,nt,RWERFT))return;if(nt===t){if(dep<r.stops.length)doStopX(s,dep+1);else{s.oldRoute=r;s.route=null}return}
 const fx=r.stops.some(x=>x.fix!=null)?r.stops.some(x=>x.fix>0)?Math.max(0,...r.stops.filter(x=>x.t===t).map(x=>x.fix||0))||25:0:null;
 if(fx===0||!routeFix(s,nt,fx))depart(s,nt)}
// Werftpause auf Route: Liegt ein Schiff des Verbands unter s.fixAt % (Vorgabe 60, 0 = aus), wird es im Werfthafen repariert.
// Werfthafen: die Heimat, wenn sie auf der Route liegt, sonst Häfen mit eigenem Kontor, sonst jeder Halt. Unter 25 % überall.
// Das Schiff wartet in der Werft (s.work, 10 Punkte am Tag), danach geht die Route weiter. Kosten zählen gegen den Routengewinn.
const FIXDEF=60,FIXDAY=10,fixAtOf=s=>s.fixAt??FIXDEF;
// Werftstadt frei wählbar (s.fixT), sonst automatisch. Kosten je Prozent in einer Stadt: fixPerAt (Werft am Ort und eigene Baustoffe machen es billiger)
const fixPerAt=(s,t)=>KINDS[s.k][3]/260*(has(t,1)?.7:1)*yardF(t);
function fixPorts(s,stops=s.route.stops){const ts=[...new Set(stops.map(x=>x.t))];if(s.fixT>=0&&ts.includes(s.fixT))return[s.fixT];if(ts.includes(HOME))return[HOME];const k=ts.filter(t=>S.kon[t]);return k.length?k:ts}
function routeFix(s,to,thr){const r=s.route,at=thr||fixAtOf(s);if(!r||!at||s.at<0)return false;const here=thr?true:fixPorts(s).includes(s.at),ms=members(s).filter(m=>m.hp<at&&(here||m.hp<25));if(!ms.length)return false;
 let most=0,cost=0;for(const m of ms){const h=m.hp,g0=S.gold;if(repair(m,true)){most=Math.max(most,repairDays(m,m.hp-h));cost+=g0-S.gold}}if(!most)return false;r.earn-=cost;routeEntry(s,-cost,"Reparatur");r.fixC=(r.fixC||0)+cost;
 const days=Math.max(1,most),end=Math.floor(S.t)+days;s.work={w:"f",to,b:Math.floor(S.t),end};ev("routenwerft",s.at);if(s.hz?.[0]?.d===S.t)s.hz[0].f=days;
 say(`Die ${s.name} geht in ${T[s.at][0]} für ${days} Tag${days>1?"e":""} in die Werft (${f0(cost)} Taler). Danach fährt sie ihre Route weiter.`);return true}
// Runden zählen: nach so vielen Halten, wie die Route hat, ist eine Runde um. Gewinn je Runde für Anzeige und Aufgaben.
function lapStep(s,wrap){const r=s.route;if(wrap===undefined){r.n=(r.n||0)+1;if(r.n<r.stops.length)return}else if(!wrap)return;r.n=0;{const n=routeFam(s,r)+1;s.rfam={k:famKey(r),n:Math.min(FAMMAX,n)};if(n===FAMMAX)say(`Die Route der ${s.name} ist eingespielt: Die Stammkunden zahlen jetzt ${FAMMAX} % mehr.`)}const lap=Math.round(r.earn-(r.lap0||0));r.lap0=r.earn;rmRunde(s,lap);r.laps=(r.laps||0)+1;r.last=lap;r.best=Math.max(r.best??-1e9,lap);
 const towns=new Set(r.stops.map(x=>x.t)).size;ev("runde");S.lapBy??={};S.lapBy[towns]=Math.max(S.lapBy[towns]??-1e9,lap);if(towns>=15)ev("runde15")}
// Beste Runde einer Route mit mindestens n verschiedenen Städten
const lapBest=n=>Math.max(0,...Object.entries(S.lapBy||{}).filter(([k])=>+k>=n).map(([,v])=>v));
// Eingespielte Route: Je gefahrener Runde zahlen die Stammkunden 1 % mehr, höchstens FAMMAX %. Gilt, solange die Häfen dieselben bleiben (s.rfam), auch nach Pause oder Änderung der Waren
const FAMMAX=5,famKey=r=>[...new Set(r.stops.map(x=>x.t))].sort((a,b)=>a-b).join(),routeFam=(s,r=s.route)=>!r?0:Math.min(FAMMAX,s.rfam?.k===famKey(r)?s.rfam.n:r.laps||0);
function famPay(s,gold){const x=Math.round(Math.max(0,gold)*routeFam(s)/100);if(x){postGold(tradeSource(s),x);flow(s,x);s.route.earn+=x}}
/* Zwielichtige Aufträge in Schenken: viel Geld, hohes Risiko fürs Ansehen, nie Pflicht */
const SHADYN=["Einauge Jasper","Die graue Lene","Krummer Tönnies","Hein Schlick","Rote Wiebke","Stummer Ole","Fiete Fünffinger","Mutter Grete Ratz"],SHADYG=[7,13,14,19,28,26];
function shadyOffer(t){const sh=S.shady,o=sh.o[t];if(o&&o.end>S.t)return o.done?null:o;if(beimHost("shadyOffer",t))return null;const k=R(),id=S.nid++,who=Math.floor(R()*SHADYN.length),face=Math.floor(R()*48),h=Math.floor(R()*S.houses.length);let n;
 if(k<.45){const g=pick(SHADYG),to=pick(T.map((_,i)=>i).filter(i=>i!==t&&!ICY.includes(i))),c=Math.max(4,Math.round(700/G[g][1]));n={id,t,k:"schmuggel",who,face,g,n:c,to,days:frist(Math.round(eta(t,to,1)*1.6)+8),pay:Math.round((c*G[g][1]*.7+400+S.rank*250)/50)*50,risk:.3}}
 else if(k<.75)n={id,t,k:"verleumden",who,face,h,pay:Math.round((350+S.rank*300)/50)*50,risk:.35};
 else n={id,t,k:"versenken",who,face,h,days:45,pay:Math.round((900+S.rank*600)/50)*50,risk:.4};
 n.end=S.t+14;sh.o[t]=n;return n}
const shadyName=o=>SHADYN[o.who];
function shadyText(o){return o.k==="schmuggel"?`„Ich hab da ${o.n} ${G[o.g][0]}, die keiner vermisst. Bring sie in ${o.days} Tagen nach ${T[o.to][0]}, an den Zöllnern vorbei. Dort wartet einer, der zahlt.“`
 :o.k==="verleumden"?`„${HOUSES[o.h]} ist mir was schuldig. Erzähl ein bisschen herum, dass ihre Ware fault und ihre Waagen lügen. Du weißt schon.“`
 :`„Ein Schiff von ${HOUSES[o.h]} soll nicht mehr ankommen. Wie, ist mir egal. Du hast ${o.days} Tage.“`}
function shadyTake(t){const o=shadyOffer(t);if(!o)return"Gerade sitzt hier keiner mit so einem Angebot.";if(!atTown(t))return"So etwas bespricht man nur von Angesicht: mit einem Schiff im Hafen oder einem Kontor hier.";
 if(o.k==="schmuggel"){const s=S.ships.find(x=>x.at===t&&!x.away&&fits(x,o.g)>=o.n);if(!s)return`Für ${o.n} Fässer brauchst du ein Schiff hier im Hafen mit genug Platz.`;s.hold[o.g]+=o.n;S.shady.j.push({...o,due:S.t+o.days,ship:s.id});o.done=true;ev("schmutzig",t);return`${shadyName(o)} lässt ${o.n} ${G[o.g][0]} auf die ${s.name} rollen. Bring sie bis ${dstr(S.t+o.days)} nach ${T[o.to][0]}.`}
 if(o.k==="verleumden"){o.done=true;const hh=S.houses[o.h];hh.w=Math.round(hh.w*.88);postGold("Aufträge",+(o.pay));ev("schmutzig",t);if(R()<o.risk){fame(t,-8);T.forEach((_,i)=>fame(i,-1));return`Du streust die Lügen über ${HOUSES[o.h]}, aber jemand hat zugehört. ${f0(o.pay)} Taler hast du, dein Ruf in ${T[t][0]} ist ramponiert.`}return`Die Geschichten über ${HOUSES[o.h]} machen die Runde. ${shadyName(o)} schiebt dir ${f0(o.pay)} Taler zu.`}
 S.shady.j.push({...o,due:S.t+o.days,k0:S.shady.k[o.h]||0});o.done=true;ev("schmutzig",t);return`Abgemacht. Ein Schiff von ${HOUSES[o.h]}, bis ${dstr(S.t+o.days)}. Tipp auf der Karte ein Händlerschiff an, dann siehst du, zu welchem Haus es gehört.`}
function shadyNo(t){const o=S.shady.o[t];if(o)o.done=true}
function shadyDay(){const sh=S.shady;if(!sh)return;sh.j=sh.j.filter(j=>{
  if(j.k==="schmuggel"){const s=S.ships.find(x=>x.at===j.to&&!x.away&&x.hold[j.g]>=j.n);if(s){const c=s.hold[j.g]?s.paid[j.g]/s.hold[j.g]*j.n:0;s.hold[j.g]-=j.n;s.paid[j.g]-=c;postGold("Aufträge",+(j.pay));ev("schmutzigfertig",j.to);
   if(R()<j.risk){fame(j.to,-10);T.forEach((_,i)=>fame(i,-1));finMsg(`Die Zöllner in ${T[j.to][0]} haben die heiße Ware gesehen! Die ${j.pay} Taler hast du, aber die ganze Küste redet über dich.`)}else finMsg(`Die heiße Ware ist in ${T[j.to][0]} abgeliefert. ${j.pay} Taler, und keiner hat etwas gesehen.`);return false}}
  else if((sh.k[j.h]||0)>j.k0){postGold("Aufträge",+(j.pay));ev("schmutzigfertig",j.t);if(R()<j.risk){fame(j.t,-10);T.forEach((_,i)=>fame(i,-1));finMsg(`${shadyName(j)} zahlt ${j.pay} Taler, aber in ${T[j.t][0]} weiß bald jeder, wer hinter dem Überfall auf ${HOUSES[j.h]} steckt.`)}else finMsg(`${shadyName(j)} zahlt ${j.pay} Taler für das Schiff von ${HOUSES[j.h]}. Kein Wort davon zu niemandem.`);return false}
  if(S.t>j.due){fame(j.t,-6);finMsg(`${shadyName(j)} in ${T[j.t][0]} hat umsonst gewartet und erzählt überall, dass du nicht Wort hältst.`);return false}return true})}

// Handelsberater (Preisbuch): lohnende Fahrten nach den zuletzt gesehenen Preisen, vorsichtig gerechnet
function bestTrips(s,n=5){const K=S.known.map((k,t)=>k&&knownOk(t)&&!banned(t)&&!zuTief(s,t)?t:-1).filter(t=>t>=0),from=s.at>=0?s.at:nearest(here(s)),cap=Math.max(1,room(s)),c=[];
 for(const a of K)for(const b of K)if(a!==b)for(let g=0;g<NG;g++){const buy=S.known[a].b?.[g],sell=S.known[b].p[g];if(buy&&sell>buy*1.12)c.push({a,b,g,m:sell-buy})}
 c.sort((x,y)=>y.m*Math.min(cap,G[y.g][2])-x.m*Math.min(cap,G[x.g][2]));
 const r=c.slice(0,40).map(o=>{const d=(from===o.a?0:eta(from,o.a,eff(s)))+eta(o.a,o.b,eff(s)),q=Math.min(cap,Math.round(G[o.g][2]*.6));return{...o,d,q,day:Math.round(o.m*.6*q/Math.max(1,d))}});
 r.sort((x,y)=>y.day-x.day);const seen=new Set();return r.filter(o=>{const k=o.g+"-"+o.a;if(seen.has(k))return false;seen.add(k);return true}).slice(0,n)}
// Konvoi nur mit Kapitän auf dem Führungsschiff, Route nur mit Kapitän, der mindestens 2 Sterne Handel hat
const ROUTESK=2;
/* Handelshäuser als Gegenspieler: Heimat, Lieblingswaren, Haltung zu dir (mood −100 bis 100), Bündnis oder Fehde */
// Heimat, zwei Lieblingswaren, Art
const HOUSEX=[[22,[6,19],"stolz und alt, Tuch und Gewürze aus dem Westen"],[20,[4,0],"schlau und geizig, Bier und Korn"],[15,[2,23],"streng, aber ehrlich, Fisch und Hering"],[13,[5,15],"laut, reich und gierig, Eisen und Werkzeug"],[17,[1,14],"jung und ehrgeizig, Holz und Pelze"],[21,[13,28],"fröhlich und gerissen, Wein und Schmuck"]];
const GIFT=500,GIFTDAYS=30,SUEHNE=3000,ALLYMOOD=60,FEUDMOOD=-60;
function houseInit(){(S.houses||[]).forEach((h,i)=>{h.mood??=0;h.ally??=false;h.feud??=false;h.gift??=-99;h.t??=HOUSEX[i]?.[0]??HOME})}
const moodWord=h=>h.ally?"Verbündet":h.feud?"Fehde":h.mood>=30?"Freundlich":h.mood<=-30?"Feindlich":"Neutral";
function mood(i,d){const h=S.houses[i];if(!h)return;h.mood=clamp((h.mood||0)+d,-100,100);if(S.fam?.spouse?.h===i)h.mood=Math.max(h.mood,40);
 if(h.ally&&h.mood<20){h.ally=false;say(`${h.n} kündigt das Bündnis. Man ist verstimmt.`)}
 if(!h.feud&&h.mood<=FEUDMOOD){h.feud=true;h.ally=false;ev("fehdebeginn");say(`${h.n} erklärt dir die Fehde! In ${T[h.t][0]} wird man dir das Leben schwer machen, und bald jagt ein Kaperfahrer deine Schiffe.`);feudPirate(i)}}
// Preise in der Heimat eines Hauses: Bündnis 5 % besser, Fehde 8 % schlechter
// Während der Rechenmeister rechnet, merkt HMERK sich den Wert je Stadt (die Zeit steht dabei)
let HMERK=null;
function houseP(t,sell){if(!HMERK)return houseP0(t,sell);return HMERK[t*2+(sell?1:0)]??=houseP0(t,sell)}
/* Sabotage gegen ein Handelshaus (Schenke, Dunkle Ecke). S.sab={run:{h,a,t,end,p,c},ruhe}: ein Auftrag zur Zeit, danach SABRUHE Tage Pause.
   SAB: Name, Anteil am Hausvermögen als Preis, Mindestpreis, Chance, Tage, Beschreibung. h.wach: bis dahin passt das Haus auf, h.zu: bis dahin baut seine Werft nicht */
const SAB=[["Speicher anzünden",.004,900,.6,4,"Kostet das Haus etwa ein Zehntel seines Vermögens"],["Werft lahmlegen",.003,700,.65,6,"Seine Neubauten sind hin, vier Monate baut es kein Schiff"],["Kapitän bestechen",.003,2500,.45,9,"Einer seiner Kapitäne bringt dir sein Schiff"]],SABRUHE=20,SABWACH=60;
const sabCost=(i,a)=>Math.round(Math.max(SAB[a][2],S.houses[i].w*SAB[a][1])/50)*50,sabStern=()=>Math.max(0,...S.caps.map(c=>stars(c,4))),sabWach=h=>(h.wach||0)>S.t;
const sabP=(t,i,a)=>clamp(SAB[a][3]+(S.houses[i].t===t?.1:0)+.04*Math.max(0,sabStern()-1)-(sabWach(S.houses[i])?.25:0),.1,.9);
const sabSchiff=i=>S.riv.filter(r=>(r.house||0)===i&&!r.rich&&!r.legend&&!r.silver&&!r.line&&grade(r)<PRACHT).sort((a,b)=>shipPrice(b.k,b.q||0)-shipPrice(a.k,a.q||0));
function sabWhy(t,i,a){const h=S.houses[i],s=S.sab||{};if(!h||!SAB[a])return"Das geht nicht.";if(!atTown(t))return"Dafür musst du vor Ort sein: mit einem Schiff im Hafen oder einem Kontor in der Stadt.";
 if(s.run)return"Deine Leute sind schon unterwegs.";if((s.ruhe||0)>S.t)return`Deine Leute halten bis ${dstr(s.ruhe)} still.`;if(h.ally)return"Verbündeten tut man so etwas nicht an.";if(S.fam?.spouse?.h===i)return"Das ist die Familie deines Ehepartners.";
 if(a===2){if(fleetFull())return"Deine Flotte ist voll.";if(!sabSchiff(i).length)return"Keiner seiner Kapitäne lässt mit sich reden."}const c=sabCost(i,a);return S.gold<c?`Dir fehlen ${f0(c-S.gold)} Taler.`:""}
function sabStart(t,i,a){const w=sabWhy(t,i,a);if(w)return w;const c=sabCost(i,a),p=sabP(t,i,a);postGold("Dunkle Geschäfte",-c);(S.sab??={}).run={h:i,a,t,end:Math.floor(S.t)+SAB[a][4],p,c};ev("sabotage",t);return`Abgemacht. Bis ${dstr(S.sab.run.end)} hörst du, wie es gelaufen ist.`}
function sabDay(){const s=S.sab,u=s?.run;if(!u||u.end>S.t)return;s.run=null;s.ruhe=Math.floor(S.t)+SABRUHE;const h=S.houses[u.h];if(!h)return;const ok=R()<u.p,gesehen=R()<(ok?.12:.5);let x;h.wach=Math.floor(S.t)+SABWACH;
 const weg=k=>{const n=Math.round(h.w*k);h.w-=n;return f0(n)};
 if(ok&&u.a===0){hausWeh(h,.85);for(const g of HOUSEX[u.h]?.[1]||[])S.stock[h.t][g]*=.5;x=`Der Speicher von ${h.n} in ${T[h.t][0]} ist abgebrannt! Das Haus verliert ${weg(.08+R()*.05)} Taler.`}
 else if(ok&&u.a===1){hausWeh(h,.9);const n=S.hbuild.filter(b=>b.h===u.h).length;S.hbuild=S.hbuild.filter(b=>b.h!==u.h);h.zu=Math.floor(S.t)+120;x=`In der Werft von ${h.n} ist die Helling gebrochen! ${n?`${n===1?"Ein Neubau ist":n+" Neubauten sind"} hin. `:""}Das Haus verliert ${weg(.04+R()*.03)} Taler und baut vier Monate kein Schiff.`}
 else if(ok){const L=sabSchiff(u.h),r=L[Math.floor(R()*Math.min(3,L.length))];if(r&&!fleetFull()){hausWeh(h,.95);const t=[u.t,HOME].find(t=>!zuTief(r,t))??HOME,n=newShip(r.k,t,r.q||0,r.tr||"cap");n.crew=KINDS[r.k][5];r.arms?.forEach((k,i)=>{for(let j=0;j<k&&slotsUsed(n)+WPN[i][7]<=slotMax(n)&&space(n)>=WPN[i][2];j++)n.arms[i]++});n.guns=sum(n.arms);S.ships.push(n);sinkRival(r);weg(.03);x=`Ein Kapitän von ${h.n} hat die Seiten gewechselt! Sein Schiff gehört jetzt dir: die ${n.name} (${label(n)}) liegt mit ${n.crew} Mann in ${T[t][0]}.`}
  else{s.ruhe=0;postGold("Dunkle Geschäfte",u.c);h.wach=0;return finMsg(`Der bestochene Kapitän von ${h.n} ist nicht aufgetaucht. Dein Geld hast du zurück.`)}}
 else x=`${SAB[u.a][0]} bei ${h.n}: Das ist schiefgegangen. Das Geld ist weg.`;
 if(gesehen){mood(u.h,-35);fame(h.t,-10);fame(HOME,-3);fear(3);const amt=Math.round(Math.max(500,Math.min(u.c*1.5,worth()*.05))*suitF(h.t)/50)*50;ev("klage");(S.suits??=[]).push({id:S.nid++,t:h.t,amt,gain:u.c,due:Math.floor(S.t)+frist(30),who:"seinen Wächtern",grund:`Sabotage gegen ${h.n}`});x+=` Einer deiner Leute hat geredet: ${h.n} weiß, dass du es warst, und verklagt dich in ${T[h.t][0]} auf ${f0(amt)} Taler, zu zahlen bis ${dstr(S.t+30)}.`}
 else x+=ok?" Niemand ahnt, wer dahintersteckt.":" Verraten hat dich keiner.";finMsg(x)}
function houseP0(t,sell){let f=1;(S.houses||[]).forEach((h,i)=>{if(h.t!==t)return;if(warOn(i))f*=sell?.8:1.25;else if(h.ally)f*=sell?1.05:.95;else if(h.feud)f*=sell?.92:1.08});if(S.warPriv&&S.warPriv.t===t&&S.warPriv.until>S.t)f*=sell?1.1:.9;return f}
function houseTrade(t,g,k){(S.houses||[]).forEach((h,i)=>{if(h.t===t&&HOUSEX[i][1].includes(g)){mood(i,-.025*k);if(warOn(i)&&k>0)warAdd(Math.min(1,k*.01))}})}
function giftWhy(i){const h=S.houses[i];if(!h)return"Unbekannt";if(S.t-h.gift<GIFTDAYS)return`Erst in ${Math.ceil(GIFTDAYS-(S.t-h.gift))} Tagen wieder.`;if(S.gold<GIFT)return"Zu wenig Geld";return""}
function gift(i){const w=giftWhy(i);if(w)return w;const h=S.houses[i];postGold("Geschenke",-(GIFT));h.gift=S.t;mood(i,h.feud?6:10);ev("geschenk");return`${h.n} nimmt dein Geschenk an. Die Stimmung wird besser.`}
function allyWhy(i){const h=S.houses[i];if(h.ally)return"Schon verbündet";if(h.feud)return"Erst die Fehde beenden";if(h.mood<ALLYMOOD)return`Erst ab „Freundlich“ mit ${ALLYMOOD} Sympathie (jetzt ${Math.round(h.mood)})`;if(S.houses.filter(x=>x.ally).length>=2)return"Höchstens zwei Bündnisse";return""}
function allyHouse(i){const w=allyWhy(i);if(w)return w;const h=S.houses[i];h.ally=true;ev("buendnis");remember("buendnis",h.t,i);return`Bündnis mit ${h.n}! In ${T[h.t][0]} handelst du jetzt zu besseren Preisen, und am Hansetag stimmt das Haus mit dir.`}
const suehne=i=>Math.round(SUEHNE+S.houses[i].w*.02);
function makePeace(i){const h=S.houses[i],c=suehne(i);if(warOn(i))return"Im Krieg hilft keine Sühne. Frieden gibt es unter Lage, Handelskrieg.";if(!h.feud)return"Keine Fehde";if(S.gold<c)return`Die Sühne kostet ${f0(c)} Taler.`;postGold("Friedensschluss",-(c));h.feud=false;h.mood=-30;ev("fehdeende");S.pir.filter(p=>p.house===i).forEach(p=>p.house=null);return`Du zahlst ${f0(c)} Taler Sühne. ${h.n} beendet die Fehde, bleibt aber kühl.`}
function feudPirate(i){if(typeof spawnPirate!=="function"||!S.nests?.length)return;const n=S.pir.length;spawnPirate();const p=S.pir[n];if(!p)return;p.name=`Kaperfahrer von ${S.houses[i].n}`;p.house=i;p.hint=hintOf(p)}
// Täglich: Sympathie kehrt langsam zur Mitte, Feinde kaufen in ihrer Heimat Lieblingswaren weg, Fehde bringt Sabotage
function houseDay(){(S.houses||[]).forEach((h,i)=>{h.mood*=.997;const[t,fav]=HOUSEX[i];if(h.feud&&h.mood<=-85&&!warOn()&&(S.warNext||0)<=S.t&&worth()>=WARW&&h.w>worth()*.3&&S.fam?.spouse?.h!==i&&R()<1/120){warStart(i,false);return}
 if(h.mood<-20)for(const g of fav)S.stock[t][g]=Math.max(0,S.stock[t][g]*.985);
 if(h.feud){if(S.houses[i].w<worth()*.25){h.feud=false;h.mood=-40;ev("fehdeende");say(`${h.n} ist zu schwach geworden und gibt die Fehde auf.`);return}
  const ks=kontors();if(ks.length&&R()<.02){const k=pick(ks),g=k.hold.findIndex(x=>x>5);if(g>=0){const n=Math.ceil(k.hold[g]*.1);k.hold[g]-=n;k.paid[g]=Math.round(k.paid[g]*(k.hold[g]/(k.hold[g]+n)));say(`Sabotage! Leute von ${h.n} haben im Kontor ${n} ${G[g][0]} verdorben.`)}}}})}

/* Hansetag: alle zwei Jahre in der Hauptstadt. Drei Gesetze stehen zur Wahl, gültig bis zum nächsten Hansetag. */
const HTAGT=720,HTAGSOON=30,FLOTTEPAY=8,KORNMAX=1.3;
const LAWS={zoll:["Sundzoll halbieren","Am Sund zahlt jeder nur die Hälfte."],flotte:["Gemeinsame Flotte",`Halb so viele Piraten, dafür zahlt jeder Reeder ${FLOTTEPAY} Taler je Schiff in der Woche.`],embargo:["Embargo","Gegen eine Stadt: dort zahlt man ein Viertel mehr und bekommt ein Viertel weniger."],korn:["Höchstpreis für Getreide","Getreide kostet nirgends mehr als das 1,3-Fache seines Werts."]};
const lawOn=k=>!!S.laws?.[k]&&S.laws[k].until>S.t;
function lawP(t,sell){return lawOn("embargo")&&S.laws.embargo.t===t?sell?.75:1.25:1}
// Wie eine Stadt von sich aus abstimmt: fester Zufall je Stadt und Hansetag
function townVote(t,k){const x=Math.sin((t+1)*12.9898+(S.htag?.d||0)*.1+k.length*78.233)*43758.5453,r=x-Math.floor(x);
 const lean={zoll:T[t][1]<1400?.15:-.1,flotte:.1,embargo:-.2,korn:S.hunger?.ts?.includes(t)?.4:0}[k]||0;return r+lean>.5?1:-1}
// Deine Stimmen: Städte, in denen du Bürgermeister bist, Heimatstädte verbündeter Häuser, und Städte, die dich sehr mögen (Ansehen ab 70)
function myVotes(){const v=new Set(S.mayor);(S.houses||[]).forEach(h=>{if(h.ally)v.add(h.t)});T.forEach((_,t)=>{if(S.rep[t]>=70)v.add(t)});return[...v]}
function htagNew(){const d=(Math.floor(S.t/HTAGT)+1)*HTAGT+60;const ks=Object.keys(LAWS).sort(()=>R()-.5).slice(0,3);return{d,ag:ks,emb:ks.includes("embargo")?pick(T.map((_,i)=>i).filter(i=>i!==HOME&&i!==S.hanse)):null,vote:{},said:false,done:false}}
function htagWhy(){if(!S.htag||S.htag.done)return"Kein Hansetag angesetzt";if(S.t<S.htag.d-HTAGSOON)return`Die Tagesordnung steht ab ${HTAGSOON} Tage vorher fest.`;if(!myVotes().length)return"Du hast keine Stimme: Dafür brauchst du ein Bürgermeisteramt, ein verbündetes Haus oder Ansehen ab 70 in einer Stadt.";return""}
function vote(k,v){const w=htagWhy();if(w)return w;if(!S.htag.ag.includes(k))return"Nicht auf der Tagesordnung";S.htag.vote[k]=v;ev("htagstimme");return""}
// Als Eldermann darfst du einen Punkt der Tagesordnung tauschen (einmal)
function swapAgenda(k,n){const h=S.htag;if(!S.elder?.me)return"Nur der Eldermann bestimmt die Tagesordnung.";if(!h||h.done||h.swapped)return"Geht nicht mehr.";if(!h.ag.includes(k)||h.ag.includes(n)||!LAWS[n])return"Geht nicht.";h.ag[h.ag.indexOf(k)]=n;h.swapped=true;if(n==="embargo")h.emb=pick(T.map((_,i)=>i).filter(i=>i!==HOME&&i!==S.hanse));delete h.vote[k];return""}
function famVotes(){const out=[];famEach(()=>out.push({set:new Set(myVotes()),vote:{...S.htag.vote}}));return out}
function tally(k,others=famVotes()){const all=[{set:new Set(myVotes()),vote:S.htag.vote},...others];let yes=0,no=0;
 T.forEach((_,t)=>{const vs=[...new Set(all.filter(o=>o.set.has(t)&&o.vote[k]).map(o=>o.vote[k]))],v=vs.length===1?vs[0]:townVote(t,k);if(v>0)yes++;else no++});return[yes,no]}
function htagDay(){if(!S.htag||S.htag.done&&S.t>S.htag.d+1)S.htag=htagNew();const h=S.htag;
 if(!h.said&&S.t>=h.d-HTAGSOON){h.said=true;const say0=say;famEach(()=>say0(`In ${HTAGSOON} Tagen ist Hansetag. Abgestimmt wird am ${dstr(h.d)}, auch schon vorher im Kontorbuch unter Lage.`));say(`In ${HTAGSOON} Tagen ist Hansetag in ${T[S.hanse??10][0]}. Auf der Tagesordnung: ${h.ag.map(k=>LAWS[k][0]+(k==="embargo"?` gegen ${T[h.emb][0]}`:"")).join(", ")}. Abgestimmt wird am ${dstr(h.d)}, auch schon vorher im Kontorbuch unter Lage.`)}
 if(!h.done&&S.t>=h.d&&(htagAlle()||S.t>=h.d+URNE))htagZaehl()}
// Haben alle Familien mit Stimmrecht abgestimmt?
function htagAlle(){const da=()=>!!S.htag.vote.zu||!myVotes().length;let ok=da();famEach(()=>{if(!da())ok=false});return ok}
function htagZaehl(){const h=S.htag;h.done=true;const out=[],ges=[],fv=famVotes();for(const k of h.ag){const[y,n]=tally(k,fv),pass=y>n;ges.push([k,y,n,k==="embargo"?h.emb:-1]);if(pass){S.laws[k]={until:h.d+HTAGT,t:k==="embargo"?h.emb:undefined};}else if(S.laws[k])delete S.laws[k];out.push(`${LAWS[k][0]}${k==="embargo"?` gegen ${T[h.emb][0]}`:""}: ${pass?"angenommen":"abgelehnt"} (${y} zu ${n})`)}
 const msg=`Hansetag in ${T[S.hanse??10][0]}: ${out.join("; ")}.`,je=()=>{const v=S.htag.vote;for(const[k,y,n]of ges)if(v[k]&&v[k]>0===y>n){ev("gesetz");maLaw(k,v[k])}ergNeu({k:"hanse",t:S.hanse??10,ges:ges.map(([k,y,n,e])=>[k,y,n,v[k]||0,e])});ev("hansetag");say(msg)};je();famEach(je)}
// Der Vorstoß: ein Konvoi der Hanse wartet in Kopenhagen, drei Piraten jagen ihn. Nur selbst gesteuert, mindestens zwei eigene Schiffe.
const VORT=14,VORBONUS=2000;
function vorWhy(s){if(!S.vor)return"Kein Auftrag";if(s.at!==S.vor.t)return`Der Konvoi wartet in ${T[S.vor.t][0]}.`;if((S.vor.cool||0)>S.t)return"Die Händler warten noch auf frische Mannschaft.";if(flock(s).length<1)return"Du brauchst mindestens zwei Schiffe im Verband.";return convWhy(s)}
function vorFoe(s){const top=sum(members(s).map(m=>armPow(m)+m.crew)),aim=Math.max(30,top*1.05*dif("kampf")),arms=kit(aim*.5,30),crew=Math.round(aim*.5);return{name:"Die Seewölfe",k:6,n:3,arms,guns:sum(arms),crew,hp:100,q:0,tr:"cap",bounty:Math.round(600+aim*12),vor:true}}
function vorWon(s,p,lost,fast){postGold("Kopfgeld",+(p.bounty));S.bounty+=p.bounty;S.wins++;fame(VORT,lost?2:8);fame(S.hanse??VORT,lost?1:5);learn(s,2,.3);ev("sieg");
 if(lost){S.vor.cool=S.t+10;return`Gefecht vorbei${p.bounty?`, Kopfgeld ${p.bounty} Taler`:""}. Aber ${lost} Händler der Hanse ${lost>1?"sind":"ist"} verloren. So gilt der Konvoi nicht als durchgebracht. In zehn Tagen wagen sie es noch einmal.`}
 S.vor=null;ev("vorstoss",VORT,null,1);let r=`Geschafft! Alle Händler der Hanse kommen durch. ${p.bounty?`Kopfgeld für die versenkten Seewölfe: ${p.bounty} Taler.`:"Die Seewölfe sind entkommen."}`;
 if(fast){postGold("Kopfgeld",+(VORBONUS));ev("vorstossplus");r+=` Dein schnelles Schiff hat zuerst getroffen: Die Hanse legt ${VORBONUS} Taler drauf.`}return r}
function vorLost(s){const V=verlNeu();for(const m of members(s)){if(m.hp>0)loot(m,WEGMAX,V);m.crew=Math.max(1,Math.ceil(m.crew*.7))}S.vor.cool=S.t+10;return"Die Seewölfe sind zu stark. Der Konvoi kehrt in den Hafen zurück. In zehn Tagen wagen die Händler es noch einmal."+verlTx(V)}
function convWhy(L){return capOf(L)?"":`Ein Konvoi braucht einen Kapitän auf dem Führungsschiff. Die ${L.name} hat keinen.`}
function routeWhy(s){if(members(s).some(v=>v.work))return"Ein Schiff liegt in der Werft.";if(s.lead)return"Route am Führungsschiff einstellen.";if(s.jolly)return"Unter der Piratenflagge lässt dich kein Hafen ein. Erst die Flagge einholen.";const c=capOf(s);if(!c)return`Eine Route braucht einen Kapitän an Bord der ${s.name}. Ohne Kapitän nicht möglich.`;if(stars(c,3)<ROUTESK)return`Nicht möglich: Für eine Route braucht der Kapitän mindestens ${ROUTESK} Sterne Handel. ${c.name} hat ${stars(c,3)}.`;return""}
// Halte einer Route sauber abschreiben (Entwurf, Start, Änderung)
const routeStops=stops=>stops.map(x=>({t:x.t,load:[...(x.load||[])],mode:x.mode||"sell",limits:{...x.limits},...(x.items?{items:x.items.filter(o=>o.g>=0&&o.g<NG&&RACT.includes(o.a)).map(o=>({g:+o.g,a:o.a,n:o.n==null||o.n<0?-1:Math.floor(o.n),p:Math.max(0,+o.p||0),...(o.a==="w"?{k:Math.max(-1,+(o.k??-1)),v:Math.max(-1,+(o.v??-1)),l:Math.max(-2,Math.floor(+(o.l??-1))),...(o.m>=0?{m:Math.floor(+o.m)}:{})}:{})})),halt:["normal","werft","aus"].includes(x.halt)?x.halt:"normal",rest:x.rest!==false,gew:clamp(+x.gew||0,0,200),ab:!!x.ab,...(x.fix!=null?{fix:clamp(Math.floor(+x.fix)||0,0,95)}:{}),...(x.fu&&x.fu.g>=0&&x.fu.g<NG&&x.fu.k>0?{fu:{g:+x.fu.g,k:Math.floor(+x.fu.k)}}:{})}:{})}));
function startRoute(s,stops){if(routeWhy(s))return false;ev("route");s.lead=null;s.route={stops:routeStops(stops),i:0,earn:0,source:s.at>=0&&!stops.some(st=>st.t===s.at)?s.at:null,since:Math.floor(S.t)};const R=s.route,use=R.stops.map(x=>stopUseful(s,x)),f0=use.indexOf(true);if(f0<0){s.oldRoute=R;s.route=null;return false}if(s.at<0){R.i=f0;return order(s,{t:R.stops[f0].t})}const i=R.stops.findIndex((x,j)=>x.t===s.at&&use[j]);if(i>=0){R.i=i;doStop(s)}else{R.i=f0;depart(s,R.stops[f0].t)}}

/* Treibgut, Stürme, Ereignisse */
function salvage(s){const[x,y]=here(s),i=S.loot.findIndex(l=>Math.hypot(l.x-x,l.y-y)<(l.lastSeen!=null?42:Math.min(42,lootSee(s))));if(i<0)return false;const l=S.loot[i];if(l.cast){S.loot.splice(i,1);s.cast=(s.cast||0)+l.cast;ev("gerettet");say(`Die ${s.name} findet die Schiffbrüchigen! ${l.cast} Leute, halb erfroren, aber am Leben. Bring sie nach ${T[HOME][0]}.`);return true}const n=Math.min(l.n,fits(s,l.g));if(n<=0){if(l.full!==s.id){l.full=s.id;say(`Die ${s.name} findet Treibgut, hat aber keinen Platz im Laderaum.`)}return false}s.hold[l.g]+=n;l.n-=n;grossTag(S,"Treibgut",`${n} ${G[l.g][0]}, geborgen von der ${s.name}`,n*G[l.g][1],1);if(l.rich&&!l.got){l.got=1;ev("schatz");if(l.nest)ev("schatznest");if(l.reimar)ev("reimar")}if(!l.n)S.loot.splice(i,1);say(l.n?`Treibgut! Die ${s.name} birgt nur ${n} von ${n+l.n} ${G[l.g][0]}: der Laderaum ist voll, ${l.n} treiben weiter.`:`Treibgut geborgen! Die ${s.name} hat jetzt ${n} ${G[l.g][0]} mehr im Laderaum.`);ev("treibgut",null,l.g,n);return true}
// Weltweiter Abstand zwischen neuen Funden (auch Gerüchte, Wracks und abgeworfene Ladung).
// Questfunde zählen weder zum Limit noch zur Sperrfrist.
const DRIFT_WAIT=42,driftReady=rich=>S.t>=(S.lootNext??0)&&S.loot.filter(l=>!l.quest&&!!l.rich===!!rich).length<(rich?1:2);
function addDrift(l,quest=false){
 if(!quest&&!driftReady(l.rich))return false;
 S.loot.push(quest?{...l,quest:true}:{...l,annual:true,ab:1,end:S.t+360});
 if(!quest)S.lootNext=S.t+DRIFT_WAIT;
 return true
}
function drift(rich=false,quest=false){if(!quest&&!driftReady(rich))return false;if(rich&&S.nests.length&&(R()<.5||!BERGS.length)){for(let k=0;k<60;k++){const n=pick(S.nests),a=R()*6.283,d=80+R()*150,x=n.x+Math.cos(a)*d,y=n.y+Math.sin(a)*d;if(!isFree([x,y])||!imRand(x,y)||k<45&&bahnWeit(x,y)<ABSEITS||S.loot.some(l=>Math.hypot(l.x-x,l.y-y)<80))continue;const g=pick(ICELOOT);return addDrift(lootScale({x,y,g,n:Math.max(1,Math.round((1500+R()*2500)/G[g][1])),rich:true,nest:true}),quest)}return}
 if(rich&&BERGS.length){for(let k=0;k<60;k++){const b=pick(BERGS),a=R()*6.283,d=60+R()*90,x=b[0]+Math.cos(a)*d,y=b[1]+Math.sin(a)*d;if(!isFree([x,y])||!imRand(x,y)||!openSea[(y/C|0)*NX+(x/C|0)]||k<45&&bahnWeit(x,y)<ABSEITS||S.loot.some(l=>Math.hypot(l.x-x,l.y-y)<80))continue;const g=pick(ICELOOT);return addDrift(lootScale({x,y,g,n:Math.max(1,Math.round((2000+R()*3000)/G[g][1])),rich:true}),quest)}return}
 const spot=driftSpot(true);if(!spot)return;
 const [x,y]=spot;const g=pick(G.map((o,i)=>o[1]>=40?i:-1).filter(i=>i>=0));return addDrift(lootScale({x,y,g,n:Math.max(2,Math.round((900+R()*2200)/G[g][1]))}),quest)}
// Treibgut wächst mit dem Vermögen: bis 100.000 bleibt es klein, dann etwa 7.500, ab 500.000 etwa 50.000,
// ab 1 Mio etwa 80.000, ab 5 Mio etwa 150.000, ab 10 Mio etwa 300.000 (Schatz ein Fünftel mehr), jeweils ±20 %.
const LOOTV=[[1e5,7500],[5e5,5e4],[1e6,8e4],[5e6,15e4],[1e7,3e5]];
function lootWorth(w=worth()){if(w<LOOTV[0][0])return 0;if(w>=1e7)return 3e5;const i=LOOTV.findIndex(p=>p[0]>w)-1,[a,va]=LOOTV[i],[b,vb]=LOOTV[i+1];return va+(vb-va)*Math.log(w/a)/Math.log(b/a)}
function lootScale(l){const v=lootWorth();if(!v)return l;const want=v*(l.rich?1.2:1)*(.8+R()*.4);
 // teure Ware, damit es nicht tausende Fässer werden
 const ok=G.map((o,i)=>i).filter(i=>want/G[i][1]<=120),g=ok.length?pick(ok):G.map((o,i)=>i).sort((a,b)=>G[b][1]-G[a][1])[0];
 return{...l,g,n:Math.max(1,Math.round(want/G[g][1]))}}
// Fundgebiet: nicht am Kartenrand (KRAND) und höchstens KWEIT vom nächsten Hafen, sonst liegt alles draußen im Atlantik
const KRAND=170,KWEIT=420,hafenWeit=(x,y)=>Math.min(...PORT.map(p=>Math.hypot(xy(p)[0]-x,xy(p)[1]-y))),imRand=(x,y,r=KRAND)=>x>=r&&y>=r&&x<=W-r&&y<=H-r,lootOk=(x,y)=>imRand(x,y)&&hafenWeit(x,y)<=KWEIT;
/* Suchgebiete auf der Karte (l.tip): {x,y Mitte, r Größe, f Form (0 Kreis, 1 Pfütze, 2 Wolke), s Samen der Form, b zweite Stelle}.
   Der Fund liegt irgendwo darin. Bei zwei Stellen liegt nur in einer etwas. Alte Stände ohne r: Kreis mit 170. */
const TIPR=230,TIPZWEI=170,TIPQ=150,TIPFRIST=170;
function tipRand(o,w){const r=o.r||170,s=(o.s||0)*6.283;if(!o.f)return r;
 if(o.f===1)return r*(1+.24*Math.sin(2*w+s)+.14*Math.sin(3*w+s*5)+.07*Math.sin(5*w+s*11));
 const n=6+Math.floor((o.s||0)*3);return r*(1+.2*Math.sin(2*w+s))*(.84+.26*Math.abs(Math.sin(n*w/2+s*3)))}
const tipIn=(o,x,y)=>Math.hypot(x-o.x,y-o.y)<=tipRand(o,Math.atan2(y-o.y,x-o.x));
const tipHat=(tip,x,y)=>tipIn(tip,x,y)||!!tip.b&&tipIn(tip.b,x,y);
// Ein Gebiet, in dem x,y irgendwo liegt: mehrere Lagen probieren, eine mit viel Wasser nehmen, damit man nicht über Land sucht
function tipBlob(x,y,r){let best=null,hi=-1;for(let k=0;k<14;k++){const o={r,f:1+Math.floor(R()*2),s:Math.round(R()*1000)/1000},w=R()*6.283,d=Math.sqrt(R())*tipRand(o,w)*.93;o.x=x-Math.cos(w)*d;o.y=y-Math.sin(w)*d;
  let n=0;for(let i=0;i<24;i++){const v=i*2.4,q=Math.sqrt((i+.5)/24)*tipRand(o,v);if(isFree([o.x+Math.cos(v)*q,o.y+Math.sin(v)*q]))n++}
  if(n>hi){hi=n;best=o}if(n>=16&&imRand(o.x,o.y,60))return o}return best}
function tipAt(x,y,r=TIPQ,zwei=false){if(zwei)for(let k=0;k<12;k++){const q=driftSpot(true);if(!q||Math.hypot(q[0]-x,q[1]-y)<TIPZWEI*3)continue;const a=tipBlob(x,y,TIPZWEI),b=tipBlob(q[0],q[1],TIPZWEI);if(tipIn(b,x,y))continue;return R()<.5?{...a,b}:{...b,b:a}}return tipBlob(x,y,r)}
// Gerücht aus der Schenke: groß, jedes dritte nennt zwei Stellen
const tipGeruecht=(x,y)=>tipAt(x,y,TIPR,R()<.35);
// Fahrbahnen: die Wege jedes Hafens zu seinen drei nächsten Nachbarn, dazu eigene Routen und alles, was gerade fährt.
// Funde liegen mindestens ABSEITS daneben, eine Routenfahrt stolpert also nicht darüber
const ABSEITS=45;let lootLanes;
const bahnen=()=>{if(lootLanes?.length!==PORT.length)lootLanes=PORT.map((p,t)=>{const[x,y]=xy(p),dist=i=>Math.hypot(x-xy(PORT[i])[0],y-xy(PORT[i])[1]);return PORT.map((_,i)=>i).filter(i=>i!==t).sort((a,b)=>dist(a)-dist(b)).slice(0,3).map(i=>way(t,i))});
 const L=lootLanes.flat();for(const s of[...S.ships,...S.riv])if(moving(s))L.push(wayOf(s));for(const s of S.ships){const R=(s.route||s.oldRoute)?.stops||[];R.forEach((a,i)=>{const b=R[(i+1)%R.length];if(a.t!==b.t)L.push(way(a.t,b.t))})}return L};
function bahnWeit(x,y,L=bahnen()){let gap=210;for(const w of L)for(let j=1;j<w.p.length;j++){const[a,b]=w.p[j-1],dx=w.p[j][0]-a,dy=w.p[j][1]-b,u=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));gap=Math.min(gap,Math.hypot(x-a-u*dx,y-b-u*dy))}return gap}
function driftSpot(hidden){
 const lanes=hidden?bahnen():[];let not=null;
 // Erst einen Hafen auslosen, dann in seiner Umgebung suchen: so verteilen sich die Funde über Nord- und Ostsee
 for(let h=0;h<12;h++){const[px,py]=xy(pick(PORT)),gut=[];
 for(let k=0;k<80&&gut.length<20;k++){
  const w=R()*6.283,d=165+R()*(KWEIT-165),x=(Math.floor((px+Math.cos(w)*d)/C)+.5)*C,y=(Math.floor((py+Math.sin(w)*d)/C)+.5)*C;if(!isFree([x,y]))continue;
  if(!lootOk(x,y)||hafenWeit(x,y)<=160||S.loot.some(l=>Math.hypot(l.x-x,l.y-y)<200))continue;
  if(!hidden)return [x,y];
  const gap=bahnWeit(x,y,lanes);if(gap<ABSEITS){if(!not||gap>not[0])not=[gap,[x,y]];continue}
  const cover=DIR.filter(([dx,dy])=>!isFree([x+dx*2*C,y+dy*2*C])).length;
  gut.push([Math.min(gap,110)+cover*14,[x,y]])
 }
 // Eine der abgelegeneren Stellen, nicht immer die abgelegenste: sonst liegt alles am selben Fleck
 if(gut.length)return pick(gut.sort((a,b)=>b[0]-a[0]).slice(0,Math.ceil(gut.length*.4)))[1]}
 return not?.[1]||null
}
function storm(){const i=Math.floor(R()*free.length);if(!openSea[i])return;const[x,y]=xy(i);S.storms.push({x,y,r:110+R()*90,end:S.t+4+R()*6});say("Ein Gewitter zieht über die See. Schiffe darin werden langsam und nehmen Schaden. Handelsrouten weichen aus.")}
// Nebel kommt leise, ohne Meldung: vor allem im Herbst, Winter und Frühling
function nebel(){const i=Math.floor(R()*free.length);if(!openSea[i])return;const[x,y]=xy(i);S.fog.push({x,y,r:150+R()*130,t:S.t,end:S.t+3+R()*4})}
function event(){const t=Math.floor(R()*T.length);if(S.ev.some(e=>e.t===t))return;const r=R();
 if(r<.08&&!has(t,4)){[1,10].forEach(g=>{S.ev.push({t,g,k:.05,end:S.t+30});S.stock[t][g]=Math.min(S.stock[t][g],baseT(t,g)*.1)});S.pop[t]*=.97;return say(`Feuer in ${T[t][0]}! Für den Wiederaufbau fehlen Holz und Ziegel.`)}
 if(r<.16){[4,13,18].forEach(g=>{S.ev.push({t,g,k:.15,end:S.t+15});S.stock[t][g]=Math.min(S.stock[t][g],baseT(t,g)*.2)});return say(`${T[t][0]} feiert ein großes Fest. Bier, Wein und Fleisch sind gefragt.`)}
 const short=R()<.65,g=short?(R()<.7?pick(T[t][4]):Math.floor(R()*NG)):(R()<.7?pick(T[t][3]):Math.floor(R()*NG));
 S.ev.push({t,g,k:short?.05:2.4,end:S.t+25});S.stock[t][g]=short?Math.min(S.stock[t][g],baseT(t,g)*.1):Math.max(S.stock[t][g],baseT(t,g)*2.2);
 say(short?pick([`In ${T[t][0]} gibt es kaum noch ${G[g][0]}.`,`${T[t][0]} zahlt Höchstpreise für ${G[g][0]}.`]):`In ${T[t][0]} quellen die Speicher über: ${G[g][0]} gibt es jetzt billig.`)}
// Dringend: gemeldeter Mangel (1) oder Überschuss (-1), solange der Speicher es noch hergibt
const urgent=t=>{for(const e of S.ev){if(e.t!==t)continue;const x=S.stock[t][e.g]/baseT(t,e.g);if(e.k<1?x<(e.signal?.55:.5):x>(e.signal?1.22:1.3))return{g:e.g,d:e.k<1?1:-1}}return null};
const stir=()=>{for(let i=0;i<60&&S.ev.length<5;i++)event()};

/* Spielstand */
function fresh(home){T.length=PORT.length=T0;ICY.length=ICY0;ownSig="";HOME=home??CAREER_HOME;S={v:3,world:2,lag4:1,careerCityName:CAREER_CITY,home:HOME,t:0,gold:50000,debt:0,nid:1,rank:0,rankSince:0,turn:0,fights:0,wins:0,bounty:0,ships:[],ev:[],stock:[],known:[],loot:[],storms:[],fog:[],pir:[],nests:[],jokers:0,ban:T.map(()=>0),yard:T.map(()=>[]),tow:T.map((x,t)=>{const at=[0,0,0,0];if(x[5]>=5500&&t!==HOME)at[towReihe(t)[0]]=1;return{lv:at.includes(1)?1:0,b:0,at}}),wide:T.map(()=>0),fest:T.map(()=>0),kon:T.map(()=>null),homes:T.map(()=>[0,0,0]),found:T.map(()=>[]),offers:[],jobs:[],hist:[],
 pop:T.map(t=>t[5]),rep:T.map((_,i)=>i===HOME?20:3),sail:T.map(t=>Math.round(6+t[5]/500)),wind:R()*6.28,log:[],houses:HOUSES.map(n=>({n,w:Math.round(3000+R()*9000)})),
 riv:[]};
 S.stock=T.map((_,t)=>G.map((_,g)=>natural(t,g)*(.85+R()*.3)));stir();T.forEach((_,t)=>{see(t);if(R()<.5)S.offers.push(newOffer(t))});
 S.ships.push(newShip(0,HOME));S.ships[0].crew=7;S.offers=S.offers.filter(o=>o.t!==HOME);S.offers.push({...newOffer(HOME),type:"lief",g:2,n:30,pay:900,due:40,end:30});S.kon[HOME]=newKontor(HOME);
 say(`Dein Vater hinterlässt dir ein Kontor in ${T[HOME][0]} und die Schnigge ${S.ships[0].name}. Mach etwas daraus!`);
 defaults()}
// Ältere Spielstände auf Version 3 bringen
// Bis kz-41 hatten Städte verdrehte Namen. In alten Ständen stehen sie noch in Meldungen und Tagebüchern: einmal ersetzen (S.nm). Schiffsnamen (name) bleiben
const OLDNAMES={"Talen":"Bergen","Vallsund":"Sundsvall","Holmstock":"Stockholm","Kihelsin":"Helsinki","Nishni":"Nowgorod","Linntal":"Tallinn","Ragi":"Riga","Melem":"Memel","Linigarad":"Königsberg","Dansk":"Danzig","Tinstett":"Stettin","Stockrost":"Rostock","Kobenhavn":"Kopenhagen","Bire":"Ribe","Borgaal":"Aalborg","Oslouw":"Oslo","Whiskey":"Visby","St. Pauli":"Hamburg","Remen":"Bremen","Kölle":"Köln","Donlon":"London","Edins' Burg":"Edinburgh","Luhl":"Hull","Jahrmund":"Yarmouth","Neukassel":"Newcastle","Abendeen":"Aberdeen","Lerwitt":"Lerwick","Elasund":"Ålesund","Thronheim":"Trondheim","Vastanger":"Stavanger","Stiankrand":"Kristiansand","Götterburg":"Göteborg","Demen":"Emden","Gebrügg":"Brügge","Kamlar":"Kalmar","Kohlberg":"Kolberg","Dauwind":"Windau","Eselö":"Arensburg","Narwal":"Narwa","Kurtu":"Turku","Emau":"Umeå","Rauchbucht":"Reykjavík","Ostsiedel":"Nuuk","Weinland":"Neufundland","Kabeljaukap":"Cape Cod","Tabakbucht":"Jamestown","Guanahan":"San Salvador","Mayaküste":"Tulum","Rotholzküste":"Bahia","Ulisbo":"Lissabon","Kadis":"Cádiz","Tangar":"Tanger","Holzinsel":"Funchal","Hundsinseln":"Las Palmas","Habichtsinseln":"Ponta Delgada","Grünkap":"Praia","Bennin":"Lagos","Kongomund":"Soyo","Sturmkap":"Kapstadt","Sofal":"Sofala","Mombas":"Mombasa","Adan":"Aden","Hurmus":"Hormus","Gova":"Goa","Zeilan":"Colombo","Malak":"Malakka","Jenua":"Genua","Lagunenstadt":"Venedig","Tunes":"Tunis","Iskandar":"Alexandria","Pfefferküste":"Monrovia","Goldküste":"Elmina"};
function renameOld(o){const rx=new RegExp("(?<![A-Za-zÄÖÜäöüß])("+Object.keys(OLDNAMES).sort((a,b)=>b.length-a.length).map(k=>k.replace(".","\\.")).join("|")+")(?=s?(?![A-Za-zÄÖÜäöüß]))","g"),fix=t=>t.replace(rx,m=>OLDNAMES[m]);
 const walk=x=>{for(const k in x){const v=x[k];if(typeof v==="string"){if(k!=="name"&&k!=="famName"&&v.length>3)x[k]=fix(v)}else if(v&&typeof v==="object")walk(v)}};walk(o);o.nm=1}
// Kampfmarken gibt es nur im Mehrspieler: Schiffe im Gefecht tragen fight, ihr Gegner fight = Spieler + 1. Geht jemand mitten im Gefecht, wird sein Gegner wieder frei. Ohne Spieler: alles frei
function kampfFrei(pl){for(const x of[...S.pir||[],...S.riv||[],...S.nests||[]])if(pl==null||x.fight===pl+1)delete x.fight;if(pl==null)for(const f of[S,...S.fams||[]])for(const s of f?.ships||[])delete s.fight}
function upgrade(o){if(!o.nm)renameOld(o);S=o;const pad=a=>{while(a.length<NG)a.push(0);return a};
 if(o.v===1){const old=o;fresh();S.t=old.day||0;S.gold=old.gold;S.cash=[];S.ships[0].cap=[40,60,90,130][old.ship]||40;old.hold.forEach((n,g)=>{S.ships[0].hold[g]=n;S.ships[0].paid[g]=old.paid[g]});return}
 if(o.v===2){S.v=3;S.debt=0;S.rank=0;S.rankSince=0;S.turn=0;S.fights=S.wins=S.bounty=0;S.storms=[];S.fog=[];S.pir=[];S.kon=T.map(()=>null);S.homes=T.map(()=>[0,0,0]);S.found=T.map(()=>[]);S.offers=[];S.jobs=[];S.hist=[];S.pop=T.map(t=>t[5]);S.rep=T.map((_,i)=>i===HOME?20:3);S.sail=T.map(t=>Math.round(6+t[5]/500));S.houses=HOUSES.map(n=>({n,w:Math.round(3000+R()*9000)}));
  S.stock.forEach((a,t)=>{for(let g=a.length;g<NG;g++)a.push(natural(t,g))});S.ships.forEach(s=>{pad(s.hold);pad(s.paid);s.hp=100;s.crew=KINDS[s.k][5];s.guns=0;s.arms=NOARMS();if(s.route)s.route.stops=s.route.stops.map(x=>({t:x.t,load:x.g>=0?[x.g]:[],mode:"sell"}))});
  for(const r of S.riv)r.spd??=.9;while(S.riv.length<8)S.riv.push({at:7,from:7,to:7,dist:0,n:0,g:0,spd:.9});T.forEach((_,t)=>see(t));checkRank();say("Neue Zeiten: Kontore, Betriebe, Piraten und Aufträge sind da.")}
 refreshCityLabels(o);defaults();kampfFrei();unsealLetters(S)}
// Alte Meldungen und Kontobuchungen enthalten Stadttexte. Hafen-IDs, Schiffe und Routen bleiben unangetastet.
function refreshCityLabels(o){
 const old=o.careerCityName??"Beckelü";
 if(old!==CAREER_CITY&&typeof old==="string"&&old){
  for(const entry of o.log||[])if(typeof entry[1]==="string")entry[1]=entry[1].replaceAll(old,()=>CAREER_CITY);
  for(const {parts} of o.cash||[])for(const prefix of ["Kontor · ","Verwalter · "]){
   const prev=parts?.[prefix+old];if(!prev)continue;
   const now=parts[prefix+CAREER_CITY]??=[0,0];
   now[0]+=prev[0];now[1]+=prev[1];delete parts[prefix+old]
  }
 }
 o.careerCityName=CAREER_CITY
}
// Fehlende Felder ergänzen, für neue und alte Spielstände
// Neue Karte (Ostsee): alles auf See in den nächsten Hafen, Piraten und Treibgut neu
function newMap(){if(S.map===2)return;S.map=2;for(const s of [...S.ships,...S.riv])if(s.at<0){s.at=s.from=s.to>=0?s.to:s.from>=0?s.from:HOME;s.to=s.at;s.w=s.anchor=null;s.dist=0}
 for(const s of S.ships)s.lead=null;S.pir=[];S.nests=[];S.loot=[];S.storms=[];S.fog=[];S.jobs=S.jobs.filter(j=>j.pid==null&&j.nid==null);S.offers=S.offers.filter(o=>o.pid==null&&o.nid==null)}
const DIFF=[["kampf","Kämpfe","Wie stark Piraten, Verstecke und Wachen sind"],["pir","Piraten","Wie oft Piraten auftauchen und angreifen"],["kost","Kosten","Heuer, Unterhalt der Schiffe, Kontore und Häuser"],["handel","Handel","Auf Leicht schlägt dir der Schreiber Routen vor (Schiff → Route)"]],DLV=[[.7,"Leicht"],[1,"Normal"],[1.35,"Schwer"]];
const dif=k=>S.diff?.[k]??1;
// Namen aus der Eingabe oder von Mitspielern: ohne Zeichen, die das HTML stören
const reinName=(n,max=24)=>String(n??"").replace(/[<>&"'`\\]/g,"").replace(/\s+/g," ").trim().slice(0,max);
// Spitzname: eigener Schiffsname
function renameShip(s,n){n=reinName(n);if(n.length<2)return"Der Name braucht mindestens 2 Zeichen.";if(S.ships.some(o=>o!==s&&o.name===n))return"So heißt schon ein anderes Schiff.";s.name=n;return""}
function slotFix(){for(const x of S.ships||[]){if(!x.arms)continue;while(slotsUsed(x)>slotMax(x)){const i=x.arms.findIndex(a=>a>0);if(i<0)break;x.arms[i]--;x.guns=Math.max(0,(x.guns||0)-1);S.gold+=WPN[i][1]}}}
function expandGoods(){
 for(const x of [...S.ships,...S.kon.filter(Boolean),...(S.orders||[]).map(o=>o.s)]){
  for(const a of [x.hold,x.paid,x.biz])if(a)while(a.length<NG)a.push(0);
  if(x.mgr)while(x.mgr.length<NG)x.mgr.push([0,0,0])
 }
 S.stock.forEach((row,t)=>{
  while(row.length<NG)row.push(natural(t,row.length));
  const k=S.known[t];if(!k)return;
  for(const key of ["p","b","s"]){
   const a=k[key]??=[];while(a.length<NG)a.push(key==="s"?0:G[a.length][1])
  }
 })
}
function defaults(){S.nm=1;if(!S.rqs){rivStreu();for(const x of[S,...S.fams||[]])if(x?.layers)delete x.layers.danger;S.rqs=1}for(const n of S.nests||[])if(n.tips==null){n.tips=0;const k=(S.tipNest??=[]).includes(n.id);n.hint=null;if(k&&!n.found)nestTip(n,n.gv||n.ma?1:3)}for(const x of[S,...S.fams||[]])if(x&&!x.pfand){x.pfand=1;const L=(x.ban||[]).map((d,t)=>d>S.t&&!(x.raubT?.[t]!=null&&S.t<x.raubT[t]+180)?t:-1).filter(t=>t>=0);for(const t of L)x.ban[t]=0;if(L.length)x.log?.unshift([Math.floor(S.t),`Die Ächtung in ${L.map(t=>T[t][0]).join(", ")} ist aufgehoben: Wer eine Strafe nicht zahlt, wird ab jetzt gepfändet, mit 20 % Aufschlag.`])}if(!S.lag4){for(const x of[S,...S.fams||[]])for(const k of x?.kon||[])if(k)k.cap=Math.min(STOREMAX,LAG0+Math.ceil((k.cap*4-LAG0)/LAGUP)*LAGUP);S.lag4=1}for(const x of[S,...S.fams||[]]){for(const s of x?.ships||[])s.spd=wSpd(s);for(const o of x?.orders||[])o.s.spd=wSpd(o.s)}if(S.hausneu===1&&S.houses?.length){S.hausneu=2;hausFlach()}if(!S.hausneu&&S.houses?.length){S.hausneu=2;hausFaktor();if(S.houses.some(h=>h.w>hausMax(h)*1.2)){for(const h of S.houses)h.w=Math.round(Math.min(h.w,hausMax(h)));S.log?.unshift([S.t,"Die Hanse hat die Bücher der Handelshäuser geprüft: Ihr Vermögen war viel zu hoch angegeben und ist berichtigt."])}}boxInit();ownInit();S.rankSince??=S.rank?Math.floor(S.t):0;expandGoods();cashBook(S);S.home??=CAREER_HOME;houseInit();S.laws??={};slotFix();S.inf??=[];S.phoch??=S.known.map(k=>k?.d>0&&k.p?[[Math.floor(k.d/HOCHT),[...k.p]]]:[]);S.been??=[...new Set([S.home,...S.ships.filter(s=>s.at>=0).map(s=>s.at),...S.kon.map((k,t)=>k?t:-1).filter(t=>t>=0)])];S.bit??=bitNew();for(const b of S.bit.act||[])if(b.jz&&!b.pas){b.pas=1;b.pay=passivLohn(b.pay||0)}grossInit();HOME=S.home;S.tot??={};S.hon??={};S.hona??={};S.chron??=[];S.yr??=yrNew();newMap();S.shady??={o:{},j:[],k:{}};S.car??=null;if(S.car)carFix();S.suits??=[];S.rentLv??=T.map(()=>2);S.orders??=[];if(S.tav&&!S.tav3){S.tav3=1;const n=S.tav.filter(c=>!c.pir).slice(0,3),p=S.tav.filter(c=>c.pir).slice(0,1);S.tav=[...n,...p]}S.drink??={};S.diff??={kampf:1,pir:1,kost:1};if(S.pop)S.hanse??=T.reduce((b,_,t)=>S.pop[t]>S.pop[b]?t:b,0);S.elder??={me:false,name:"Hinrik Westphal"};S.tipT??={};S.tipNest??=[];S.caps??=[];S.tav??=[];for(const c of[...S.caps,...S.tav])c.sk[5]??=capErk();if(!S.capInit){S.capInit=1;for(const v of S.ships){const c=newCap(v.at>=0?v.at:HOME);c.sk=c.sk.map(x=>Math.min(x,2.6));c.sk[3]=Math.max(c.sk[3],2.1);c.sk[4]=1.3;c.tr=0;delete c.until;c.ship=v.id;S.caps.push(c)}for(let k=0;k<10;k++)S.tav.push(newCap(Math.floor(R()*T.length)))}S.merit??=T.map(()=>0);S.mayor??=[];S.vote??={};S.jobsDone??=T.map(()=>0);linInit();S.duell??=duellNeuS();S.dunkel??=dunkelNeuS();S.preis??=preisNeuS();S.zwei??=zwNeuS();S.skim??={};maInit();for(const a of S.yard||[])for(const o of a||[])o.q=Math.min(o.q,QMAX);for(const x of[...(S.riv||[]),...(S.pir||[])])if(x.q>QMAX)x.q=QMAX;for(const r of S.riv||[])r.spd=.9*npcSpdF(r);S.leg??={};S.fear??=0;S.mem??=[];S.fam??=null;S.geist??=null;S.war??=null;S.nests??=[];if(!S.gv){S.gv={act:[],done:{},fail:{},tip:{},off:{}};S.nests=S.nests.filter(n=>n.gv||n.name==="Nebelschlund"||nestWant());S.tipNest=S.tipNest.filter(id=>S.nests.some(n=>n.id===id))}for(const r of S.riv){r.k??=pick([0,1,2,5,7]);r.q??=(R()<.4?-Math.round(40*R()):rollQ());r.tr??=rollTr();r.crew??=6+Math.floor(R()*10);r.arms??=kit(R()*14,4);r.guns=sum(r.arms);r.house??=Math.floor(R()*HOUSES.length)}trafficInit();xinit();for(const p of S.pir){p.k??=1;p.q??=0;p.tr??="cap"}S.jokers??=0;delete S.ph;S.ban??=T.map(()=>0);S.yard??=T.map(()=>[]);for(const s of S.ships){s.q??=0;s.tr??="cap";s.lead??=null;s.up??={}}const padA=a=>{while(a.length<WPN.length)a.push(0);return a};for(const s of S.ships){s.arms=padA(s.arms??[0,s.guns||0,0]);s.guns=sum(s.arms)}for(const p of[...S.pir,...S.nests])p.arms=padA(p.arms??[0,p.guns||0,0]);S.tow??=T.map(()=>({lv:0,b:0}));towFix();S.wide??=T.map(()=>0);S.cpos??={};S.fest??=T.map(()=>0);S.homes??=T.map(()=>[0,0,0]);for(const p of S.pir??[])p.hint??=hintOf(p);S.found??=T.map(()=>[]);if(!S.pirNerf){S.pirNerf=1;for(const p of S.pir){p.hp=Math.round(55+R()*30);p.crew=Math.max(6,Math.round(p.crew*.6));p.arms=p.arms.map(n=>Math.floor(n*.6));p.guns=sum(p.arms)}}if(!S.wallInit){S.wallInit=1;T.forEach((x,t)=>{if(x[5]>=MAUERALT&&!S.found[t].includes(4))S.found[t].push(4)})}T.forEach((_,t)=>{if(S.wide[t]>0&&S.found[t]&&!has(t,4))S.found[t].push(4)});S.rigs??={};S.loot??=[];S.lootNext??=S.t+DRIFT_WAIT;
 // Alte Suchgebiete können Questfunde sein. Im Zweifel erhalten.
 for(const l of S.loot)if(!l.quest&&!l.annual){if(l.tip||l.cast||l.reimar)l.quest=true;else{l.end=S.t+360;l.annual=true}}
 S.storms??=[];S.fog??=[];S.pir??=[];S.offers??=[];S.jobs??=[];S.spur??=[];S.hist??=[];S.pawn??=T.map(()=>null);S.loans??=[];S.fwork??=T.map(()=>[]);S.lots??=T.map((_,t)=>{const a=[];HOUSE.forEach((_,i)=>{for(let k=0;k<S.homes[t][i];k++)a.push({w:"h",i})});S.kon[t]?.biz.forEach((n,g)=>{for(let k=0;k<n;k++)a.push({w:"b",i:g})});if(S.found[t].includes(3))a.push({w:"f",i:3});return a});fischUmzug();S.wbau??={};delete S.wallPoll;popInit()}

/* Kapitäne: fünf Werte mit 1 bis 5 Sternen. Ohne Kapitän führt der Maat, dann gilt überall 1 Stern.
   Sie warten in den Schenken (weltweit höchstens 4, gut jeder dritte in deiner Heimatstadt) und ziehen weiter, Piraten sind selten (höchstens zwei). */
const CSK=["Weitsicht","Seemannschaft","Kampf","Handel","Piraterie","Erkundung"],CSKT=["Sieht Piraten früher, Treibgut nur ganz nah (1 Stern: direkt daneben, 5 Sterne: drei Schiffslängen im Kreis), auf Expeditionen 50 bis 150 km weit, sehr selten gut","Schneller, weniger Sturmschaden","Stärker im Gefecht, flieht leichter","Bessere Preise im Markt","Mehr Beute beim Überfall auf Städte, 10 % je Stern","Kartiert auf Expeditionen weiter: 50 bis 150 km zusätzlich, lernt nur in unbekannten Gewässern"];
const CTR=[["Ruhig","keine Eigenart"],["Glückspilz","sieht Treibgut weiter, findet mehr"],["Gierig","will doppelte Heuer"],["Säufer","halbe Heuer, segelt etwas langsamer"],["Gelehrig","lernt doppelt so schnell"],["Wagemutig","kämpft besser, flieht schlechter"]];
const CVN=["Hinrik","Tideke","Gerd","Wolter","Marten","Claus","Hanneke","Gesche","Alheyd","Telse","Jasper","Bertolt","Ludeke","Mette","Wobbeke","Arnd","Sievert","Reimar","Okke","Femke","Brun","Ilsabe"],CNN=["Brede","Holm","Swarte","Ketel","Vosswinkel","Grote","Lütke","Rodenberg","Steen","Wittkop","Hasse","Mölner","Krummdiek","Saltzhusen","Ankerholt","Flintwater","Rauhbart","Dreyer"];
const shipOfId=id=>id==null?undefined:S.ships.find(v=>v.id===+id),PIRSEE=95,capOf=s=>S.caps?.find(c=>c.ship===s.id&&!c.train),stars=(c,i)=>Math.max(0,Math.min(5,Math.floor(c.sk[i]??0))),sk=(s,i)=>{const c=capOf(s);return c?stars(c,i):1};
const capAge=c=>Math.floor(c.age+(S.t-c.t0)/360),capWage=c=>Math.max(1,Math.round((1+sum(CSK.map((_,i)=>stars(c,i)))*.6)*(c.tr===2?2:c.tr===3?.5:1))),capFee=c=>capWage(c)*20;
const dealStars=s=>Math.min(5,Math.floor((capOf(s)?.sk[3]??1)*2)/2);
// Auf der Hauptkarte zählt Weitsicht mindestens wie 1 Stern (0 Sterne wirken nur auf Expeditionen)
const watchStars=s=>clamp(Math.floor((capOf(s)?.sk[0]??1)*2)/2,1,5);
const seeR=s=>PIRSEE*(taleDone("S28")?1.1:1)*(1+(watchStars(s)-1)*.14),capF=s=>(1+.03*(sk(s,1)-1))*(capOf(s)?.tr===3?.95:1),capFight=s=>(1+.07*(sk(s,2)-1))*(capOf(s)?.tr===5?1.08:1),capDeal=x=>x.kon?1:1-.015*(dealStars(x.conv?.[0]||shipOfId(x.lead)||x)-1);
// Treibgut: mit 5 Sternen ein Kreis von drei Schiffslängen (eine Länge = 42), mit 1 Stern nur direkt daneben
const lootSee=s=>(24+39*((watchStars(s)-1)/4)**1.25)*(capOf(s)?.tr===1?1.15:1),lootInSight=l=>S.ships.some(s=>{if(s.at>=0)return false;const q=here(s);return Math.hypot(q[0]-l.x,q[1]-l.y)<lootSee(s)});
const lootSeen=l=>l.lastSeen!=null||lootInSight(l),lootMini=l=>l.lastSeen!=null&&S.t-l.lastSeen<28;
// Erkundung: meist 0 Sterne, selten gut
const capErk=()=>R()<.55?R()*.95:Math.min(5.2,1+R()**2.5*3.2);
function newCap(t,pir){const r=()=>1+R()**3.2*4.9,age=22+Math.floor(R()*34),old=(age-22)/34,sk=CSK.map(()=>Math.min(5.4,r()+old*R()*1.4));sk[0]=Math.min(5.2,1+R()**5*4.6+old*R()*.6);
 sk[4]=pir?3+R()*2.2:R()<.08?2+R()*.9:R()<.4?R()*.95:1+R()*.9;if(pir)sk[2]=Math.min(5.4,sk[2]+1);for(const i of[0,1,2,3])if(R()<.15)sk[i]=R()*.95;
 // Viele sind gelernte Händler und taugen damit sofort für eine feste Route
 if(!pir&&R()<.3)sk[3]=Math.max(sk[3],2+R()*.8);
 sk[5]=capErk();
 return{id:S.nid++,name:pick(CVN)+" "+pick(CNN),age,t0:S.t,sk,tr:R()<.4?0:1+Math.floor(R()*5),ship:null,t,until:S.t+(pir?25:45+R()*30),pir:!!pir}}
function arriveCaptain(s,t){
 const w=!capOf(s)&&capWeg(s);if(w)capHeim(w);const c=capOf(s);if(!c)return;
 if(((c.voyages||0)+1)%500===0)for(const i of [0,1,3]){
  if(c.sk[i]>=5)continue;
  c.sk[i]=Math.min(5,Math.floor(c.sk[i]*2)/2+.5);sailorTale(c,CSK[i]+" auf "+c.sk[i]+" Sterne gesteigert")
 }
 c.voyages=(c.voyages||0)+1;sailorTale(c,"Mit "+s.name+" in "+T[t][0]+" eingelaufen")
}
function learn(s,i,x){const c=capOf(s);if(!c)return;const was=stars(c,i);c.sk[i]=Math.min(5.5,Math.round((c.sk[i]+x*.04*(c.tr===4?2:1)*(capAge(c)>50?.5:1))*1e6)/1e6);if(stars(c,i)>was)sailorTale(c,CSK[i]+" auf "+stars(c,i)+" Sterne gesteigert");if(stars(c,i)>was)say(`Kapitän ${c.name} wird besser: ${CSK[i]} jetzt ${stars(c,i)} Sterne.`)}
// Eine Runde in der Schenke: kostet wenig, bringt ein bisschen Ansehen, einmal am Tag je Stadt
// Trinken bringt nur einen Hauch Ansehen. Ausnahme: während der Aufgabe „Baurecht“ (L57) in der Karrierestadt wie früher
const DRINKS=[["Bier",8,.01],["Wein",20,.02],["Eine Runde für alle",120,.05]];
const drinkWhy=(t,i)=>{const d=DRINKS[i];return!d?"Das gibt es hier nicht.":!atTown(t)?"Am Tresen bedient man nur Leute mit einem Schiff im Hafen oder einem Kontor in der Stadt.":(S.drink[t]??-1)>=Math.floor(S.t)?"Für heute reicht es. Morgen wieder.":S.gold<patronCost(d[1])?"Dafür fehlt das Geld.":""};
function drink(t,i){if(drinkWhy(t,i))return false;const d=DRINKS[i];postGold("Schenke",-patronCost(d[1]));S.drink[t]=Math.floor(S.t);civicGain(t,d[2]);ev("trinken",t);return true}
function taverns(){S.tav=S.tav.filter(c=>{if(c.until>S.t)return true;if(c.pir||R()<.5){c.t=(c.t+1+Math.floor(R()*(T.length-1)))%T.length;if(!built(c.t,"schenke"))c.t=HOME;c.until=S.t+25+R()*20;return true}return false});
 if(R()<.05&&S.tav.filter(c=>!c.pir).length<4){const t=R()<.35?HOME:Math.floor(R()*T.length);if(built(t,"schenke")&&!S.tav.some(c=>c.t===t&&!c.pir))S.tav.push(newCap(t))}
 if(S.tav.filter(c=>c.pir).length<1&&R()<.005)S.tav.push(newCap(Math.floor(R()*T0),true))}
// Wo ist der Kapitän? An Bord, in der Lehre, auf dem Weg zurück zu seinem Schiff oder an Land
const capWhere=c=>{const v=shipOfId(c.ship),b=shipOfId(c.back);return c.train?`in der Lehre in ${T[c.t][0]} bis ${dstr(c.train.end)}${b?`, danach kommt er von selbst zurück auf die ${b.name}`:""}`:v?`an Bord der ${v.name} (${v.at>=0?"in "+T[v.at][0]:"auf See"})`:b?`auf dem Weg von ${T[c.t][0]} zur ${b.name}, er geht an Bord, sobald sie in einem Hafen liegt`:`wartet an Land in ${T[c.t][0]}`};
/* Nach der Lehre: c.back = sein Schiff, c.frei = Tag, an dem er fertig war. Liegt es woanders, reist er nach und geht im Hafen an Bord (capReise Tage nach der Lehre, auf See geht es nicht).
   Bekommt das Schiff vorher einen anderen Kapitän oder holst du ihn auf ein anderes, ist die Sache erledigt. c.rt: Das Schiff hatte eine Route, sie geht dann weiter */
const capReise=(a,b)=>a===b?0:Math.max(2,Math.round(Math.hypot(T[a][1]-T[b][1],T[a][2]-T[b][2])/70)),capWeg=s=>S.caps.find(c=>c.back===s.id&&c.ship==null);
function capHeim(c){const v=shipOfId(c.back);if(c.train||c.ship!=null||c.back==null)return false;if(!v||capOf(v)){delete c.back;delete c.rt;delete c.frei;if(v)finMsg(`Kapitän ${c.name} wartet an Land in ${T[c.t][0]}: Die ${v.name} hat schon einen anderen Kapitän.`);return false}
 if(v.at<0||v.away||S.t<(c.frei||0)+capReise(c.t,v.at))return false;const rt=c.rt&&v.oldRoute&&!v.route&&!v.lead&&v.at===c.t;delete c.back;delete c.rt;delete c.frei;c.ship=v.id;c.t=v.at;finMsg(`Kapitän ${c.name} ist wieder an Bord der ${v.name} in ${T[v.at][0]}.${rt&&routeWeiter(v)==="ok"?" Sie nimmt ihre Route wieder auf.":""}`);return true}
// Angehaltene Route weiterfahren: "ok" oder warum nicht
function routeWeiter(s){if(!s?.oldRoute)return"";if(s.lead)return`Die ${s.name} fährt im Konvoi. Gliedere sie erst aus.`;s.chase=null;const w=routeWhy(s);if(w)return w;s.route=s.oldRoute;delete s.oldRoute;delete s.route.tief;if(!routeTief(s))return"Alle Halte dieser Route sind zu flach für den Verband.";const nx=s.route.stops[s.route.i].t;if(s.at===nx)doStop(s);else order(s,{t:nx});return s.route?"ok":""}
const capHere=t=>S.caps.filter(c=>c.ship==null&&c.t===t&&!c.train);
// Anheuern: mit Schiff an Bord, sonst wartet er im Hafen
function hireCap(c,s){if(!S.tav.includes(c)||S.gold<capFee(c))return false;postGold("Personal",-(capFee(c)));S.tav=S.tav.filter(x=>x!==c);delete c.until;S.caps.push(c);ev("kapitaen",c.t);if(s&&s.at===c.t)seatCap(c,s);say(`Kapitän ${c.name} ist angeheuert.`);return true}
// Je Schiff nur ein Kapitän: Wer schon einen hat, muss ihn erst an Land schicken
function seatCap(c,s){if(c.train||s.at<0)return false;const o=shipOfId(c.ship);if(o?o.at!==s.at:c.t!==s.at)return false;const old=capOf(s);if(old)return old===c;c.ship=s.id;delete c.back;delete c.rt;delete c.frei;return true}
function landCap(c){const s=shipOfId(c.ship);if(!s||s.at<0)return false;c.ship=null;c.t=s.at;delete c.back;delete c.rt;return true}
const fireCap=c=>{landCap(c);S.caps=S.caps.filter(x=>x!==c)};
const trainCost=(c,i)=>stars(c,i)?Math.round(900*stars(c,i)**2*(i?1:2.5)):500;
// Höchstens zwei Lehren je Kapitän in 360 Tagen (c.lehr = Starttage). lehrAb: "" oder der Tag, ab dem er wieder darf
const LEHRMAX=2,lehrZahl=c=>(c.lehr||[]).filter(d=>d>S.t-360),lehrAb=c=>{const L=lehrZahl(c);return L.length<LEHRMAX?0:L[L.length-LEHRMAX]+360};
function train(c,i,t){if(stars(c,i)>=5||c.train||lehrAb(c)||S.gold<trainCost(c,i))return false;const s=shipOfId(c.ship);if(s?s.at!==t:c.t!==t)return false;postGold("Personal",-(trainCost(c,i)));delete c.back;delete c.rt;delete c.frei;if(s){c.ship=null;c.t=t;c.back=s.id;if(s.route&&!s.lead){s.oldRoute=s.route;s.route=null;c.rt=1}}c.train={i,end:S.t+20};c.lehr=[...lehrZahl(c),Math.floor(S.t)];ev("lehre",t,i);return true}
function capDay(){for(const c of[...S.caps]){if(c.train&&c.train.end<=S.t){const i=c.train.i;c.sk[i]=Math.floor(c.sk[i])+1.05;sailorTale(c,"Lehrgang in "+CSK[i]+" abgeschlossen");delete c.train;c.frei=Math.floor(S.t);const v=shipOfId(c.back),da=v&&v.at===c.t&&!v.away;finMsg(`Kapitän ${c.name} hat ausgelernt: ${CSK[i]} jetzt ${stars(c,i)} Sterne.${v&&!da&&!capOf(v)?` Er reist der ${v.name} nach und geht an Bord, sobald sie in einem Hafen liegt.`:v?"":` Er wartet an Land in ${T[c.t][0]}. Hol ihn dort in der Schenke an Bord.`}`)}
  if(c.back!=null)capHeim(c);
  if(Math.floor(S.t)%30===0){const a=capAge(c);if(a>55&&R()<.15){const i=Math.floor(R()*CSK.length);c.sk[i]=Math.max(0,c.sk[i]-.3)}if(a>=68&&R()<.15&&!shipOfId(c.ship)?.away){const v=shipOfId(c.ship);finMsg(`Kapitän ${c.name} geht mit ${a} Jahren an Land und setzt sich zur Ruhe.${v?` Die ${v.name} hat jetzt keinen Kapitän mehr.`:""}`);if(v)c.ship=null;fireCap(c)}}}}

/* Zeit */
/* Schiffsverkehr: Die Handelshäuser betreiben eigene Flotten. Anfangs 20 Schiffe, nach einem Jahr 30, nach drei 45, nach fünf 60, langfristig bis 80.
   Wer selbst viele Schiffe hat, bekommt Konkurrenz: jedes Haus strebt etwa die Hälfte deiner Flotte an, je nach Geschick und Vermögen, höchstens HOUSECAP.
   Verlorene Schiffe bauen die Häuser in einer Werft nach: kostet Geld, dauert, belegt einen Werftplatz, nie in deiner Heimatstadt.
   Reparieren belegt keinen Werftplatz: ein ganzer Verband geht auf einmal hinein und bleibt, bis der Schaden zusammen behoben ist. */
const RIVMAX=80,RIVSTART=15,HOUSECAP=16,RICHMAX=2;
/* Güte fremder Schiffe wirkt wie bei eigenen: Tempo (½ % je Punkt), Rumpf und Laderaum (1 % je Punkt).
   Prachtschiffe (Güte 140 bis 170): ab 500.000 Vermögen, höchstens 2 zugleich, meist reiche Kauffahrer, selten Piraten.
   Legenden (Güte 175 bis 200): ab 1,5 Mio, höchstens eine, etwa einmal im Jahr, 60 bis 120 Tage auf See, nur durch Entern zu gewinnen. */
const PRACHT=140,PRACHTMAX=2,PRACHTW=5e5,LEGW=1.5e6,LEGGAP=300;
const npcSpdF=o=>(1+bonus(o,"spd")/TEMPOT)*(o.legend?1.12:1),npcTough=o=>1+bonus(o,"hull")/100,npcCapF=o=>1+bonus(o,"cap")/100;
const LEGN=["Goldene Möwe","Silberbraut","Morgenstern","Weiße Herrin","Bernsteinkönigin","Stolze Ilse","Seewolf","Nordlicht","Sturmrose","Königin der Wellen"];
const LEGP=["Der Goldzahn","Die Witwe Hedda","Der Lange Wulf","Der Rote Klaus","Die Seehexe"];
const fineN=()=>[...(S.riv||[]),...(S.pir||[])].filter(o=>grade(o)>=PRACHT&&!o.legend).length;
const fineOk=ch=>S.t>30&&worth()>=PRACHTW&&fineN()<PRACHTMAX&&R()<ch;
// Verteilt eine Güte von 100+tot: Werftbonus bis QMAX in der Stärke, der Rest als Veredelungen, die Stärke zuerst
function makeFine(o,tot,tr){o.tr=tr||o.tr||rollTr();o.q=Math.min(QMAX,tot);const rest=tot-o.q,ot=["spd","hull","cap"].filter(k=>k!==o.tr),a=Math.round(rest*.5),b=Math.round((rest-a)*.5);
 o.up={[o.tr]:a,[ot[0]]:b,[ot[1]]:rest-a-b};if(o.spd!=null)o.spd=.9*npcSpdF(o);return o}
/* Reiche Häuser bessern ihre Schiffe nach: je reicher, desto höher (bis Güte 135, nie Pracht). Nicht jedes gleich: Jedes Schiff hat seine eigene Obergrenze (rivTop, fest aus seiner Nummer).
   Ein Fünftel bleibt ein alter Kahn unter 100, die meisten liegen irgendwo dazwischen, nur gut ein Viertel kommt an die beste Güte des Hauses heran */
const houseQ=h=>!h?0:h.w>=4e5?35:h.w>=2e5?30:h.w>=8e4?20:h.w>=3e4?10:0;
const rivZ=(r,k)=>((Math.imul((r.id||0)+k*977,2654435761)>>>8)%1000)/1000;
const rivTop=r=>{const top=houseQ(S.houses?.[r.house||0]),a=rivZ(r,1),b=rivZ(r,2);return a<.2?-Math.round(b*18):Math.round(top*(a<.72?.25+.6*b:.82+.18*b))};
// Alte Spielstände: Früher landeten alle bei genau 135, der Überschuss an Nachbesserungen fällt einmal weg
function rivStreu(){for(const r of S.riv||[]){if(r.legend||!r.up||grade(r)>=PRACHT)continue;let weg=plus(r)-Math.max(rivTop(r),r.q||0);for(const k in r.up){if(weg<=0)break;const m=Math.min(weg,r.up[k]);r.up[k]-=m;weg-=m;if(!r.up[k])delete r.up[k]}r.spd=.9*npcSpdF(r)}}
function rivUp(r,ch=1){const h=S.houses?.[r.house||0];if(!houseQ(h)||r.legend||grade(r)>=PRACHT||R()>ch)return false;const now=plus(r),top=rivTop(r);if(now>=top)return false;
 const add=Math.min(1+Math.floor(R()*6),top-now);r.up??={};r.up[r.tr||"cap"]=(r.up[r.tr||"cap"]||0)+add;r.spd=.9*npcSpdF(r);return true}
function houseUpDay(){if(Math.floor(S.t)%30)return;for(const r of S.riv||[])if(rivUp(r,.25)){const h=S.houses[r.house||0];if(h)h.w-=Math.round(rivCost(r.k??1)*.05)}}
const legendObj=()=>S.leg?.id!=null?[...(S.riv||[]),...(S.pir||[])].find(x=>x.id===S.leg.id)||null:null;
function spawnLegend(){const tot=75+Math.round(R()*25),pir=R()<.3;let o;
 if(pir){o=spawnPirate();if(!o)return null;o.name=LEGP.find(n=>!S.pir.some(q=>q!==o&&q.name===n))||o.name;o.k=pick([6,8]);o.n=Math.max(o.n||1,2);o.arms=o.arms.map(x=>Math.round(x*1.6+1));o.guns=sum(o.arms);o.crew=Math.max(30,Math.round(o.crew*1.5));o.hp=90;o.bounty=Math.round(o.bounty*4/10)*10}
 else{const i=S.houses.reduce((b,h,j)=>h.w>S.houses[b].w?j:b,0);o=newRival(i,richTown(),true);o.arms=o.arms.map(x=>Math.round(x*1.5+1));o.guns=sum(o.arms);o.esc=[...rivConvoy(S.houses[i],true),...rivConvoy(S.houses[i],true).filter(e=>!e.cargo)];o.chest=Math.round((20000+R()*30000)/100)*100}
 o.legend=LEGN.find(n=>!S.ships.some(s=>s.name===n))||pick(LEGN);makeFine(o,tot,"spd");const days=60+Math.round(R()*60);o.until=S.t+days;
 S.leg={...S.leg,id:o.id,n:o.legend,until:o.until,end:null,pir:pir?1:0};
 const q=o.x!=null?[o.x,o.y]:here(o),t=nearest(q);finMsg(`Eine Legende ist auf See: die ${o.legend}, Güte ${grade(o)}, schnell wie kaum ein Schiff und schwer bewacht${pir?`, unter der Flagge von ${o.name}`:""}. Zuletzt gesehen vor ${T[t][0]}. Nur wer sie entert, gewinnt sie. Versenkt ist sie für immer verloren.`);return o}
function legendDay(){S.leg??={};const L=S.leg;
 if(L.id!=null){const o=legendObj();
  if(o){if(S.pir.includes(o)&&S.t>L.until&&!hatRaub(o)){S.pir=S.pir.filter(q=>q!==o);L.end=null}else return}
  if(L.end==="taken"){L.won=(L.won||0)+1;ev("legende")}
  finMsg(L.end==="taken"?`Die ${L.n} gehört jetzt dir. Von Bergen bis Riga redet man davon.`:L.end==="sunk"?`Die ${L.n} liegt auf dem Grund. So ein Schiff kommt so bald nicht wieder.`:`Die ${L.n} ist verschwunden. Keiner weiß, wohin sie gesegelt ist.`);
  Object.assign(L,{id:null,end:null,next:S.t+LEGGAP+R()*120});return}
 if(S.t<(L.next||0)||worth()<LEGW||R()>1/150)return;spawnLegend()}
// Geschick der Häuser (Reihenfolge wie HOUSES): wie stark sie mit deiner Flotte mithalten
const HOUSESK=[1.15,.9,1,1.3,1.1,.85];
// In den ersten zwei Jahren ein Viertel weniger Verkehr, im dritten Jahr wächst er auf das volle Maß
function trafficGoal(t=S.t){const y=Math.max(0,t)/360,calm=y<2?.75:y<3?.75+.25*(y-2):1;return Math.round(calm*(y<1?20+10*y:y<3?30+7.5*(y-1):y<5?45+7.5*(y-3):Math.min(RIVMAX,60+20*(1-Math.exp(-(y-5)/4)))))}
/* Vermögen der Handelshäuser: wächst um 0,22 % am Tag und läuft auf eine Obergrenze zu (hausMax): das stärkste Haus bis zum Zehnfachen deines Vermögens, die anderen bis zum 6-, 3-, 1,5-, 0,8- und 0,5-Fachen (h.hf).
   So kann man die schwächeren allein durch Handel überholen, die beiden stärksten nur mit Preiskampf, Sabotage, Duell oder Handelskrieg.
   Schlechter Ruf senkt die Grenze, Sabotage und gekaperte Schiffe drücken h.hf für immer. Wer weit unter den anderen liegt, bekommt Geld aus der Verwandtschaft */
const HAUSF=[1,.6,.3,.15,.08,.05],HAUSF0=[1,.7,.48,.34,.24,.17],HAUSX=10,HFMIN=.02,hausMax=h=>Math.max(2e4,(h.hf||.3)*Math.min(1,.5+houseRep(h)/100)*Math.max(3e4,worth()*HAUSX)),hausWeh=(h,k)=>{h.hf=Math.max(HFMIN,(h.hf||.3)*k)};
function hausFaktor(){const L=S.houses.map((h,i)=>[h,h.w*(HOUSESK[i]||1)]).sort((a,b)=>b[1]-a[1]);L.forEach(([h],i)=>h.hf??=HAUSF[i]??.05)}
// Stände von vor kz-164: gleiche Reihenfolge, neue Abstände. Was Sabotage und Krieg schon gekostet haben, bleibt
function hausFlach(){[...S.houses].sort((a,b)=>(b.hf||0)-(a.hf||0)).forEach((h,i)=>{if(h.hf)h.hf=Math.max(HFMIN,h.hf*HAUSF[i]/HAUSF0[i])})}
function houseWachs(){if(S.houses.some(h=>h.hf==null))hausFaktor();const m=[...S.houses].map(h=>h.w).sort((a,b)=>a-b)[S.houses.length>>1]||0;
 for(const h of S.houses){const k=hausMax(h);h.w=Math.round(h.w*(1+Math.max(-.003,.0022*(1-h.w/k))+(houseRep(h)-50)*.000025+(R()-.5)*.008)+(h.w<m*.06?m*.002:0))}}
const houseShips=i=>S.riv.filter(r=>(r.house||0)===i).length+(S.hbuild||[]).filter(b=>b.h===i).length;
function houseGoals(){const H=S.houses||[];if(!H.length)return[];const ws=sum(H.map(h=>Math.max(500,h.w))),avg=ws/H.length,goal=trafficGoal(),mine=S.ships.length+(S.orders||[]).length;
 let g=H.map((h,i)=>{const w=Math.max(500,h.w),fit=clamp(w/avg,.3,1.3),share=goal*(.5/H.length+.5*w/ws),match=mine*.5*(HOUSESK[i]||1)*fit;return clamp(Math.round(Math.max(share,match)),1,HOUSECAP)});
 const tot=sum(g);if(tot>RIVMAX)g=g.map(x=>Math.max(1,Math.floor(x*RIVMAX/tot)));return g}
// Wohlhabende Städte ziehen mehr Schiffe an
function richTown(not=-1){let tot=0;const w=S.pop.map((p,t)=>t===not?0:Math.pow(p,1.4));tot=sum(w);let x=R()*tot;for(let t=0;t<w.length;t++){x-=w[t];if(x<=0)return t}return 0}
const townGap=(a,b)=>Math.hypot(T[a][1]-T[b][1],T[a][2]-T[b][2]);
function rivKind(h,rich){if(rich)return pick([4,7,3]);const w=h?.w||5000;return pick(w>120000?[2,3,3,4,7,1,5]:w>40000?[1,2,2,3,5,7,0]:w>12000?[0,1,2,5,3,0]:[0,0,1,5,2,5])}
const rivCost=k=>Math.round(shipPrice(k)*.8);
// Verband: weitere Frachter (fliehen im Gefecht) und bewaffnete Wachen
function rivConvoy(h,rich){const e=[],w=h?.w||5000,size=rich?1:R()<.55?0:R()<.6?1:R()<.7?2:3;
 for(let k=0;k<size;k++)e.push({k:pick([0,1,1,5,2]),arms:kit(R()*4,3),crew:6+Math.floor(R()*6),cargo:1,dmg:0,...escQ()});
 const guards=rich?3+(R()<.5?1:0):R()<.25+(w>60000?.15:0)?(R()<.3?2:1):0;
 for(let k=0;k<guards;k++)e.push({k:rich?pick([2,10,8]):pick([1,6]),arms:kit(rich?14+R()*14:4+R()*10,rich?10:6),crew:rich?18+Math.floor(R()*12):8+Math.floor(R()*10),dmg:0,...escQ(rich)});
 return convCut(e,rich)}
// Verbandsgröße wächst mit den Jahren: erst höchstens 3 Schiffe, ab Jahr 3 vier, ab Jahr 10 fünf (das Handelsschiff zählt mit). Schatzkonvois dürfen eins mehr.
const convMax=(t=S.t)=>{const y=Math.max(0,t)/360;return y<2?3:y<9?4:5};
function convCut(e,rich){const n=convMax()-(rich?0:1);if(e.length<=n)return e;const g=e.filter(x=>!x.cargo),c=e.filter(x=>x.cargo);return(rich?[...g,...c]:[...c,...g]).slice(0,n)}
// Güte der Begleitschiffe: wie bei Händlern, reiche Verbände besser
const escQ=rich=>({q:rich?Math.round(10+R()*20):R()<.35?-Math.round(35*R()):rollQ(),tr:rollTr()});
// Händler fahren immer mit genug Leuten, sonst liegen sie fest
const rivCrew=(k,rich)=>{const K=KINDS[k];return Math.min(K[6],K[5]+Math.floor(R()*(K[6]-K[5])*(rich?.8:.4)))};
const escHold=e=>Math.round(KINDS[e.k??1][1]*npcCapF(e)),rivHold=r=>escHold(r)+sum((r.esc||[]).filter(e=>e.cargo).map(escHold));
/* Ladung eines Händlers samt Verband: r.g/r.n/r.cost ist die Hauptware, r.lad = [[Ware, Fass, Einkaufspreis], …] kommt dazu. Alles im Hafen gekauft und für denselben Zielhafen bestimmt */
const rivWaren=r=>[[r.g,r.n||0,r.cost],...(r.lad||[])].filter(x=>x[0]!=null&&x[1]>0),rivFass=r=>sum(rivWaren(r).map(x=>x[1])),rivPlatz=r=>sum(rivWaren(r).map(([g,n])=>n*BULK[g])),rivLeer=r=>{r.n=0;delete r.lad};
/* Beladen: Ist die beste Ware an Bord, kommt dazu, was sich am selben Ziel auch lohnt, bis der Laderaum voll genug ist (platz). Höchstens RIVW weitere Waren, von jeder höchstens 30 % des Vorrats.
   Auf die Vorräte der Städte wirken nur die ersten 14 Fass der Hauptware ganz, alles andere zum Teil (LADW), den Rest gleichen Handwerker und Bauern gleich wieder aus.
   Voll gerechnet wären die Preisunterschiede im späten Spiel 8 % kleiner, und du würdest am Handel weniger verdienen */
const RIVW=5,LADW=.2,ladWirkt=n=>Math.min(n,14)+Math.max(0,n-14)*LADW;
function rivBeiladen(r,a,b,platz,goods,inb={}){const h=S.houses?.[r.house||0],lad=[],da=g=>S.stock[b][g]+(inb[b*NG+g]||0);platz-=(r.n||0)*BULK[r.g];
 const L=goods.filter(g=>g!==r.g&&S.stock[a][g]>=12&&!((h?.raus?.[b*100+g]||0)>S.t)).map(g=>[g,price(b,g,da(g))-price(a,g)*1.1]).filter(x=>x[1]>0).sort((x,y)=>y[1]/BULK[y[0]]-x[1]/BULK[x[0]]);
 for(const[g]of L){if(lad.length>=RIVW||platz<4)break;const pa=price(a,g);let n=Math.min(Math.floor(platz/BULK[g]),Math.floor(S.stock[a][g]*.3));while(n>4&&price(b,g,da(g)+n)<pa*1.1)n=Math.floor(n*.7);if(n<4)continue;
  lad.push([g,n,pa]);S.stock[a][g]-=n*LADW;platz-=n*BULK[g]}
 if(lad.length)r.lad=lad;else delete r.lad}
/* Löschen: alles in die Speicher der Stadt. Am Gewinn des Hauses zählt nur so viel, wie bis kz-173 in die Schiffe passte (14 Fass, 10 je Frachter), sonst würden die Häuser viel zu schnell reich */
function rivLoeschen(r,a,h){const W=rivWaren(r);if(W.length){let plus=0;W.forEach(([g,n])=>S.stock[a][g]+=g===r.g?ladWirkt(n):n*LADW);for(const[g,n,k]of W){const c=k??price(a,g);if(h)hausBuch({house:r.house,g,n},a,c);plus+=n*Math.max(price(a,g)-c,-c*.15)}
  if(h)h.w+=Math.round(plus*.25*Math.min(1,(r.rich?60:14+10*(r.esc||[]).filter(e=>e.cargo).length)/rivFass(r)))}rivLeer(r)}
// Leichte Verbände der Häuser für die Flusshäfen: Ewer und Schniggen, von Kaperjollen bewacht
const leichtR=r=>!r.rich&&!r.legend&&!Object.keys(FLUSS).some(t=>zuTief(r,+t)),leichtN=()=>Math.round(Object.keys(FLUSS).length*(1.5+S.riv.length/20));
function leicht(r){r.k=pick([5,5,0]);r.crew=rivCrew(r.k);r.esc=convCut([...Array.from({length:1+Math.floor(R()*3)},()=>({k:pick([5,0]),arms:kit(R()*4,3),crew:6+Math.floor(R()*6),cargo:1,dmg:0,...escQ()})),...(R()<.35?[{k:6,arms:kit(4+R()*10,6),crew:8+Math.floor(R()*10),dmg:0,...escQ()}]:[])]);return r}
// Fehlen leichte Verbände, tauscht ein Haus im Hafen seine Schiffe um. Häuser aus Flussstädten zuerst
function leichtDay(max=1){for(let n=leichtN()-S.riv.filter(leichtR).length;n>0&&max-->0;n--){const c=S.riv.filter(r=>r.at>=0&&!r.rich&&!r.legend&&!r.line&&!r.silver&&!(r.up&&grade(r)>=PRACHT)&&!leichtR(r)),f=c.filter(r=>FLUSS[HOUSEX[r.house||0]?.[0]]&&S.riv.filter(o=>o.house===r.house&&leichtR(o)).length<3),r=pick(f.length?f:c);if(!r)return;leicht(r)}}
function newRival(i,t,rich=false,k=null){const h=S.houses[i],fl=!!FLUSS[t];if(fl&&(rich||k!=null&&tiefK(k,t)))t=T.map((_,b)=>b).filter(b=>!FLUSS[b]).sort((a,b)=>townGap(t,a)-townGap(t,b))[0];k??=rivKind(h,rich);
 const r={id:S.nid++,at:t,from:t,to:t,dist:0,n:0,g:0,spd:.9,house:i,k,q:rich?Math.round(10+R()*20):R()<.4?-Math.round(40*R()):rollQ(),tr:rollTr(),crew:rivCrew(k,rich),arms:kit(rich?12+R()*16:R()*14,rich?10:4),cool:S.t+2,esc:rivConvoy(h,rich),dmg:0,dock:1,stay:S.t+R()*2};
 if(rich){r.rich=1;r.until=S.t+150+R()*90;r.chest=Math.round((3000+R()*7000)/100)*100}
 if(fineOk(rich?1/20:1/120)){makeFine(r,40+Math.round(R()*30));r.arms=r.arms.map(x=>Math.round(x*1.3));if(!rich){r.rich=1;r.until=S.t+150+R()*90;r.chest=Math.round((5000+R()*10000)/100)*100;r.esc=rivConvoy(h,true)}}
 if(FLUSS[r.at]&&zuTief(r,r.at)){delete r.rich;delete r.until;delete r.chest;leicht(r)}rivUp(r);r.spd=.9*npcSpdF(r);r.guns=sum(r.arms);S.riv.push(r);return r}
function sinkRival(r){const i=S.riv.indexOf(r);if(i>=0)S.riv.splice(i,1);const h=S.houses[r.house||0];if(h)h.lost=(h.lost||0)+1}
// Schaden an Händlern (Piraten, Gefecht). Wachen und Frachter nehmen mit.
function hurtRival(r,x){r.dmg=Math.min(90,(r.dmg||0)+x);for(const e of r.esc||[])e.dmg=Math.min(90,(e.dmg||0)+x*(.4+R()*.6))}
/* Werften: Ausbaustufe 1 bis 3 = so viele Neubauten gleichzeitig (deine und die der Häuser). Reparieren zählt nicht. */
// Stufe 4 und 5 kosten zusätzlich Meisterbriefe (YARDBRIEF), Handelshäuser bauen nur bis 3
const YARDUP=[0,0,25000,70000,200000,500000],YARDDAYS=[0,0,60,120,180,240],YARDBRIEF=[0,0,0,0,2,4],YARDMAX=5;
const yardLv=t=>S.ylv?.[t]||1;
const yardJobs=t=>[...(S.orders||[]).filter(o=>o.t===t),...(S.hbuild||[]).filter(b=>b.t===t)];
const yardFree=t=>yardJobs(t).length<yardLv(t);
const yardNext=t=>Math.min(...yardJobs(t).map(j=>j.end??Infinity));
function yardUpWhy(t){const lv=yardLv(t);if(lv>=YARDMAX)return"Die Werft ist voll ausgebaut.";if((S.yup||[]).some(u=>u.t===t))return"Der Ausbau läuft schon.";if(S.gold<YARDUP[lv+1])return`Der Ausbau kostet ${YARDUP[lv+1]} Taler.`;if((S.jokers||0)<YARDBRIEF[lv+1])return`Der Ausbau braucht ${YARDBRIEF[lv+1]} Meisterbriefe.`;return""}
function yardUp(t){const w=yardUpWhy(t);if(w)return w;const lv=yardLv(t)+1,end=Math.floor(S.t)+YARDDAYS[lv];postGold("Werft",-YARDUP[lv]);S.jokers=(S.jokers||0)-YARDBRIEF[lv];S.yup.push({t,lv,end,me:1});fame(t,2);merit(t,5);say(`Die Werft in ${T[t][0]} wird auf Stufe ${lv} ausgebaut. Fertig am ${dstr(end)}.`);return""}
// Haus lässt ein Schiff bauen: zuerst in der eigenen Heimat, sonst in der nächsten freien Werft, nie in deiner Heimatstadt
function houseBuild(i){const h=S.houses[i],home=HOUSEX[i]?.[0]??0,k=FLUSS[home]&&R()<.5?pick([0,5]):rivKind(h),c=rivCost(k);if(!h||h.w<c*2||(h.zu||0)>S.t)return false;const ok=t=>t!==HOME&&!tiefK(k,t)&&yardFree(t);
 const t=ok(home)?home:T.map((_,b)=>b).filter(ok).sort((a,b)=>townGap(home,a)-townGap(home,b))[0];if(t==null)return false;
 h.w-=Math.round(c*.5);const b={h:i,t,k,b:Math.floor(S.t),end:null,need:shipMat(k).map(([g,n])=>[g,n])};S.hbuild.push(b);hbStock(b);return true}
// Baustoffe für den Neubau eines Hauses: was der Markt hergibt, kauft es sofort (ein Fünftel bleibt für die Stadt), den Rest bringen seine Händler.
// Die Bauzeit läuft erst, wenn alles da ist. Wer nach 120 Tagen nichts zusammenbekommt, gibt auf.
function hbStock(b){const h=S.houses[b.h];for(const x of b.need){const n=Math.min(x[1],Math.floor(S.stock[b.t][x[0]]*.8));if(n>0){S.stock[b.t][x[0]]-=n;x[1]-=n;if(h)h.w-=Math.round(n*price(b.t,x[0]))}}
 b.need=b.need.filter(x=>x[1]>0);if(!b.need.length&&b.end==null)b.end=Math.floor(S.t)+bauDays(b.t,b.k)}
// Werft fertig ausgebaut: Was dort gerade in Arbeit ist, geht ab jetzt auch schneller
function yardFix(t,alt,neu){const k=werftV(neu)/werftV(alt),kurz=x=>{if(x?.end>S.t)x.end=Math.ceil(S.t+(x.end-S.t)/k)};for(const o of[...(S.orders||[]),...S.hbuild])if(o.t===t)kurz(o);for(const s of S.ships)if(s.at===t)kurz(s.work);for(const r of Object.values(S.rigs||{}))if(r.t===t)kurz(r)}
function trafficInit(){S.hbuild??=[];S.yup??=[];S.ylv??=T.map((_,t)=>t===S.hanse||S.pop[t]>=6500?3:S.pop[t]>=4500?2:1);
 for(const r of S.riv){r.id??=S.nid++;r.dmg??=0;r.crew=Math.max(r.crew||0,KINDS[r.k??1][5]);if(r.esc)r.esc=convCut(r.esc,r.rich)}
 if(!S.trf&&S.houses?.length){S.trf=1;const want=Math.min(Math.max(RIVSTART,trafficGoal()),30),g=houseGoals();
  leichtDay(20);for(let k=0;S.riv.length<want&&k<200;k++){const i=S.houses.map((_,j)=>j).sort((a,b)=>houseShips(a)/g[a]-houseShips(b)/g[b])[0];newRival(i,R()<.4?HOUSEX[i][0]:richTown())}}
 if(!S.flach){S.flach=1;leichtDay(20)}
 // Stände bis kz-173: Wer gerade fast leer unterwegs ist, bekommt einmal die Ladung, die er heute mitnehmen würde
 if(!S.rvoll){S.rvoll=1;const A=G.map((_,g)=>g);for(const r of S.riv)if(r.at<0&&r.n>0&&!r.lad&&r.from>=0&&r.to>=0)rivBeiladen(r,r.from,r.to,rivHold(r)*(.6+R()*.35),r.rich?A.filter(g=>G[g][1]>=50):A)}}
function trafficDay(){
 S.hbuild=S.hbuild.filter(b=>{if(b.end==null){hbStock(b);if(b.end==null&&S.t-b.b>120){const h=S.houses[b.h];if(h)h.w+=Math.round(rivCost(b.k)*.3);return false}return true}if(b.end>S.t)return true;if(S.houses[b.h])newRival(b.h,b.t,false,b.k);return false});
 S.yup=S.yup.filter(u=>{if(u.end>S.t)return true;const alt=yardLv(u.t);S.ylv[u.t]=Math.max(alt,u.lv);yardFix(u.t,alt,yardLv(u.t));if(u.me)finMsg(`Die Werft in ${T[u.t][0]} ist auf Stufe ${u.lv} ausgebaut. Dort laufen jetzt ${u.lv} Neubauten gleichzeitig, und alle Arbeiten gehen ein Drittel schneller.`);return false});
 leichtDay();const g=houseGoals();S.houses.forEach((h,i)=>{if(houseShips(i)<g[i]&&S.riv.length+S.hbuild.length<RIVMAX&&R()<.3)houseBuild(i)});
 if(S.t>30&&S.riv.filter(r=>r.rich).length<RICHMAX&&R()<1/40){const i=S.houses.reduce((b,h,j)=>h.w>S.houses[b].w?j:b,0);newRival(i,richTown(),true)}
 if(R()<.01)S.houses.forEach((h,i)=>{const t=HOUSEX[i]?.[0],lv=yardLv(t)+1;if(t!=null&&t!==HOME&&lv<=3&&!S.yup.some(u=>u.t===t)&&h.w>YARDUP[lv]*4){h.w-=YARDUP[lv];S.yup.push({t,lv,end:Math.floor(S.t)+YARDDAYS[lv]})}})}
// Zwei von fünf Händlern sparen an der Werft: Ihr Schiff verschleißt mit jeder Fahrt, wird langsamer und ist leichte Beute für Piraten
const schlamp=r=>!r.rich&&!r.silver&&(r.id||0)%5<2,rivTempo=r=>1-Math.min(.35,(r.dmg||0)*.0045),rivWehr=r=>rstr(r)*(1-(r.dmg||0)/200),rivFlucht=r=>clamp(.85-(r.dmg||0)*.012,.1,.85);
// Ein Händler im Hafen: erst löschen und liegen, dann reparieren, wenn nötig, dann laden und weiter
function rival(r){
 if(r.work){if(r.work>S.t)return;r.work=0;r.dmg=0;for(const e of r.esc||[])e.dmg=0}
 const a=r.at,h=S.houses[r.house||0];
 if(!r.dock){r.dock=1;if(schlamp(r))r.dmg=Math.min(80,(r.dmg||0)+2+R()*5);const sup=r.n&&(S.hbuild||[]).find(b=>b.h===(r.house||0)&&b.t===a&&b.end==null&&b.need.some(x=>x[0]===r.g));if(sup){const x=sup.need.find(x=>x[0]===r.g),m=Math.min(x[1],r.n);x[1]-=m;r.n-=m;hbStock(sup)}rivLoeschen(r,a,h);r.stay=S.t+.4+R()*1.6;return}
 if(r.stay>S.t)return;
 if(r.rich&&S.t>r.until){sinkRival(r);if(h)h.lost--;return}
 const dm=(r.dmg||0)+sum((r.esc||[]).map(e=>e.dmg||0));
 if((r.dmg||0)>=(schlamp(r)?65:25)||(r.esc||[]).some(e=>(e.dmg||0)>=40)){r.work=S.t+Math.max(2,Math.ceil(dm/FIXDAY));if(h)h.w-=Math.round(dm*KINDS[r.k??1][3]/260);return}
 const H=HOUSEX[r.house||0],cand=new Set([H?.[0]]);for(let k=0;k<12&&cand.size<9;k++)cand.add(richTown(a));const lt=leichtR(r);if(lt)for(const t in FLUSS)cand.add(+t);cand.delete(a);for(const b of[...cand])if(b!=null&&zuTief(r,b))cand.delete(b);
 const maxP=Math.max(...S.pop),goods=r.rich?G.map((_,g)=>g).filter(g=>G[g][1]>=50):G.map((_,g)=>g),platz=rivHold(r)*(.6+R()*.35),passt=g=>Math.floor(platz/BULK[g]);let best=0,to=-1,bg=0,bn=0;
 // Was andere Händler schon unterwegs haben, drückt den Preis am Ziel: so verteilen sich die Händler auf viele Waren und Häfen
 const inb={};for(const o of S.riv)if(o.at<0)for(const[g,n]of rivWaren(o))inb[o.to*NG+g]=(inb[o.to*NG+g]||0)+(g===o.g?ladWirkt(n):n*LADW);
 for(const b of cand){if(b==null||b<0)continue;const far=townGap(a,b)+300,wealth=.6+.8*S.pop[b]/maxP;
  for(const g of goods){if((h?.raus?.[b*100+g]||0)>S.t)continue;const N=Math.min(passt(g),Math.floor(S.stock[a][g]*.35));if(N<5)continue;const pa=price(a,g),da=S.stock[b][g]+(inb[b*NG+g]||0),w=wealth/far*(.7+.6*R())*(H?.[1].includes(g)?1.3:1)*(lt&&(FLUSS[a]||FLUSS[b])?2.2:1);
   // Ein kleiner Markt verträgt keine ganze Schiffsladung: dann nur 14 Fass davon, den Rest füllt rivBeiladen mit anderer Ware
   for(const n of N>14?[N,14]:[N]){const pb=price(b,g,da+ladWirkt(n));if(pb<pa*1.1)continue;const m=(pb-pa)*n*w;if(m>best){best=m;to=b;bg=g;bn=n}}}}
 if(r.line&&!r.line.some(t=>zuTief(r,t))){to=a===r.line[0]?r.line[1]:r.line[0];const g=goods.filter(g=>S.stock[a][g]>=15).sort((x,y)=>price(to,y)-price(a,y)-price(to,x)+price(a,x))[0];bn=g==null?0:Math.min(passt(g),Math.floor(S.stock[a][g]*.3));bg=g??0;r.dock=0;r.g=bg;r.cost=price(a,bg);r.n=bn;S.stock[a][bg]-=ladWirkt(bn);rivBeiladen(r,a,to,platz,goods,inb);depart(r,to);return}
 // Baustoffe für eine wartende Werft des eigenen Hauses haben Vorrang
 const hw=(S.hbuild||[]).find(b=>b.h===(r.house||0)&&b.end==null&&b.t!==a&&!zuTief(r,b.t));if(hw){const x=hw.need.find(x=>S.stock[a][x[0]]>=8);if(x){to=hw.t;bg=x[0];bn=Math.min(x[1],passt(bg),Math.floor(S.stock[a][x[0]]*.5))}}
 rivLeer(r);r.dock=0;
 if(to>=0){r.g=bg;r.cost=price(a,bg);r.n=bn;S.stock[a][bg]-=ladWirkt(bn);rivBeiladen(r,a,to,platz,goods,inb)}
 else for(let n=0;n<20&&(to<0||zuTief(r,to));n++)to=richTown(a);
 depart(r,to);if(r.at>=0){r.dock=1;r.stay=S.t+1}}
// Prozentpunkte pro Reisetag. Sturm ersetzt den normalen Verschleiß.
const SEA_WEAR=.02,GEWITTER=.7;
function hullWear(s,d,storm,iceDistance){
 // Ohne Kampf nutzt sich ein Rumpf nur langsam ab, im Gewitter fünfmal so stark wie im früheren Sturm.
 return (storm ? GEWITTER*(1.15-.15*sk(s,1)):SEA_WEAR)*d+iceDistance*.25
}
function hullAlerts(){
 const pending=[];
 for(const s of S.ships){
  if(s.hp>40&&s.hullWarned){delete s.hullWarned;delete s.trackHull}
  else if(s.hp<=40&&!s.hullWarned&&!s.prise?.f&&s.work?.w!=="repair")pending.push(s)
 }
 return pending.sort((a,b)=>a.hp-b.hp)
}
// Bewegt eigene Schiffe und Händler (S.riv). Ankunftsfolgen (Ereignisse, Pest, besuchte Städte) nur für eigene Schiffe.
function move(s,d){const w=wayOf(s),a=along(w,s.dist),st=inStorm(a.x,a.y)&&!safe(a.x,a.y),z=iceZone(a.x,a.y),dd=SPEED*eff(s)*windF(a.ang)*iceF(a.y)*(st?.55:1)*(z?.5:1)*d;s.dist+=dd;
 if(!s.lead&&S.ships.includes(s)){const sd=[SUND,SUNDN].some(z=>Math.hypot(a.x-z[0],a.y-z[1])<z[2]);if(sd&&!s.sund){s.sund=1;sund(s)}}
 if(S.car&&s.hp!=null&&S.ships.includes(s)){if(st&&!s.inSt)ev("sturm");if(z&&!s.inIce)ev("eis");s.inSt=st?1:0;s.inIce=z?1:0}
 if(s.hp!=null){s.hp=Math.max(st?8:z?5:1,s.hp-hullWear(s,d,st,z?dd/z[2]:0))}
 // Eisberg gestreift: kostet Rumpf
 if(z&&s.hp!=null&&BERGS.some(b=>Math.hypot(b[0]-a.x,b[1]-a.y)<(b[3]?38:26))&&R()<d*.8){s.hp=Math.max(3,s.hp-.2-R()*.3);if(S.ships.includes(s)&&!(s.graze>S.t)){s.graze=S.t+3;say(`Die ${s.name} streift einen Eisberg. Der Rumpf ist beschädigt.`)}}
 if(s.dist<w.len)return false;if(s.to>=0&&s.jolly&&S.ships.includes(s)){s.vor=s.to;if(s.route){s.oldRoute=s.route;s.route=null}s.anchor=w.p[Math.max(0,w.p.length-3)];s.from=s.to;s.to=-1}else if(s.to>=0){s.at=s.from=s.to;s.sund=0;if(!S.ships.includes(s)){s.w=null;s.dist=0;return true}beenAt(s.to);if(S.pest&&s.to===S.pest.t){for(const m of members(s)){m.pest=S.t+10;m.crew=Math.max(1,m.crew-Math.ceil(m.crew*.1))}say(`In ${T[s.to][0]} wütet die Pest. Die ${s.name} verliert Leute. Zehn Tage darf sie in keinen anderen Hafen.`)}else if(s.pest>S.t){for(const m of members(s))m.pest=0;ev("pestbruch",s.to);fame(s.to,-8);say(`Die ${s.name} läuft trotz Quarantäne in ${T[s.to][0]} ein! Die Leute fürchten die Pest, dein Ansehen leidet.`)}
 if(s.cast&&s.to===HOME){ev("heimgebracht",HOME,null,s.cast);fame(HOME,3);say(`Die ${s.name} bringt ${s.cast} Schiffbrüchige nach Hause. Am Kai wird geweint und gefeiert.`);s.cast=0}for(const m of members(s))if(m.prise?.f)prizeDa(m);if(s.to===20&&S.car?.tales?.runs.S06)s.crew=Math.ceil(s.crew*.9);ev("ankunft",s.to)}else s.anchor=w.p[w.p.length-1];s.w=null;s.dist=0;return true}
function renewLoot(){
 // Alte Funde draußen am Kartenrand, die noch keiner gesehen hat, kommen in erreichbares Wasser, das Gerücht zieht mit
 for(const l of S.loot)if(!l.cast&&!l.reimar&&!l.rich&&!lootSeen(l)&&(!lootOk(l.x,l.y)&&hafenWeit(l.x,l.y)>200||l.annual&&!l.ab&&!l.tip&&bahnWeit(l.x,l.y)<ABSEITS)){const q=driftSpot(true);if(q){[l.x,l.y]=q;l.ab=1;if(l.tip)l.tip=l.quest?tipAt(...q):tipGeruecht(...q)}}
 const expired=S.loot.filter(l=>!l.quest&&l.end<=S.t);
 S.loot=S.loot.filter(l=>!expired.includes(l));
 // Ein abgelaufener Fund darf umziehen, aber auch dabei gilt der globale Cooldown.
 for(const l of expired)if(driftReady(l.rich))drift(l.rich)
}
function tick(){if(S.storms.length){for(const s of S.ships)if(s.route)umfahren(s);if(!FAMX)for(const r of S.riv)umfahren(r)}for(const p of S.pir)if(sighted(p))p.report={x:p.x,y:p.y,t:nearest([p.x,p.y]),d:Math.floor(S.t)};const day=Math.floor(S.t);kaptTag();finishWork();mauerDay();shadyDay();sabDay();duellDay();dunkelDay();geleitDay();rennenDay();if(!FAMX)hausBuchDay();preisDay();suitsDue();if(!FAMX)wrecks();shortCrew();forgeDay();if(day%7===0&&!FAMX)wRestock();rentMood();lastMood();yardWork();elections();elderDay();S.tipNest=S.tipNest.filter(id=>S.nests.some(n=>n.id===id&&!n.found));loansDue();capDay();
 if(!FAMX){renewLoot();taverns();if(driftReady(true)&&R()<.012)drift(true);if(driftReady(false)&&R()<.1)drift();S.wind+=(R()-.5)*.25;
 // Andere bauen auch Schiffe: das zieht Holz, Pech, Seile und Segeltuch aus den Städten
 if(R()<.15)useUp(Math.floor(R()*T.length),shipMat(pick([0,1,2])));S.ev=S.ev.filter(e=>e.end>S.t);
 S.storms=S.storms.filter(o=>o.end>S.t);if(R()<.07&&S.storms.length<2)storm();
 S.fog=S.fog.filter(o=>o.end>S.t);if(S.fog.length<2&&R()<[.09,.03,.12,.09][season()])nebel();
 // Kirchenfenster, Beleuchtung der Kirche und Feste
 if(day%30===0)T.forEach((_,t)=>useUp(t,[[36,S.pop[t]>=5000?3:1],[34,season()===3?4:2]]))}
 // Kosten
 const L=S.led=costPlan();S.cost=fixedSum(L);
 // Löhne und Unterhalt werden einmal pro Woche fällig (Zahltag), Miete und Gehalt kommen täglich
 postGold("Miete",L.rent);postGold("Amtsgehalt",L.pay);if(L.tax)postGold("Steuern der eigenen Stadt",L.tax);
 lohnTag(day);if(day%7===0&&S.gold<S.cost)lohnHolen("all");
 if(day%7===0){
  const paid=Math.min(S.cost,S.gold);
  let rest=paid;
  for(const [key,name] of Object.entries(fixedCosts)){
   const charge=Math.min(rest,L[key]);rest-=charge;postGold(name,-charge)
  }
  for(const s of S.ships)if(s.route){
   const group=members(s);
   const portion=(total,weight)=>total*sum(group.map(weight))/(sum(S.ships.map(weight))||1);
   const wages=x=>capOf(x)?capWage(capOf(x)):0;
   const cost=portion(L.crew,x=>x.crew)+portion(L.hulls,x=>x.cap)+portion(L.htag,()=>1)+sum(group.map(wages))*L.caps/(sum(S.caps.map(c=>c.train?0:capWage(c)))||1);
   routeEntry(s,-cost*(S.cost?paid/S.cost:0),"Mannschaft")
  }
  if(paid<S.cost)S.shortPay=true
 }
 if(S.debt){S.debt=Math.round(S.debt*1.0012)}
 // Keine Schulden von selbst: Reicht das Geld nicht, bleiben Löhne aus. Matrosen laufen davon, das Ansehen leidet.
 if(S.shortPay||S.gold<0){delete S.shortPay;S.gold=0;S.unpaid=(S.unpaid||0)+1;fame(HOME,-1);let gone=0;for(const s of S.ships)if(s.crew>0&&R()<.5){s.crew--;gone++}
  if(S.unpaid===1||S.unpaid%5===0)say(`Die Kasse ist leer, die Löhne bleiben aus!${gone?` ${gone} Matrosen laufen davon.`:""} Leih dir Geld im Pfandhaus oder verkaufe etwas.`)}else S.unpaid=0
 // Städte
 T.forEach((_,t)=>{if(!FAMX){G.forEach((_,g)=>{const s=S.stock[t][g];S.stock[t][g]=Math.max(0,s+(natural(t,g)-s)*.08+(R()-.5)*.02*baseT(t,g))});
  for(const e of S.ev)if(e.t===t){const ratio=S.stock[t][e.g]/baseT(t,e.g);e.signal=e.k<1?ratio<(e.signal?.55:.5):ratio>(e.signal?1.22:1.3)}}
  settleHomes(t);if(S.arcs?.[t]){arcTag(t);if(S.arcs[t].guild)guildDay(t)}if(!FAMX){if(!isOwn(t))popDay(t);S.sail[t]=Math.min(30,S.sail[t]+(has(t,1)?.9:.4))}fame(t,S.rep[t]>0?-.004:0)});
 for(const k of kontors()){work(k);see(k.at)}if(!S.kon[HOME])see(HOME);if(S.inf.some(t=>t===HOME||S.kon[t]))S.inf=S.inf.filter(t=>t!==HOME&&!S.kon[t]);for(const t of S.inf)see(t);
 if(!FAMX&&(day%30===0||S.yard.some(a=>!a.length)))T.forEach((_,t)=>{if(day%30===0||!S.yard[t].length)stockYard(t)});
 // Türme: fertig werden, Bürgermeister der anderen Städte bauen im Spätspiel
 if(!FAMX)kasDay();
 if(!FAMX)T.forEach((_,t)=>{const w=S.tow[t];if(w.b&&day>=w.b){const by=w.by;(mayor(t)?finMsg:say)(towerDone(t));if(by!=null)famDo(by,()=>ev("turmbau",t))}
  if(!mayor(t)&&!w.b&&!otherMayor(t)&&R()<.004){const k=towNext(t);if(k!=null&&kasPay(t,TSTAGE[w.at[k]+1][1])){w.b=day+AITOWER;w.bk=k}}
  if((S.fest[t]||0)>S.t&&!isOwn(t))S.pop[t]=Math.min(25000,S.pop[t]*1.001)});
 // Überfälle ohne Ansage treffen nur fremde Städte. Zu euren kommt eine ganze Flotte, und man sieht sie kommen (wehr.js)
 if(!FAMX)flotTag();
 if(!FAMX&&S.t>540&&S.pir.length&&R()<.012){const p=pick(S.pir),t=nearest([p.x,p.y]);if(!p.flot&&p.block==null&&!hatRaub(p)&&!flotMein(t)&&Math.hypot(T[t][1]-p.x,T[t][2]-p.y)<700)assault(t,p)}
 S.ships.forEach(s=>s.at>=0&&see(s.at));
 if(!FAMX&&R()<.24)event();
 // Aufträge
 if(!FAMX)S.offers=S.offers.filter(o=>o.end>S.t&&(o.type!=="jagd"||S.pir.some(p=>p.id===o.pid))&&(o.type!=="nest"||S.nests.some(n=>n.id===o.nid)));
 grandOrder(day);
 if(!FAMX&&R()<.5){const t=Math.floor(R()*T.length);if(S.offers.filter(o=>o.t===t).length<2){const o=newOffer(t);if(o)S.offers.push(o)}}
 for(const j of[...S.jobs])if(j.type==="jagd"&&!S.pir.some(p=>p.id===j.pid)||j.type==="nest"&&!S.nests.some(n=>n.id===j.nid)){S.jobs=S.jobs.filter(x=>x!==j);say(`Auftrag hinfällig: ${jobText(j)}. Das hat schon jemand anderes erledigt.`);karte(0,"Auftrag hinfällig",`${jobText(j)}. Das hat schon jemand anderes erledigt.`,0,"",jobInfo(j))}
  else if(j.due<S.t){S.jobs=S.jobs.filter(x=>x!==j);fame(j.t,-5);say(`Auftrag verfehlt: ${jobText(j)}. Dein Ansehen in ${T[j.t][0]} leidet.`);karte(0,"Zeit abgelaufen",`${jobText(j)}. Dein Ansehen in ${T[j.t][0]} leidet.`,0,"",jobInfo(j))}
 // Piraten (pirOn) kommen erst ab dem vierten Monat und wenn du Krämer bist. In der Karriere erst ab der Übungsaufgabe in Kapitel 6 (S.car.pir = Starttag)
 const p0=pirOn();
 // Vorher kreuzen schon bis zu drei vorsichtige Piraten: die ersten 30 Tage greifen sie nicht an, danach nur jedes zweite Mal
 if(!p0&&!FAMX&&S.t>20&&S.pir.length<3&&R()<.03){const p=spawnPirate();if(p)p.shy=S.t+30}
 if(p0&&!FAMX){if(S.nests.filter(n=>!n.gv&&!n.lager).length<nestWant()&&R()<.05)newNest();
  const most=Math.min(3,1+Math.floor((S.t-p0)/360)+Math.floor(S.rank/4));if(S.pir.filter(p=>!p.flot).length<most&&S.t>=(S.calm||0)&&R()<.015*dif("pir")*(lawOn("flotte")?.5:1))spawnPirate()}
 if(!FAMX&&day%30===0)for(const h of S.houses)if(houseRep(h)<50)h.rep=Math.min(50,houseRep(h)+1);// Ruf erholt sich von Gerüchten
 if(!FAMX)houseWachs();
 S.hist.push([day,Math.round(worth())]);if(S.hist.length>240)S.hist.shift();boxDay(day);checkRank();yearDay();honDay();bitDay();linDay();ownDay();gvDay();maDay();if(lagerSoll())lagerAuf();if(!FAMX){legendDay();houseUpDay();zwDay()}warDay();echoDay();famDay();if(S.fear)S.fear=Math.max(0,S.fear-.03);unsealLetters(S);taleDay();if(!FAMX)fairDay();monoDay();blockDay();if(!FAMX)hungerDay();pestDay();houseDay();if(!FAMX){htagDay();trafficDay()}xDay();xPostDay()}
// Zeit vorrücken; liefert Meldungen, auf die der Spieler reagieren muss: {s} wartet auf Befehl, {s,p} Piratenbegegnung
function advance(d){const day=Math.floor(S.t),out=[];S.t+=d;
 for(const s of[...S.ships])if(moving(s)&&!s.fight&&!s.folg&&!(s.lead&&S.ships.some(x=>x.id===s.lead))){const end=move(s,d),got=end&&s.at<0&&salvage(s);if(!end)continue;if(s.at<0){if(s.chase)continue;findLogbook(s);if(!got)say(s.vor!=null?`Die ${s.name} liegt unter schwarzer Flagge vor ${T[s.vor][0]}.`:`Die ${s.name} liegt auf See vor Anker.`);out.push({s});continue}
  see(s.at);for(const j of[...S.jobs])if((j.type==="brief"||j.type==="gast")&&j.ship===s.id&&j.to===s.at)done(j);
  for(const v of members(s))arriveCaptain(v,s.at);
  if(s.route&&s.route.stops[s.route.i].t===s.at)doStop(s);else if(s.route){if(routeTief(s))depart(s,s.route.stops[s.route.i].t)}else{say(`Die ${s.name} ist in ${T[s.at][0]} angekommen.`);out.push({s})}}
 // Der Köder: Das Geleit folgt dem Frachter mit Abstand (geleit.js)
 koederFahrt(d,out);
 // Konvoi: Folgeschiffe übernehmen Lage und Kurs des Führungsschiffs
 for(const f of S.ships)if(f.lead){const L=S.ships.find(x=>x.id===f.lead);if(!L){f.lead=null;continue}if(moving(L)){const q=here(L),st=inStorm(...q)&&!safe(...q);f.hp=Math.max(st?Math.min(f.hp,8):1,f.hp-hullWear(f,d,st,0))}Object.assign(f,{at:L.at,from:L.from,to:L.to,w:L.w,anchor:L.anchor,dist:L.dist})}
 truheStep(out);
 if(!FAMX){for(const r of S.riv)if(!r.fight&&(r.at>=0||move(r,d*.6*rivTempo(r))))rival(r);
 for(const o of S.storms){o.x+=Math.cos(S.wind)*STZUG*d;o.y+=Math.sin(S.wind)*STZUG*d}for(const o of S.fog){o.x+=Math.cos(S.wind)*8*d;o.y+=Math.sin(S.wind)*8*d}}
 for(const p of[...S.pir]){if(p.fight||p.koe)continue;if(!FAMX){pirMove(p,d);if(p.cool>S.t||p.flot)continue;
  // Nach einem Händler sind sie eine Weile satt (p.satt) und lassen andere Händler ziehen. Auf deine Schiffe achten sie schon nach ein bis drei Tagen wieder
  if(!p.mend&&(p.satt||0)<=S.t){const Z=reizL();for(const r of S.riv){const z=Z[r.house||0]||0;if(r.at<0&&r.n&&!r.fight&&(r.flieh||0)<=S.t&&pirTraut(p,r,z)){const q=here(r);if(Math.hypot(q[0]-p.x,q[1]-p.y)<30&&!nearPort(...q,PIRRUHE)){
   if(R()<rivFlucht(r)*(1-.45*z)){r.flieh=S.t+12-6*z;p.satt=S.t+2;p.cool=S.t+1;break}const h=S.houses[r.house||0]||pick(S.houses),a=pstr(p),b=rivWehr(r);
   // Gut bewaffnete Händler wehren sich: Beide bekommen etwas ab, die Ladung bleibt an Bord
   if(R()<b/(b+a*1.6)){p.hp=Math.max(30,p.hp-6-R()*14);hurtRival(r,5+R()*12);r.flieh=S.t+12;p.satt=S.t+6;p.cool=S.t+2;if(R()<.25)say(`Ein Händler von ${h.n} hat ${p.name} abgewehrt.`);break}
   const bw=rivWaren(r).sort((x,y)=>y[1]*G[y[0]][1]-x[1]*G[x[0]][1])[0];if(!p.ware||p.ware[1]*G[p.ware[0]][1]<bw[1]*G[bw[0]][1])p.ware=[bw[0],bw[1]];rivLeer(r);p.satt=S.t+10;p.cool=S.t+3;h.w=Math.round(h.w*.985);h.ueb=[...(h.ueb||[]).filter(d=>d>S.t-360),Math.floor(S.t)];if(R()<.08+(r.dmg||0)*.005){sinkRival(r);if(R()<.5)say(`${p.name} hat ein Schiff von ${h.n} versenkt.`)}else{hurtRival(r,20+R()*40);if(R()<.4)say(`${p.name} hat ein Schiff von ${h.n} geplündert.`)}break}}}}}
  if(p.cool>S.t||p.flot)continue;for(const s of S.ships){if(s.at>=0||s.lead||s.fight||s.prise?.f||!S.pir.includes(p))continue;const q=here(s);if(Math.hypot(q[0]-p.x,q[1]-p.y)<30){const val=sum(members(s).map(m=>sum(m.hold.map((h,g)=>h*G[g][1]))));if(p.shy&&(S.t<p.shy||R()<.5)||p.mend||val<1500&&!p.war&&!p.rache||!p.war&&!p.rache&&(S.fear||0)>=60&&R()<.5||nearPort(...q,PIRRUHE)||strength(s)>pstr(p)*1.3||R()>(.15+.25*Math.min(1,val/8000))*dif("pir")*(safe(...q)?.5:1)){p.cool=S.t+6;break}p.cool=S.t+6;ev("ueberfall");out.push({s,p});break}}}
 for(const n of S.nests)for(const s of S.ships){if(s.at>=0||s.lead||s.fight)continue;const q=here(s),l=Math.hypot(q[0]-n.x,q[1]-n.y);
  if(!n.found&&l<NESTSEE){n.found=true;if(!n.lager)ev("versteckgefunden");say(n.lager?`Die ${s.name} hat ein Räuberlager entdeckt: ${n.name}! Zwei Boote und eine Schanze, mit zwei bewaffneten Schiffen ist das zu schaffen.`:`Die ${s.name} hat ein Piratenversteck entdeckt: ${n.name}! Schick ein starkes Schiff hin, um es auszuheben.`)}
  if(n.found&&l<70&&!moving(s)&&!s.route&&n.cool<=S.t){n.cool=S.t+3;out.push({s,n})}}
 chaseStep(out);
 for(const l of S.loot)if(lootInSight(l)){if(l.lastSeen==null)say("Treibgut bei "+T[nearest([l.x,l.y])][0]+" entdeckt und auf der Karte markiert.");l.lastSeen=S.t}
 if(Math.floor(S.t)>day)tick();return out}
// Verfolgen: das Schiff segelt einem Piraten oder Händler hinterher, bis es ihn stellt oder nach 10 Tagen aufgibt
const CHASEDAYS=10;
const chaseFoe=c=>c.k==="p"?S.pir.find(x=>x.id===c.id):c.id!=null?S.riv.find(x=>x.id===c.id):S.riv[c.ri];
// Wie sich zwei auf der Seekarte treffen: [Peilung von s zum Gegner, sein Kurs]. frontal: 1 = er kommt genau auf dich zu, -1 = du kommst von hinten
function treffKurs(s,o){const q=here(s),pir=o.x!=null&&o.at==null,p=pir?[o.x,o.y]:here(o),f=pir?o.ang:!o.anchor&&o.w?along(wayOf(o),o.dist).ang:null,b=Math.hypot(p[0]-q[0],p[1]-q[1])>4?Math.atan2(p[1]-q[1],p[0]-q[0]):s.w?along(wayOf(s),s.dist).ang:0;return[b,f??b]}
const frontal=k=>k?-Math.cos(k[1]-k[0]):0,kursTx=k=>{const v=frontal(k);return v>.5?"Du kommst frontal, der Gegner muss erst wenden.":v<-.5?"Du kommst von hinten, der Gegner fährt schon vor dir weg.":"Du kommst von der Seite, der Gegner muss sich noch drehen."};
function chase(s,k,o){if(s.work)return;if(s.route)s.oldRoute=s.route;s.route=null;s.chase={k,id:o.id,ri:k==="r"?S.riv.indexOf(o):-1,until:S.t+CHASEDAYS,at:null};chaseAim(s,o)}
function chaseAim(s,o){const q=o.x!=null&&o.at==null?[o.x,o.y]:here(o);s.chase.at=q;order(s,{p:q})}
function chaseStep(out){for(const s of S.ships){const c=s.chase;if(!c)continue;const o=chaseFoe(c);
  if(!o||(c.k==="r"&&o.at>=0)){s.chase=null;say(`Die ${s.name} hat ihr Ziel verloren und bricht die Verfolgung ab.`);continue}
  if(S.t>c.until){s.chase=null;halt(s);say(`Die ${s.name} gibt die Jagd nach ${CHASEDAYS} Tagen auf.`);out.push({s,gaveUp:1});continue}
  const q=here(s),p=c.k==="p"?[o.x,o.y]:here(o),d=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(d<34){const kurs=treffKurs(s,o);s.chase=null;halt(s);if(c.k==="p"){o.cool=S.t+3;out.push({s,p:o,mine:1,kurs})}else{o.cool=S.t+2;out.push({s,r:o,mine:1,kurs})}continue}
  if(!c.at||Math.hypot(c.at[0]-p[0],c.at[1]-p[1])>18||!moving(s))chaseAim(s,o)}}

// Ehrentafel und Jahreschronik: Lebenszähler S.tot (mit Stadt k@t), Jahreszähler S.yr.c, Ehren S.hon (id → Tag), Rückblicke S.chron
const YRK=["verkauf","gewinn","ankunft","sieg","kapern","versteck","treibgut","auftrag","haus","betrieb","stiftung","produziert","meisterwerk","flucht","ueberfall"];
const yrNew=()=>({y:year(S.t||0),w0:null,c:{},best:null});
function yrEv(k,t,g,n){if(!YRK.includes(k)||!S.tot)return;S.tot[k]=(S.tot[k]||0)+n;if(t!=null&&t>=0)S.tot[k+"@"+t]=(S.tot[k+"@"+t]||0)+n;const y=S.yr;if(!y)return;y.c[k]=(y.c[k]||0)+n;if(k==="verkauf"&&g!=null)S.tot[k+"#"+g]=(S.tot[k+"#"+g]||0)+n;if(k==="verkauf"&&g!=null)y.c[k+"#"+g]=(y.c[k+"#"+g]||0)+n;if(k==="gewinn"&&(!y.best||n>y.best[0]))y.best=[n,t,g]}
const tot=k=>S.tot?.[k]||0;
// Die größten Einnahmeposten eines Jahres, nach Abzug ihrer Ausgaben
const jahrTop=q=>Object.entries(q||{}).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>[k,Math.round(v)]);
// Platz unter den Handelshäusern (1 = reichstes)
const housePlace=()=>1+S.houses.filter(h=>h.w>worth()).length;
// Jahreswechsel: Rückblick anlegen, die Oberfläche zeigt ihn einmal (S.yrShow)
function yearDay(){const y=year(S.t);if(!S.yr)S.yr=yrNew();S.yr.w0??=Math.round(worth());if(S.yr.y===y)return;const o=S.yr,w1=Math.round(worth());
 S.chron.unshift({y:o.y,w0:o.w0,w1,c:o.c,q:jahrTop(o.q),best:o.best,place:housePlace(),rank:S.rank,ships:S.ships.length,kon:kontors().length,hon:Object.values(S.hon).filter(d=>year(d-1)===o.y).length});if(S.chron.length>40)S.chron.pop();
 S.yr=yrNew()}
// Die Ehren: id, Name, wofür, Prüfung
const ICYALL=()=>ICY.every(t=>tot("ankunft@"+t)>0),PORTS=()=>T.filter((_,t)=>t<T0&&tot("ankunft@"+t)>0).length;
const HON=[
 ["h01","Erste Taler","1.000 Taler mit Verkäufen eingenommen",()=>tot("gewinn")>=1e3],
 ["h02","Krämerseele","10.000 Taler eingenommen",()=>tot("gewinn")>=1e4],
 ["h03","Goldene Hand","100.000 Taler eingenommen",()=>tot("gewinn")>=1e5],
 ["h04","Hansegeld","eine Million Taler eingenommen",()=>tot("gewinn")>=1e6],
 ["h05","Ein Anfang","Vermögen 10.000 Taler",()=>worth()>=1e4],
 ["h06","Wohlhabend","Vermögen 100.000 Taler",()=>worth()>=1e5],
 ["h07","Reich wie ein Fürst","Vermögen 500.000 Taler",()=>worth()>=5e5],
 ["h08","Millionär","Vermögen eine Million Taler",()=>worth()>=1e6],
 ["h09","Leinen los","10 Häfen angelaufen",()=>tot("ankunft")>=10],
 ["h10","Seefahrer","100 Mal angelegt",()=>tot("ankunft")>=100],
 ["h11","Alter Salzbart","500 Mal angelegt",()=>tot("ankunft")>=500],
 ["h12","Halbe See","12 verschiedene Häfen besucht",()=>PORTS()>=12],
 ["h13","Weltenbummler","alle 24 Häfen besucht",()=>PORTS()>=T0],
 ["h14","Eisfahrer","alle eisigen Städte besucht",ICYALL],
 ["h15","Kleine Flotte","3 Schiffe",()=>S.ships.length>=3],
 ["h16","Reederei","8 Schiffe",()=>S.ships.length>=8],
 ["h17","Herr der Flotte","15 Schiffe",()=>S.ships.length>=15],
 ["h18","Eigenes Dach","das erste Kontor",()=>kontors().length>=1],
 ["h19","Kontore an jeder Küste","5 Kontore",()=>kontors().length>=5],
 ["h20","Feuertaufe","das erste Gefecht gewonnen",()=>tot("sieg")>=1],
 ["h21","Piratenschreck","10 Gefechte gewonnen",()=>tot("sieg")>=10],
 ["h22","Geißel der Piraten","50 Gefechte gewonnen",()=>tot("sieg")>=50],
 ["h23","Nestausheber","ein Piratenversteck ausgehoben",()=>tot("versteck")>=1],
 ["h24","Saubere See","5 Verstecke ausgehoben",()=>tot("versteck")>=5],
 ["h25","Strandgutsammler","10 Mal Treibgut geborgen",()=>tot("treibgut")>=10],
 ["h26","Bürgermeister","ein Bürgermeisteramt",()=>(S.mayor||[]).length>=1],
 ["h27","Drei Rathäuser","3 Ämter zugleich",()=>(S.mayor||[]).length>=3],
 ["h28","Eldermann der Hanse","zum Eldermann gewählt",()=>!!S.elder?.me],
 ["h29","Ratsherr","Rang Ratsherr",()=>S.rank>=5],
 ["h30","Bundesvogt","Rang Bundesvogt",()=>S.rank>=7],
 ["h31","Liebling der Heimat","Ansehen 80 in der Heimatstadt",()=>S.rep[HOME]>=80],
 ["h32","Bekannt an allen Küsten","Ansehen 50 in 12 Städten",()=>S.rep.filter(r=>r>=50).length>=12],
 ["h33","Prachtschiff","ein Schiff mit Güte 150",()=>S.ships.some(s=>grade(s)>=150)],
 ["h34","Meisterstück","ein Schiff mit Güte 170",()=>S.ships.some(s=>grade(s)>=170)],
 ["h35","Bauherr","5 Häuser oder Betriebe gebaut",()=>tot("haus")+tot("betrieb")>=5],
 ["h36","Stifter","3 Stiftungen",()=>tot("stiftung")>=3],
 ["h37","Werkmeister","1.000 Fass selbst hergestellt",()=>tot("produziert")>=1e3],
 ["h38","Veredler","3 Meisterwerke gelungen",()=>tot("meisterwerk")>=3],
 ["h39","Verlässlich","25 Aufträge erfüllt",()=>tot("auftrag")>=25],
 ["h40","Erster unter den Häusern","reicher als jedes Handelshaus",()=>housePlace()===1&&S.t>30],
 ["h41","Freibeuter","ein Schiff gekapert",()=>tot("kapern")>=1],
 ["h42","Kriegsholk","einen Kriegsholk in der Flotte",()=>S.ships.some(s=>s.k===10)],
 ["h43","Alter Hase","fünf Jahre gehandelt",()=>S.t>=1800],
 ["h44","Lehrbrief","alle Lernkapitel der Karriere",()=>typeof carBrief==="function"&&carBrief()],
 ["h45","Zwei Millionen","Vermögen zwei Millionen Taler",()=>worth()>=2e6],
 ["h46","Fünf Millionen","Vermögen fünf Millionen Taler",()=>worth()>=5e6],
 ["h47","Zehn Millionen","Vermögen zehn Millionen Taler",()=>worth()>=1e7],
 ["h48","Herr der Ostsee","Rang Herr der Ostsee",()=>S.rank>=8],
 ["h49","Fürst der Kaufleute","Rang Fürst der Kaufleute",()=>S.rank>=9],
 ["h50","Erster der Hanse","der höchste Rang",()=>S.rank>=10],
 ["h51","Prachtprise","ein Prachtschiff (Güte ab 140) erbeutet",()=>(S.leg?.fine||0)>0],
 ["h52","Legende gekapert","eine Legende der See geentert",()=>(S.leg?.won||0)>0],
 ["h53","Sieger im Handelskrieg","einen Handelskrieg gewonnen",()=>(S.warWon||0)>0],
 ["h54","Ein Haus gegründet","in ein Handelshaus geheiratet",()=>!!S.fam?.spouse],
 ["h55","Das Haus besteht","das Handelshaus an ein Kind übergeben",()=>(S.fam?.gen||1)>1],
 ["h56","Über den Rand der Karte","einen Ort in Übersee betreten",()=>(S.exp?.visited?.length||0)>0],
 ["h57","Kartenzeichner","10 Orte in Übersee betreten",()=>(S.exp?.visited?.length||0)>=10],
 ["h58","Der Seeweg nach Indien","Goa, Kalikut oder Colombo betreten",()=>[25,26,27].some(p=>S.exp?.visited?.includes(p))],
 ["h59","Herr der Niederlassungen","5 Niederlassungen gleichzeitig",()=>Object.keys(S.exp?.posts||{}).length>=5],
 ["h60","Die ganze Welt gesehen","jeden Ort in Übersee betreten",()=>(S.exp?.visited?.length||0)>=XPL.length],
 ["h61","Stadtgründer","eine eigene Stadt gegründet",()=>ownMine().length>0],
 ["h62","Perle der See","eine eigene Stadt ganz ausgebaut",()=>ownMine().some(t=>own(t).st>=5)],
 ["h63","Geisterjäger","ein Geisterschiff erlöst",()=>(S.geist?.n||0)>0]];
/* Ehrenaufgaben ab Rang Ratsherr: Titel, wofür, Prüfung, Grundlohn, Fortschritt [ist, soll, Wort]. Sie zählen erst, wenn man sie annimmt
   (S.hona: id → {d Tag, b Zählerstand, u Überfälle, p schon vorher erfüllt}), höchstens HONAMAX zugleich. Geld etwa 3 % vom Vermögen (honaLohn). */
const HONAMAX=3,HONJ=360,honaAn=id=>S.hona?.[id],honaZ=()=>({produziert:tot("produziert"),pelz:tot("verkauf#14")+tot("verkauf#26")}),honaTage=id=>Math.max(0,Math.floor(S.t)-(honaAn(id)?.d??Math.floor(S.t)));
const anyBiz=g=>kontors().some(k=>k.biz[g]>0),honaPlus=(id,k)=>honaAn(id)?honaZ()[k]-(honaAn(id).b[k]||0):0;
const HONA=[
 ["e01","Herr der Flotte","18 Schiffe in der Flotte",()=>S.ships.length>=18,15000,()=>[S.ships.length,18,"Schiffe"]],
 ["e02","Böttcherkönig","10.000 Fass in 360 Tagen hergestellt",()=>honaPlus("e02","produziert")>=1e4,12500,()=>[honaPlus("e02","produziert"),1e4,"Fass",1]],
 ["e03","Speicherfürst","5 Kontore mit Verwalter, jedes Lager zu 80 % voll",()=>kontors().filter(k=>k.mgr.some(m=>m&&m[0])&&load(k)>=k.cap*.8).length>=5,10000,()=>[kontors().filter(k=>k.mgr.some(m=>m&&m[0])&&load(k)>=k.cap*.8).length,5,"Kontore"]],
 ["e04","Die ganze Kette","eigene Betriebe für Tuch und dazu Kleidung oder Pelzmäntel",()=>anyBiz(6)&&(anyBiz(25)||anyBiz(26)),12500],
 ["e05","Festungsbauer","zwei Städte mit Turmstufe 5",()=>T.filter((_,t)=>(S.tow[t]?.lv||0)>=5).length>=2,20000,()=>[T.filter((_,t)=>(S.tow[t]?.lv||0)>=5).length,2,"Städte"]],
 ["e06","Hansegeleit","ein Konvoi aus 6 Schiffen",()=>S.ships.some(s=>!s.lead&&flock(s).length>=5),15000,()=>[Math.max(0,...S.ships.filter(s=>!s.lead).map(s=>flock(s).length+1)),6,"Schiffe"]],
 ["e07","Kontore überall","Kontore in 10 Städten",()=>kontors().length>=10,10000,()=>[kontors().length,10,"Städte"]],
 ["e08","Friedensjahr","360 Tage am Stück ohne Piratenüberfall, mit mindestens 3 Schiffen",()=>!!honaAn("e08")&&honaTage("e08")>=HONJ,15000,()=>[honaTage("e08"),HONJ,"Tagen"]],
 ["e09","Vierfacher Bürgermeister","4 Ämter zugleich",()=>(S.mayor||[]).length>=4,20000,()=>[(S.mayor||[]).length,4,"Ämter"]],
 ["e10","Unerreicht","doppelt so reich wie jedes Handelshaus",()=>S.houses.every(h=>worth()>=2*h.w),25000],
 ["e11","Kapitänsschule","3 Kapitäne mit 5 Sternen in einem Wert",()=>S.caps.filter(c=>c.sk.some((_,i)=>stars(c,i)>=5)).length>=3,12500,()=>[S.caps.filter(c=>c.sk.some((_,i)=>stars(c,i)>=5)).length,3,"Kapitäne"]],
 ["e12","Prachtflotte","5 Schiffe mit Güte 170",()=>S.ships.filter(s=>grade(s)>=170).length>=5,20000,()=>[S.ships.filter(s=>grade(s)>=170).length,5,"Schiffe"]],
 ["e13","Stadtbaumeister","eine Stadt dreimal erweitert",()=>T.some((_,t)=>(S.wide[t]||0)>=3),12500],
 ["e14","Stifter des Bundes","Stiftungen in 10 Städten",()=>T.filter((_,t)=>stifter(t)).length>=10,17500,()=>[T.filter((_,t)=>stifter(t)).length,10,"Städte"]],
 ["e15","Pelzfürst","2.000 Pelze oder Pelzmäntel in 360 Tagen verkauft",()=>honaPlus("e15","pelz")>=2000,15000,()=>[honaPlus("e15","pelz"),2000,"verkauft",1]],
 ["e16","Freund aller Städte","Ansehen 80 in allen Städten",()=>S.rep.slice(0,T0).every(r=>r>=80),30000,()=>[S.rep.slice(0,T0).filter(r=>r>=80).length,T0,"Städte"]]];
const honaOpen=()=>S.rank>=5;
// Was ohne Annehmen nebenbei erledigt wird (Aufgaben der Jahreszeit, beim Annehmen schon erfüllte Ehrenaufgaben), bringt nur diesen Anteil vom Lohn
const PASSIV=.2,passivLohn=g=>Math.round(g*PASSIV/10)*10,honaLohn=pay=>Math.round(Math.max(pay*.2,rechenwert()*.03*pay/15000)/100)*100;
function honaNimm(id){const h=HONA.find(h=>h[0]===id);if(!h||!honaOpen()||S.hon[id])return"";S.hona??={};if(S.hona[id])return"";if(Object.keys(S.hona).length>=HONAMAX)return`Höchstens ${HONAMAX} Ehrenaufgaben zugleich. Leg erst eine weg.`;
 S.hona[id]={d:Math.floor(S.t),b:honaZ(),u:tot("ueberfall")};if(h[3]())S.hona[id].p=1;return`„${h[1]}“ angenommen.`}
function honaWeg(id){if(!S.hona?.[id])return false;delete S.hona[id];return true}
// Fristen: das Friedensjahr beginnt nach einem Überfall von vorn, Jahresmengen zählen je 360 Tage neu
function honaLauf(){const d=Math.floor(S.t),e=S.hona||{},f=e.e08;if(f&&(f.u!==tot("ueberfall")||S.ships.length<3)){if(d-f.d>=30&&f.u!==tot("ueberfall"))say("Ehrenaufgabe „Friedensjahr“: Ein Überfall! Die 360 Tage beginnen von vorn.");f.u=tot("ueberfall");f.d=d}
 for(const id of["e02","e15"]){const x=e[id];if(x&&d-x.d>=HONJ&&!HONA.find(h=>h[0]===id)[3]()){x.d=d;x.b=honaZ();say(`Ehrenaufgabe „${HONA.find(h=>h[0]===id)[1]}“: Das Jahr ist um, die Menge zählt neu.`)}}}
// Täglich prüfen, neue Ehren melden (der Text beginnt mit „Ehrentafel“, die Oberfläche blendet das oben ein)
function honDay(){if(!S.hon)return;const quiet=!S.honOk;S.honOk=1;for(const[id,ti,tx,ok]of HON)if(!S.hon[id]&&ok()){S.hon[id]=Math.floor(S.t)+1;if(!quiet)say(`Ehrentafel: „${ti}“ (${tx}).`)}
 if(!honaOpen())return;if(!S.honaHi){S.honaHi=1;if(HONA.some(h=>!S.hon[h[0]]))say("Ratsherren können Ehrenaufgaben annehmen: Kontorbuch, Chronik. Sie zählen erst ab dem Annehmen.")}honaLauf();
 for(const[id,ti,tx,ok,pay]of HONA)if(!S.hon[id]&&honaAn(id)&&ok()){const g=S.hona[id].p?passivLohn(honaLohn(pay)):honaLohn(pay);delete S.hona[id];S.hon[id]=Math.floor(S.t)+1;postGold("Ehrungen",g,`Ehrenaufgabe „${ti}“`);S.jokers=(S.jokers||0)+1;ev("ehrenaufgabe");finMsg(`Ehrentafel: Ehrenaufgabe „${ti}“ geschafft (${tx}). Ehrentitel, ${f0(g)} Taler und ein Meisterbrief.`)}}

/* Bitten der Städte und Jahreszeit-Aufgaben (ohne Karriere spielbar). S.bit: off {Stadt: Angebot}, act [laufende], nx {Stadt: Tag}, sn Jahreszeit
   Ziel: {k Zähler oder Liste, ts Städte, gs Waren, x Menge, l Text, c erreicht}; k "hold": Ware im eigenen Kontor der Stadt, k "worth": Vermögen */
const BITMAX=3,bitN=(b)=>Math.max(5,Math.round(b*(1+S.rank/2)/5)*5);
const bitG=(k,t,gs,x,l)=>({k,ts:t==null?null:[].concat(t),gs:gs==null?null:[].concat(gs),x,l,c:0});
const bitV=(t,g,n)=>bitG("verkauf",t,g,n,`${G[g][0]} nach ${T[t][0]} bringen`);
const bitNeed=t=>pick(T[t][4]),bitFar=t=>pick(T.map((_,i)=>i).filter(i=>i!==t&&Math.hypot(T[i][1]-T[t][1],T[i][2]-T[t][2])>300));
// Eine Bitte, wechselnder Bau: Name, Bittsteller, Text, [Ware, Anteil], Tage, Verdienste, Ansehen
const BAUST=[
 ["Die neue Kirche","Baumeister","Ein Turm, den man vom Meer aus sieht.",[[10,1],[22,1],[1,1]],60,8,2],
 ["Die Esse der Zunft","Schmiedemeister","Ohne Erz und Holz steht die Esse.",[[20,1],[1,1]],40,4,2],
 ["Seile für den Hafen","Hafenmeister","Die Kräne brauchen Seile, die Boote Hanf.",[[24,1],[16,1]],40,4,2],
 ["Die neue Glocke","Glockengießer","Eine Glocke, die man bis aufs Meer hört.",[[20,2],[1,1]],50,4,5],
 ["Leuchtfeuer ohne Pech","Turmwärter","Ohne Pech kein Feuer, ohne Feuer kein Hafen.",[[17,.8],[16,.8]],35,4,5],
 ["Der Tretkran","Bürgermeister","Wir bauen einen Kran. Fehlt nur das Holz.",[[1,2.5],[5,.7]],50,4,5],
 ["Salz für die Packerei","Heringspacker","Die Schwärme sind da, aber das Salz ist aus.",[[3,2.7]],25,4,2]];
// Vorlagen: Name, Bittsteller, Text, Ziele und Lohn für Stadt t (Tage, Zusatz-Lohn), Bedingung
const BIT=[
 ["Eilige Lieferung","Marktvogt","Morgen ist Markttag, und uns fehlt Ware.",t=>{const g=bitNeed(t);return{go:[bitV(t,g,bitN(30))],d:25}}],
 ["Nach dem Feuer","Zimmermeister","Die halbe Gasse ist abgebrannt.",t=>{const n=bitN(20);return{go:[bitV(t,1,n),bitV(t,10,n)],d:40,mer:10}},t=>S.ev.some(e=>e.t===t&&e.g===10)],
 ["Das große Fest","Wirtin","Die Stadt feiert, und meine Fässer sind leer.",t=>{const n=bitN(10);return{go:[bitV(t,4,n),bitV(t,13,n),bitV(t,18,n)],d:20,rep:3}},t=>S.ev.some(e=>e.t===t&&e.g===13)],
 ["Korn für die Armen","Pfarrer","Im Winter wird das Brot teuer. Für die Armen reicht schon ein kleiner Wagen Korn.",t=>({go:[bitV(t,0,bitN(20))],d:45,mer:6,rep:4}),t=>ICY.includes(t)||season()===3],
 ["Baustelle der Stadt","Baumeister","Hier wird gebaut, und es fehlt an allem.",t=>{const[ti,who,tx,gs,d,mer,rep]=pick(BAUST),n=bitN(15);return{ti,who,tx,go:gs.map(([g,k])=>bitV(t,g,Math.max(5,Math.round(n*k/5)*5))),d,mer,rep}}],
 ["Gemeinsam sicher","Kaufmannsgilde","Allein traut sich keiner mehr hinaus. Kommt im Geleit.",t=>{const g=bitNeed(t);return{go:[bitG("konvoi",null,null,1,"Einen Konvoi bilden"),bitV(t,g,bitN(25))],d:40}}],
 ["Der Spendenaufruf","Spitalmeisterin","Jeder Taler rettet ein Bett.",t=>{const x=500*(S.rank+1);return{go:[bitG("spende",t,null,x,`${f0(x)} Taler in ${T[t][0]} spenden`)],d:40,mer:8,cash:0}}],
 ["Geld für die Kleinen","Pfandleiher","Mir fehlt das Kapital. Leih du den Leuten, ich sag dir, wer ehrlich ist.",t=>({go:[bitG("verleihen",t,null,2,`Zwei Kredite im Pfandhaus von ${T[t][0]}`)],d:50,mer:5})],
 ["Seenot","Hafenmeister","Ein Fischerboot hat Ladung verloren. Die Fässer treiben vor der Stadt.",t=>({go:[bitG("treibgut",null,null,1,"Treibgut vor der Stadt bergen")],d:30,rep:6,on:"loot"})],
 ["Piratenplage","Fischerzunft","Seit Wochen lauert einer vor unserer Bucht.",t=>({go:[bitG("sieg",null,null,2,"Gefechte gegen Piraten gewinnen")],d:60,mer:8})],
 ["Das Nest vor der Tür","Hauptmann der Wache","Wir wissen ungefähr, wo sie hausen.",t=>S.rank>=3?{go:[bitG("versteck",null,null,1,"Ein Piratenversteck ausheben")],d:90,mer:10,joker:1}:{ti:"Räuber in der Bucht",tx:"Zwei Boote und eine Schanze aus Treibholz. Jede Woche fehlt uns ein Netz, und keiner traut sich hin.",go:[bitG("lager",null,null,1,"Ein Räuberlager ausheben")],d:90,mer:8,on:"lager"},()=>S.rank>=2],
 ["Das erste Schiff","Hafenmeister","Wer nach dem Eis zuerst kommt, wird gefeiert.",t=>({go:[bitG("ankunft",t,null,1,`In ${T[t][0]} anlegen`)],d:20,rep:8}),t=>ICY.includes(t)&&season()===0],
 ["Gewürze!","Apotheker","Mein Pfeffer ist aus, und die Fürstin hat Fieber.",t=>({go:[bitV(t,19,bitN(10))],d:25,x:2})],
 ["Hochzeit im Rathaus","Brautvater","Meine Tochter heiratet. Es soll an nichts fehlen.",t=>{const n=bitN(8);return{go:[bitV(t,13,n),bitV(t,6,n),bitV(t,28,Math.max(5,n/2))],d:35,rep:6}}],
 ["Die Seuche","Spitalmeisterin","Das Fieber geht um. Honig, Met und warme Kleidung.",t=>{const n=bitN(10);return{go:[bitV(t,9,n),bitV(t,29,n),bitV(t,25,n)],d:35,mer:10}}],
 ["Neue Siedler","Schultheiß","Bringt Werkzeug und Korn, dann kommen die Leute.",t=>{const n=bitN(12);return{go:[bitV(t,0,n),bitV(t,1,n),bitV(t,15,n)],d:50,rep:5,pop:.03}},t=>T[t][5]<4000],
 ["Vorrat für die Messe","Messevogt","Bald ist Messe. Wer dann Ware im Lager hat, verdient.",t=>{const g=pick(T[t][3]);return{go:[bitG("hold",t,g,bitN(40),`${G[g][0]} im eigenen Kontor in ${T[t][0]} lagern`)],d:30,rep:3}},t=>!!S.kon[t]],
 ["Die Wette in der Schenke","Seebär","Du schaffst es nie in zwölf Tagen hierher zurück!",t=>{const o=bitFar(t);return{go:[bitG("ankunft",o,null,1,`In ${T[o][0]} anlegen`),bitG("ankunft",t,null,1,`Zurück in ${T[t][0]}`)],d:24,x:1.5}}],
 // Kleine Bitten für nebenbei, vor allem rund um feste Routen (nur hinten anhängen)
 ["Die feste Linie","Marktvogt","Mal kommt wochenlang keiner, dann kommen alle auf einmal. Lass ein Schiff regelmäßig bei uns anlegen.",t=>({go:[bitG("routenhalt",t,null,4,`Mit einer festen Route in ${T[t][0]} halten`)],d:120,rep:6,mer:8}),()=>bitRoute()],
 ["Zwei Häfen, ein Handel","Ratsschreiber","Wir haben, was denen fehlt, und die haben, was uns fehlt. Bring beides zusammen.",t=>{const o=bitNear(t),a=T[t][3].filter(g=>!T[o][3].includes(g)),n=bitN(25);return{go:[bitV(o,a.length?pick(a):pick(T[t][3]),n),bitV(t,bitNeed(t),n)],d:60,rep:4}}],
 ["Einladungen zur Tafel","Bürgermeister","Drei Städte, drei Briefe, ein Festmahl. Du kommst doch ohnehin vorbei.",t=>{const c=[];while(c.length<3){const o=bitNear(t,14);if(!c.includes(o))c.push(o)}return{go:c.map(o=>bitG("ankunft",o,null,1,`In ${T[o][0]} anlegen`)),d:60,rep:5}}],
 ["Das junge Talent","Kapitänswitwe","Mein Junge fährt gut, aber rechnen kann er nicht. Schick deine Leute in die Lehre, dann glaubt er mir, dass es sich lohnt.",t=>({go:[bitG("lehre",null,null,1,"Einen Kapitän in die Lehre schicken")],d:60,rep:5}),()=>S.rank>=2&&S.caps.some(c=>c.ship!=null)],
 ["Arbeit für die Gasse","Zunftmeister","Kräftige Hände gibt es hier genug, nur keine Werkstatt.",t=>({go:[bitG("betrieb",t,null,1,`Einen Betrieb in ${T[t][0]} fertig bauen`)],d:120,mer:15,rep:6}),t=>!!S.kon[t]&&!buildRight(t,"b")&&freeLot(t)>=0],
 ["Der lange Tresen","Krämerin","Schiffe kommen und gehen, aber dein Kontor ist immer da. Verkauf uns doch von dort.",t=>({go:[bitG("kontorhandel",t,null,bitN(40),`Fässer über dein Kontor in ${T[t][0]} handeln`)],d:40,rep:4}),t=>!!S.kon[t]]];
// Hilfen für die Vorlagen: ein Schiff mit routentauglichem Kapitän, eine der nächsten n Städte (ohne Eishäfen)
const bitRoute=()=>S.ships.some(s=>{const c=capOf(s);return c&&stars(c,3)>=ROUTESK}),bitNear=(t,n=6)=>pick(T.map((_,i)=>i).filter(i=>i!==t&&!ICY.includes(i)).sort((a,b)=>Math.hypot(T[a][1]-T[t][1],T[a][2]-T[t][2])-Math.hypot(T[b][1]-T[t][1],T[b][2]-T[t][2])).slice(0,n));
// Jahreszeit-Aufgaben (jedes Jahr wieder, laufen von selbst): Jahreszeit, Name, Text, Ziele, Grundlohn
const JZ=[
 [0,"Saatgetreide","Wer jetzt Korn bringt, sät für den Herbst.",()=>[bitG("verkauf",null,0,80,"Getreide verkaufen")],600],
 [0,"Fastenzeit","Vierzig Tage ohne Fleisch. Fisch ist jetzt Gold.",()=>[bitG("verkauf",[20,21,22],[2,23],80,"Fisch oder Salzhering in Bremen, Köln oder London")],700],
 [0,"Eisaufbruch","Das Eis bricht! Wer ist zuerst in Oulu?",()=>[bitG("ankunft",3,null,1,"In Oulu anlegen")],900,20],
 [1,"Durst","Die Sonne brennt, die Kehlen sind trocken.",()=>[bitG("verkauf",null,4,90,"Bier verkaufen")],600],
 [1,"Segelwetter","Der Wind ist dein Freund. Nutz ihn.",()=>[bitG("rueckenwind",null,null,8,"Fahrten mit Rückenwind")],500],
 [1,"Bauzeit","Im Sommer trocknet der Mörtel schnell.",()=>[bitG(["haus","betrieb","stiftung"],null,null,1,"Einen Bau fertigstellen")],800],
 [2,"Volle Speicher","Der Winter kommt. Wer jetzt einlagert, verdient im Frost.",()=>[bitG("holdall",null,0,150,"Getreide in eigenen Kontoren")],800],
 [2,"Weinlese","Der neue Wein will nach Norden.",()=>[bitG("verkauf",[0,3,4,5],13,40,"Wein in Bergen, Oulu, Helsinki oder Nowgorod verkaufen")],1000],
 [2,"Heringszeit","Die Schwärme sind da, die Packereien laufen.",()=>[bitG("verkauf",null,23,120,"Salzhering verkaufen")],700],
 [3,"Pelze für die Kälte","Wer jetzt Pelze bringt, wird umarmt.",()=>[bitG("verkauf",null,[14,26],40,"Pelze oder Pelzmäntel verkaufen")],900],
 [3,"Eisfahrt","Nur die Mutigen fahren jetzt nach Norden.",()=>[bitG("ankunft",ICY,null,1,"In einer eisigen Stadt anlegen")],1200],
 [3,"Jahresbilanz","Am Jahresende zählt der Kaufmann.",()=>{const w=Math.max(0,worth()),x=Math.min(w*.2,Math.max(1e5,w*.05));return[bitG("worth",null,null,Math.round(w+x),`Vermögen ${f0(x)} Taler höher als zu Winterbeginn`)]},1500]];
const bitNew=()=>({off:{},act:[],nx:{},sn:null});
// So geht es: ausführliche Erklärung je Jahreszeit-Aufgabe (nach Name, damit sie auch in alten Ständen steht)
const JZHOW={
 Saatgetreide:"Verkauf zusammen 80 Getreide, egal in welchen Städten und mit wie vielen Fahrten.",
 Fastenzeit:"In der Fastenzeit ist Fleisch verboten, also essen alle Fisch. Verkauf zusammen 80 Fisch oder Salzhering in Bremen, Köln oder London. Beide Waren und alle drei Städte zählen zusammen, du musst nicht überall hin. Nach Köln geht es nur über den Rhein mit leichten Schiffen.",
 Eisaufbruch:"Fahr mit einem Schiff nach Oulu und leg dort an, bevor die Zeit um ist. Ladung brauchst du keine.",
 Durst:"Verkauf zusammen 90 Bier, egal in welchen Städten und mit wie vielen Fahrten.",
 Segelwetter:"Komm achtmal mit Rückenwind an. Der Pfeil unten rechts zeigt, wohin der Wind weht.",
 Bauzeit:"Stell ein Wohnhaus, einen Betrieb oder eine Stiftung fertig. Schon begonnene Bauten zählen auch.",
 "Volle Speicher":"Lager 150 Getreide in deinen Kontoren ein. Mehrere Kontore zählen zusammen, die Ware behältst du.",
 Weinlese:"Verkauf zusammen 40 Wein in Bergen, Oulu, Helsinki oder Nowgorod. Alle vier Städte zählen zusammen, du musst nicht überall hin.",
 Heringszeit:"Verkauf zusammen 120 Salzhering, egal in welchen Städten und mit wie vielen Fahrten.",
 "Pelze für die Kälte":"Verkauf zusammen 40 Pelze oder Pelzmäntel, egal in welchen Städten. Beide Waren zählen zusammen.",
 Eisfahrt:"Leg mit einem Schiff in Bergen, Oulu oder Nowgorod an. Eine Stadt reicht, Ladung brauchst du keine.",
 Jahresbilanz:"Dein Vermögen soll bis zum Ende des Winters so weit gewachsen sein. Es zählen Taler, Waren, Schiffe und Häuser."};
// Wo eine Ware hergestellt wird, für „Wo bekomme ich das?“
const woHer=gs=>gs.map(g=>{const L=T.map((x,t)=>x[3].includes(g)?x[0]:"").filter(Boolean);return L.length?`${G[g][0]} gibt es günstig in ${L.slice(0,5).join(", ")}.`:""}).filter(Boolean).join(" ");
const jzWie=b=>[JZHOW[b.ti]||"",woHer([...new Set(b.go.filter(o=>o.k==="verkauf"||o.k==="holdall").flatMap(o=>o.gs||[]))])].filter(Boolean);
// Zähler aus ev(): passende Ziele laufender Aufgaben hochzählen
function bitEv(k,t,g,n){if(!S.bit)return;for(const b of S.bit.act)for(const o of b.go){if(!(o.k===k||Array.isArray(o.k)&&o.k.includes(k)))continue;if(o.ts&&!o.ts.includes(t))continue;if(o.gs&&!o.gs.includes(g))continue;o.c+=n}}
const bitHave=o=>o.k==="hold"?(S.kon[o.ts[0]]?.hold[o.gs[0]]||0):o.k==="holdall"?sum(kontors().map(k=>k.hold[o.gs[0]])):o.k==="worth"?Math.floor(worth()):o.c;
const bitMet=b=>b.go.every(o=>bitHave(o)>=o.x);
const bitPayText=b=>[b.pay?`${f0(b.pay)} Taler`:"",b.mer?`Verdienste +${b.mer}`:"",b.rep?`Ansehen +${b.rep}`:"",b.joker?"ein Meisterbrief":"",b.pop?"die Stadt wächst":""].filter(Boolean).join(", ");
// Angebot für Stadt t: Lohn nach Warenwert und Rang
// Bitte: Warenwert × 1,4 plus 300 × (Rang + 1) × F
const bitReward=b=>b.ware!=null?b.ware+scaledReward(b.pay-b.ware):scaledReward(b.pay);
function bitMake(t){const ok=BIT.map((v,i)=>i).filter(i=>!BIT[i][4]||BIT[i][4](t));if(!ok.length)return null;const i=pick(ok),[ti,who,tx,mk]=BIT[i],m=mk(t);
 const val=sum(m.go.filter(o=>o.k==="verkauf"||o.k==="hold").map(o=>o.x*G[(o.gs||[0])[0]][1]));const ware=m.cash===0?0:Math.round(val*1.4*(m.x||1)/10)*10,pay=m.cash===0?0:ware+300*(S.rank+1);
 return{id:S.nid++,t,ti:m.ti||ti,who:m.who||who,tx:m.tx||tx,go:m.go,d:m.d,pay,ware,mer:m.mer||4,rep:m.rep||2,joker:m.joker||0,pop:m.pop||0,on:m.on,end:S.t+30}}
// Annehmen im Rathaus, persönlich
function bitTake(t){const b=S.bit?.off[t];if(!b)return"Hier gibt es gerade keine Bitte.";if(!present(t))return`Bitten nimmst du persönlich an: Leg in ${T[t][0]} an oder eröffne ein Kontor.`;if(S.bit.act.filter(x=>!x.jz).length>=BITMAX)return`Du hilfst schon in ${BITMAX} Städten. Erst eine Bitte erfüllen.`;
 delete S.bit.off[t];b.pay=bitReward(b);b.due=S.t+frist(b.d);S.bit.act.push(b);if(b.on==="loot")bitLoot(t);if(b.on==="lager")lagerAuf(t);if(b.on==="brief"||b.on==="gast"){const o=bitFar(t);S.offers.push({id:S.nid++,type:b.on,t,to:o,pay:Math.round(150+Math.hypot(T[o][1]-T[t][1],T[o][2]-T[t][2])/4),due:b.due,end:b.due,car:"bitte"})}
 ev("bitte",t);say(`Bitte angenommen in ${T[t][0]}: ${b.ti}.`);return null}
function bitLoot(t){const[cx,cy]=[T[t][1],T[t][2]];for(let i=0;i<200;i++){const a=R()*6.283,d=40+R()*90,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!isFree([x,y]))continue;const g=pick(T[t][4]);S.loot.push({x,y,g,n:8+Math.floor(R()*10),quest:true,tip:tipAt(x,y,TIPFRIST)});return}}
// Jahreszeit beginnt: die drei Aufgaben dieser Jahreszeit laufen bis zu ihrem Ende
function jzStart(){const sn=season();let left=1;while(left<130&&[3,3,0,0,0,1,1,1,2,2,2,3][Math.floor((S.t+left+60)/30)%12]===sn)left++;
 S.bit.act=S.bit.act.filter(b=>!b.jz);for(const[s,ti,tx,mk,base,d]of JZ)if(s===sn)S.bit.act.push({id:S.nid++,jz:1,t:-1,ti,who:"Jahreszeit",tx,go:mk(),due:S.t+(d||left),pay:passivLohn(base*(1+S.rank)),pas:1,mer:0,rep:0,joker:ti==="Jahresbilanz"?1:0});const L=S.bit.act.filter(b=>b.jz);if(L.length)say(`Neue Aufgaben der Jahreszeit: ${L.map(b=>`„${b.ti}“`).join(", ")}. Sie laufen von selbst mit und stehen im Kontorbuch unter Lage.`)}
// Täglich: erfüllte auszahlen, verpasste streichen, neue Angebote, Jahreszeitwechsel
function bitDay(){if(!S.bit)return;const B=S.bit;if(B.sn!==season()){B.sn=season();if(S.t>5)jzStart()}
 for(const b of[...B.act]){if(bitMet(b)){B.act=B.act.filter(x=>x!==b);karte(1,b.jz?"Aufgabe der Jahreszeit geschafft":"Bitte erfüllt",`${b.ti}${b.t>=0?` in ${T[b.t][0]}`:""}`,+b.pay,"Aufträge",bitInfo(b));if(b.t>=0){merit(b.t,b.mer);fame(b.t,b.rep);S.jobsDone[b.t]=(S.jobsDone[b.t]||0)+1;if(b.pop)S.pop[b.t]*=1+b.pop}if(b.joker)S.jokers=(S.jokers||0)+b.joker;ev(b.jz?"jahreszeitaufgabe":"bittefertig",b.t);
   say(`${b.jz?"Aufgabe der Jahreszeit":"Bitte erfüllt"}: ${b.ti}${b.t>=0?` in ${T[b.t][0]}`:""}. ${bitPayText(b)}.`)}
  else if(b.due<=S.t){B.act=B.act.filter(x=>x!==b);if(!b.jz){fame(b.t,-2);say(`Die Bitte „${b.ti}“ in ${T[b.t][0]} ist verstrichen. Man ist enttäuscht.`);karte(0,"Zeit abgelaufen",`Die Bitte „${b.ti}“ in ${T[b.t][0]}. Man ist enttäuscht.`,0,"",bitInfo(b))}}}
 for(const t in B.off)if(B.off[t].end<=S.t)delete B.off[t];
 if(S.t>20)T.forEach((_,t)=>{if(!B.off[t]&&!B.act.some(b=>b.t===t)&&(B.nx[t]||0)<=S.t&&R()<.05){const b=bitMake(t);if(b)B.off[t]=b;B.nx[t]=S.t+15}})}

/* Wegweiser: Städte, in denen eine laufende Aufgabe etwas verlangt (Karte zeigt einen goldenen Ring), mit Grund.
   Stadt → [{k Kennung der Aufgabe, art, ti Name, l was dort zu tun ist}] */
function goalWhy(){const M=new Map(),add=(t,k,art,ti,l)=>{if(typeof t!=="number"||!(t>=0&&t<T.length))return;const a=M.get(t)||[];if(!a.some(x=>x.k===k&&x.l===l))a.push({k,art,ti,l});M.set(t,a)};
 for(const j of S.jobs||[])add(dest(j),(j.type==="lief"?"lief:":"job:")+j.id,"Auftrag",jobText(j),j.type==="lief"?"Ware im Rathaus abgeben":"Hier anlegen");
 for(const b of S.bit?.act||[])for(const g of b.go)if(g.ts&&bitHave(g)<g.x)for(const t of g.ts)add(t,"bit:"+b.id,b.jz?"Jahreszeit":"Bitte",b.ti,g.x>1?`${g.l} (${f0(bitHave(g))} von ${f0(g.x)})`:g.l);
 const c=S.car;if(c?.act&&typeof CARM!=="undefined")for(const id of Object.keys(c.act)){const m=CARM[id];if(!m)continue;add(m.town,"car:"+id,"Karriere",m.ti,m.go?.[0]?.l||"");for(const g of m.go||[])for(const t of g.ts||[g.t])add(t,"car:"+id,"Karriere",m.ti,g.l||"")}
 if(c?.tales?.runs&&typeof taleStep!=="undefined")for(const[id,r]of Object.entries(c.tales.runs)){const q=taleStep(id,r);if(q)add(q.t,"tale:"+id,"Geschichte",TALE_TEXT[id][0],q.txt||"")}
 for(const a of S.gv?.act||[]){const g=gvDef(a.id);add(a.t,"gv:"+a.id,"Großvorhaben",gvTi(g,a),"Mehr dazu im Kontorbuch hinter dem roten Band")}
 for(const t in S.arcs||{}){const q=cityArc(+t);if(q.m&&!q.n&&q.m.gast!=null&&!S.jobs.some(j=>j.arc===+t))add(q.m.gast,"arc:"+t,"Stadtgeschichte",q.a[0],`Im Rathaus ${q.m.wer} abholen und nach ${T[t][0]} bringen`)}
 for(const v of S.vtr?.act||[])add(v.t,"vt:"+v.id,"Liefervertrag",`${v.n} ${G[v.g][0]} im Monat`,`Nach ${T[v.t][0]} liefern`);
 {const o=S.zwei?.o;if(o?.t!=null)add(o.t,"zwei:"+o.id,o.art==="hilf"?"Gemeinsam":"Wettlauf",zwText(o),`${zwNeed(o)} im Rathaus abgeben`)}
 {const o=S.preis?.o,ti=o&&`Preiskampf gegen ${S.houses[o.h].n}`;if(o&&!o.ja)add(S.houses[o.h].t,"preis:"+o.id,"Hinweis",ti,"In der Schenke die Schreiber zu einer Runde einladen");if(o?.ja)for(const l of o.L)if(!preisFertig(l))add(l.t,"preis:"+o.id,"Unterbieten",ti,`${G[l.g][0]} unter ${l.p} Taler, jetzt ${sellP(l.t,l.g)}. ${l.z} von ${PREISTAGE} Tagen`)}
 {const o=S.truhe?.o,k=S.koeder?.o;if(o?.ja)add(o.st?o.b:o.a,"gel:"+o.id,"Geleit","Geleit für die "+o.nm,o.st?"Mit dem Schatzschiff hier ankommen":"Mit einem bewaffneten Schiff anlegen und das Schatzschiff abholen");if(k?.ja)add(k.st===1?k.a:k.b,"koe:"+k.id,"Falle","Der Köder: "+k.nm,k.st===1?"Einen beladenen Frachter und Kriegsschiffe bereitlegen":"Dorthin fährt der Frachter")}
 {const o=S.regatta?.o,n=S.nacht?.o;if(o?.ja>0&&!o.st)add(REGT,"reg:"+o.y,"Regatta","Regatta um Bornholm",S.t<o.von?"Ab dem "+dstr(o.von)+" hier starten":"Jetzt hier starten, bis zum "+dstr(o.bis));if(n?.ja)add(n.a,"nac:"+n.id,"Nachtfahrt","Bei Nacht nach "+T[n.t][0],`Mit ${f0(n.n)} Fass ${G[n.g][0]} an Bord hier anlegen`)}
 if(S.linie?.st==="an")add(S.linie.t,"linie:"+S.linie.id,"Linie gegen Linie",`Du gegen ${S.houses[S.linie.h].n}`,"Hier mehr Ware abliefern");return M}
const goalTowns=()=>new Set(goalWhy().keys());
// ---------- Großvorhaben: schwere Aufgaben ab einem Vermögen, Lohn in Prozent der Schwelle ----------
// Drei Gruppen: "hanse" steht offen im Kontorbuch (Lage), "pirat" und "see" sind geheim: Davon erzählen erst die Informanten
// in der Schenke der Heimatstadt (gvTip). Je Gruppe läuft höchstens eins. Festungen sind starke Verstecke (n.gv), die nur dafür entstehen.
const GVRETRY=120,GVWHO={hanse:"Der Rat der Hanse",gilde:"Die Zünfte",pirat:"Einäugige Grete",see:"Steuermann Okke"};
const gvConv=()=>Math.max(0,...S.ships.filter(s=>!s.lead&&capOf(s)).map(s=>members(s).length));
const gvTown=()=>{const c=T.map((_,t)=>t).filter(t=>t!==HOME&&!isOwn(t)&&!ICY.includes(t)&&foundN(t)<=FOUND.length-2);return c.sort((a,b)=>S.pop[a]-S.pop[b])[0]??T.findIndex((_,t)=>t!==HOME)};
// Welche Stadt die Armada will: die am besten befestigte, in der du regierst, sonst die Heimat
const gvStadt=()=>[...(S.mayor||[])].sort((a,b)=>towerStr(b)-towerStr(a))[0]??HOME;
const gvRich=()=>S.houses.map((h,i)=>[h.w,i]).filter(([,i])=>!S.houses[i].ally).sort((a,b)=>b[0]-a[0])[0]?.[1]??0;
const gvPirCap=()=>(S.caps||[]).some(c=>stars(c,4)>=3)?"":"Dafür brauchst du einen Kapitän mit 3 Sternen Piraterie (nur der hisst die schwarze Flagge).";
const gvExpOk=()=>S.logbook&&S.mayor?.length>0?"":"Erst muss die Hanse dir Expeditionen erlauben: fremdes Logbuch und ein Bürgermeisteramt.";
const gvHit=(a,k,n=1)=>{a.c[k]=(a.c[k]||0)+n};
const GOLDR=["Goldstaub","Rohgold","Elfenbein"];
const gvFar=()=>{const c=XPL.map((x,p)=>p).filter(p=>XPL[p][4].length);const n=c.filter(p=>!S.exp?.visited?.includes(p));return(n.length?n:c).sort((a,b)=>xfar(b)-xfar(a))[0]};
function gvSilver(a){const h=a.h,r=newRival(h,HOUSEX[h][0],true);r.until=S.t+5000;r.chest=60000;r.silver=1;r.esc=rivConvoy(S.houses[h],true).concat(rivConvoy(S.houses[h],true));r.arms=r.arms.map(x=>Math.ceil(x*1.5));r.guns=sum(r.arms);a.rid=r.id;return r}
const TUCH=[8,6,25,30,31,32];
// Benannte Piraten eines Vorhabens (p.gv): sind sie weg, kommen sie wieder, bis sie versenkt sind
function gvBoss(a,names,k){const left=names.length-(a.c.boss||0),have=S.pir.filter(p=>p.gv===a.id&&p.block==null).length;for(let i=have;i<left;i++){const p=spawnPirate(1);if(!p)break;const nm=names.find(n=>!S.pir.some(q=>q.name===n))||names[0];
 Object.assign(p,{name:nm,gv:a.id,n:3,arms:p.arms.map(x=>Math.ceil(x*k)),crew:Math.round(p.crew*k),hp:90});p.guns=sum(p.arms);p.bounty=Math.round(p.bounty*k/10)*10;p.hint=hintOf(p)}a.bn=names;a.bk=k}
// Sperre vor der Heimatstadt (Schwarze Armada)
function gvBlock(a){if(a.c.sperre||S.pir.some(p=>p.gvb===a.id))return;const p=spawnPirate(1);if(!p)return;const[x,y]=xy(PORT[HOME]);Object.assign(p,{name:"Die Sperre der Armada",gvb:a.id,block:HOME,n:3,x,y,w:null,hp:95,cool:0,arms:p.arms.map(v=>Math.ceil(v*4)),crew:Math.round(p.crew*4)});p.guns=sum(p.arms);p.hint=hintOf(p);say(`Die Schwarze Armada sperrt ${T[HOME][0]}. Kein Schiff kommt mehr hinein oder hinaus.`)}
function gvPir(p){for(const a of S.gv?.act||[]){if(p.gv===a.id)gvHit(a,"boss");if(p.gvb===a.id)a.c.sperre=1}}
const GV=[
 // Hanse: offen, Rang nötig
 {id:"g1",grp:"hanse",need:200000,rank:4,days:540,ti:"Die Rabenflotte",tx:a=>"Jarl Rabe hat zwei Festungen an abgelegenen Küsten gebaut. Von dort laufen seine Kaperschiffe aus, und die Versicherer zahlen nicht mehr. Der Rat bittet die reichen Häuser: Spürt die Festungen auf und hebt sie aus. Allein schafft das kein Schiff.",
  nests:[2,2.2],fort:["Rabenhorst","Krähennest"],pay:{g:80000,j:2,rall:5},
  goals:a=>[["Festungen der Rabenflotte ausheben",a.c.festung||0,2],["Gefechte gewinnen",a.c.sieg||0,8],["Konvoi mit mindestens 3 Schiffen unter einem Kapitän",gvConv(),3]]},
 {id:"g2",grp:"hanse",need:500000,rank:5,days:720,ti:"Eine Stadt zum Blühen bringen",tx:a=>`${T[a.t][0]} ist klein und arm, die jungen Leute ziehen weg. Wer die Stadt groß macht, dem schuldet die ganze Küste Dank: Betriebe, Häuser, Stiftungen, volle Speicher.`,
  pay:{g:220000,j:2,rall:4},setup:a=>{a.t=gvTown();a.p=Math.round(S.pop[a.t]);a.f=foundN(a.t)},win:a=>{fame(a.t,15);merit(a.t,40)},
  goals:a=>[[`Kontor in ${T[a.t][0]}`,S.kon[a.t]?1:0,1],[`Betriebe in ${T[a.t][0]}`,S.kon[a.t]?sum(S.kon[a.t].biz):0,3],[`Häuser in ${T[a.t][0]}`,sum(S.homes[a.t]||[]),4],[`Neue Stiftungen in ${T[a.t][0]}`,foundN(a.t)-a.f,2],[`Einwohner in ${T[a.t][0]}`,Math.round(S.pop[a.t]),Math.round(a.p*1.3)],[`Ansehen in ${T[a.t][0]}`,Math.floor(S.rep[a.t]),70]]},
 {id:"g3",grp:"hanse",need:1000000,rank:6,days:720,ti:"Der Schwarze Admiral",tx:a=>"Drei Festungen unter dem Schwarzen Admiral sperren die Seewege. Die Hanse macht dich zum Flottenführer: Heb die Festungen aus, schütze die Städte mit Türmen und zeig auf See, wer hier herrscht.",
  nests:[3,2.8],fort:["Schwarzfels","Admiralsklippe","Sturmburg"],pay:{g:480000,j:3,rall:8},
  goals:a=>[["Festungen des Admirals ausheben",a.c.festung||0,3],["Gefechte gewinnen",a.c.sieg||0,15],["Städte mit Wachturm ab Stufe 3",T.filter((_,t)=>(S.tow[t]?.lv||0)>=3).length,2],["Konvoi mit mindestens 6 Schiffen unter einem Kapitän",gvConv(),6]]},
 {id:"g4",grp:"hanse",need:1500000,rank:7,days:900,ti:"Die Krone der See",tx:a=>"Der Admiral lebt. Er hat sich in einer Zitadelle verschanzt, stärker als alles, was je auf dieser See lag. Wer ihn schlägt und zugleich das größte Handelshaus der Küste führt, dem gehört die Krone der See.",
  nests:[1,4],fort:["Zitadelle des Admirals"],pay:{g:780000,j:5,rall:10,ship:10},
  goals:a=>[["Die Zitadelle ausheben",a.c.festung||0,1],["Bürgermeisterämter",S.mayor.length,3],["Städte mit Ansehen ab 50",T.filter((_,t)=>S.rep[t]>=50).length,12],["Fass verkaufen seit Beginn",a.c.verkauf||0,4000],["Kontore",kontors().length,7]]},
 {id:"g5",grp:"hanse",need:2000000,rank:7,days:1080,ti:"Der Hansebund",tx:a=>`Die Städte streiten, jede kocht ihr eigenes Süppchen. Der Rat will einen Bund, der mit einer Stimme spricht, und jemanden an der Spitze, dem alle trauen. Werde Eldermann in ${T[S.hanse??HOME][0]}, sammle die Bürgermeisterämter und bring die Gesetze durch.`,
  pay:{g:1050000,j:5,rall:15},
  goals:a=>[["Eldermann der Hanse",S.elder?.me?1:0,1],["Bürgermeisterämter",S.mayor.length,5],["Gesetze nach deiner Stimme",a.c.gesetz||0,3],["Städte mit Ansehen ab 60",T.filter((_,t)=>S.rep[t]>=60).length,15]]},
 // Piraten: geheim (Grete), Kapitän mit Piraterie nötig, schaden Ansehen und Handelshäusern
 {id:"p1",grp:"pirat",need:200000,rank:0,days:240,req:gvPirCap,ti:a=>`Die Route von ${HOUSES[a.h]}`,
  tip:"Ein Herr, dessen Namen du nicht wissen willst, zahlt gut, wenn die Schiffe eines reichen Hauses nicht mehr ankommen.",
  tx:a=>`Grete schiebt dir einen Zettel hin: „${HOUSES[a.h]} ist zu fett geworden. Jemand zahlt gut, wenn ihre Schiffe nicht mehr ankommen. Versenken oder kapern, ist mir gleich. Aber lass dich nicht sehen.“`,
  pay:{g:80000,j:1},setup:a=>{a.h=gvRich()},riv:(a,r,_,n)=>{if((r.house||0)===a.h)gvHit(a,"h",n)},win:a=>mood(a.h,-30),
  goals:a=>[[`Schiffe von ${HOUSES[a.h]} versenken oder kapern`,a.c.h||0,6]]},
 {id:"p2",grp:"pirat",need:500000,rank:0,days:300,req:gvPirCap,ti:a=>`Blockade von ${T[a.t][0]}`,
  tip:"Eine Stadt soll hungern, bis ihr Rat einknickt. Wer die Händler abfängt, wird reich.",
  tx:a=>`„${T[a.t][0]} hat sich mit den falschen Leuten angelegt“, sagt Grete. „Kein Schiff soll dort ankommen oder auslaufen, bis der Rat zahlt. Du fängst sie ab, wir teilen.“`,
  pay:{g:210000,j:2},setup:a=>{const h=gvRich();a.t=HOUSEX[h][0]===HOME?T.map((_,t)=>t).filter(t=>t!==HOME&&!isOwn(t)&&!ICY.includes(t)).sort((x,y)=>S.pop[y]-S.pop[x])[0]:HOUSEX[h][0]},
  riv:(a,r,_,n)=>{if(r.to===a.t||r.from===a.t||r.at===a.t)gvHit(a,"t",n)},win:a=>{fame(a.t,-12);S.ban[a.t]=Math.max(S.ban[a.t]||0,S.t+60)},
  goals:a=>[[`Händler von oder nach ${T[a.t][0]} aufbringen`,a.c.t||0,8],["Gefechte gewinnen",a.c.sieg||0,4]]},
 {id:"p3",grp:"pirat",need:1000000,rank:0,days:360,req:gvPirCap,ti:"Die Silberflotte",
  tip:"Ein Handelshaus schickt eine Truhe voller Silber über die See, schwer bewacht.",
  tx:a=>`„${HOUSES[a.h]} schickt ihr Silber auf die Reise“, flüstert Grete. „Ein reicher Kauffahrer mit doppelter Wache, Heimathafen ${T[HOUSEX[a.h][0]][0]}. Entern musst du ihn, versenkt ist das Silber weg.“`,
  pay:{g:450000,j:3},setup:a=>{a.h=gvRich()},start:gvSilver,
  riv:(a,r,take)=>{if(r.id===a.rid){if(take)gvHit(a,"silber");else a.sunk=1}else if(r.rich)gvHit(a,"rich")},
  goals:a=>[["Die Silberflotte entern",a.c.silber||0,1],["Weitere reiche Kauffahrer aufbringen",a.c.rich||0,2]]},
 {id:"p4",grp:"pirat",need:1500000,rank:0,days:540,req:gvPirCap,ti:a=>`Der Fall von ${HOUSES[a.h]}`,
  tip:"Die Freibeuter wollen ein ganzes Handelshaus in die Knie zwingen. Wer das schafft, ist ein gemachter Mann, oder ein toter.",
  tx:a=>`Grete legt ein Messer auf den Tisch. „${HOUSES[a.h]} soll fallen. Ihre Schiffe, ihre reichen Kauffahrer, ihr Vermögen. Wenn sie nur noch die Hälfte haben, zahlen wir.“`,
  pay:{g:750000,j:4},setup:a=>{a.h=gvRich();a.w0=Math.max(1,S.houses[a.h].w)},riv:(a,r,_,n)=>{if((r.house||0)===a.h){gvHit(a,"h",n);if(r.rich)gvHit(a,"rich")}},
  win:a=>{mood(a.h,-100);S.houses[a.h].w=Math.round(S.houses[a.h].w*.7)},
  goals:a=>[[`Schiffe von ${HOUSES[a.h]} versenken oder kapern`,a.c.h||0,10],[`Reiche Kauffahrer von ${HOUSES[a.h]}`,a.c.rich||0,2],["Vermögen des Hauses gebrochen (%)",Math.round(100*(1-S.houses[a.h].w/a.w0)),50]]},
 // Übersee: geheim (Okke), Expeditionen nötig
 {id:"x1",grp:"see",need:500000,rank:5,days:900,req:gvExpOk,ti:"Das Gold der Fieberküste",
  tip:"An der Fieberküste im Süden liegt Gold im Sand, sagt man. Die Hanse zahlt jeden Preis dafür.",
  tx:a=>"„Gold und Elfenbein“, sagt Okke und klopft auf die Seekarte. „Im Süden, wo die Küste nach Osten knickt. Das Fieber holt jeden Dritten. Bring vierzig Stück heim, und der Rat lässt dich in Gold baden.“",
  pay:{g:230000,j:2,rall:3},xend:(a,c)=>{for(const n of GOLDR)gvHit(a,"gold",c.rare[n]||0)},
  goals:a=>[["Goldstaub, Rohgold oder Elfenbein heimbringen",a.c.gold||0,40]]},
 {id:"x2",grp:"see",need:1000000,rank:6,days:1080,req:gvExpOk,ti:"Weiße Flecken",
  tip:"Die Kartenmacher der Hanse zahlen für jede Küste, die noch niemand gezeichnet hat.",
  tx:a=>"„Auf den Karten ist mehr Weiß als Farbe“, sagt Okke. „Die Kartenmacher zahlen für jede Küste, die noch keiner gesehen hat. Fahr dahin, wo keiner war, und geh an Land.“",
  pay:{g:480000,j:3,rall:5},xend:(a,c)=>{gvHit(a,"neu",c.found.length);gvHit(a,"km",Math.round(c.newkm||0))},
  goals:a=>[["Neue Orte in Übersee betreten",a.c.neu||0,4],["Kilometer durch unbekannte Gewässer",a.c.km||0,3000]]},
 {id:"x3",grp:"see",need:1500000,rank:6,days:1200,req:gvExpOk,ti:a=>`Bis nach ${XPL[a.p][0]}`,
  tip:"Der fernste Hafen, von dem je ein Seemann erzählt hat. Wer dort war und heimkehrt, wird unsterblich.",
  tx:a=>`„${XPL[a.p][0]}“, sagt Okke leise. „${XPL[a.p][6]} Weiter weg war keiner von uns. Fahr hin, kauf, was sie dort haben, und komm heim.“`,
  pay:{g:750000,j:4,rall:6},setup:a=>{a.p=gvFar()},start:a=>xchart(a.p),xend:(a,c)=>{if(S.exp.visited.includes(a.p))a.c.ziel=1;for(const[n]of XPL[a.p][4])gvHit(a,"rar",c.rare[n]||0)},
  goals:a=>[[`${XPL[a.p][0]} erreichen und heimkehren`,a.c.ziel||0,1],[`Raritäten von dort heimbringen`,a.c.rar||0,10]]},
 {id:"x4",grp:"see",need:2000000,rank:7,days:1440,req:gvExpOk,ti:"Die Kaufmannsrepublik",
  tip:"Ein Handelsreich jenseits des Meeres, mit eigenen Niederlassungen und fremden Schiffen.",
  tx:a=>"„Die Alten haben Kontore an der Ostsee gebaut“, sagt Okke. „Du baust sie an den Rändern der Welt. Niederlassungen, Raritäten, die keiner kennt, und ein Schiff, wie es hier keiner bauen kann.“",
  pay:{g:1000000,j:5,rall:10},sell:(a,n)=>gvHit(a,"rv",n),
  goals:a=>[["Niederlassungen in Übersee",Object.keys(S.exp?.posts||{}).length,4],["Raritäten verkaufen (Taler)",a.c.rv||0,300000],["Ein Schiff fremder Bauweise in der Flotte",S.ships.some(s=>foreign(s.k))?1:0,1]]},
 // Zünfte: offen, Handel und Warenketten
 {id:"z1",grp:"gilde",need:200000,rank:4,days:360,ti:"Der Heringskönig",tx:a=>"Die Fischerzunft sucht jemanden, der die Küste satt macht: Fisch, Salzhering und das Salz dafür, in großen Mengen, und eigene Salzereien, damit es nicht wieder knapp wird.",
  pay:{g:90000,j:1,rall:3},ev:(a,k,t,g,n)=>{if(k==="verkauf"){if(g===2||g===23)gvHit(a,"fisch",n);if(g===3)gvHit(a,"salz",n)}},
  goals:a=>[["Fisch und Salzhering verkaufen",a.c.fisch||0,1500],["Salz verkaufen",a.c.salz||0,800],["Betriebe für Salzhering",sum(kontors().map(k=>k.biz[23]||0)),2]]},
 {id:"z2",grp:"gilde",need:1000000,rank:6,days:540,ti:"Die Tuchstraße",tx:a=>"Die Tuchmacher wollen, dass ein Haus die ganze Kette hält: Wolle und Flachs, Tuch und Leinen, Segeltuch und Kleidung. Wer das schafft, kleidet die halbe Welt.",
  pay:{g:480000,j:2,rall:5},ev:(a,k,t,g,n)=>{if(!TUCH.includes(g))return;if(k==="produziert")gvHit(a,"prod",n);if(k==="verkauf")gvHit(a,"vk",n)},
  goals:a=>[["Betriebe in der Tuchkette",sum(kontors().map(k=>sum(TUCH.map(g=>k.biz[g]||0)))),8],["Tuchwaren selbst hergestellt",a.c.prod||0,3000],["Tuchwaren verkaufen",a.c.vk||0,2500]]},
 {id:"z3",grp:"gilde",need:2000000,rank:7,days:720,ti:"Die Messe der Welt",tx:a=>"Fünf Messen gibt es im Jahr, und überall will man dich sehen. Die Zünfte machen dich zum Messeherrn, wenn du auf jeder verkaufst und dabei richtig verdienst.",
  pay:{g:1000000,j:4,rall:8},ev:(a,k,t,g,n)=>{if(k==="messe"){const i=FAIRS.findIndex(f=>f[0]===t);if(i>=0)a.c["f"+i]=1}if(k==="messegewinn")gvHit(a,"mg",n)},
  goals:a=>[["Auf jeder der fünf Messen verkaufen",FAIRS.filter((_,i)=>a.c["f"+i]).length,5],["Gewinn auf Messen (Taler)",a.c.mg||0,400000],["Kontore",kontors().length,8]]},
 {id:"z4",grp:"gilde",need:5000000,rank:7,days:1080,ti:"Die Bank der Hanse",tx:a=>"Geld ist Macht, sagen die Zünfte, aber nur, wenn es arbeitet. Werde der Geldgeber der Küste: Häuser, Kredite an Bürger, Stiftungen überall, und ein Vermögen, das keiner mehr einholt.",
  pay:{g:2500000,j:6,rall:10},ev:(a,k)=>{if(k==="verleihen")gvHit(a,"kr");if(k==="kreditende")gvHit(a,"ke")},
  goals:a=>[["Wohnhäuser",sum(S.homes.map(h=>sum(h))),60],["Kredite an Bürger vergeben",a.c.kr||0,15],["Städte mit eigener Stiftung",T.filter((_,t)=>stifter(t)).length,12],["Vermögen in Millionen",Math.floor(worth()/1e6),8]]},
 // Piraten 2 Mio: die Bruderschaft
 {id:"p5",grp:"pirat",need:2000000,rank:0,days:540,req:gvPirCap,ti:"Die Bruderschaft",
  tip:"Die Bruderschaft der Freibeuter sucht einen König. Drei Kapitäne wollen es werden, und nur einer überlebt.",
  tx:a=>"Grete lacht leise. „Drei Kapitäne streiten um die Krone der Bruderschaft: der Rote Hinnerk, Witwe Graumantel und der Stille Jon. Versenk alle drei, und die Bruderschaft gehört dir. Dann zahlen sie dir Anteil an jeder Beute.“",
  pay:{g:1000000,j:5},start:a=>gvBoss(a,["Der Rote Hinnerk","Witwe Graumantel","Der Stille Jon"],3),win:a=>{S.gv.king=1},
  goals:a=>[["Kapitäne der Bruderschaft versenken",a.c.boss||0,3],["Händler kapern oder versenken",a.c.kap||0,12]],ev:(a,k,t,g,n)=>{if(k==="kapern")gvHit(a,"kap",n)}},
 // 5 Mio
 {id:"g6",grp:"hanse",need:5000000,rank:7,days:1080,ti:"Die große Armada",tx:a=>`Aus allen Buchten sammeln sich Piraten zu einer Armada, wie sie die Ostsee noch nicht gesehen hat. Ihr Ziel ist ${T[a.st??gvStadt()][0]}. Dreimal werden sie kommen, jedes Mal mit mehr Schiffen. Halte die Stadt, mit Türmen und mit deiner Flotte. Und heb ihre zwei Seefestungen aus, damit es ein Ende hat.`,
  setup:a=>{a.st=gvStadt();a.welle=Math.floor(S.t)+45},
  nests:[2,3.5],fort:["Eisenhorst","Nebelburg"],pay:{g:2500000,j:7,rall:12},
  goals:a=>[[`Angriffe der Armada auf ${T[a.st??gvStadt()][0]} abgewehrt`,a.c.wehr||0,3],["Seefestungen ausheben",a.c.festung||0,2],["Konvoi mit mindestens 12 Schiffen unter einem Kapitän",gvConv(),12]]},
 {id:"x5",grp:"see",need:5000000,rank:7,days:1440,req:gvExpOk,ti:"Die Welt in einer Truhe",
  tip:"Ein Fürst sammelt Wunder aus aller Welt. Er zahlt, was du verlangst, für eine Truhe, in der alles liegt, was die Meere kennen.",
  tx:a=>"Okke breitet alle Karten aus, die er hat. „Ein Fürst will eine Truhe mit allem, was die Welt kennt. Jede Rarität eine andere, von jedem Ende der Karte. Dazu Niederlassungen, damit es weiter fließt.“",
  pay:{g:2500000,j:7,rall:10},xend:(a,c)=>{a.k??=[];for(const n of Object.keys(c.rare))if(c.rare[n]>0&&!a.k.includes(n))a.k.push(n)},
  goals:a=>[["Verschiedene Raritäten heimgebracht",(a.k||[]).length,15],["Orte in Übersee besucht",S.exp?.visited?.length||0,18],["Niederlassungen in Übersee",Object.keys(S.exp?.posts||{}).length,6]]},
 // 10 Mio: die ganz große Sache
 {id:"g7",grp:"hanse",need:10000000,rank:7,days:1440,ti:"Die Schwarze Armada",tx:a=>`Aus dem Nebel im Norden kommt eine Flotte, wie sie noch keiner gesehen hat. Hundert Segel, sagen die Fischer. Vier Flaggschiffe, drei Seefestungen und ein Thron aus Stein, und vor ${T[HOME][0]} liegt ihre Sperre. Jeden Monat brennen sie die Speicher einer Stadt aus, und die Leute hungern. Die Hanse legt alles in deine Hand.`,
  nests:[4,5],fort:["Nebelburg","Eisenhorst","Schwarzer Fels","Thron der Armada"],pay:{g:5000000,j:10,rall:30,ship:10,q:QREWARD},
  start:a=>{gvBoss(a,["Die Rabenkrone","Der Eiserne Hai","Schwarzes Segel","Die Witwenmacherin"],4.5);gvBlock(a)},
  win:a=>{S.gv.crown=1},
  ev:(a,k,t,g,n)=>{if(k==="verkauf"&&g===0)gvHit(a,"korn",n)},
  goals:a=>[["Seefestungen der Armada ausheben",a.c.festung||0,4],["Flaggschiffe der Armada versenken",a.c.boss||0,4],[`Sperre vor ${T[HOME][0]} brechen`,a.c.sperre||0,1],["Getreide für die hungernden Städte",a.c.korn||0,5000],["Konvoi mit mindestens 15 Schiffen",gvConv(),15],["Städte mit Ansehen ab 80",T.filter((_,t)=>S.rep[t]>=80).length,20]]}];
const gvOpen=g=>g.grp==="hanse"||g.grp==="gilde",gvDef=id=>GV.find(g=>g.id===id),gvTi=(g,a)=>typeof g.ti==="function"?g.ti(a):g.ti;
const gvGoals=a=>gvDef(a.id).goals(a).map(([l,h,x])=>({l,h:Math.max(0,h),x}));
const gvMet=a=>gvGoals(a).every(o=>o.h>=o.x);
const gvPreview=g=>{const a={id:g.id,c:{}};g.setup?.(a);return a};
const gvPayText=g=>[`${f0(g.pay.g)} Taler`,g.pay.j?`${g.pay.j} Meisterbrief${g.pay.j>1?"e":""}`:"",g.pay.rall?`Ansehen überall +${g.pay.rall}`:"",g.pay.ship!=null?`${kEin(g.pay.ship,1)} ${KINDS[g.pay.ship][0]} der Güte ${100+(g.pay.q??50)}`:"",g.id==="g7"?"den Titel „Herr der See“ und für immer zollfrei am Sund":"",g.id==="p5"?"die Krone der Bruderschaft":""].filter(Boolean).join(", ");
function gvWhy(g){const G0=S.gv;if(G0.act.some(a=>gvDef(a.id).grp===g.grp))return"Erst das laufende Vorhaben dieser Art beenden.";if(G0.done[g.id])return"Schon erfüllt.";
 if(!gvOpen(g)&&!G0.tip[g.id])return`Davon weiß nur jemand in der Schenke von ${T[HOME][0]}.`;if(S.rank<g.rank)return`Erst ab Rang ${RANKS[g.rank][0]}.`;
 if(worth()<g.need)return`Erst ab ${f0(g.need)} Taler Vermögen.`;if((G0.fail[g.id]??-1e9)+GVRETRY>S.t)return`Wieder ab ${dstr(G0.fail[g.id]+GVRETRY)}.`;return g.req?.()||""}
function gvFort(a,k){const g=gvDef(a.id);let n=null;for(let i=0;i<5&&!n;i++)n=newNest(1.5,.5);if(!n)return null;
 const f=g.nests[1]*(g.fort.length>2&&k===g.fort.length-1?1.6:1);n.arms=n.arms.map(x=>Math.ceil(x*f));n.guns=sum(n.arms);n.crew=Math.round(n.crew*f);n.loot=Math.round(n.loot*f*2/100)*100;n.gv=a.id;
 n.name=g.fort[k%g.fort.length];return n}
function gvTake(id){const g=gvDef(id),w=gvWhy(g);if(w)return w;const a={id,start:Math.floor(S.t),end:Math.floor(S.t)+frist(g.days),c:{}};g.setup?.(a);S.gv.act.push(a);g.start?.(a);
 if(g.nests)for(let k=0;k<g.nests[0];k++)gvFort(a,k);
 say(`Großvorhaben angenommen: ${gvTi(g,a)}. Zeit bis ${dstr(a.end)}.${g.nests?" Wo die Festungen liegen, weiß keiner genau: Frag in den Schenken, jedes Gerücht macht das Suchgebiet kleiner.":""}${g.grp==="pirat"?" So geht es: Ein Kapitän mit 3 Sternen Piraterie hisst die schwarze Flagge, dann Händler antippen und angreifen. Wer dich sieht, bringt dich vor Gericht.":""}${g.grp==="see"?" Expeditionen starten im Rathaus von "+T[XPORT][0]+".":""}`);ev("grossvorhaben0");return""}
// Informanten in der Schenke der Heimatstadt: verraten geheime Vorhaben, sobald man reich genug ist
const gvNextTip=grp=>GV.find(g=>g.grp===grp&&!S.gv.done[g.id]&&!S.gv.tip[g.id]);
const gvTipCost=grp=>{const g=gvNextTip(grp);return g?Math.max(1500,Math.round(g.need*.005)):0};
function gvTip(grp){if(!present(HOME))return`Nur in der Schenke von ${T[HOME][0]}, mit Schiff im Hafen oder Kontor.`;const g=gvNextTip(grp),who=GVWHO[grp];
 if(!g)return`${who}: „Mehr weiß ich nicht. Komm wieder, wenn die Welt sich weitergedreht hat.“`;
 if(worth()<g.need||S.rank<g.rank)return`${who}: „Da gibt es was, aber nicht für jemanden wie dich. Komm wieder mit ${f0(g.need)} Talern Vermögen${S.rank<g.rank?` und dem Rang ${RANKS[g.rank][0]}`:""}.“`;
 const c=gvTipCost(grp);if(S.gold<c)return"Zu wenig Geld.";postGold("Informanten",-c);S.gv.tip[g.id]=1;ev("informant",HOME);
 say(`${who}: „${g.tip}“ Das Vorhaben steht jetzt im Kontorbuch hinter dem roten Band.`);return""}
function gvEv(k,t,g,n){for(const a of S.gv?.act||[]){if(k==="sieg"||k==="verkauf"||k==="gesetz")gvHit(a,k,n);gvDef(a.id).ev?.(a,k,t,g,n)}}
function gvRival(r,take,n=1){for(const a of S.gv?.act||[])gvDef(a.id).riv?.(a,r,take,n)}
function gvXEnd(c){for(const a of S.gv?.act||[])gvDef(a.id).xend?.(a,c)}
function gvSold(n){for(const a of S.gv?.act||[])gvDef(a.id).sell?.(a,n)}
// Gefahren während eines Großvorhabens: Feinde schlagen zurück, je höher die Stufe, desto härter
const gvTier=g=>Math.max(1,Math.log2(g.need/1e5)),GVRISK=1/40;
const GVDANGER={hanse:"Die Gegner schlagen zurück: Überfälle auf deine Schiffe, Schäden bis zum Untergang.",gilde:"Neider legen Feuer in Speichern und verderben Ladung.",pirat:"Die Hanse schickt Kopfgeldjäger, Spitzel verraten deine Fahrten.",see:"Sabotage im Hafen, verdorbene Vorräte, verlorene Leute."};
function gvShipHit(dmg,why){const L=S.ships.filter(s=>!s.away);if(!L.length)return;const s=pick(L);s.hp=Math.round(s.hp-dmg*(.7+R()*.6)/tough(s));loseArm(s);
 if(s.hp<=0&&S.ships.length>1){const V=bergen(s,members(convLead(s)).filter(m=>m!==s),verlNeu());lose(s);say(`${why} Die ${s.name} ist gesunken.${verlTx(V)}`);return}s.hp=Math.max(3,s.hp);say(`${why} Die ${s.name} ist schwer getroffen (Rumpf ${s.hp} %).`)}
function gvHunter(a,k,nm){if(S.pir.some(p=>p.gvh===a.id))return;const p=spawnPirate();if(!p)return;Object.assign(p,{name:nm,gvh:a.id,n:2,arms:p.arms.map(x=>Math.ceil(x*k)),crew:Math.round(p.crew*k),hp:90});p.guns=sum(p.arms);p.bounty=Math.round(p.bounty*k/10)*10;p.hint=hintOf(p);return p}
function gvRisk(a){const g=gvDef(a.id),tf=gvTier(g),r=R();
 if(g.grp==="hanse"){if(r<.6)gvShipHit(14+tf*7,`Rache für ${gvTi(g,a)}: Unbekannte überfallen dein Schiff in der Nacht.`);else{const t=pick(T.map((_,i)=>i).filter(i=>S.kon[i]));if(t!=null){const n=sum(S.kon[t].hold.map((h,j)=>{const m=Math.floor(h*(.1+.03*tf));if(m){S.kon[t].paid[j]-=S.kon[t].paid[j]/h*m;S.kon[t].hold[j]-=m}return m}));say(`Die Gegner des Großvorhabens plündern dein Kontor in ${T[t][0]}: ${n} Fass sind fort.`)}else gvShipHit(14+tf*7,"Ein Brandsatz fliegt an Deck.")}}
 else if(g.grp==="gilde"){const t=pick(T.map((_,i)=>i).filter(i=>S.kon[i]));if(t!=null&&r<.6){let n=0;S.kon[t].hold.forEach((h,j)=>{const m=Math.floor(h*(.12+.03*tf));if(m){S.kon[t].paid[j]-=S.kon[t].paid[j]/h*m;S.kon[t].hold[j]-=m;n+=m}});say(`Feuer im Speicher deines Kontors in ${T[t][0]}! ${n} Fass Ware sind verbrannt. Die Zünfte vermuten Neider.`)}
  else{const L=S.ships.filter(s=>!s.away&&sum(s.hold)>0);if(!L.length)return;const s=pick(L),j=s.hold.map((h,i)=>[h,i]).sort((x,y)=>y[0]-x[0])[0][1],m=Math.ceil(s.hold[j]*(.25+.05*tf));s.paid[j]-=s.paid[j]/s.hold[j]*Math.min(m,s.hold[j]);s.hold[j]=Math.max(0,s.hold[j]-m);say(`Auf der ${s.name} ist ${G[j][0]} verdorben, jemand hat Seewasser in den Laderaum gelassen: ${m} Fass über Bord.`)}}
 else if(g.grp==="pirat"){if(r<.55){const p=gvHunter(a,1.5+tf*.5,pick(["Kopfgeldjäger Brandt","Hansekogge Gerechtigkeit","Hauptmann Steen"]));if(p)say(`Die Hanse lässt dich jagen: ${p.name} ist hinter deinen Schiffen her.`)}else{const L=S.ships.filter(s=>s.at<0&&!s.away&&sum(s.hold)>0);if(!L.length)return gvShipHit(10+tf*6,"Ein Spitzel hat deine Fahrt verraten, ein Wachschiff fängt dich ab.");const s=pick(L),V=verlNeu();let n=0;for(const m of members(s))n+=loot(m,Math.min(WEGMAX,.2+.04*tf),V);say(`Ein Spitzel hat die Fahrt der ${s.name} verraten. Hanseknechte durchsuchen sie und nehmen ${n} Fass mit.${verlTx(V)}`)}}
 else{if(r<.5)gvShipHit(10+tf*6,"Sabotage im Hafen: Jemand hat den Rumpf angebohrt.");else{const c=Math.min(Math.max(0,S.gold),Math.round(g.need*.004*tf/3)*1);if(c>0){postGold("Großvorhaben",-c);say(`Deine Vorräte für das Großvorhaben sind verdorben. Neue kosten ${f0(c)} Taler.`)}const L=S.ships.filter(s=>!s.away&&s.crew>4);if(L.length){const s=pick(L),k=Math.ceil(s.crew*.15);s.crew-=k;say(`Fieber auf der ${s.name}: ${k} Mann sterben.`)}}}}
function gvEnd(a,ok){const G0=S.gv,g=gvDef(a.id),ti=gvTi(g,a);G0.act=G0.act.filter(x=>x!==a);S.nests=S.nests.filter(n=>n.gv!==a.id);S.pir=S.pir.filter(p=>p.gv!==a.id&&p.gvb!==a.id&&p.gvh!==a.id&&p.flot?.gv!==a.id);S.tipNest=S.tipNest.filter(id=>S.nests.some(n=>n.id===id));
 if(!ok){G0.fail[a.id]=Math.floor(S.t);let pen="";
  if(g.grp==="hanse"||g.grp==="gilde"){const c=Math.min(Math.max(0,S.gold),Math.round(g.need*.02));if(c>0)postGold("Vertragsstrafe",-c);T.forEach((_,t)=>fame(t,-3));pen=` Vertragsstrafe ${f0(c)} Taler, dein Ansehen sinkt überall.`}
  else if(g.grp==="pirat"){const p=spawnPirate();if(p){const k=1.5+gvTier(g)*.5;Object.assign(p,{name:"Gretes Rächer",n:2,arms:p.arms.map(x=>Math.ceil(x*k)),crew:Math.round(p.crew*k),hp:90});p.guns=sum(p.arms);p.bounty=Math.round(p.bounty*k/10)*10;p.hint=hintOf(p)}pen=" Grete ist wütend: Gretes Rächer jagt jetzt deine Schiffe."}
  else{const c=Math.min(Math.max(0,S.gold),Math.round(g.need*.01));if(c>0)postGold("Großvorhaben",-c);fame(HOME,-5);pen=` Die Geldgeber wollen ${f0(c)} Taler zurück.`}
  finMsg(`Das Großvorhaben „${ti}“ ist gescheitert${a.sunk?": Die Silberflotte ist gesunken, ihr Silber liegt auf dem Grund":", die Zeit ist um"}.${pen} In ${GVRETRY} Tagen kannst du es noch einmal versuchen.`);return}
 G0.done[a.id]=Math.floor(S.t);const p=g.pay;postGold("Großvorhaben",p.g,ti);if(p.j)S.jokers=(S.jokers||0)+p.j;if(p.rall)T.forEach((_,t)=>fame(t,p.rall));g.win?.(a);
 let extra="";if(p.ship!=null){if(S.ships.length<maxShips()){const v=newShip(p.ship,HOME,Math.min(QREWARD,p.q??50));S.ships.push(v);extra=` Im Hafen von ${T[HOME][0]} liegt die ${v.name} für dich bereit.`}else{postGold("Großvorhaben",shipPrice(p.ship,p.q??50));extra=" Für das Prachtschiff fehlt dir der Platz, du bekommst seinen Wert in Talern."}}
 ev("grossvorhaben");finMsg(`Großvorhaben erfüllt: ${ti}! Lohn: ${gvPayText(g)}.${extra}`)}
function gvDay(){const G0=S.gv;if(!G0)return;
 for(const a of[...G0.act]){const g=gvDef(a.id);
  if(S.t>=a.start+10&&R()<GVRISK)gvRisk(a);
  if(g.nests&&S.nests.filter(n=>n.gv===a.id).length<g.nests[0]-(a.c.festung||0))gvFort(a,a.c.festung||0);
  if(a.rid!=null&&!a.c.silber&&!a.sunk&&!S.riv.some(r=>r.id===a.rid))gvSilver(a);
  if(a.bn&&(a.c.boss||0)<a.bn.length)gvBoss(a,a.bn,a.bk);
  // Alte Vorhaben von vor kz-158 bekommen Ziel und Zeit nach
  if(a.id==="g6"){if(a.st==null){a.st=gvStadt();a.welle=Math.floor(S.t)+30;a.end=Math.max(a.end,Math.floor(S.t)+frist(720))}const w=a.c.wehr||0;if(w<3&&S.t>=a.welle&&!flotAn()&&flotNeu(a.st,{k:1.05+.2*w,n:4+w,name:["Die Vorhut der Armada","Die Armada","Die letzte Armada"][w],gv:a.id}))a.welle=S.t+9999;else if(w<3&&!flotAn()&&a.welle>S.t+400)a.welle=Math.floor(S.t)+20}
  if(a.id==="g7"){if(!a.c.sperre)gvBlock(a);if(S.t>=(a.burn??a.start+30)){a.burn=S.t+30;const t=pick(T.map((_,i)=>i).filter(i=>i!==HOME));for(let k=0;k<NG;k++)S.stock[t][k]*=.6;fame(t,-2);say(`Die Schwarze Armada hat die Speicher von ${T[t][0]} geplündert. Die Leute dort hungern.`)}}
  if(gvMet(a))gvEnd(a,true);else if(a.end<=S.t||a.sunk)gvEnd(a,false)}
 for(const g of GV){if(G0.off[g.id]||G0.done[g.id]||worth()<g.need||S.rank<g.rank)continue;
  if(gvOpen(g)){if(!gvWhy(g)){G0.off[g.id]=1;finMsg(`Ein Großvorhaben wartet: „${gvTi(g,gvPreview(g))}“. Lohn ${gvPayText(g)}. Im Kontorbuch hinter dem roten Band annehmen.`)}}
  else if(!G0.tip[g.id]&&!G0.act.some(a=>gvDef(a.id).grp===g.grp)&&!(g.req?.())){G0.off[g.id]=1;say(`In der Schenke von ${T[HOME][0]} hat ${GVWHO[g.grp]} nach dir gefragt. Es soll um etwas Großes gehen.`)}}}
// ---------- Messen: feste Termine im Jahr, dort zahlen Händler aus aller Welt mehr ----------
// [Stadt, Monat, Waren, Name]; Monat wie month(), eine Messe dauert die erste Monatshälfte
const FAIRS=[[9,2,[7,28],"Bernsteinmesse"],[22,5,[6,25],"Tuchmesse"],[14,8,[23,2],"Heringsmarkt"],[21,9,[13],"Weinmarkt"],[5,0,[14,26],"Pelzmarkt"]],FAIRDAYS=15,FAIRSELL=1.35;
// Nächster Beginn (oder laufender) einer Messe ab Zeitpunkt t
function fairStart(i,t=S.t){const m=FAIRS[i][1];let a=m*30-60;a+=Math.floor((t-a)/360)*360;if(a+FAIRDAYS<=t)a+=360;return a}
const fairLive=i=>{const a=fairStart(i);return S.t>=a&&S.t<a+FAIRDAYS},fairOn=(t,g)=>FAIRS.some((f,i)=>f[0]===t&&f[2].includes(g)&&fairLive(i));
function fairDay(){const d=Math.floor(S.t);FAIRS.forEach((f,i)=>{const a=fairStart(i),gs=f[2].map(g=>G[g][0]).join(" und ");
 if(Math.floor(a)-30===d)say(`In 30 Tagen beginnt ${/markt$/.test(f[3])?"der":"die"} ${f[3]} in ${T[f[0]][0]}. Dort zahlen Händler für ${gs} ein Drittel mehr.`);
 if(Math.floor(a)===d)say(`${/markt$/.test(f[3])?"Der":"Die"} ${f[3]} in ${T[f[0]][0]} hat begonnen! ${FAIRDAYS} Tage lang zahlen Händler für ${gs} ein Drittel mehr.`);
 // Käufer von weit her nehmen täglich Ware mit
 if(fairLive(i))for(const g of f[2])S.stock[f[0]][g]*=.9})}
// ---------- Sundzoll: wer den Sund bei Kopenhagen passiert, zahlt auf die Ladung ----------
// SUND südlich, SUNDN nördlich von Kopenhagen (bei Helsingör); je Fahrt wird nur einmal gezahlt
const SUND=[1190,1430,46],SUNDN=[1168,1290,30],SUNDT=14,ZOLL=.025,SMUGP=.35;
const cargoV=s=>sum(members(s).map(m=>sum(m.hold.map((n,g)=>n*G[g][1]))));
const zollF=()=>(S.gv?.crown?0:1)*(1-.1*Math.max(0,S.rank-7))*(S.mayor.includes(SUNDT)||S.elder?.me?.5:1)*(S.zoll??1)*(lawOn("zoll")?.5:1);
const zollTxt=()=>String(Math.round(ZOLL*zollF()*1000)/10).replace(".",",");
// Ab welchem Tag Piraten jagen (0 = noch nicht). Karriere: ab der Übung in Kapitel 6; wer sie abhakt oder liegen lässt, bekommt sie trotzdem
const pirOn=()=>{const c=S.car,on=S.t>90&&S.rank>=1;return c?c.pir||(c.done.L53&&on||S.t>360&&S.rank>=2?90:0):on?90:0};
function sund(s){if(taleDone("S10"))return;if(S.car&&!S.car.sund&&!pirOn())return;const v=cargoV(s),fee=Math.round(v*ZOLL*zollF());if(fee<5)return;
 if(s.smug){const risk=Math.max(.08,SMUGP-.06*(sk(s,4)-1)-.03*(sk(s,0)-1));
  if(R()<risk){const V=verlNeu(),n=sum(members(s).map(m=>loot(m,WEGMAX,V)));
   const fine=Math.min(S.gold,fee*3);postGold("Schmuggelstrafe",-fine);flow(s,-fine);routeEntry(s,-fine,"Zoll");fame(SUNDT,-5);ev("erwischt",SUNDT,null,1);
   say(`Die Zöllner am Sund erwischen die ${s.name} beim Schmuggeln! ${n} Fass beschlagnahmt, ${fine} Taler Strafe. Kopenhagen ist verärgert.${verlTx(V)}`);return}
  ev("schmuggel",SUNDT,null,1);ev("sundzoll",SUNDT,null,1);ev("zollgespart",SUNDT,null,fee);say(`Die ${s.name} schlüpft im Dunkeln am Sund vorbei. Gespart: ${fee} Taler Zoll.`);return}
 const pay=Math.min(S.gold,fee);postGold("Sundzoll",-pay);flow(s,-pay);routeEntry(s,-pay,"Zoll");S.zollSum=(S.zollSum||0)+pay;ev("sundzoll",SUNDT,null,1);ev("zoll",SUNDT,null,pay);
 say(`Die ${s.name} zahlt am Sund ${f0(pay)} Taler Zoll (${zollTxt()} % der Ladung).`)}

// ---------- Monopol: eine Ware in einer Stadt beherrschen (S.mono={t,g,n,d,best}) ----------
// Ein Tag zählt, wenn das Lager der Stadt unter 20 % des Normalen liegt und du mindestens n Fass der Ware hast (Schiffe und Kontore).
// Jeder Tag kostet Ansehen dort, die Leute murren über Wucher.
const haveAll=g=>sum(S.ships.map(s=>s.hold[g]))+sum(kontors().map(k=>k.hold[g]));
function monoDay(){const m=S.mono;if(!m)return;const ok=S.stock[m.t][m.g]<baseT(m.t,m.g)*.2&&haveAll(m.g)>=m.n;
 if(ok){m.d++;m.best=Math.max(m.best||0,m.d);fame(m.t,-.4);if(m.d===1)say(`Der ${G[m.g][0]} in ${T[m.t][0]} ist knapp, und fast alles liegt in deinen Speichern. Die Leute murren.`);if(m.d%5===0)ev("monopoltag",m.t,m.g,5)}else m.d=0}
// ---------- Blockade: Piraten liegen vor einem Hafen, die Stadt verarmt ----------
function blockDay(){for(const p of S.pir)if(p.block!=null)for(let g=0;g<NG;g++)S.stock[p.block][g]*=.97}

// ---------- Ware abgeben: Schulden in Ware (Erbe), Spenden im Hungerwinter ----------
// Nimmt aus Schiffen im Hafen, dann aus dem Kontor. Gibt die Zahl der abgegebenen Fass zurück.
function give(t,g,n){let k=0;for(const x of[...S.ships.filter(s=>s.at===t&&!s.away),...(S.kon[t]?[S.kon[t]]:[])]){const m=Math.min(n-k,x.hold[g]);if(m<=0)continue;x.paid[g]-=x.paid[g]/x.hold[g]*m;x.hold[g]-=m;k+=m;if(k>=n)break}
 if(!k)return 0;ev("abgabe",t,g,k);if(g===0&&S.hunger?.ts.includes(t)){ev("hunger",t,0,k);ev("gespendet",t,0,k);merit(t,civicGain(t,hungerRep(t,k)))}return k}
/* Führt eine Abgabe aus (tu) und sagt, was sie gebracht hat: n Fass, rep/mer [[Stadt, plus, jetzt]] Ansehen und Verdienste,
   job [Lohn, Rest, Auftrag], auf Karriereaufgaben [[Name, Ziel, Stand, von]], sp Spende im Hungerwinter. Nichts abgegeben: null */
function abErg(t,g,tu,j){const h=haveAt(t,g),r=[...S.rep],m=[...S.merit],prog=()=>S.car?carIds().map(id=>[id,carProg(id)]):[],a=prog(),jt=j&&jobText(j),sp=!j&&g===0&&!!S.hunger?.ts.includes(t);
 if(!tu())return null;const p=new Map(prog()),plus=(neu,alt)=>neu.map((v,i)=>[i,(v||0)-(alt[i]||0),v||0]).filter(x=>x[1]>.049);
 return{t,g,n:h-haveAt(t,g),rep:plus(S.rep,r),mer:plus(S.merit,m),sp,left:civicLeft(t),job:j?[j.pay,S.jobs.includes(j)?j.n:0,jt]:null,
  auf:a.flatMap(([id,L])=>L.map((x,i)=>[CARM[id].ti,x[2],p.get(id)?.[i]?.[0]??x[1],x[1],x[0]]).filter(x=>x[2]>x[4]).map(x=>x.slice(0,4)))}}
// Was eine Getreidespende im Hungerwinter an Ansehen bringt
const hungerRep=(t,n)=>Math.max(0,Math.min(civicLeft(t),100-S.rep[t],n*.08/patronScale()));
const haveAt=(t,g)=>sum(S.ships.filter(s=>s.at===t&&!s.away).map(s=>s.hold[g]))+(S.kon[t]?.hold[g]||0);
// ---------- Hungerwinter: drei Städte ohne Korn (S.hunger={ts,end}) ----------
function hungerDay(){const h=S.hunger;if(!h)return;if(S.t>h.end){delete S.hunger;say("Der Hungerwinter ist vorbei.");return}for(const t of h.ts){S.stock[t][0]*=.85;S.pop[t]=Math.max(1500,S.pop[t]*.9995)}}
// ---------- Pest: Quarantäne zehn Tage nach einem Besuch in der Pest-Stadt ----------
function pestDay(){if(S.pest&&S.t>S.pest.end)delete S.pest;for(const s of S.ships)if(s.pest&&S.t>=s.pest){s.pest=0;ev("quarantaene");say(`Die Quarantäne der ${s.name} ist vorbei. Niemand an Bord ist krank.`)}}
// ---------- Der Verräter: einer deiner Kapitäne verkauft deine Fahrten an Piraten (S.trait={id,asked,clues}) ----------
const TRAITF=[c=>[`Der Verräter ist ${capAge(c)>40?"älter":"jünger"} als vierzig.`,x=>capAge(x)>40===capAge(c)>40],c=>[`Er versteht sich am besten auf ${CSK[c.sk.indexOf(Math.max(...c.sk))]}.`,x=>x.sk.indexOf(Math.max(...x.sk))===c.sk.indexOf(Math.max(...c.sk))],
 c=>[`Man nennt ihn ${CTR[c.tr][0].toLowerCase()}.`,x=>x.tr===c.tr],c=>{const s=S.ships.find(v=>v.id===c.ship);return[`Er führt ${s?kEin(s.k,1)+" "+KINDS[s.k][0]:"gerade kein Schiff"}.`,x=>{const v=S.ships.find(y=>y.id===x.ship);return(v?.k??-1)===(s?.k??-1)}]},c=>[`Sein Name beginnt mit ${c.name[0]}.`,x=>x.name[0]===c.name[0]]];
const TRAITPAY=300;
function traitWhy(t){const r=S.trait;if(!r)return"Gerade sucht niemand einen Verräter.";if(r.asked[t])return"Hier hast du schon gefragt.";if(!present(t))return"Nur mit Schiff im Hafen oder Kontor.";if(S.gold<TRAITPAY)return`Das kostet ${TRAITPAY} Taler.`;return""}
function traitClue(t){if(traitWhy(t))return"";const r=S.trait,c=S.caps.find(x=>x.id===r.id);if(!c){delete S.trait;return""}postGold("Hinweise",-(TRAITPAY));r.asked[t]=1;const others=S.caps.filter(x=>x!==c),fs=TRAITF.map(f=>f(c)),good=fs.filter(([x,ok])=>!r.clues.includes(x)&&others.some(o=>!ok(o))),f=pick(good.length?good:fs);r.clues.push(f[0]);ev("verratspur",t);return f[0]}
function accuse(id){const r=S.trait,c=S.caps.find(x=>x.id===id);if(!r||!c)return"";if(id===r.id){fireCap(c);delete S.trait;ev("entlarvt");fame(HOME,3);const x=`Kapitän ${c.name} gesteht. Seit Monaten hat er den Piraten deine Fahrten verraten. Er ist entlassen, die Wache holt ihn.`;say(x);return x}
 fireCap(c);fame(HOME,-3);ev("falschbeschuldigt");const x=`Kapitän ${c.name} war es nicht. Gekränkt verlässt er dein Haus. Der Verräter ist noch an Bord.`;say(x);return x}

// ---------- Deck: wo welche Waffe steht ----------
// s.deck hat einen Eintrag je Waffenplatz (Waffe oder null). Platz k liegt auf Seite k%2 (0 Backbord, 1 Steuerbord), Reihe k>>1.
// Gekaufte Waffen kommen in den ersten freien Platz (abwechselnd links, rechts), verkaufte gehen hinten weg. Tauschen mit deckSwap.
function deckOf(s){const n=slotMax(s);let d=(s.deck||[]).slice();
 WPN.forEach((_,i)=>{let have=d.filter(x=>x===i).length;for(let k=d.length-1;k>=0&&have>(s.arms[i]||0);k--)if(d[k]===i){d[k]=null;have--}});
 const over=d.slice(n).filter(x=>x!=null);d=d.slice(0,n);while(d.length<n)d.push(null);for(const x of over){const j=d.indexOf(null);if(j>=0)d[j]=x}
 WPN.forEach((_,i)=>{let have=d.filter(x=>x===i).length;while(have<(s.arms[i]||0)){const j=d.indexOf(null);if(j<0)break;d[j]=i;have++}});return s.deck=d}
function coolGuns(rows,dt){
 for(const row of rows)for(let i=0;i<row.length;i++)row[i]=Math.max(0,row[i]-dt)
}
const deckSide=(s,sd)=>{const a=WPN.map(()=>0);deckOf(s).forEach((x,k)=>{if(x!=null&&k%2===sd)a[x]++});return a};
function deckSwap(s,a,b){const d=deckOf(s);if(a===b||a<0||b<0||a>=d.length||b>=d.length)return false;[d[a],d[b]]=[d[b],d[a]];return true}

// Monatliche Zahlungsströme. Der Spielstand enthält nur Werte, keine Funktionen.
let booking="",bookWas="";
function postGold(source,delta,was=""){
 booking=source;bookWas=was;try{S.gold+=delta}finally{booking=bookWas=""}
}
/* Woher das Geld kam (Chronik). S.gross: große Einnahmen [Tag, Posten, Taler, Text, 1 wenn Ware statt Bargeld], neueste zuerst.
   S.grossH sammelt den laufenden Tag, am nächsten Tag kommt daraus in S.gross, was groß genug ist. S.yr.q: Saldo je Posten im Jahr */
const HANDELQ=/^(Route|Verwalter|Kontor|Handel) /,grossAb=(o,q)=>Math.max(1000,(o.hist?.[o.hist.length-1]?.[1]||0)*.005)*(HANDELQ.test(q)?4:1);
function grossTag(o,q,was,n,ware){const d=Math.floor(o.t);let h=o.grossH;if(h?.d!==d){o.gross=grossListe(o);h=o.grossH={d,a:[]}}const e=h.a.find(x=>x[0]===q&&x[1]===was);if(e)e[2]+=n;else h.a.push([q,was,n,...(ware?[1]:[])])}
const grossListe=(o=S)=>[...(o.grossH?.a||[]).filter(e=>e[2]>=grossAb(o,e[0])).map(([q,w,n,g])=>[o.grossH.d,q,Math.round(n),w,...(g?[1]:[])]).reverse(),...(o.gross||[])].slice(0,60);
// Stände von vor kz-103: was noch in Glocke und Kassenbuch steht, einmal übernehmen
function grossInit(){if(S.gross)return;S.gross=[];const zahl=x=>+x.replace(/\./g,"");
 for(const[,d,x]of S.box||[]){let m,e;if(m=x.match(/Ehrenaufgabe „(.+?)“.*?, ([\d.]+) Taler/))e=[d,"Ehrungen",zahl(m[2]),`Ehrenaufgabe „${m[1]}“`];
  else if(m=x.match(/^Aufgabe der Jahreszeit: (.+?)\. ([\d.]+) Taler/))e=[d,"Aufträge",zahl(m[2]),"Aufgabe der Jahreszeit: "+m[1]];
  else if(m=x.match(/^Großvorhaben erfüllt: (.+)! Lohn: ([\d.]+) Taler/))e=[d,"Großvorhaben",zahl(m[2]),m[1]];
  else if(m=x.match(/^Treibgut geborgen! Die (.+) hat jetzt (\d+) (.+) mehr im Laderaum/)){const g=G.find(o=>o[0]===m[3]);if(g)e=[d,"Treibgut",m[2]*g[1],`${m[2]} ${m[3]}, geborgen von der ${m[1]}`,1]}
  if(e&&e[2]>=grossAb(S,e[1]))S.gross.unshift(e)}
 if(S.yr&&!S.yr.q){S.yr.q={};for(const r of S.cash||[])if(year(r.month*30)===S.yr.y)for(const[k,[a,b]]of Object.entries(r.parts||{}))S.yr.q[k]=(S.yr.q[k]||0)+a-b}}
function tradeSource(x){
 if(x.kon)return (MGR?"Verwalter · ":"Kontor · ")+T[x.at][0];
 const lead=shipOfId(x.lead)||x;
 return lead.route?"Route · "+lead.name:"Handel von Hand"
}
function cashBook(o){
 let coins=o.gold;
 Object.defineProperty(o,"gold",{enumerable:true,configurable:true,get(){return coins},set(next){
  const delta=next-coins;coins=next;
  if(!delta)return;
  if(delta>0&&next>=200000)unsealLetters(o);
  const month=Math.floor(o.t/30),rows=o.cash??=[];
  if(rows[0]?.month!==month){rows.unshift({month,income:0,expense:0});rows.length=Math.min(12,rows.length)}
  const book=rows[0],parts=book.parts??={};
  if(!book.started&&(book.income||book.expense))parts["Vor dem Update"]=[book.income,book.expense];
  book.started=true;
  const wo=booking||"Sonstiges",pair=parts[wo]??=[0,0];
  if(delta>0)grossTag(o,wo,bookWas,delta);if(o.yr){const q=o.yr.q??={};q[wo]=(q[wo]||0)+delta}
  pair[delta>0?0:1]+=Math.abs(delta);
  book[delta>0?"income":"expense"]+=Math.abs(delta)
 }})
}
// Routenbuch: net ist alles zusammen, cost nur Schiffskosten (Mannschaft samt Rumpf, Reparatur, Zoll, aufgeteilt in art); Ware = net - cost
// Verkauf einer Ware auf der Route: q Fass mit w Gewinn. r.wg = {m Monat, a: dieser, b: voriger Monat} mit {Ware: [Fass, Gewinn]}
function rWin(r,g,q,w){r.earn+=w;if(!q)return;const m=Math.floor(S.t/30);if(r.wg?.m!==m)r.wg={m,a:{},b:r.wg?.m===m-1?r.wg.a:{}};const e=r.wg.a[g]??=[0,0];e[0]+=q;e[1]+=w}
function routeEntry(s,amount,cost){
 const r=s.route;if(!r||!amount)return;
 const rows=r.books??=[],month=Math.floor(S.t/30);
 if(rows[0]?.month!==month){rows.unshift({month,net:0,cost:0});rows.length=Math.min(12,rows.length)}
 rows[0].net+=amount;r.leg=(r.leg||0)+amount;if(cost){rows[0].cost=(rows[0].cost||0)+amount;const a=rows[0].art??={};a[cost]=(a[cost]||0)+amount;r.legC=(r.legC||0)+amount}
}
function routeArrival(s){
 const r=s.route;
 if(r.source!=null){
  const list=r.legs??=[];list.unshift({from:r.source,to:s.at,day:Math.floor(S.t),net:r.leg||0,cost:r.legC||0});if(list.length>12)list.pop()
 }
 r.source=s.at;r.leg=0;r.legC=0
}
// Wirtschaftsblatt eines Betriebs für die Anzeige: Menge pro Woche, Kosten, Gewinn, Amortisation
function bizStats(k,g){
 const t=k.at,n=k.biz[g]||0,b=bizInfo(g),need=NEED[g]||[],full=bizFull(k,g),max=bizFull(k,g,1)*7;
 const days=need.length?Math.min(...need.map(([i,q])=>full?k.hold[i]/(q*full):0)):Infinity;
 const now=n?bizLage(k,g).ist:0;
 const inUnit=need.reduce((a,[i,q])=>a+q*(k.hold[i]>0?k.paid[i]/k.hold[i]:buyP(t,i)),0);
 const week=n?bizWoche(k,g):0,unit=now>0?inUnit+week/now:null,mp=sellP(t,g),prof=now>0?now*(mp-unit):-week;
 return{n,b,max,now,use:max?now/max:0,days,unit,mp,prof,week,amort:prof>0?n*bizCost(g)/prof*7/30:null,bonus:bizBonus(n),nb:nbBonus(t,g),season:bizSeason(g),staff:n?bizLeute(k,g):0}
}
/* Was ein Betrieb gerade pro Woche herstellt und was ihm fehlt: soll (alles da), ist, weg = [[Grund, Stück pro Woche, Art]], mis = fehlende Zutaten, kauf = Zutaten vom Markt.
   Rechnet wie work(): die Betriebe nehmen ihre Zutaten der Reihe nach aus demselben Lager. k.h7[g] = echte Menge der letzten 7 Tage */
function bizLage(k,g){
 const t=k.at,lab=townLabor(t),h=[...k.hold];let platz=space(k);
 for(let i=0;i<=g;i++){if(!k.biz[i])continue;
  const need=NEED[i]||[],l=lastVon(k,i)[0],js=bizSeason(i),basis=l&&js?bizFull(k,i,1)/(l*js):bizOut(i)*k.biz[i]*bizBonus(k.biz[i])*nbBonus(t,i),full=basis*l*js*lab.rate;
  const da=([a,q])=>(h[a]+(h[a]<full*q?zutatMarkt(k,i,a):0))/q,lag=Math.max(0,Math.min(full,platz/BULK[i])),out=Math.min(lag,...need.map(da));
  if(i===g){const soll=basis*Math.max(1,js)*Math.max(1,l),weg=[],zu=(w,n,a)=>{if(n*7>=.5)weg.push([w,n*7,a])};let mis=[];
   if(!l)zu("Du hast ihn geschlossen",soll,"zu");else{
    const j=soll*Math.min(1,js),u=j*Math.min(1,l);zu(`Im ${SEASON[season()]} geht weniger`,soll-j,"zeit");zu(`Auslastung steht auf ${Math.round(l*100)} %`,j-u,"last");
    zu(lab.missing===1?"In der Stadt fehlt 1 Arbeitskraft":`In der Stadt fehlen ${lab.missing} Arbeitskräfte`,u-full,"leute");
    zu("Das Lager ist voll",full-lag,"lager");if(out<lag){mis=need.filter(x=>da(x)<lag).map(x=>x[0]);zu(`Es fehlt ${mis.map(a=>G[a][0]).join(" und ")}`,lag-out,"zutat")}}
   const h7=k.h7?.[g];return{soll:soll*7,ist:out*7,weg,mis,kauf:need.filter(([a,q])=>out>0&&h[a]<out*q).map(x=>x[0]),h7:h7?.length?sum(h7):null}}
  need.forEach(([a,q])=>h[a]=Math.max(0,h[a]-q*out));h[i]+=out;platz-=out*BULK[i]
 }
 return{soll:0,ist:0,weg:[],mis:[],kauf:[],h7:null}}
function plantStatus(k,g){
 if(!k.biz[g])return "";if(!lastVon(k,g)[0])return"Geschlossen";const L=bizLage(k,g),w=[...L.weg].filter(x=>x[2]!=="zeit"&&x[2]!=="last").sort((a,b)=>b[1]-a[1])[0];
 return w?`${L.ist<.5?"Stillstand":"Gedrosselt"} · ${w[0]}`:L.kauf.length?`Läuft · kauft ${L.kauf.map(i=>G[i][0]).join(" und ")} am Markt`:"Produktionsbereit"
}
function fleetOrder(ids,t){
 if(!T[t])return [];
 return S.ships.filter(s=>ids.includes(s.id)).map(s=>{
  const why=s.lead?"im Konvoi":s.route?"Route aktiv":s.work?"in der Werft":s.at===t?"schon vor Ort":s.chase?"auf Verfolgung":short(s)?"zu wenig Mannschaft":stuck(s);
  if(!why)order(s,{t});
  return s.name+" · "+(why||(s.to===t?"Kurs "+T[t][0]:"kein Kurs möglich"))
 })
}
function sailorTale(c,what){
 const log=c.journal??=[];log.unshift({day:Math.floor(S.t),what});if(log.length>6)log.pop()
}
function askLookouts(t){
 if(!S.ships.some(s=>s.at===t&&!s.away))return "Frag mit einem Schiff im Hafen nach.";
 if((S.watchUntil?.[t]||0)>S.t)return `Die Seeleute haben noch nichts Neues gehört. Frag ab dem ${dstr(S.watchUntil[t])} wieder.`;
 const [px,py]=T[t].slice(1,3),dist=p=>Math.hypot(p.x-px,p.y-py);
 const priority=p=>(recentReport(p)?4:0)+(S.jobs.some(j=>j.pid===p.id)?0:2)+dist(p)/800;
 // Wo der Dieb deiner Schiffe steckt, weiß hier keiner: das zeigt nur der Suchkreis (spur.js). Hast du auf ihn zugleich einen Auftrag aus dem Rathaus, darfst du fragen
 const p=S.pir.filter(p=>dist(p)<800&&(!spurOf(p)||S.jobs.some(j=>j.pid===p.id))).sort((a,b)=>priority(a)-priority(b))[0];
 if(!p)return S.spur?.length?`Von ${undTx(S.spur.map(o=>o.nm))} hat hier keiner etwas gehört. Sobald jemand ${S.spur.length>1?"einen von ihnen":"ihn"} sichtet, erscheint ein Suchkreis auf der Karte.`:"Hier in der Gegend hat gerade keiner Piraten gesehen. Frag in einer anderen Stadt.";
 (S.watchUntil??={})[t]=S.t+3;
 // q = erfragt: nur dann zeigt die Karte den Suchkreis. Wer Piraten selbst sichtet, bekommt danach keinen (der Tageswechsel schreibt den Bericht ohne q neu)
 p.report={...hintOf(p),q:1};return p.name+" wurde bei "+T[p.report.t][0]+" gesehen. Das Suchgebiet ist sieben Tage markiert."
}
const recentReport=p=>p.report&&S.t<p.report.d+7?p.report:null;

const fixedCosts={crew:"Matrosen",hulls:"Schiffsunterhalt",kon:"Kontore und Betriebe",homes:"Hausunterhalt",caps:"Kapitäne",inf:"Informanten",htag:"Flottenabgabe"};
const fixedSum=L=>sum(Object.keys(fixedCosts).map(k=>L[k]));
function costPlan(){
 const L={crew:sum(S.ships.map(s=>s.crew*WAGE)),hulls:sum(S.ships.map(s=>s.cap/120)),kon:sum(kontors().map(kontorCost)),homes:sum(T.map((_,t)=>homeCost(t))),rent:sum(T.map((_,t)=>rentOf(t))),pay:SALARY*S.mayor.filter(t=>!isOwn(t)).length+ownPay()+(S.elder?.me?ELDERPAY:0)+(RANKPAY[S.rank]||0),caps:sum(S.caps.map(c=>c.train?0:capWage(c))),inf:S.inf.length*infPay(),htag:lawOn("flotte")?FLOTTEPAY*S.ships.length:0,interest:S.debt*.0012,tax:ownTaxes()};
 for(const k in L)L[k]=Math.round(L[k]);for(const k of["crew","hulls","kon","homes","caps"])L[k]=Math.round(L[k]*dif("kost"));return L
}
function weeklyNet(){const L=costPlan();return (L.rent+L.pay+L.tax)*7-fixedSum(L)-Math.round(S.debt*(1.0012**7-1))}

// Ein gemeinsamer Auftrag darf nur Ware aus dem Zielhafen verbrauchen.
function deliverySources(t){return [...S.ships.filter(s=>s.at===t&&!s.away),S.kon[t]].filter(Boolean)}
function deliverTogether(j,t,only){
 if(!S.jobs.includes(j)||j.type!=="lief"||dest(j)!==t)return false;
 const all=deliverySources(t),sources=only?all.filter(x=>x===only):all;
 const available=sum(sources.map(x=>x.hold[j.g]));
 if(!available||!j.bulk&&available<j.n)return false;
 const amount=Math.min(available,j.n);let left=amount;
 for(const x of sources){
  const have=x.hold[j.g],take=Math.min(left,have);if(!take)continue;
  x.paid[j.g]*=(have-take)/have;x.hold[j.g]-=take;left-=take;
  if(!left)break
 }
 S.stock[t][j.g]+=amount;
 if(amount<j.n){j.n-=amount;return true}
 if(j.bulk){j.n=j.bulk;delete j.bulk}
 done(j);return true
}

// Ein Haushalt entsteht erst mit dem Einzug. Direkte Zu- und Abgänge werden
// einmalig gegen die vorige Belegung gebucht, unabhängig vom natürlichen Wachstum.
function neighborhood(t,w=townLabor(t)){
 const n=w.tenants+w.publicPeople,food=season()===3?.023:.018;
 const needs=[[0,food],[2,.012],[1,season()===3?.02:.006],[25,.0025],[T[t][4][0],.006]];
 const daily=new Map();
 for(const [g,q] of needs)daily.set(g,(daily.get(g)||0)+n*q);
 const use=[...daily],fed=use.length?Math.min(1,...use.map(([g,q])=>q?S.stock[t][g]/(q*4):1)):1;
 const extra=Math.max(0,w.available-w.jobs);
 return {use,fed,extra,output:1+Math.min(.3,extra/200,n/250)*fed}
}
function settleHomes(t){if(S.hzu?.[t])S.hzu[t]=HOUSE.map((_,i)=>hzu(t,i));if(isOwn(t))return;
 const last=S.residents??=T.map(()=>0);
 if(!last[t]&&!S.homes[t].some(Boolean)&&!S.arcs?.[t]?.publicBeds)return;
 const w=townLabor(t),delta=w.tenants+w.publicPeople-(last[t]||0);
 if(!isOwn(t))S.pop[t]=clamp(S.pop[t]+delta,1500,25000);last[t]=w.tenants+w.publicPeople;
 const a=neighborhood(t,w);
 useUp(t,a.use);
 if(a.output>1)for(const g of T[t][3]){
  const made=(a.output-1)*baseT(t,g)*.08*prodS(g)*inputs(t,g);
  S.stock[t][g]+=Math.min(made,Math.max(0,baseT(t,g)*2.5-S.stock[t][g]))
 }
}

// Der erste Teil versorgt die Stadt, der zweite schafft Wohnraum,
// der dritte braucht tatsächlich erzeugte Ware aus dem lokalen Kontor.
/* Neun Geschichten haben einen eigenen zweiten Teil (letztes Feld):
   {gast:Stadt} einen Reisenden dort im Rathaus abholen, {kampf:"Name"} einen Seeräuber vor der Stadt vertreiben,
   {wahl:[[Knopf,Antwort,{g Taler,rep Ansehen,dritte Aufgabe leichter um "leicht"}],…]} eine Entscheidung */
const CITY_ARCS=[
 ["Die Netze von Bergen","Liva","Die Wintervorräte der Fischer sind verdorben.","Die Netzflicker schlafen noch im Bootshaus.","Die erste Ausfahrt soll den neuen Fischmarkt füllen.",0,2],
 ["Harz an den Händen","Arne","Die Pechsieder teilen ihren letzten Laib.","Die Waldarbeiter brauchen ein Dach am Fluss.","Wir wollen die Planken für den ersten eigenen Lastkahn sägen.",0,1],
 ["Der Klang des Erzes","Jorunn","Den Knappen fehlt Holz zum Abstützen der Stollen.","Die Schmelzer wollen ihre Familien nachholen.","Für den Rat gießen wir eine Glocke aus heimischem Eisen.",1,5],
 ["Licht im Eis","Aino","Das Mehl reicht nur noch bis zum ersten Frost.","Unsere Kinder husten, und der einzige Heiler sitzt in Stockholm fest. Hol ihn her, bevor das Eis kommt.","Die erste Pelzauktion soll den Winter überbrücken.",0,14,{gast:2,wer:"den Heiler"}],
 ["Das gestickte Segel","Eeva","Die Witwen nähen für die Werft. Das Tuch ist aus.","Die Näherinnen ziehen vom Land an den Kai.","Mit dem ersten Fang finanzieren wir ihre Werkstatt.",6,2],
 ["Der Bienenhof","Olga","Für die Imker fehlen Werkzeuge.","Am Waldrand warten neue Familien auf Wohnraum.","Die erste Honigernte ist für die Kinder des Hafens.",15,9],
 ["Ein Tau für zwei Ufer","Fiete","Die Zimmerleute am Fährsteg brauchen Werkzeug.","Die Seiler wollen bei der Fähre wohnen.","Ein Hanffeld soll den Nachschub für die Taue sichern.",15,16],
 ["Das Brot der Bäckerin","Ilze","Die Backstube braucht Salz.","Die Gesellen kehren erst mit eigenen Kammern zurück.","Mahle das erste Korn vom neuen Feld.",3,0],
 ["Der goldene Strand","Mara","Die Schleifer tauschen ihren letzten Schmuck gegen Käse.","Nachts landen Strandräuber und nehmen, was wir geschliffen haben. Ihr Anführer liegt mit seinem Boot vor der Küste.","Für das erste Zunftsiegel fehlt geschliffener Bernstein.",12,7,{kampf:"Der Strandräuber"}],
 ["Die Kette der Zunft","Lew","Ohne Eisen stehen die kleinen Bohrer still.","Die Goldschmiede ziehen mit ihren Kindern ein.","Jedes Glied der Amtskette soll aus unserer Stadt kommen.",5,28],
 ["Das weiße Gold","Gesche","Die Fassmacher warten auf trockenes Holz.","Die Salzsieder wollen den Winter hier bleiben.","Die Saline soll die neue Heringspackerei beliefern.",1,3],
 ["Der leere Krug","Jens","Die Brauer versprechen Met, doch es fehlt Honig.","Zwei streiten um die Zunftstube: der reiche Barthel, der dafür zahlt, und die junge Dörte, die besser braut. Du entscheidest.","Zur Eröffnung der Zunftstube brauchen wir heimisches Bier.",9,4,{wahl:[["Barthel bekommt sie","Barthel schiebt dir einen Beutel zu. Die Brauer schütteln den Kopf.",{g:1500,rep:-3}],["Dörte bekommt sie","Dörte stellt noch am selben Tag die Kessel auf.",{rep:5,leicht:.35}]]}],
 ["Das rote Tor","Tove","Der Baumeister hat keinen Hammer mehr.","Die Pfeiler stehen, aber den Bogen kann nur einer mauern. Meister Volkwin wohnt in Lübeck. Bring ihn her.","Brenne den ersten Satz Ziegel für das Hafentor.",15,10,{gast:10,wer:"Meister Volkwin"}],
 ["Der Markt im Hof","Hinnerk","Die Metzger brauchen Salz, bevor die Wärme kommt.","Die Viehtreiber möchten sich niederlassen.","Der neue Markt braucht eine eigene Fleischerei.",3,18],
 ["Fang vor Morgengrauen","Signe","Das Pökelsalz ist nass geworden.","Vor der Bucht wartet einer und leert uns jeden Morgen die Netze. Mit Fischerbooten kommen wir gegen den nicht an.","Die Packerei soll das erste Fass Salzhering schließen.",3,23,{kampf:"Der Netzräuber"}],
 ["Die Schafinsel","Nele","Die Hirten brauchen Tuch für den Winter.","Die Scherer wollen bei ihren Herden bleiben.","Die ersten Ballen Wolle gehen an die neue Webstube.",6,8],
 ["Ein Laib für den Rat","Solveig","Das Salz für die Käserei ist aufgebraucht.","Die Senner brauchen Wohnraum in Hafennähe.","Der Rat will den ersten eigenen Käse kosten.",3,12],
 ["Die schwarze Naht","Knut","Am Holzsteg fehlt Brot für die Kalfaterer.","Neue Gesellen warten vor den Toren.","Siede Pech für die undichte Hafenfähre.",0,17],
 ["Der Ofen am Moor","Bran","Die Ziegelei braucht Werkzeug für den Brennofen.","Der Ofen qualmt in die Gassen. Die Nachbarn wollen ihn draußen vor dem Tor haben, die Brenner wollen bleiben.","Die neue Schule soll ein Dach aus gebrannten Ziegeln tragen.",15,10,{wahl:[["Der Ofen bleibt","Die Brenner feuern gleich nach. In der Gasse werden die Fenster zugeschlagen.",{rep:-3,leicht:.35}],["Vor das Tor damit","Der Umzug kostet dich ein paar Taler, aber die Wäsche bleibt wieder weiß.",{g:-800,rep:6}]]}],
 ["Das längste Seil","Lene","Den Reepschlägern fehlt Hanf.","Aus Wandergesellen sollen Nachbarn werden.","Die neue Hafenwinde braucht eigene Seile.",16,24],
 ["Fässer gegen die Flut","Cord","Die Küfer bitten um Holz für die Flutreserve.","Keiner kennt die Fluten so gut wie der alte Deichgraf. Er ist zu seiner Tochter nach Ribe gezogen. Überrede ihn und bring ihn heim.","Aus den ersten Fässern bauen wir schwimmende Stege.",1,27,{gast:15,wer:"den Deichgrafen"}],
 ["Der Kelch am Strom","Greta","Die Winzer müssen ihre Pressen mit Holz verstärken.","Die Lesemannschaft will auch im Winter Arbeit.","Der erste Wein vom Hang soll die Ratskeller füllen.",1,13],
 ["Der Weberaufstand","Ada","Die Weber warten auf Bernstein für eine Festtracht.","Die Weber stehen vor dem Rathaus, drinnen sitzen die Zunftherren. Beide Seiten schauen dich an.","Webe Tuch für die Fahnen der freien Werkstätten.",7,6,{wahl:[["Zu den Webern","Sie heben dich auf die Schultern. Die Zunftherren merken sich dein Gesicht.",{rep:6,haus:-10}],["Zu den Zunftherren","Der Platz wird still. Drinnen zählt man dir Taler auf den Tisch.",{g:2000,rep:-4,haus:10}]]}],
 ["Stoff für die Klippen","Iain","Die Fischer brauchen Salz für den Heimweg.","Ein Kaperer legt sich vor die Klippen und wartet auf unsere Boote. Die Küstenwache hat genau ein Ruderboot.","Aus unserem Tuch entstehen Mäntel für die Küstenwache.",3,6,{kampf:"Der Klippenkaperer"}]
];
function cityArc(t){
 const a=CITY_ARCS[t],r=S.arcs?.[t]||{i:0,n:0},i=r.i,g=i===0?a[5]:a[6],m=i===1&&r.v&&a[7]||null;// r.v fehlt in alten Ständen: dort bleibt es beim Wohnraum
 const goal=i===0?10+(t%4)*5:i===1?m?1:4+t%4:Math.max(3,Math.round(bizOut(g)*4*(1-(r.leicht||0))));
 return {a,i,g,goal,m,n:i===1&&!m?Math.max(townLabor(t).tenants,townLabor(t).publicPeople):r.n,started:!!S.arcs?.[t]}
}
// Stadtgeschichte: Stufe 1 und 2 fest, Stufe 3 nach der Lohnregel (A3) mit einem Meisterbrief
const arcPay=i=>i<2?[250,500][i]:lohn(1000,2);
function arcAction(t){
 if(!CITY_ARCS[t]||!present(t))return "Du brauchst ein Schiff oder Kontor vor Ort.";
 const state=S.arcs??={},q=cityArc(t);
 if(q.i>=3)return "Diese Geschichte ist abgeschlossen.";
 const r=state[t]??={i:0,n:0};
 if(!q.started)return "Angenommen · "+q.a[0];
 if(!q.i)r.n+=taleCargo(t,q.g,q.goal-r.n);
 if(cityArc(t).n<q.goal)return "Noch offen · "+(q.goal-cityArc(t).n);
 const amount=arcPay(r.i);postGold("Stadtgeschichten",amount);fame(t,2+r.i);if(r.i===2)S.jokers=(S.jokers||0)+1;
 r.i++;r.n=0;r.v=1;arcTag(t);ev("stadtgeschichte",t);say(q.a[0]+" · "+r.i+"/3 geschafft.");
 return "Geschafft · "+amount.toLocaleString("de-DE")+" Taler"+(r.i===3?" und ein Meisterbrief":"")
}

// Zweiter Teil als Entscheidung: Folgen sofort, danach geht es gleich mit dem dritten Teil weiter
function arcWahl(t,k){const q=cityArc(t),w=q.m?.wahl?.[k];if(!w||q.i!==1||q.n)return"Das ist schon entschieden.";if(!present(t))return"Du brauchst ein Schiff oder Kontor vor Ort.";
 const x=w[2],r=S.arcs[t];if(x.g<0&&S.gold<-x.g)return"Dafür fehlt das Geld.";r.wahl=k;r.n=1;if(x.g)postGold("Stadtgeschichten",x.g);if(x.rep)fame(t,x.rep);if(x.leicht)r.leicht=x.leicht;
 if(x.haus){const h=HOUSEX.findIndex(([o])=>o===t);if(h>=0)mood(h,x.haus)}say(`${q.a[0]}: ${w[1]}`);arcAction(t);return w[1]}
/* Zweiter Teil mit Reisendem oder Gefecht, täglich: Der Reisende wartet im Rathaus seiner Stadt, bis ihn einer mitnimmt (o.arc),
   der Seeräuber (p.arc) liegt vor der Stadt und ist auf der Karte zu sehen. Ist er weg, ohne dass du es warst, kommt nach ein paar Tagen der nächste */
function arcTag(t){const q=cityArc(t),m=q.m;if(!m||q.n)return;
 if(m.gast!=null&&!S.offers.some(o=>o.arc===t)&&!S.jobs.some(j=>j.arc===t))S.offers.push({id:S.nid++,type:"gast",t:m.gast,to:t,pay:Math.round(150+Math.hypot(T[m.gast][1]-T[t][1],T[m.gast][2]-T[t][2])/4),due:S.t+frist(120),end:S.t+frist(120),arc:t});
 if(m.kampf){let p=S.pir.find(p=>p.arc===t);const r=S.arcs[t];if(!p&&S.t>=(r.pt||0)){p=arcPirat(t,m.kampf);r.pt=Math.floor(S.t)+8}if(p&&S.t-(p.report?.d??-99)>=5)p.report={x:p.x,y:p.y,t,d:Math.floor(S.t)}}}
// Ein Gegner für ein einzelnes ordentliches Schiff, dicht vor der Stadt
function arcPirat(t,name){const p=spawnPirate(1);if(!p)return null;for(let i=0;i<400;i++){const a=R()*6.283,d=(i<200?PIRWEIT:SAFE)+10+R()*90,x=T[t][1]+Math.cos(a)*d,y=T[t][2]+Math.sin(a)*d;if(isFree([x,y])&&!safe(x,y)){p.x=x;p.y=y;p.w=null;break}}
 p.k=pick([1,6]);Object.assign(p,gang(bestShip(8)*.65*dif("kampf"),1,Math.round(KINDS[p.k][6]*.9)),{name,arc:t,n:1,hp:60,cool:0});p.bounty=Math.round((150+armPow(p)*15+p.crew*12)/10)*10;p.hint=hintOf(p);return p}
const arcSieg=p=>{const r=p.arc!=null&&S.arcs?.[p.arc];if(r&&r.i===1&&cityArc(p.arc).m?.kampf){r.n=1;finMsg(`${p.name} ist erledigt. In ${T[p.arc][0]} wartet ${CITY_ARCS[p.arc][1]} auf dich.`)}};
// Gemeindehäuser gehören der Stadt. Sie bringen keine privaten Mieteinnahmen.
function sponsorArc(t,stage){
 const r=S.arcs?.[t];if(!r)return "Der Auftrag ist nicht mehr offen.";const q=cityArc(t);
 if(!present(t)||q.i!==stage||q.m||![1,2].includes(stage)||q.n>=q.goal)return "Der Auftrag ist nicht mehr offen.";
 if(stage===1?r.publicBeds:r.guild)return "Bereits finanziert.";
 const price=stage===1?1500:900;
 if(S.gold<price)return "Zu wenig Geld für die Stiftung.";
 postGold("Stadtgeschichten",-price);
 if(stage===1)r.publicBeds=12;
 else r.guild=true;
 return stage===1?"Gemeindehaus gestiftet · 12 Plätze":"Zunft beauftragt · Produktion ab morgen"
}
function guildDay(t){
 const r=S.arcs?.[t];if(r?.i!==2||!r.guild)return;
 const q=cityArc(t),need=NEED[q.g]||[];
 const amount=Math.max(0,Math.min(q.goal-r.n,Math.max(1,Math.floor(bizOut(q.g))),...need.map(([g,u])=>Math.floor(S.stock[t][g]/u))));
 if(!amount)return;
 for(const [g,u] of need)S.stock[t][g]-=amount*u;
 S.stock[t][q.g]+=amount;r.n+=amount
}

// Versiegelte Briefe. Eigene Fortschritte belegen keinen Rathausplatz.
const SEA_LETTERS=[
 {at:200000,title:"Der Leuchtturm ohne Feuer",pay:50000,legs:[
  [23,15,45,"Vor Edinburgh sind drei Schiffe auf die Klippen gelaufen. Jemand hat die Drehmechanik des Leuchtfeuers zerstört."],
  [17,36,60,"Im Getriebe steckt ein Stück schwarzes Glas. Die Glasmacher in Oslo können eine neue Linse schleifen."],
  [23,34,120,"Die Linse sitzt. Jetzt fehlen die Kerzen, um die verschollene Flotte durch den Nebel zu lotsen."]]},
 {at:400000,title:"Die Karte im falschen Boden",pay:200000,legs:[
  [20,27,90,"Ein Böttcher in Bremen hat im Doppelboden eines Fasses eine Seekarte gefunden. Hilf ihm, die restliche Lieferung zu ersetzen."],
  [14,32,140,"Die Karte ist auf Segeltuch gezeichnet. Die Segelmacher in Kopenhagen brauchen Ersatz für die Bahnen, die sie auftrennen müssen."],
  [22,23,240,"Im Saum steckt die letzte Küstenlinie. Bring Proviant nach London und versammle dort drei Schiffe mit jeweils mindestens 80 % Zustand.",3]]}
];
// Briefe kommen nach Vermögen, nicht nach Bargeld (täglich geprüft)
function unsealLetters(o){
 const w=o===S?worth():o.gold;
 for(const [i,l] of SEA_LETTERS.entries()){
  if(w<l.at||o.letters?.[i])continue;
  (o.letters??={})[i]={leg:0,paid:0};
  if(o===S&&o.log)finMsg(`Ein versiegelter Brief ist eingetroffen. „${l.title}“ · ${l.legs[0][3]} Sieh unter Aufträge nach.`)
 }
}
function openLetters(){
 return Object.keys(S.letters||{}).filter(i=>!S.letters[i].done).map(Number)
}
function letterStep(i){
 const a=S.letters?.[i],l=SEA_LETTERS[i];if(!l||!a||a.done)return;
 const [t,g,n,text,count=0]=l.legs[a.leg],sources=deliverySources(t);
 const have=Math.floor(sum(sources.map(x=>x.hold[g]))),fleet=S.ships.filter(s=>s.at===t&&!s.work&&s.hp>=80).length;
 return {a,l,t,g,n,text,count,fleet,left:n-a.paid,take:Math.min(n-a.paid,have)}
}
function letterAction(i,leg,t){
 const step=letterStep(i);if(!step||step.a.leg!==leg||step.t!==t||banned(t))return false;
 const {a,l,g,n,take,count,fleet}=step;
 if(!take&&(!count||a.paid<n||fleet<count))return false;
 let left=take;
 for(const x of deliverySources(t)){
  const have=x.hold[g],part=Math.min(have,left);if(!part)continue;
  x.paid[g]*=(have-part)/have;x.hold[g]-=part;left-=part
 }
 a.paid+=take;S.stock[t][g]+=take;
 if(a.paid<n||fleet<count)return true;
 a.leg++;a.paid=0;
 if(a.leg<l.legs.length){const [next,,,story]=l.legs[a.leg];finMsg(`${l.title} · ${story} Nächster Halt: ${T[next][0]}.`);return true}
 a.done=true;postGold("Aufträge",l.pay);
 finMsg(`${i===0?"Das Leuchtfeuer brennt! Im Morgengrauen laufen alle vermissten Schiffe ein.":"Die drei Kapitäne legen die Karte zusammen. Am Rand steht eine Notiz."} Du erhältst ${f0(l.pay)} Taler.${i===1?" "+chartNote():""}`);
 return true
}
function chartNote(){
 return "„Segle von London ostwärts und folge der Küste in die kleine Bucht im Südosten. Geh an ihrer engsten Stelle vor Anker. Nur wer in zwei Städten Bürgermeister ist, dem vertraue ich das Logbuch an.“"
}
function findLogbook(s){
 if(s.at>=0||!s.anchor||moving(s))return;
 const [x,y]=s.anchor;if(Math.abs(x-425)>47||y<1900||y>1950)return;
 if(!S.logbook&&(S.mayor?.length||0)<ENGEAMT){finMsg(ENGEMSG);return}
 if(S.logbook||!S.letters?.[1]?.done)return;
 S.logbook=true;finMsg("Eine geteerte Kiste treibt längsseits. In ihr liegt ein Logbuch mit fremden Sternbildern. Im Rathaus von London kannst du jetzt Fernreisen kalkulieren.")
}
function blueWaterEstimate(s,days){
 const k=KINDS[s.k],crew=s.crew||0,rations=Math.ceil(crew*days/60),sails=sk(s,1);
 const score=30+(k[0]==="Nachtrochen"?12:0)+20*k[9]+.38*(s.hp-70)+.12*(grade(s)-100)+5*sails+Math.min(10,(s.guns||0)*1.5)-(days-180)/15;
 const chance=clamp(Math.round(score),5,97);
 const loss=clamp(Math.round((100-chance)*(s.hp<50?.65:k[9]<1?.35:.12)),1,100-chance);
 return {rations,chance,loss,damage:100-chance-loss,ready:crew>=k[5]&&!s.work&&s.hold[23]>=rations}
}
/* Expeditionen nach Übersee. Voraussetzung: das fremde Logbuch und ein Bürgermeisteramt, Abfahrt in London (XPORT).
   Echte Küsten aus welt.js (WELT): Wasserraster je 0,5 Grad. Gesehen ist, was im Umkreis der Flotte lag: S.exp.sight sind Fahrspuren mit Sichtweite
   [km, Länge, Breite, Länge, Breite …], dazu die Heimatgewässer XHOME0. Was einmal gesehen ist, bleibt aufgedeckt. Man steuert nicht selbst: Ziele sind Orte (XPL) oder Punkte auf dem Meer, der Kapitän sucht den Seeweg
   (A* über das Raster, xway) und kehrt um, wenn der Proviant nur noch für den Heimweg reicht (Entfernungsfeld XHOME).
   Schiffe auf Reise: s.away und s.work w:"x", sie liegen offiziell in London, werden dort aber nirgends gezählt. Täglich in xDay(). */
// Tempo: auf der Hauptkarte sind etwa 1,2 Bildpunkte ein Kilometer, ein Schiff mit Tempo 1 schafft SPEED Bildpunkte am Tag (rund 90 km).
// Expeditionen fahren XSLOW-mal langsamer, Ereignisse auf See dafür seltener je Tag (XEVT). Dazu Wind und Strömung je Zelle (xwf):
// an der Küste vorsichtig und langsam, auf hoher See mit Passat und Monsun schneller, in den Kalmen vor Westafrika fast Stillstand.
// Wege und Heimweg rechnen in „Fahrtkilometern“ (km geteilt durch xwf), daraus folgen die Tage.
const XPORT=22,XSTART=[1.5,51],XSLOW=2.4,XKMDAY=Math.round(SPEED/1.2/XSLOW),XEVT=.6,XMINDAYS=90;
const [XW0,XW1,XS0,XN0]=WELT.box,XC=WELT.cell,XNX=WELT.nx,XNY=WELT.ny;
// Bekannt von Anfang an: Nord- und Ostsee, Biskaya (Rechtecke in Grad), dazu Spuren entlang Portugal und nach Island
const XHOME0=[[-12,43,-1,66],[-1,47,31,66]],XSIGHT0=[[120,-9.5,43.5,-9.6,40,-9.3,38.5,-8.9,37],[150,-4,59,-10,62,-16,63.6,-22,64]];
// Orte: Name, Länge, Breite, Waren zum Einkauf, Raritäten [Name, Wert], gefragte Waren, Beschreibung, frisches Wasser, fremde Bauweise (Index in foreignHulls, sonst -1), Niederlassung (0 = keine)
const XPL=[
 ["Reykjavík",-21.9,64.1,[2,23],[["Jagdfalke",1400],["Eiderdaunen",450]],[0,1,4,5,6],"Rauchende Berge, Schafe und Fischer. Man braucht Korn, Holz und Bier.",1,-1,60000],
 ["Nuuk",-51.5,64.2,[14],[["Walrosszahn",900],["Narwalhorn",3200]],[5,1,0,6],"Eis und Fjorde. Die letzten Siedler tauschen Zahn und Felle gegen Eisen.",1,-1,110000],
 ["Bäreninsel",19,74.4,[2],[["Walrat",750],["Fischbein",320]],[4,0,24],"Nebel, Vögel und Wale. Wer hier jagt, kommt mit vollen Fässern heim.",0,3,45000],
 ["Neufundland",-55.5,51.4,[14,1],[["Biberfelle",650],["Elchgeweih",380]],[15,6,25,5],"Wälder ohne Ende hinter dem Nebel. Kaum jemand ist zurückgekehrt.",1,5,140000],
 ["Cape Cod",-70.2,41.8,[2,1],[["Biberfelle",650],["Muschelperlen",520]],[5,15,6],"Flache Buchten voller Fisch. Die Leute hier handeln mit Muschelschnüren.",1,-1,90000],
 ["Jamestown",-76.3,37,[1,18],[["Tabak",420]],[15,5,6,25],"Eine riesige Bucht mit hundert Flüssen. Die Leute rauchen getrocknete Blätter.",1,-1,100000],
 ["San Salvador",-74.5,24.1,[2],[["Hängematten",260],["Papageien",800]],[6,15,5],"Weißer Sand und helles Wasser. Freundliche Leute, aber kaum Waren.",1,4,70000],
 ["Tulum",-87.3,20.6,[9,33],[["Kakao",900],["Jade",2600]],[5,15,6],"Steinerne Tempel am Rand des Urwalds. Man zahlt mit Bohnen.",1,-1,130000],
 ["Bahia",-38.5,-13,[1],[["Rotholz",500],["Papageien",800]],[15,5,6],"Endlose Wälder mit rotem Holz, das Tuch prächtig färbt.",1,-1,120000],
 ["Lissabon",-9.15,38.7,[13,3],[["Kork",120]],[0,23,1,14],"Eine große Stadt am Strom, voller Schiffe aus aller Welt.",1,-1,50000],
 ["Cádiz",-6.3,36.5,[13,9],[["Safran",900]],[0,14,7,23],"Weiße Häuser, Salzgärten und Händler aus dem Süden.",1,-1,60000],
 ["Tanger",-5.8,35.8,[11,3],[["Saffian",380]],[7,14],"Hafen an der Enge zwischen zwei Erdteilen. Hier lauern Korsaren auf jedes Segel.",1,0,0],
 ["Funchal",-16.9,32.65,[13,9],[["Rohrzucker",320]],[1,15,0,25],"Grüne Steilhänge, Zuckerrohr und Wein. Frisches Wasser für die Weiterfahrt.",1,-1,60000],
 ["Las Palmas",-15.4,28.1,[9,18],[["Drachenblut",520]],[6,15,5],"Vulkaninseln mit seltsamen Bäumen, deren Harz rot wie Blut ist.",1,-1,55000],
 ["Ponta Delgada",-25.7,37.75,[9],[["Färberflechte",420]],[1,4],"Einsame Inseln mitten im Meer. Wasser, Vögel und Ruhe.",1,-1,40000],
 ["Praia",-23.5,14.9,[18,11],[["Graue Ambra",1100]],[13,6,0],"Trockene Inseln vor einem grünen Kap. Letztes Wasser vor der langen Küste.",1,-1,60000],
 ["Monrovia",-10.8,6.3,[19],[["Paradieskörner",600]],[6,5,15,36],"Fieberküste mit scharfen Körnern, die wie Pfeffer brennen.",0,-1,90000],
 ["Elmina",-1.35,5.1,[19,28],[["Goldstaub",2600],["Elfenbein",1300]],[6,5,15,25,36],"Heiß, fiebrig und reich. Wer gesund zurückkommt, ist ein gemachter Mann.",0,2,130000],
 ["Lagos",3.4,6.4,[11,19],[["Bronzekopf",2200],["Elfenbein",1300]],[5,6,36,28],"Ein mächtiges Königreich hinter der Lagune. Seine Gießer sind berühmt.",0,-1,120000],
 ["Soyo",12.3,-6,[11],[["Raphiatuch",350],["Elfenbein",1300]],[6,5,15,36],"Ein Strom so breit, dass das Meer weit draußen noch braun ist.",1,-1,110000],
 ["Kapstadt",18.45,-34.2,[18],[],[6,5],"Das Ende der Welt im Süden. Stürme, Strömung und ein guter Wasserplatz.",1,-1,80000],
 ["Sofala",34.8,-20.2,[28],[["Rohgold",3200]],[6,36,5],"Händler bringen Gold aus dem Landesinneren an die Küste.",1,-1,150000],
 ["Mombasa",39.7,-4.05,[19,11],[["Elfenbein",1300],["Mangrovenholz",600]],[6,5,36,13],"Eine Inselstadt mit Korallenmauern und Schiffen aus fernen Häfen.",1,-1,140000],
 ["Aden",45,12.8,[19,28],[["Weihrauch",850],["Myrrhe",1300]],[6,5,14,7],"Ein Hafen im Krater eines alten Vulkans. Hier riecht alles nach Harz.",1,-1,150000],
 ["Hormus",56.3,27.1,[28,19],[["Perlen",2600],["Seide",1600]],[5,6,7,14],"Eine salzige Insel, auf der der Reichtum zweier Meere umgeschlagen wird.",0,-1,170000],
 ["Goa",73.8,15.5,[19,6],[["Diamanten",5200]],[5,7,14,13],"Ein Fluss, Palmen und Händler mit Steinen, die wie Eis funkeln.",1,-1,180000],
 ["Kalikut",75.8,11.25,[19,6],[["Ingwer",1300],["Indigo",1900]],[5,7,14,13,36],"Die Pfefferstadt. Für Gewürze kommen Schiffe aus der halben Welt.",1,-1,200000],
 ["Colombo",79.85,6.9,[19,28],[["Zimt",1800],["Saphire",4600]],[5,6,13],"Eine Insel voller Zimtwälder und Edelsteinflüsse.",1,-1,190000],
 ["Malakka",102.25,2.2,[19,6],[["Muskat",3200],["Nelken",2900],["Porzellan",3800]],[5,6,7,14],"Die Enge zum fernen Osten. Wer sie hält, hält den Gewürzhandel.",1,-1,220000],
 ["Genua",8.9,44.4,[6,13,36],[["Korallen",700]],[14,7,23,26],"Steile Gassen, stolze Kaufleute und Banken.",1,-1,90000],
 ["Venedig",12.3,45.4,[19,36,6],[["Spiegelglas",900],["Seide",1600]],[14,7,5,26],"Eine Stadt auf Pfählen im Wasser, reicher als jeder Fürst.",1,-1,140000],
 ["Tunis",10.2,36.8,[3,11],[["Korallen",700]],[5,6,15],"Weiße Mauern und schnelle Galeeren. Korsaren nehmen hier jeden Fremden ins Visier.",1,-1,0],
 ["Alexandria",29.9,31.2,[19,36,28],[["Seide",1600],["Weihrauch",850]],[14,7,6,5,26],"Ein Hafen voller Sprachen. Pelze und Bernstein sind hier Gold wert.",1,1,120000]
];
const XMODES=[["Mischreise","Handel, Erkundung und Kämpfe, wie es kommt"],["Erkundung","Schnell, wenig Rast, sieht weiter, weicht Korsaren aus, Prämie für neue Karten"],["Handel","Lange Rast in jedem Ort, bester Verkauf"],["Kapern","Sucht Korsaren und Prisen, gefährlich"]];
const XEAT=150,XSIP=200,XSTAY=[20,10,30,14],XFOOD=[23,2,0,18,12],XDRINK=[4,13,29],XPURSE=[0,10000,25000,50000,100000,200000],XMAXSTOP=8;
const xpl=i=>[XPL[i][1],XPL[i][2]];
function xdist(p,q){const D=Math.PI/180,h=Math.sin((q[1]-p[1])*D/2)**2+Math.cos(p[1]*D)*Math.cos(q[1]*D)*Math.sin((q[0]-p[0])*D/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,h)))}
// Gefahren nach Lage: Sturm, Eis, Korsaren, Krankheit (0 bis etwa 1)
function xdng([lon,lat]){const al=Math.abs(lat),inn=(a,b,c,d)=>lon>=a&&lon<=b&&lat>=c&&lat<=d;
 const st=.3+(al>45?.4:0)+(lat<-28?.6:0)+(inn(-95,-60,10,32)?.3:0)+(inn(-12,-1,43,48)?.2:0),eis=lat>58?clamp((lat-58)/12,0,1):0;
 const kor=inn(-11,16,30,38.5)?1:inn(-6,37,30,46)?.5:inn(32,78,5,30)?.6:inn(94,106,-3,8)?.7:inn(-90,-60,10,28)?.3:.1;
 const kr=(al<15?.8:al<25?.3:.08)+(inn(-20,15,-10,15)?.3:0);return{st,eis,kor,kr}}
// Wasserraster und Wege
let XWET=null,XHOME=null,XHC=-1,XWF=null;
function xwetInit(){if(XWET)return;const s=atob(WELT.water);XWET=new Uint8Array(XNX*XNY);for(let n=0;n<XNX*XNY;n++)XWET[n]=s.charCodeAt(n>>3)>>(7-(n&7))&1}
// Land im Umkreis von etwa 100 km
const xcoast=p=>{const n=xcell(p);for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(!xwet(n+i+j*XNX))return true;return false};
const xwet=n=>{xwetInit();return n>=0&&XWET[n]===1};
const xcell=([lon,lat])=>clamp(Math.floor((lat-XS0)/XC),0,XNY-1)*XNX+clamp(Math.floor((lon-XW0)/XC),0,XNX-1);
const xll=n=>[XW0+(n%XNX+.5)*XC,XS0+(Math.floor(n/XNX)+.5)*XC];
function xsnap(p){const n=xcell(p);if(xwet(n))return n;const i0=n%XNX,j0=(n-i0)/XNX;for(let r=1;r<40;r++){let best=-1,bd=Infinity;for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(Math.max(Math.abs(i-i0),Math.abs(j-j0))!==r||i<0||j<0||i>=XNX||j>=XNY)continue;const m=j*XNX+i;if(xwet(m)){const d=xdist(p,xll(m));if(d<bd){bd=d;best=m}}}if(best>=0)return best}return xcell(XSTART)}
function xheap(){const h=[];return{h,push(n,d){h.push([d,n]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop(){const t=h[0],e=h.pop();if(h.length){h[0]=e;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t}}}
const XDIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
// Wind und Strömung: Abstand zur Küste über das Wasser (km), daraus der Faktor
function xwindInit(){if(XWF)return;xwetInit();const N=XNX*XNY,d=new Float64Array(N).fill(Infinity),q=xheap();
 for(let n=0;n<N;n++){if(!XWET[n])continue;const i=n%XNX,j=(n-i)/XNX;let coast=false;for(const[di,dj]of XDIR){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<XNX&&b<XNY&&!XWET[b*XNX+a]){coast=true;break}}if(coast){d[n]=0;q.push(n,0)}}
 while(q.h.length){const[x,n]=q.pop();if(x>d[n])continue;xstepRaw(n,(m,c)=>{const e=x+c;if(e<d[m]){d[m]=e;q.push(m,e)}})}
 XWF=new Float32Array(N);for(let n=0;n<N;n++){if(!XWET[n])continue;const[lon,lat]=xll(n);let f=clamp(.5+d[n]/200,.5,2.4);
  if(lat>-6&&lat<13&&lon>-35&&lon<15)f*=.5;else if(lon>35&&lat>-35)f*=2.5;else if(lat<-28)f*=1.7;XWF[n]=f}}
const xwf=p=>{xwindInit();const n=xcell(p);return XWET[n]?XWF[n]:1};
function xstep(n,f){xwindInit();xstepRaw(n,(m,c)=>f(m,c*2/(XWF[n]+XWF[m])))}
function xstepRaw(n,f){const i=n%XNX,j=(n-i)/XNX,kx=XC*111.2*Math.cos((XS0+(j+.5)*XC)*Math.PI/180),ky=XC*111.2;
 for(const[di,dj]of XDIR){const a=i+di,b=j+dj;if(a<0||b<0||a>=XNX||b>=XNY)continue;const m=b*XNX+a;if(!xwet(m))continue;f(m,Math.hypot(di*kx,dj*ky))}}
// Entfernung jeder Wasserzelle bis London über das Meer
function xhomeInit(){if(XHOME)return;XHC=xsnap(XSTART);XHOME=new Float64Array(XNX*XNY).fill(Infinity);const q=xheap();XHOME[XHC]=0;q.push(XHC,0);
 while(q.h.length){const[d,n]=q.pop();if(d>XHOME[n])continue;xstep(n,(m,c)=>{const e=d+c;if(e<XHOME[m]){XHOME[m]=e;q.push(m,e)}})}}
// Fahrtkilometer bis London
function xhomeKm(p){xhomeInit();const v=XHOME[xsnap(p)];return isFinite(v)?v:xdist(p,XSTART)*1.5}
function xastar(a,b){if(a===b)return[a];const g=new Map([[a,0]]),prev=new Map(),q=xheap(),B=xll(b),H=2.4;q.push(a,xdist(xll(a),B)/H);let k=0;
 while(q.h.length&&k++<300000){const[,n]=q.pop();if(n===b)break;const d=g.get(n);xstep(n,(m,c)=>{const e=d+c;if(e<(g.get(m)??Infinity)){g.set(m,e);prev.set(m,n);q.push(m,e+xdist(xll(m),B)/H)}})}
 if(!prev.has(b))return null;const p=[b];for(let n=b;n!==a;){n=prev.get(n);p.push(n)}return p.reverse()}
function xlos(p,q){const n=Math.ceil(xdist(p,q)/18);for(let k=1;k<n;k++){const t=k/n;if(!xwet(xcell([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])))return false}return true}
// Gerade Abkürzungen nur übers Wasser und nur, wenn sie nach Wind und Strömung nicht langsamer sind als der Rasterweg
function xsmooth(cells){const pts=cells.map(xll),o=[pts[0]],pre=[0];for(let k=1;k<pts.length;k++)pre.push(pre[k-1]+xeff(pts[k-1],pts[k]));let i=0;
 while(i<pts.length-1){let j=Math.min(pts.length-1,i+40);while(j>i+1&&!(xlos(pts[i],pts[j])&&xeff(pts[i],pts[j])<=(pre[j]-pre[i])*1.03))j--;o.push(pts[j]);i=j}return o.map(([x,y])=>[Math.round(x*100)/100,Math.round(y*100)/100])}
// Seeweg von p nach q als Punktliste (null, wenn es keinen gibt)
function xway(p,q){const c=xastar(xsnap(p),xsnap(q));return c?xsmooth(c):null}
function xhomeWay(p){xhomeInit();let n=xsnap(p);const c=[n];for(let k=0;n!==XHC&&k<8000;k++){let best=n,bv=XHOME[n];xstep(n,m=>{if(XHOME[m]<bv){bv=XHOME[m];best=m}});if(best===n)break;n=best;c.push(n)}return xsmooth(c)}
// Fahrtkilometer entlang einer Punktliste (km geteilt durch Wind und Strömung)
function xeff(a,b){const d=xdist(a,b),n=Math.max(1,Math.ceil(d/150));let e=0;for(let j=0;j<n;j++){const t=(j+.5)/n;e+=d/n/xwf([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}return e}
const xpathKm=(pos,path,i)=>{let d=0,a=pos;for(let k=i;k<path.length;k++){d+=xeff(a,path[k]);a=path[k]}return d};
// Sicht: Abstand eines Punktes zu einer Spur (km, flach gerechnet, reicht für ein paar hundert km)
function xsegKm(p,a,b){const k=Math.cos(p[1]*Math.PI/180)*111.32,ax=(a[0]-p[0])*k,ay=(a[1]-p[1])*111.32,bx=(b[0]-p[0])*k,by=(b[1]-p[1])*111.32,dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?clamp(-(ax*dx+ay*dy)/l,0,1):0;return Math.hypot(ax+dx*t,ay+dy*t)}
function xseen(p,extra=0){if(XHOME0.some(([a,b,c,d])=>p[0]>=a&&p[0]<=c&&p[1]>=b&&p[1]<=d))return true;
 for(const ch of S.exp.sight){const r=ch[0]+extra;if(Math.abs(p[1]-ch[2])>r/111+30)continue;for(let i=1;i<ch.length;i+=2){const a=[ch[i],ch[i+1]],b=i+3<ch.length?[ch[i+2],ch[i+3]]:a;if(xsegKm(p,a,b)<=r)return true}}return false}
// Sichtweite in km: Weitsicht und Erkundung des Kapitäns, je 1 Stern 50 km bis 5 Sterne 150 km, ohne Sterne immer mindestens 20 km
const xstarKm=n=>n>=1?25+25*n:0;
const xsight=ships=>{const L=ships[0];if(!L)return 20;return Math.max(20,xstarKm(sk(L,0))+xstarKm(capOf(L)?stars(capOf(L),5):0))};
// Deckt um p mit Sichtweite r auf. Gibt zurück, ob p vorher unbekannt war, und neu gesichtete Orte
function xreveal(c,p,r,ahead){const e=S.exp,fresh=!xseen(ahead||p),q=[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10];let ch=c&&e.sight[c.sc];
 if(!ch||ch[0]!==r||ch.length>=25){ch=[r,...q];e.sight.push(ch);if(c)c.sc=e.sight.length-1;e.sv=(e.sv||0)+1}
 else if(xdist([ch.at(-2),ch.at(-1)],q)>=Math.max(8,r/3)){ch.push(...q);e.sv=(e.sv||0)+1}
 const found=[];XPL.forEach((P,i)=>{if(!e.known.includes(i)&&xdist(p,xpl(i))<=r+20){e.known.push(i);found.push(i)}});return{fresh,found}}
// Flotte, Tempo, Vorräte
const xfleet=ids=>ids.map(id=>S.ships.find(s=>s.id===id)).filter(Boolean);
const xcrew=ships=>sum(ships.map(s=>s.crew));
// Das Schrottboot hängt im Schlepp und bremst nicht
function xspeed(ships){if(!ships.length)return 1;const F=ships.filter(s=>s.k!==GURKE),v=Math.min(...(F.length?F:ships).map(s=>s.spd*(KINDS[s.k][0]==="Nachtrochen"?1.3:1)*(s.hp>=50?1:.85)*(s.crew>=minK(s.k)?1:.75)));return v*(.85+.06*sk(ships[0],1))}
const xkmday=ships=>XKMDAY*xspeed(ships);
function xneed(ships,days){const c=xcrew(ships),n=ships.length;return{food:Math.ceil(c*days/XEAT),drink:Math.ceil(c*days/XSIP),sail:n*4,wood:n*10,pitch:n*4}}
const xhave=(ships,gs)=>sum(ships.map(s=>sum(gs.map(g=>s.hold[g]))));
const xstock=ships=>({food:xhave(ships,XFOOD),drink:xhave(ships,XDRINK),sail:xhave(ships,[32]),wood:xhave(ships,[1]),pitch:xhave(ships,[17])});
function xtake(ships,gs,n){let m=n;for(const g of gs)for(const s of ships){const u=Math.min(m,s.hold[g]);if(u>0){s.paid[g]-=s.paid[g]/s.hold[g]*u;s.hold[g]-=u;m-=u}if(!m)return n}return n-m}
function xput(ships,g,n,unit){let m=n;for(const s of ships){const u=Math.min(m,fits(s,g));if(u>0){s.hold[g]+=u;s.paid[g]+=u*unit;m-=u}}return n-m}
// Wie viele Tage Essen und Trinken noch reichen (frisches Wasser zählt mit)
function xsupDays(ships,water=0){const crew=Math.max(1,xcrew(ships));return Math.floor(Math.min(xhave(ships,XFOOD)*XEAT/crew,xhave(ships,XDRINK)*XSIP/crew+Math.max(0,water-S.t)))}
// Ziel eines Halts: Ort (p) oder Punkt auf dem Meer (at)
const xat=st=>st.p!=null?xpl(st.p):st.at;
const xname=st=>st.p!=null?XPL[st.p][0]:`Wegpunkt ${Math.abs(Math.round(st.at[1]))}° ${st.at[1]<0?"S":"N"}, ${Math.abs(Math.round(st.at[0]))}° ${st.at[0]<0?"W":"O"}`;
// Je weiter weg, desto mehr lohnt es sich: billiger Einkauf, teurer Verkauf, mehr Raritäten (xrareN)
const XFARC=[],xfar=p=>XFARC[p]??=Math.max(xdist(XSTART,xpl(p)),xhomeKm(xpl(p))*.95);
const xbuyP=(p,g)=>Math.max(1,Math.round(G[g][1]*clamp(.75-xfar(p)/15000,.22,.75)));
const xsellF=p=>clamp(1.7+xfar(p)/3200,1.7,5.5);
const xrareN=p=>Math.round(4+xfar(p)/300),xrareC=(p,val)=>Math.round(val*clamp(.45-xfar(p)/30000,.2,.45));
// Abschnitt zwischen zwei Punkten für Schätzungen: zwischen Orten auf der Karte der echte Seeweg, durch Unbekanntes nur Luftlinie mal 1,3
const XLEG=new Map(),xsure=st=>st.p!=null?S.exp.known.includes(st.p):xseen(st.at),XHOMEST={at:XSTART};
function xleg(a,b){const A=xat(a),B=xat(b);if(a!==XHOMEST&&!xsure(a)||b!==XHOMEST&&!xsure(b))return{pts:[A,B],km:xdist(A,B)*1.3,eff:xeff(A,B)*1.3};
 const k=A+"|"+B,o=XLEG.get(k);if(o)return o;const w=a===XHOMEST?xhomeWay(B).reverse():b===XHOMEST?xhomeWay(A):xway(A,B),pts=w?.length>1?w:[A,B];let km=0,eff=0;for(let i=1;i<pts.length;i++){km+=xdist(pts[i-1],pts[i]);eff+=xeff(pts[i-1],pts[i])}
 if(XLEG.size>300)XLEG.clear();const r={pts,km,eff};XLEG.set(k,r);return r}
// Aussichten einer Expedition: 300 Probefahrten mit den Gefahren und Folgen aus xDay1, ohne Karte und Handel. Fester Zufall, damit die Zahl beim Blättern nicht springt
// W Tage mal Gefahr (Sturm, Eis, Korsaren, Fieber auf See, hk im Hafen, sk Skorbut nach 120 Tagen ohne Land). Gibt [glatt, Schäden und Tote, Schiff verloren] in Prozent
function xprobe(ships,mode,W,have,halts){let z=4711;const r=()=>(z=z*16807%2147483647)/2147483647,L=ships[0],E=XEVT,n=ships.length,sum2=l=>l.reduce((a,b)=>a+b,0);
 const rate=[.016*E*W.st,.03*E*W.eis,.02*E*W.kor*(mode===3?XKORM:1)+.00084*E*W.t,.006*W.kr+.005*W.hk+W.sk],str=sum2(ships.map(strength))*capFight(L),fk=(1+Math.min(2,S.t/1440))*(W.kor?W.kk/W.kor:0)+.5*(1+Math.min(2,S.t/1440)),vary=XFOOD.filter(g=>xhave(ships,[g])>0).length>=2?.5:1,hp0=sum2(ships.map(s=>s.hp));
 const anz=l=>{let k=0,p=Math.exp(-l),c=p;const u=r();while(u>c&&k<60){k++;p*=l/k;c+=p}return k},res=[0,0,0];
 for(let q=0;q<300;q++){const hp=ships.map(s=>s.hp),ev=[];let leute=1,sail=have.sail,wood=have.wood,pitch=have.pitch,weg=0,t0=0;rate.forEach((l,j)=>{for(let k=anz(l);k>0;k--)ev.push([r(),j])});for(let h=1;h<=halts;h++)ev.push([h/(halts+1),9]);ev.push([1,8]);ev.sort((a,b)=>a[0]-b[0]);
  const flick=(ab,bis)=>{for(let i=0;i<n;i++)if(hp[i]<ab){const m=Math.min(bis-hp[i],wood*2.5,pitch*8);if(m>0){hp[i]+=m;wood-=m/2.5;pitch-=m/8}}};
  for(const[t,j]of ev){for(let i=0;i<n;i++)hp[i]-=.04*W.t*(t-t0);t0=t;const lo=Math.min(...hp);
   if(j===0){const f=(lo<55?.4:1)*Math.max(.4,1.3-.1*sk(L,1)-.05*sk(L,0));for(let i=0;i<n;i++){let d=(4+r()*10)*f;if(sail>=2){sail-=2;d*=.6}hp[i]-=d;if(hp[i]<6&&r()<.5)weg=1}}
   else if(j===1){if(lo>=55&&r()<xiceHit(ships)){const i=Math.floor(r()*n);hp[i]-=(10+r()*15)*Math.max(.5,1.2-.1*sk(L,0));if(hp[i]<5)weg=1}}
   else if(j===2){let foe=(50+r()*120)*fk;const s=str*sum2(hp)/hp0;let w=winChance(s,foe);if(!(mode===3||mode!==1&&w>=.45)){if(r()<xdodge(null,ships))continue;w=winChance(s,foe*1.2)}if(r()<w)for(let i=0;i<n;i++)hp[i]-=2+r()*8;else{for(let i=0;i<n;i++)hp[i]-=10+r()*15;leute*=.9;if(r()<.18)weg=1}}
   else if(j===3)leute*=1-(.04+r()*.1)*vary;
   if(j===9)flick(100,100);else flick(45,55);if(weg)break}
  res[weg?2:leute<.88||Math.min(...hp)<55?1:0]++}
 const l=Math.round(res[2]/3),h=Math.round(res[1]/3);return[100-l-h,h,l]}
// Schätzung für die Planung. want: Tage, für die der Proviant reichen soll (Flaute und Gegenwind eingerechnet)
function xrisk(stops,ships,mode){const way=[XHOMEST,...stops,XHOMEST],W={st:0,eis:0,kor:0,kk:0,kr:0,t:0,sk:0};let land=0,lang=0;const legs=[];let km=0,eff=0;const v=xkmday(ships);
 for(let w=1;w<way.length;w++){const l=xleg(way[w-1],way[w]);km+=l.km;eff+=l.eff;land+=l.eff/v;{const heim=w===way.length-1,h=(way.slice(w-1,w+1).every(s=>s===XHOMEST||xsure(s))?xamWeg(l.pts,way[w-1].p):null)||(heim?xrast(xat(way[w-1])):null);if(h)legs.push([h[0],h[1]/v],[way[w].p,(heim?xhomeKm(xpl(h[0])):l.eff-h[1])/v]);else legs.push([way[w].p,l.eff/v])}if(land>120)W.sk+=.01*Math.min(land-120,l.eff/v);lang=Math.max(lang,land);if(way[w].p!=null)land=0;const lk=sum(l.pts.map((p,i)=>i?xdist(l.pts[i-1],p):0))||1;for(let i=1;i<l.pts.length;i++){const a=l.pts[i-1],b=l.pts[i],d=xdist(a,b),k=Math.max(1,Math.ceil(d/500));for(let j=1;j<=k;j++){const z=xdng([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]),q=l.eff*d/k/lk/v;W.st+=z.st*q;W.eis+=z.eis*q;W.kor+=z.kor*q;W.kk+=z.kor*z.kor*q;W.kr+=z.kr*q;W.t+=q}}}
 const H=stops.filter(s=>s.p!=null),halts=H.length,sail=eff/v,days=Math.round(sail*(1.04+sail/4500)+halts*XSTAY[mode]),want=Math.round(days*1.12+10),need=xneed(ships,want),have=xstock(ships),sup=xsupDays(ships);
 // Reicht es wenigstens bis zum nächsten Ort mit Wasser und Fisch? auf: der erste davon, null wenn die Flotte vorher umkehren müsste
 let auf=null,da=sup,weg=0,geht=sup<want,rest=sail+halts*XSTAY[mode];const crew=xcrew(ships),platz=sum(ships.map(s=>fits(s,4)))+have.food+have.drink;legs.forEach(([p,t],i)=>{weg+=t*1.15;rest-=t;const heim=i===legs.length-1;if(!geht||!heim&&!xauf(p))return;if(da<weg+6)geht=false;else if(!heim){auf??=p;da=Math.min(platz*XEAT/crew,xwasser(platz-crew*(rest*1.12+8)/XEAT,crew))}weg=0});if(!geht)auf=null;
 W.hk=sum(H.map(s=>xdng(xat(s)).kr*XSTAY[mode]));const[ok,harm,loss]=ships.length?xprobe(ships,mode,W,have,halts):[0,0,100];
 return{loss,harm,ok,days,auf,lang:Math.round(lang),want,sure:stops.every(xsure),km:Math.round(km),need,have,sup,reach:Math.round(sup*xkmday(ships)/2.6)}}
function xWhy(ids,stops,mode,purse){if(!S.logbook||!S.mayor?.length)return"Erst das fremde Logbuch und ein Bürgermeisteramt.";if(xruns().length>=xMaxRuns())return`Höchstens ${xMaxRuns()} Expedition${xMaxRuns()>1?"en":""} gleichzeitig${S.rank<7?", mehr mit höherem Rang":""}.`;
 const ships=xfleet(ids);if(!ships.length)return"Wähle mindestens ein Schiff.";if(!stops.length)return"Lege auf der Karte mindestens ein Ziel fest.";
 for(const s of ships){if(s.at!==XPORT||s.away)return`Die ${s.name} liegt nicht in ${T[XPORT][0]}.`;if(s.work)return`Die ${s.name} liegt in der Werft.`;if(s.route)return`Die ${s.name} fährt eine Route.`;if(S.jobs.some(j=>j.ship===s.id))return`Die ${s.name} hat noch einen Auftrag an Bord.`;if(s.crew<minK(s.k))return`Auf der ${s.name} fehlen Leute.`;if(s.hp<60)return`Die ${s.name} ist zu beschädigt, mindestens 60 % Zustand.`}
 if(!capOf(ships[0]))return`Die ${ships[0].name} führt und braucht einen Kapitän.`;if(S.ships.filter(s=>!s.away).length<=ships.length)return"Mindestens ein Schiff muss zu Hause bleiben.";
 if(xrisk(stops,ships,mode).days<XMINDAYS)return"Eine Expedition dauert mindestens drei Monate. Wähle ein ferneres Ziel.";
 const crew=xcrew(ships);if(xhave(ships,XFOOD)*XEAT/crew<30)return`Zu wenig Essen an Bord: mindestens ${Math.ceil(crew*30/XEAT)} Fass Salzhering, Fisch, Getreide, Fleisch oder Käse für 30 Tage.`;
 if(xhave(ships,XDRINK)*XSIP/crew<30)return`Zu wenig zu trinken: mindestens ${Math.ceil(crew*30/XSIP)} Fass Bier, Wein oder Met für 30 Tage.`;if(S.gold<purse)return"So viel Geld hast du nicht für die Reisekasse.";return""}
// Mehrere Expeditionen: S.exp.runs, angezeigt wird S.exp.sel (null = neue planen). Anzahl nach Rang.
const xruns=()=>S.exp?.runs||[],xMaxRuns=()=>S.rank>=8?4:S.rank>=7?3:S.rank>=6?2:1,xcur=()=>xruns().find(c=>c.id===S.exp?.sel)||null,xships=c=>xfleet(c.ships).filter(s=>s.away===c.id);
function xlog(c,text){c.journal.push([Math.floor(S.t),text[0].toUpperCase()+text.slice(1)]);if(c.journal.length>150)c.journal.shift()}
// Nächstes Ziel ansteuern; ohne Ziele geht es heim
function xnext(c){const ships=xships(c);while(c.si<c.stops.length){const st=c.stops[c.si],w=xway(c.pos,xat(st));if(w){c.path=w;c.pi=1;c.home=0;xest(c,ships);return}xlog(c,`Kein Seeweg nach ${xname(st)}. Der Kapitän streicht das Ziel.`);c.si++}
 c.home=1;c.path=xhomeWay(c.pos);c.pi=1;
 // Reicht der Vorrat nicht bis London, geht es über den günstigsten bekannten Wasserplatz
 const v=xkmday(ships),sup=xsupDays(ships,c.water);if(ships.length&&sup<xhomeKm(c.pos)/v*1.15+6){const h=xrast(c.pos,sup*v),w=h&&xway(c.pos,xpl(h[0]));if(w)c.path=[...w,...xhomeWay(xpl(h[0])).slice(1)]}
 xest(c,ships)}
function xest(c,ships){const v=xkmday(ships);let km=xpathKm(c.pos,c.path,c.pi),at=c.path.at(-1)||c.pos,days=0;
 if(!c.home){for(let i=c.si+1;i<c.stops.length;i++){const b=xat(c.stops[i]);km+=xleg(c.stops[i-1],c.stops[i]).eff;at=b;if(c.stops[i].p!=null)days+=XSTAY[c.mode]}km+=xhomeKm(at);if(c.stops[c.si]?.p!=null)days+=XSTAY[c.mode]}
 c.est=Math.floor(S.t)+Math.max(c.stay-S.t,0)+Math.round(km/v+days);for(const s of ships)s.work.end=c.est}
function xStart(ids,stops,mode=0,purse=0,auto=0){const w=xWhy(ids,stops,mode,purse);if(w)return w;const ships=xfleet(ids);
 for(const x of S.ships)if(x.lead&&(ids.includes(x.lead)||ids.includes(x.id)))x.lead=null;
 postGold("Expedition",-purse);const id=S.nid++,b=Math.floor(S.t),st=stops.map(s=>({p:s.p??null,at:s.at?s.at.slice():null,buy:(s.buy||[]).filter(x=>x[1]>0)}));
 const c={id,ships:ids.slice(),stops:st,mode,purse,cash:purse,si:0,pos:XSTART.slice(),path:[],pi:0,home:0,stay:0,calm:0,b,est:b+30,mor:80,eat:0,drink:0,water:0,land:b,sold:0,bought:0,rare:{},found:[],newkm:0,sc:-1,prizes:0,lost:[],journal:[],trail:[XSTART.slice()],km:0,auto:auto?1:0,ask:null,askT:b+10};S.exp.runs.push(c);S.exp.sel=c.id;
 for(const s of ships){s.away=id;s.route=null;s.chase=null;s.work={w:"x",b,end:b+30}}
 xnext(c);
 xlog(c,`${ships.length>1?ships.slice(0,-1).map(s=>"die "+s.name).join(", ")+" und die "+ships.at(-1).name:"die "+ships[0].name} ${ships.length>1?"laufen":"läuft"} aus ${T[XPORT][0]} aus. Ziele: ${st.map(xname).join(", ")}. ${XMODES[mode][0]}, ${xcrew(ships)} Mann, Vorräte für etwa ${xsupDays(ships)} Tage.`);
 say(`Die Expedition läuft aus ${T[XPORT][0]} aus. Rückkehr etwa am ${dstr(c.est)}.`);ev("expedition",XPORT);return""}
function xLose(c,s,why){const V=bergen(s,S.ships.filter(x=>x!==s&&c.ships.includes(x.id)&&x.hp>0),verlNeu(),true);c.lost.push(s.name);xlog(c,`Die ${s.name} ist verloren: ${why}.${verlTx(V)}`);say(`Expedition: Die ${s.name} ist verloren (${why}).${verlTx(V)}`);const cp=capOf(s);if(cp)fireCap(cp);lose(s)}
function xStorm(c,ships,k=1){const L=ships[0],f=k*Math.max(.4,1.3-.1*sk(L,1)-.05*sk(L,0));let spare=0;
 for(const s of[...ships]){let d=(4+R()*10)*f;if(xhave(ships,[32])>=2&&xtake(ships,[32],2)===2){d*=.6;spare++}s.hp=Math.max(1,s.hp-d);if(s.hp<6&&R()<.5)xLose(c,s,"im Sturm gesunken")}
 xlog(c,`Schwerer Sturm.${spare?` Ersatzsegel halten die Schäden klein.`:" Ohne Ersatzsegel reißt viel Tuch."}`);c.mor=Math.max(0,c.mor-3)}
function xIce(c,ships){const s=pick(ships),d=(10+R()*15)*Math.max(.5,1.2-.1*sk(ships[0],0));s.hp=Math.max(1,s.hp-d);xlog(c,`Treibeis rammt die ${s.name}.`);if(s.hp<5)xLose(c,s,"vom Eis zerdrückt")}
function xSick(c,ships,hungry,why="Fieber an Bord",k=1){const vary=XFOOD.filter(g=>xhave(ships,[g])>0).length>=2;let dead=0;for(const s of ships){const n=Math.min(s.crew-1,Math.round(s.crew*(.04+R()*.1)*k*(vary?.5:1)*(hungry?1.6:1)));s.crew-=n;dead+=n}
 xlog(c,`${why}. ${dead} Mann sterben.${vary?" Abwechslungsreiches Essen hilft.":""}`);c.mor=Math.max(0,c.mor-5)}
function xTakeover(c,ships){if(c.home)xlog(c,"Meuterei! Der Kapitän muss die Kajüte räumen, bis die Heimat in Sicht ist.");else{xlog(c,"Meuterei! Die Mannschaft zwingt die Flotte zur Heimkehr.");say("Expedition: Meuterei, die Flotte kehrt um.");xBack(c)}c.mor=45;
 if(ships.length>1&&R()<.15){const s=ships.reduce((a,b)=>a.crew<b.crew?a:b);xLose(c,s,"von Meuterern entführt")}}
// Nächster Ort mit fremder Bauweise in der Nähe (bis 900 km)
function xhullNear(p){let best=-1,bd=900;XPL.forEach((P,i)=>{if(P[8]<0||P[8]===4)return;const d=xdist(p,xpl(i));if(d<bd){bd=d;best=P[8]}});return best}
// k Bauart, e aus einem selbst gesteuerten Gefecht: Name, Güte, Rumpf und die Hälfte ihrer Geschütze
function xPrize(c,k,e){if(fleetFull()&&!foreign(k)){xlog(c,"Ihr Schiff müsst ihr treiben lassen, deine Flotte ist voll.");return null}
 const n=newShip(k,XPORT,Math.min(QMAX+10,Math.round(rollQ()+10)),e?.tr||rollTr());n.hp=e?clamp(Math.round(e.hp),35,80):Math.round(40+R()*30);if(e){if(e.name&&!S.ships.some(s=>s.name===e.name))n.name=e.name;n.arms=e.arms.map(x=>Math.floor(x/2));while(sum(n.arms)&&(slotsUsed(n)>slotMax(n)||armRoom(n)+KINDS[k][5]/10+1>n.cap))n.arms[n.arms.findIndex(x=>x>0)]--;n.guns=sum(n.arms);refit(n)}n.crew=KINDS[k][5];n.away=c.id;n.work={w:"x",b:Math.floor(S.t),end:c.est};S.ships.push(n);c.ships.push(n.id);c.prizes++;
 // Die Prise hat eigene Vorräte an Bord, sonst zwingt jeder Erfolg zur Umkehr
 {const left=Math.max(40,c.est-S.t)*1.2;xput([n],18,Math.ceil(n.crew*left/XEAT),0);xput([n],4,Math.ceil(n.crew*left/XSIP),0)}
 xlog(c,k===GURKE?`Prise! Das Boot heißt ${n.name}.`:`Prise! Die ${n.name} (${KINDS[k][0]}) segelt jetzt mit.`);if(foreign(k))say(`Expedition: Eine fremde Bauweise ist erbeutet, die ${n.name}.`);return n}
const xfoe=p=>(50+R()*120)*(1+Math.min(2,S.t/1440))*(xdng(p).kor+.5);
// Der Kapitän kämpft (gewürfelt), boss: Nummer der fremden Bauweise, die sie anführt, -1 keine (korsar.js)
function xBattle(c,ships,p,foe,boss=xboss(c,p)){const L=ships[0],ch=xwin(ships,foe);
 if(R()<ch){const g=xbeute(foe);c.cash+=g;c.mor=Math.min(100,c.mor+6);for(const s of ships)s.hp=Math.max(5,s.hp-(2+R()*8));xlog(c,`Korsaren angegriffen und geschlagen. Beute ${f0(g)} Taler.`);learn(L,2,.2);
  const pb=xbossP(c,p);if(boss>=0)xPrize(c,nativeCount+boss);else if((c.mode===3||c.mode===0)&&R()<(XPRISE-pb)/(1-pb))xPrize(c,pick([2,3,4,8,10]));return}
 for(const s of ships){s.hp=Math.max(1,s.hp-(10+R()*15));s.crew=Math.max(1,s.crew-Math.round(s.crew*.1))}const lost=Math.round(c.cash*.3);c.cash-=lost;c.mor=Math.max(0,c.mor-8);
 xlog(c,`Korsaren überfallen die Flotte. ${lost?f0(lost)+" Taler aus der Reisekasse sind weg. ":""}Viele Verwundete.`);if(R()<.18){const s=ships.reduce((a,b)=>a.hp<b.hp?a:b);xLose(c,s,"von Korsaren versenkt")}}
// Orte, an denen sich eine Flotte neu versorgen kann, soweit man sie kennt
const xauf=p=>p!=null&&S.exp.known.includes(p)&&(!!XPL[p][7]||!!S.exp.posts[p]);
// Frisches Wasser und Essen an Land: Fisch und Früchte für den Rest der Reise, Wasser für 30 Tage, mit freiem Laderaum für Fässer bis zu 90
const xfisch=()=>Math.round(G[2][1]*.6),xwasser=(frei,crew)=>clamp(30+Math.floor(Math.max(0,frei)*XSIP/Math.max(1,crew)),30,90);
// Tage, für die Vorräte an Bord bleiben sollen: der Rest der Reise mit etwas Reserve für Flaute und Sturm
const xrest=c=>Math.max(30,(c.est-S.t)*1.12+8);
function xresupply(c,p,ships){const X=XPL[p],post=!!S.exp.posts[p];if(!X[7]&&!post)return;c.rat=0;c.land=Math.floor(S.t);c.lp=p;
 const need=Math.ceil(xcrew(ships)*xrest(c)/XEAT)-xhave(ships,XFOOD);
 if(need>0){const unit=post?0:xfisch(),n=Math.min(need,unit?Math.floor(c.cash/unit):need),got=xput(ships,2,n,unit);c.cash-=got*unit;if(got)xlog(c,`${got} Fass Fisch und Früchte als Proviant ${unit?"gekauft":"aus der Niederlassung"}.`)}
 xfass(c,ships)}
const xfass=(c,ships)=>{c.water=Math.floor(S.t)+xwasser(sum(ships.map(s=>fits(s,4))),xcrew(ships))};
// Platz für Waren, die der Kapitän selbst aussucht: Er lässt Raum für Wasserfässer, wenn Bier und Wein nicht bis nach Hause reichen
const xfrei=(c,ships,g)=>{const crew=xcrew(ships),f=clamp(xrest(c)-30-xhave(ships,XDRINK)*XSIP/crew,0,60)*crew/XSIP*BULK[4];return Math.max(0,Math.floor((sum(ships.map(space))-f)/BULK[g]))};
// Ankunft an einem Ort: entdecken, Schatz, verkaufen, Einkaufsliste, Raritäten, Vorräte, reparieren
function xArrive(c,p,ships){const sold0=c.sold;xArrive0(c,p,ships);maArrive(c,p,c.sold-sold0)}
function xArrive0(c,p,ships){const X=XPL[p],L=ships[0],post=!!S.exp.posts[p],st=c.stops[c.si]||{};
 if(!xland(c,p))xlog(c,`Ankunft in ${X[0]}.`);
 const hf=(1+.04*(sk(L,3)-1))*(post?1.15:1)*(c.mode===2?1.1:1)*(c.hf||1);
 if(c.mode!==1||st.buy?.length){let earn=0;for(const g of X[5]){const n=Math.min(xspare(c,ships,g),150+Math.round(xfar(p)/25));if(n<1)continue;const pr=G[g][1]*xsellF(p)*(.85+R()*.3)*hf;xtake(ships,[g],n);earn+=Math.round(n*pr);c.sold+=n}
  c.cash+=earn;if(earn)xlog(c,`Verkauft für ${f0(earn)} Taler.`)}
 // Erst Essen und Wasser, dann Waren
 xresupply(c,p,ships);
 // Einkaufsliste: genau das, was bestellt ist
 if(st.buy?.length){for(const[k,n]of st.buy){if(typeof k==="number"){if(!X[3].includes(k))continue;const unit=Math.round(xbuyP(p,k)/hf);const want=Math.min(n,Math.floor(c.cash/unit)),got=xput(ships,k,want,unit);c.cash-=got*unit;c.bought+=got;
    xlog(c,got>=n?`Einkauf: ${got} ${G[k][0]} für ${f0(got*unit)} Taler.`:`Einkauf: nur ${got} von ${n} ${G[k][0]}, ${want<n?"die Reisekasse reicht nicht":"der Laderaum ist voll"}.`)}
   else{const r=X[4].find(x=>x[0]===k);if(!r)continue;const unit=xrareC(p,r[1]),m=Math.min(n,Math.floor(c.cash/unit));if(m>0){c.cash-=m*unit;c.rare[k]=(c.rare[k]||0)+m}xlog(c,m>=n?`Einkauf: ${m} ${k}.`:`Einkauf: nur ${m} von ${n} ${k}, die Reisekasse reicht nicht.`)}}}
 else if(c.mode!==1){for(const[name,val]of X[4]){const n=Math.min(xrareN(p),Math.floor(c.cash*.25/xrareC(p,val)));if(n>0){c.cash-=n*xrareC(p,val);c.rare[name]=(c.rare[name]||0)+n;xlog(c,`Eingekauft: ${n} ${name}.`)}}
  for(const g of X[3]){const unit=xbuyP(p,g),n=Math.min(Math.floor(c.cash*.45/unit),150+Math.round(xfar(p)/10),xfrei(c,ships,g));if(n<1)continue;const got=xput(ships,g,n,unit);if(got){c.cash-=got*unit;c.bought+=got;xlog(c,`${got} ${G[g][0]} geladen.`)}}}
 if(X[7]||post)xfass(c,ships);
 if(post){let m=0;for(const s of ships){const n=Math.max(0,KINDS[s.k][5]-s.crew);s.crew+=n;m+=n;s.hp=Math.max(s.hp,95)}xlog(c,`Die Niederlassung repariert die Schiffe${m?` und schickt ${m} neue Leute an Bord`:""}.`)}
 xmend(c,ships,100);
 c.mor=Math.min(100,c.mor+8)}
// Zimmerleute: mit Holz und Pech der Flotte reparieren, das schlechteste Schiff zuerst. Im Hafen ganz, auf See nur das Nötigste
function xmend(c,ships,to){let n=0;for(const s of[...ships].sort((a,b)=>a.hp-b.hp)){const q=Math.min(Math.ceil(to-s.hp),xhave(ships,[1])*2.5,xhave(ships,[17])*8);if(q>=1){xtake(ships,[1],Math.ceil(q/2.5));xtake(ships,[17],Math.ceil(q/8));s.hp=Math.min(100,s.hp+q);n++}}return n}
// Erste Landung eines Hansefahrers und Schatz: gilt auch, wenn die Flotte nur Wasser fasst
function xland(c,p){const X=XPL[p],nu=!S.exp.visited.includes(p);if(nu){S.exp.visited.push(p);const g=Math.round(xfar(p)*(c.mode===1?3:2)/50)*50;c.cash+=g;fame(XPORT,4);c.found.push(p);xlog(c,`Anker in ${X[0]}! Zum ersten Mal betritt jemand aus der Hanse diesen Hafen. Die Hanse zahlt ${f0(g)} Taler für die Karte.`);say(`Expedition: ${X[0]} ist erreicht.`)}
 if(S.exp.treasure===p){const g=Math.round((8000+R()*17000)*(1+xfar(p)/4000)/100)*100;c.cash+=g;S.exp.treasure=null;xlog(c,`Die Schatzkarte stimmt! Unter einem Steinhaufen liegen ${f0(g)} Taler.`);say(`Expedition: Schatz gefunden, ${f0(g)} Taler.`)}return nu}
// Ort auf der Überseekarte eintragen (Aufträge und Schatzkarten nennen nie einen Ort, den man nicht ansteuern kann)
function xchart(p){if(p!=null&&S.exp&&!S.exp.known.includes(p)){S.exp.known.push(p);return true}return false}
// Orte, die ein laufender Auftrag oder die Schatzkarte verlangt (Ring auf der Überseekarte): [Ort, wofür]
function xgoals(){const o=[],add=(p,w)=>{if(p!=null&&S.exp.known.includes(p)&&!o.some(x=>x[0]===p&&x[1]===w))o.push([p,w])},rar=(l,w)=>S.exp.known.forEach(p=>{if(XPL[p][4].some(r=>l.includes(r[0])))add(p,w)});
 add(S.exp.treasure,"Schatzkarte");for(const a of S.gv?.act||[]){if(a.id==="x1")rar(GOLDR,gvTi(gvDef("x1"),a));if(a.id==="x3")add(a.p,gvTi(gvDef("x3"),a))}
 for(const a of S.ma?.act||[]){const w=maDef(a.id).ti;if(a.id==="M1")rar([a.r],w);if(a.id==="M3"||a.id==="M5")add(a.p,w);if(a.id==="M6")Object.keys(S.exp.posts).forEach(p=>add(+p,w))}return o}
// Was beim Verkauf an Bord bleibt: Essen und Trinken für den Rest der Reise, Ersatzsegel, Holz und Pech
function xspare(c,ships,g){const left=xrest(c),crew=xcrew(ships),n=ships.length,h=xhave(ships,[g]);
 if(XFOOD.includes(g))return Math.max(0,Math.min(h,xhave(ships,XFOOD)-Math.ceil(crew*left/XEAT)));if(XDRINK.includes(g))return Math.max(0,Math.min(h,xhave(ships,XDRINK)-Math.ceil(crew*left/XSIP)));
 const keep={1:n*10,17:n*4,32:n*4}[g]||0;return Math.max(0,h-keep)}
function xBack(c){if(c.home)return false;c.si=c.stops.length;c.stay=Math.min(c.stay,Math.floor(S.t)+1);xnext(c)}
// Nächsten Halt auslassen (Befehl von zu Hause)
function xSkip(i){const c=xruns()[i];if(!c||c.home||c.si>=c.stops.length)return false;xlog(c,`Befehl aus der Heimat: ${xname(c.stops[c.si])} auslassen.`);c.si++;if(!(c.stay>S.t)){c.stay=0;xnext(c)}else xest(c,xships(c));return true}
// Fehlenden Proviant für die geplante Reise laden: erst aus dem eigenen Kontor, dann vom Markt, günstigste Ware zuerst. Gibt zurück, was noch fehlt
function xSupply(ids,stops,mode){const ships=xfleet(ids).filter(s=>s.at===XPORT&&!s.away&&!s.work);if(!ships.length||!stops.length)return"Erst Schiffe und Ziele wählen.";const need=xrisk(stops,ships,mode).need,k=S.kon[XPORT],miss=[],g0=S.gold;let got=0;
 // In vier Runden laden: Ist der Platz knapp, reichen Essen und Trinken gleich lang, statt dass das Essen allein den Laderaum füllt
 for(const q of[.25,.5,.75,1])for(const[nm,gs,all]of[["Essen",XFOOD,need.food],["Getränke",XDRINK,need.drink],["Segeltuch",[32],need.sail],["Holz",[1],need.wood],["Pech",[17],need.pitch]]){const n=Math.ceil(all*q);
  for(const g of gs)for(const s of ships){const m=Math.min(n-xhave(ships,gs),k?.hold[g]||0,fits(s,g));if(m>=1)got+=shift(s,k,g,-Math.floor(m))}
  for(let i=0;i<400;i++){const m=n-xhave(ships,gs);if(m<=0)break;const g=gs.filter(g=>S.stock[XPORT][g]>=1&&buyP(XPORT,g)<=G[g][1]*2).sort((a,b)=>buyP(XPORT,a)*BULK[a]-buyP(XPORT,b)*BULK[b])[0];if(g==null)break;const[a]=tradeConv(ships,g,Math.min(m,10));if(!a)break;got+=a}
  const m=n-xhave(ships,gs);if(m>0&&q===1)miss.push(`${Math.ceil(m)} ${nm}`)}
 return`${got?`Proviant geladen${g0>S.gold?` für ${f0(g0-S.gold)} Taler`:""}.`:"Nichts geladen."}${miss.length?` Es fehlen noch ${miss.join(", ")}: Markt leer, zu teuer, kein Platz oder kein Geld.`:" Alles an Bord."}`}
function xEnd(c,home){const ships=xships(c);for(const s of ships){delete s.away;delete s.work;s.at=s.from=s.to=XPORT;s.anchor=null;s.w=null;s.dist=0}
 S.exp.runs=S.exp.runs.filter(x=>x!==c);if(S.exp.sel===c.id)S.exp.sel=null;const days=Math.floor(S.t)-c.b;
 if(home&&ships.length){postGold("Expedition",c.cash);for(const[n,v]of Object.entries(c.rare))S.exp.rare[n]=(S.exp.rare[n]||0)+v;gvXEnd(c);maXEnd(c)}
 const res=home&&ships.length?`Die Expedition ist nach ${days} Tagen und ${Math.round(c.km).toLocaleString("de-DE")} km zurück in ${T[XPORT][0]}. Reisekasse: ${f0(c.cash)} Taler (Einsatz ${f0(c.purse)}).${c.found.length?` Erstmals betreten: ${c.found.map(p=>XPL[p][0]).join(", ")}.`:""}${c.newkm>=50?` ${Math.round(c.newkm).toLocaleString("de-DE")} km durch unbekannte Gewässer.`:""}${c.prizes?` Prisen: ${c.prizes}.`:""}${c.lost.length?` Verloren: ${c.lost.join(", ")}.`:""}${Object.keys(c.rare).length?` Raritäten liegen im Rathaus von ${T[XPORT][0]}.`:""}`
  :`Von der Expedition kehrt niemand zurück. Verloren: ${c.lost.join(", ")||"alle Schiffe"}.`;
 xlog(c,res);S.exp.log.unshift({b:c.b,e:Math.floor(S.t),stops:c.stops.map(xname),mode:c.mode,cash:home?c.cash:0,purse:c.purse,lost:c.lost,prizes:c.prizes,found:c.found.map(p=>XPL[p][0]),journal:c.journal.slice(-60),trail:c.trail,plan:c.stops});S.exp.log.length=Math.min(S.exp.log.length,8);
 if(home&&ships.length)fame(XPORT,3+c.found.length*2);finMsg(res);ev("expeditionende",XPORT)}
function xDay(){for(const c of[...xruns()])xDay1(c)}
// Erster bekannter Wasserplatz am Seeweg (Punktliste), ohne Ort o: [Ort, Fahrtkilometer bis dorthin]
function xamWeg(pts,o=-1){const L=XPL.map((_,p)=>p).filter(p=>p!==o&&xauf(p));let km=0;if(L.length)for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(xdist(a,b)/60)),e=xeff(a,b)/n;
  for(let j=0;j<=n;j++){const q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],p=L.find(p=>xdist(q,xpl(p))<140);if(p!=null)return[p,km+e*j]}km+=e*n}return null}
// Günstigster bekannter Wasserplatz für den Heimweg von Punkt a: [Ort, Fahrtkilometer dorthin]. Er liegt näher an London, der Umweg ist höchstens ein Viertel, max: so weit reichen die Vorräte
function xrast(a,max=Infinity){const h=xhomeKm(a);let o=null,bv=h*1.25;for(let p=0;p<XPL.length;p++){if(!xauf(p))continue;const q=xpl(p),hp=xhomeKm(q);if(hp>h*.97||xdist(a,q)/2.4+hp>=bv)continue;const l=xleg({at:a},{p}).eff;if(l<=max&&l+hp<bv){bv=l+hp;o=[p,l]}}return o}
// Der nächste Wasserplatz auf der Route (auch hinter einem Wegpunkt oder auf dem Heimweg) versorgt die Flotte neu, sie kommt sicher hin und kann den Fisch bezahlen: dann muss der Kapitän nicht umkehren. Ebenso, wenn sie heim gar nicht mehr käme und der Wasserplatz näher liegt
function xhilft(c,ships,sup,v){const L=c.stops,back=xhomeKm(c.pos)/v;let km=0,p=null,w=[c.pos,...c.path.slice(c.pi)];
 for(let i=c.si;i<L.length;i++){const h=xamWeg(w,i===c.si&&L[i].p!==c.lp?c.lp:-1);if(h){p=h[0];km+=h[1];break}for(let k=1;k<w.length;k++)km+=xeff(w[k-1],w[k]);if(L[i].p!=null)km+=XSTAY[c.mode]*v;if(i+1<L.length)w=xleg(L[i],L[i+1]).pts}
 if(p==null){const h=xrast(xat(L.at(-1)));if(!h)return false;p=h[0];km+=h[1]}
 const d=km/v;return(sup>=d*1.15+6||sup<back&&d<back)&&(!!S.exp.posts[p]||c.cash>=Math.ceil(xcrew(ships)*xhomeKm(xpl(p))/v/XEAT)*xfisch())}
function xTurn(c,back){xlog(c,`Der Kapitän lässt wenden: Die Vorräte reichen nur noch für den Heimweg, etwa ${back} Tage.`);say("Expedition: Der Proviant wird knapp, die Flotte kehrt um.");c.turned=1;c.rat=0;c.si=c.stops.length;xnext(c)}
function xDay1(c){let ships=xships(c);if(!ships.length)return xEnd(c,false);if(xWaits(c))return;
 const crew=xcrew(ships),fresh=c.water>S.t;const kr=c.rat?.6:1;c.eat+=crew/XEAT*kr;c.drink+=fresh?0:crew/XSIP*kr;let hungry=0,thirsty=0;
 if(c.eat>=1){const n=Math.floor(c.eat);if(xtake(ships,XFOOD,n)<n)hungry=1;c.eat-=n}if(c.drink>=1){const n=Math.floor(c.drink);if(xtake(ships,XDRINK,n)<n)thirsty=1;c.drink-=n}
 c.mor=clamp(c.mor+(hungry?-2.5:0)+(thirsty?-3.5:0)+(!hungry&&!thirsty?c.rat?-.45:.3:0),0,100);if(hungry||thirsty){if(!c.warned){c.warned=1;xlog(c,hungry?"Das Essen ist aus. Die Leute murren.":"Nichts mehr zu trinken. Die Leute murren.")}}else if(xhave(ships,XFOOD)&&(fresh||xhave(ships,XDRINK)))c.warned=0;
 for(const s of ships)s.hp=Math.max(1,s.hp-.04);
 if(Math.floor(S.t)%10===0){const w=ships.filter(s=>s.hp<45);if(w.length&&xmend(c,w,55))xlog(c,"Die Zimmerleute flicken auf See das Nötigste.")}
 const z=xdng(c.pos);
 if(c.stay){if(R()<.005*z.kr)xSick(c,ships,hungry);if(c.stay>S.t)return;c.stay=0;return xnext(c)}
 // Unterwegs: Gefahren nach Lage (XEVT: seltener je Tag, weil die Fahrt langsam ist)
 const E=XEVT;if(R()<.016*E*z.st)xAsk(c,ships,"sturm");else if(R()<.03*E*z.eis)xAsk(c,ships,"eis");else if(!(c.korT>S.t)&&R()<.02*E*z.kor*(c.mode===3?XKORM:1))xFight(c,ships,c.pos);
 else if(R()<.006*z.kr*(hungry?2:1))xAsk(c,ships,"fieber",{h:hungry});else if(S.t-c.land>120&&R()<.01)xSick(c,ships,hungry,"Skorbut, seit Monaten kein frisches Essen");
 else if(R()<.008){const n=3+Math.floor(R()*6);c.calm=Math.floor(S.t)+n;xlog(c,`Flaute, ${n} Tage kaum Wind.`)}
 else if(xNeu(c,ships,z));else if(R()<.006*E)xAsk(c,ships,"wrack");else if(R()<.005*E)xMeet(c,ships);else if(c.nu&&R()<.03*E&&xcoast(c.pos))xAsk(c,ships,"bucht");
 else if(R()<.003*E&&S.exp.treasure==null){S.exp.treasure=pick(XPL.map((_,i)=>i).filter(i=>i!==9));const nu=xchart(S.exp.treasure);xlog(c,`In einer Flasche steckt eine Schatzkarte. Das Kreuz liegt bei ${XPL[S.exp.treasure][0]}${nu?", einem Ort, den noch niemand aus der Hanse gesehen hat":""}.`)}
 else if(R()<.004*E){const n=Math.min(8,sum(ships.map(s=>Math.max(0,KINDS[s.k][6]-s.crew))));if(n>0){let m=n;for(const s of ships){const u=Math.min(m,KINDS[s.k][6]-s.crew);s.crew+=u;m-=u}xlog(c,`Schiffbrüchige gerettet, ${n} Mann heuern an.`);fame(XPORT,2)}}
 ships=xships(c);if(!ships.length)return xEnd(c,false);
 if(!c.ask&&c.mor<30&&R()<.05)xAsk(c,ships,"meut",{},1);if(c.ask)return;
 // Segeln
 const prev=c.pos.slice();if(!(c.calm>S.t)){let km=xkmday(ships)*xwf(c.pos)*(.75+R()*.5)*(c.gale>S.t?1.5:1);c.km+=km;while(km>0&&c.pi<c.path.length){const q=c.path[c.pi],d=xdist(c.pos,q);if(d<=km){c.pos=q.slice();km-=d;c.pi++}else{const t=km/d;c.pos=[c.pos[0]+(q[0]-c.pos[0])*t,c.pos[1]+(q[1]-c.pos[1])*t];km=0}}
  if(Math.floor(S.t)%10===0||c.pi>=c.path.length){c.trail.push([Math.round(c.pos[0]*10)/10,Math.round(c.pos[1]*10)/10]);if(c.trail.length>600)c.trail.splice(1,1)}}
 // Was die Flotte sieht, wird kartiert
 const R0=xsight(ships),dx=(c.pos[0]-prev[0])*Math.cos(c.pos[1]*Math.PI/180),dy=c.pos[1]-prev[1],dl=Math.hypot(dx,dy),k=dl?R0*.8/111/dl:0;
 const seen=xreveal(c,c.pos,R0,dl?[c.pos[0]+(c.pos[0]-prev[0])*k,c.pos[1]+dy*k]:null);
 c.nu=seen.fresh?1:0;if(seen.fresh&&!(c.calm>S.t)&&!c.stay){const km=xkmday(ships)*xwf(c.pos);c.newkm+=km;c.cash+=Math.round(km*(c.mode===1?.8:.4));learn(ships[0],5,.4);learn(ships[0],0,.08)}
 for(const p of seen.found){xlog(c,`Land in Sicht: ${XPL[p][0]}. ${XPL[p][6]}`);say(`Expedition: ${XPL[p][0]} entdeckt.`);fame(XPORT,2)}
 // Unterwegs Wasser fassen, wenn ein bekannter Wasserplatz nah ist und es knapp wird
 if(S.t-c.land>12){const v=xkmday(ships),weg=xpathKm(c.pos,c.path,c.pi)/v,need=(c.home?weg:xhomeKm(c.pos)/v)+10,sup=xsupDays(ships,c.water),ziel=c.home||sup<weg+4?null:c.stops[c.si]?.p;
  if(sup<need*(c.water<S.t+5?1.3:1.12)){const p=XPL.findIndex((_,i)=>i!==ziel&&xauf(i)&&xdist(c.pos,xpl(i))<150);if(p>=0){xlog(c,`Die Flotte legt kurz in ${XPL[p][0]} an und fasst Wasser.`);xland(c,p);maArrive(c,p,0);xresupply(c,p,ships);c.stay=Math.floor(S.t)+3;return}}}
 // Umkehren, wenn der Proviant nur noch für den Heimweg reicht (nicht mehr, wenn das Ziel gerade erreicht ist)
 if(!c.home&&c.pi<c.path.length){const v=xkmday(ships),back=xhomeKm(c.pos)/v,sup=xsupDays(ships,c.water)/(c.rat?.6:1);if(sup<back*1.15+6&&!xhilft(c,ships,sup,v)){const b=Math.round(back);if(c.rat)return xTurn(c,b);xAsk(c,ships,"knapp",{back:b,to:Math.round(xpathKm(c.pos,c.path,c.pi)/v)},1);if(c.ask||c.home)return}}
 if(c.pi<c.path.length)return;
 // Angekommen
 if(c.home)return xEnd(c,true);
 const st=c.stops[c.si];
 if(st.p!=null){if(!c.hof&&c.mode!==1){c.hof=1;if(xWerftFrage(c,ships,st.p)||R()<.45&&xGift(c,ships,st.p))return}c.hof=0;xArrive(c,st.p,xships(c));c.hf=1;c.stay=Math.floor(S.t)+XSTAY[c.mode];c.si++;xest(c,xships(c));return}
 xlog(c,`${xname(st)} erreicht.`);c.si++;xnext(c)}
// Raritäten in London verkaufen: je mehr man auf einmal bringt, desto weniger zahlt man
const XOLDRARE={Rotholz:500,Kork:120,Seide:1600,Weihrauch:850};
const xrval=n=>{for(const X of XPL)for(const[m,v]of X[4])if(m===n)return v;return XOLDRARE[n]||300};
const xrareSum=(done={})=>{let tot=0;for(const[n,k]of Object.entries(S.exp.rare)){done[n]=S.exp.rs[n]||0;for(let i=0;i<k;i++)tot+=Math.round(xrval(n)*Math.max(.5,1-.03*done[n]++))}return tot};
function xSellRare(){const done={},tot=xrareSum(done);Object.assign(S.exp.rs,done);S.exp.rare={};if(tot){postGold("Expedition",tot);fame(XPORT,2);gvSold(tot)}return tot}
// Niederlassung: bringt alle 90 Tage Geld und eine Rarität, bessere Preise, freien Proviant und Wasser
function xPostWhy(p){if(!XPL[p][9])return"Hier ist keine Niederlassung möglich.";if(S.exp.posts[p])return"Schon gegründet.";if(!S.exp.visited.includes(p))return"Erst mit einer Expedition dort gewesen sein.";if(S.gold<XPL[p][9])return`Kostet ${f0(XPL[p][9])} Taler.`;return""}
function xPost(p){const w=xPostWhy(p);if(w)return w;postGold("Expedition",-XPL[p][9]);S.exp.posts[p]={b:Math.floor(S.t)};fame(XPORT,3);say(`Niederlassung in ${XPL[p][0]} gegründet.`);return""}
// Wache: kostet ein Viertel der Gründung und schlägt Überfälle fast immer zurück
const xGuardCost=p=>Math.round(XPL[p][9]*.25/500)*500;
function xGuard(p){const o=S.exp.posts[p];if(!o)return"Dort hast du keine Niederlassung.";if(o.g)return"Dort steht schon eine Wache.";if(S.gold<xGuardCost(p))return`Kostet ${f0(xGuardCost(p))} Taler.`;postGold("Expedition",-xGuardCost(p));o.g=1;say(`Die Niederlassung in ${XPL[p][0]} hat jetzt eine Wache.`);return""}
function xPostDay(){for(const n in S.exp.rs)if((S.exp.rs[n]*=.993)<.5)delete S.exp.rs[n];if(Math.floor(S.t)%90)return;for(const k of Object.keys(S.exp.posts)){const p=+k;if(R()<.04){if(S.exp.posts[p].g&&R()<.9){say(`Überfall auf die Niederlassung in ${XPL[p][0]}: Die Wache schlägt ihn zurück.`);continue}delete S.exp.posts[p];finMsg(`Die Niederlassung in ${XPL[p][0]} wurde überfallen und ist verloren.`);continue}
 const g=Math.round(XPL[p][9]*.05*(.8+R()*.4)/10)*10;postGold("Expedition",g);const rare=XPL[p][4];if(rare.length){const n=pick(rare)[0];S.exp.rare[n]=(S.exp.rare[n]||0)+1}say(`Die Niederlassung in ${XPL[p][0]} schickt ${f0(g)} Taler${rare.length?" und eine Rarität":""}.`)}}
// Zustand anlegen. Stände von bk-138 (Gebiete statt Karte) und bk-139 (Nebel in Kästchen) werden übernommen, laufende Expeditionen fahren weiter
const XOLD=[[[-15,47],-1],[[-19,64.8],0],[[-45,62],1],[[-58,50],3],[[-10,40],9],[[-6,36],11],[[33,34],32],[[-16.5,30],12],[[-3,5.5],17],[[2,70],2],[[-27,38.5],14]];
const XOLDN=["Graue Weite","Eisinsel","Grünland","Nebelküste","Korkküste","Säulenstraße","Gewürzhafen","Zuckerinseln","Elmina","Walgründe","Mitteninseln"];
function xinit(){xinit0();const e=S.exp;if(e.treasure!=null)xchart(e.treasure);for(const x of[...(S.gv?.act||[]),...(S.ma?.act||[])])if(["x3","M1","M3","M5"].includes(x.id))xchart(x.p);e.runs??=[];if(e.cur){e.runs.push(e.cur);e.sel??=e.cur.id}delete e.cur;if(e.sel!=null&&!e.runs.some(c=>c.id===e.sel))e.sel=null}
function xinit0(){S.exp??={visited:[],posts:{},rare:{},rs:{},log:[],cur:null,treasure:null};const e=S.exp;if(e.sight&&e.known)return;
 e.sight=XSIGHT0.map(x=>x.slice());e.known??=[];e.sv=1;const ov=e.visited||[];
 if(e.fog){for(let k=0;k<e.fog.length;k++)if(e.fog[k]==="2"){const i=k%113,j=Math.floor(k/113),p=[XW0+(i+.5)*2,XS0+(j+.5)*2];if(!xseen(p))e.sight.push([140,p[0],p[1]])}delete e.fog}
 if(e.seen){const map=r=>XOLD[r]?.[1]??-1;for(const r of ov)xreveal(null,XOLD[r][0],250);
  e.visited=ov.map(map).filter(p=>p>=0);const posts={};for(const[k,v]of Object.entries(e.posts||{})){const p=map(+k);if(p>=0)posts[p]=v}e.posts=posts;e.treasure=e.treasure!=null&&map(e.treasure)>=0?map(e.treasure):null;
  for(const l of e.log||[]){l.stops=(l.stops||[]).map(r=>typeof r==="number"?XOLDN[r]||"?":r);l.found=(l.found||[]).map(r=>typeof r==="number"?XOLDN[r]||"?":r)}
  const c=e.cur;if(c&&!c.pos){const from=c.i?c.route[c.i-1][0]:-1,pos=from<0?XSTART.slice():XOLD[from][0].slice(),rest=c.route.slice(c.i).filter(([r,h])=>h&&r>=0).map(([r])=>map(r)).filter(p=>p>=0);
   Object.assign(c,{stops:rest.map(p=>({p,buy:[]})),si:0,pos,path:[],pi:0,home:0,stay:c.stay>S.t?c.stay:0,calm:0,land:Math.floor(S.t),found:(c.found||[]).map(map).filter(p=>p>=0),newkm:0,sc:-1,trail:[XSTART.slice(),pos.slice()],km:0,rare:c.rare||{}});
   delete c.route;delete c.i;delete c.next;xnext(c);xlog(c,"Die Flotte segelt nach den neuen Seekarten weiter.")}
  delete e.seen}
 for(const c of[e.cur].filter(Boolean)){c.newkm??=(c.cells||0)*150;c.sc??=-1;delete c.cells}
 XPL.forEach((P,i)=>{if(!e.known.includes(i)&&xseen(xpl(i)))e.known.push(i)});for(const p of e.visited)if(!e.known.includes(p))e.known.push(p)}

/* Meisteraufträge: wiederkehrende schwere Aufträge am Brett im Rathaus der Hansehauptstadt (S.hanse), ab 1 Mio Vermögen.
   Höchstens MAMAX gleichzeitig. Jeder Auftrag erst MAWAIT Tage nach dem letzten Erfolg wieder, nach Scheitern MAFAILWAIT Tage Pause.
   Jede Wiederholung: neue Ziele (setup) und +15 % schwerer (a.k). Lohn nach der Lohnregel mit Aufwand A5, dazu immer 1 oder 2 Meisterbriefe.
   Zustand: S.ma={act:[{id,start,end,k,c,pay,...}],n:{id:Erfolge},last:{id:Tag},fail:{id:Tag}} */
const MAMAX=2,MAWAIT=180,MAFAILWAIT=60,MANEED=1e6,MAG=20000;
const maHit=(a,k,n=1)=>{a.c[k]=(a.c[k]||0)+n};
const GEWUERZ=["Safran","Ingwer","Zimt","Muskat","Nelken","Paradieskörner"],PFLANZEN=["Tabak","Kakao","Rohrzucker","Safran","Ingwer","Zimt","Muskat","Nelken","Indigo","Paradieskörner","Färberflechte"];
const maPlace=(f,far=0)=>{const c=XPL.map((_,p)=>p).filter(p=>xdist(XSTART,xpl(p))>=far&&f(p));return c.length?pick(c):null};
const maLong=a=>Math.min(900,Math.round(500*a.k));
const maDir=p=>{const dx=p[0]-XSTART[0],dy=p[1]-XSTART[1];return Math.abs(dx)>=Math.abs(dy)?(dx<0?"Westen":"Osten"):(dy<0?"Süden":"Norden")};
const maBest=()=>S.ships.filter(s=>!s.away).reduce((m,s)=>Math.max(m,s.guns||0),0);
const MA=[
 // Übersee (7): brauchen Logbuch und Bürgermeisteramt
 {id:"M1",x:1,j:1,days:900,ti:"Die Gewürzfahrt",tx:a=>`Die Gewürzhändler der Hanse wollen ${a.r}, und zwar viel davon. Hol es selbst, wo es wächst: in ${a.p!=null?XPL[a.p][0]:"der Ferne"}. Der Ort kommt auf deine Überseekarte.`,
  setup:a=>{const p=maPlace(p=>XPL[p][4].some(r=>GEWUERZ.includes(r[0])),1500);a.p=p;a.r=XPL[p][4].find(r=>GEWUERZ.includes(r[0]))[0]},start:a=>xchart(a.p),
  xend:(a,c)=>maHit(a,"r",c.rare[a.r]||0),goals:a=>[[`${a.r} heimbringen`,a.c.r||0,Math.round(20*a.k)]]},
 {id:"M2",x:1,j:1,days:720,ti:"Neue Küsten",tx:a=>`Die Kartenmacher wollen wissen, was im ${a.dir} liegt. Fahr durch Gewässer, die noch keiner gezeichnet hat.`,
  setup:a=>{a.dir=pick(["Westen","Süden","Osten"])},
  xend:(a,c)=>{const far=c.trail.reduce((m,p)=>xdist(XSTART,p)>xdist(XSTART,m)?p:m,XSTART);if(maDir(far)===a.dir)a.c.km=Math.max(a.c.km||0,Math.round(c.newkm||0))},
  goals:a=>[[`Kilometer unbekannte Gewässer auf einer Fahrt nach ${a.dir}`,a.c.km||0,Math.round(1500*a.k/50)*50]]},
 {id:"M3",x:1,j:2,days:900,ti:"Der Gesandte",tx:a=>`Der Rat schickt einen Gesandten nach ${XPL[a.p][0]}. Er muss heil ankommen, und du musst heil zurück.`,
  setup:a=>{a.p=maPlace(p=>true,3000)},start:a=>xchart(a.p),arrive:(a,c,p)=>{if(p===a.p)a.run=c.id},xend:(a,c)=>{if(a.run===c.id&&!c.lost.length)a.c.ok=1},
  goals:a=>[[`Gesandten nach ${XPL[a.p][0]} bringen, ohne Verlust heimkehren`,a.c.ok||0,1]]},
 {id:"M4",x:1,j:1,days:720,ti:"Der Klostergarten",tx:a=>`Die Mönche von ${T[a.t][0]} wollen fremde Pflanzen ziehen. Sie müssen lebend ankommen: höchstens ${a.d} Tage auf See.`,
  setup:a=>{a.t=pick(T.map((_,t)=>t));a.d=Math.max(300,Math.round(400/a.k))},
  xend:(a,c)=>{if(Math.floor(S.t)-c.b>a.d)return;a.p??=[];for(const n of PFLANZEN)if(c.rare[n]>0&&!a.p.includes(n))a.p.push(n)},
  goals:a=>[["Verschiedene lebende Pflanzen heimgebracht",(a.p||[]).length,Math.min(5,Math.round(3*a.k))]]},
 {id:"M5",x:1,j:2,days:1080,ti:"Die Spur im Nebel",tx:a=>`Ein Schiff der Hanse ist verschollen. Seine letzte Spur führt nach ${XPL[a.p][0]}. Fahr mit mindestens zwei Schiffen hin und bring Nachricht heim.`,
  setup:a=>{a.p=maPlace(p=>!S.exp?.visited?.includes(p),2500)??maPlace(p=>true,4000)},start:a=>xchart(a.p),arrive:(a,c,p)=>{if(p===a.p&&c.ships.length>=2)a.run=c.id},xend:(a,c)=>{if(a.run===c.id)a.c.ok=1},
  goals:a=>[[`Mit zwei Schiffen nach ${XPL[a.p][0]} und zurück`,a.c.ok||0,1]]},
 {id:"M6",x:1,j:1,days:720,post:1,ti:"Nachschub für die Niederlassung",tx:()=>"Deine Leute in Übersee brauchen Ware aus der Heimat. Verkauf sie an einer deiner Niederlassungen.",
  arrive:(a,c,p,n)=>{if(S.exp.posts[p])maHit(a,"f",n)},goals:a=>[["Fass an eigenen Niederlassungen verkauft",a.c.f||0,Math.round(300*a.k/10)*10]]},
 {id:"M7",x:1,j:2,days:1440,ti:"Die lange Fahrt",tx:a=>`Eine Fahrt, von der man noch in hundert Jahren spricht: mindestens ${maLong(a)} Tage unterwegs, kein Schiff verloren.`,
  xend:(a,c)=>{if(Math.floor(S.t)-c.b>=maLong(a)&&!c.lost.length)a.c.ok=1},goals:a=>[[`${maLong(a)} Tage auf Expedition ohne Verlust`,a.c.ok||0,1]]},
 // Heimische See (7)
 {id:"M8",j:2,days:240,ti:"Festung im Fels",tx:()=>"In den Klippen haben Piraten eine Festung gebaut, doppelt so stark wie dein bestes Schiff. Die Hanse will sie weg haben. Wo sie genau liegt, erzählt man sich in den Schenken.",
  start:a=>maFort(a),goals:a=>[["Die Festung im Fels ausheben",a.c.fels||0,1]]},
 {id:"M9",j:1,days:180,ti:"Kopfgeld der Hanse",tx:a=>`Die Hanse hat ein Kopfgeld auf ${a.nm} ausgesetzt. Versenk ihn und gewinn dazu noch ein paar Gefechte.`,
  setup:a=>{a.nm=pick(["Klaas Eisenhand","Die Rote Wiebke","Hauke Ohnebart","Der Lange Sven"])},start:a=>maHunter(a),
  ev:(a,k)=>{if(k==="sieg")maHit(a,"sieg")},goals:a=>[[`${a.nm} versenken`,a.c.boss||0,1],["Gefechte gewinnen",a.c.sieg||0,Math.round(3*a.k)]]},
 {id:"M10",j:1,days:300,ti:"Geleit durchs Eis",tx:a=>`Im Winter frieren die Häfen im Norden zu. Bring einen Konvoi mit mindestens ${6+a.n} Schiffen bei Packeis nach ${T[a.t][0]}.`,
  setup:a=>{a.t=pick(ICY)},day:a=>{if(iceOn()&&S.ships.some(s=>!s.lead&&s.at===a.t&&members(s).filter(m=>m.at===a.t).length>=6+a.n))a.c.ok=1},
  goals:a=>[[`Konvoi mit ${6+a.n} Schiffen im Winter in ${T[a.t][0]}`,a.c.ok||0,1]]},
 {id:"M12",j:1,days:400,ti:"Die Stimme der Hanse",tx:()=>"Bring am Hansetag ein Gesetz mit deiner Stimme durch, gegen die Städte von mindestens zwei Handelshäusern.",
  law:(a,n)=>{if(n>=2)maHit(a,"law")},goals:a=>[["Gesetz gegen zwei Handelshäuser durchgebracht",a.c.law||0,a.n>=3?2:1]]},
 {id:"M13",j:1,days:400,ti:"Der Messeherr",tx:()=>"Zeig den Zünften, wie man eine Messe leer kauft und voll verkauft: großer Gewinn auf einer einzigen Messe.",
  ev:(a,k,t,g,n)=>{if(k==="messegewinn")maHit(a,"m"+t,n)},goals:a=>[["Gewinn auf einer Messe (Taler)",Math.max(0,...Object.entries(a.c).filter(([k])=>k[0]==="m").map(([,v])=>v)),Math.round(150000*a.k/1000)*1000]]},
 {id:"M14",j:2,days:540,ti:"Ein Prachtschiff für den Rat",tx:a=>`Der Rat will ein Schiff, über das man spricht: Güte ${maGrade(a)}, übergeben im Hafen von ${T[S.hanse??HOME][0]}.`,
  goals:a=>[[`Schiff mit Güte ${maGrade(a)} übergeben`,a.c.ship||0,1]]},
 {id:"M15",j:1,days:120,ti:"Wiederaufbau",tx:a=>`Ein Feuer hat halb ${T[a.t][0]} zerstört. Bau dort schnell wieder auf: Häuser, Betriebe oder Stiftungen.`,
  setup:a=>{a.t=pick(T.map((_,t)=>t).filter(t=>t!==HOME))},start:a=>{a.b=maBuilt(a.t)},goals:a=>[[`Neue Bauten in ${T[a.t][0]}`,a.b==null?0:maBuilt(a.t)-a.b,Math.round(3*a.k)]]}
];
const maDef=id=>MA.find(m=>m.id===id),maGrade=a=>Math.min(200,170+5*a.n);
const maBuilt=t=>(S.found[t]||[]).length+sum(S.homes[t]||[])+(S.kon[t]?sum(S.kon[t].biz):0);
const maGoals=a=>maDef(a.id).goals(a).map(([l,h,x])=>({l,h:Math.max(0,h),x}));
const maMet=a=>maGoals(a).every(o=>o.h>=o.x);
const maNew=id=>{const m=maDef(id),n=S.ma?.n?.[id]||0,a={id,n,k:1+.15*n,c:{}};m.setup?.(a);return a};
function maInit(){S.ma??={act:[],n:{},last:{},fail:{}};S.ma.pre??={};
 for(const a of S.ma.act.filter(a=>!maDef(a.id))){S.ma.act=S.ma.act.filter(x=>x!==a);postGold("Meisteraufträge",a.pay||0);S.jokers=(S.jokers||0)+1;say("Der Meisterauftrag „Der Hungerwinter“ entfällt. Der Rat zahlt dir den vollen Lohn trotzdem.")}for(const id in S.ma.pre)if(!maDef(id))delete S.ma.pre[id]}
// Aushang: Ziele stehen fest, bis der Auftrag angenommen wird
const maPre=id=>{maInit();const p=S.ma.pre[id];return p&&p.n===(S.ma.n[id]||0)?p:(S.ma.pre[id]=maNew(id))};
function maWhy(m){maInit();const M=S.ma;
 if(worth()<MANEED)return`Erst ab ${f0(MANEED)} Taler Vermögen.`;
 if(M.act.some(a=>a.id===m.id))return"Läuft schon.";if(M.act.length>=MAMAX)return`Höchstens ${MAMAX} Meisteraufträge gleichzeitig.`;
 if(M.fail[m.id]!=null&&M.fail[m.id]+MAFAILWAIT>S.t)return`Nach dem Scheitern wieder ab ${dstr(M.fail[m.id]+MAFAILWAIT)}.`;
 if(M.last[m.id]!=null&&M.last[m.id]+MAWAIT>S.t)return`Wieder ab ${dstr(M.last[m.id]+MAWAIT)}.`;
 if(m.x&&gvExpOk())return gvExpOk();if(m.post&&!Object.keys(S.exp?.posts||{}).length)return"Dafür brauchst du eine Niederlassung in Übersee.";
 if(!present(S.hanse??HOME))return`Meisteraufträge gibt es nur persönlich im Rathaus von ${T[S.hanse??HOME][0]}.`;return""}
function maTake(id){const m=maDef(id);if(!m)return"Unbekannt.";const w=maWhy(m);if(w)return w;
 const a=maPre(id);delete S.ma.pre[id];a.start=Math.floor(S.t);a.end=a.start+frist(m.days);a.pay=lohn(MAG,4);S.ma.act.push(a);m.start?.(a);ev("meisterauftrag0");
 say(`Meisterauftrag angenommen: ${m.ti}. Zeit bis ${dstr(a.end)}. Lohn ${f0(a.pay)} Taler und ${m.j} Meisterbrief${m.j>1?"e":""}.${m.x?` Expeditionen starten im Rathaus von ${T[XPORT][0]}.`:""}`);return""}
function maEnd(a,ok){const M=S.ma,m=maDef(a.id);M.act=M.act.filter(x=>x!==a);S.nests=S.nests.filter(n=>n.ma!==a.id);S.pir=S.pir.filter(p=>p.ma!==a.id);S.tipNest=(S.tipNest||[]).filter(id=>S.nests.some(n=>n.id===id));
 if(ok){M.n[a.id]=(M.n[a.id]||0)+1;M.last[a.id]=Math.floor(S.t);postGold("Meisteraufträge",a.pay);S.jokers=(S.jokers||0)+m.j;fame(S.hanse??HOME,5);ev("meisterauftrag");
  finMsg(`Meisterauftrag „${m.ti}“ erfüllt! ${f0(a.pay)} Taler und ${m.j} Meisterbrief${m.j>1?"e":""}. In ${MAWAIT} Tagen hängt er wieder am Brett, dann schwerer.`)}
 else{M.fail[a.id]=Math.floor(S.t);finMsg(`Meisterauftrag „${m.ti}“ ist gescheitert, die Zeit ist um. Kein Lohn. In ${MAFAILWAIT} Tagen kannst du es wieder versuchen.`)}}
function maDay(){if(!S.ma)return;if(S.ma.act.some(a=>!maDef(a.id)))maInit();for(const a of[...S.ma.act]){const m=maDef(a.id);m.day?.(a);if(m.id==="M8"&&!a.c.fels&&!S.nests.some(n=>n.ma===a.id))maFort(a);if(m.id==="M9"&&!a.c.boss&&!S.pir.some(p=>p.ma===a.id))maHunter(a);
 if(maMet(a))maEnd(a,true);else if(a.end<=S.t)maEnd(a,false)}}
function maEv(k,t,g,n){for(const a of S.ma?.act||[])maDef(a.id)?.ev?.(a,k,t,g,n)}
function maXEnd(c){for(const a of S.ma?.act||[])maDef(a.id).xend?.(a,c)}
function maArrive(c,p,n){for(const a of S.ma?.act||[])maDef(a.id).arrive?.(a,c,p,n)}
function maPir(p){for(const a of S.ma?.act||[])if(p.ma===a.id)maHit(a,"boss")}
function maNest(n){const a=S.ma?.act.find(a=>a.id===n.ma);if(a)a.c.fels=1}
// Hansetag: Gesetz mit deiner Stimme durch, gegen die Heimatstädte von wie vielen Handelshäusern?
function maLaw(k,my){if(!S.ma?.act.length)return;const mine=new Set(myVotes()),n=HOUSEX.filter(([t])=>!mine.has(t)&&(townVote(t,k)>0)!==(my>0)).length;for(const a of S.ma.act)maDef(a.id).law?.(a,n)}
function maFort(a){let n=null;for(let i=0;i<5&&!n;i++)n=newNest(1.5,.5);if(!n)return null;const f=2*a.k*Math.max(1,maBest()/Math.max(1,n.guns));
 n.arms=n.arms.map(x=>Math.ceil(x*f));n.guns=sum(n.arms);n.crew=Math.round(n.crew*f);n.loot=Math.round(n.loot*f/100)*100;n.ma=a.id;n.name="Festung im Fels";return n}
function maHunter(a){const p=spawnPirate(1);if(!p)return null;const k=2*a.k;Object.assign(p,{name:a.nm||"Der Gesuchte",ma:a.id,n:2,arms:p.arms.map(x=>Math.ceil(x*k)),crew:Math.round(p.crew*k),hp:95});p.guns=sum(p.arms);p.bounty=Math.round(p.bounty*k/10)*10;p.hint=hintOf(p);return p}
// Prachtschiff übergeben: im Hafen der Hauptstadt, frei, Güte reicht
const maGiveShips=a=>S.ships.filter(s=>s.at===(S.hanse??HOME)&&!s.away&&!s.work&&!s.route&&!s.lead&&!flock(s).length&&grade(s)>=maGrade(a));
function maGive(id){const a=S.ma?.act.find(x=>x.id===id);if(!a)return"Kein solcher Auftrag.";if(S.ships.length<2)return"Dein letztes Schiff kannst du nicht hergeben.";const s=maGiveShips(a).sort((x,y)=>grade(x)-grade(y))[0];
 if(!s)return`Dafür muss ein freies Schiff mit Güte ${maGrade(a)} im Hafen von ${T[S.hanse??HOME][0]} liegen, ohne Route und ohne Geleit.`;
 const cp=capOf(s);if(cp)landCap(cp);for(const g of s.hold.keys())if(s.hold[g]){const k=S.kon[s.at];if(k){k.hold[g]+=s.hold[g];k.paid[g]=(k.paid[g]||0)+(s.paid[g]||0)}}
 S.ships.splice(S.ships.indexOf(s),1);S.jobs=S.jobs.filter(j=>j.ship!==s.id);a.c.ship=1;say(`Die ${s.name} gehört jetzt dem Rat.`);maDay();return""}

/* Handelskrieg gegen ein Handelshaus (ab 1 Mio Vermögen). Du erklärst ihn bei Fehde oder schlechter Stimmung, oder das Haus erklärt ihn dir,
   wenn du ihm in der Fehde weiter schadest. Kriegsstand in Punkten: Prisen, versenkte Schiffe, besiegte Kaperer, Blockadetage, Lieblingswaren wegkaufen.
   Ende durch Frieden (Angebot ab WARWIN Punkten oder wenn das Haus stark geschrumpft ist), Niederlage (WARLOSE), Freikauf oder nach WARDAYS durch den Hansetag. */
const WARW=1e6,WARMOOD=-30,WARWIN=40,WARLOSE=-25,WARDAYS=360,WARRAID=25,WARGAP=360;
const warOn=i=>!!S.war&&!S.war.end&&(i==null||S.war.h===i);
function warWhy(i){const h=S.houses?.[i];if(!h)return"Unbekannt";if(warOn())return"Es läuft schon ein Handelskrieg.";if(worth()<WARW)return`Erst ab ${f0(WARW)} Taler Vermögen.`;
 if(S.fam?.spouse?.h===i)return"Mit der Familie deines Ehepartners führst du keinen Krieg.";if(h.ally)return"Mit Verbündeten führt man keinen Krieg.";if((S.warNext||0)>S.t)return`Die Hanse duldet erst ab ${dstr(S.warNext)} wieder einen Krieg.`;if(!h.feud&&h.mood>WARMOOD)return`Erst bei Fehde oder Sympathie unter ${WARMOOD} (jetzt ${Math.round(h.mood)}).`;
 return""}
function warStart(i,me=true){if(me){const w=warWhy(i);if(w)return w}const h=S.houses[i],day=Math.floor(S.t);
 S.war={h:i,b:day,pts:0,w0:h.w,me:me?1:0,raid:day+8,offer:null,blk:0};h.feud=true;h.ally=false;h.mood=-100;
 if(me){T.forEach((_,t)=>{if(!S.mayor.includes(t))fame(t,-2)});fear(8);remember("krieg",h.t,i)}else fear(3);ev("krieg");warRaider();
 const x=me?`Du erklärst ${h.n} den Handelskrieg. Seine Schiffe darfst du jetzt ohne Klage kapern, auch ohne Piratenflagge. Dafür schickt das Haus Kaperer und verlangt in ${T[h.t][0]} Kriegspreise.`
  :`Ein Brief mit schwarzem Siegel: ${h.n} erklärt dir den Handelskrieg! Kaperer jagen deine Schiffe, in ${T[h.t][0]} zahlst du Kriegspreise. Seine Schiffe darfst du jetzt ohne Klage kapern.`;finMsg(x);return""}
function warRaider(){const W=S.war;if(!W)return null;const h=S.houses[W.h],n=S.pir.length;spawnPirate();const p=S.pir[n];if(!p)return null;
 p.name=`Kaperer von ${h.n}`;p.house=W.h;p.war=1;p.arms=p.arms.map(x=>Math.round(x*1.25));p.guns=sum(p.arms);p.crew=Math.round(p.crew*1.2);p.bounty=Math.round(p.bounty*1.5/10)*10;p.hint=hintOf(p);return p}
const warAdd=x=>{if(warOn())S.war.pts=Math.round((S.war.pts+x)*10)/10};
const warPrice=()=>{const h=S.houses[S.war.h];return Math.round((40000+h.w*.04+Math.max(0,-S.war.pts)*2000)/500)*500};
function warDay(){const W=S.war;if(!W||W.end)return;const h=S.houses[W.h],day=Math.floor(S.t);
 if(S.ships.some(s=>s.at===h.t&&!s.away&&(s.guns||0)>0)){W.blk++;warAdd(.3);h.w=Math.round(h.w*.997)}
 if(day>=W.raid){W.raid=day+WARRAID+Math.floor(R()*15);if(S.pir.filter(p=>p.war).length<2)warRaider();
  const k=S.kon[h.t];if(k&&R()<.5){let n=0;k.hold.forEach((x,g)=>{const m=Math.floor(x*.15);if(m){k.paid[g]-=k.paid[g]/x*m;k.hold[g]-=m;n+=m}});if(n){warAdd(-1);say(`Überfall! Leute von ${h.n} plündern dein Kontor in ${T[h.t][0]}: ${n} Fässer sind fort.`)}}}
 if(!W.offer&&(W.pts>=WARWIN||h.w<W.w0*.35)){W.offer={k:"win",until:day+40};finMsg(`${h.n} bittet um Frieden. Es bietet Tribut, Handelsvorrecht in ${T[h.t][0]} und Meisterbriefe. Annehmen kannst du im Kontorbuch unter Lage, Handelshäuser.`)}
 if(!W.offer&&W.pts<=WARLOSE){W.offer={k:"lose",until:day+30};finMsg(`${h.n} hat die Oberhand und verlangt Kriegsentschädigung. Zahlst du nicht binnen 30 Tagen, verlierst du dazu dein Kontor in ${T[h.t][0]}.`)}
 if(W.offer&&day>W.offer.until){if(W.offer.k==="lose")return warEnd("lose","Du hast nicht gezahlt.");W.offer=null}
 if(day-W.b>=WARDAYS)warEnd(W.pts>=10?"win":W.pts<=-10?"lose":"draw","Der Hansetag erzwingt Frieden.")}
// Ende: k = win, lose, draw. Bei Sieg Tribut, Vorrecht (10 % bessere Preise für ein Jahr) und Meisterbriefe; ist das Haus fast am Ende, gehen zwei Schiffe auf den Markt.
function warEnd(k,why=""){const W=S.war;if(!W||W.end)return"";const h=S.houses[W.h],day=Math.floor(S.t);let x=why?why+" ":"";
 if(k==="win"){const tr=Math.round(h.w*.15/100)*100;h.w-=tr;postGold("Kriegstribut",tr);S.jokers=(S.jokers||0)+2;S.warPriv={t:h.t,until:day+360};S.warWon=(S.warWon||0)+1;fear(5);remember("kriegsieg",h.t,W.h);
  x+=`Sieg im Handelskrieg! ${h.n} zahlt ${f0(tr)} Taler Tribut, du bekommst 2 Meisterbriefe und ein Jahr lang Vorrecht in ${T[h.t][0]}.`;
  if(h.w<W.w0*.35){const n=hausAusverkauf(W.h);if(n)x+=` Das Haus ist am Ende: ${n} seiner Schiffe stehen günstig in der Werft von ${T[h.t][0]}.`}}
 else if(k==="lose"){const c=Math.min(Math.max(0,S.gold),Math.round(worth()*.05/100)*100);postGold("Kriegsentschädigung",-c);h.w+=c;fame(HOME,-5);x+=`Niederlage im Handelskrieg. Du zahlst ${f0(c)} Taler Entschädigung.`;
  if(S.kon[h.t]&&W.offer?.k==="lose"&&why){(S.mgrAlt??={})[h.t]=S.kon[h.t].mgr;S.kon[h.t]=null;S.lots[h.t]=S.lots[h.t].map(l=>l?.w==="b"?null:l);x+=` Dein Kontor in ${T[h.t][0]} fällt an ${h.n}.`}}
 else x+=`Der Handelskrieg mit ${h.n} endet ohne Sieger.`;
 h.feud=false;h.mood=k==="win"?-20:-40;for(const p of S.pir)if(p.war&&p.house===W.h){p.war=0;p.house=null}W.end=k;W.e=day;S.warNext=day+WARGAP;ev("kriegsende");finMsg(x);return x}
function warPeace(){const W=S.war;if(!warOn())return"Kein Krieg.";if(W.offer?.k==="win")return warEnd("win");if(W.offer?.k==="lose"){const c=Math.round(worth()*.05/100)*100;if(S.gold<c)return`Die Entschädigung kostet ${f0(c)} Taler.`;return warEnd("lose")}
 const c=warPrice();if(S.gold<c)return`Frieden kostet ${f0(c)} Taler.`;postGold("Friedensschluss",-c);S.houses[W.h].w+=c;return warEnd("draw",`Du kaufst den Frieden für ${f0(c)} Taler.`)}

/* Ruf hat zwei Seiten: Ansehen (S.rep je Stadt) und Gefürchtet (S.fear, 0 bis 100). Gefürchtet steigt durch Kapern, Krieg und Piratenflagge
   und sinkt langsam. Ab 40 Waffen 15 % billiger und Händler ergeben sich eher, ab 60 meiden dich Piraten; dafür schwerer gewählt,
   ab 60 kein Eldermann, ab 80 kein Bürgermeister mehr. */
const FEARW=["Harmlos","Beäugt","Gefürchtet","Berüchtigt","Schrecken der See"],fearWord=()=>FEARW[Math.min(4,Math.floor((S.fear||0)/20))];
const fear=d=>{S.fear=clamp((S.fear||0)+d,0,100)};
const fearArm=()=>(S.fear||0)>=40?.85:1,fearBoard=()=>1+Math.min(100,S.fear||0)/500,fearVote=()=>1-Math.min(100,S.fear||0)/200;
const fearOffice=k=>k==="elder"?(S.fear||0)>=60:(S.fear||0)>=80;

/* Entscheidungen werden gemerkt (S.mem) und kommen Jahre später zurück (echoDay): Rächer, Witwen, dankbare Städte, Geschenke alter Verbündeter. */
const MEMK=["kapern","versenkt","gewaehlt","buendnis","blockade","stiftung","spende","krieg","kriegsieg","klage"];
function remember(k,t,x){S.mem??=[];if(S.mem.filter(m=>!m.done).length>=40)S.mem.shift();S.mem.push({k,d:Math.floor(S.t),t:t??null,x:x??null})}
const ECHO={
 kapern:m=>{const t=m.t??HOME;if(R()<.5){fame(t,-4);fear(2);return`In ${T[t][0]} steht eine Witwe auf dem Markt und verflucht dich. Ihr Mann fuhr auf einem Schiff, das du vor Jahren gekapert hast. Die Leute hören zu.`}
  const n=S.pir.length;spawnPirate();const p=S.pir[n];if(!p)return"";p.name="Der Sohn des Kapitäns";p.hint=hintOf(p);return`Ein junger Kapitän sucht dich auf See: Sein Vater verlor sein Schiff an dich. Er nennt sich „Der Sohn des Kapitäns“.`},
 versenkt:m=>ECHO.kapern(m),
 gewaehlt:m=>{const t=m.t??HOME;fame(t,5);merit(t,10);return`In ${T[t][0]} erinnert man sich gern an deine Amtszeit. Die Zünfte grüßen dich auf der Straße.`},
 buendnis:m=>{const h=S.houses[m.x??-1];if(!h)return"";const g=Math.round(Math.min(20000,h.w*.02)/100)*100;postGold("Geschenke",g);mood(m.x,5);return`${h.n} schickt ein Fass Wein und ${f0(g)} Taler: zur Erinnerung an euer altes Bündnis.`},
 blockade:m=>{const t=m.t??HOME;fame(t,6);postGold("Belohnung",5000);return`${T[t][0]} hat nicht vergessen, wer die Blockade gebrochen hat. Der Rat schickt 5.000 Taler und einen Ehrenbecher.`},
 stiftung:m=>{const t=m.t??HOME;fame(t,4);return`In ${T[t][0]} trägt ein Brunnen jetzt deinen Namen. Die Leute erinnern sich an deine Stiftung.`},
 spende:m=>ECHO.stiftung(m),
 krieg:m=>{S.houses.forEach((h,i)=>{if(i!==m.x)mood(i,-5)});return"Die Handelshäuser haben nicht vergessen, dass du einmal Krieg erklärt hast. Man ist vorsichtig mit dir."},
 kriegsieg:m=>{T.forEach((_,t)=>fame(t,1));fear(3);return"In den Schenken singt man ein Lied über deinen Sieg im Handelskrieg."},
 klage:m=>{const t=m.t??HOME;fame(t,-2);return`Der Richter in ${T[t][0]} erinnert sich an dich. Man schaut dir auf die Finger.`}};
// Nur ins Logbuch, kein Fenster, und höchstens zweimal im Jahr: Wer viel kapert, bekam sonst ständig Post von Witwen
function echoDay(){if(Math.floor(S.t)%10||!S.mem?.length||S.t<(S.echoT||0)||R()>.25)return;const old=S.mem.filter(m=>!m.done&&S.t-m.d>=360);if(!old.length)return;const m=pick(old);m.done=1;const x=ECHO[m.k]?.(m);if(x){S.echoT=S.t+180;say("Aus alten Tagen: "+x)}}

/* Familie: Heirat in ein Handelshaus (Rang 5, Sympathie 60 oder Bündnis), Kinder, mit 16 als Kapitän, mit 55 Übergabe an das älteste Kind. */
const FAMN=[["Gesa","Telse","Wiebke","Alheid","Margret","Ilsabe"],["Hinrik","Claus","Detmar","Gerd","Lüder","Bernd"]],AGE0=28,WEDCOST=.02;
const myAge=()=>AGE0+Math.floor(S.t/360)-(S.fam?.ageOff||0);
const kidAge=k=>Math.floor((S.t-k.b)/360);
const wedCost=()=>Math.max(20000,Math.round(worth()*WEDCOST/1000)*1000);
function wedWhy(i){const h=S.houses?.[i];if(!h)return"Unbekannt";if(S.fam?.spouse)return"Du bist schon verheiratet.";if(S.rank<5)return"Erst ab Rang 5 nimmt dich ein Haus in die Familie.";if(warOn(i))return"Mitten im Krieg wird nicht geheiratet.";
 if(!h.ally&&h.mood<ALLYMOOD)return`Erst mit Bündnis oder Sympathie ${ALLYMOOD}.`;if(S.gold<wedCost())return`Das Fest kostet ${f0(wedCost())} Taler.`;return""}
function wed(i){const w=wedWhy(i);if(w)return w;const h=S.houses[i],c=wedCost(),sex=R()<.5?0:1,name=pick(FAMN[sex]);postGold("Hochzeit",-c);S.fam={...(S.fam||{}),spouse:{h:i,name,sex},wed:Math.floor(S.t),kids:S.fam?.kids||[],next:Math.floor(S.t)+300};
 h.mood=Math.max(h.mood,80);h.ally=true;fame(h.t,10);fame(HOME,5);ev("hochzeit");return`Hochzeit in ${T[h.t][0]}! Du heiratest ${name} aus ${h.n}. Das Haus steht jetzt fest an deiner Seite, mit ihm gibt es keinen Krieg.`}
function famDay(){const F=S.fam;if(!F?.spouse)return;const day=Math.floor(S.t),h=S.houses[F.spouse.h];if(h)h.mood=Math.max(h.mood,40);
 if(day>=(F.next||0)&&F.kids.length<4){F.next=day+300+Math.floor(R()*200);if(R()<.6){const sex=R()<.5?0:1,n=pick(FAMN[sex].filter(x=>x!==F.spouse.name&&!F.kids.some(k=>k.n===x)));F.kids.push({n,sex,b:day});ev("kind");finMsg(`${F.spouse.name} hat ein Kind geboren: ${n}. Das Haus wächst.`)}}
 for(const k of F.kids)if(!k.cap&&kidAge(k)>=16){k.cap=1;const c=newCap(HOME,false);c.name=k.n;c.age=16;c.t0=S.t;c.sk=c.sk.map(v=>Math.max(v,1.5+R()));c.kin=1;delete c.until;(S.caps??=[]).push(c);finMsg(`${k.n} ist 16 und fährt jetzt als Kapitän für das Haus. ${k.sex?"Er":"Sie"} wartet in ${T[HOME][0]} auf ein Schiff.`)}}
const heir=()=>(S.fam?.kids||[]).filter(k=>kidAge(k)>=18).sort((a,b)=>a.b-b.b)[0]||null;
function handWhy(){if(myAge()<55)return`Erst mit 55 Jahren (jetzt ${myAge()}).`;if(!heir())return"Dafür braucht es ein Kind von mindestens 18 Jahren.";return""}
function handOver(){const w=handWhy();if(w)return w;const k=heir(),F=S.fam;F.gen=(F.gen||1)+1;F.head=k.n;F.ageOff=(F.ageOff||0)+(myAge()-kidAge(k));F.kids=F.kids.filter(x=>x!==k);const c=(S.caps||[]).find(x=>x.kin&&x.name===k.n);if(c){if(c.ship!=null)landCap?.(c);S.caps=S.caps.filter(x=>x!==c)}
 S.jokers=(S.jokers||0)+3;ev("erbe");remember("gewaehlt",HOME);return`${k.n} übernimmt das Handelshaus. Du ziehst dich aufs Altenteil zurück und gibst Rat. Die Hanse schickt 3 Meisterbriefe zur Übergabe.`}

// ---------- Zwei Familien (Mehrspieler) ----------
// Alles im Spielstand gehört einer Familie, außer der Welt (FAMW). Die gerade aktive Familie liegt direkt in S,
// die anderen in S.fams[i]. famUse(i) tauscht und hängt das Kassenbuch wieder an das Geld. advanceAll rechnet die Welt einmal (Familie 0) und jede weitere Familie ohne Welt (FAMX).
const FAMW=new Set(["cpos","v","world","t","nid","stock","loot","storms","fog","pir","nests","ev","yard","tow","wide","wbau","fest","pop","sail","wind","houses","riv","laws","offers","hanse","elder","tav","tav3","capInit","trf","pirNerf","lootNext","wallInit","ylv","yup","hbuild","leg","own","htag","map","diff","calm","players","fams","fi","fmode","careerCityName","hunger","kas","ktax","kasX","pb","wst","rigs","pact","fnote","rqs","flot","zwei","regW","bgm","rvoll"]);
let FAMX=false;
// In der Welt liegen auch Teile, die je Familie verschieden sind: Stimmung der Häuser (HREL), Eldermann (me, vote, since), eigene Stimmen am Hansetag.
const HREL=["mood","ally","feud","gift"];
const famRel=()=>({hrel:(S.houses||[]).map(h=>Object.fromEntries(HREL.map(k=>[k,h[k]]))),erel:{me:!!S.elder?.me,vote:S.elder?.vote,since:S.elder?.since},hvote:S.htag?{d:S.htag.d,v:S.htag.vote}:null});
function famRelSet(f){(S.houses||[]).forEach((h,j)=>{const r=f.hrel?.[j]||{mood:0,ally:false,feud:false,gift:-99};for(const k of HREL)h[k]=r[k]});
 if(S.elder){const e=f.erel||{};S.elder.me=!!e.me;if(e.vote!=null)S.elder.vote=e.vote;else delete S.elder.vote;if(e.since!=null)S.elder.since=e.since;else delete S.elder.since}
 if(S.htag)S.htag.vote=f.hvote&&f.hvote.d===S.htag.d?f.hvote.v||{}:{};delete S.hrel;delete S.erel;delete S.hvote}
function famUse(i){if(!S.fams||i==null||i===S.fi||!S.fams[i]||S.fams[i].lite)return;const keep={};for(const k of Object.keys(S))if(!FAMW.has(k)){keep[k]=S[k];delete S[k]}
 Object.assign(keep,famRel());S.fams[S.fi]=keep;Object.assign(S,S.fams[i]);famRelSet(S);S.fams[i]=null;S.fi=i;HOME=S.home;cashBook(S)}
// Die anderen Familien (vollständig, nur beim Gastgeber; beim Gast nur Schiffe, Bauplätze und Ämter: lite)
const famOthers=()=>S.fams?S.fams.filter((f,i)=>f&&i!==S.fi):[];
const famDo=(i,fn)=>{const me=S.fi;if(!S.fams||i===(me||0))return fn();if(!S.fams[i]||S.fams[i].lite)return;famUse(i);try{fn()}finally{famUse(me)}};
function famEach(fn){if(!S.fams)return;const me=S.fi;for(let i=0;i<S.fams.length;i++){if(i===me||!S.fams[i]||S.fams[i].lite)continue;famUse(i);try{fn(i)}finally{famUse(me)}}}
// Beziehung zwischen Familien (S.pact, Schlüssel "0-1"): neutral, partner, krieg. Angebote (Partnerschaft, Frieden) braucht beide Seiten.
const pk=(a,b)=>Math.min(a,b)+"-"+Math.max(a,b),pactOf=f=>S.pact?.[pk(S.fi||0,f)]||{st:"neutral"};
const famNameOf=f=>f===(S.fi||0)?S.famName:S.fams?.[f]?.famName||"andere Familie";
// Meldung an eine andere Familie (der Gastgeber verteilt S.fnote, net.js)
function famNote(f,text){(S.fnote??=[]).push({f,text})}
function pactAct(f,act){const me=S.fi||0;if(!S.fams?.[f]||f===me)return"Diese Familie gibt es nicht.";S.pact??={};const p=S.pact[pk(me,f)]??={st:"neutral"},them=famNameOf(f),us=S.famName||"Eine Familie";
 if(act==="partner"){if(p.st!=="neutral")return"Nur, solange ihr weder Partner noch im Krieg seid.";if(p.ask?.k==="partner"&&p.ask.from===f){p.st="partner";delete p.ask;say(`Partnerschaft mit ${them} geschlossen.`);famNote(f,`${us} nimmt die Partnerschaft an.`);return"Partnerschaft geschlossen."}
  p.ask={k:"partner",from:me};famNote(f,`${us} bietet dir eine Partnerschaft an. Annehmen im Mehrspieler-Fenster.`);return`Angebot an ${them} geschickt.`}
 if(act==="loesen"){if(p.st!=="partner")return"Ihr seid keine Partner.";p.st="neutral";delete p.ask;famNote(f,`${us} löst die Partnerschaft.`);return"Partnerschaft gelöst."}
 if(act==="krieg"){if(p.st!=="neutral")return p.st==="partner"?"Erst die Partnerschaft lösen.":"Ihr seid schon im Krieg.";p.st="krieg";p.since=S.t;delete p.ask;say(`Krieg mit ${them}.`);famNote(f,`${us} erklärt dir den Krieg! Unter Piratenflagge dürfen sich eure Schiffe jetzt angreifen.`);return`Krieg mit ${them}. Angreifen geht unter Piratenflagge.`}
 if(act==="frieden"){if(p.st!=="krieg")return"Ihr seid nicht im Krieg.";if(p.ask?.k==="frieden"&&p.ask.from===f){p.st="neutral";delete p.ask;say(`Frieden mit ${them}.`);famNote(f,`${us} nimmt den Frieden an.`);return"Frieden geschlossen."}
  p.ask={k:"frieden",from:me};famNote(f,`${us} bietet Frieden an. Annehmen im Mehrspieler-Fenster.`);return`Friedensangebot an ${them} geschickt.`}
 return"Geht nicht."}
// Überfall auf ein Schiff einer anderen Familie: nur im Krieg, unter Piratenflagge, in Sichtweite, auf See. Schnellkampf.
const famTarget=(f,id)=>S.fams?.[f]?.ships?.find(v=>v.id===id);
function famAttackWhy(s,f,t){if(!s||!t)return"Kein Schiff.";if(pactOf(f).st!=="krieg")return"Angreifen nur im Krieg mit dieser Familie.";if(s.at>=0||t.at>=0||t.away)return"Nur auf See.";if(t.fight)return"Das Schiff ist schon in einem Gefecht.";
 if(!s.jolly)return"Nur unter Piratenflagge (Schiffsblatt).";if(!(s.guns||s.arms?.some(x=>x)))return`Die ${s.name} hat keine Geschütze.`;const a=here(s),b=here(t);if(Math.hypot(a[0]-b[0],a[1]-b[1])>seeR(s))return"Zu weit weg: fahr in Sichtweite heran.";return""}
function famAttack(sid,f,tid){const s=shipOfId(sid),t=famTarget(f,tid),w=famAttackWhy(s,f,t);if(w)return w;const me=S.fi,us=S.famName||"Eine Familie",a=fleetStr(s);let b=0,take=[],tn=t.name;
 famUse(f);try{b=fleetStr(t)}finally{famUse(me)}const win=R()<winChance(a,b);
 famUse(f);try{const ms=members(t);if(win){for(const m of ms){m.hp=Math.max(5,m.hp-(10+R()*15));m.hold.forEach((n,g)=>{const k=Math.floor(n*.4);if(!k)return;m.paid[g]-=m.paid[g]*k/n;m.hold[g]-=k;take.push([g,k])})}
   say(`Die ${s.name} von ${us} überfällt deine ${tn} und raubt Ladung.`)}else{for(const m of ms)m.hp=Math.max(5,m.hp-(3+R()*5));say(`Deine ${tn} wehrt einen Überfall der ${s.name} von ${us} ab.`)}}finally{famUse(me)}
 const mine=members(s);let got=0;for(const[g,k]of take){let n=k;for(const m of mine){const x=Math.min(n,fits(m,g));m.hold[g]+=x;n-=x;got+=x}}
 for(const m of mine)m.hp=Math.max(5,m.hp-(win?5+R()*7:15+R()*15));
 const txt=win?`Die ${s.name} überfällt die ${tn}${got?` und erbeutet ${got} Fass`:""}.`:`Die ${tn} wehrt sich, die ${s.name} muss abdrehen.`;say(txt);
 famNote(f,win?`Überfall! Die ${s.name} von ${us} hat deine ${tn} geplündert.`:`Deine ${tn} hat einen Überfall von ${us} abgewehrt.`);return txt}
const otherMayor=t=>famOthers().find(f=>f.mayor?.includes(t)),lotTaken=(t,j)=>famOthers().some(f=>f.lots?.[t]?.[j]);
// Neue Familie mit eigener Heimat, Kontor, Schiff und 10.000 Talern. Ihre Schiffe bekommen neue ids aus der gemeinsamen Zählung.
function famNew(name,home){const old=S,h0=HOME;fresh(home);const fam={};for(const k of Object.keys(S))if(!FAMW.has(k))fam[k]=S[k];S=old;HOME=h0;ownSync();ownPad(fam);
 const ids={};for(const s of fam.ships){ids[s.id]=S.nid;s.id=S.nid++}for(const c of fam.caps||[])if(c.ship!=null)c.ship=ids[c.ship]??c.ship;
 fam.gold=10000;fam.cash=[];fam.offers=undefined;delete fam.offers;fam.famName=name;fam.hrel=null;fam.erel={me:false};return fam}
function famInit(){if(S.fams)return;S.fams=[null];S.fi=0;S.fmode="zwei"}
function famAdd(name,home){famInit();const fam=famNew(name,T[home]?home:HOME),i=S.fams.length;for(const s of fam.ships)s.pl=i;S.fams.push(fam);return i}
// Segelfarbe: Einzelspiel S.col (Start Taubenblau), im Mehrspieler die gewählte Farbe des Spielers
const plCol=pl=>{const c=S.players?.[pl]?.col??(pl==null||pl===0?S.col??0:pl);return SEGEL[c%SEGEL.length][1]},shipCol=v=>plCol(S.fams?S.fi:S.players?v.pl??0:null);
const famShips=()=>S.fams?S.fams.flatMap((f,i)=>i===S.fi||!f?[]:f.ships.map(s=>Object.assign(s,{pl:s.pl??i}))):[];
// Fertig-Meldungen (DONE) einer anderen Familie gehören auf deren Schirm, nicht auf den des Gastgebers
function advanceAll(d){if(!S.fams||S.fams.length<2)return advance(d);const me=S.fi,t0=S.t,out=[];
 try{for(let i=1;i<S.fams.length;i++){famUse(i);FAMX=true;S.t=t0;const n=DONE.length,k=FERTIG.length;out.push(...advance(d).map(e=>({...e,f:i})));FERTIG.length=k;for(const text of DONE.splice(n))(S.fnote??=[]).push({f:i,text,fertig:1})}}finally{FAMX=false;S.t=t0}
 famUse(0);out.push(...advance(d).map(e=>({...e,f:0})));famUse(me);return out}
