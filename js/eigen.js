// Eigene Städte ohne DOM: feste Bauorte SITES, Gründung ownFound, Bauwerke BAUTEN, Stufen OSTAGE, Steuern OTAX.
// S.own=[{s Bauort, n Name, f Familie, st Stufe, b [fertige Bauwerke], w [Baustellen], tax, more vierte Ware, inv Baukosten, t0}], Stadtnummer = T0 + Platz in S.own.
// T, PORT, ICY und die Wege werden aus S.own aufgebaut (ownSync), die Felder je Stadt im Spielstand verlängert (ownPad).

// Bauort: Name, Karte, Wasserzelle, stellt her, braucht, vierte Ware zur Wahl, Vorteil, Nachteil, Werte
// Werte: gr Zuzug, bau Baukosten, tax Steuern, pir Überfälle, cap Einwohnergrenze, lots Bauplätze, ice eisig, flut Sturmfluten
const SITES=[
 {n:"Hull",x:300,y:1600,p:10127,make:[8,0,21],need:[1,5,4,13,10],opt:[6,18,12],plus:"Schafe und Felder bis zum Horizont, und viele Schiffe Richtung London. Zuzug +10 %.",minus:"Weicher Marschboden: Bauen kostet 20 % mehr.",v:{gr:1.1,bau:1.2}},
 {n:"Yarmouth",x:410,y:1735,p:11029,make:[2,23,0],need:[3,1,6,17,13],opt:[24,18,4],plus:"Die größten Heringsschwärme und ein kurzer Weg nach London. Steuern +15 %.",minus:"Hinter den Sandbänken lauern doppelt so oft Piraten.",v:{tax:1.15,pir:2}},
 {n:"Newcastle",x:210,y:1450,p:9227,make:[20,5,3],need:[0,4,1,13,25],opt:[15,36,10],plus:"Erz gleich hinter dem Hafen: Bauen kostet 15 % weniger.",minus:"Rauch und Ruß: Zuzug −15 %.",v:{gr:.85,bau:.85}},
 {n:"Aberdeen",x:170,y:1100,p:6921,make:[2,8,18],need:[0,1,4,5,6],opt:[25,11,21],plus:"Zwei Flüsse, fette Weiden und drei Bauplätze mehr.",minus:"Weit ab von allem: Zuzug −15 %.",v:{gr:.85,lots:3}},
 {n:"Lerwick",x:225,y:750,p:4748,make:[2,8,23],need:[1,0,4,10,5],opt:[25,18,31],plus:"Der einzige Sturmhafen weit und breit. Jeder zahlt Hafengeld: Steuern +30 %.",minus:"Kein Baum weit und breit: Bauen +40 %, höchstens drei Viertel der Einwohner.",v:{tax:1.3,bau:1.4,cap:.75}},
 {n:"Ålesund",x:675,y:550,p:3360,make:[2,23,1],need:[3,0,4,6,15],opt:[17,24,14],plus:"Der beste Fischgrund im Norden. Zuzug +10 %.",minus:"Steile Felsen: vier Bauplätze weniger.",v:{gr:1.1,lots:-4}},
 {n:"Trondheim",x:885,y:395,p:2347,make:[14,5,2],need:[0,4,13,6,3],opt:[26,20,15],plus:"Pelze und Erz aus dem Hinterland: Steuern +30 %.",minus:"Eisig: langsame Fahrt im Winter, Rumpfschäden, Zuzug −10 %.",v:{tax:1.3,gr:.9,ice:1}},
 {n:"Stavanger",x:690,y:970,p:6177,make:[23,1,17],need:[3,0,4,25,16],opt:[24,32,27],plus:"Ein tiefer, geschützter Fjord: kaum Überfälle.",minus:"Karger Boden: Zuzug −10 %.",v:{gr:.9,pir:.3}},
 {n:"Kristiansand",x:800,y:1035,p:6695,make:[1,5,12],need:[0,4,3,6,13],opt:[15,17,27],plus:"Bauholz bis ans Wasser: Bauen kostet 25 % weniger.",minus:"An der engen Durchfahrt kreuzen Piraten: Überfälle +60 %.",v:{bau:.75,pir:1.6}},
 {n:"Göteborg",x:1100,y:1030,p:6710,make:[1,24,20],need:[0,13,6,3,4],opt:[32,5,36],plus:"Am Eingang zum Sund kommt jedes Schiff vorbei: Steuern +30 %.",minus:"Umkämpfter Boden: Überfälle +80 %, Bauen +10 %.",v:{tax:1.3,pir:1.8,bau:1.1}},
 {n:"Emden",x:690,y:1650,p:10402,make:[21,12,22],need:[1,5,4,13,6],opt:[10,18,2],plus:"Fettes Marschland: Zuzug +20 %.",minus:"Sturmfluten: Im Herbst und Winter geht manchmal ein Viertel verloren.",v:{gr:1.2,flut:1}},
 {n:"Brügge",x:460,y:1945,p:12310,make:[6,31,30],need:[8,0,13,1,28],opt:[25,32,4],plus:"Reiche Tuchmacher: Steuern +35 %, Zuzug +10 %.",minus:"Das teuerste Bauland der See: Bauen +50 %.",v:{tax:1.35,gr:1.1,bau:1.5}},
 {n:"Kalmar",x:1385,y:1260,p:8006,make:[35,36,1],need:[0,3,4,6,18],opt:[5,20,17],plus:"Sand, Wald und viel Platz: zwei Bauplätze mehr, Bauen 10 % billiger.",minus:"Abseits der großen Linien: Zuzug −10 %.",v:{gr:.9,bau:.9,lots:2}},
 {n:"Kolberg",x:1450,y:1490,p:9416,make:[3,0,9],need:[1,5,2,6,13],opt:[29,33,4],plus:"Salzquellen und gute Böden: Zuzug +15 %.",minus:"Eingeklemmt zwischen zwei großen Häfen: Steuern −15 %.",v:{gr:1.15,tax:.85}},
 {n:"Windau",x:1765,y:1140,p:7255,make:[27,1,7],need:[0,3,4,6,5],opt:[17,24,28],plus:"Ein Hafen, der nie zufriert, und Bernstein am Strand: Steuern +10 %.",minus:"Offene Küste: Überfälle +50 %.",v:{tax:1.1,pir:1.5}},
 {n:"Arensburg",x:1810,y:1010,p:6489,make:[18,29,11],need:[0,1,3,5,6],opt:[9,21,8],plus:"Eine Insel schützt sich selbst: halb so viele Überfälle, Zuzug +5 %.",minus:"Die Insel ist klein: höchstens drei Viertel der Einwohner.",v:{gr:1.05,pir:.5,cap:.75}},
 {n:"Narwa",x:2200,y:880,p:5485,make:[30,11,14],need:[3,6,13,23,5],opt:[16,31,26],plus:"Das Tor nach Nowgorod: Steuern +25 %.",minus:"Lange Winter: Zuzug −15 %, Bauen +10 %.",v:{tax:1.25,gr:.85,bau:1.1}},
 {n:"Turku",x:1810,y:730,p:4826,make:[0,17,12],need:[3,6,4,5,13],opt:[15,1,21],plus:"Tausend Schären und Platz: drei Bauplätze mehr, kaum Überfälle.",minus:"Schwieriges Fahrwasser schreckt Siedler ab: Zuzug −10 %.",v:{gr:.9,lots:3,pir:.6}},
 {n:"Umeå",x:1710,y:290,p:1878,make:[17,1,14],need:[0,4,3,6,18],opt:[26,20,24],plus:"Endloser Wald: Bauen kostet 30 % weniger.",minus:"Eisig: langsame Fahrt im Winter, Rumpfschäden, Zuzug −10 %.",v:{bau:.7,gr:.9,ice:1}}];
