/* Zwei Abenteuer auf der Seekarte. Ohne DOM, der Test lädt die Datei. Fenster, Karte und Leiste dazu: geleitui.js.
   „Schutzgeld oder Verrat“: Ein Handelshaus bittet um Geleit für das Schiff mit seinem Schatz. Unterwegs bietet jemand das Doppelte fürs Wegschauen. Was daraus wird, zeigt sich erst Monate später.
   S.truhe={nx,n,v,o,fo,e}: nx ab wann wieder eins kommt, n heil angekommen, v verraten, fo Folgen [{k:"dank"|"verrat"|"rache",d Tag,h Haus,lohn,nm,t}], e Erpressung {h,geld,end,nm,wer,face}
   o={id,h,a,b,w,lohn,nm,end,ja,bis,st,sid,len,wo,wer,face,an,p,falle}: Haus, von a nach b, Wert, Lohn, Name des Schatzschiffs.
     st 0 wartet in a, 1 unterwegs, 2 der Fremde wartet auf Antwort, 3 abgelehnt (an: wann sie kommen), 4 Überfall läuft (p Pirat), 5 Überfall abgewehrt */
const TRUAB=150,TRUPAUSE=[240,420],TRUZEIT=80,TRUWART=30,TRUMIN=22;
const TRUNAM=["Adelheid","Gute Hoffnung","Sankt Nikolai","Trine","Marie Knoop","Weiße Rose"],TRUWER=[["Ein Fischer mit zu sauberen Händen",12],["Die Frau im Ruderboot",44],["Der Lotse ohne Schiff",31]],TRUBANDE=["Klaas Nebelkind","Die Krumme Wiebke","Ole Zweifinger","Henneke vom Riff"];
const truNeuS=()=>({nx:Math.floor(S.t)+TRUAB,n:0,v:0,o:null,fo:[],e:null}),truheAn=()=>S.truhe?.o?.ja?S.truhe.o:null;
const truheSchiff=()=>{const o=truheAn(),s=o?.st>0&&S.ships.find(x=>x.id===o.sid);return s?convLead(s):null};
// Städte, zwischen denen solche Fahrten laufen: kein Fluss, kein Eis, keine selbst gegründete, keine Sperre
const gelFrei=t=>!isOwn(t)&&!FLUSS[t]&&!ICY.includes(t)&&!banned(t)&&S.pest?.t!==t&&!S.pir.some(p=>p.block===t);
// Ziel ab a in passender Entfernung, in zufälliger Reihenfolge geprüft
function gelZiel(a,von,bis){for(const t of T.map((_,t)=>t).filter(t=>t!==a&&gelFrei(t)).sort(()=>R()-.5)){const l=way(a,t).len;if(l>=von&&l<=bis)return t}return-1}
const gelNah=t=>gelFrei(t)?t:T.map((_,i)=>i).filter(gelFrei).sort((p,q)=>townGap(p,t)-townGap(q,t))[0]??-1;
/* Wie stark die Angreifer sind: zum Teil nach deinem besten Schiff, zum Teil nach dem Geleit selbst. Mehr Kanonen mitzunehmen lohnt sich also, macht es aber nicht zum Spaziergang */
const gelKraft=(L,f)=>(.42*fleetStr(L)+.42*bestShip(20))*f*(.92+R()*.16)*dif("kampf");
// Kann dieser Verband begleiten? Er braucht Kanonen und etwas Kraft
const geleitKann=s=>!s.lead&&!s.away&&!s.work&&!s.prise?.f&&!s.fight&&!s.folg&&!s.kod&&!stuck(s)&&members(s).some(m=>m.guns)&&fleetStr(s)>=TRUMIN;
function truheNeu(h){const H=S.houses[h],a=H?gelNah(H.t):-1,b=a<0?-1:gelZiel(a,420,1150);if(b<0)return null;const lohn=Math.round(clamp(worth()*.02,500,30000)/50)*50;
 return S.truhe.o={id:S.nid++,h,a,b,lohn,w:Math.round(Math.min(lohn*6,H.w*.25)/100)*100,nm:TRUNAM.find(n=>!S.ships.some(s=>s.name===n)&&R()<.4)||pick(TRUNAM),end:Math.floor(S.t)+frist(35),ja:0,st:0}}
