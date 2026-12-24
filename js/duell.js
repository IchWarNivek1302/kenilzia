/* Duell und dunkler Auftrag: zwei Aufgaben, bei denen gegen Handelshäuser gekämpft statt geliefert wird. Ohne DOM, der Test lädt die Datei. Fenster und Karte dazu: duellui.js.
   Duell: Ein Haus fordert dich (oder du es) zum Gefecht auf offener See, höchstens n Schiffe je Seite. Beide hinterlegen denselben Einsatz, der Sieger bekommt alles.
   S.duell={nx,w,l,f,o}: nx ab wann wieder eins möglich ist; w, l, f gewonnen, verloren, gekniffen; o das offene Duell {id,h,n,x,y,t,geld,du,end,ja,bis,L}:
   h Haus, x y Treffpunkt, t Stadt in der Nähe, geld Einsatz, du=1 von dir gefordert, end Antwort bis, ja=1 angenommen, bis so lange warten sie, L ihre Schiffe */
const DUELLPAUSE=300,DUELLFRIST=45,DUELLZEIT=120,DUELLNAH=45,DUELLWAFF=3;
const duellNeuS=()=>({nx:Math.floor(S.t)+150,w:0,l:0,f:0,o:null}),duellSchiff=s=>!s.away&&!s.prise?.f&&sum(s.arms||[])>=DUELLWAFF;
const duellAn=()=>S.duell?.o?.ja?S.duell.o:null,duellGeld=h=>Math.round(clamp(Math.min(worth()*.05,S.houses[h].w*.08),400,80000)/100)*100;
// Treffpunkt: auf halbem Weg zwischen beiden Heimatstädten, mit freiem Wasser ringsum, nicht vor einem Hafen oder Versteck
function duellOrt(h){const a=HOME,b=S.houses[h]?.t??HOME;for(let k=0;k<200;k++){const z=k<60&&a!==b?b:Math.floor(R()*T.length);if(z===a)continue;const w=way(a,z);if(!w?.len)continue;const q=along(w,w.len*(.3+R()*.4)),x=Math.round(q.x+(R()-.5)*90),y=Math.round(q.y+(R()-.5)*90);
  if([[0,0],[26,0],[-26,0],[0,26],[0,-26]].every(([i,j])=>isFree([x+i,y+j]))&&!nearPort(x,y,70)&&!S.nests.some(n=>Math.hypot(n.x-x,n.y-y)<140))return{x,y,t:nearest([x,y])}}return null}
/* Gefechtswert eines Schiffs, ganz repariert: Schaden je Sekunde, Haltbarkeit, Tempo und Wendigkeit. Ein Frachter zählt darum weniger als ein Kriegsschiff mit denselben Kanonen.
   DUELLF je Zahl der Schiffe: Gegner zielen sichtbar und drehen langsamer, so viel mehr brauchen sie für ein ausgeglichenes Gefecht (mit vielen Gefechten ausgemessen, die Automatik gewinnt etwa jedes zweite) */
