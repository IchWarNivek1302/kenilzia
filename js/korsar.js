/* Korsaren zum Selbststeuern und neue Begegnungen auf Expeditionen, ohne DOM. Fragen wie in fahrt.js (XQ), dazu zwei Felder:
   selbst(c,a,ships) → [Knopf, Hinweis, Grund warum es nicht geht]: Man kämpft selbst (Fenster in korsarui.js), bild: Nummer in foreignHulls statt eines Motivs aus dem Bogen sea.
   Frage „kor“: a={foe,pay,n,boss,zu,L}: foe Stärke wie in xwin, n Schiffe, boss Nummer in foreignHulls oder -1 (ein fremdes Schiff führt sie an), zu=1 Ausweichen und Lösegeld gehen nicht mehr, L ihre Schiffe.
   Während jemand kämpft: c.ask.war Tag des Beginns, c.ask.wer Nummer des Spielers. Dann wartet die Flotte bis zu XKAMPF Tage, und kein anderer kann antworten */
// XKORM: Wer kapern will, trifft so viel mal öfter auf Korsaren, dazwischen liegen mindestens XKORRUH Tage
const GURKE=nativeCount+4,XKORM=4.5,XKORRUH=9,XPRISE=.45,XPRISMAX=2,XKAMPF=240,KORNAMEN=["Halbmond","Schwarze Möwe","Dornhai","Säbelzahn","Wüstenwind","Sturmhexe","Giftzahn","Knochenmann","Rote Zora","Nachtschatten","Teufelsrochen","Skorpion","Galgenvogel","Hyäne","Brandung","Schakal"];
const ximKampf=(q,pl)=>q?.war!=null&&S.t<q.war+frist(XKAMPF)&&q.wer!==pl;
// Fremde Bauweise als Anführer: genauso selten, wie sie früher beim Würfeln Prise wurde (45 % Prise, davon 20 bis 30 % fremd, beim Kapern auf die häufigeren Gefechte verteilt), und nur nahe ihrer Heimat
const xbossP=(c,p)=>xhullNear(p)<0||c.mode!==3&&c.mode!==0?0:XPRISE*(c.mode===3?.3*2.5/XKORM:.2),xboss=(c,p)=>R()<xbossP(c,p)?xhullNear(p):-1;
// Beute eines Sieges: deutlich mehr, als sie Lösegeld verlangt hätten, sonst lohnt sich die Gefahr nicht
const xbeute=foe=>Math.round((.6+R()*.8)*(1500+foe*20)/10)*10;
const xsegel=n=>["","Ein fremdes Segel hält","Zwei fremde Segel halten","Drei fremde Segel halten","Vier fremde Segel halten"][n];
// Wie viele Schiffe. Eine fremde Bauweise mit wenig Waffenplätzen bringt Begleiter mit
const xzahl=(foe,boss)=>clamp(Math.round(foe/150+R()*.9),boss>=0&&foe>120?2:1,4);
// Diese Frage kommt immer, auch kurz nach einer anderen, sonst würde der Kapitän das Gefecht allein führen
function xFight(c,ships,p){const foe=xfoe(p),boss=xboss(c,p);c.korT=Math.floor(S.t)+XKORRUH;return xAsk(c,ships,"kor",{foe,pay:Math.round((800+foe*14)/100)*100,n:xzahl(foe,boss),boss},1)}
// Wer selbst gefragt wird (ich), kann auch einen Kampf, dem er nicht ausweichen konnte, selbst führen
function xUeberfall(c,ships,foe,ich,boss=xboss(c,c.pos)){if(ich&&!c.auto){c.ask={k:"kor",a:{foe,pay:0,n:xzahl(foe,boss),boss,zu:1},d:Math.floor(S.t)};return}xBattle(c,ships,c.pos,foe,boss)}
// Ein Boot im Schlepp kämpft nicht mit
const xKampfer=c=>{const L=xships(c),K=L.filter(s=>s.k!==GURKE);return(K.length?K:L).slice(0,8)};
/* Ihre Flotte: gemessen am Gefechtswert deiner Schiffe (duellKraft), so steht das Gefecht mit „Auto“ etwa so gut wie die Siegchance beim Würfeln, gut gesteuert besser (KORSK, gemessen). Das erste Schiff führt */
const KORSK=1.1;
function xKorsFlotte(M,a){const n=clamp(a.n||1,1,4),r=a.foe/Math.max(1,sum(M.map(strength))*capFight(M[0])),aim=sum(M.map(s=>duellKraft(s)*(.5+.5*s.hp/100)))*r*KORSK,mann=sum(M.map(s=>s.crew))/M.length*clamp(Math.sqrt(r),.6,1.7),g=Array.from({length:n},(_,i)=>i?.7+R()*.35:1.3),G0=sum(g),L=[];
 for(const[i,v]of g.entries()){const p=aim*v/G0,k=!i&&a.boss>=0?nativeCount+a.boss:pick(p<45?[0,1,6]:p<90?[6,2,8,9]:p<190?[3,8,10,4]:[4,10,10]),K=KINDS[k],e={k,q:Math.round(rollQ()*.8),tr:rollTr(),pir:1,name:!i&&a.boss>=0?schiffsName(k):"",arms:NOARMS()};
  e.crew=clamp(Math.round(mann*v*n/G0*(.8+R()*.35)),K[5],Math.round(K[6]*1.1));for(let w=3;w<700;w+=3){e.arms=duellKit(w,K[7]+8);if(duellFeind(e,n)>=p)break}
  while(!e.name||L.some(x=>x.name===e.name))e.name=pick(KORNAMEN);L.push(e)}return L}
