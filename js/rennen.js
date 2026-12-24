/* Zwei Fahrten zum Selbststeuern, ohne Kanonen. Ohne DOM, der Test lädt die Datei. Fenster und die Fahrt selbst: rennenui.js.
   „Regatta der Handelshäuser“: Jeden Juli segeln alle Häuser mit je einem Schiff einmal um Bornholm. Gestartet wird in Kopenhagen, wann immer in den Tagen ein eigenes Schiff dort liegt.
   S.regatta={y,n,s,best,band,l,o}: y letztes Jahr mit Einladung, n Teilnahmen, s Siege, best Bestzeit, band {sid,y} wer das Blaue Band trägt, l letztes Ergebnis
   o={y,von,bis,L:[{h,k,spd,nm,qu}],ja,ein,p:[1.,2.,3.],st,sid,w:{h,geld,qu}}: L Boote der Häuser mit Wettquote, ein Startgeld, st 1 schon gefahren, w Wette (h -1: auf dich)
   S.regW (Welt): Zeiten der Familien im Mehrspieler, {y,z:{Familie:Sekunden}} */
const REGT=14,REGORT=[1319,1414],REGRUF=150,REGVON=189,REGTAGE=16;
const REGNAM=["Windsbraut","Seeschwalbe","Flinke Grete","Quicksilber","Wellenreiter","Schneller Hinrik","Silbermöwe","Lachende Marie","Nordwind","Eilige Trude","Blauer Hecht","Schaumkrone"];
const jahrTag=t=>(Math.floor(t)+60)%360,regZ=(y,i)=>{const x=Math.sin(y*97.31+i*41.77)*43758.5453;return x-Math.floor(x)};
const regNeuS=()=>({y:0,n:0,s:0,best:0,band:null,l:null,o:null}),regAn=()=>S.regatta?.o||null,regLaeuft=()=>{const o=regAn();return!!o&&S.t>=o.von&&S.t<=o.bis};
// Die Häuser rüsten von Jahr zu Jahr auf. Wer gewinnen will, muss sein Schiff umbauen
const regTop=y=>1.2+Math.min(.27,Math.max(0,y-1401)*.03);
function regFeld(y){const P=S.houses.map((_,i)=>i).sort((a,b)=>regZ(y,a)-regZ(y,b)),top=regTop(y),N=REGNAM.map((_,i)=>i).sort((a,b)=>regZ(y,a+20)-regZ(y,b+20));
 const L=P.map((h,i)=>{const spd=Math.round((top-[0,.035,.08,.13,.19,.26][i%6]-regZ(y,h+50)*.02)*1e3)/1e3;return{h,spd,k:spd>=1.27?regZ(y,h+60)<.5?6:9:spd>=1.08?0:3,nm:REGNAM[N[i%N.length]]}}).sort((a,b)=>a.h-b.h);
 for(const b of L)b.qu=regQuote(b.spd,L.filter(x=>x!==b).map(x=>x.spd));return L}
// Quote: wie wahrscheinlich dieses Schiff alle anderen schlägt, mit einem Anteil für den Buchmacher
const regP=(v,A)=>A.reduce((p,w)=>p/(1+Math.exp((w-v)/.045)),1),regQuote=(v,A)=>{const all=A.map(w=>regP(w,[v,...A.filter(x=>x!==w)])).reduce((a,b)=>a+b,0)+regP(v,A);return Math.round(clamp(.9/(regP(v,A)/all),1.1,15)*10)/10};
const regMein=s=>Math.round(s.spd*loadF(s)*(.75+.25*cond(s))*1e3)/1e3,regQuoteMein=s=>Math.min(5,regQuote(regMein(s)+.03,regAn()?.L.map(b=>b.spd)||[1]));
const regEinsatz=()=>Math.round(clamp(worth()*.02,200,20000)/100)*100;
function regattaNeu(y){const D=S.regatta,j=S.t-jahrTag(S.t),p=Math.round(clamp(worth()*.03,1500,60000)/100)*100;D.y=y;D.o={y,von:Math.floor(j+REGVON),bis:Math.floor(j+REGVON)+frist(REGTAGE),L:regFeld(y),ja:0,st:0,ein:Math.round(clamp(worth()*.004,50,3000)/10)*10,p:[p,Math.round(p*.045)*10,Math.round(p*.02)*10],w:null};return D.o}
// Im Koop kann der Mitspieler noch „Nein“ drücken, wenn der andere längst zugesagt hat. Dann bleibt es bei der Zusage
function regattaJa(k){const o=regAn();if(!o||o.st)return"Die Regatta ist vorbei.";if(!k&&o.ja>0)return"ok";o.ja=k?1:-1;return k?`Leg zwischen dem ${dstr(o.von)} und dem ${dstr(o.bis)} mit deinem schnellsten Schiff in ${T[REGT][0]} an. Leer ist es schneller.`:"ok"}
function regWhy(s){const o=regAn();if(!o)return"Gerade ist keine Regatta.";if(o.st)return"Du bist dieses Jahr schon gefahren.";if(S.t<o.von)return`Der Start ist erst ab dem ${dstr(o.von)}.`;if(S.t>o.bis)return"Die Regatta ist vorbei.";if(!s||s.at!==REGT)return`Das Schiff muss in ${T[REGT][0]} liegen.`;
 if(s.lead||s.away||s.work||s.prise?.f||s.fight)return"Dieses Schiff ist gerade gebunden.";if(s.hp<40)return"Mit diesem Rumpf lässt dich keiner starten.";return stuck(s)||(S.gold<o.ein?`Das Startgeld kostet ${f0(o.ein)} Taler.`:"")}