const DUELLF=[1.42,1.22,1.1,1.05],duellKraft=s=>{const K=KINDS[s.k],d=sum((s.arms||[]).map((n,i)=>n*WPN[i][4]/WPN[i][5]))+(s.crew||0)*.03;return 14*Math.sqrt(d*(.6+K[1]*.003+K[7]*.05)*tough(s)*K[2]*1.9/(.7+K[1]/220))},duellFeind=(e,n)=>duellKraft(e)/DUELLF[n-1];
// Bewaffnung mit fester Wucht: Reicht die Zahl der Plätze nicht, kommen schwere Rohre statt leichter
function duellKit(pow,max){const a=kit(pow,max);for(let i=0;i<80&&armPow({arms:a})<pow*.93;i++){const k=a.findIndex((n,j)=>n&&WPN[j][6]<9);if(k<0)break;a[k]--;a[pow-armPow({arms:a})>14?7:2]++}return a}
// Ihre Schiffe: etwa so stark wie deine n besten, reiche Häuser schicken etwas mehr. Das erste ist das Flaggschiff
function duellFlotte(h,n){const H=S.houses[h],own=S.ships.filter(s=>!s.away&&!s.prise?.f).sort((a,b)=>duellKraft(b)-duellKraft(a)).slice(0,n),mann=sum(own.map(s=>s.crew||0))/Math.max(1,own.length);
 const aim=Math.max(n*14+S.rank*4,sum(own.map(duellKraft))*(.8+.2*clamp(H.w/Math.max(1,worth()),0,1.5))*dif("kampf")*(.94+R()*.12)),g=Array.from({length:n},(_,i)=>i?.75+R()*.35:1.25),G0=sum(g),top=houseQ(H),L=[];
 for(const v of g){const p=aim*v/G0,k=pick(p<50?[1,6,6]:p<90?[2,8,9,3]:p<190?[3,8,10,4]:[4,10,10]),K=KINDS[k],e={k,q:R()<.2?-Math.round(R()*18):Math.min(QMAX,Math.round(top*(.3+R()*.7))),tr:rollTr(),dmg:0};
  e.crew=clamp(Math.round(mann*v*n/G0*(.8+R()*.35)),K[5],Math.round(K[6]*1.1));for(let w=3;w<500;w+=3){e.arms=duellKit(w,K[7]+8);if(duellFeind(e,n)>=p)break}
  do e.name=pick(SCHIFFSNAMEN[k]||SCHIFFSNAMEN[1]);while(L.some(x=>x.name===e.name));L.push(e)}return L}
// „Gebrüder Tamm“ sind mehrere: hvz(Haus, "fordert", "fordern")
const hvz=(h,ez,mz)=>/^Gebrüder/.test(S.houses[h].n)?mz:ez;
const duellStark=o=>sum(o.L.map(e=>duellFeind(e,o.L.length))),duellMein=s=>sum(members(s).map(m=>duellKraft(m)*(.5+.5*m.hp/100)))*capFight(s),duellHaus=o=>S.houses[o.h];
function duellNeu(h,n,du){const q=duellOrt(h);if(!q)return null;return S.duell.o={id:S.nid++,h,n,...q,geld:duellGeld(h),du:du?1:0,end:Math.floor(S.t)+frist(DUELLFRIST),ja:0,L:duellFlotte(h,n)}}
// Drei oder vier Schiffe je Seite, am Anfang so viele, wie du bewaffnete hast
const duellZahl=()=>Math.min(R()<.5?3:4,S.ships.filter(duellSchiff).length);
function duellZahlt(o){postGold("Duelle",-o.geld);const h=duellHaus(o);h.w=Math.max(0,h.w-o.geld);o.ja=1;o.bis=Math.floor(S.t)+frist(DUELLZEIT);ev("duellan",o.t)}
function duellJa(){const o=S.duell?.o;if(!o||o.ja)return"Die Forderung gilt nicht mehr.";if(S.gold<o.geld)return`Für den Einsatz fehlen dir ${f0(o.geld-S.gold)} Taler.`;duellZahlt(o);
 return`Angenommen. ${duellHaus(o).n} ${hvz(o.h,"wartet","warten")} bis zum ${dstr(o.bis)} auf See bei ${T[o.t][0]}. Komm mit höchstens ${o.n===1?"einem Schiff":o.n+" Schiffen"}. Der Treffpunkt steht auf der Karte.`}