// Bauwerke: Kennung, Name, Taler, Holz, Ziegel, Tage, ab Stufe, Wirkung
const BAUTEN=[
 ["markt","Marktplatz",8000,20,10,20,0,"Händler kommen, der Zuzug steigt."],["schenke","Schenke",12000,20,20,25,0,"Matrosen, Kapitäne und Gerüchte."],["kirche","Kirche",25000,30,50,50,0,"Hält die Leute am Ort: Zuzug +15 %."],
 ["rathaus","Rathaus",40000,40,70,60,1,"Erst mit Rathaus darfst du Steuern erheben. Dazu Aushänge, Türme und Feste."],["werft","Werft",35000,80,20,50,1,"Schiffe reparieren und bauen."],["zunft","Zunfthaus",25000,30,40,40,1,"Du wählst eine vierte Ware, die hier hergestellt wird."],
 ["bad","Badehaus",20000,25,40,35,2,"Klatsch und Ratsherren in Plauderlaune."],["pfand","Pfandhaus",20000,20,40,35,2,"Kredite geben und nehmen."],["schmiede","Waffenschmiede",25000,30,40,40,2,"Waffen für deine Schiffe."],
 ["schule","Schule",60000,40,80,70,3,"Zuzug +40 %, denn Eltern schicken ihre Kinder gern hierher."],["dom","Dom",150000,80,160,150,4,"Das Wahrzeichen. Steuern +15 %, und jeder kennt deine Stadt."]];