// Selbst kämpfen: Gegner festlegen und die Frage sperren. Gibt zurück, was das Fenster braucht, oder null
function xKampf(id){const c=xruns().find(x=>x.id===+id),q=c?.ask;if(!q||!XQ[q.k]?.selbst||ximKampf(q,CMDPL))return null;const M=xKampfer(c);if(!M.length)return null;
 if(q.k==="kor")q.a.L??=xKorsFlotte(M,q.a);else if(q.k==="burg")q.a.W??=gang(Math.max(40,BURGK*q.a.foe),6,160,.5);q.war=Math.floor(S.t);q.wer=CMDPL;return{id:c.id,k:q.k,a:JSON.parse(JSON.stringify(q.a)),p:c.pos.slice()}}
// Mit „Auto“ gewinnt man die Burg bei Tag etwa so oft wie bei Nacht gewürfelt (gemessen)
const BURGK=1.05;
/* Ergebnis des Gefechts. own: [[Schiffs-id, Rumpf, Leute, 0 da / 1 gesunken / 2 genommen]], foe: [[Platz in L, 1 gesunken / 2 geentert, Rumpf]].
   wach: an der Burg geenterte Wachschiffe {k,arms,hp}.
   Das letzte Schiff sinkt nie: Die Korsaren nehmen die Kasse und lassen es treiben */
