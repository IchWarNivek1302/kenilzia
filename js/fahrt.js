// Entscheidungen auf Expeditionen, ohne DOM. Eine Frage liegt in c.ask={k,a,d}, die Flotte wartet so lange (höchstens XASKWAIT Tage, dann entscheidet der Kapitän).
// XQ[Kennung]: ti Titel, pic Bild (Nummer im Bogen sea), tx(c,a,ships) Text, opt(c,a,ships) → [Knopf, Hinweis, Grund warum es nicht geht], go(c,a,i,ships,ich) Folge (ich: der Spieler hat selbst entschieden), auto(c,a,ships) Wahl des Kapitäns
const XASKGAP=22,XASKWAIT=60;
const xpct=v=>Math.round(100*clamp(v,0,1))+" %",xpay=(c,n)=>{c.cash-=n};
const xnoCash=(c,n)=>c.cash<n?`In der Reisekasse sind nur ${f0(c.cash)} Taler.`:"";
const xwin=(ships,foe)=>winChance(sum(ships.map(strength))*capFight(ships[0]),foe);
const xdodge=(c,ships)=>clamp(.32+.09*sk(ships[0],1)+(xspeed(ships)-1)*.5,.15,.9);
const xheal=(ships)=>Math.ceil(xcrew(ships)/12),XHEAL=[13,29,9];
const xfound=(c,r)=>{for(const p of r.found){xlog(c,`Land in Sicht: ${XPL[p][0]}. ${XPL[p][6]}`);say(`Expedition: ${XPL[p][0]} entdeckt.`);fame(XPORT,2)}};
const xnearNew=c=>XPL.map((_,p)=>p).filter(p=>!S.exp.known.includes(p)).sort((a,b)=>xdist(c.pos,xpl(a))-xdist(c.pos,xpl(b)))[0];
const XQ={
 sturm:{ti:"Schwarze Wolken",pic:4,tx:(c,a,s)=>`Vor der ${s[0].name} türmt sich ein Unwetter auf. Der Wind dreht schon.`,
  opt:()=>[["Beidrehen und abwarten","Kostet 5 bis 9 Tage, weniger als der halbe Schaden"],["Mitten hindurch","Voller Schaden, aber der Sturm schiebt euch 6 Tage lang kräftig voran"]],
  go(c,a,i,s){if(i===0){xStorm(c,s,.4);c.calm=Math.floor(S.t)+5+Math.floor(R()*5)}else{xStorm(c,s,1);c.gale=Math.floor(S.t)+6}},auto:(c,a,s)=>Math.min(...s.map(x=>x.hp))<55?0:1},
 eis:{ti:"Treibeis voraus",pic:2,tx:()=>"Der ganze Horizont ist weiß. Zwischen den Schollen gibt es schmale Rinnen.",
  opt:(c,a,s)=>[["Außen herum","Sicher, kostet 6 bis 10 Tage"],["Durch die Rinnen",`${xpct(xiceHit(s))} Gefahr, dass eine Scholle ein Schiff rammt`]],
  go(c,a,i,s){if(i===0){c.calm=Math.floor(S.t)+6+Math.floor(R()*5);xlog(c,"Die Flotte segelt außen um das Treibeis herum.")}else if(R()<xiceHit(s))xIce(c,s);else xlog(c,"Mit langen Stangen schieben die Leute die Schollen weg. Die Flotte kommt durch.")},auto:(c,a,s)=>Math.min(...s.map(x=>x.hp))<55?0:1},
 kor:{ti:"Korsaren",pic:12,tx:(c,a,s)=>a.zu?"Sie sind schneller und holen auf. Zum Weglaufen ist es zu spät.":`${xsegel(a.n)||"Fremde Segel halten"} auf euch zu, ohne Flagge.${a.boss>=0?" Vorn läuft ein Schiff, wie es keiner an Bord je gesehen hat.":""} Du hast ${s.length===1?"ein Schiff":s.length+" Schiffe"} und ${xcrew(s)} Mann.${fleetFull()?a.boss>=0?" Deine Flotte ist voll, nur das fremde Schiff dürft ihr behalten.":" Deine Flotte ist voll, geenterte Schiffe bringen nur Geld.":""}`,
  opt:(c,a,s)=>[["Den Kapitän kämpfen lassen",`Siegchance ${xpct(xwin(s,a.foe))}. ${a.boss>=0?"Bei einem Sieg gehört euch das fremde Schiff":"Beute, vielleicht ein Schiff"}`],["Ausweichen",`${xpct(xdodge(c,s))} Aussicht. Sonst greifen sie im Vorteil an`,a.zu?"Dafür sind sie zu nah.":""],[a.zu?"Lösegeld zahlen":`Lösegeld zahlen: ${f0(a.pay)} Taler`,"Sie lassen euch ziehen, die Leute murren",a.zu?"Jetzt wollen sie alles.":xnoCash(c,a.pay)]],
  go(c,a,i,s,ich){if(i===2){xpay(c,a.pay);c.mor=Math.max(0,c.mor-6);xlog(c,`${f0(a.pay)} Taler Lösegeld wechseln das Schiff. Die Korsaren drehen ab.`);return}
   if(i===1&&R()<xdodge(c,s)){c.mor=Math.min(100,c.mor+2);xlog(c,`Der Kapitän der ${s[0].name} segelt die Korsaren in der Dämmerung aus.`);return}if(i===1){xlog(c,"Sie sind schneller. Es kommt zum Kampf.");return xUeberfall(c,s,a.foe*1.2,ich,a.boss)}xBattle(c,s,c.pos,a.foe,a.boss)},
  auto:(c,a,s)=>a.zu?0:c.mode===1?1:xwin(s,a.foe)>=(c.mode===3?.35:.45)?0:1},
 fieber:{ti:"Fieber an Bord",pic:18,tx:(c,a,s)=>`Unter Deck husten sie, und es werden jeden Tag mehr. ${xcrew(s)} Mann sind noch auf den Beinen.`,
  opt:(c,a,s)=>[["Ankern und die Kranken pflegen","Kostet 12 Tage, nur ein Drittel der Toten"],["Weitersegeln","Keine Zeit verloren, aber das Fieber wütet"],[`${xheal(s)} Fass Wein, Met oder Honig austeilen`,"Nur ein Drittel der Toten, ohne Aufenthalt",xhave(s,XHEAL)<xheal(s)?`An Bord sind nur ${xhave(s,XHEAL)}.`:""]],
  go(c,a,i,s){if(i===2)xtake(s,XHEAL,xheal(s));if(i===0)c.calm=Math.floor(S.t)+12;xSick(c,s,a.h,i===0?"Fieber. Die Flotte ankert und pflegt die Kranken":i===2?"Fieber. Wein und Honig helfen den Kranken":"Fieber an Bord",i===1?1:.33);if(i!==1)c.mor=Math.min(100,c.mor+5)},auto:(c,a,s)=>s.some(x=>x.crew<KINDS[x.k][5]*1.1)?0:1},
 wrack:{ti:"Ein Wrack",pic:7,tx:()=>"Ein Mast ragt aus dem Wasser, daran klammern sich Leute. Im Rumpf schimmert noch Ladung.",
  opt:()=>[["Alles bergen","4 Tage. 500 bis 5.000 Taler, aber manchmal ist es eine Falle"],["Nur die Leute retten","Neue Matrosen, bessere Stimmung, etwas Ansehen in "+T[XPORT][0]]],
  go(c,a,i,s,ich){if(i===1){const n=xhire(s,4+Math.floor(R()*8));c.mor=Math.min(100,c.mor+8);fame(XPORT,3);xlog(c,n?`${n} Schiffbrüchige heuern an.`:"Die Geretteten danken und gehen am nächsten Hafen an Land.");return}
   c.calm=Math.floor(S.t)+4;if(R()<.14){xlog(c,"Eine Falle! Hinter dem Wrack warten Korsaren.");xUeberfall(c,s,xfoe(c.pos),ich);return}const g=Math.round(500+R()*4500);c.cash+=g;xlog(c,`Die Leute bergen Ware für ${f0(g)} Taler aus dem Wrack.`)},auto:()=>0},
 bucht:{ti:"Eine unbekannte Bucht",pic:10,tx:()=>"Rauch steigt über den Bäumen auf. Auf keiner Karte steht etwas davon.",
  opt:(c,a,s)=>[["Boote an Land schicken",`5 Tage. ${xpct(xscout(s))} Aussicht auf Wasser, Essen und Funde, sonst kommen nicht alle zurück`],["Nur die Küste zeichnen","2 Tage. Die Karte zeigt 250 km ringsum, die Hanse zahlt dafür"],["Weitersegeln","Keine Zeit verlieren"]],
  go(c,a,i,s){if(i===2){xlog(c,"Die Bucht bleibt hinter euch zurück.");return}if(i===1){c.calm=Math.floor(S.t)+2;const g=300+Math.round(R()*5)*100;c.cash+=g;xlog(c,`Der Schreiber zeichnet die Küste. Die Hanse zahlt ${f0(g)} Taler dafür.`);xfound(c,xreveal(c,c.pos,250));return}
   c.calm=Math.floor(S.t)+5;if(R()<xscout(s)){c.water=Math.floor(S.t)+30;c.land=Math.floor(S.t);const n=xput(s,18,Math.ceil(xcrew(s)*30/XEAT),0),g=Math.round(800+R()*3200);c.cash+=g;c.mor=Math.min(100,c.mor+6);xlog(c,`Freundliche Leute! Frisches Wasser, ${n} Fass Fleisch und Tauschware für ${f0(g)} Taler.`);learn(s[0],5,.3)}
   else{const d=xdie(s,.03+R()*.06);c.mor=Math.max(0,c.mor-6);xlog(c,`Pfeile aus dem Wald. ${d} Mann kommen nicht zurück.`)}},auto:c=>c.mode===1?1:2},
 markt:{ti:"Ein fremder Kauffahrer",pic:8,tx:(c,a)=>`Ein Händler mit bunten Segeln winkt mit einem Tuch. Er hat ${a.n} ${a.r} an Bord und kennt die Küsten hier.`,
  opt:(c,a,s)=>{const nu=xnearNew(c),fd=Math.ceil(xcrew(s)*30/XEAT),dk=Math.ceil(xcrew(s)*30/XSIP);return[[`${a.n} ${a.r} kaufen: ${f0(a.c)} Taler`,`In ${T[XPORT][0]} etwa ${f0(xrval(a.r))} das Stück`,xnoCash(c,a.c)],[`Proviant für 30 Tage: ${f0(fd*18+dk*22)} Taler`,"Essen und Trinken, soweit Platz ist",xnoCash(c,fd*18+dk*22)||(sum(s.map(x=>fits(x,18)))<1?"Kein Platz an Bord.":"")],["Nach fremden Häfen fragen","Er zeichnet einen neuen Ort auf eure Karte",nu==null?"Er kennt keinen, den ihr nicht kennt.":""],["Freundlich winken und weitersegeln","Kein Handel, keine Zeit verlieren"]]},
  go(c,a,i,s){if(i===3){xlog(c,"Der fremde Kauffahrer winkt zurück und verschwindet hinter dem Horizont.");return}if(i===0){xpay(c,a.c);c.rare[a.r]=(c.rare[a.r]||0)+a.n;xlog(c,`Vom fremden Kauffahrer: ${a.n} ${a.r} für ${f0(a.c)} Taler.`)}else if(i===1){const fd=xput(s,18,Math.ceil(xcrew(s)*30/XEAT),18),dk=xput(s,4,Math.ceil(xcrew(s)*30/XSIP),22);xpay(c,fd*18+dk*22);xlog(c,`Der Kauffahrer verkauft ${fd} Fass Fleisch und ${dk} Fass Bier.`)}
   else{const p=xnearNew(c);xchart(p);xlog(c,`Der Kauffahrer zeichnet ${XPL[p][0]} auf die Karte. ${XPL[p][6]}`)}},auto:(c,a)=>c.cash>=a.c*2?0:xnearNew(c)!=null?2:3},
 meut:{ti:"Meuterei",pic:19,tx:(c,a,s)=>`Die Leute der ${s[0].name} stehen mit Messern vor der Kajüte. Sie wollen heim.`,
  opt:(c,a,s)=>[[`Doppelte Heuer: ${f0(xcrew(s)*30)} Taler`,"Die Stimmung bessert sich deutlich",xnoCash(c,xcrew(s)*30)],["Hart durchgreifen",`${xpct(xhard(s))} Aussicht (Kampf des Kapitäns). Sonst übernehmen sie die Flotte`],["Nachgeben und heimsegeln","Alle bleiben an Bord",c.home?"Ihr seid schon auf dem Heimweg.":""]],
  go(c,a,i,s){if(i===0){xpay(c,xcrew(s)*30);c.mor=60;xlog(c,"Doppelte Heuer. Die Messer verschwinden wieder in den Gürteln.");return}if(i===2){xlog(c,"Der Kapitän gibt nach. Die Flotte segelt heim.");xBack(c);c.mor=50;return}
   if(R()<xhard(s)){const d=xdie(s,.04);c.mor=42;xlog(c,`Der Kapitän der ${s[0].name} schlägt die Meuterei nieder. ${d} Mann bezahlen dafür.`)}else xTakeover(c,s)},auto:(c,a,s)=>sk(s[0],2)>=3?1:c.cash>=xcrew(s)*60?0:2},
 knapp:{ti:"Der Proviant wird knapp",pic:6,tx:(c,a)=>`Die Vorräte reichen nur noch für den Heimweg, etwa ${a.back} Tage. ${c.stops[c.si]?`Bis ${xname(c.stops[c.si])} sind es noch rund ${a.to} Tage.`:""}`,
  opt:()=>[["Umkehren","Alle kommen satt nach Hause"],["Rationen kürzen und weiter","Die Vorräte halten fast doppelt so lange, aber die Stimmung sinkt jeden Tag"]],
  go(c,a,i,s){if(i===0)return xTurn(c,a.back);c.rat=1;c.mor=Math.max(0,c.mor-5);xlog(c,"Halbe Rationen. Die Flotte segelt weiter.")},auto:()=>0},
 hof:{ti:"Der Herr des Hafens",pic:14,tx:(c,a)=>`In ${XPL[a.p][0]} lässt euch der Stadtherr warten. Ein Geschenk würde ihn freuen, flüstert der Dolmetscher.`,
  opt:(c,a,s)=>[[`${a.n} Fass ${G[a.g][0]} schenken`,"Meist gibt es dafür 12 % bessere Preise in diesem Hafen",xhave(s,[a.g])<a.n?"So viel ist nicht mehr da.":""],["Höflich grüßen, nichts schenken","Übliche Preise, selten ist er gekränkt"],[`Ein Fest für den Hafen: ${f0(a.f)} Taler`,"6 % bessere Preise und beste Stimmung an Bord",xnoCash(c,a.f)]],
  go(c,a,i,s){if(i===0){xtake(s,[a.g],a.n);const ok=R()<.8;c.hf=ok?1.12:1;xlog(c,`${a.n} Fass ${G[a.g][0]} für den Stadtherrn von ${XPL[a.p][0]}. ${ok?"Er öffnet euch alle Speicher.":"Er nickt nur kurz."}`)}
   else if(i===2){xpay(c,a.f);c.hf=1.06;c.mor=Math.min(100,c.mor+18);xlog(c,`Ein Fest am Hafen von ${XPL[a.p][0]}, von dem man noch lange spricht.`)}else if(R()<.15){c.hf=.94;xlog(c,"Der Stadtherr ist gekränkt. Die Händler bieten weniger.")}},auto:()=>1}};