const bauOf=id=>BAUTEN.find(b=>b[0]===id);
// Stufen: Name, eigener Wohnraum und Arbeit, Gehalt am Tag, Aufgabe bis zur nächsten Stufe: Bauwerke, Stiftungen (FOUND), Türme, Einwohner, Versorgung, Lohn [Taler, Meisterbriefe, Ansehen überall]
const OSTAGE=[["Siedlung",300,40,["markt","schenke","kirche"],[0],0,500,.45,[10000,1,0]],["Dorf",700,70,["rathaus","werft","zunft"],[1],0,1200,.5,[20000,2,1]],["Marktflecken",1500,110,["bad","pfand","schmiede"],[4],0,2600,.55,[40000,2,1]],
 ["Stadt",2800,160,["schule"],[2,3],2,4500,.6,[80000,3,2]],["Hansestadt",4500,230,["dom"],[],3,7000,.65,[150000,6,5]],["Perle der See",6500,350]];
const OTAX=[["Keine",0,1.25,.04],["Niedrig",.02,1.1,.01],["Normal",.04,1,0],["Hoch",.07,.55,-.06]];
const OWNFEE=[60000,120000,200000],OWNBRIEF=2,OWNDAYS=120,OWNLOAD=[[1,60],[10,60],[0,40],[15,15]],OWNNEAR=70;

const own=t=>S.own?.[t-T0],siteOf=t=>SITES[own(t)?.s],sv=(t,k)=>siteOf(t)?.v[k]??(k==="lots"?0:1),isMine=t=>isOwn(t)&&own(t)?.f===(S.fi||0);
const ownMine=()=>(S.own||[]).map((_,i)=>T0+i).filter(isMine),built=(t,id)=>!isOwn(t)||!!own(t)?.b.includes(id);
const ownBusy=(t,id)=>own(t)?.w.find(w=>w.id===id),siteFree=i=>!(S.own||[]).some(o=>o.s===i);

// Städteliste, Häfen und Wege an S.own angleichen. Läuft beim Laden, Gründen und beim Gast nach jeder Übertragung.
const ICY0=ICY.length;let ownSig="";
function ownSync(){const L=S.own||[],sig=JSON.stringify(L.map(o=>[o.s,o.n,o.more]));if(sig===ownSig&&T.length===T0+L.length)return;ownSig=sig;
 T.length=T0;PORT.length=T0;ICY.length=ICY0;for(const k in cache){const[a,b]=k.split("-");if(+a>=T0||+b>=T0)delete cache[k]}
 L.forEach((o,i)=>{const s=SITES[o.s];T.push([o.n,s.x,s.y,[...s.make,...(o.more!=null?[o.more]:[])],s.need.filter(g=>g!==o.more),3000]);PORT.push(s.p);if(s.v.ice)ICY.push(T0+i)})}