function xKampfEnde(id,res,own=[],foe=[],wach=[],fund=null){for(const[sid]of own){const s=byId(sid);if(s)delete s.fight}const c=xruns().find(x=>x.id===+id),q=c?.ask;if(!q||q.war==null)return"Die Korsaren sind schon fort.";
 const a=q.a,burg=q.k==="burg",L=burg?wach.map(e=>({q:0,tr:"cap",name:"",...e})):a.L||[],mark=c.journal.at(-1),alle=xships(c),kampf=alle.filter(s=>own.some(x=>x[0]===s.id));if(burg)foe=wach.map((e,i)=>[i,2,e.hp]);c.ask=null;c.askT=Math.floor(S.t)+XASKGAP;S.fights++;
 for(const[sid,hp,crew]of own){const s=alle.find(x=>x.id===sid);if(!s)continue;s.hp=clamp(Math.round(hp),1,s.hp);s.crew=clamp(Math.round(crew),1,s.crew);s.knives=Math.min(s.knives||0,s.crew)}
 let weg=own.filter(x=>x[3]&&alle.some(s=>s.id===x[0]));if(kampf.length&&weg.length>=kampf.length){const r=kampf.find(s=>capOf(s))||kampf[0];r.hp=Math.max(8,r.hp);r.crew=Math.max(minCrew(r)+1,r.crew);weg=weg.filter(x=>x[0]!==r.id);res="lost"}
 const lead=alle[0],teil=foe.length/Math.max(1,L.length);
 if(["won","taken"].includes(res)||burg&&res==="escaped"){S.wins++;ev("selbstsieg");c.mor=Math.min(100,c.mor+8);learn(lead,2,.4);if(burg)xBurgSieg(c,alle,a);else{const g=Math.round(xbeute(a.foe)*Math.max(.35,teil)/10)*10;c.cash+=g;xlog(c,`Sieg über die Korsaren! Die Beute bringt ${f0(g)} Taler.`)}}
 else if(res==="escaped"){c.mor=Math.min(100,c.mor+4);learn(lead,2,.2);const g=Math.round(xbeute(a.foe)*teil*.7/10)*10;c.cash+=g;xlog(c,`Die Korsaren drehen ab und fliehen.${g?` In den Trümmern findet ihr Ware für ${f0(g)} Taler.`:""}`)}
 else if(res==="aufgabe"){const g=Math.min(c.cash,Math.round((a.pay||800+a.foe*14)*1.3/10)*10);c.cash-=g;c.mor=Math.max(0,c.mor-8);xlog(c,`Ihr streicht die Segel. ${g?`Die Korsaren nehmen ${f0(g)} Taler und lassen euch ziehen.`:"In der Kasse ist nichts, da lachen sie nur und segeln davon."}`)}
 else if(res==="lost"){const g=Math.round(c.cash*.5);c.cash-=g;c.mor=Math.max(0,c.mor-12);xlog(c,burg?"Der Angriff auf die Burg ist gescheitert.":`Die Korsaren haben gewonnen.${g?` Sie nehmen ${f0(g)} Taler aus der Reisekasse.`:""}`)}
 else{c.mor=Math.max(0,c.mor-2);xlog(c,burg?"Die Flotte zieht sich vor der Burg zurück.":"Die Flotte löst sich aus dem Gefecht und entkommt.")}
 for(const x of weg){const s=byId(x[0]);if(s)xLose(c,s,x[3]===1?burg?"vor der Burg gesunken":"im Gefecht mit Korsaren gesunken":"von Korsaren gekapert")}
 // Geenterte Schiffe: Wer verliert oder flieht, lässt sie zurück
 if(["won","taken","escaped"].includes(res)){let n=0;for(const[i,w,hp]of[...foe].sort((x,y)=>x[0]-y[0])){const e=L[i];if(w!==2||!e)continue;const g=Math.round((400+R()*900)/10)*10;
   if(fleetFull()&&!foreign(e.k)){c.cash+=g;xlog(c,`Die ${e.name||"Prise"} müsst ihr treiben lassen, deine Flotte ist voll. Ihre Ladung bringt ${f0(g)} Taler.`)}
   else if(n>=XPRISMAX){c.cash+=g;xlog(c,`Für die ${e.name||"dritte Prise"} fehlen euch die Leute. Ihr räumt sie aus, das bringt ${f0(g)} Taler.`)}else{n++;xPrize(c,e.k,{...e,hp})}}}
 // Während des Gefechts aus Wracks geborgen (schauplatz.js)
 if(fund&&res!=="lost"&&xruns().includes(c)&&xships(c).length){const{n,geld,W}=fundWerte(fund);if(n&&(geld||W.length)){c.cash+=geld;for(const[g,m]of W)xput(xships(c),g,m,0);xlog(c,`Mitten im Gefecht habt ihr ${n===1?"ein Wrack":n+" Wracks"} geplündert: ${undTx([...W.map(([g,m])=>`${m} Fass ${G[g][0]}`),...(geld?[f0(geld)+" Taler"]:[])])}.`)}}
 // Holz und Pech aus den Wracks, dann flicken die Zimmerleute das Gröbste
 if(xruns().includes(c)&&xships(c).length){const F=xships(c);if(!burg&&["won","taken"].includes(res)&&foe.length){xput(F,1,6*foe.length,G[1][1]*.6);xput(F,17,2*foe.length,G[17][1]*.6)}const w=F.filter(s=>s.hp<65);if(w.length&&xmend(c,w,65))xlog(c,"Die Zimmerleute flicken die schlimmsten Löcher.")}
 if(!xships(c).length)xEnd(c,false);else if(xruns().includes(c)&&!c.stay)xest(c,xships(c));const n=mark?c.journal.lastIndexOf(mark)+1:0;return c.journal.slice(n).map(x=>x[1]).join(" ")}