function truheJa(){const o=S.truhe?.o;if(!o||o.ja)return"Die Bitte gilt nicht mehr.";o.ja=1;o.bis=Math.floor(S.t)+frist(TRUZEIT);return`Abgemacht. Die ${o.nm} wartet in ${T[o.a][0]}. Leg dort mit einem bewaffneten Schiff an, dann geht es los. Bis zum ${dstr(o.bis)} muss sie in ${T[o.b][0]} sein.`}
function truheNein(){const D=S.truhe;if(!D?.o||D.o.ja)return false;mood(D.o.h,-3);D.o=null;D.nx=Math.floor(S.t)+TRUPAUSE[0];return true}
function truheWhy(s){const o=truheAn();if(!o||o.st)return"Da wartet niemand mehr.";if(!s||s.at!==o.a)return`Das Schiff muss in ${T[o.a][0]} liegen.`;if(!members(s).some(m=>m.guns))return"Ohne Waffen an Bord ist es kein Geleit.";if(fleetStr(s)<TRUMIN)return"Der Verband ist zu schwach, das Haus will wenigstens ein paar Kanonen sehen.";
 return stuck(s)||(zuTief(s,o.b)?`In ${T[o.b][0]} ist das Wasser zu flach für dieses Schiff.`:geleitKann(s)?"":"Dieses Schiff ist gerade gebunden.")}
function truheLos(id){const s=byId(id),L=s&&convLead(s),w=truheWhy(L);if(w)return w;const o=truheAn();if(L.route)L.oldRoute=L.route;L.route=null;L.chase=null;order(L,{t:o.b});if(L.at>=0)return"Das Schiff kann gerade nicht auslaufen.";o.st=1;o.sid=L.id;o.len=way(o.a,o.b).len;o.wo=.4+R()*.18;
 return`Leinen los! Die ${o.nm} fährt neben der ${L.name} her nach ${T[o.b][0]}. Änderst du den Kurs, folgt sie dir.`}
const truheRest=(L,o)=>{if(L.to===o.b&&!L.anchor)return wayOf(L).len-L.dist;const q=here(L),z=xy(PORT[o.b]);return Math.hypot(q[0]-z[0],q[1]-z[1])};
// Unterwegs, bei jedem Schritt der Welt: das Boot des Fremden, der Überfall, die Ankunft
function truheStep(out){const o=truheAn();if(!o?.st)return;const L=truheSchiff();if(!L){finMsg(truheWeg(o,`Mit deinem Geleitschiff ist auch die ${o.nm} verschwunden.`));return}
 if(L.at===o.b){if(o.st!==4)truheDa(o,L);return}if(L.at>=0||L.fight)return;const q=here(L),frei=!nearPort(q[0],q[1],PIRRUHE+20),rest=truheRest(L,o);
 if(o.st===1&&frei&&rest<=o.len*(1-o.wo)){const w=pick(TRUWER);o.st=2;o.wer=w[0];o.face=w[1];
  // Allein hält das Fenster die Zeit an. Im Mehrspieler läuft sie weiter, dort liegen die Schiffe so lange beieinander, bis die Antwort da ist
  if(NET){halt(L);o.wart=Math.floor(S.t)+frist(TRUWART)}}
 // Keine Antwort ist auch eine: Kurz vor dem Ziel rudert er davon
 else if(o.st===2&&(S.t>=(o.wart??1e9)||!L.anchor&&rest<=o.len*.16))truheWahl("treu");
 else if(o.st===3&&frei&&S.t>=o.an)truheUeberfall(o,L,out)}