const xiceHit=s=>clamp(.62-.08*sk(s[0],0),.2,.62),xscout=s=>clamp(.5+.08*(capOf(s[0])?stars(capOf(s[0]),5):0),.5,.9),xhard=s=>clamp(.2+.13*sk(s[0],2),.2,.85);
const xdie=(s,k)=>{let d=0;for(const x of s){const n=Math.min(x.crew-1,Math.round(x.crew*k));x.crew-=n;d+=n}return d};
const xhire=(s,n)=>{let m=n;for(const x of s){const u=Math.min(m,Math.max(0,KINDS[x.k][6]-x.crew));x.crew+=u;m-=u}return n-m};
// Frage stellen. Ohne Fragen (c.auto) oder kurz nach der letzten entscheidet der Kapitän sofort; must: auch dann fragen. Gibt true zurück, wenn die Flotte wartet
function xAsk(c,ships,k,a={},must){if(c.ask||!ships.length)return false;if(c.auto||!must&&c.askT>S.t){xDecide(c,k,a,-1);return false}c.ask={k,a,d:Math.floor(S.t)};c.askT=Math.floor(S.t)+XASKGAP;return true}
function xDecide(c,k,a,i,ich){const ships=xships(c),Q=XQ[k];if(!Q||!ships.length)return"";const o=Q.opt(c,a,ships),mark=c.journal.at(-1);if(!o[i]||o[i][2]){i=Q.auto(c,a,ships);if(!o[i]||o[i][2])i=o.findIndex(x=>!x[2])}
 Q.go(c,a,i,ships,ich);const n=mark?c.journal.lastIndexOf(mark)+1:0;return c.journal.slice(n).map(x=>x[1]).join(" ")||"So geschieht es."}