function duellNein(){const D=S.duell,o=D?.o;if(!o||o.ja)return false;D.o=null;D.nx=Math.floor(S.t)+DUELLPAUSE;mood(o.h,-3);return true}
// Selbst fordern: unter Lage bei den Handelshäusern
function duellFordWhy(h){const H=S.houses[h],D=S.duell;if(!H||!D)return"Das geht nicht.";if(D.o)return D.o.ja?"Erst das andere Duell austragen.":"Erst die andere Forderung beantworten.";if(D.nx>S.t)return`Nach dem letzten Duell ist erst ab dem ${dstr(D.nx)} wieder eins erlaubt.`;
 if(H.ally)return"Verbündete fordert man nicht.";if(S.fam?.spouse?.h===h)return"Das ist die Familie deines Ehepartners.";if(warOn(h))return"Ihr seid schon im Krieg.";if(S.rank<2)return`Erst ab Rang ${RANKS[2][0]} nimmt man dich ernst.`;
 if(!S.ships.some(duellSchiff))return"Dafür brauchst du mindestens ein bewaffnetes Schiff.";const g=duellGeld(h);return S.gold<g?`Für den Einsatz fehlen dir ${f0(g-S.gold)} Taler.`:""}
function duellFordern(h,n){const w=duellFordWhy(h);if(w)return w;const o=duellNeu(h,clamp(Math.round(n)||duellZahl(),1,Math.min(4,S.ships.filter(duellSchiff).length)),1);if(!o)return"Es findet sich kein ruhiger Platz auf See.";mood(h,-6);duellZahlt(o);
 return`${duellHaus(o).n} ${hvz(o.h,"nimmt","nehmen")} an! Sie warten bis zum ${dstr(o.bis)} auf See bei ${T[o.t][0]}, höchstens ${o.n===1?"ein Schiff":o.n+" Schiffe"} je Seite, Einsatz ${f0(o.geld)} Taler.`}
// Liegt der Verband am Treffpunkt? Und darf er antreten?
const duellDa=s=>{const o=duellAn();if(!o||!s||s.at>=0||s.away||moving(s))return false;const q=here(s);return Math.hypot(q[0]-o.x,q[1]-o.y)<DUELLNAH};
function duellWhy(s){const o=duellAn();if(!o)return"Es ist kein Duell vereinbart.";if(!duellDa(s))return"Erst zum Treffpunkt segeln.";const M=members(s),z=M.length-o.n;if(z>0)return`Abgemacht ${o.n===1?"ist ein Schiff":`sind höchstens ${o.n} Schiffe`}. Nimm erst ${z===1?"ein Schiff":z+" Schiffe"} aus dem Konvoi.`;
 if(!M.some(m=>m.guns||m.knives))return"Ganz ohne Waffen trittst du nicht an.";return""}
// Ausgang: 1 gewonnen, 0 verloren, -1 nicht erschienen
function duellFertig(r,s,flucht){const D=S.duell,o=D.o,h=duellHaus(o);D.o=null;D.nx=Math.floor(S.t+DUELLPAUSE*(.8+R()*.5));
 if(r>0){D.w++;S.wins++;postGold("Duelle",o.geld*2,`Duell gegen ${h.n}`);hausWeh(h,.96);fame(HOME,5);fame(h.t,2);T.forEach((_,i)=>fame(i,.5));fear(2);mood(o.h,8);if(s)learn(s,2,.4);ev("duell",h.t);
  return`Sieg im Duell! Der ganze Einsatz gehört dir: ${f0(o.geld*2)} Taler. ${h.n} ${hvz(o.h,"zieht","ziehen")} den Hut, und an der ganzen Küste erzählt man davon.`}
 h.w+=o.geld*2;if(r<0){D.f++;fame(HOME,-6);T.forEach((_,i)=>fame(i,-2));mood(o.h,-5);return`Du bist nicht zum Duell gegen ${h.n} erschienen. Der Einsatz von ${f0(o.geld)} Talern ist weg, und überall lacht man über dich.`}
 D.l++;fame(HOME,flucht?-3:-1);mood(o.h,5);return`${flucht?"Du drehst ab, damit ist das Duell verloren.":"Das Duell ist verloren."} Der Einsatz von ${f0(o.geld)} Talern geht an ${h.n}. Nach den Regeln lässt man dich ziehen.`}