// Fehlende Plätze der neuen Städte in allen Listen je Stadt
const OPAD={ban:()=>0,yard:()=>[],tow:()=>({lv:0,b:0,bl:0,at:[0,0,0,0,0,0,0,0]}),wide:()=>0,fest:()=>0,kon:()=>null,homes:()=>[0,0,0],found:()=>[],pop:()=>200,rep:()=>10,sail:()=>4,stock:()=>G.map(()=>0),merit:()=>0,jobsDone:()=>0,pawn:()=>null,fwork:()=>[],lots:()=>[],rentLv:()=>2,kas:()=>0,ktax:()=>1,kasX:()=>0,pb:()=>0,ylv:()=>1,residents:()=>0,
 phoch:()=>[],known:()=>({d:-999,p:G.map(g=>g[1]),b:G.map(g=>g[1]),s:G.map(()=>0),u:-1,ud:0})};
function ownPad(F=S){for(const k in OPAD)if(Array.isArray(F[k]))for(let t=T0;t<T.length;t++)F[k][t]??=OPAD[k]()}
function ownInit(){S.own??=[];S.mayDays??=0;ownSync();ownPad();for(const f of S.fams||[])if(f&&!f.lite)ownPad(f)}

/* Gründen: erst als Bürgermeister bewähren, dann mit Brief, Geld und voller Ladung an einen Bauort segeln */
const ownFee=()=>OWNFEE[ownMine().length]??1e12,ownOpen=()=>S.rank>=5||!!S.own?.length;
// Vorhaben annehmen oder ablegen (S.ownQ): Nur solange es läuft, zeigt die Karte die Bauorte
const ownSeek=()=>!!S.ownQ&&ownOpen();
function ownQuestSet(on){if(on&&(!ownOpen()||ownMine().length>=OWNFEE.length))return false;S.ownQ=on?1:0;return true}
function ownNeed(){const m=ownMine(),n=m.length,h=S.hanse;return[[`Rang ${RANKS[6][0]}`,S.rank>=6],[`${OWNDAYS} Tage als Bürgermeister im Amt (${Math.min(OWNDAYS,S.mayDays||0)})`,(S.mayDays||0)>=OWNDAYS],[`Ansehen in ${T[h][0]} ${Math.floor(S.rep[h])} von 50`,S.rep[h]>=50],
 ...(n?[[`Deine letzte Gründung ist mindestens eine Stadt`,own(m[n-1]).st>=3]]:[]),[n>=OWNFEE.length?"Mehr als drei eigene Städte erlaubt der Bund nicht":`Gründungsbrief: ${f0(ownFee())} Taler`,S.gold>=ownFee()],[`${OWNBRIEF} Meisterbriefe (${S.jokers||0})`,(S.jokers||0)>=OWNBRIEF]]}
const siteDist=(s,i)=>{if(!s||s.at>=0||s.away)return 1e9;const[x,y]=here(s),[a,b]=xy(SITES[i].p);return Math.hypot(x-a,y-b)};
const ownHave=(s,g)=>sum(members(s).map(m=>m.hold[g]));
const ownLead=s=>s&&(s.lead?S.ships.find(x=>x.id===s.lead)||s:s);
function ownWhy(i,id){const s=ownLead(S.ships.find(x=>x.id===id));if(!SITES[i])return"Diesen Ort gibt es nicht.";if(!siteFree(i))return"Hier steht schon eine Stadt.";const n=ownNeed().find(x=>!x[1]);if(n)return"Es fehlt: "+n[0]+".";
 if(!s||siteDist(s,i)>OWNNEAR)return"Leg dich mit dem Schiff oder Konvoi vor den Bauort.";if(moving(s))return"Erst vor Anker gehen.";const m=OWNLOAD.find(([g,q])=>ownHave(s,g)<q);return m?`An Bord fehlt Ladung: ${m[1]} ${G[m[0]][0]} (${ownHave(s,m[0])}).`:""}