// Wette auf ein Haus, solange du nicht selbst fährst
function regattaWette(h,geld){const o=regAn(),b=o?.L.find(b=>b.h===h);if(!b||o.st)return"Es wird nicht mehr gewettet.";if(o.w)return"Du hast schon gewettet.";if(!(geld>0)||geld>regEinsatz())return`Höchstens ${f0(regEinsatz())} Taler.`;if(S.gold<geld)return`Dir fehlen ${f0(geld-S.gold)} Taler.`;
 postGold("Wette",-geld,`Regatta ${o.y}`);o.w={h,geld,qu:b.qu};return`${f0(geld)} Taler auf die ${b.nm} von ${S.houses[h].n}. Gewinnt sie, bekommst du ${f0(geld*b.qu)} Taler.`}
// Leinen los: Startgeld und Wette auf dich selbst sind damit bezahlt. Bricht die Fahrt ab (Seite neu geladen), geht es ohne Kosten noch einmal an den Start
function regattaLos(sid,geld=0){const s=byId(sid),o=regAn();if(o?.st&&o.sid===sid&&s?.at===REGT){if(s.fight&&(o.pl||0)!==CMDPL)return"Dein Mitspieler ist gerade mitten im Rennen.";o.pl=CMDPL;return"ok"}const w=regWhy(s);if(w)return w;geld=o.w?0:clamp(Math.floor(geld)||0,0,regEinsatz());if(S.gold<o.ein+geld)return`Dir fehlen ${f0(o.ein+geld-S.gold)} Taler.`;postGold("Wette",-o.ein,`Startgeld Regatta ${o.y}`);if(geld){postGold("Wette",-geld,`Regatta ${o.y}`);o.w={h:-1,geld,qu:regQuoteMein(s)}}o.st=1;o.sid=sid;o.pl=CMDPL;S.regatta.n++;return"ok"}
// Ergebnis: platz 1–7 (0 nicht angekommen), zeit in Sekunden, reihe die Häuser in der Reihenfolge ihrer Ankunft
function regattaZiel(sid,platz,zeit,hp,reihe){const D=S.regatta,o=regAn(),s=byId(sid);if(!o||!o.st||o.sid!==sid)return"";if(s){s.hp=Math.max(5,Math.min(s.hp,hp??s.hp));learn(s,1,.4)}const R0=regReihe(o,reihe);
 platz=Math.max(0,Math.min(7,Math.floor(platz)||0));let tx="",g=0;if(platz===1){D.s++;D.band={sid,y:o.y};S.jokers=(S.jokers||0)+1;g=o.p[0];T.forEach((_,t)=>fame(t,2));S.houses.forEach((_,i)=>mood(i,2));tx=`Gewonnen! Die ${s?.name||"Siegerin"} trägt bis zum nächsten Sommer das Blaue Band von Bornholm. Dazu ${f0(g)} Taler und ein Meisterbrief.`}
 else if(platz===2||platz===3){g=o.p[platz-1];T.forEach((_,t)=>fame(t,.7));tx=`Platz ${platz} von ${o.L.length+1}. ${f0(g)} Taler Preisgeld, und in ${T[REGT][0]} kennt jetzt jeder dein Schiff.`}
 else tx=platz?`Platz ${platz} von ${o.L.length+1}. Preise gibt es nur für die ersten drei. Mit mehr Güte auf Tempo und leerem Laderaum sieht das nächstes Jahr anders aus.`:"Nicht angekommen. Im nächsten Juli gibt es eine neue Chance.";
 if(g)postGold("Wette",g,`Preisgeld Regatta ${o.y}`);const neu=platz&&zeit>0&&(!D.best||zeit<D.best);if(neu)D.best=Math.round(zeit*10)/10;ev("regatta",REGT,null,platz===1?2:1);if(S.fams&&platz&&zeit>0){if(S.regW?.y!==o.y)S.regW={y:o.y,z:{}};S.regW.z[S.fi||0]=Math.round(zeit*10)/10}
 tx+=regWett(o,platz===1?-1:R0[0]);const E={y:o.y,platz,zeit:Math.round(zeit*10)/10,reihe:R0,sid,rekord:neu&&D.n>1?1:0};D.l=E;D.o=null;say(`Regatta um Bornholm: ${tx}`);return tx}