/* k: "treu" ablehnen, dann kommen sie meist mit Gewalt; "falle" zum Schein annehmen, die Anzahlung nehmen und sie mit geladenen Kanonen erwarten; "weg" wegschauen */
function truheWahl(k){const D=S.truhe,o=truheAn();if(!o||o.st!==2)return"Das Boot ist schon fort.";const H=S.houses[o.h],L=truheSchiff();if(o.wart!=null){o.bis+=Math.max(0,Math.ceil(S.t-o.wart+frist(TRUWART)));delete o.wart;if(L?.anchor)order(L,{t:o.b})}
 if(k==="weg"){postGold("Aufträge",o.lohn*2,`Weggeschaut bei der ${o.nm}`);H.w=Math.max(1000,Math.round(H.w-o.w));hausWeh(H,.95);D.o=null;D.v++;D.nx=truhePause();D.fo.push({k:"verrat",d:Math.floor(S.t+90+R()*170),h:o.h,lohn:o.lohn,nm:o.nm,t:o.b,wer:o.wer,face:o.face});ev("schmutzig",HOME);
  return`Am Morgen ist die ${o.nm} verschwunden. In deiner Kajüte liegt ein Beutel mit ${f0(o.lohn*2)} Talern. ${H.n} ${hvz(o.h,"glaubt","glauben")} an den Nebel. Vorerst.`}
 o.st=3;if(k==="falle"){o.falle=1;o.an=S.t+.2;postGold("Aufträge",o.lohn,`Anzahlung für die ${o.nm}`);return`Er zählt dir ${f0(o.lohn)} Taler Anzahlung hin und rudert davon. Du lässt die Kanonen laden und die Lichter löschen. Gleich kommen sie.`}
 o.an=R()<.82?S.t+.5+R()*1.1:1e9;return`„Schade“, sagt ${o.wer.replace(/^(Ein|Eine|Der|Die) /,m=>m.toLowerCase())} und stößt sich ab. „Dann eben anders.“`}
const truhePause=()=>Math.floor(S.t+TRUPAUSE[0]+R()*(TRUPAUSE[1]-TRUPAUSE[0]));
function truheUeberfall(o,L,out){const aim=clamp(gelKraft(L,o.falle?.72:1),16,460),n=aim>190?3:aim>85?2:1,k=pick(aim/n>90?[8,3,10]:aim/n>50?[8,6,1]:[6,1]),[x,y]=here(L);
 const p={n,id:S.nid++,name:TRUBANDE.find(q=>!S.pir.some(p=>p.name===q)&&R()<.4)||pick(TRUBANDE),x:x+22,y:y+8,w:null,dist:0,hp:90,cool:S.t+6,k,q:0,tr:rollTr(),tru:o.id,...gang(aim,n,Math.round(KINDS[k][6]*1.1))};
 p.bounty=Math.round((150+armPow(p)*6+p.crew*5)/50)*50;p.hint=hintOf(p);S.pir.push(p);o.st=4;o.p=p.id;out.push({s:L,p})}
// Nach dem Überfall. gut: Angreifer versenkt, geentert oder verjagt. hin: das Schatzschiff ging im Gefecht verloren
function truheNach(p,gut,hin){const o=truheAn();if(!o||o.st!==4||o.p!==p.id)return"";delete p.tru;if(gut&&!hin){o.st=5;return` Die ${o.nm} ist heil geblieben, der Schatz auch.`}return" "+truheWeg(o)}
function truheWeg(o,tx){const D=S.truhe,H=S.houses[o.h];D.o=null;D.nx=truhePause();H.w=Math.max(1000,Math.round(H.w-o.w));mood(o.h,-8);return`${tx||`Die ${o.nm} ist mit dem ganzen Schatz fort.`} ${H.n} ${hvz(o.h,"zahlt","zahlen")} nichts und ${hvz(o.h,"ist","sind")} schwer enttäuscht.`}
function truheDa(o,L){const D=S.truhe,kampf=o.st===5,lohn=Math.round(o.lohn*(kampf?1.3:1)/50)*50,H=S.houses[o.h];D.o=null;D.n++;D.nx=truhePause();postGold("Aufträge",lohn,`Geleit für ${H.n}`);mood(o.h,kampf?18:10);fame(H.t,3);fame(o.b,2);learn(L,2,kampf?.3:.1);ev("schatzgeleit",o.b);
 if(kampf||R()<.6)D.fo.push({k:"dank",d:Math.floor(S.t+100+R()*170),h:o.h,lohn:o.lohn,nm:o.nm,t:o.b});
 if(o.falle)D.fo.push({k:"rache",d:Math.floor(S.t+70+R()*150),h:o.h,lohn:o.lohn,nm:o.nm,t:o.b,wer:o.wer,face:o.face});
 finMsg(`Die ${o.nm} liegt sicher in ${T[o.b][0]}. ${H.n} ${hvz(o.h,"zahlt","zahlen")} ${f0(lohn)} Taler${kampf?", mit einem Aufschlag für den Kampf":""}. So etwas vergisst man nicht.`)}