function ownName(n,i){n=String(n||"").replace(/[<>&"'`\\]/g,"").replace(/\s+/g," ").trim().slice(0,16);return n.length<2||T.some(t=>t[0]===n)?SITES[i].n:n}
function ownFound(i,id,name){const w=ownWhy(i,id);if(w)return w;const s=ownLead(S.ships.find(x=>x.id===id)),S0=SITES[i];postGold("Stadtgründung",-ownFee());const fee=OWNFEE[ownMine().length];S.jokers-=OWNBRIEF;
 for(const[g,q]of OWNLOAD){let n=q;for(const m of members(s)){const k=Math.min(n,m.hold[g]);if(k){m.paid[g]*=1-k/m.hold[g];m.hold[g]-=k;n-=k}}}
 S.own.push({s:i,n:ownName(name,i),f:S.fi||0,st:0,b:[],w:[],tax:2,inv:fee,t0:Math.floor(S.t)});S.ownQ=0;ownInit();const t=T.length-1;
 S.pop[t]=200;S.rep[t]=60;S.sail[t]=4;S.kon[t]=newKontor(t);S.mayor.push(t);S.stock[t]=G.map((_,g)=>natural(t,g));S.kon[t].hold[1]=30;S.kon[t].hold[10]=30;S.been.push(t);S.ylv[t]=1;if(!S.yard[t].length)stockYard(t);
 for(const m of members(s))Object.assign(m,{at:t,from:t,to:t,w:null,anchor:null,dist:0});see(t);ev("gruendung",t);fame(HOME,3);
 finMsg(`${T[t][0]} ist gegründet! 200 Siedler stellen die ersten Zelte auf. Du bist Bürgermeister, solange die Stadt steht. Bau als Erstes Marktplatz und Schenke und bring Getreide, Holz und Ziegel.`);return""}

/* Bauen und wachsen */
const ownBauCost=(t,id)=>Math.round(bauOf(id)[2]*sv(t,"bau")/100)*100;
function ownBauWhy(t,id){const o=own(t),b=bauOf(id),k=S.kon[t];if(!isMine(t)||!b||!k)return"Das ist nicht deine Stadt.";if(o.b.includes(id))return"Steht schon.";if(ownBusy(t,id))return"Schon im Bau.";if(o.st<b[6])return`Erst als ${OSTAGE[b[6]][0]}.`;if(o.w.length>=2)return"Mehr als zwei große Baustellen schafft die Stadt nicht.";
 if(S.gold<ownBauCost(t,id))return"Zu wenig Geld.";if(k.hold[1]<b[3])return`Im Kontor fehlt Holz (${Math.floor(k.hold[1])} von ${b[3]}).`;if(k.hold[10]<b[4])return`Im Kontor fehlen Ziegel (${Math.floor(k.hold[10])} von ${b[4]}).`;return""}
function ownBau(t,id){const w=ownBauWhy(t,id);if(w)return w;const o=own(t),b=bauOf(id),c=ownBauCost(t,id),k=S.kon[t];postGold("Stadtgründung",-c);o.inv+=c;for(const[g,n]of[[1,b[3]],[10,b[4]]]){k.paid[g]*=1-n/k.hold[g];k.hold[g]-=n}
 o.w.push({id,b:Math.floor(S.t),end:Math.floor(S.t)+b[5]});say(`Baubeginn in ${T[t][0]}: ${b[1]}. Fertig am ${dstr(S.t+b[5])}.`);return""}
function ownTax(t,v){if(!isMine(t)||!OTAX[v])return false;own(t).tax=v;return true}
function ownMore(t,g){const o=own(t);if(!isMine(t)||!built(t,"zunft")||o.more!=null||!siteOf(t).opt.includes(g))return"Das geht hier nicht.";o.more=g;ownSync();say(`In ${T[t][0]} wird jetzt auch ${G[g][0]} hergestellt.`);return""}
// Wohnraum und Arbeit begrenzen die Einwohner, beides wächst mit der Stufe. Je Wohnplatz ziehen 20 Leute zu, je Arbeiter im Betrieb 30.
function ownRoom(t){const o=own(t),b=OSTAGE[o.st][1],beds=sum(S.homes[t].map((n,i)=>n*HOUSE[i][2])),k=S.kon[t],jobs=k?bizStaff(k):0,c=sv(t,"cap");return{wohn:Math.round((b+beds*20)*c),arbeit:Math.round((b*1.25+jobs*30+o.b.length*60)*c)}}
function ownGrow(t){const o=own(t),r=ownRoom(t),max=Math.min(r.wohn,r.arbeit),su=supply(t),pop=S.pop[t];if(su<.25)return{d:-pop*.003,max,why:"Es fehlt an fast allem, die Leute ziehen fort."};if(pop>=max)return{d:-Math.min(pop-max,pop*.004),max,why:pop>max+5||max<r.arbeit?"Wohnraum fehlt: Bau Häuser.":"Arbeit fehlt: Bau Betriebe."};
 const f=clamp((su-.25)*1.7,.05,1)*OTAX[o.tax][2]*sv(t,"gr")*sv(t,"cap")*(built(t,"markt")?1:.7)*(built(t,"kirche")?1.15:1)*(built(t,"schule")?1.4:1)*(has(t,0)?1.1:1)*(S.fest[t]>S.t?1.3:1);
 return{d:Math.min(max-pop,(max-pop)*.0045*f+f),max,why:su<.6?"Mehr Ware auf dem Markt bringt mehr Zuzug.":""}}
const ownSteuer=t=>built(t,"rathaus")?S.pop[t]*OTAX[own(t).tax][1]*sv(t,"tax")*(built(t,"dom")?1.15:1):0,ownPay=()=>sum(ownMine().map(t=>OSTAGE[own(t).st][2])),ownTaxes=()=>sum(ownMine().map(ownSteuer));
const ownWorth=()=>sum(ownMine().map(t=>own(t).inv*.8));
const ownLots=t=>12+3*own(t).st+sv(t,"lots");
// Aufgabe der Stufe: [Text, Stand, Ziel]
function ownGoals(t){const o=own(t),q=OSTAGE[o.st];if(!q[3])return[];return[...q[3].map(id=>[bauOf(id)[1],built(t,id)?1:0,1]),...q[4].map(i=>[FOUND[i][0]+" (Stiftung)",has(t,i)?1:0,1]),...(q[5]?[["Wehrturm-Stufe",S.tow[t].lv,q[5]]]:[]),["Einwohner",Math.floor(S.pop[t]),Math.round(q[6]*sv(t,"cap"))],["Versorgung in Prozent",Math.round(supply(t)*100),Math.round(q[7]*100)]]}
function ownDay(){if(S.mayor?.length)S.mayDays=(S.mayDays||0)+1;
 for(const t of ownMine()){const o=own(t);if(!S.mayor.includes(t))S.mayor.push(t);
  for(const w of[...o.w])if(w.end<=S.t){o.w=o.w.filter(x=>x!==w);o.b.push(w.id);fame(t,3);ev("stadtbau",t);finMsg(`${bauOf(w.id)[1]} in ${T[t][0]} ist fertig. ${bauOf(w.id)[7]}`)}
  S.pop[t]=Math.max(120,S.pop[t]+ownGrow(t).d);if(o.tax!==2)fame(t,OTAX[o.tax][3]);
  if(sv(t,"flut")===1&&siteOf(t).v.flut&&season()>1&&R()<.0025){const h=S.kon[t]?.hold;S.pop[t]*=.88;for(let g=0;g<NG;g++){S.stock[t][g]*=.75;if(h){const n=Math.floor(h[g]*.25);if(n){S.kon[t].paid[g]*=1-n/h[g];h[g]-=n}}}finMsg(`Sturmflut in ${T[t][0]}! Das Wasser steht in den Gassen, ein Viertel der Vorräte ist verloren.`)}
  if(!FAMX&&S.pir.length&&o.st>0&&R()<.0012*sv(t,"pir")*dif("pir"))assault(t,pick(S.pir));
  const g=ownGoals(t);if(g.length&&g.every(x=>x[1]>=x[2])){const[p,j,r]=OSTAGE[o.st][8];o.st++;postGold("Stadtgründung",p);S.jokers=(S.jokers||0)+j;if(r)T.forEach((_,i)=>fame(i,r));ev("stadtstufe",t);finMsg(`${T[t][0]} ist jetzt ${["","ein Dorf","ein Marktflecken","eine Stadt","eine Hansestadt","die Perle der See"][o.st]}! Der Bund schickt ${f0(p)} Taler und ${j} Meisterbrief${j>1?"e":""}. Neue Bauplätze und Bauwerke sind frei.`)}}}