// Ergebnis des selbst gesteuerten Gefechts. Fliehen alle Gegner, hast du gewonnen
function duellEnde(s,res){if(!duellAn())return"Das Duell ist schon vorbei.";S.fights++;return duellFertig(["won","taken","escaped"].includes(res)?1:0,s,res!=="lost")}
// Schnell ausgekämpft
function duellAuto(s){const w=duellWhy(s);if(w)return w;const o=S.duell.o,h=duellHaus(o),a=duellMein(s),b=duellStark(o),ch=winChance(a,b),win=R()<ch;S.fights++;hurt(s,a,b,win?6:14,win?16:22,win?.12:.3);for(const m of members(s))m.hp=Math.max(win?3:1,m.hp);
 let x=duellFertig(win?1:0,s);if(win)x+=mehrPrisen(s,o.L.filter(()=>R()<.35),`dem Duell gegen ${h.n}`);x+=badLuck(s,win?ch:ch*.6);say(x);return x}
// Karriere „Das Duell mit den Tamms“: Solange die Aufgabe läuft, fordern sie dich, nach einer Niederlage oder Absage nach einem Monat wieder
function duellTamm(){const D=S.duell??=duellNeuS();if(D.o){D.ta=Math.floor(S.t)+30;return}if(!S.car?.act?.F28a||S.t<(D.ta||0)||!S.ships.some(duellSchiff))return;if(!duellNeu(3,Math.max(1,duellZahl())))return;D.o.geld=Math.max(200,Math.min(D.o.geld,Math.floor(S.gold/200)*100));
 say(`${S.houses[3].n} fordern dich zum Duell auf See. Antworte bis zum ${dstr(D.o.end)}.`)}
function duellDay(){const D=S.duell??=duellNeuS(),o=D.o;
 if(o){if(o.ja){if(S.t>o.bis&&!S.ships.some(s=>s.fight&&duellDa(s)))finMsg(duellFertig(-1))}else if(S.t>o.end){D.o=null;D.nx=Math.floor(S.t)+DUELLPAUSE;say(`${duellHaus(o).n} ${hvz(o.h,"zieht","ziehen")} die Forderung zum Duell zurück.`)}return}
 if(S.t<D.nx||S.rank<2||R()>1/60||!S.ships.some(duellSchiff))return;
 // Wer dich nicht leiden kann, fordert eher, dazu gern das reichste Haus
 const L=S.houses.map((h,i)=>[i,h.ally||S.fam?.spouse?.h===i||warOn(i)||h.w<8000?0:1+Math.max(0,-(h.mood||0))/20+(h.w>=Math.max(...S.houses.map(x=>x.w))?1.5:0)]),g=sum(L.map(x=>x[1]));if(!g)return;let z=R()*g;const i=(L.find(x=>x[1]&&(z-=x[1])<=0)||L.find(x=>x[1]))[0];
 if(duellNeu(i,Math.max(1,duellZahl())))say(`${S.houses[i].n} ${hvz(i,"fordert","fordern")} dich zum Duell auf See. Antworte bis zum ${dstr(S.duell.o.end)}.`)}

/* Der dunkle Auftrag: Ist ein Haus mindestens DUNKELMAL so reich wie du, taucht ein Fremder auf und zahlt für jedes versenkte oder gekaperte Schiff dieses Hauses.
   S.dunkel={nx,n,o}: n wie oft geschafft, o={id,h,n,z,geld,mal,wer,face,end,ja,bis}: n Schiffe gesamt, z schon erledigt, geld je Schiff, mal so viel reicher war es */