// Spätere Folgen. Dank: ein Schiff, ein Versteck oder Geld. Verrat: Erpressung, es fliegt auf, oder niemand merkt es
function truheFolge(f){const D=S.truhe,H=S.houses[f.h];
 if(f.k==="dank"){mood(f.h,10);const z=R(),nest=S.nests.find(n=>!n.found&&!n.lager&&!n.gv);
  if(z<.42&&!fleetFull()){const n=newShip(R()<.6?1:2,f.t,Math.round(8+R()*22),pick(["cap","spd"]));if(!S.ships.some(s=>s.name===f.nm))n.name=f.nm;n.hp=85;S.ships.push(n);return finMsg(`${H.n} ${hvz(f.h,"hat","haben")} nicht vergessen, wer ihren Schatz heil über die See gebracht hat. ${n.name===f.nm?`Die ${f.nm} selbst`:`Die ${n.name}`} gehört ab heute dir, ${kEin(n.k)} ${KINDS[n.k][0]} mit Güte ${grade(n)}. Sie liegt in ${T[f.t][0]}.`)}
  if(z<.7&&nest){nest.found=true;ev("versteckgefunden");return finMsg(`Der Kapitän der ${f.nm} hat auf einer Fahrt Rauch hinter einer Klippe gesehen und erzählt es nur dir: Dort liegt ${nest.name}, ein Piratenversteck. Es steht jetzt auf deiner Karte.`)}
  postGold("Geschenke",f.lohn);return finMsg(`${H.n} ${hvz(f.h,"hat","haben")} mit dem geretteten Schatz gute Geschäfte gemacht und ${hvz(f.h,"schickt","schicken")} dir einen Teil davon: ${f0(f.lohn)} Taler.`)}
 // Wer die Anzahlung nimmt und dann schießt, macht sich Feinde: Einer von ihnen sucht deine Schiffe, auch leere
 if(f.k==="rache"){const n=S.pir.length;if(!S.nests.length||!pirOn())return;spawnPirate(1);const p=S.pir[n];if(!p)return;p.name=TRUBANDE.find(q=>!S.pir.some(x=>x.name===q))||p.name;p.rache=1;p.hint=hintOf(p);return finMsg(`${(f.wer||"Der Fremde").replace(/^(Ein|Eine) /,m=>m)} hat nicht vergessen, wer die Anzahlung für die ${f.nm} eingesteckt und dann geschossen hat. ${p.name} sucht jetzt nach deinen Schiffen, auch nach leeren. Fahr eine Weile nicht ohne Kanonen.`)}
 const z=R();if(z<.42){D.e={h:f.h,geld:Math.round(f.lohn*1.5/50)*50,end:Math.floor(S.t)+frist(20),nm:f.nm,wer:f.wer,face:f.face};return}
 if(z<.76)return finMsg(`Ein Matrose der ${f.nm} hat überlebt und geredet. `+truheAuf(f.h));
 hausWeh(H,.88);say(`In den Schenken erzählt man noch von der ${f.nm}, die im Nebel verschwand. ${H.n} ${hvz(f.h,"hat","haben")} sich davon nie ganz erholt. Auf dich kommt keiner.`)}