/* Die Korsarenburg: bei Nacht (würfeln) oder mit der ganzen Flotte bei Tag (selbst steuern) */
function xBurgSieg(c,ships,a){c.cash+=a.g;const n=xhire(ships,a.n);c.mor=Math.min(100,c.mor+10);fame(XPORT,3);xlog(c,`Die Burg ist genommen! In der Kammer liegen ${f0(a.g)} Taler${n?`, und ${n} befreite Gefangene heuern an`:""}.`)}
const xgefangen=s=>clamp(.45+.1*sk(s[0],2),.45,.9),xwalP=s=>clamp(.45+.08*sk(s[0],1),.45,.85),xstrudelP=s=>clamp(.4+.09*sk(s[0],1),.4,.85),xbrandP=s=>clamp(.5+.08*sk(s[0],1),.5,.9);
const xschaden=(s,a,b)=>{for(const x of s)x.hp=Math.max(4,x.hp-a-R()*(b-a))},xrare=(c,r,n)=>{c.rare[r]=(c.rare[r]||0)+n};
const XWERFT={24:1,25:1,26:1,27:1,28:1,22:1,23:1,30:1,32:1,29:1},xwerftK=s=>Math.round(sum(s.map(x=>KINDS[x.k][1]*2.2+(100-x.hp)*KINDS[x.k][1]*.05+300))/50)*50;
Object.assign(XQ,{
 boot:{ti:"Ein seltsames Boot",bild:4,tx:(c,a,s)=>`Etwas Kleines schaukelt auf die ${s[0].name} zu, mehr Flicken als Segel. Am Bug steht ein Huhn und sieht euch streng an.`,
  opt:()=>[["Entern","Zwei Mann, ein Huhn, kein Geschütz. Ihr nehmt das Boot in Schlepp"],["Nach dem Weg fragen","Vielleicht kennen sie diese Küste"],["Einen Eimer hinüberwerfen und winken","Kostet nichts, und alle haben etwas zu lachen"]],
  go(c,a,i,s){if(i===0){if(R()<.88){xPrize(c,GURKE);xlog(c,"Das Huhn leistet Widerstand, die beiden Männer nicht. Das Boot hängt jetzt im Schlepp.")}else xlog(c,"Drüben ruft einer: „Lenzpumpe!“ Das Boot dreht sich einmal um sich selbst und ist weg. Keiner weiß, wie sie das gemacht haben.");return}
   if(i===2){c.mor=Math.min(100,c.mor+8);xlog(c,"Der Eimer trifft genau. Drüben jubeln sie, und an Bord lacht man noch tagelang.");return}
   c.mor=Math.min(100,c.mor+3);const p=xnearNew(c);if(p!=null&&R()<.6){xchart(p);xlog(c,`Der Steuermann zeigt mit dem Löffel übers Meer: ${XPL[p][0]}. ${XPL[p][6]}`)}else xlog(c,pick(["„Nach Bremen? Da kommen wir gerade her.“ Das stimmt nicht, aber es ist nett gemeint.","Sie suchen selbst seit drei Jahren den Heimweg. Ihr zeigt ihnen, wo Norden ist.","Das Huhn sieht nach links. Drüben nicken alle."]))},auto:c=>c.mode===3?0:2},
 wal:{ti:"Ein Wal, groß wie ein Haus",pic:0,tx:(c,a,s)=>`Neben der ${s[0].name} taucht ein Wal auf. Er schwimmt ruhig mit und sieht zu euch hoch.`,
  opt:(c,a,s)=>[["Die Boote zu Wasser, wir jagen ihn",`${xpct(xwalP(s))} Aussicht auf Walrat für etwa ${f0(xrval("Walrat")*4)} Taler, sonst schlägt er zu`],["Zusehen und weitersegeln","Das tut allen gut"]],
  go(c,a,i,s){if(i===1){c.mor=Math.min(100,c.mor+8);if(R()<.3){c.gale=Math.floor(S.t)+5;xlog(c,"Der Wal schwimmt voraus, und hinter ihm läuft die Flotte in eine schnelle Strömung.")}else xlog(c,"Der Wal bläst noch einmal, winkt mit der Flosse und taucht ab.");return}
   if(R()<xwalP(s)){const n=3+Math.floor(R()*4);xrare(c,"Walrat",n);c.calm=Math.floor(S.t)+3;xlog(c,`Nach drei Tagen Arbeit liegen ${n} Fässer Walrat im Laderaum.`)}else{const x=pick(s);x.hp=Math.max(4,x.hp-8-R()*12);const d=xdie(s,.02+R()*.03);xlog(c,`Der Wal schlägt mit der Schwanzflosse zu und trifft die ${x.name}. ${d?`${d} Mann kommen nicht zurück.`:"Alle Boote kommen zurück."}`)}},auto:(c,a,s)=>c.mode!==1&&Math.min(...s.map(x=>x.hp))>65?0:1},
 strudel:{ti:"Das Meer dreht sich",pic:5,tx:()=>"Vor euch kreist das Wasser, erst langsam, dann immer schneller. Ein treibendes Fass verschwindet darin und kommt nicht wieder.",
  opt:(c,a,s)=>[["Weit außen herum","Sicher, kostet 5 bis 7 Tage"],["Am Rand entlang, mit Schwung",`${xpct(xstrudelP(s))} Aussicht: Dann seid ihr 9 Tage lang viel schneller. Sonst nehmen alle Schiffe Schaden`]],
  go(c,a,i,s){if(i===0){c.calm=Math.floor(S.t)+5+Math.floor(R()*3);xlog(c,"Die Flotte segelt in weitem Bogen um den Strudel.")}else if(R()<xstrudelP(s)){c.gale=Math.floor(S.t)+9;c.mor=Math.min(100,c.mor+6);xlog(c,`Die ${s[0].name} reitet auf dem Rand des Strudels und schießt auf der anderen Seite heraus. Alle johlen.`)}else{xschaden(s,8,18);c.mor=Math.max(0,c.mor-5);xlog(c,"Der Strudel packt die Flotte und wirft sie herum wie Spielzeug. Planken brechen, ein Anker ist weg.")}},auto:(c,a,s)=>Math.min(...s.map(x=>x.hp))>70&&xstrudelP(s)>.6?1:0},
 feuer:{ti:"Ein Feuer auf den Klippen",pic:3,tx:()=>"Hoch oben auf den Klippen brennt ein Feuer. Daneben steht jemand und winkt mit einem Hemd.",
  opt:()=>[["Ein Boot schicken","3 Tage. Vielleicht ein Gestrandeter, vielleicht eine Falle"],["Weitersegeln","Keine Zeit verlieren, aber die Leute reden darüber"]],
  go(c,a,i,s){if(i===1){c.mor=Math.max(0,c.mor-4);xlog(c,"Das Feuer bleibt achteraus. Lange sagt keiner ein Wort.");return}c.calm=Math.floor(S.t)+3;const z=R();
   if(z<.22){const d=xdie(s,.02+R()*.03),g=Math.min(c.cash,Math.round((300+R()*900)/10)*10);c.cash-=g;xlog(c,`Strandräuber! ${d?`${d} Mann kommen nicht zurück`:"Alle kommen zurück"}${g?`, ${f0(g)} Taler Lösegeld sind weg`:""}.`);return}
   c.mor=Math.min(100,c.mor+8);const p=xnearNew(c);if(z<.6&&p!=null){xchart(p);learn(s[0],5,.6);xlog(c,`Ein gestrandeter Steuermann! Zum Dank zeichnet er ${XPL[p][0]} auf eure Karte. ${XPL[p][6]}`);return}
   const n=1+Math.floor(R()*3),r=pick(["Perlen","Goldstaub","Graue Ambra"]);xrare(c,r,n);xlog(c,`Ein alter Einsiedler. Er will gar nicht weg, er wollte nur jemandem etwas schenken: ${n} ${r}.`)},auto:c=>c.mode===2?1:0},
 brand:{ti:"Ein brennendes Schiff",pic:17,tx:()=>"Ein Kauffahrer steht in Flammen. An Deck schöpfen sie mit ihren Hüten. Unten, so rufen sie, liegt Pulver.",
  opt:(c,a,s)=>[["Längsseits gehen und löschen",`${xpct(xbrandP(s))} Aussicht. Der Kaufmann zahlt gut, aber das Pulver liegt unter Deck`],["Nur die Leute aus dem Wasser holen","Neue Matrosen, bessere Stimmung, etwas Ansehen in "+T[XPORT][0]],["Abstand halten","Sicher, aber die Leute murren"]],
  go(c,a,i,s){if(i===2){c.mor=Math.max(0,c.mor-6);xlog(c,"Es knallt, und das Meer ist wieder leer. An Bord redet keiner.");return}if(i===1){const n=xhire(s,3+Math.floor(R()*6));c.mor=Math.min(100,c.mor+6);fame(XPORT,2);xlog(c,n?`${n} Leute aus dem Wasser heuern bei euch an.`:"Ihr setzt die Geretteten im nächsten Hafen ab.");return}
   if(R()<xbrandP(s)){const g=Math.round((2000+R()*5000)/50)*50;c.cash+=g;c.mor=Math.min(100,c.mor+8);fame(XPORT,3);xlog(c,`Das Feuer ist aus! Der Kaufmann umarmt jeden einzeln und zahlt ${f0(g)} Taler.`)}else{const x=s.reduce((p,q)=>p.hp>q.hp?p:q);x.hp=Math.max(4,x.hp-14-R()*14);const d=xdie(s,.02+R()*.03);xlog(c,`Das Pulver geht hoch! Brennende Balken treffen die ${x.name}.${d?` ${d} Mann sterben.`:""}`)}},auto:(c,a,s)=>Math.max(...s.map(x=>x.hp))>70?0:1},
 burg:{ti:"Eine Korsarenburg",pic:13,tx:(c,a)=>"Hinter einer Landzunge liegt ihr Nest: vier Türme, Boote am Strand, Rauch aus den Küchen. Noch hat euch keiner gesehen.",
  selbst:(c,a)=>["Bei Tag angreifen, selbst steuern",`Türme, Schanzen und Wachschiffe. In der Kammer liegen etwa ${f0(a.g)} Taler`],
  opt:(c,a,s)=>[["Bei Nacht landen",`${xpct(xwin(s,a.foe))} Aussicht auf etwa ${f0(a.g)} Taler, sonst gibt es Verletzte und Schäden`],["Nur die Gefangenen befreien",`${xpct(xgefangen(s))} Aussicht auf neue Matrosen, Ansehen und Neuigkeiten`],["Leise vorbeisegeln","Keiner merkt etwas"]],
  go(c,a,i,s){if(i===2){xlog(c,"Mit gelöschten Laternen gleitet die Flotte an der Burg vorbei.");return}if(i===0){if(R()<xwin(s,a.foe)){S.wins++;learn(s[0],2,.3);xBurgSieg(c,s,a)}else{xschaden(s,8,18);const d=xdie(s,.06+R()*.06);c.mor=Math.max(0,c.mor-8);xlog(c,`Ein Hund bellt, und die Burg wird wach. ${d} Mann bleiben zurück, die Türme schießen hinter euch her.`)}return}
   if(R()<xgefangen(s)){const n=xhire(s,a.n),p=xnearNew(c);c.mor=Math.min(100,c.mor+10);fame(XPORT,4);if(p!=null)xchart(p);xlog(c,`Die Gefangenen sind frei${n?`, ${n} von ihnen heuern an`:""}.${p!=null?` Einer kennt den Weg nach ${XPL[p][0]}.`:""}`)}else{const d=xdie(s,.03+R()*.04);c.mor=Math.max(0,c.mor-5);xlog(c,`Die Wache schlägt Alarm. Ihr müsst ohne die Gefangenen zurück, ${d} Mann fehlen.`)}},auto:(c,a,s)=>c.mode===3&&xwin(s,a.foe)>=.55?0:c.mode===1||c.mode===2?2:1},
 werft:{ti:"Eine Werft, wie ihr noch keine gesehen habt",pic:11,tx:(c,a)=>`In ${XPL[a.p][0]} bauen sie Schiffe ohne einen einzigen Nagel. Der Meister klopft an eure Rümpfe und schüttelt den Kopf.`,
  opt:(c,a,s)=>[[`Alle Schiffe überholen lassen: ${f0(a.c)} Taler`,"Zustand 100 %, dazu 2 Punkte Güte je Schiff, auf Dauer",xnoCash(c,a.c)],["Zusehen und mitzeichnen","Der Kapitän lernt etwas über Seemannschaft"],["Keine Zeit dafür","Nur handeln und weiter"]],
  go(c,a,i,s){if(i===0){xpay(c,a.c);for(const x of s){x.hp=100;x.q=Math.min(QMAX+10,(x.q||0)+2);refit(x)}c.mor=Math.min(100,c.mor+4);xlog(c,`Die fremden Zimmerleute verkleiden jeden Rumpf mit hartem Holz. So gut standen eure Schiffe noch nie da.`)}else if(i===1){learn(s[0],1,.8);xlog(c,`Der Kapitän der ${s[0].name} zeichnet drei Tage lang Rümpfe und stellt tausend Fragen.`)}else xlog(c,"Der Meister sieht euren Schiffen nach und murmelt etwas.")},auto:(c,a,s)=>c.cash>=a.c*3&&Math.min(...s.map(x=>x.hp))<80?0:1}
});
XQ.kor.selbst=(c,a)=>["Selbst kämpfen",a.boss>=0?"Du steuerst. Entert ihr das fremde Schiff, gehört es euch":"Du steuerst die Flotte. Was ihr entert, gehört euch"];
/* Welche Begegnung heute? Jede höchstens einmal je Reise (c.ev), nie kurz nach einer anderen Frage. Das seltsame Boot trifft gut jede zweite Reise, wer schon eins hat, sieht es seltener */
const XBOOTP=.0062;
function xNeu(c,ships,z){if(c.ask||!c.auto&&c.askT>S.t)return false;const e=c.ev??={},[lon,lat]=c.pos,al=Math.abs(lat),D=(k,p)=>!e[k]&&R()<p&&!!(e[k]=1),alt=S.ships.filter(s=>s.k===GURKE).length;
 if(D("boot",XBOOTP*(alt>1?.2:alt?.5:1)*(xdist(c.pos,xpl(6))<1500?3:1)))return xAsk(c,ships,"boot")||true;
 if(z.kor>=.5&&c.mode!==1&&D("burg",.012*(xcoast(c.pos)?1:0))){const foe=xfoe(c.pos)*1.15;return xAsk(c,ships,"burg",{foe,g:Math.round((8000+foe*20*(.8+R()*.5))/100)*100,n:5+Math.floor(R()*9)})||true}
 if(D("wal",al>50||lat<-30?.006:.0015))return xAsk(c,ships,"wal")||true;if(D("strudel",.0028))return xAsk(c,ships,"strudel")||true;
 if(D("feuer",xcoast(c.pos)?.005:0))return xAsk(c,ships,"feuer")||true;if(D("brand",.0028))return xAsk(c,ships,"brand")||true;return false}
// Beim Anlegen in fernen Häfen
function xWerftFrage(c,ships,p){if(!XWERFT[p]||(c.ev??={}).werft||R()>.5)return false;c.ev.werft=1;return xAsk(c,ships,"werft",{p,c:xwerftK(ships)})}