const DUNKELMAL=8,DUNKELAB=2e5,DUNKELN=5,DUNKELZEIT=720,DUNKELWER=[["Der Mann mit dem breiten Hut",36],["Die Frau mit der Kapuze",44],["Der Alte mit der Augenklappe",31],["Die Gestalt im schwarzen Umhang",17]];
const dunkelNeuS=()=>({nx:Math.floor(S.t)+30,n:0,o:null}),dunkelAn=()=>S.dunkel?.o?.ja?S.dunkel.o:null;
// Wessen Schiffe gerade gejagt werden: auf der Karte rot umrandet
const jagdHaus=h=>dunkelAn()?.h===h;
// Erst wer selbst DUNKELAB besitzt, wird gefragt: Bei 1.000 gegen 8.000 Taler lacht der Fremde nur
const dunkelOpfer=()=>{const w=worth();let b=-1;if(w<DUNKELAB)return b;(S.houses||[]).forEach((h,i)=>{if(!h.ally&&S.fam?.spouse?.h!==i&&h.w>=w*DUNKELMAL&&(b<0||h.w>S.houses[b].w))b=i});return b};
const dunkelText=o=>`„${S.houses[o.h].n} ${hvz(o.h,"hat","haben")} inzwischen ${o.mal}-mal so viel wie du. Findest du das gerecht? Ich auch nicht. Lass fünf Schiffe davon verschwinden, versenkt oder gekapert, ist mir gleich. Wir haben uns nie gesehen.“`;
function dunkelJa(){const o=S.dunkel?.o;if(!o||o.ja)return"Der Fremde ist schon fort.";o.ja=1;o.bis=Math.floor(S.t)+frist(DUNKELZEIT);ev("schmutzig",HOME);return`Abgemacht. ${o.n} Schiffe von ${S.houses[o.h].n} bis zum ${dstr(o.bis)}. Auf der Karte sind sie jetzt rot umrandet.`}
function dunkelNein(){const D=S.dunkel;if(!D?.o||D.o.ja)return false;D.o=null;D.nx=Math.floor(S.t)+300;return true}
// Ein Schiff des Hauses ist weg: sofort bezahlen, beim letzten der große Lohn. Das Haus verliert zusätzlich Geldgeber
function dunkelZahl(h,n=1){const D=S.dunkel,o=dunkelAn();if(!o||o.h!==h||!(n>0))return;n=Math.min(n,o.n-o.z);o.z+=n;const H=S.houses[h];postGold("Aufträge",o.geld*n,`Dunkler Auftrag gegen ${H.n}`);
 if(o.z<o.n){finMsg(`${o.wer} zahlt ${f0(o.geld*n)} Taler für ${n===1?"ein Schiff":n+" Schiffe"} von ${H.n}. Noch ${o.n-o.z}.`);return}
 D.o=null;D.n++;D.nx=Math.floor(S.t)+720;postGold("Aufträge",o.geld*o.n,`Dunkler Auftrag gegen ${H.n}`);const weg=Math.round(H.w*.15);H.w-=weg;hausWeh(H,.85);ev("schmutzigfertig",HOME);ev("dunkel",H.t);
 let x=`Das letzte Schiff! ${o.wer} zahlt ${f0(o.geld*(n+o.n))} Taler. ${H.n} laufen die Geldgeber davon, das kostet noch einmal ${f0(weg)} Taler.`;
 if(R()<.25){mood(h,-30);fame(H.t,-10);fame(HOME,-3);x+=" Aber jemand hat euch zusammen gesehen: Das Haus weiß, wer dahintersteckt."}else x+=" Niemand ahnt, wer dahintersteckt.";finMsg(x)}
function dunkelDay(){const D=S.dunkel??=dunkelNeuS(),o=D.o;if(o){if(S.t<=(o.ja?o.bis:o.end))return;D.o=null;D.nx=Math.floor(S.t)+300;if(o.ja)finMsg(`${o.wer} hat das Warten satt. ${o.z?`${o.z} von ${o.n} Schiffen hast du geschafft, bezahlt ist bezahlt.`:"Der Auftrag ist geplatzt, geschadet hat es dir nicht."}`);return}
 if(S.t<Math.max(200,D.nx)||S.rank<1||R()>1/25)return;const h=dunkelOpfer();if(h<0)return;const w=pick(DUNKELWER);
 D.o={id:S.nid++,h,n:DUNKELN,z:0,geld:Math.round(clamp(worth()*.03,300,15000)/50)*50,mal:Math.floor(S.houses[h].w/Math.max(1,worth())),wer:w[0],face:w[1],end:Math.floor(S.t)+frist(40),ja:0}}