function truheAuf(h){const H=S.houses[h];mood(h,-45);fame(H.t,-12);fame(HOME,-4);T.forEach((_,t)=>fame(t,-1.5));feudPirate(h);return`${H.n} ${hvz(h,"weiß","wissen")} jetzt, dass du weggeschaut hast. Dein Name steht überall schlechter da, und ein Kaperfahrer ist unterwegs.`}
// Erpressung: k 1 zahlen, 0 nicht
function truheErp(k){const D=S.truhe,e=D?.e;if(!e)return"Er ist schon fort.";const H=S.houses[e.h];if(k){if(S.gold<e.geld)return`Dir fehlen ${f0(e.geld-S.gold)} Taler.`;D.e=null;postGold("Schweigegeld",-e.geld);return"Er zählt nach, nickt und geht. „Von mir hört keiner mehr etwas.“ Es klingt, als meinte er es ernst."}
 D.e=null;return R()<.68?"Er hat Wort gehalten, leider. "+truheAuf(e.h):`Du lachst ihn aus. Er flucht und geht, und wochenlang wartest du auf Ärger. Es kommt keiner: Wer würde ihm auch glauben? ${H.n} ${hvz(e.h,"ahnt","ahnen")} nichts.`}
function truheDay(){const D=S.truhe??=truNeuS(),o=D.o;if(D.e&&S.t>D.e.end)finMsg(truheErp(0));const f=!D.e&&D.fo.find(f=>S.t>=f.d);if(f){D.fo=D.fo.filter(x=>x!==f);truheFolge(f)}
 if(o){if(!o.ja){if(S.t>o.end){D.o=null;D.nx=Math.floor(S.t)+TRUPAUSE[0];say(`${S.houses[o.h].n} ${hvz(o.h,"hat","haben")} ein anderes Geleit gefunden.`)}}
  else if(S.t>o.bis&&o.st!==4&&o.wart==null){D.o=null;D.nx=truhePause();mood(o.h,-6);finMsg(`Die ${o.nm} sollte bis gestern in ${T[o.b][0]} sein. ${S.houses[o.h].n} ${hvz(o.h,"schickt","schicken")} sie jetzt mit einem anderen Geleit und ${hvz(o.h,"ist","sind")} verärgert.`)}return}
 if(S.t<D.nx||S.rank<2||R()>1/45||koederAn()||!S.ships.some(geleitKann))return;const L=S.houses.map((h,i)=>i).filter(i=>!warOn(i)&&(S.houses[i].mood||0)>-25&&S.houses[i].w>=15000);if(L.length)truheNeu(pick(L))}

/* „Der Köder“: Ein Pirat überfällt nur dicke Frachter, die allein fahren. Vor Kriegsschiffen verschwindet er. Also fährt ein beladener Frachter voraus, und die Kriegsschiffe folgen mit Abstand.
   S.koeder={nx,n,l,o}, o={id,nm,scheu,zeit,a,b,x,y,geld,end,ja,bis,st,f,e,d,ist,v,sah,fd,p,tb,rauch}: scheu so weit weg müssen Kriegsschiffe sein, zeit so viele Tage braucht er zum Umladen, geld Kopfgeld,
   f Frachter (s.kod=1), e Geleit (s.folg), d gewünschter und ist wirklicher Abstand, v wie sicher er sich fühlt (0–1, bei 1 greift er an), weg nach so viel Strecke mit genug Abstand ist er sicher.
   st 1 Vorbereitung in a, 2 unterwegs, 3 er hat angebissen (seit tb), 4 Gefecht */
const KOEAB=260,KOEPAUSE=[280,460],KOEZEIT=110,KOED=[60,300],KOENAM=["Der Graue Reiher","Swantje Leisetritt","Till Ohnespur","Die Muräne","Jasper Weitblick"];
const koeNeuS=()=>({nx:Math.floor(S.t)+KOEAB,n:0,l:0,o:null}),koederAn=()=>S.koeder?.o?.ja?S.koeder.o:null;
const koeWert=()=>Math.round(clamp(worth()*.004,800,8000)/100)*100,koeLadung=s=>sum(s.hold.map((n,g)=>n*G[g][1]));
const koeScheu=o=>o.scheu<115?"Die Bande ist frech und lässt sich kaum abschrecken.":o.scheu<150?"Die Bande ist vorsichtig und schaut zweimal hin.":"Die Bande hat Augen wie ein Falke.",koeZeit=o=>o.zeit>=2.15?"Das Umladen dauert bei ihr lange, gut zwei Tage.":o.zeit>=1.8?"Umladen kann sie in knapp zwei Tagen.":"In gut anderthalb Tagen hat sie alles umgeladen.";
function koederNeu(){const a=gelNah(HOME),b=a<0?-1:gelZiel(a,430,900);if(b<0)return null;const q=along(way(a,b),way(a,b).len*.5);
 return S.koeder.o={id:S.nid++,nm:KOENAM.find(n=>!S.pir.some(p=>p.name===n)&&R()<.35)||pick(KOENAM),scheu:Math.round(90+R()*85),zeit:Math.round((1.6+R()*.9)*10)/10,a,b,x:Math.round(q.x),y:Math.round(q.y),geld:Math.round(clamp(worth()*.02,600,25000)/50)*50,end:Math.floor(S.t)+frist(35),ja:0,st:1,d:160,v:0}}