const regReihe=(o,r)=>{const H=o.L.map(b=>b.h);return Array.isArray(r)&&r.length===H.length&&H.every(h=>r.includes(h))?r.map(Number):o.L.map(b=>[b.h,b.spd+(R()+R()-1)*.07]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
function regWett(o,sieger){const w=o.w;if(!w)return"";if(w.h===sieger){const g=Math.round(w.geld*w.qu);postGold("Wette",g,`Gewonnene Wette ${o.y}`);return` Deine Wette bringt ${f0(g)} Taler.`}return` Die ${f0(w.geld)} Taler aus der Wette sind weg.`}
// Der Steuermann fährt allein: so schnell wie das Schiff, aber ohne deine Tricks
function regattaAuto(sid,geld){const r=regattaLos(sid,geld);if(r!=="ok")return r;const o=regAn(),s=byId(sid),v=regMein(s)*(1+.006*(sk(s,1)-2))+(R()+R()-1)*.07,A=o.L.map(b=>[b.h,b.spd+(R()+R()-1)*.07]).sort((a,b)=>b[1]-a[1]),platz=1+A.filter(a=>a[1]>v).length;return regattaZiel(sid,platz,112/v,s.hp-R()*4,A.map(a=>a[0]))}
function regattaDay(){const D=S.regatta??=regNeuS(),j=jahrTag(S.t),y=year(S.t),o=D.o;
 if(o){if(S.t>o.bis){if(o.st&&byId(o.sid)?.fight)return;if(o.st){D.o=null;return}const r=regReihe(o),b=o.L.find(b=>b.h===r[0]),w=regWett(o,r[0]);D.l={y:o.y,platz:0,zeit:0,reihe:r};D.o=null;if(o.ja>0||w)finMsg(`Die Regatta ist gelaufen, ohne dich. Gewonnen hat die ${b.nm} von ${S.houses[b.h].n}.${w}`);else say(`Regatta um Bornholm: Die ${b.nm} von ${S.houses[b.h].n} gewinnt.`)}return}
 if(D.y<y&&j>=REGRUF&&j<REGVON-8&&S.t>40)regattaNeu(y)}
// Mehrspieler: Nach dem letzten Tag wird verglichen, wer von euch schneller war
function regattaVergleich(){const W=S.regW;if(!W||W.fertig||!S.fams)return;const j=jahrTag(S.t);if(year(S.t)===W.y&&j<=REGVON+frist(REGTAGE))return;W.fertig=1;const Z=Object.entries(W.z).sort((a,b)=>a[1]-b[1]);if(Z.length<2)return;const s=+Z[0][0];if(S.zwei){S.zwei.g=S.zwei.g||0;S.zwei.w[s]=(S.zwei.w[s]||0)+1}
 for(const[i]of Z)(S.fnote??=[]).push({f:+i,text:+i===s?`Bei der Regatta wart ihr beide am Start, und du warst schneller: ${sekTx(Z[0][1])} gegen ${sekTx(Z[1][1])}. Ein Punkt für dich!`:`Bei der Regatta war ${famNameOf(s)} schneller als du: ${sekTx(Z[0][1])} gegen ${sekTx(W.z[i])}. Nächstes Jahr!`,fertig:1})}
const sekTx=z=>`${Math.floor(z/60)}:${p2(Math.floor(z%60))}`;

/* „Bei Nacht durch die Blockade“: Ein Graf hat einen Hafen abgeriegelt. Bei Tag nehmen seine Wachboote jedem Frachter die gesuchte Ware ab. Bei Nacht kann man es an ihnen vorbei in den Hafen schaffen.
   S.nacht={nx,n,l,o}, o={id,t,a,g,n,lohn,wer,end,ja,bis,vers,wb,lauf}: abgeriegelte Stadt, Nachbarhafen als Start, Ware, Menge, Lohn, vers Versuche, wb Zahl der Wachboote, lauf Schiff, das gerade unterwegs ist, pl Nummer des Spielers, der es steuert (auch bei der Regatta, siehe rennMein) */
const NACAB=300,NACPAUSE=[300,480],NACZEIT=75,NACWAR=[0,18,3,2,4,34],NACWER=["Graf Adolf","Herzog Bogislaw","Ritter Kuno","Vogt Hinrich","Graf Otto","Herzog Magnus"];
const NACGR=["Der Rat zahlt den neuen Zoll nicht.","Es geht um eine alte Schuld.","Der Rat hat einen seiner Leute eingesperrt.","Er will ein Stadttor für sich.","Die Stadt hat ihm die Treue gekündigt."];
const nachtNeuS=()=>({nx:Math.floor(S.t)+NACAB,n:0,l:0,o:null}),nachtAn=()=>S.nacht?.o?.ja?S.nacht.o:null;
function nachtNeu(){const r=Math.max(0,...S.ships.filter(s=>!s.away&&!s.lead||s.at>=0).map(room)),K=T.map((_,t)=>t).filter(t=>t!==HOME&&gelFrei(t)&&!S.mayor?.includes?.(t)).sort(()=>R()-.5);if(r<30)return null;
 for(const t of K){const a=T.map((_,i)=>i).filter(i=>i!==t&&gelFrei(i)).map(i=>[i,way(i,t).len]).filter(x=>x[1]>=140&&x[1]<=620).sort((x,y)=>x[1]-y[1])[0]?.[0];if(a==null)continue;
  const g=NACWAR.filter(g=>S.stock[t]?.[g]!=null).sort((p,q)=>S.stock[t][p]/(p===0?2:1)-S.stock[t][q]/(q===0?2:1))[Math.floor(R()*2)],n=Math.round(clamp(r*.62/BULK[g],20,260)/5)*5;
  return S.nacht.o={id:S.nid++,t,a,g,n,lohn:Math.round((n*G[g][1]*2.6+clamp(worth()*.012,300,15000))/50)*50,wer:pick(NACWER),gr:Math.floor(R()*NACGR.length),end:Math.floor(S.t)+frist(35),ja:0,vers:0,wb:4+(S.rank>=5?1:0)}}return null}
function nachtJa(){const o=S.nacht?.o;if(!o||o.ja)return"Das Angebot gilt nicht mehr.";o.ja=1;o.bis=Math.floor(S.t)+frist(NACZEIT);return`Gut. Leg mit ${f0(o.n)} Fass ${G[o.g][0]} an Bord in ${T[o.a][0]} an. Von dort ist es nur eine Nacht bis ${T[o.t][0]}. Zeit hast du bis zum ${dstr(o.bis)}.`}
function nachtNein(){const D=S.nacht;if(!D?.o||D.o.ja)return false;D.o=null;D.nx=Math.floor(S.t)+NACPAUSE[0];return true}
function nachtWhy(s){const o=nachtAn();if(!o)return"Die Blockade ist vorbei.";if(o.lauf!=null)return"Heute Nacht ist schon ein Schiff unterwegs.";if(!s||s.at!==o.a)return`Das Schiff muss in ${T[o.a][0]} liegen.`;if(s.lead||flock(s).length)return"Ein Konvoi fällt auf. Nur ein einzelnes Schiff kommt durch.";if(s.away||s.work||s.prise?.f||s.fight||s.folg||s.kod)return"Dieses Schiff ist gerade gebunden.";
 if(s.hold[o.g]<o.n)return`Es fehlen ${f0(o.n-s.hold[o.g])} Fass ${G[o.g][0]}.`;return stuck(s)||(zuTief(s,o.t)?`In ${T[o.t][0]} ist das Wasser zu flach für dieses Schiff.`:"")}
const nachtChance=s=>clamp(.34+.3*(s.spd*loadF(s)-.8)+.045*(sk(s,1)-1),.2,.72);
function nachtLos(sid){const s=byId(sid),w=nachtWhy(s),o=nachtAn();if(w)return w;if(s.route)s.oldRoute=s.route;s.route=null;o.vers++;o.lauf=sid;o.pl=CMDPL;return"ok"}
// Ausgang: "da" im Hafen, "erwischt" Ladung weg, sonst umgekehrt
function nachtEnde(sid,res,hp){const D=S.nacht,o=nachtAn(),s=byId(sid);if(!o||o.lauf!==sid)return"";delete o.lauf;if(!s){return""}s.hp=Math.max(5,Math.min(s.hp,hp??s.hp));const g=o.g;
 if(res==="da"){const n=Math.min(o.n,s.hold[g]);s.paid[g]-=s.hold[g]?s.paid[g]/s.hold[g]*n:0;s.hold[g]-=n;S.stock[o.t][g]=(S.stock[o.t][g]||0)+n;Object.assign(s,{at:o.t,from:o.t,to:o.t,dist:0,w:null});delete s.anchor;postGold("Aufträge",o.lohn,`Nachtfahrt nach ${T[o.t][0]}`);fame(o.t,25);learn(s,1,1);D.n++;D.o=null;D.nx=nachtPause();if(D.n%2)S.jokers=(S.jokers||0)+1;ev("nachtfahrt",o.t,g,n);
  const tx=`Die ${s.name} liegt am Kai von ${T[o.t][0]}, und noch vor Sonnenaufgang sind ${f0(n)} Fass ${G[g][0]} in den Speichern. Der Rat zahlt ${f0(o.lohn)} Taler${D.n%2?" und legt einen Meisterbrief dazu":""}. ${o.wer} gibt nach drei Wochen auf.`;say(tx);return tx}
 if(res==="erwischt"){const n=s.hold[g];s.hold[g]=0;s.paid[g]=0;const tx=`Erwischt! Die Wachboote bringen die ${s.name} auf und behalten ${f0(n)} Fass ${G[g][0]}. Schiff und Leute dürfen zurück nach ${T[o.a][0]}. ${o.bis-S.t>4?`Bis zum ${dstr(o.bis)} kannst du es mit neuer Ladung noch einmal versuchen.`:""}`;say(tx);return tx}
 return`Die ${s.name} dreht ab und liegt am Morgen wieder in ${T[o.a][0]}, mit der ganzen Ladung.`}
const nachtPause=()=>Math.floor(S.t+NACPAUSE[0]+R()*(NACPAUSE[1]-NACPAUSE[0]));
function nachtAuto(sid){const r=nachtLos(sid);if(r!=="ok")return r;const s=byId(sid),z=R(),c=nachtChance(s);return nachtEnde(sid,z<c?"da":z<c+.45*(1-c)?"":"erwischt",s.hp-R()*6)}
// Solange der Hafen zu ist, bringt die gesuchte Ware dort bei Tag fast nichts: Die Wachboote nehmen das meiste weg
const nachtP=(t,g,sell)=>{const o=nachtAn();return o&&o.t===t&&o.g===g?sell?.25:2.4:1};
function nachtDay(){const D=S.nacht??=nachtNeuS(),o=D.o;
 if(o){if(!o.ja){if(S.t>o.end){D.o=null;D.nx=nachtPause()}}else if(S.t>o.bis&&o.lauf==null){D.o=null;D.l++;D.nx=nachtPause();S.pop[o.t]=Math.round(S.pop[o.t]*.97);fame(o.t,-4);finMsg(`${T[o.t][0]} hat aufgegeben. ${o.wer} bekommt, was er wollte, und die Leute haben harte Monate vor sich.`)}return}
 if(S.t<D.nx||S.rank<2||R()>1/40)return;nachtNeu()}
function rennenDay(){regattaDay();nachtDay();if(!FAMX)regattaVergleich()}