// Antwort des Spielers (Befehl): Nummer der Expedition, Nummer der Wahl. Gibt den Tagebucheintrag zurück
function xAnswer(id,i){const c=xruns().find(x=>x.id===id),q=c?.ask;if(!q)return"";if(ximKampf(q,CMDPL))return"Das Gefecht läuft schon.";const o=XQ[q.k]?.opt(c,q.a,xships(c))[i];if(!o||o[2])return"";c.ask=null;return xDecide(c,q.k,q.a,i,1)}
function xAuto(id,v){const c=xruns().find(x=>x.id===id);if(!c)return false;c.auto=v?1:0;if(c.auto&&c.ask&&!ximKampf(c.ask,-1)){const q=c.ask;c.ask=null;xDecide(c,q.k,q.a,-1)}return true}
// Täglich vor allem anderen: true, solange die Flotte auf eine Antwort wartet
// Wartezeit zählt nicht: Wasser, Flaute und Rückkehr verschieben sich mit
function xHold(c){for(const k of["water","land","stay","calm","gale","est","askT"])if(c[k]>0)c[k]+=1;for(const s of xships(c))if(s.work?.w==="x")s.work.end=c.est}
function xWaits(c){if(!c.ask)return false;xHold(c);if(XQ[c.ask.k]&&(S.t<c.ask.d+frist(XASKWAIT)||ximKampf(c.ask,-1)))return true;const q=c.ask;c.ask=null;xDecide(c,q.k,q.a,-1);return true}
// Begegnungen, die es nur als Entscheidung gibt
function xMeet(c,ships){const near=XPL.map((X,p)=>p).filter(p=>XPL[p][4].length).sort((a,b)=>xdist(c.pos,xpl(a))-xdist(c.pos,xpl(b)))[0];if(near==null||xdist(c.pos,xpl(near))>2500)return false;const r=pick(XPL[near][4]),n=3+Math.floor(R()*5);return xAsk(c,ships,"markt",{r:r[0],n,c:Math.round(r[1]*n*.4/10)*10})}
function xGift(c,ships,p){const g=XPL[p][5].filter(g=>xspare(c,ships,g)>=20).sort((a,b)=>xspare(c,ships,b)*G[b][1]-xspare(c,ships,a)*G[a][1])[0];if(g==null)return false;return xAsk(c,ships,"hof",{p,g,n:Math.max(3,Math.ceil(xspare(c,ships,g)*.12)),f:500+xcrew(ships)*12})}