function koederJa(){const o=S.koeder?.o;if(!o||o.ja)return"Das Angebot gilt nicht mehr.";o.ja=1;o.bis=Math.floor(S.t)+frist(KOEZEIT);return`Gut. Leg in ${T[o.a][0]} einen beladenen Frachter und deine Kriegsschiffe bereit, dann kann die Falle losfahren. Zeit hast du bis zum ${dstr(o.bis)}.`}
function koederNein(){const D=S.koeder;if(!D?.o||D.o.ja)return false;D.o=null;D.nx=Math.floor(S.t)+KOEPAUSE[0];return true}
// Wer taugt als Frachter, wer als Geleit? Leerer Text: passt
function koederFWhy(s){const o=koederAn();if(!o)return"Es gibt gerade keine Falle.";if(s.at!==o.a)return`Liegt nicht in ${T[o.a][0]}.`;if(s.lead||flock(s).length)return"Fährt im Konvoi. Er muss allein aussehen.";if((s.guns||0)>2)return"Zu viele Kanonen, das sieht man von weitem.";if(koeLadung(s)<koeWert())return`Zu wenig Ladung, sie muss ${f0(koeWert())} Taler wert sein.`;
 return stuck(s)||(zuTief(s,o.b)?`In ${T[o.b][0]} zu tief für den Fluss.`:s.away||s.work||s.prise?.f||s.fight?"Gerade gebunden.":"")}
function koederEWhy(s){const o=koederAn();if(!o)return"Es gibt gerade keine Falle.";if(s.at!==o.a)return`Liegt nicht in ${T[o.a][0]}.`;if(!members(s).some(m=>m.guns))return"Ohne Kanonen fängt man keinen Piraten.";if(fleetStr(s)<TRUMIN)return"Zu schwach für einen Kampf.";return stuck(s)||(zuTief(s,o.b)?`In ${T[o.b][0]} zu tief für den Fluss.`:geleitKann(s)?"":"Gerade gebunden.")}
const koederF=t=>S.ships.filter(s=>s.at===t&&!s.lead&&!s.away).sort((a,b)=>(koederFWhy(a)?1:0)-(koederFWhy(b)?1:0)||koeLadung(b)-koeLadung(a)),koederE=t=>S.ships.filter(s=>s.at===t&&!s.lead&&!s.away).sort((a,b)=>(koederEWhy(a)?1:0)-(koederEWhy(b)?1:0)||fleetStr(b)-fleetStr(a));
function koederLos(fid,eid,d){const o=koederAn(),F=byId(fid),E=byId(eid);if(!o||o.st!==1)return"Gerade nicht möglich.";if(!F||!E||F===E)return"Es braucht zwei Schiffe: einen Frachter und ein Kriegsschiff.";const w=koederFWhy(F)||koederEWhy(E);if(w)return w;
 for(const s of[F,E]){if(s.route)s.oldRoute=s.route;s.route=null;s.chase=null}order(F,{t:o.b});if(F.at>=0)return`Die ${F.name} kann nicht auslaufen.`;F.kod=1;E.folg=F.id;Object.assign(o,{st:2,f:F.id,e:E.id,d:clamp(+d||160,...KOED),ist:0,v:Math.min(.3,o.v||0),fd:0,sah:0,nah:0,weg:Math.round(way(o.a,o.b).len*(.3+R()*.2))});
 return`Die ${F.name} läuft allein aus, die ${E.name} folgt ihr mit Abstand. Den Abstand kannst du jederzeit ändern.`}
function koederWeit(d){const o=koederAn();if(!o||o.st!==2)return false;o.d=clamp(Math.round(+d||o.d),...KOED);return true}
// Beide wieder frei. zu: Text, warum
function koederFrei(o){for(const id of[o.f,o.e]){const s=byId(id);if(s){delete s.kod;delete s.folg}}}
function koederStopp(tx){const o=koederAn();if(!o||o.st!==2)return"";koederFrei(o);o.st=1;o.v=0;const x=tx||`Die Falle ist abgebrochen. Für einen neuen Versuch müssen beide wieder in ${T[o.a][0]} liegen.`;say(x);return x}
// Der Abstand entlang des Wegs, beide fahren dieselbe Strecke
function koederFahrt(d,out){const o=koederAn();if(!o||o.st!==2&&o.st!==3)return;const F=byId(o.f),E=byId(o.e);if(!F||!E){koederFrei(o);o.st=1;return}if(F.fight||E.fight)return;
 if(o.st===3){if(F.at<0&&!F.anchor)halt(F);if(S.t>o.tb+o.zeit)return koederZuSpaet(o,F,E);if(E.at===o.a)order(E,{t:o.b});if(E.at<0&&E.to===o.b&&!E.anchor)move(E,d);o.ist=E.at>=0||E.anchor?1e3:Math.max(0,o.fd-E.dist);
  if(E.anchor||E.at>=0||E.to!==o.b)return;if(E.dist>=o.fd-26)koederTreffen(o,F,E,out);return}
 if(F.at===o.b){koederFrei(o);const z=o.nah;o.st=1;[o.a,o.b]=[o.b,o.a];o.v*=.5;finMsg(`Die ${F.name} ist unbehelligt in ${T[F.at][0]} angekommen. ${z>.5?"Fischer haben ein Segel gesehen, das beim Anblick deiner Kriegsschiffe abdrehte. Lass ihnen mehr Abstand.":"Er war in der Nähe, aber noch nicht sicher genug."} Den nächsten Versuch kannst du von hier aus starten.`);return}
 if(F.at>=0||F.lead||E.lead||F.anchor||F.to!==o.b||E.at<0&&E.to!==o.b||E.at>=0&&E.at!==o.a)return koederStopp(`Die Falle ist geplatzt, weil ein Schiff einen anderen Kurs bekommen hat. Für einen neuen Versuch müssen beide in ${T[o.a][0]} liegen.`);
 // Ist das Geleit zu nah, nimmt es Fahrt weg. Ist es zu weit zurück, bummelt der Frachter
 if(E.at===o.a){if(F.dist>=o.d){order(E,{t:o.b});E.dist=0}}else{const vor=E.dist;move(E,d);if(E.at<0&&E.dist>F.dist-o.d)E.dist=Math.max(vor,Math.min(E.dist,F.dist-o.d))}
 const g=E.at<0?F.dist-E.dist:F.dist;if(E.at<0&&g>o.d+10)F.dist=Math.max(o.fd,F.dist-(F.dist-o.fd)*.5);const weg=F.dist-o.fd;o.fd=F.dist;o.ist=E.at<0?F.dist-E.dist:F.dist;
 const q=here(F),z=F.dist/wayOf(F).len;if(z<.14||z>.9||nearPort(q[0],q[1],55))return;
 const neb=S.fog.some(f=>Math.hypot(f.x-q[0],f.y-q[1])<(f.r||60)+50),frei=o.ist>=o.scheu*(neb?.7:1);o.sah=frei?0:1;o.v=clamp(o.v+(frei?weg/(o.weg||200):-.5*d),0,1);if(!frei)o.nah=Math.min(3,(o.nah||0)+d);if(o.v>=1)koederBiss(o,F,E)}
function koederBiss(o,F,E){const q=here(F),aim=clamp(gelKraft(E,1),20,380),n=aim>170?2:1,k=pick(aim/n>90?[8,3,10]:aim/n>50?[8,6,1]:[6,1]);
 const p={n,id:S.nid++,name:o.nm,x:q[0]+20,y:q[1]+9,w:null,dist:0,hp:84,cool:0,k,q:0,tr:rollTr(),koe:o.id,...gang(aim,n,Math.round(KINDS[k][6]*1.1))};p.bounty=Math.round((200+armPow(p)*6+p.crew*5)/50)*50;p.hint=hintOf(p);S.pir.push(p);
 o.fd=F.dist;halt(F);o.st=3;o.p=p.id;o.tb=S.t;ev("koeder",nearest(q))}
// So viel ist nach der Zeit x schon umgeladen: das Wertvollste zuerst
function koederUm(p,F,x){const g=F.hold.reduce((b,n,i)=>n*G[i][1]>F.hold[b]*G[b][1]?i:b,0),n=Math.floor(F.hold[g]*clamp(x,0,1)*WEGMAX);if(n>0){wareWeg(F,g,n);p.ware=[g,n]}return n}
function koederTreffen(o,F,E,out){const p=S.pir.find(p=>p.id===o.p);if(!p){koederFrei(o);o.st=1;return}koederUm(p,F,(S.t-o.tb)/o.zeit);halt(E);delete E.folg;o.st=4;p.cool=S.t+6;out.push({s:E,p,mine:1})}
function koederZuSpaet(o,F,E){const D=S.koeder,p=S.pir.find(p=>p.id===o.p),V=verlNeu(),n=loot(F,WEGMAX,V);F.hp=Math.max(12,F.hp-15);koederFrei(o);if(E.at<0&&!E.anchor)halt(E);D.o=null;D.l++;D.nx=koePause();if(p){delete p.koe;p.cool=S.t+4;p.report={x:p.x,y:p.y,t:nearest([p.x,p.y]),d:Math.floor(S.t)}}
 finMsg(`Zu spät! ${o.nm} hat ${n?n+" Fass aus der "+F.name+" umgeladen":"die "+F.name+" durchsucht"} und ist fort, bevor die ${E.name} da war. Mit weniger Abstand hätte es gereicht.${verlTx(V)}`)}
const koePause=()=>Math.floor(S.t+KOEPAUSE[0]+R()*(KOEPAUSE[1]-KOEPAUSE[0]));
// Nach dem Gefecht. gut: versenkt, geentert oder verjagt
function koederNach(p,gut){const D=S.koeder,o=koederAn();if(!o||o.st<3||o.p!==p.id)return"";const F=byId(o.f);koederFrei(o);if(F?.anchor)order(F,{t:o.b});D.o=null;D.nx=koePause();delete p.koe;
 if(!gut){D.l++;const V=verlNeu(),n=F?loot(F,WEGMAX,V):0;return` ${o.nm} nimmt vom Frachter mit, was er tragen kann${n?`: ${n} Fass`:""}.${verlTx(V)}`}
 D.n++;postGold("Kopfgeld",o.geld,`Falle für ${o.nm}`);fame(o.a,6);fame(o.b,4);T.forEach((_,t)=>fame(t,.5));ev("koederfang",o.a);return` Die Falle hat zugeschnappt! Der Rat von ${T[o.a][0]} zahlt die versprochenen ${f0(o.geld)} Taler.`}
function koederDay(){const D=S.koeder??=koeNeuS(),o=D.o;
 if(o){if(!o.ja){if(S.t>o.end){D.o=null;D.nx=Math.floor(S.t)+KOEPAUSE[0]}}else if(S.t>o.bis&&o.st<3){koederFrei(o);D.o=null;D.nx=koePause();finMsg(`${o.nm} ist weitergezogen, in andere Gewässer. Die Falle braucht hier keiner mehr.`)}return}
 if(S.t<D.nx||S.rank<3||R()>1/45||truheAn()||S.ships.length<2||!pirOn()||!S.ships.some(geleitKann))return;koederNeu()}
// Beide zusammen: einmal am Tag, und nach jedem Kampf gegen einen Piraten
function geleitDay(){koederDay();truheDay()}
function geleitNach(p,gut,hin){return p.tru?truheNach(p,gut,hin):p.koe?koederNach(p,gut):""}
