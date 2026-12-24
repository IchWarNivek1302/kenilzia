// Karrieremodus ohne DOM: Missionen, Fortschritt, Lohn, Mappe im Rathaus der Heimatstadt
// Zähler kommen aus ev() in logic.js (S.car.c), Bedienhandlungen aus carUI().
// Ablauf: Aufgaben werden angeboten (offer) und angenommen (act, höchstens CARSLOTS). Vertiefungen (opt) laufen nebenbei ohne Platz.
// Geschafftes kommt in news, die Oberfläche zeigt dafür nur ein kleines „!“ am Banner.
// Figuren: Name, Rolle, Gesicht (img/kapitaene/p…, mit 1 dahinter x… wie bei Piraten)
const CARF={
 wessel:["Ohm Wessel","alter Lotse aus Bergen",2],gesche:["Gesche Wiebe",`Marktfrau in ${CAREER_CITY}`,25],jost:["Jost Kerkhoff",`Stadtschreiber von ${CAREER_CITY}`,26],
 grete:["Grete Lüders","Kontorschreiberin deines Vaters",15],ilsabe:["Ilsabe Krog",`Wirtin in ${CAREER_CITY}`,23],claus:["Claus Rode",`Schiffbaumeister in ${CAREER_CITY}`,27],
 tideke:["Tideke Brede","Kapitänin",4],brakel:["Ludolf Brakel",`Ratsherr in ${CAREER_CITY}`,3],alheyd:["Alheyd Steen","Bernsteinhändlerin",29],tamm:["Gebrüder Tamm","Handelshaus Tamm",24],
 grote:["Ortwin Grote","Hauptmann der Wache",31],okke:["Okke Vosswinkel","Pelzhändler aus Nowgorod",8],holt:["Gesa Holt","Meisterin der Werft in Kopenhagen",12],
 ahlers:["Witwe Ahlers","Reederin",6],reimar:["Reimar Flintwater","Eisfahrer aus Oulu",14],westphal:["Hinrik Westphal","Eldermann der Hanse",10],
 abt:["Der Graue Abt","Pirat",28,1],mette:["Mette Swarte","Schmugglerin",35,1]};
// Eigene Gesichter aus img/karriere/f0…f23 (Bögen K1, K2); ohne Eintrag bleibt das Kapitänsgesicht
const CARFK={wessel:0,brakel:1,alheyd:2,tamm:3,grote:4,abt:5,okke:6,holt:7,ahlers:8,reimar:9,westphal:10,mette:11,tideke:12,jost:13,ilsabe:15,claus:21};
for(const k in CARFK)CARF[k][4]=CARFK[k];
// Kapitel 1 bis 22 (Namen) und was man darin gelernt hat (Handbuch, Kapitelende)
const CARKAP=["","Leinen los","Der erste Gewinn","Ein eigenes Haus","Eine kleine Flotte","Wind und Wetter","Kanonen und Klingen","Bürger der Stadt","Werftkunst","Schatten im Hafen","Rat und Würde",
 `Bürgermeister von ${CAREER_CITY}`,"Die Bernsteinküste","Haus gegen Haus","Der Graue Abt","Pelze aus dem Osten","Meisterin Holt","Die Witwe Ahlers","Ratsherr","Eis und Gold","Der Eldermann","Bundesvogt","Mettes Netz"];
const CARLEARN={
 1:["Karte ziehen und zoomen, die ganze See mit −{{| oder Taste M}}.","Das Tempo stellst du oben ein: Pause, 1× zum Steuern, 5× und 50× für lange Fahrten.","{{Roten Punkt antippen segelt hin, doppelt antippen im Zeitraffer. Stadtbild oder Namen antippen geht an Land. Aufs Meer tippen lenkt um|Roten Punkt anklicken segelt hin, Rechtsklick im Zeitraffer. Den Namen einer Stadt anklicken öffnet die Stadt. Aufs Meer klicken lenkt um}}, Anhalten ankert.","Das Stadtbild {{antippen|anklicken}} geht an Land, jedes Gebäude lässt sich öffnen.","Die Geldanzeige öffnet das Kontorbuch mit Flotte, Chronik, Einstellungen und drei Speicherplätzen."],
 3:["Ein Kontor lagert Ware, handelt ohne Schiff und kennt jeden Tag die Preise seiner Stadt.","Umladen schiebt Ware zwischen Schiff und Kontor, ohne Kosten.","Der Verwalter kauft und verkauft nach deinen Anweisungen: Kaufen, Verkaufen oder beides zugleich, jeweils mit Preis und Menge.","Mehr Lager kostet, und mehr Ware braucht mehr Lagerknechte."],
 4:["In der Schenke heuerst du Matrosen und Kapitäne an. Unter der Mindestmannschaft läuft kein Schiff aus.","Kapitäne haben sechs Fähigkeiten mit 0 bis 5 Sternen: Weitsicht, Seemannschaft, Kampf, Handel, Piraterie und Erkundung. In der Schenke steht, was jede bringt.","Die Werft baut neue Schiffe. Bezahlt wird sofort, fertig sind sie nach einigen Tagen.","Eine Route fährt von allein: Häfen, Waren, verkaufen oder ins Kontor bringen.","Ein Konvoi fährt zusammen, so schnell wie das langsamste Schiff. Im Markt handelt er wie ein Schiff."],
 5:["Mit dem Wind bist du schneller. Beim Losschicken steht, ob Rückenwind, Seitenwind oder Gegenwind herrscht.","Jahreszeiten ändern die Preise: Im Herbst ist Ernte, im Winter friert der Norden zu.","Der blaue Kreis zeigt, wie weit ihr Piraten seht, der goldene, wie weit ihr Treibgut erkennt.","Gerüchte in der Schenke verraten Treibgut und Verstecke.","Reparieren macht die Werft, eigenes Holz und Eisen machen es billiger. Stürme und Eis kosten Rumpf."],
 6:["Waffen kauft die Werft nur in Städten mit deinem Kontor. Jede Waffe braucht einen Platz und Laderaum, schwere mehr.","Die Waffenschmiede im Kontor macht Waffen billiger als der Kauf.","Entermesser machen die Mannschaft beim Entern stärker. Ein heiles Schiff wehrt sich kräftig: erst schießen, dann entern.","Ein fremdes Schiff antippen zeigt seine Stärke als Kanonen neben deiner und die Siegchance.","Im Gefecht selbst steuern: Breitseiten links und rechts, Segel, Wind, Inseln und Nebel. Oder schnell kämpfen, fliehen, aufgeben.","Versenken bringt Kopfgeld, Entern bringt das Schiff."],
 7:["Bauen geht nur mit Kontor und genug Ansehen, ein Schiff muss nicht im Hafen liegen.","Betriebe machen aus Zutaten Ware, Häuser bringen Miete, Stiftungen machen die Stadt stärker.","Niedrige Miete bringt Ansehen, hohe Miete bringt Geld.","Im Pfandhaus leihst du Geld oder verleihst es an Bürger, im Badehaus streust du Gerüchte."],
 8:["Güte 100 ist gewöhnlich, mehr ist besser. Die Werft zeigt sie bei jedem Schiff.","Umbau macht aus einem Schiff ein anderes, Meisterwerk veredelt es mit Waren.","Ein Meisterbrief schützt bei einem misslungenen Meisterwerk die Güte."],
 9:["Die Piratenflagge braucht einen Kapitän, Waffen und ein Stück Meer ohne Zeugen.","Wer gesehen wird, bekommt eine Klage. Zahlen oder den Richter schmieren, sonst folgt die Ächtung.","Im Badehaus lässt sich eine Ächtung aufheben, gegen Taler."],
 10:[`Ränge kommen von Vermögen, Ansehen in ${CAREER_CITY} und Zeit im alten Rang.`,"Bürgermeister wird, wer Verdienste und erledigte Aufträge vorweisen kann.","Der Eldermann der Hanse sitzt in der größten Stadt. Das ist das große Ziel."],
 11:["Bürgermeister wird man durch Wahl: Verdienste, Ansehen und erledigte Aufträge zählen. Unter 20 Ansehen wählen dich die Bürger ab.","Als Bürgermeister baust du aus der Stadtkasse Türme und Mauern und feierst Feste. Einzahlen darf jeder.","Ein Griff in die Stadtkasse kann auffliegen, dann ist das Amt weg."],
 12:["Bernstein kommt von der Küste bei Königsberg und Memel, im Westen zahlt man am meisten.","Aus Bernstein und Eisen macht eine Werkstatt Schmuck, die teuerste Ware der See.","Treibgut nach Stürmen sieht man nur ganz nah, Gerüchte und Markierungen helfen."],
 13:["Die Handelshäuser wachsen mit dir. Ihr Vermögen steht im Kontorbuch unter Lage.","Gerüchte im Badehaus schaden dem Ruf der Konkurrenz.","Kredite an Bürger bringen Zinsen und Ansehen in der Stadt."],
 15:["Im Osten gibt es Pelze, dort fehlen Tuch und Werkzeug.","Aus Pelz und Tuch macht ein Betrieb Pelzmäntel, die im Westen viel bringen.","Im Winter zahlen die eisigen Städte für Getreide am meisten."],
 16:["Größere Schiffe entstehen durch Umbau in der Werft.","Meisterwerke heben die Güte: Wachssegel, Doppelrumpf, Zwischendeck, Geschützdeck.","Meisterbriefe schützen bei einem misslungenen Meisterwerk."],
 17:["Kredite an Bürger machen eine Stadt stark und bringen Ansehen.","Ein Bündnis bringt Ansehen, ein Kauf bringt Besitz.","Bürgermeister kannst du in mehreren Städten sein."],
 18:["Stiftungen wie Stadtmauer, Leuchtturm und Spital schützen die Stadt.","Türme baut der Bürgermeister, Stufe um Stufe.","Niedrige Miete bringt auf Dauer viel Ansehen."],
 19:["Schätze treiben bei Eisbergen und Verstecken und sind nur ganz nah zu sehen.","Weitsicht der Kapitäne lässt dich mehr finden.","Lange Routen über die ganze See laufen von allein."],
 20:["Der Eldermann wird in der Hauptstadt gewählt: zwei Ämter, Rang Ratsherr, Ansehen 70 und Verdienste 120 dort.","Aufträge der Hauptstadt zahlen mehr.","Wissen ist eine Waffe: Gerüchte können eine Wahl entscheiden."],
 21:["Bundesvogt ist der höchste Rang, den der Rat ohne Meisterbriefe vergibt.","Eine Flotte, viele Kontore und Betriebe: das Haus steht.","Ohne Verstecke ist die See sicher, aber nicht für lange."],
 22:["Wer kapert, ohne gesehen zu werden, bekommt keine Klage.","In Hamburg fragt keiner, woher die Ware kommt.","Treue und Verrat haben beide ihren Preis."],
 14:["Gerüchte zeigen die Gegend eines Verstecks, sehen musst du es aus der Nähe.","Die Kanonen zeigen beide Seiten, dazu die Siegchance. Ab etwa 60 % wird es machbar.","Eine Orlogkogge entsteht durch Umbau einer Kogge."],
 2:["Kauf, wo eine Ware hergestellt wird, verkauf, wo sie gebraucht wird.","Günstige Waren sind im Markt hervorgehoben. Jedes Fass verschiebt den Preis ein wenig.","Über dem Markt wählst du die Menge: 1, 5, 10 oder alles. Gekauftes gibst du zum selben Preis zurück, solange das Schiff dort liegt.","Warenketten: Städte brauchen Zutaten, sonst wird ihre Ware knapp und teuer.","Aufträge nimmst du persönlich im Rathaus an und lieferst pünktlich. Briefe und Reisende bringen Geld nebenbei.","Im Kontorbuch unter Flotte steht der Gewinn jedes Schiffs."]};
// Vorgeschichte „Der letzte Geleitzug“, Bilder img/geschichte/g01…g20.webp
const CARSTORY=[
 [`${CAREER_CITY}, Frühjahr 1399`,"Am Kai liegt der Seeadler, das Schiff deines Vaters Hinrich Valk. Im Kontor bringt er dir das Rechnen bei. „Und was du versprichst, das hältst du.“",1],
 ["Der letzte Geleitzug","Im Herbst hungert Bergen. Dein Vater verspricht der Hanse, vier Getreideschiffe sicher dorthin zu bringen. Im November siehst du die fünf Segel im Nebel verschwinden.",5],
 ["Graue Segel","In der vierten Nacht hebt ein Mann in Mönchskutte eine Laterne. Auf sein Zeichen greifen die Piraten an. Die Seeleute nennen ihn den Grauen Abt.",8],
 ["Der Seeadler brennt","Dein Vater stellt sich den Piraten in den Weg. Als sein Schiff in Flammen aufgeht, sind die vier anderen schon außer Sicht. Das Getreide erreicht Bergen.",11],
 ["Der Ring mit dem Falken","Ohm Wessel bringt dir den Siegelring deines Vaters zurück. Der Seeadler war nicht versichert. Um die Schulden zu bezahlen, musst du das Kontor verkaufen.",15],
 ["Leinen los","Dir bleiben die kleine Schnigge Möwe, 2.000 Taler und der Kompass deines Vaters. Am Kai wartet Ohm Wessel. „Komm, ich zeig dir, wie man hier sein Glück macht.“",20]];
// Ziele: U Bedienhandlung, N Zähler seit Missionsbeginn (Ort t, Ware g), H Zustand jetzt
const cU=(u,l)=>({u,x:1,l}),cN=(k,t,g,x,l)=>({k,t,g,x,l}),cH=(h,x,l)=>({h,x,l}),
 // A wie N, zählt aber alles seit Beginn der Karriere: Was schon geschafft ist, muss man nicht noch einmal machen
 cA=(k,t,g,x,l)=>({k,t,g,x,l,all:1});
// Zustand jetzt (für Ziele cH und für pre beim Zuschalten)
const carMgr=m=>S.kon.some(k=>k?.mgr?.some(x=>x&&x[0]===m))?1:0;
// Ferne Kontore: mindestens KONFAR Kartenpunkte von der Heimat entfernt (Nachbarstädte wie Rostock oder Bremen zählen nicht)
const KONFAR=450,konFar=t=>Math.hypot(T[t][1]-T[HOME][1],T[t][2]-T[HOME][2])>=KONFAR;
const CARHAT={konfar:()=>kontors().filter(k=>konFar(k.at)).length,rephome:()=>S.rep[HOME],orlog:()=>S.ships.filter(s=>s.k===8).length,overtamm:()=>worth()>(S.houses[3]?.w||0)?1:0,twicetamm:()=>worth()>=2*(S.houses[3]?.w||0)?1:0,rumortowns:()=>T.filter((_,t)=>(S.car?.c["geruecht@"+t]||0)>0).length,konamber:()=>S.kon[9]||S.kon[8]?1:0,mayorhome:()=>mayor(HOME)?1:0,towerhome:()=>S.tow[HOME]?.lv||0,rank:()=>S.rank,kontore:()=>kontors().length,konroute:()=>S.ships.filter(s=>s.route?.stops?.some(x=>x.mode==="kontor")).length,merit:()=>S.merit[HOME]||0,jobshome:()=>S.jobsDone?.[HOME]||0,
 pirstar:()=>Math.max(0,...S.caps.map(c=>c.train?.i===4?3:stars(c,4))),noclaim:()=>S.suits?.length?0:1,noban:()=>T.some((_,t)=>banned(t))?0:1,pm:()=>Math.max(0,...S.ships.map(s=>shipPL(s)[0])),konhome:()=>S.kon[HOME]?1:0,aushang:()=>S.car?.c.aushang?1:0,mgr1:()=>carMgr(1)||carMgr(3),mgr2:()=>carMgr(2)||carMgr(3),mgr3:()=>carMgr(3),
 capboard:()=>S.caps.filter(c=>c.ship!=null).length,knives:()=>Math.max(0,...S.ships.map(s=>s.knives||0)),guns:()=>Math.max(0,...S.ships.map(s=>s.guns||0)),ships:()=>S.ships.length,route:()=>S.ships.filter(s=>s.route).length};
Object.assign(CARHAT,{konost:()=>S.kon[5]||S.kon[3]||S.kon[0]?1:0,konhanse:()=>S.kon[S.hanse]?1:0,rephanse:()=>S.rep[S.hanse],merithanse:()=>Math.floor(S.merit[S.hanse]||0),elder:()=>S.elder?.me?1:0,
 mayors:()=>(S.mayor||[]).length,guete:()=>Math.max(0,...S.ships.map(grade)),g140:()=>S.ships.filter(s=>grade(s)>=140).length,g160:()=>S.ships.filter(s=>grade(s)>=160).length,
 slots:()=>Math.max(0,...S.ships.map(slotMax)),hull:()=>Math.max(0,...S.ships.map(s=>s.up?.hull||0)),see4:()=>Math.max(0,...S.caps.map(c=>stars(c,0))),
 tow2:()=>T.filter((_,t)=>(S.tow[t]?.lv||0)>=2).length,towmax:()=>Math.max(0,...T.map((_,t)=>S.tow[t]?.lv||0)),rep50:()=>S.rep.filter(r=>r>=50).length,rep60:()=>S.rep.filter(r=>r>=60).length,
 biz:()=>sum(kontors().map(k=>sum(k.biz))),biztowns:()=>kontors().filter(k=>sum(k.biz)>0).length,twicehouses:()=>S.houses.every(h=>worth()>h.w)?1:0,gold:()=>Math.floor(S.gold),
 tiptowns:()=>S.car?.proof?3:T.filter((_,t)=>(S.car?.c["tipp0@"+t]||0)+(S.car?.c["tipp1@"+t]||0)>0).length,
 nordroute:()=>S.ships.some(s=>s.route?.stops?.some(x=>x.t===5)&&s.route.stops.some(x=>x.t===22))?1:0});
const kingOk=s=>s.at===S.hanse&&!s.route&&kLv(strength(s))>=10&&grade(s)>=110;CARHAT.koenig=()=>S.ships.filter(kingOk).length;
CARHAT.lap10=()=>lapBest(10);CARHAT.inf=()=>S.inf.length;CARHAT.mono=()=>S.mono?.best||0;
// Konvois: größter Verband, stärkster Verband, meister Laderaum in einem Verband (nur Verbände mit Kapitän vorne)
const carConvs=()=>S.ships.filter(L=>!L.lead&&flock(L).length&&capOf(L)).map(L=>members(L));CARHAT.convn=()=>Math.max(0,...carConvs().map(m=>m.length));CARHAT.convok=()=>carConvs().filter(m=>kLv(fleetStr(m[0]))>=14&&sum(m.map(room))>=800).length;CARHAT.convpow=()=>Math.max(0,...carConvs().map(m=>kLv(fleetStr(m[0]))/2));CARHAT.convroom=()=>Math.max(0,...carConvs().map(m=>sum(m.map(room))));CARHAT.lap15=()=>lapBest(15);
T.forEach((_,t)=>{CARHAT["rep"+t]=()=>S.rep[t];CARHAT["mayor"+t]=()=>mayor(t)?1:0});KINDS.forEach((_,k)=>{CARHAT["typ"+k]=()=>S.ships.filter(s=>s.k===k).length});
// Mission: id, Kapitel, who (Figur aus CARF), Titel, Text, Ziele, Hinweis, Lohn {g Taler, r [Stadt, Ansehen], ship Schiffstyp},
// fix = nicht ablehnbar, opt = Vertiefung (läuft nebenbei, ohne Platz), sel = Element, das golden umrandet wird,
// town = Ring um die Stadt auf der Karte, on = Vorbereitung beim Start, need = erst anbieten, wenn das gilt, pre = im laufenden Spiel schon erfüllt
// Waren, die Stettin nach dem Raubzug braucht: [Ware, Fass]
const RAUB=[[0,40],[1,30],[2,30],[4,25],[6,20],[15,15],[18,20]],RAUBG=RAUB.map(x=>x[0]);
const CAR=[
 {id:"L01",kap:1,who:"wessel",ti:"Ein Blick über die See",fix:1,tx:"Bevor wir irgendwohin fahren: Schau dich um. Die See ist groß, und du solltest wissen, wo was liegt.",go:[cU("ziehen","Karte {{mit dem Finger|mit der Maus}} verschieben")],hi:"{{Mit einem Finger übers Meer ziehen.|Mit gedrückter Maustaste übers Meer ziehen.}}",pay:{g:20}},
 {id:"L02",kap:1,who:"wessel",ti:"Näher heran",fix:1,tx:"Mit alten Augen sieht man nicht weit. Zum Glück hast du junge.",go:[cU("zoomrein","Näher heran"),cU("zoomraus","Wieder weiter weg")],hi:"{{Zwei Finger auseinander und zusammen|Das Mausrad drehen}}, oder + und − oben rechts.",sel:"#zi,#zo",pay:{g:20}},
 {id:"L04",kap:1,who:"wessel",opt:1,ti:"Die ganze See",tx:"Zoome ganz heraus, bis die ganze See vor dir liegt.",go:[cU("weltkarte","Ganze Karte zeigen")],hi:"Mehrmals auf − drücken{{| oder Taste M}}.",sel:"#zo",pay:{g:20}},
 {id:"L05",kap:1,who:"wessel",ti:"Die Zeit in deiner Hand",fix:1,tx:"Auf See vergehen Tage. Oben stellst du ein, wie schnell. Pause zum Nachdenken, 1× zum Steuern, 5× und 50× für lange Fahrten.",go:[cU("tempo0","Pause"),cU("tempo1","1×"),cU("tempo5","5× oder schneller")],hi:"{{Oben die Pause und die Tempoknöpfe.|Oben die Pause und die Tempoknöpfe, dazu die Leertaste und die Tasten 1 bis 3.}}",sel:"#speed",pay:{g:30}},
 {id:"L06",kap:1,who:"wessel",ti:"Die erste Fahrt",tx:"Rostock liegt gleich nebenan. {{Tipp den roten Punkt der Stadt an|Klick den roten Punkt der Stadt an}}, dann segelt die Möwe hin, ganz gemütlich mit 1×.",go:[cA("ankunft",13,null,1,"In Rostock ankommen")],hi:"Den roten Punkt von Rostock {{antippen|anklicken (Linksklick)}}.",town:13,pay:{g:60}},
 {id:"L07",kap:1,who:"wessel",opt:1,ti:"Zeitraffer",tx:"Für lange Wege nimm Schwung: {{Doppelt auf die Stadt tippen|Rechtsklick auf den roten Punkt einer Stadt}}, dann geht es im Zeitraffer hin.",go:[cU("segeln10","Im Zeitraffer lossegeln"),cN("ankunft",null,null,1,"Ankommen")],hi:"{{Doppelt auf eine Stadt tippen.|Rechtsklick auf einen roten Punkt.}}",pay:{g:60}},
 {id:"L08",kap:1,who:"wessel",opt:1,ti:"Kurs ändern",tx:"Unterwegs fällt dir etwas ein? {{Tipp|Klick}} einfach aufs Meer, dann dreht die Möwe sofort. Mit Anhalten ankert sie, wo sie gerade ist.",go:[cU("umlenken","Unterwegs aufs Meer {{tippen|klicken}}"),cU("anhalten","Anhalten")],hi:"Irgendwohin lossegeln, dann aufs Meer {{tippen|klicken}}, dann im Schiffsblatt Anhalten.",pay:{g:40}},
 {id:"L09",kap:1,who:"wessel",ti:"Hinein in die Stadt",tx:`{{Tipp|Klick}} das Stadtbild von ${CAREER_CITY} an, nicht den roten Punkt. Dann gehst du an Land. Jedes Gebäude lässt sich {{antippen|anklicken}}.`,go:[cU("stadtrein","Eine Stadt betreten"),cU("gebaeude","Ein Gebäude öffnen"),cU("stadtraus","Die Stadt verlassen")],hi:"Stadtbild {{antippen|anklicken}}, dann zum Beispiel das Rathaus. Zurück geht es mit dem runden Knopf „Seekarte“{{| oder Esc}}.",town:10,sel:"#tleave",pay:{g:40}},
 {id:"L10",kap:1,who:"grete",ti:"Das Kontorbuch",tx:"Dreißig Jahre habe ich die Bücher deines Vaters geführt. Ein Kaufmann ohne Buch ist ein Fischer mit Taschen. {{Tipp|Klick}} auf dein Geld oben links, dort stehen Rang, Flotte, Aufträge und die Chronik.",go:[cU("buch","Kontorbuch öffnen: auf dein Geld oben links {{tippen|klicken}}"),cU("buch.chronik","Kontorbuch → Chronik öffnen")],hi:"Das Kontorbuch ist die Geldanzeige oben links{{| (oder Taste B)}}. Darin oben den Reiter „Chronik“ wählen.",sel:"#purse",pay:{g:40}},
 {id:"L11",kap:1,who:"grete",opt:1,ti:"Sicher ist sicher",tx:"Bevor du etwas wagst, sichere deinen Stand. Unter Einstellungen gibt es drei Plätze.",go:[cU("sichern","Spielstand sichern")],hi:"Kontorbuch, Reiter ⚙ (Einstellungen), Sichern bei Platz 1.",pay:{g:40}},
 {id:"L11g",kap:1,who:"grete",opt:1,ti:"Was die Glocke meldet",tx:"Die Glocke rechts sammelt alle Nachrichten. Dir ist das zu viel oder zu wenig? Am Zahnrad wählst du selbst, was gemeldet wird.",go:[cU("glocke","Die Glocke öffnen"),cU("glocke.rad","Das Zahnrad in der Glocke öffnen")],hi:"Rechts unter der Schriftrolle sitzt die Glocke. In ihrem Fenster oben rechts ist das Zahnrad: dort schaltest du jedes Thema an oder aus.",sel:"#bell",pay:{g:40}},
 {id:"L12",kap:1,who:"wessel",opt:1,ti:"Deine Flotte",tx:"Unten siehst du deine Schiffe. {{Eins antippen|Ein Klick}} wählt es. Ist es auf See, öffnet {{noch einmal antippen|ein zweiter Klick}} sein Blatt, im Hafen kommst du so zum Markt. Der Knopf Flotte zeigt alle auf einmal.",go:[cU("schiffblatt","Auf See: Blatt der Möwe öffnen"),cU("buch.besitz","Flottenliste öffnen")],hi:"Geht nur, während die Möwe auf See ist: erst lossegeln, dann die Möwe unten in der Leiste (oder auf der Karte) {{antippen|anklicken}}. Danach ☰ Flotte.",pay:{g:40}},
 {id:"L13",kap:2,who:"gesche",ti:"Der erste Einkauf",tx:`Du bist also Hinrichs Kind. Dein Vater hat bei mir immer zuerst nach dem Salz gefragt. ${CAREER_CITY} siedet es selbst, darum ist es hier billig. Kauf zehn Fass.`,go:[cN("kauf",10,3,10,`Salz in ${CAREER_CITY} kaufen`)],hi:`Liegt die Möwe in ${CAREER_CITY}, öffnet der Markt beim {{Antippen|Anklicken}} des roten Punkts. Dort bei Salz kaufen.`,town:10,pay:{g:60}},
 {id:"L13b",kap:2,who:"gesche",ti:"Der Aushang",tx:`Siehst du das Band links an meinem Marktbuch? Dahinter hängen Aushänge: kleine Aufgaben von Leuten aus der Stadt. In der Schenke, im Rathaus und in der Werft gibt es das auch. Wer da nicht hinschaut, verschenkt Geld.`,go:[cH("aushang",1,"Einen Aushang annehmen")],hi:`In ${CAREER_CITY} den Markt öffnen und {{oben|links}} am Buch auf das rote Band mit der Schriftrolle {{tippen|klicken}}. Dann „Annehmen“. Auf der Karte zeigt eine kleine 📜 an der Stadt, wo etwas aushängt.`,town:10,on:"aushang",pay:{g:80}},
 {id:"L16",kap:2,who:"gesche",opt:1,ti:"Zurück zum selben Preis",tx:"Verzählt? Solange die Möwe hier liegt, gibst du Gekauftes zum selben Preis zurück. Das macht nicht jede Marktfrau mit, ich schon.",go:[cN("rueckgabe",null,null,1,"Ware zurückgeben")],hi:"Unter der Warenliste im Markt „zurückgeben“ wählen.",pay:{g:40}},
 {id:"L17",kap:2,who:"gesche",ti:"Wo das Salz fehlt",tx:"Hier ist Salz billig, woanders fehlt es. Finde eine Stadt, die Salz braucht, und verkauf dort zehn Fass mit Gewinn.",go:[cN("verkauf",null,3,10,"Salz verkaufen"),cN("gewinn",null,3,40,"Taler Gewinn mit Salz")],hi:"Schau in die Märkte anderer Städte: Wo Salz teuer ist, wird es gebraucht. Wer Hering salzt, braucht viel davon.",pay:{g:150}},
 {id:"L18",kap:2,who:"gesche",opt:1,ti:"Preise aus der Ferne",tx:"Schau dir den Markt einer Stadt an, in der du gerade nicht bist. Du siehst, was sie herstellt und braucht, mit den Preisen vom letzten Besuch.",go:[cU("fernmarkt","Markt einer fremden Stadt ansehen")],hi:"Das Stadtbild einer anderen Stadt {{antippen|anklicken}} und dort den Markt öffnen.",pay:{g:40}},
 {id:"L19",kap:2,who:"gesche",ti:"Billig hier, teuer dort",tx:"Jetzt allein: Kauf, wo etwas hergestellt wird, und verkauf, wo es gebraucht wird. Dreihundert Taler Gewinn, dann glaub ich, dass du Hinrichs Kind bist.",go:[cN("gewinn",null,null,300,"Taler Gewinn")],hi:`Fisch aus Kopenhagen ist in ${CAREER_CITY} gefragt.`,pay:{g:300}},
 {id:"L20",kap:2,who:"gesche",opt:1,ti:"Die Warenkette",tx:`Die Packer von ${CAREER_CITY} machen aus Fisch und Salz Salzhering. Fehlt der Fisch, steht die Packerei still. Bring Fisch nach ${CAREER_CITY}.`,go:[cA("verkauf",10,2,20,`Fisch in ${CAREER_CITY} verkaufen`)],hi:"Fisch gibt es günstig in Kopenhagen.",pay:{g:250,r:[10,2]}},
 {id:"L21",kap:2,who:"jost",ti:"Ein Aushang",tx:"Im Rathaus hängen Aufträge. Annehmen musst du sie persönlich, also mit einem Schiff im Hafen oder mit einem Kontor. So steht es in der Ordnung.",go:[cN("annahme",null,null,1,"Einen Auftrag annehmen")],hi:`In ${CAREER_CITY} das Rathaus öffnen und einen Auftrag annehmen.`,town:10,on:"lief",pay:{g:60}},
 {id:"L22",kap:2,who:"jost",ti:"Geliefert wie bestellt",tx:"Bring die Ware und liefere im Rathaus der Zielstadt ab. Pünktlich, sonst leidet dein Ruf, und den schreibe ich auf.",go:[cN("auftrag.lief",null,null,1,"Eine Lieferung abgeben")],hi:"Im Kontorbuch unter Lage → Aufträge stehen Ziel und Frist. Zielort öffnet das Rathaus.",pay:{g:200}},
 {id:"L23",kap:2,who:"jost",opt:1,ti:"Briefe und Reisende",tx:"Manche zahlen nur für die Fahrt: ein Brief, ein paar Reisende. Leicht verdient, wenn du ohnehin hinfährst.",go:[cN("auftrag.post",null,null,1,"Brief oder Reisende ans Ziel bringen")],hi:`Im Rathaus von ${CAREER_CITY} liegt ein Brief nach Rostock.`,on:"brief",pay:{g:150}},
 {id:"L24",kap:2,who:"grete",opt:1,ti:"Was hat es gebracht?",tx:"Im Kontorbuch unter Flotte steht, was jedes Schiff diesen Monat eingebracht hat. Fünfhundert sollten es schon sein.",go:[cU("buch.besitz","Flotte im Kontorbuch ansehen"),cH("pm",500,"Taler Gewinn eines Schiffs in diesem Monat")],hi:"Weiter handeln, dann im Kontorbuch den Reiter Flotte öffnen.",pay:{g:300}},
 // Kapitel 3: Ein eigenes Haus
 {id:"L25",kap:3,who:"jost",ti:"Die Schlüssel",tx:"Das Kontor deines Vaters steht leer. Für dreitausend Taler gebe ich dir die Schlüssel zurück. Im Kontor lagerst du Ware, handelst ohne Schiff und kennst jeden Tag die Preise.",go:[cH("konhome",1,`Kontor in ${CAREER_CITY} eröffnen`)],hi:`In ${CAREER_CITY} das Kontor {{antippen|anklicken}} und eröffnen. Es kostet 3.000 Taler.`,town:10,pay:{g:400,r:[10,3]},pre:()=>S.kon[HOME]},
 {id:"L26",kap:3,who:"grete",ti:"Ab ins Lager",tx:"Die Möwe muss nicht alles selbst verkaufen. Leg Ware ins Kontor, dann ist das Schiff frei für die nächste Fahrt. Ich schreibe jedes Fass auf.",go:[cN("umladen",null,null,20,"Fass zwischen Schiff und Kontor umladen")],hi:"Im Markt einer Stadt mit Kontor als Partner „Umladen“ wählen, dann mit den Pfeilen schieben.",pay:{g:60},pre:()=>S.kon.some(k=>k)},
 {id:"L27",kap:3,who:"grete",ti:"Handeln ohne Schiff",tx:"Ist die Möwe unterwegs, handelt das Kontor trotzdem. Wähl im Markt das Kontor als Partner und kauf oder verkauf aus dem Lager.",go:[cN("kontorhandel",null,null,10,"Fass mit dem Kontor gehandelt")],hi:"Im Markt einer Stadt mit Kontor oben „Kontor“ als Partner wählen.",pay:{g:120},pre:()=>S.kon.some(k=>k)},
 {id:"L28",kap:3,who:"grete",ti:"Der Verwalter",tx:"Ein guter Verwalter kauft und verkauft für dich, auch wenn du weit weg bist. Sag ihm bei einer Ware: kaufen bis zu einer Menge. Bei einer anderen: verkaufen ab einem Preis.",go:[cH("mgr2",1,"Anweisung „Kaufen“"),cH("mgr1",1,"Anweisung „Verkaufen“")],hi:"Das Kontor öffnen, der Verwalter steht gleich vorn. Bei einer Ware „Kaufen“ einschalten, bei einer anderen „Verkaufen“, dann Preis und Menge einstellen.",pay:{g:150},pre:()=>carMgr(3)||carMgr(1)&&carMgr(2)},
 {id:"L29",kap:3,who:"grete",opt:1,ti:"Beides zugleich",tx:"Das Schlauste ist beides: Der Verwalter kauft dieselbe Ware, wenn sie billig ist, und verkauft sie wieder, wenn sie teuer ist.",go:[cH("mgr3",1,"„Kaufen“ und „Verkaufen“ bei derselben Ware"),cN("verwalter",null,null,10,"Fass vom Verwalter gehandelt")],hi:"Im Kontor beim Verwalter bei einer Ware „Kaufen“ und „Verkaufen“ einschalten, den Verkaufspreis höher als den Kaufpreis, dann die Zeit laufen lassen.",pay:{g:250},pre:()=>carMgr(3)},
 {id:"L30",kap:3,who:"grete",opt:1,ti:"Mehr Platz",tx:"So ein Lager ist schneller voll, als man denkt. Bau das Lager aus. Aber denk dran: Mehr Ware braucht mehr Lagerknechte.",go:[cN("lagerausbau",null,null,1,"Lager ausbauen")],hi:"Im Kontor „Ausbauen“.",pay:{g:500},pre:()=>S.kon.some(k=>k&&k.cap>300)},
 {id:"L30i",kap:3,who:"grete",opt:1,ti:"Augen und Ohren",tx:"Dein Vater hatte in jedem Hafen einen Jungen, der ihm die Preise schrieb. Für ein paar Taler die Woche. Ohne die weißt du nur, was du selbst gesehen hast.",go:[cH("inf",3,"Informanten in Städten")],hi:"Leg mit einem Schiff in einer Stadt an, in der du kein Kontor hast. Dort im Markt ganz unten oder in der Schenke unter „Dunkle Ecke“ einen Informanten anheuern. In deiner Heimat und wo du ein Kontor hast, brauchst du keinen.",pay:{g:300}},
 // Kapitel 4: Eine kleine Flotte
 {id:"L31",kap:4,who:"ilsabe",ti:"Volle Mannschaft",tx:"In meiner Schenke warten Seeleute auf Heuer. Mehr Leute heißt mehr Kraft beim Entern, aber auch mehr Lohn. Unter der Mindestzahl läuft kein Schiff aus.",go:[cN("matrosen",null,null,3,"Matrosen anheuern")],hi:"In der Schenke das Schiff wählen und Matrosen anheuern.",pay:{g:60},pre:()=>S.t>200},
 {id:"L33",kap:4,who:"ilsabe",opt:1,ti:"Eine Runde am Tresen",tx:"Ein Kapitän hat sechs Fähigkeiten: Weitsicht, Seemannschaft, Kampf, Handel, Piraterie und Erkundung. Mehr Sterne, mehr Wirkung. Was jede bringt, steht in der Schenke hinter dem kleinen „i“ bei den Kapitänen. Und eine Runde am Tresen schadet deinem Ruf nie.",go:[cN("trinken",null,null,1,"Am Tresen eine Runde ausgeben")],hi:"In der Schenke „Am Tresen“.",pay:{g:40}},
 {id:"L34",kap:4,who:"claus",ti:"Ein zweites Schiff",tx:"Eine Kogge trägt mehr als das Doppelte. Ich baue sie dir, aber das dauert. Bezahlt wird gleich, so ist das bei uns.",go:[cN("bestellt",null,null,1,"Ein Schiff bestellen")],hi:"In der Werft ein fertiges Angebot kaufen oder neu bauen lassen.",town:10,pay:{g:300},pre:()=>S.ships.length>=2},
 {id:"L35",kap:4,who:"claus",opt:1,ti:"Stapellauf",tx:"Warte, bis es vom Stapel läuft. Inzwischen fährt die Möwe weiter Geld ein.",go:[cH("ships",2,"Schiffe in der Flotte")],hi:"Den Fortschritt siehst du in der Werft und im Kontorbuch unter Flotte.",pay:{g:400},pre:()=>S.ships.length>=2},
 {id:"L32",kap:4,who:"tideke",ti:"Eine Kapitänin",wait:1,need:()=>S.ships.length>=2,tx:`Die Möwe ist in guten Händen. Aber dein zweites Schiff braucht auch jemanden am Ruder: Ohne Kapitän führt der Maat, und der kann alles nur ein bisschen. Ich sitze in der Schenke von ${CAREER_CITY} und suche ein Schiff. Heuer mich an oder jemand anderen.`,go:[cH("capboard",2,"Schiffe mit Kapitän an Bord")],hi:"In der Schenke auf die Karte eines Kapitäns {{tippen|klicken}}, dann „Anheuern“. Er wartet an Land, bis er ein Schiff bekommt.",town:10,on:"cap",pay:{g:300},pre:()=>S.caps.filter(c=>c.ship!=null).length>=2},
 {id:"L36",kap:4,who:"wessel",ti:"Die feste Route",tx:"Ein Schiff, das immer dieselbe Strecke fährt, braucht dich nicht. Leg zwei Häfen fest, was es dort lädt und ob es verkauft oder ins Kontor bringt.",go:[cH("route",1,"Ein Schiff auf Route"),cN("routenhalt",null,null,2,"Halte auf der Route")],hi:"Im Schiffsblatt den Reiter Route: Häfen und Waren wählen, dann „Route starten“. Eine Route geht nur mit Kapitän, der mindestens 2 Sterne Handel hat. Tideke hat das.",pay:{g:300},pre:()=>S.ships.some(s=>s.route)},
 {id:"L37",kap:4,who:"tideke",ti:"Zusammen segeln",tx:"Zwei Schiffe im selben Hafen können zusammen fahren. Das langsamste gibt das Tempo vor, aber im Kampf stehen alle zusammen.",go:[cN("konvoi",null,null,1,"Einen Konvoi bilden")],hi:"Unten in der Schiffsleiste auf „Konvoi“ tippen.",pay:{g:100},pre:()=>S.ships.some(s=>s.lead)},
 {id:"L38",kap:4,who:"gesche",opt:1,ti:"Ein Lager auf zwei Rümpfen",tx:"Im Markt handelt ein Konvoi wie ein Schiff: Kaufen füllt den, der Platz hat. Spart dir viel Hin und Her.",go:[cN("konvoikauf",null,null,20,"Für den Konvoi einkaufen")],hi:"Im Markt den Konvoi als Partner wählen.",pay:{g:150}},
 {id:"L39",kap:4,who:"tideke",opt:1,ti:"Treffen auf See",tx:"Auch draußen geht das. Steuer ein Schiff dicht an ein anderes, dann erscheint der Knopf zum Anschließen.",go:[cN("seekonvoi",null,null,1,"Auf See einen Konvoi bilden")],hi:"Ein Schiff zum anderen schicken, dann unten auf „Zum Konvoi der … hinzufügen“.",pay:{g:150}},
 {id:"L40",kap:4,who:"tideke",opt:1,ti:"Getrennte Wege",tx:"Ein Schiff ausgliedern oder den ganzen Konvoi auflösen, beides geht im Schiffsblatt.",go:[cN("trennen",null,null,1,"Konvoi trennen")],hi:"Im Schiffsblatt „Konvoi ändern“: beim Schiff den Haken wegnehmen und „Übernehmen“, oder unten „Auflösen“.",pay:{g:100}},
 // Kapitel 5: Wind und Wetter
 {id:"L41",kap:5,who:"wessel",ti:"Rückenwind",tx:"Der Pfeil oben zeigt, wohin der Wind weht. Mit ihm bist du schneller. Beim Losschicken steht dabei: Rückenwind, Seitenwind oder Gegenwind.",go:[cN("rueckenwind",null,null,1,"Mit Rückenwind lossegeln")],hi:"Ein Ziel wählen, bei dem „Rückenwind“ steht. Der Windpfeil ist oben.",sel:"#wind",pay:{g:100},pre:()=>S.t>200},
 {id:"L42",kap:5,who:"wessel",opt:1,ti:"Vier Jahreszeiten",tx:"Im Herbst ist Getreide billig, im Winter sind Pelze teuer, und im Norden friert die See. Im Kontorbuch steht, was gerade gilt.",go:[cN("jahreszeit",null,null,1,"Einen Wechsel der Jahreszeit erleben")],hi:"Kontorbuch, Reiter Lage. Und einfach weiterspielen.",pay:{g:200},pre:()=>S.t>200},
 {id:"L43",kap:5,who:"tideke",ti:"Sichtweite",tx:"{{Tipp|Klick}} dein Schiff draußen auf See an. Der blaue Kreis zeigt, wie weit ihr Piraten seht, der goldene, wie weit ihr Treibgut erkennt. Ein guter Ausguck ist Gold wert.",go:[cU("sichtkreis","Eigenes Schiff auf See {{antippen|anklicken}}")],hi:"Losfahren, dann das Schiff auf dem Meer {{antippen|anklicken}}.",pay:{g:40},pre:()=>S.t>200},
 {id:"L44",kap:5,who:"ilsabe",ti:"Ein Fischer weiß was",tx:"Bei mir sitzt ein alter Fischer. Für sechzig Taler erzählt er, wo etwas treibt. Ungenau, aber meistens stimmt es. Sehen musst du es selbst.",go:[cN("tipp0",null,null,1,"Gerücht über Treibgut kaufen"),cN("treibgut",null,null,1,"Treibgut bergen")],hi:"In der Schenke Gerüchte: Treibgut. Dann die markierte Gegend absuchen, ganz nah heran.",pay:{g:250}},
 {id:"L45",kap:5,who:"claus",ti:"Schrammen",tx:`Jeder Tag auf See nagt am Rumpf. Unter 15 Prozent läuft kein Schiff mehr aus. Lass es reparieren, bei mir in ${CAREER_CITY} ist es am billigsten.`,go:[cN("ausbessern",null,null,1,"Ein Schiff reparieren")],hi:"In der Werft oder im Schiffsblatt auf „Reparieren“ tippen.",pay:{g:150},pre:()=>S.t>300},
 {id:"L45b",kap:5,who:"claus",opt:1,ti:"Werftpause",tx:"Ein Schiff auf Route kommt nicht von allein zu mir. Stell ein, ab wie viel Prozent es in die Werft soll. Dann wartet es, bis es heil ist, und fährt weiter. Spart dir Ärger und ein gesunkenes Schiff.",go:[cN("routenwerft",null,null,1,"Ein Schiff auf Route geht selbst in die Werft")],hi:"Schiffsblatt → Route → eine Stadt aufklappen → unten die Zeile „Preis auto …“ → „Schiffe reparieren“ anhaken. Mit 80 % kommt die Werft schnell an die Reihe.",pay:{g:300}},
 {id:"L46",kap:5,who:"claus",opt:1,ti:"Eigenes Holz",tx:"Die Werft braucht Holz und Eisen. Bringst du es selbst mit, zahlst du weniger.",go:[cN("eigenholz",null,null,1,"Mit eigenem Holz und Eisen reparieren")],hi:"Holz und Eisen kaufen, im Schiff oder im Kontor bereithalten, dann reparieren.",pay:{g:200}},
 {id:"L47",kap:5,who:"wessel",opt:1,ti:"Gewitter",tx:"Gewitter ziehen über die offene See. Darin wird man langsam und nimmt Schaden. Ein Kapitän mit Seemannschaft hält das besser aus. Handelsrouten weichen von selbst aus.",go:[cN("sturm",null,null,1,"Ein Gewitter durchfahren")],hi:"Gewitter siehst du auf der Karte. Meiden oder mutig hindurch.",pay:{g:150}},
 {id:"L48",kap:5,who:"wessel",opt:1,ti:"Eisfahrt",tx:"Bergen, Oulu und Nowgorod liegen im Winter im Eis. Halbe Fahrt, Kratzer am Rumpf, aber dort zahlt man dreißig Prozent mehr. Ich bin in Bergen geboren, ich weiß das.",go:[cN("eis",null,null,1,"Durchs Eis fahren"),cN("eisverkauf",null,null,20,"Fass in einer eisigen Stadt verkaufen")],hi:"Im Winter nach Bergen, Oulu oder Nowgorod. Im Markt steht dort ❄.",pay:{g:500}},
 {id:"L48b",kap:5,who:"wessel",opt:1,on:"sund",ti:"Der Sund",tx:"Zwischen Nordsee und Ostsee liegt der Sund vor Kopenhagen. Wer da durch will, zahlt Zoll auf die Ladung, einen von vierzig Talern. Bürgermeister von Kopenhagen zahlen die Hälfte. Und wer nachts ohne Laterne fährt … davon hab ich nichts gesagt.",go:[cN("sundzoll",null,null,1,"Den Sund mit Ladung passieren (Zoll zahlen oder schmuggeln)")],hi:"Der Sund liegt südöstlich von Kopenhagen. Wer die Ostsee mit der Nordsee verbindet, kommt hindurch. Schmuggeln stellst du am Schiff ein.",pay:{g:200}},
 {id:"L48c",kap:5,who:"gesche",opt:1,ti:"Messezeit",tx:"Fünfmal im Jahr ist irgendwo Messe: Bernstein in Königsberg, Tuch in London, Hering in Kopenhagen, Wein in Köln, Pelze in Nowgorod. Dann zahlen Händler aus aller Welt ein Drittel mehr. Wer klug ist, hortet vorher.",go:[cN("messe",null,null,15,"Fass auf einer Messe verkaufen")],hi:"Die Termine stehen im Kontorbuch unter „Lage“. Dreißig Tage vorher wird jede Messe angekündigt.",pay:{g:400}},
 // Kapitel 6: Kanonen und Klingen
 {id:"L49",kap:6,who:"grote",ti:"Waffenplätze",tx:"Ein Schiff ohne Waffen ist ein Geschenk für jeden Piraten. Jede Waffe braucht einen Platz und Laderaum, schwere mehr. Kaufen kannst du nur, wo du ein Kontor hast.",go:[cN("waffe",null,null,2,"Waffen an Bord bringen")],hi:"In einer Stadt mit Kontor die Werft öffnen, dort bei Waffen auf + {{tippen|klicken}}.",pay:{g:300},pre:()=>CARHAT.guns()>=2},
 {id:"L50",kap:6,who:"claus",opt:1,ti:"Die Waffenschmiede",tx:"Selbst schmieden lassen ist billiger als kaufen. Eisen und Holz kommen aus dem Kontor, was fehlt, kauft der Schmied teurer dazu.",go:[cN("schmiede",null,null,1,"Waffen schmieden lassen"),cN("schmiedefertig",null,null,1,"Lieferung der Schmiede")],hi:"Im Kontor die Waffenschmiede: Stückzahl und Waffe wählen, dann warten.",pay:{g:300}},
 {id:"L51",kap:6,who:"grote",ti:"Entermesser",tx:"Beim Entern zählt ein Mann mit Messer wie anderthalb. Achtzig Taler das Stück, das ist billiger als jeder Sarg.",go:[cH("knives",5,"Entermesser auf einem Schiff")],hi:"In Werft oder Schenke bei Entermesser auf + {{tippen|klicken}}.",pay:{g:400},pre:()=>CARHAT.knives()>=5},
 {id:"L52",kap:6,who:"tideke",ti:"Gefahr lesen",tx:"{{Tipp|Klick}} ein fremdes Schiff an. Die Kanonen zeigen deine Stärke und seine, darunter steht, wie gefährlich es wäre und wie oft du gewinnen würdest.",go:[cU("feindinfo","Ein fremdes Schiff {{antippen|anklicken}}")],hi:"Einen Händler oder Piraten auf der Karte {{antippen|anklicken}}.",pay:{g:40},pre:()=>S.t>300},
 {id:"L53",kap:6,who:"grote",ti:"Lütte Lorenz",tx:`Ein kleiner Pirat treibt sich vor unseren Küsten herum, Lütte Lorenz. Der Rat von ${CAREER_CITY} zahlt Kopfgeld. Nimm den Auftrag und zeig ihm die Breitseite. Steuer selbst, so lernst du es.`,go:[cN("annahme.jagd",null,null,1,"Kopfgeld-Auftrag annehmen"),cN("selbstsieg",null,null,1,"Einen Piraten im selbst gesteuerten Gefecht besiegen")],hi:`Im Rathaus von ${CAREER_CITY} das Kopfgeld annehmen, dann in der Schenke nach Piraten fragen. Sichtungen sind sieben Tage markiert. Im Gefecht: Feuer links und rechts, Segel, Wind beachten.`,town:10,on:"lorenz",pay:{g:500},pre:()=>S.wins>0},
 {id:"L54",kap:6,who:"tideke",opt:1,ti:"Schnell oder weg",tx:"Nicht jedes Gefecht musst du steuern. „Entern“ und „Versenken“ rechnen es aus, „Fliehen“ klappt mit schnellen Schiffen, „Aufgeben“ kostet Ladung. Kalle Klabaster wartet schon.",go:[cN("sieg",null,null,1,"Ein Gefecht gewinnen")],hi:"Im Fenster der Begegnung „Entern“ oder „Versenken“ wählen.",on:"kalle",pay:{g:400}},
 {id:"L55",kap:6,who:"grote",ti:"Entern statt versenken",tx:"Ein versenktes Schiff bringt Kopfgeld. Ein geentertes gehört dir. Wähle „Entern“ und ramm ihn. Dann zählen Leute und Messer. Hein Hammerhai hat ein schönes Schiff.",go:[cN("prise",null,null,1,"Ein Piratenschiff entern")],hi:"Erst schießen: Ein heiles Schiff wehrt sich anderthalbmal so stark. Dann „Entern“ einschalten und rammen. Viele Leute und Entermesser helfen.",on:"prise",pay:{g:600}},
 {id:"L56",kap:6,who:"tideke",opt:1,ti:"Die Beine in die Hand",tx:"Manchmal ist Weglaufen das Klügste. Ein schnelles Schiff entkommt fast immer.",go:[cN("flucht",null,null,1,"Erfolgreich fliehen")],hi:"Im Fenster der Begegnung „Fliehen“.",pay:{g:150}},
 {id:"L57",kap:7,who:"brakel",ti:"Baurecht",tx:"Bauen darfst du nur mit Kontor und wenn der Rat dich kennt. Ansehen kommt von Spenden, einem Bier am Tresen und von Ware, die die Stadt dringend braucht.",go:[cH("rephome",15,`Ansehen in ${CAREER_CITY}`)],hi:"Rathaus → Spenden, Schenke → Tresen, oder knappe Ware billig in den Markt verkaufen.",pay:{g:300},pre:()=>CARHAT.rephome()>=15},
 {id:"L58k",kap:7,opt:1,who:"jost",ti:"Vom Feld zur Werft",tx:"Flachs wird zu Leinen und daraus Segeltuch. Die Imkerei liefert je zehn Honig ein Wachs für Kerzen. Aus Sand und Holz schmilzt die Glashütte Glas. Bring die fertigen Waren zu ihren Abnehmern.",go:[cN("verkauf",null,32,1,"Segeltuch verkaufen"),cN("verkauf",null,34,1,"Kerzen verkaufen"),cN("verkauf",null,36,1,"Glas verkaufen")],hi:"In Kopenhagen gibt es Segeltuch, in Danzig Kerzen und in Oslo Glas. London braucht alle drei.",pay:{g:450}},
 {id:"L58",kap:7,who:"jost",ti:"Ein eigener Betrieb",tx:"Ein Betrieb im Kontor macht jeden Tag aus Zutaten Ware, zum Beispiel eine Heringspackerei aus Fisch und Salz. Er braucht einen freien Bauplatz, und ich trage ihn ins Stadtbuch ein.",go:[cN("betrieb",null,null,1,"Einen Betrieb fertig bauen")],hi:"In der Stadt auf Bauen {{tippen|klicken}} → Rohstoffe oder Handwerk. Auf jeder Karte steht, was der Betrieb pro Woche einbringt.",pay:{g:500},pre:()=>kontors().some(k=>sum(k.biz)>0)},
 {id:"L59",kap:7,who:"gesche",ti:"Die Kette am Laufen halten",tx:"Ein Betrieb ohne Zutaten steht still, und ein stiller Betrieb kostet trotzdem Lohn. Halt die Zutaten im Kontor, am besten mit dem Verwalter.",go:[cN("produziert",null,null,30,"Ware aus eigenen Betrieben")],hi:"Unter Kontor, Betriebe steht, wie viel jeder herstellt und woran es fehlt. Fehlende Zutaten kauft er am Markt, billiger ist es über Schiffe oder den Verwalter.",pay:{g:400}},
 {id:"L60",kap:7,who:"jost",ti:"Das erste Haus",tx:"Eine Kate kostet tausend Taler und bringt jeden Tag Miete. Einziehen tun aber nur Leute, die in der Stadt auch Arbeit finden, etwa in deinen Betrieben.",go:[cN("haus",null,null,1,"Ein Haus fertig bauen")],hi:"In der Stadt auf ein freies Feld mit Plus tippen → Wohnen → Kate.",pay:{g:300},pre:()=>S.homes.some(h=>sum(h)>0)},
 {id:"L61",kap:7,who:"brakel",ti:"Niedrige Miete",tx:"Niedrige Miete macht dich beliebt, und Beliebtheit braucht man für Wahlen und Ränge. Stell sie auf „Niedrig“ und schau eine Woche zu, wie dein Ansehen steigt.",go:[cN("niedrigtag",null,null,7,"Tage mit niedriger Miete")],hi:"Stadt mit deinem Haus → Bauen → ganz unten „Einwohner, Mieten und Wehranlagen“ → Miethöhe „Niedrig“ oder „Sehr niedrig“.",pay:{g:200}},
 {id:"L62",kap:7,who:"tamm",opt:1,ti:"Hohe Miete",tx:"Und jetzt das Gegenteil: „Hoch“ bringt mehr Geld, aber die Leute murren. Merk dir, wann du dir das leisten kannst.",go:[cN("hochmiete",null,null,100,"Taler Miete bei hoher Miete")],hi:"Miethöhe „Hoch“ oder „Sehr hoch“, später wieder zurückstellen.",pay:{g:200}},
 {id:"L63",kap:7,who:"brakel",ti:"Der Brunnen",tx:"Frisches Wasser lässt eine Stadt wachsen. Ein Brunnen ist deine erste Stiftung, und die Stadt vergisst so etwas nicht.",go:[cN("stiftung",null,0,1,"Einen Brunnen stiften")],hi:"In der Stadt auf Bauen → Rubrik Stadt → Brunnen.",pay:{g:1000,r:[HOME,3]},pre:()=>S.found.some(a=>a.includes(0))},
 {id:"L64",kap:7,who:"jost",ti:"Geld leihen",tx:"Im Pfandhaus leihst du dir Geld für eine große Gelegenheit. Zins 0,12 % am Tag, also zahl es bald zurück.",go:[cN("leihen",null,null,1,"Geld im Pfandhaus leihen")],hi:"In der Stadt das Pfandhaus betreten → Geld leihen.",pay:{g:50}},
 {id:"L65",kap:7,who:"jost",ti:"Schuldenfrei",tx:`„Gottlob schuldenfrei“, sagt man in ${CAREER_CITY}. Zahl alles zurück, dann steht dein Name sauber im Buch.`,go:[cN("schuldenfrei",null,null,1,"Alle Schulden tilgen")],hi:"Pfandhaus → alles tilgen.",pay:{g:150},need:()=>!!S.car.done.L64},
 {id:"L66",kap:7,who:"gesche",opt:1,ti:"Geld verleihen",tx:"Bürger brauchen auch Geld. Leih einem, der zuverlässig klingt. Zahlt er nicht, pfändest du oder stundest gegen Aufschlag.",go:[cN("verleihen",null,null,1,"Einem Bürger Geld leihen"),cN("kreditende",null,null,1,"Zurückgezahlt, gepfändet oder gestundet")],hi:"Pfandhaus → einem Bürger Geld geben. Wer als „grundsolide“ gilt, zahlt fast immer.",pay:{g:300}},
 {id:"L67",kap:7,who:"alheyd",ti:"Im Badehaus",tx:"Im Dampf werden mehr Geschäfte gemacht als im Rathaus. Ein Gerücht schadet dem Ruf eines Konkurrenten.",go:[cN("geruecht",null,null,1,"Gerüchte über die Konkurrenz streuen")],hi:"In der Stadt das Badehaus betreten → Gerüchte streuen.",pay:{g:150}},
 {id:"L68",kap:8,who:"claus",ti:"Güte",tx:"Jedes Schiff hat eine Güte: 100 ist gewöhnlich, mehr glänzt, weniger wird ranzig. Die Güte ist die Summe einzelner Verbesserungen: Laderaum, Rumpf, Tempo oder Waffenplätze. Tipp im Angebot einer Werft auf die Güte, dann siehst du, was genau besser ist.",go:[cU("werftangebot","Das Angebot einer Werft ansehen")],hi:"In einer Stadt mit Werft die Werft betreten.",pay:{g:40}},
 {id:"L69",kap:8,who:"claus",ti:"Umbau",tx:"Die Werft baut aus einem Schiff ein anderes: größer, schneller oder wehrhafter, immer mit einem Nachteil. Aus einer Kogge wird zum Beispiel ein Holk.",go:[cN("umbau",null,null,1,"Einen Umbau beginnen")],hi:"Werft → beim Schiff „Umbau“ wählen. Das Schiff liegt dann ein paar Wochen fest.",pay:{g:800}},
 {id:"L70",kap:8,who:"holt",ti:"Meisterwerk",tx:"Ich veredle dein Schiff mit Waren aus dem Laderaum. Nimm beim ersten Mal „Sacht“ oder „Sicher“. Wagnis bringt mehr, kann aber Güte kosten. Komm nach Kopenhagen oder geh zu jeder anderen guten Werft.",go:[cN("meisterwerk",null,null,1,"Ein Meisterwerk fertig (gelungen oder nicht)")],hi:"Werft → Meisterwerk → Rezept und Wagnis wählen. Die Waren müssen an Bord sein.",pay:{g:600}},
 {id:"L71",kap:8,who:"holt",opt:1,ti:"Der Meisterbrief",tx:"Einen Meisterbrief bekommst du von der Zunft für schwere Aufträge. Setz ihn bei einem mutigen Meisterwerk ein: Misslingt es, schützt er die Güte.",go:[cN("brief",null,null,1,"Meisterbrief einsetzen")],hi:"Werft → Meisterwerk → Haken „Meisterbrief einsetzen“.",pay:{g:800}},
 {id:"L72",kap:8,who:"claus",ti:"Ein Schiff verkaufen",tx:"Manchmal ist ein Schiff mehr wert als Geld auf der Bank. Manchmal nicht. Verkauf eins, das du nicht brauchst, zum Beispiel eine Prise. Lehnst du ab, ist das auch in Ordnung.",go:[cN("schiffverkauf",null,null,1,"Ein Schiff verkaufen")],hi:"Werft → Schiff verkaufen (leer und ohne Route).",pay:{g:300}},
 {id:"L73",kap:9,who:"mette",dark:1,ti:"Ein Kapitän mit Vergangenheit",tx:"Die schwarze Flagge hisst nur ein Kapitän mit drei Sternen Piraterie. Schick einen in die Lehre oder heuer einen, der es kann.",go:[cH("pirstar",3,"Sterne Piraterie (Lehre zählt)")],hi:"Schenke → „Deine Kapitäne an Bord“ → bei Piraterie auf „Lernen“ (20 Tage). Oder einen Piraten-Kapitän anheuern.",pay:{g:300},pre:()=>CARHAT.pirstar()>=3},
 {id:"L74",kap:9,who:"mette",dark:1,opt:1,ti:"Die Lehre",tx:"Zwanzig Tage an Land, dann ein Stern mehr. Danach holst du ihn in der Schenke wieder an Bord.",go:[cN("lehrefertig",null,null,1,"Eine Lehre abschließen")],hi:"Wartet der Kapitän an Land, in der Schenke dieser Stadt an Bord holen.",pay:{g:300}},
 {id:"L75",kap:9,who:"mette",dark:1,ti:"Schwarze Flagge",tx:"Hissen geht nur ungesehen: fern von Häfen und anderen Schiffen. Danach weht sie, bis du sie einholst. In einen Hafen kommst du so nicht.",go:[cN("flagge",null,null,1,"Die Piratenflagge hissen")],hi:"Aufs offene Meer fahren, dann im Schiffsblatt „Piratenflagge hissen“.",pay:{g:100}},
 {id:"L76",kap:9,who:"mette",dark:1,ti:"Prise",tx:"Ein Händler, schwer beladen. Entern bringt Schiff und Ladung, versenken nur die Ladung. Wer dich sieht, verklagt dich.",go:[cN("kapern",null,null,1,"Einen Händler überfallen")],hi:"Mit gehisster Flagge einen Händler {{antippen|anklicken}} und angreifen.",pay:{g:300}},
 {id:"L77",kap:9,who:"mette",dark:1,ti:"Vor dem Richter",tx:"Gesehen worden? Dann klagt die nächste Stadt. Zahlen oder den Richter schmieren, das geht nur mit einem Kapitän vor Ort. Gutes Ansehen macht es billiger. Keine Klage? Umso besser.",go:[cH("noclaim",1,"Keine offene Klage")],hi:"Rathaus der klagenden Stadt → Klage bezahlen oder Richter schmieren.",pay:{g:300}},
 {id:"L78",kap:9,who:"mette",dark:1,ti:"Wieder willkommen",tx:"Geächtet heißt: kein Handel, keine Aufträge. Im Badehaus werden Ratsherren vergesslich, gegen Taler. Bist du nirgends geächtet, hast du Glück gehabt.",go:[cH("noban",1,"Nirgends geächtet")],hi:"Badehaus der Stadt → Ratsherren schmieren.",pay:{g:300}},
 {id:"L79",kap:9,who:"mette",dark:1,ti:"Wissen, was man nicht tut",tx:"Mit Waffen und schwarzer Flagge könntest du eine Stadt überfallen. Lies, was das kostet: ein halbes Jahr Ächtung und überall Verachtung. Ich rate ab.",go:[cU("ueberfallinfo","Den Abschnitt „Überfall“ in einer fremden Stadt lesen")],hi:"Mit einem bewaffneten Schiff in einer fremden Stadt auf Bauen → ganz unten „Einwohner, Mieten und Wehranlagen“ → ganz unten „Überfall“.",pay:{g:100}},
 {id:"L79b",kap:9,who:"mette",dark:1,opt:1,ti:"Die dunkle Ecke",tx:"In fast jeder Schenke sitzt einer in der Ecke, der Arbeit hat, über die man nicht redet. Gutes Geld. Fliegt es auf, redet die ganze Küste über dich.",go:[cN("schmutzigfertig",null,null,1,"Einen zwielichtigen Auftrag erledigen")],hi:"Schenke → Dunkle Ecke.",pay:{g:200}},
 {id:"L80",kap:10,who:"brakel",ti:"Die Ränge",tx:`Der Rat achtet auf Vermögen, Ansehen in ${CAREER_CITY} und die Zeit in deinem Rang. Unter „Lage“ siehst du, wie viele Tage noch fehlen. Jeder Rang erlaubt mehr Schiffe, Kontore und größere Schiffe.`,go:[cH("rank",3,"Rang Kaufmann (Stufe 3)")],hi:"Kontorbuch → Lage: der Balken zeigt, was zum nächsten Rang fehlt.",pay:{g:1500},need:()=>S.car.dark!=null,pre:()=>S.rank>=3},
 {id:"L81",kap:10,who:"wessel",ti:"Ein zweites Kontor",tx:"Ein zweites Kontor lohnt sich erst weit weg von zu Hause: Dort verbindet es zwei Märkte, die sonst keiner verbindet. Leg eine Route an, die dort „in Kontor“ ablädt.",go:[cH("konfar",1,"Kontor in einer fernen Stadt"),cH("konroute",1,"Route, die „in Kontor“ ablädt")],hi:"Kontor in einer Stadt eröffnen, die weit weg liegt, etwa Bergen, Danzig, Köln oder Königsberg. Dann im Schiffsblatt eine Route, bei der eine Ware auf „in Kontor“ steht.",pay:{g:1000},pre:()=>CARHAT.konfar()>=1&&CARHAT.konroute()>=1},
 {id:"L82",kap:10,who:"brakel",ti:"Verdienste",tx:"Bürgermeister wird nur, wer viel für die Stadt getan hat: bauen, stiften, knappe Ware liefern, Aufträge erledigen.",go:[cH("merit",60,`Verdienste in ${CAREER_CITY}`),cH("jobshome",2,`Aufträge für ${CAREER_CITY}`)],hi:`Rathaus → Liste unter „Bürgermeister von ${CAREER_CITY}“.`,pay:{g:800},pre:()=>CARHAT.merit()>=60&&CARHAT.jobshome()>=2},
 {id:"L83",kap:10,who:"brakel",ti:"Zur Wahl",tx:"Fünfhundert Taler für den Wahlkampf, dann entscheiden die Bürger in dreißig Tagen. Stimmen kaufen geht. Fliegt es auf, ist alles verloren.",go:[cN("kandidatur",null,null,1,"Zur Wahl antreten")],hi:"Rathaus → Zur Wahl antreten.",pay:{g:500}},
 {id:"L84",kap:10,who:"westphal",ti:"Die Hanse",tx:"In der Hauptstadt der Hanse sitze ich, Hinrik Westphal, als Eldermann. Lies im Rathaus, was man braucht, um mich abzulösen. Das ist dein Ziel für die nächsten Jahre. Dein Vater hätte es auch versucht.",go:[cU("eldermanninfo","Das Rathaus der Hauptstadt öffnen")],hi:"In die größte Stadt fahren und das Rathaus betreten.",pay:{g:3000,ship:1,q:15}},
 {id:"F01",kap:11,who:"brakel",ti:"Gewählt",tx:"Ich trete gegen dich an. Möge der Bessere gewinnen, und möge er die Zünfte nicht kaufen.",go:[cH("mayorhome",1,`Bürgermeister von ${CAREER_CITY}`)],hi:`Rathaus ${CAREER_CITY} → Zur Wahl antreten. Ansehen, Verdienste und Aufträge erhöhen die Chance, niedrige Miete und Spenden helfen.`,pay:{g:2000},need:()=>S.rank>=3,pre:()=>mayor(HOME)},
 {id:"F02",kap:11,who:"brakel",ti:"Der erste Turm",tx:"Ein Bürgermeister ohne Turm ist ein Hirte ohne Hund. Piraten überlegen es sich zweimal, wenn oben einer Wache hält.",go:[cH("towerhome",1,`Turm in ${CAREER_CITY} fertig`)],hi:"Rathaus → Bürgermeister → Türme: einen Platz ausbauen (30 Tage). Zahlt die Stadtkasse, bei Bedarf einzahlen.",pay:{g:3000},need:()=>mayor(HOME)||!!S.car.done.F01,pre:()=>CARHAT.towerhome()>=1},
 {id:"F03",kap:11,who:"gesche",ti:"Ein Fest für alle",tx:"Die Leute wollen dich sehen. Und Bier. Ein Stadtfest bringt Ansehen und neue Bürger.",go:[cN("fest",HOME,null,1,`Ein Stadtfest in ${CAREER_CITY}`)],hi:"Rathaus → Stadtkasse → Stadtfest.",town:HOME,pay:{g:1500,r:[HOME,3]}},
 {id:"F04",kap:11,who:"jost",ti:"Über die alte Grenze",tx:"Die Stadt ist zu eng. Ein ganzes Viertel neuer Bauplätze, und die Zünfte jubeln. Ich zeichne schon die Pläne.",go:[cN("erweitern",HOME,null,1,`${CAREER_CITY} erweitern`)],hi:"In der Stadt auf Bauen → Rubrik Stadt → Stadtmauer. Als Bürgermeister zahlt die Stadtkasse, sonst spendest du den Lohn. Ziegel und Holz kauft die Stadt am Markt, du kannst auch welche spenden.",town:HOME,pay:{g:4000},pre:()=>(S.wide[HOME]||0)>0},
 {id:"F05",kap:11,who:"jost",ti:"Bürgerhäuser",tx:"Wer gut wohnt, bleibt. Zwei Bürgerhäuser am neuen Platz, das sieht man vom Hafen aus.",go:[cN("haus",HOME,1,2,`Bürgerhäuser in ${CAREER_CITY}`)],hi:`In ${CAREER_CITY} auf ein freies Feld mit Plus tippen → Wohnen → Bürgerhaus (ab Krämer).`,town:HOME,pay:{g:2000}},
 {id:"F06",kap:11,who:"wessel",opt:1,ti:"Der Hafenkran",tx:"Mit einem Tretkran löschen die Schiffe doppelt so schnell, und Seeleute kommen von selbst. Als Bürgermeister kostet dich die Stiftung nur die Hälfte.",go:[cN("stiftung",null,1,1,"Einen Hafenkran stiften")],hi:"In der Stadt auf Bauen → Rubrik Stadt → Hafenkran.",pay:{g:2500},pre:()=>S.found.some(a=>a.includes(1))},
 {id:"F07",kap:11,who:"gesche",ti:"Volle Speicher",tx:`Versorg die Stadt so gut, dass keiner murrt. Was ${CAREER_CITY} braucht, steht im Rathaus.`,go:[cN("versorgt",HOME,null,14,"Tage mit Versorgung ab 80 %")],hi:"Rathaus → Versorgung: die „Braucht“-Liste. Lass den Verwalter im Kontor diese Waren kaufen oder bring sie her.",pay:{g:3000}},
 {id:"F08",kap:11,who:"brakel",ti:"Die volle Kasse",tx:"Die Stadtkasse ist voller als je. Manche Bürgermeister nehmen sich da etwas. Ich sage nichts. Noch nicht. Was machst du?",go:[],choice:[["Ehrlich bleiben","F08a"],["Zugreifen","F08b"]],hi:"Entscheide dich. Beides hat Folgen.",pay:{},need:()=>mayor(HOME)||!!S.car.done.F01},
 {id:"F08a",kap:11,who:"brakel",branch:1,ti:"Ehrlich bleiben",tx:"Gut. Dann bleib ein Jahr im Amt und lass die Finger von der Kasse. Ich schaue genau hin.",go:[cN("jahreszeit",null,null,4,"Ein Jahr Zeit"),cH("mayorhome",1,"Dann noch Bürgermeister")],fail:"kasse",hi:"Einfach im Amt bleiben. Ein Griff in die Kasse, und die Aufgabe ist gescheitert.",pay:{g:3000,r:[HOME,8]}},
 {id:"F08b",kap:11,who:"brakel",branch:1,ti:"Zugreifen",tx:"So ist das also. Dann greif zu, aber lass dich nicht erwischen. Fliegt es auf, kenne ich dich nicht.",go:[cN("kasse",HOME,null,1,"Aus der Stadtkasse nehmen"),cH("mayorhome",1,"Danach noch Bürgermeister")],hi:"Rathaus → Stadtkasse → Griff in die Stadtkasse. Einer von vier Griffen fliegt auf.",pay:{r:[HOME,-3]}},
 {id:"F09",kap:11,who:"jost",ti:"Arbeit des Rats",tx:"Drei Aufträge aus dem eigenen Rathaus, damit keiner sagt, du kümmerst dich nur um die Fremde.",go:[cN("auftrag",HOME,null,3,`Aufträge aus ${CAREER_CITY} erfüllt`)],hi:`Rathaus ${CAREER_CITY} → Aufträge annehmen und erfüllen.`,town:HOME,pay:{g:2000}},
 {id:"F10",kap:11,who:"brakel",ti:"Die Stütze der Stadt",tx:"Ich habe mich geirrt. Du bist ein guter Bürgermeister. Ich stehe hinter dir.",go:[cH("merit",120,`Verdienste in ${CAREER_CITY}`)],hi:"Bauen, stiften, knappe Ware liefern und Aufträge erledigen bringt Verdienste.",pay:{g:3000,r:[HOME,5]},pre:()=>CARHAT.merit()>=120},
 {id:"F11",kap:12,who:"alheyd",ti:"Gold des Meeres",tx:"Bernstein ist versteinerte Sonne, sagt man bei uns. Ich sage: Er ist Geld. Komm nach Königsberg und kauf, solange er billig ist.",go:[cN("kauf",9,7,30,"Bernstein in Königsberg kaufen")],hi:"In Königsberg im Markt Bernstein kaufen.",town:9,pay:{g:1000},need:()=>S.rank>=3},
 {id:"F12",kap:12,who:"alheyd",ti:"Weit nach Westen",tx:"In London zahlen sie für Bernstein, was du dir nicht vorstellen kannst. Der Weg ist lang, die Rechnung geht trotzdem auf.",go:[cN("verkauf",22,7,30,"Bernstein in London verkaufen")],hi:"Mit Bernstein nach London segeln und dort verkaufen.",town:22,pay:{g:2000}},
 {id:"F13",kap:12,who:"alheyd",ti:"Ein Kontor an der Küste",tx:"Wer jedes Mal herkommt, um zu kaufen, kommt zu spät. Ein Kontor in Königsberg oder Memel kauft für dich, wenn der Preis stimmt.",go:[cH("konamber",1,"Kontor in Königsberg oder Memel")],hi:"In Königsberg oder Memel ein Kontor eröffnen, dann den Verwalter Bernstein kaufen lassen.",pay:{g:2000},pre:()=>CARHAT.konamber()>=1},
 {id:"F14",kap:12,who:"alheyd",ti:"Die Dreherei",tx:"Lass die Leute für dich sammeln. Eine Bernsteindreherei im Kontor liefert jeden Tag.",go:[cN("betrieb",null,7,1,"Bernsteindreherei bauen")],hi:"In Memel oder Königsberg mit eigenem Kontor auf Bauen → Handwerk oder Rohstoffe → Bernsteindreherei.",pay:{g:3000},pre:()=>kontors().some(k=>k.biz[7]>0)},
 {id:"F15",kap:12,who:"alheyd",ti:"Schmuck für die Fürstin",tx:"Bernstein und ein wenig Eisen für die Fassung, und aus einem Fass wird ein Vermögen.",go:[cN("betrieb",null,28,1,"Schmuckwerkstatt bauen"),cN("produziert",null,28,20,"Schmuck herstellen")],hi:"Schmuckwerkstatt im Kontor (Königsberg oder Memel). Bernstein und Eisen im Kontor halten.",pay:{g:4000}},
 {id:"F16",kap:12,who:"alheyd",ti:"Eisen, schnell",tx:"Meine Goldschmiede stehen still. Bring mir zwanzig Eisen nach Königsberg, in dreißig Tagen.",go:[cN("verkauf",9,5,20,"Eisen in Königsberg verkaufen")],hi:"Eisen gibt es billig in den Erzstädten. Schnell hin und nach Königsberg.",town:9,frist:30,pay:{g:2500,r:[9,5]}},
 {id:"F17",kap:12,who:"wessel",opt:1,ti:"Nach dem Sturm",tx:"Nach jedem großen Sturm liegt Bernstein am Strand. Vor Memel treibt gerade welcher, die Fischer sind schon unterwegs. Beeil dich.",go:[cN("treibgut",null,7,1,"Bernstein-Treibgut bergen")],hi:"Die Gegend vor Memel ist auf der Karte markiert. Langsam drüberfahren, Treibgut sieht man nur ganz nah.",town:8,on:"amber",pay:{g:2000}},
 {id:"F18",kap:12,who:"alheyd",ti:"Die Fälscher",tx:"Familie Grotkop verkauft gefärbtes Harz als Bernstein. Ich habe Beweise. Was machen wir?",go:[],choice:[["Melden","F18a"],["Schweigen","F18b"]],hi:"Entscheide dich.",pay:{}},
 {id:"F18a",kap:12,who:"alheyd",branch:1,ti:"Melden",tx:"Dann zum Rat von Königsberg. Leg ihnen die Beweise auf den Tisch.",go:[cU("rathaus9","Im Rathaus von Königsberg melden")],hi:"In Königsberg das Rathaus betreten.",town:9,pay:{g:2000,r:[9,10],house:[1,.8]}},
 {id:"F18b",kap:12,who:"alheyd",branch:1,ti:"Schweigen",tx:"Die Grotkops schicken dir einen Beutel Taler. Ich hoffe, du schläfst gut. In Königsberg wird man das nicht vergessen.",go:[],hi:"Nichts weiter zu tun.",pay:{g:3000,r:[9,-5]}},
 {id:"F19",kap:12,who:"alheyd",ti:"Für die reichen Häuser",tx:"Die reichen Städte tragen Schmuck wie andere Leute Mützen. Verkauf ihnen welchen, London zahlt am besten.",go:[cN("verkauf",null,28,40,"Schmuck verkaufen")],hi:"Schmuck aus der Werkstatt in reiche Städte bringen.",pay:{g:5000}},
 {id:"F20",kap:12,who:"alheyd",ti:"Großkaufmann",tx:"Jetzt bist du wer. Mein Bruder Jasper kann rechnen wie kein anderer, er sucht ein Schiff. Vorher will er aber sehen, dass du Großkaufmann bist.",go:[cH("rank",4,"Rang Großkaufmann (Stufe 4)")],hi:"Kontorbuch → Lage: der Balken zeigt, was zum nächsten Rang fehlt.",pay:{g:5000,r:[9,5]},pre:()=>S.rank>=4},
 {id:"F20e",kap:12,who:"jost",opt:1,post:15,on:"erbe",endf:"erbeAus",payx:"das Kontor in Ribe, Inhalt unbekannt",ti:"Das Erbe",tx:"Hennig Ohlsen aus Ribe hat dir sein Kontor vermacht. Niemand weiß, was in den Speichern liegt. Vielleicht nur Ratten, vielleicht ein Vermögen. Erst müssen seine Gläubiger ihre Ware bekommen.",go:[cN("abgabe",9,15,20,"Werkzeug in Königsberg abgeben"),cN("abgabe",21,6,30,"Tuch in Köln abgeben"),cN("abgabe",2,13,30,"Wein in Stockholm abgeben")],hi:"Die Ware im Rathaus der jeweiligen Stadt abgeben (Schiff im Hafen oder Kontor). Das Erbe ist ein Glücksspiel, aber meist lohnt es sich sehr.",pay:{}},
 {id:"F21",kap:13,who:"tamm",ti:"Die Herausforderung",tx:`Ein Krämerkind aus ${CAREER_CITY} will uns überholen? Wir lachen! Zeig erst mal, dass du mehr hast als wir.`,go:[cH("overtamm",1,"Vermögen größer als das der Gebrüder Tamm")],hi:"Kontorbuch → Lage: dort stehen die reichsten Häuser.",pay:{g:3000},need:()=>S.rank>=3,pre:()=>CARHAT.overtamm()>=1},
 {id:"F22",kap:13,who:"brakel",ti:"Preiskampf",tx:"Die Tamms drücken überall die Preise, damit deine Ware nichts mehr bringt. Halt dagegen: Verkauf in zwanzig Tagen hundertfünfzig Fässer, egal wo.",go:[cN("verkauf",null,null,150,"Fässer verkaufen")],hi:"Mehrere Schiffe, Routen und der Verwalter zählen alle mit.",frist:20,pay:{g:3000}},
 {id:"F23",kap:13,who:"alheyd",ti:"Wettfahrt",tx:"Ein Tamm-Schiff läuft mit Wein nach Stockholm aus. Bist du vorher da und verkaufst, sitzt er auf seiner Ladung. Du hast fünfundzwanzig Tage.",go:[cN("verkauf",2,13,30,"Wein in Stockholm verkaufen")],hi:"Wein kaufen, wo er billig ist, und schnell nach Stockholm.",town:2,frist:25,pay:{g:4000}},
 {id:"F24",kap:13,who:"jost",ti:"Schuldscheine",tx:"Die Tamms leihen den Leuten in Rostock Geld zu Wucherzinsen. Leih du ihnen billiger, dann kennt man dort deinen Namen.",go:[cN("verleihen",13,null,3,"Bürgern in Rostock Geld leihen")],hi:"Pfandhaus in Rostock: drei Bürgern Geld leihen.",town:13,pay:{g:2000,r:[13,5]}},
 {id:"F25",kap:13,who:"gesche",ti:"Der Hafenmeister",tx:"In Rostock reden sie plötzlich schlecht über dich. Wer da wohl dahintersteckt? Halte im Badehaus dagegen.",go:[cN("geruecht",13,null,2,"Gerüchte in Rostock streuen")],hi:"Badehaus in Rostock → Gerüchte streuen, zweimal.",town:13,pay:{g:2500}},
 {id:"F26",kap:13,who:"wessel",opt:1,ti:"Ein Wort hier, ein Wort da",tx:"Die Tamms reden schlecht über dich. Streue in drei Städten Gerüchte über die Konkurrenz.",go:[cH("rumortowns",3,"Städte mit deinen Gerüchten")],hi:"In drei verschiedenen Badehäusern Gerüchte streuen.",pay:{g:3000}},
 {id:"F27",kap:13,who:"tamm",ti:"Fehde oder Frieden",tx:"Jetzt bieten sie dir die Hand. Oder ist es eine Faust? Die Tamms wollen eine Antwort.",go:[],choice:[["Fehde","F28a"],["Frieden","F28b"]],hi:"Entscheide dich: Kaperkrieg auf See oder ein Vertrag über den Weinhandel.",pay:{}},
 {id:"F28a",kap:13,who:"tamm",branch:1,ti:"Kaperkrieg",tx:"Dann eben auf See. Drei ihrer Schiffe, und am Ende keine offene Klage.",go:[cN("hausbeute",3,null,3,"Schiffe der Gebrüder Tamm versenken oder kapern"),cH("noclaim",1,"Keine offene Klage")],hi:"Die Schiffe der Tamms sind auf der Karte rot umrandet. Piratenflagge hissen, stellen, danach Klagen bezahlen oder den Richter schmieren.",pay:{g:8000,house:[3,.7]}},
 {id:"F28b",kap:13,who:"tamm",branch:1,ti:"Der Vertrag",tx:"Wir teilen den Weinhandel. Du fährst, wir kaufen. Sechsmal mit einer Route nach Rostock, dann gilt der Vertrag.",go:[cN("routenhalt",13,null,6,"Routenhalte in Rostock")],hi:"Im Schiffsblatt eine Route mit Halt in Rostock anlegen.",town:13,pay:{g:6000,r:[13,5]}},
 {id:"F29",kap:13,who:"tamm",ti:"Doppelt so reich",tx:"„Wie konnte das passieren?“, fragen die Tamms. Noch ist es nicht so weit. Werde doppelt so reich wie sie.",go:[cH("twicetamm",1,"Doppeltes Vermögen der Tamms")],hi:"Kontorbuch → Lage: dort steht das Vermögen der Häuser.",pay:{g:6000},pre:()=>CARHAT.twicetamm()>=1},
 {id:"F30",kap:13,who:"wessel",ti:"Vier Kontore",tx:"Dein Vater hatte nie mehr als eins. Er wäre stolz.",go:[cH("kontore",4,"Kontore")],hi:"Mit jedem Rang darfst du mehr Kontore führen.",pay:{g:4000},pre:()=>CARHAT.kontore()>=4},
 {id:"F30w",kap:13,who:"tamm",opt:1,on:"wette",frist:40,lose:1,ti:"Die Wettfahrt",tx:`Wir wetten dreitausend Taler: Wer zuerst dreißig Fass Pelze aus Nowgorod in ${CAREER_CITY} verkauft, gewinnt. Unsere Schnigge ist schon unterwegs. Vierzig Tage, dann sind wir da.`,go:[cN("verkauf",10,14,30,`Pelze in ${CAREER_CITY} verkaufen`)],hi:"Nowgorod liegt ganz im Osten. Schnelles Schiff, leer hin, Wind beachten, im Winter wird es im Eis langsam. Kauf die Pelze in Nowgorod, nicht unterwegs teurer.",pay:{g:3000,r:[10,4]}},
 {id:"F30m",kap:13,who:"tamm",opt:1,on:"mono",ti:"Das Monopol",tx:"Köln lebt vom Wein. Wenn du fast allen Wein dort aufkaufst und hältst, bestimmst du den Preis. Zwanzig Tage lang. Die Leute werden dich hassen, aber du wirst reich.",go:[cH("mono",20,"Tage lang den Wein in Köln beherrschen")],hi:"Ein Tag zählt, wenn Kölns Weinlager unter einem Fünftel liegt und du mindestens 120 Fass hast (Schiffe und Kontore). Die Stadt füllt nach, also immer weiter aufkaufen, am besten mit Kontor und Verwalter. Jeder Tag kostet Ansehen in Köln. Danach teuer verkaufen.",pay:{g:6000}},
 {id:"F31",kap:14,who:"grote",ti:"Ein Mönch mit Kanonen",tx:"Ein Pirat in einer Kutte, betet vor jedem Entern. Der Graue Abt. Finde heraus, wo er sich verkriecht. In den Schenken hört man so etwas.",go:[cN("tipp1",null,null,1,"Ein Gerücht über ein Versteck kaufen")],hi:"Schenke → Dunkle Ecke → Gerücht über ein Piratenversteck kaufen.",pay:{g:1000},need:()=>S.rank>=3},
 {id:"F32",kap:14,who:"grote",ti:"Spurensuche",tx:"Das Gerücht zeigt nur die Gegend. Fahr nah heran, ein Versteck sieht man erst aus der Nähe.",go:[cN("versteckgefunden",null,null,1,"Ein Versteck entdecken")],hi:"Mehr Gerüchte aus anderen Schenken machen das Suchgebiet kleiner. Dann hinfahren und dicht an der Küste entlang suchen.",pay:{g:2000}},
 {id:"F33",kap:14,who:"grote",ti:"Im Geleit nach Danzig",tx:"Die Kaufleute von Danzig trauen sich nicht mehr hinaus. Bring Ware im Geleit, damit sie sehen, dass es geht.",go:[cN("konvoi",null,null,1,"Einen Konvoi bilden"),cN("verkauf",11,null,100,"Fässer in Danzig verkaufen")],hi:"Zwei Schiffe im selben Hafen: unten in der Schiffsleiste auf „Konvoi“ tippen, dann zusammen nach Danzig.",town:11,pay:{g:3000,r:[11,5]}},
 {id:"F34",kap:14,who:"claus",ti:"Ein echtes Kriegsschiff",tx:"Eine Kogge mit Kanonen ist noch kein Kriegsschiff. Ich bau dir eine Orlogkogge um: dicker Rumpf, viele Waffenplätze.",go:[cH("orlog",1,"Orlogkogge in der Flotte")],hi:"Werft → bei einer Kogge „Umbau“ zur Orlogkogge (ab Kaufmann).",pay:{g:3000},pre:()=>CARHAT.orlog()>=1},
 {id:"F35",kap:14,who:"grote",ti:"Das erste Versteck",tx:"Heb ein Versteck aus. Irgendeins. Der Abt soll merken, dass jemand kommt.",go:[cN("versteck",null,null,1,"Ein Versteck ausheben")],hi:"Ein gefundenes Versteck mit vier bis fünf guten Schiffen im Konvoi angreifen. Vorher Kanonen und Siegchance lesen.",pay:{g:5000}},
 {id:"F36",kap:14,who:"grote",ti:"Die Kutte im Nebel",tx:"Er ist wieder gesehen worden. Der Graue Abt selbst, mit seinem Schiff. Stell ihn.",go:[cN("abt",null,null,1,"Den Grauen Abt besiegen")],hi:"Er kreuzt auf offener See. Mit Orlogkogge und Kapitän mit Kampfsternen hast du die besten Karten.",on:"abt",pay:{g:4000,j:1}},
 {id:"F37",kap:14,who:"tideke",opt:1,ti:"Kopfgeldjagd",tx:"Jeder Pirat, der sinkt, ist ein Bote weniger für ihn.",go:[cN("sieg",null,null,5,"Gefechte gewinnen")],hi:"Kopfgeld-Aufträge im Rathaus oder Piraten auf See.",pay:{g:5000}},
 {id:"F38",kap:14,who:"grote",ti:"Der Nebelschlund",tx:"Sein Hauptversteck. Stark bewacht. Ich hab es auf deiner Karte markiert. Komm nicht allein.",go:[cN("nebelschlund",null,null,1,"Den Nebelschlund ausheben")],hi:"Konvoi mit starken Schiffen. Vor dem Angriff Kanonen und Siegchance lesen, ab etwa 60 % wird es machbar.",on:"schlund",pay:{g:10000,r:[11,10],j:2}},
 {id:"F39",kap:14,who:"grote",ti:"Gnade oder Galgen",tx:"Wir haben ihn. Er sagt, er war Seemann, bevor er Mönch war, und Mönch, bevor er Pirat wurde. Er bittet um Gnade. Du entscheidest.",go:[],choice:[["Galgen","F39a"],["Gnade","F39b"]],hi:"Entscheide dich.",pay:{}},
 {id:"F39a",kap:14,who:"grote",branch:1,ti:"Der Galgen",tx:"So sei es. Die ganze Küste wird davon hören.",go:[],hi:"Nichts weiter zu tun.",pay:{g:5000,rall:5}},
 {id:"F39b",kap:14,who:"abt",branch:1,ti:"Die Gnade",tx:"„Du bist ein seltsamer Kaufmann.“ Der Abt verrät dir zum Dank jedes Versteck, das er kennt. Auf deiner Karte ist alles markiert.",go:[],hi:"Nichts weiter zu tun.",on:"verrat",pay:{g:2000}},
 {id:"F40",kap:14,who:"wessel",ti:"Ruhe auf See",tx:"Seit Wochen kein Überfall. Die Fischer singen wieder. Halte es eine Jahreszeit lang so.",go:[cN("jahreszeit",null,null,1,"Eine Jahreszeit")],fail:"ueberfall",hi:"Lange Routen meiden, wo Piraten kreuzen, oder mit starkem Geleit fahren. Wird ein Schiff überfallen, ist die Aufgabe gescheitert.",pay:{g:6000}},
 {id:"F40r",kap:14,who:"brakel",opt:1,on:"raub",ti:"Nach dem Raubzug",tx:"Der Graue Abt hat Stettin überfallen. Kein Korn, kein Holz, kein Werkzeug, nichts. Der Rat von Stettin bittet alle Häuser um Hilfe. Was du hinbringst, verkaufst du dort teuer, und die Leute vergessen das nie.",go:RAUB.map(([g,n])=>cN("verkauf",12,g,n,G[g][0]+" in Stettin verkaufen")),hi:`Stettin liegt gleich östlich von ${CAREER_CITY}. Getreide und Holz gibt es in Danzig, Fisch in Kopenhagen, Werkzeug und Tuch weiter weg. Ein Konvoi trägt mehr auf einmal.`,pay:{g:3000,r:[12,15]}},
 // Kapitel 15: Pelze aus dem Osten (Okke Vosswinkel, Nowgorod)
 {id:"F41",kap:15,who:"okke",ti:"Der lange Weg",tx:"Nowgorod liegt am Ende der Welt. Am Ende der Welt gibt es die besten Pelze. Komm mich besuchen.",go:[cN("ankunft",5,null,1,"In Nowgorod anlegen")],hi:"Nowgorod liegt ganz im Osten, im Winter friert der Weg zu.",town:5,pay:{g:1500},need:()=>S.rank>=3},
 {id:"F42",kap:15,who:"okke",ti:"Was der Osten braucht",tx:"Tuch und Werkzeug, Freund. Davon haben wir nie genug.",go:[cN("verkauf",5,6,40,"Tuch in Nowgorod verkaufen"),cN("verkauf",5,15,20,"Werkzeug in Nowgorod verkaufen")],hi:"Tuch kommt aus dem Westen, Werkzeug aus Städten mit Eisen und Holz.",town:5,pay:{g:3000,r:[5,4]}},
 {id:"F43",kap:15,who:"okke",ti:"Pelze für den Westen",tx:"In Köln frieren sie in Seide. Bring ihnen Pelz.",go:[cN("verkauf",21,14,50,"Pelze in Köln verkaufen")],hi:"Pelze in Nowgorod oder Oulu kaufen, den Rhein hinauf nach Köln.",town:21,pay:{g:4000}},
 {id:"F44",kap:15,who:"okke",ti:"Ein Kontor im Eis",tx:"Ein Kontor hier im Osten, und du bekommst die Pelze, bevor sie jemand anders sieht.",go:[cH("konost",1,"Kontor in Nowgorod, Oulu oder Bergen")],hi:"Kontor eröffnen geht im Kontor-Gebäude der Stadt.",pay:{g:3000},pre:()=>CARHAT.konost()>=1},
 {id:"F45",kap:15,who:"okke",opt:1,ti:"Die Kürschnerei",tx:"Pelz und Tuch, und daraus Mäntel, für die Fürsten zahlen.",go:[cN("produziert",null,26,15,"Pelzmäntel herstellen")],hi:"Ein Betrieb für Pelzmäntel braucht Pelze und Tuch im Kontor.",pay:{g:6000}},
 {id:"F46",kap:15,who:"okke",ti:"Winterfahrt",tx:"Im Winter hungert Oulu. Wer dann Getreide bringt, ist ein Heiliger. Und reich.",go:[cN("winter",3,0,100,"Im Winter Getreide in Oulu verkaufen")],hi:"Im Herbst Getreide laden, im Winter durchs Eis. Im Konvoi ist es sicherer.",town:3,pay:{g:5000,r:[3,8]}},
 {id:"F47",kap:15,who:"reimar",opt:1,ti:"Ein Rumpf fürs Eis",tx:"Das Eis frisst Planken. Lass dir eine zweite Haut geben.",go:[cH("hull",10,"Rumpf-Veredelung 10 an einem Schiff")],hi:"Werft → Meisterwerk → Doppelrumpf.",pay:{g:3000},pre:()=>CARHAT.hull()>=10},
 {id:"F48",kap:15,who:"okke",ti:"Okkes Tochter",tx:`Meine Tochter will nach ${CAREER_CITY}, lernen. Bring sie sicher hin. Der Auftrag liegt im Rathaus von Nowgorod.`,go:[cN("auftrag.okke",null,null,1,`Okkes Tochter nach ${CAREER_CITY} bringen`)],hi:"Im Rathaus von Nowgorod den Reisenden-Auftrag annehmen, mit einem Schiff im Hafen.",on:"okke",town:5,pay:{g:2000,r:[5,5]}},
 {id:"F49",kap:15,who:"okke",ti:"Mäntel für den Hof",tx:"In London wird geheiratet. Wer jetzt Mäntel hat, bestimmt den Preis.",go:[cN("verkauf",22,26,30,"Pelzmäntel in London verkaufen")],hi:"Pelzmäntel selbst herstellen oder im Osten kaufen.",town:22,pay:{g:8000}},
 {id:"F50",kap:15,who:"okke",ti:"Pelzkönig",tx:"Man nennt dich in Nowgorod schon den Pelzkönig. Zeig, dass es stimmt.",go:[cN("verkauf",null,14,200,"Pelze verkaufen"),cN("verkauf",null,26,60,"Pelzmäntel verkaufen")],hi:"Eine Route mit Pelzen von Osten nach Westen hilft.",pay:{g:10000,r:[5,10]}},
 {id:"F48s",kap:15,who:"okke",opt:1,ti:"Der Spekulant",tx:"Im Sommer wirft man mir Pelze hinterher, im Winter zahlen sie jeden Preis. Kauf jetzt, lager ein, verkauf, wenn es friert. Dreitausend Taler Gewinn, dann bist du ein Händler.",go:[cN("wintergewinn",null,14,3000,"Taler Gewinn mit Pelzen im Winter")],hi:"Pelze kaufen, wenn sie billig sind, und im Kontor lagern. Im Winter verkaufen. Gewinn heißt Verkauf minus Einkauf.",pay:{g:2000}},
 {id:"F48t",kap:15,who:"gesche",opt:1,ti:"Messegewinn",tx:"Auf der Messe zahlt man ein Drittel mehr. Wer vorher klug einkauft, macht da sein Jahr.",go:[cN("messegewinn",null,null,5000,"Taler Gewinn auf Messen")],hi:"Termine stehen unter „Lage“. Ware vorher kaufen, wo sie hergestellt wird.",pay:{g:2500}},
 // Kapitel 16: Meisterin Holt (Werft Kopenhagen)
 {id:"F51",kap:16,who:"holt",ti:"Ein Holk",tx:"Ein Holk schluckt Fracht wie ein Wal. Ich baue dir einen, oder du baust um.",go:[cH("typ2",1,"Ein Holk in der Flotte")],hi:"Werft: Umbau einer Kogge zum Holk.",pay:{g:2000},pre:()=>CARHAT.typ2()>=1},
 {id:"F52",kap:16,who:"holt",ti:"Güte 120",tx:"Ein gutes Schiff erkennt man am Glanz.",go:[cH("guete",120,"Ein Schiff mit Güte 120")],hi:"Meisterwerke und gute Werften heben die Güte.",pay:{g:3000},pre:()=>CARHAT.guete()>=120},
 {id:"F53",kap:16,who:"holt",ti:"Wachssegel",tx:"Segeltuch mit Wachs, und kein Hauch geht verloren.",go:[cN("meisterwerk",null,0,1,"Meisterwerk Wachssegel")],hi:"Werft → Meisterwerk → Wachssegel. Segeltuch und Wachs an Bord.",pay:{g:3000}},
 {id:"F54",kap:16,who:"holt",ti:"Zwischendeck",tx:"Ein zweites Deck, und die Fracht hat Platz.",go:[cN("meisterwerk",null,2,1,"Meisterwerk Zwischendeck")],hi:"Werft → Meisterwerk → Zwischendeck.",pay:{g:3000}},
 {id:"F55",kap:16,who:"holt",opt:1,ti:"Das Geschützdeck",tx:"Mehr Pforten, mehr Kanonen. Ein Kaufmann, der sich wehren kann, wird seltener gefragt.",go:[cH("slots",14,"Ein Schiff mit 14 Waffenplätzen")],hi:"Größere Schiffe haben mehr Plätze. Das Meisterwerk Geschützdeck gibt je 10 Punkte einen Platz auf jeder Seite.",pay:{g:5000},pre:()=>CARHAT.slots()>=14},
 {id:"F56",kap:16,who:"holt",ti:"Holz für die Meisterin",tx:"Mir geht das Eichenholz aus. Zweihundert Fass Holz und fünfzig Pech, in vierzig Tagen.",go:[cN("verkauf",14,1,200,"Holz in Kopenhagen verkaufen"),cN("verkauf",14,17,50,"Pech in Kopenhagen verkaufen")],hi:"Holz und Pech gibt es günstig im Norden und Osten.",town:14,frist:40,pay:{g:4000,j:1}},
 {id:"F57",kap:16,who:"holt",ti:"Die Kraweel",tx:"Groß und schnell zugleich. Mein liebstes Kind.",go:[cH("typ3",1,"Eine Kraweel in der Flotte")],hi:"Werft: Umbau zum Kraweel, ab Großkaufmann.",pay:{g:6000},pre:()=>CARHAT.typ3()>=1},
 {id:"F58",kap:16,who:"holt",ti:"Prachtschiff",tx:"Güte 150. Dann erzählen die Leute in den Schenken davon.",go:[cH("guete",150,"Ein Schiff mit Güte 150")],hi:"Mehrere Meisterwerke an einem Schiff, Meisterbriefe schützen vor Fehlschlägen.",pay:{g:10000},pre:()=>CARHAT.guete()>=150},
 {id:"F59",kap:16,who:"holt",opt:1,ti:"Der Windläufer",tx:"Für eilige Fracht gibt es nichts Besseres.",go:[cH("typ9",1,"Ein Windläufer in der Flotte")],hi:"Werft: Umbau zum Windläufer.",pay:{g:6000},pre:()=>CARHAT.typ9()>=1},
 {id:"F60",kap:16,who:"holt",ti:"Holts Meisterstück",tx:"Drei Schiffe über Güte 140. Dann kann ich in Ruhe alt werden.",go:[cH("g140",3,"Schiffe mit Güte 140")],hi:"Meisterwerke an drei Schiffen.",pay:{g:12000,j:2}},
 {id:"F55h",kap:16,who:"brakel",opt:1,on:"hunger",ti:"Hungerwinter",tx:"In Stockholm, Stettin und Ribe ist das Korn aus. Du kannst daran verdienen, wie noch nie. Oder du schenkst es ihnen, dann vergessen sie dich nie. Oder beides, wie du willst.",go:[cN("hunger",null,null,150,"Fass Getreide in die Hungerstädte (verkauft oder gespendet)")],hi:"Getreide gibt es in Danzig und im Süden. Verkaufen bringt viel Geld. Im Rathaus der Hungerstadt „Getreide spenden“: kein Geld, aber sehr viel Ansehen und Verdienste.",pay:{g:1500}},
 // Kapitel 17: Die Witwe Ahlers (Bremen)
 {id:"F61",kap:17,who:"ahlers",ti:"Ein Hilferuf",tx:"Mein Mann hat mir Schulden hinterlassen und ein Haus voller Stolz. Leih den Leuten in Bremen Geld, damit die Stadt wieder atmet. Ich sag dir, wer ehrlich ist.",go:[cN("verleihen",20,null,1,"Im Pfandhaus von Bremen Geld verleihen")],hi:"Pfandhaus in Bremen → Kredit an einen Bürger.",town:20,pay:{g:1500,r:[20,4]}},
 {id:"F62",kap:17,who:"ahlers",ti:"Ihr letztes Schiff",tx:`Mein letztes Schiff soll nach ${CAREER_CITY}. Ein Pirat lauert ihm auf, er heißt Klaas Kielholer. Fang ihn ab.`,go:[cN("auftrag.jagd",null,null,1,"Kopfgeld-Auftrag erfüllen")],hi:`Im Rathaus von ${CAREER_CITY} liegt der Kopfgeld-Auftrag. Das Suchgebiet ist auf der Karte markiert.`,on:"klaas",pay:{g:4000,r:[20,5]}},
 {id:"F63",kap:17,who:"ahlers",ti:"Ladung retten",tx:"Ein Sturm hat ein zweites Schiff erwischt. Die Fässer treiben noch vor Bremen. Was du findest, darfst du behalten.",go:[cN("treibgut",null,null,2,"Treibgut bergen")],hi:"Die Gegend ist auf der Karte markiert. Treibgut sieht man nur ganz nah.",on:"remenloot",pay:{g:3000}},
 {id:"F64",kap:17,who:"ahlers",ti:"Ein Betrieb in Bremen",tx:"Hilf mir, wieder etwas herzustellen. Ein Betrieb in Bremen gibt den Leuten Arbeit.",go:[cN("betrieb",20,null,1,"Einen Betrieb in Bremen bauen")],hi:"Kontor in Bremen nötig, dann im Kontor einen Betrieb bauen.",town:20,pay:{g:4000}},
 {id:"F65",kap:17,who:"ahlers",ti:"Gegen die Zunft",tx:"Die Zunft sagt, eine Witwe gehört in die Küche. Zeig ihnen, wen ich auf meiner Seite habe.",go:[cH("rep20",50,"Ansehen in Bremen")],hi:"Aufträge, Spenden, Feste und niedrige Miete bringen Ansehen.",pay:{g:3000},pre:()=>S.rep[20]>=50},
 {id:"F66",kap:17,who:"ahlers",ti:"Bund oder Kauf",tx:"Ich bin müde. Werde mein Partner, oder kauf mir das Haus ab.",go:[],choice:[["Bündnis","F66a"],["Kauf","F66b"]],hi:"Entscheide dich.",pay:{}},
 {id:"F66a",kap:17,who:"ahlers",branch:1,ti:"Das Bündnis",tx:"„Dann sind wir jetzt ein Haus.“ Bremen begrüßt dich wie einen der ihren, und das Haus Ahlers schenkt dir zum Einstand Geld.",go:[],hi:"Nichts weiter zu tun.",pay:{g:5000,r:[20,10]}},
 {id:"F66b",kap:17,who:"ahlers",branch:1,ti:"Der Kauf",tx:"Dreißigtausend Taler, und ihr Kontor in Bremen und ihre beste Kogge gehören dir.",go:[cH("gold",30000,"Taler in der Kasse")],hi:"Sobald 30.000 Taler in der Kasse sind, wird gezahlt.",pay:{g:-30000,kon:20,ship:1,q:25}},
 {id:"F67",kap:17,who:"ahlers",ti:"Bürgermeister von Bremen",tx:"Bremen braucht jemanden, der rechnen kann.",go:[cH("mayor20",1,"Bürgermeister von Bremen")],hi:"Verdienste und Aufträge in Bremen sammeln, dann im Rathaus kandidieren.",pay:{g:8000},pre:()=>mayor(20)},
 {id:"F68",kap:17,who:"ahlers",opt:1,ti:"Das Fest der Witwe",tx:"Sie tanzt zum ersten Mal seit Jahren.",go:[cN("fest",20,null,1,"Ein Fest in Bremen")],hi:"Als Bürgermeister im Rathaus ein Fest ausrichten.",pay:{g:3000}},
 {id:"F69",kap:17,who:"ahlers",ti:"Ratsherr",tx:"Treue zahlt sich aus, sagt die Witwe, und schenkt dir ihren Ring.",go:[cH("rank",5,"Rang Ratsherr")],hi:`Ränge kommen von Vermögen, Ansehen in ${CAREER_CITY} und Zeit im alten Rang. Kontorbuch → Lage zeigt, was fehlt.`,pay:{g:10000},pre:()=>S.rank>=5},
 {id:"F45v",kap:12,who:"holt",opt:1,on:"vorstoss",ti:"Der Vorstoß",tx:"Ein Konvoi der Hanse liegt in Kopenhagen und traut sich nicht hinaus: Die Seewölfe lauern mit drei Schiffen vor dem Sund. Komm mit mindestens zwei Schiffen und bring die Händler durch.",go:[cN("vorstoss",VORT,null,1,"Den Konvoi durchbringen, ohne einen Händler zu verlieren")],hi:"Schick ein schnelles Schiff vor, das zuerst trifft. Beschädigte Schiffe werden langsamer, dann holt der Rest sie ein. Unten in der Leiste wählst du deine Schiffe und gibst den Begleitern Befehle. Trifft das schnellste Schiff zuerst, legt die Hanse etwas drauf.",pay:{g:6000,r:[14,10],j:1}},
 {id:"F21h",kap:13,who:"tamm",opt:1,ti:"Freund und Feind",tx:"Wir Tamms vergessen nichts. Wer uns in Rostock das Eisen wegkauft, hat es schwer mit uns. Aber wer uns etwas Gutes tut, hat einen Freund. Such dir Freunde unter den Häusern, sonst suchen sie sich Feinde.",go:[cN("geschenk",null,null,1,"Einem Handelshaus ein Geschenk machen"),cN("buendnis",null,null,1,"Ein Bündnis mit einem Haus schließen")],hi:"Kontorbuch → Lage → Handelshäuser. Jedes Haus hat eine Heimatstadt und Lieblingswaren. Kauf sie ihm dort nicht weg, mach Geschenke, dann wird es freundlich. Ab 60 Sympathie geht ein Bündnis.",pay:{g:4000,r:[13,6]}},
 {id:"F51h",kap:16,who:"westphal",opt:1,ti:"Der Hansetag",tx:"Alle zwei Jahre treffen sich die Städte hier und stimmen über Gesetze ab: Zölle, Flotte, Embargo, Kornpreis. Deine Stimme zählt, wenn du ein Amt hast, ein Haus auf deiner Seite oder eine Stadt, die dich liebt.",go:[cN("htagstimme",null,null,1,"Am Hansetag abstimmen"),cN("gesetz",null,null,1,"Ein Gesetz mit deiner Stimme durchbringen")],hi:"Kontorbuch → Lage → Hansetag. Einen Monat vorher steht die Tagesordnung. Stimmen bringen Bürgermeisterämter, verbündete Häuser und Städte mit Ansehen ab 70. Als Eldermann tauschst du einen Punkt der Tagesordnung.",pay:{g:10000,r:[10,10]}},
 {id:"F70g",kap:17,who:"grote",opt:1,ti:"Geleitschutz",tx:"Ein Konvoi, der sich wehren kann und trotzdem was trägt: sieben Kanonen Kampfkraft und 800 Platz Laderaum, alles in einem Verband. Dann fährt dir kein Pirat mehr hinterher.",go:[cH("convok",1,"Ein Konvoi mit 7 Kanonen und 800 Laderaum"),cH("convpow",7,"Kanonen Kampfkraft des stärksten Konvois"),cH("convroom",800,"Laderaum des größten Konvois")],hi:"Kriegsschiffe vorne, Hulk oder Karacke für die Ladung. Kampfkraft steht im Schiffsblatt. Der Verband braucht vorne einen Kapitän.",pay:{g:8000,r:[10,4]}},
 {id:"F60v",kap:17,who:"tideke",opt:1,on:"verraeter",need:()=>S.caps.filter(c=>c.ship!=null).length>=3,ti:"Der Verräter",tx:"Die Piraten wissen, wann deine Schiffe kommen. Einer deiner eigenen Kapitäne verkauft deine Fahrten. Hör dich in den Schenken um, dann zeig auf ihn. Aber zeig auf den Richtigen.",go:[cN("verratspur",null,null,3,"Hinweise in drei Schenken"),cN("entlarvt",null,null,1,"Den Verräter entlarven")],hi:"In der Schenke „Nach dem Verräter fragen“ (300 Taler, einmal je Stadt). Dann im Kontorbuch bei der Aufgabe den Kapitän beschuldigen. Wer falsch beschuldigt wird, geht.",pay:{g:6000,rall:1}},
 // Kapitel 18: Ratsherr
 {id:"F70",kap:18,who:"brakel",ti:"Die Stadtmauer",tx:"Eine Mauer schützt vor Feuer und Feinden, und sie sagt allen: Hier wohnen Leute, die etwas haben.",go:[cN("stiftung",null,4,1,"Eine Stadtmauer stiften")],hi:"In einer Stadt ohne Mauer auf Bauen → Rubrik Stadt → Stadtmauer. Große Städte haben ihre schon.",pay:{g:10000},need:()=>S.rank>=5},
 {id:"F71",kap:18,who:"wessel",ti:"Leuchtfeuer",tx:"Zwei Leuchttürme, und die Fischer segnen deinen Namen.",go:[cN("stiftung",null,2,2,"Leuchttürme stiften")],hi:"In der Stadt auf Bauen → Rubrik Stadt → Leuchtturm, in zwei Städten.",pay:{g:6000}},
 {id:"F72",kap:18,who:"brakel",opt:1,ti:"Das Spital",tx:"Wenn die Seuche kommt, bist du froh darum.",go:[cN("stiftung",null,3,1,"Ein Spital stiften")],hi:"In der Stadt auf Bauen → Rubrik Stadt → Spital.",pay:{g:6000}},
 {id:"F73",kap:18,who:"brakel",ti:"Giebelhäuser",tx:"Wer reich ist, will hoch wohnen.",go:[cN("haus",null,2,3,"Giebelhäuser bauen")],hi:"In der Stadt auf Bauen → Wohnen → Giebelhaus.",pay:{g:6000}},
 {id:"F74",kap:18,who:"brakel",ti:"Das zweite Amt",tx:"Zwei Städte, ein Herz.",go:[cH("mayors",2,"Bürgermeisterämter")],hi:"In einer zweiten Stadt Verdienste sammeln und kandidieren.",pay:{g:10000},pre:()=>CARHAT.mayors()>=2},
 {id:"F75",kap:18,who:"grote",ti:"Steinturm",tx:"Holz brennt. Stein nicht.",go:[cH("towerhome",3,`Turmstufe in ${CAREER_CITY}`)],hi:"Als Bürgermeister im Rathaus den Turm ausbauen.",pay:{g:8000},pre:()=>CARHAT.towerhome()>=3},
 {id:"F76",kap:18,who:"holt",opt:1,ti:"Die Karacke",tx:"Eine schwimmende Festung mit dem Bauch eines Speichers.",go:[cH("typ4",1,"Eine Karacke in der Flotte")],hi:"Werft: Umbau zur Karacke.",pay:{g:8000},pre:()=>CARHAT.typ4()>=1},
 {id:"F77",kap:18,who:"grote",ti:"Türme im Bund",tx:"Drei Städte mit Wehrtürmen, und die Piraten fahren lieber woanders hin.",go:[cH("tow2",3,"Städte mit Turmstufe 2")],hi:"Türme baut der Bürgermeister. Drei Ämter oder nacheinander bauen.",pay:{g:8000},pre:()=>CARHAT.tow2()>=3},
 {id:"F78",kap:18,who:"gesche",ti:"Der gute Herr",tx:"Niedrige Miete, lange Zeit. Die Leute merken sich so etwas.",go:[cN("niedrigtag",null,null,90,"Tage mit niedriger Miete (alle Städte zusammen)"),cH("rep60",3,"Städte mit Ansehen 60")],hi:"In der Stadt auf Bauen → ganz unten „Einwohner, Mieten und Wehranlagen“ → Miethöhe auf Niedrig.",pay:{g:8000}},
 {id:"F79",kap:18,who:"grote",ti:"Der Kriegsholk",tx:"Das stärkste Schiff der See gehört in deine Hand.",go:[cH("typ10",1,"Ein Kriegsholk in der Flotte")],hi:"Werft: Umbau eines Holks zum Kriegsholk.",pay:{g:10000,j:1},pre:()=>CARHAT.typ10()>=1},
 {id:"F67p",kap:18,who:"holt",opt:1,on:"pest",ti:"Die Pest im Hafen",tx:"In Königsberg wütet die Pest. Die Ärzte brauchen Gewürze für den Rauch und Wein für den Essig. Bring es hin. Danach zehn Tage in keinen anderen Hafen, sonst trägst du die Seuche weiter.",go:[cN("verkauf",9,19,20,"Gewürze in Königsberg verkaufen"),cN("verkauf",9,13,30,"Wein in Königsberg verkaufen"),cN("quarantaene",null,null,1,"Zehn Tage Quarantäne einhalten")],fail:"pestbruch",hi:"Nach dem Besuch in Königsberg vor Anker gehen oder dort im Hafen bleiben, bis die Quarantäne vorbei ist. In einen anderen Hafen einlaufen lässt die Aufgabe scheitern.",pay:{g:5000,r:[9,12]}},
 // Kapitel 19: Eis und Gold (Reimar Flintwater, Oulu)
 {id:"F80",kap:19,who:"reimar",ti:"Zwischen den Bergen",tx:"Eisberge haben keine Augen. Du schon. Fahr dreimal durchs Eis.",go:[cN("eis",null,null,3,"Fahrten durch eine Eiszone")],hi:"Die Eiszonen liegen vor Oulu, Bergen und Nowgorod. Eisberge umfahren.",need:()=>S.rank>=5,pay:{g:5000}},
 {id:"F81",kap:19,who:"reimar",ti:"Der erste Schatz",tx:"Zwischen dem Eis treibt manchmal, was andere verloren haben. Nur wer nah herankommt, sieht es.",go:[cN("schatz",null,null,1,"Einen Schatz bergen")],hi:"Schätze treiben bei Eisbergen und Piratenverstecken. Gerüchte helfen.",pay:{g:8000}},
 {id:"F82",kap:19,who:"reimar",opt:1,ti:"Treibgutjäger",tx:"Zehn Funde, dann glaube ich, dass du Augen hast.",go:[cN("treibgut",null,null,10,"Treibgut bergen")],hi:"Kapitäne mit Weitsicht sehen mehr.",pay:{g:6000}},
 {id:"F83",kap:19,who:"reimar",ti:"Adleraugen",tx:"Ein Kapitän mit vier Sternen Weitsicht. Selten wie ein warmer Tag in Oulu.",go:[cH("see4",4,"Sterne Weitsicht")],hi:"In Schenken suchen oder einen Kapitän in die Lehre schicken.",pay:{g:5000},pre:()=>CARHAT.see4()>=4},
 {id:"F84",kap:19,who:"reimar",ti:"Eiswinter",tx:"Ein ganzer Winter, nur im Norden.",go:[cN("winter",3,null,100,"Im Winter in Oulu verkaufen"),cN("winter",0,null,100,"Im Winter in Bergen verkaufen"),cN("winter",5,null,100,"Im Winter in Nowgorod verkaufen")],hi:"Im Winter zahlen die eisigen Städte am meisten.",pay:{g:10000,j:1}},
 {id:"F85",kap:19,who:"grote",opt:1,ti:"Der Schatz der Piraten",tx:"Bei den Verstecken treibt die Beute, die sie nicht tragen konnten.",go:[cN("schatznest",null,null,1,"Schatz bei einem Versteck bergen")],hi:"Die Gegend um Verstecke absuchen.",pay:{g:8000}},
 {id:"F86",kap:19,who:"reimar",ti:"Reimars Karte",tx:"Mein Vater hat ein Wrack gesehen, ganz oben im Norden. Hier ist seine Karte. Ich bin zu alt dafür.",go:[cN("reimar",null,null,1,"Das Wrack aus Reimars Karte bergen")],hi:"Die Gegend ist auf der Karte markiert. Nah heranfahren.",on:"reimar",pay:{g:3000}},
 {id:"F87",kap:19,who:"okke",ti:"Die Pelzmantelbrücke",tx:"Nowgorod und London, mit einer Route, die nie stillsteht.",go:[cH("nordroute",1,"Route mit Halt in Nowgorod und London"),cN("routenhalt",5,null,4,"Routenhalte in Nowgorod")],hi:"Schiffsblatt → Route: Nowgorod und London als Halte.",pay:{g:8000}},
 {id:"F86w",kap:19,who:"reimar",opt:1,on:"wrack",ti:"Schiffbrüchige im Eis",tx:"Ein Walfänger ist bei Oulu zerbrochen. Vierzehn Mann auf einer Schäre, wenn sie noch leben. Die Gegend kenn ich ungefähr. Such sie und bring sie heim.",go:[cN("gerettet",null,null,1,"Die Schiffbrüchigen finden"),cN("heimgebracht",null,null,1,`Nach ${CAREER_CITY} bringen`)],hi:"Die gelbe Gegend auf der Karte langsam absuchen. Man sieht sie erst ganz nah, wie Treibgut. Im Winter liegt dort Eis.",pay:{g:4000,r:[10,6],rall:1}},
 // Kapitel 20: Der Eldermann (Hinrik Westphal)
 {id:"F88",kap:20,who:"wessel",ti:"In der Hauptstadt",tx:"Wer Eldermann werden will, braucht in der Hauptstadt ein Haus.",go:[cH("konhanse",1,"Kontor in der Hauptstadt der Hanse")],hi:"Die Hauptstadt ist die größte Stadt der See. Dort ein Kontor eröffnen.",need:()=>S.rank>=5,pay:{g:5000},pre:()=>CARHAT.konhanse()>=1},
 {id:"F89",kap:20,who:"westphal",ti:"Aufträge der Hanse",tx:"Die Hanse zahlt gut. Und sie merkt sich, wer liefert.",go:[cN("auftrag.hanse",null,null,3,"Aufträge der Hauptstadt erfüllen")],hi:"Im Rathaus der Hauptstadt Aufträge annehmen.",pay:{g:8000}},
 {id:"F90",kap:20,who:"westphal",ti:"Ansehen in der Hauptstadt",tx:"Ohne Ansehen wählt dich dort keiner.",go:[cH("rephanse",70,"Ansehen in der Hauptstadt")],hi:"Aufträge, Spenden und Feste in der Hauptstadt.",pay:{g:6000},pre:()=>CARHAT.rephanse()>=70},
 {id:"F91",kap:20,who:"westphal",ti:"Verdienste in der Hauptstadt",tx:"Verdienste zählen bei der Wahl mehr als Taler.",go:[cH("merithanse",120,"Verdienste in der Hauptstadt")],hi:"Aufträge und Spenden in der Hauptstadt bringen Verdienste.",pay:{g:6000},pre:()=>CARHAT.merithanse()>=120},
 {id:"F92",kap:20,who:"wessel",ti:"Westphals Geheimnis",tx:"Es heißt, Westphal kauft Piraten ihre Beute ab und verkauft sie als eigene Ware. Hör dich in drei Schenken um.",go:[cH("tiptowns",3,"Gerüchte in Schenken gekauft")],hi:"In Schenken Gerüchte kaufen, in drei verschiedenen Städten.",pay:{g:1000},pre:()=>!!S.car?.proof},
 {id:"F92c",kap:20,who:"wessel",ti:"Enthüllen oder erpressen",tx:"Die Beweise sind eindeutig. Machst du es öffentlich, oder lässt du ihn zahlen?",go:[],choice:[["Enthüllen","F92a"],["Erpressen","F92b"]],hi:"Entscheide dich.",pay:{}},
 {id:"F92a",kap:20,who:"wessel",branch:1,ti:"Die Enthüllung",tx:"Ganz Kenilzia redet über Westphal. Deine Chancen bei der Eldermann-Wahl steigen deutlich.",go:[],hi:"Nichts weiter zu tun.",on:"enthuellt",pay:{rall:2}},
 {id:"F92b",kap:20,who:"westphal",branch:1,ti:"Die Erpressung",tx:"Westphal zahlt, ohne zu blinzeln. Und er wird bei der Wahl für dich stimmen.",go:[],hi:"Nichts weiter zu tun.",on:"erpresst",pay:{g:20000}},
 {id:"F93",kap:20,who:"brakel",ti:"Ratsältester",tx:"Der Rat erwartet dich in der ersten Reihe.",go:[cH("rank",6,"Rang Ratsältester")],hi:`Vermögen, Ansehen in ${CAREER_CITY} und Zeit im alten Rang. Kontorbuch → Lage zeigt, was fehlt.`,pay:{g:15000},pre:()=>S.rank>=6},
 {id:"F94",kap:20,who:"brakel",ti:"Das dritte Amt",tx:"Drei Rathäuser hören auf dich.",go:[cH("mayors",3,"Bürgermeisterämter")],hi:"In einer dritten Stadt kandidieren.",pay:{g:12000},pre:()=>CARHAT.mayors()>=3},
 {id:"F95",kap:20,who:"wessel",ti:"Die Bewerbung",tx:"Achttausend Taler für den Wahlkampf. Der Rest liegt bei den Bürgermeistern.",go:[cN("elderbewerbung",null,null,1,"Als Eldermann bewerben")],hi:"Im Rathaus der Hauptstadt bewerben: 2 Ämter, Ratsherr, Ansehen 70, Verdienste 120.",pay:{g:5000}},
 {id:"F96",kap:20,who:"wessel",ti:"Eldermann der Hanse",tx:"Die Glocken läuten in allen Städten.",go:[cH("elder",1,"Eldermann der Hanse")],hi:"Klappt die Wahl nicht, neu bewerben.",pay:{g:25000,j:2},pre:()=>!!S.elder?.me},
 {id:"F97",kap:20,who:"wessel",ti:"Ein Jahr im Amt",tx:"Ein Eldermann wird an seinem ersten Jahr gemessen.",go:[cN("eldertag",null,null,360,"Tage als Eldermann")],hi:"Ansehen in der Hauptstadt halten.",pay:{g:20000,j:1}},
 {id:"F95b",kap:20,who:"westphal",opt:1,on:"blockade",ti:"Blockade brechen",tx:"Schwarzer Ulf liegt mit drei Schiffen vor Danzig. Kein Korn kommt hinein, die Stadt verhungert langsam. Brich die Blockade und bring danach Ware hinein.",go:[cN("blockade",11,null,1,"Den Blockadering vor Danzig schlagen"),cN("verkauf",11,null,80,"Fass in Danzig verkaufen")],hi:"Ulf ist stark, ein Konvoi mit vielen Kanonen hilft. Lies Kanonen und Siegchance vor dem Angriff. Danach braucht Danzig alles.",pay:{g:12000,r:[11,15],j:1}},
 // Kapitel 21: Bundesvogt
 {id:"F98",kap:21,who:"westphal",ti:"Die Flotte der Hanse",tx:"Zwölf Schiffe unter deiner Flagge.",go:[cH("ships",12,"Schiffe")],hi:"Wie viele Schiffe du haben darfst, hängt vom Rang ab.",need:()=>S.rank>=6,pay:{g:15000,j:1},pre:()=>S.ships.length>=12},
 {id:"F99",kap:21,who:"grete",ti:"Acht Kontore",tx:"Ein Netz aus Kontoren, von Bergen bis London.",go:[cH("kontore",8,"Kontore")],hi:"Die Höchstzahl hängt vom Rang ab.",pay:{g:15000,j:1},pre:()=>kontors().length>=8},
 {id:"F99a",kap:21,who:"wessel",opt:1,ti:"Zehn Häfen",tx:"Ein alter Lotse hat einen Traum: eine Route, die zehn Häfen anläuft und sich trägt. Planen, rechnen, fahren lassen. Zeig mir eine Runde mit achttausend Taler Gewinn.",go:[cH("lap10",8000,"Taler Gewinn in einer Runde über 10 Städte")],hi:"Route mit 10 verschiedenen Häfen. Gewinn je Runde steht im Routenblatt, Werftkosten sind schon abgezogen. Die Runde zählt erst, wenn das Schiff einmal ganz herum ist.",pay:{g:5000,r:[10,3]}},
 {id:"F99b",kap:21,who:"wessel",opt:1,need:()=>!!S.car.done.F99a,ti:"Die große Runde",tx:"Fünfzehn Häfen, eine Runde, und am Ende fünfundzwanzigtausend Taler Gewinn, nach Werft und allem. Wer das schafft, kennt jede Strömung zwischen London und Nowgorod. Und braucht gute Werftpausen, sonst säuft das Schiff unterwegs ab.",go:[cH("lap15",25000,"Taler Gewinn in einer Runde über 15 Städte")],hi:"Sperrige billige Ware lohnt sich auf langen Strecken selten. Die Messen helfen, wenn die Route zur rechten Zeit vorbeikommt. Ein Konvoi fährt mehr Ladung in einer Runde.",pay:{g:20000,r:[10,5],q:10}},
 {id:"F99c",kap:21,who:"westphal",opt:1,ti:"Die Armada",tx:"Zehn Schiffe in einem Konvoi, unter einem Kapitän. So etwas hat die Ostsee lange nicht gesehen. Wenn du damit in einen Hafen einläufst, redet die ganze Küste davon.",go:[cH("convn",10,"Schiffe in einem Konvoi")],hi:"Ein Konvoi braucht vorne einen Kapitän. Schiffe im selben Hafen: unten in der Schiffsleiste auf „Konvoi“ tippen und anhaken. Der Langsamste bestimmt das Tempo.",pay:{g:15000,r:[10,5],j:2}},
 {id:"F100",kap:21,who:"grote",ti:"Kein Versteck mehr",tx:"Sechzig Tage ohne ein einziges Piratennest auf der See.",go:[cN("ohnenest",null,null,60,"Tage ohne Versteck")],hi:"Alle Verstecke ausheben. Gerüchte zeigen, wo sie liegen.",pay:{g:20000,j:2}},
 {id:"F101",kap:21,who:"grete",ti:"Das Netz der Betriebe",tx:"Fünfzehn Betriebe in mindestens fünf Städten.",go:[cH("biz",15,"Betriebe"),cH("biztowns",5,"Städte mit Betrieben")],hi:"In einer Stadt mit deinem Kontor auf Bauen → Rohstoffe oder Handwerk.",pay:{g:15000}},
 {id:"F102",kap:21,who:"wessel",ti:"Beliebt von Bergen bis London",tx:"Zwölf Städte, die deinen Namen gern hören.",go:[cH("rep50",12,"Städte mit Ansehen 50")],hi:"Aufträge, Spenden, Gerüchte im Badehaus.",pay:{g:20000,j:1}},
 {id:"F103",kap:21,who:"grote",ti:"Die Festung",tx:"Eine Stadt mit Turmstufe 5. Davor zittert jeder Pirat.",go:[cH("towmax",5,"Turmstufe")],hi:"Als Bürgermeister den Turm Stufe um Stufe ausbauen.",pay:{g:20000,j:2}},
 {id:"F104",kap:21,who:"holt",ti:"Prachtflotte",tx:"Drei Schiffe mit Güte 160.",go:[cH("g160",3,"Schiffe mit Güte 160")],hi:"Meisterwerke, Meisterbriefe, gute Werften.",pay:{g:20000,j:2}},
 {id:"F105",kap:21,who:"tamm",ti:"Das reichste Haus",tx:"Platz 1 unter den Häusern. Keiner hat mehr als du.",go:[cH("twicehouses",1,"Reicher als jedes andere Haus")],hi:"Kontorbuch → Lage zeigt die Vermögen.",pay:{g:25000,j:2}},
 {id:"F106",kap:21,who:"westphal",ti:"Bundesvogt",tx:"Der Bund hört auf dein Wort.",go:[cH("rank",7,"Rang Bundesvogt")],hi:"Darüber stehen nur noch drei Ränge, und die kosten Meisterbriefe.",pay:{g:50000,j:3},pre:()=>S.rank>=7},
 {id:"F107",kap:21,who:"wessel",ti:"Ohm Wessels letzte Fahrt",tx:"Bring mich heim nach Bergen. Ich will das Meer von meinem Fenster aus sehen.",go:[cN("auftrag.wessel",null,null,1,"Ohm Wessel nach Bergen bringen")],hi:`Im Rathaus von ${CAREER_CITY} liegt der Reisenden-Auftrag nach Bergen.`,on:"wessel",pay:{g:5000,rall:3}},
 {id:"F99k",kap:21,who:"westphal",opt:1,ti:"Die Flotte des Königs",tx:"Der König will zehn Kriegsschiffe. Keine Kähne: jedes mit mindestens fünf Kanonen Kampfkraft und Güte 110. Liefer sie in den Hafen der Hauptstadt. Er kauft sie dir ab und zahlt, wie nur Könige zahlen. Der Lohn ist der Kaufpreis für alle zehn Schiffe.",go:[cH("koenig",10,"Kriegsschiffe bereit in der Hauptstadt")],endf:"koenig",payx:"Kaufpreis für die zehn Schiffe, die an den König gehen",hi:"Kriegsholk, Orlogkogge oder Karacke, voll bewaffnet, Güte über die Werft. Alle zehn gleichzeitig im Hafen der Hauptstadt, ohne Route. Die Schiffe gehen danach an den König.",pay:{g:250000,rall:3,j:2}},
 // Kette 22: Mettes Netz (freiwillig, nach Kapitel 9 auf der dunklen Seite, läuft nebenbei)
 {id:"F108",kap:22,who:"mette",opt:1,dark:1,ti:"Die Unsichtbare",tx:"Ein Händler, der nicht gesehen wird, zahlt keinen Richter. Zwei Prisen, ohne Klage.",go:[cN("kapern",null,null,2,"Schiffe kapern")],fail:"klage",hi:"Nur kapern, wo keine Stadt und kein Schiff zusieht.",pay:{g:3000}},
 {id:"F109",kap:22,who:"mette",opt:1,dark:1,ti:"Ware ohne Herkunft",tx:"Gekaperte Ware verkauft man nicht dort, wo man sie geholt hat. In Hamburg fragt keiner.",go:[cN("verkauf",19,null,80,"Fass in Hamburg verkaufen")],hi:"Hamburg liegt an der Elbe.",need:()=>S.car.done.F108>0,pay:{g:3000}},
 {id:"F110",kap:22,who:"mette",opt:1,dark:1,ti:"Der Richter",tx:"Ein Richter ist teuer, aber er hält Wort. Schmier einen.",go:[cN("klageende",null,null,1,"Eine Klage loswerden")],hi:"Bei einer Klage den Richter schmieren oder zahlen.",need:()=>S.car.done.F109>0,pay:{g:4000}},
 {id:"F111",kap:22,who:"mette",opt:1,dark:1,ti:"Ein sicherer Hafen",tx:"Ein Ort, an dem dich keiner fragt. Bau ein Haus in Hamburg.",go:[cN("haus",19,null,1,"Ein Haus in Hamburg bauen")],hi:"Kontor und Ansehen in Hamburg nötig.",need:()=>S.car.done.F110>0,pay:{g:3000}},
 {id:"F112",kap:22,who:"mette",opt:1,dark:1,ti:"Die schwarze Woche",tx:"Vierzehn Tage, drei Prisen. Dann erzählt man sich Geschichten über dich.",go:[cN("kapern",null,null,3,"Schiffe kapern")],frist:14,hi:"Unter der Piratenflagge auf Händler lauern.",need:()=>S.car.done.F111>0,pay:{g:6000}},
 {id:"F113",kap:22,who:"grote",opt:1,dark:1,ti:"Treue oder Verrat",tx:"Hauptmann Grote weiß, dass du Mette kennst. Er bietet dir Straffreiheit, wenn du sie verrätst.",go:[],choice:[["Verrat","F113a"],["Treue","F113b"]],hi:"Entscheide dich.",need:()=>S.car.done.F112>0,pay:{}},
 {id:"F113a",kap:22,who:"grote",branch:1,dark:1,ti:"Der Verrat",tx:"Mette verschwindet. Alle Klagen gegen dich sind gelöscht, und die Küste feiert dich.",go:[],hi:"Nichts weiter zu tun.",on:"verraten",pay:{rall:5}},
 {id:"F113b",kap:22,who:"mette",branch:1,dark:1,ti:"Die Treue",tx:`„Ich wusste es.“ Mette heuert bei dir an. Sie wartet in ${CAREER_CITY} auf ein Schiff. In Danzig spricht man schlecht über dich.`,go:[],hi:"Nichts weiter zu tun.",on:"mettecap",pay:{r:[11,-10]}},
 {id:"F114",kap:22,who:"mette",opt:1,dark:1,ti:"Der große Coup",tx:"Westphal schickt sein Silber auf fremden Schiffen über die See, mal bei dem einen Haus, mal beim anderen. Kapere eins, dann haben wir den Beweis gegen ihn.",go:[cN("kapern",null,null,1,"Ein Schiff kapern")],hi:"Händler mit reicher Ladung antippen, dann entern.",need:()=>S.car.done.F113b>0,on:"proof0",pay:{g:15000,j:1}},
 {id:"F115",kap:22,who:"mette",opt:1,dark:1,ti:"Ruhestand einer Schmugglerin",tx:"Ich höre auf. Bau mir ein Giebelhaus in Bergen, da sehe ich das Meer.",go:[cN("haus",0,2,1,"Ein Giebelhaus in Bergen")],hi:"Kontor und Ansehen in Bergen nötig.",need:()=>S.car.done.F114>0,pay:{g:5000}},
 {id:"P02",kap:7,who:"jost",opt:1,ti:"Bitten der Stadt",tx:"In manchen Rathäusern bitten Bürger um Hilfe: eine Lieferung, eine Spende, ein Pirat zu viel. Wer hilft, bekommt Verdienste. Die zählen bei jeder Wahl.",go:[cN("bittefertig",null,null,1,"Eine Bitte erfüllen")],hi:"Im Rathaus einer Stadt unter „Bitten der Stadt“ auf „Helfen“ tippen.",pay:{g:300}},
 {id:"P01",kap:2,who:"grete",opt:1,ti:"Das Preisbuch",tx:"Dein Vater hat jeden Preis in ein Buch geschrieben. Das Kontorbuch macht das für dich: Unter „Karte“ steht das Preisbuch. Dort siehst du, wo es was billig gibt und wo man gut verkauft. Und es schlägt Fahrten vor.",go:[cU("preisbuch","Preisbuch öffnen"),cN("beraterroute",null,null,1,"Eine vorgeschlagene Route anlegen")],hi:"Kontorbuch öffnen, Reiter „Karte“, dann „Preisbuch und Berater“ aufklappen. Bei einer Fahrt „Route anlegen“.",pay:{g:150}}];
const CARM=Object.fromEntries(CAR.map(m=>[m.id,m]));
// Vorbereitung beim Missionsstart: sicher ein passender Auftrag im Rathaus der Heimatstadt; pir: ab jetzt kommen Piraten
const CARON={
 // Der Aushang: es muss wirklich einer in der Heimat hängen, sonst gilt die Übung als geschafft
 aushang:()=>{const c=S.car;if(c.c.aushang)return;if(Object.values(c.post).some(q=>q.t===HOME))return;
  const m=CAR.find(x=>x.opt&&x.kap===2&&carOpen(x.id)&&carSpot(x)[0]===HOME);if(!m){c.c.aushang=1;return}const[t,p]=carSpot(m);c.post[m.id]={t,p,d:Math.floor(S.t)}},
 lief:()=>{if(!S.offers.some(o=>o.t===HOME&&o.type==="lief"))S.offers.push({id:S.nid++,type:"lief",t:HOME,to:HOME,g:2,n:20,eil:false,pay:600,rep:0,due:S.t+frist(60),end:S.t+frist(60)})},
 brief:()=>{if(!S.offers.some(o=>o.t===HOME&&(o.type==="brief"||o.type==="gast")))S.offers.push({id:S.nid++,type:"brief",t:HOME,to:13,pay:150,due:S.t+frist(30),end:S.t+frist(40)})},
 pir:()=>{S.car.pir||=Math.max(1,Math.floor(S.t))},
 // Raubzug auf Stettin: die Lager sind leer, Preise steigen, die Stadt bittet um alles
 wette:()=>{say("Die Gebrüder Tamm schicken ihre schnellste Schnigge nach Nowgorod. In vierzig Tagen wollen sie mit Pelzen zurück sein.")},
 mono:()=>{S.mono={t:21,g:13,n:120,d:0,best:0}},
 vorstoss:()=>{S.vor={t:VORT};say(`In ${T[VORT][0]} wartet ein Konvoi der Hanse auf dich. Komm mit mindestens zwei Schiffen im Verband.`)},
 blockade:()=>{const t=11;if(S.pir.some(p=>p.block===t))return;CARON.pir();carDrill("Schwarzer Ulf",2.2,false);const p=S.pir.find(x=>x.name==="Schwarzer Ulf");if(!p)return;const[x,y]=xy(PORT[t]);Object.assign(p,{block:t,n:3,x,y,w:null,hp:90,cool:0});p.hint=hintOf(p);say(`Schwarzer Ulf liegt mit drei Schiffen vor ${T[t][0]}. Kein Schiff kommt mehr hinein oder hinaus.`)},
 wrack:()=>{if(S.loot.some(l=>l.cast))return;const[cx,cy]=[T[3][1],T[3][2]];for(let i=0;i<400;i++){const a=R()*6.283,d=120+R()*220,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!isFree([x,y]))continue;S.loot.push({x,y,g:0,n:1,cast:14,quest:true,tip:tipAt(x,y)});say("Bei Oulu ist ein Walfänger im Eis zerbrochen. Vierzehn Leute sollen sich auf eine Schäre gerettet haben. Die Gegend ist auf deiner Karte markiert.");return}},
 erbe:()=>{say("Ein Notar aus Ribe schreibt: Der alte Kaufmann Hennig Ohlsen ist tot und hat dir sein Kontor vermacht. Was darin liegt, weiß niemand. Erst müssen seine Schulden beglichen sein.")},
 erbeAus:()=>{const t=15,v=pick([8000,15000,15000,30000,30000,30000,60000,60000,120000]);if(!S.kon[t])S.kon[t]=newKontor(t);const k=S.kon[t];let left=v,n=0;
  for(let i=0;i<40&&left>200;i++){const g=Math.floor(R()*NG),f=fits(k,g),m=Math.min(f,Math.ceil(Math.min(left,v/4)/G[g][1]));if(m<=0)continue;k.hold[g]+=m;left-=m*G[g][1];n+=m}const cash=Math.max(0,Math.round(left));postGold("Karriere",cash);
  say(`Das Erbe gehört dir: das Kontor in Ribe${n?` mit ${n} Fass Ware`:""}${cash?` und ${cash} Taler in der Truhe`:""}. Alles zusammen etwa ${v} Taler wert.`)},
 hunger:()=>{S.hunger={ts:[2,12,15],end:S.t+120};say("Ein Hungerwinter kommt: In Stockholm, Stettin und Ribe ist das Korn aus. Wer Getreide bringt, kann es teuer verkaufen oder spenden.")},
 pest:()=>{S.pest={t:9,end:S.t+150};say("In Königsberg ist die Pest ausgebrochen. Wer dort war, muss zehn Tage in Quarantäne.")},
 verraeter:()=>{const cs=S.caps.filter(c=>c.ship!=null);if(!cs.length||S.trait)return;S.trait={id:pick(cs).id,asked:{},clues:[]};say("Deine Fahrten werden verraten. Piraten wissen, wann deine Schiffe kommen. Einer deiner Kapitäne steckt dahinter.")},
 koenig:()=>{const ok=S.ships.filter(s=>kingOk(s)).slice(0,10);for(const s of ok)lose(s);say(`Zehn Kriegsschiffe laufen unter fremder Flagge aus ${T[S.hanse][0]} aus. Die Flotte des Königs.`)},
 raub:()=>{for(const g of RAUBG)S.stock[12][g]=0;S.pop[12]=Math.max(1500,S.pop[12]*.85);say("Piraten haben Stettin geplündert! Die Speicher sind leer, die Leute hungern.")},
 sund:()=>{S.car.sund=1},
 // Übungspirat: schwach, nah genug, mit Kopfgeld-Auftrag im Rathaus der Heimatstadt
 amber:()=>{const[cx,cy]=[T[8][1],T[8][2]];for(let k=0;k<80;k++){const a=R()*6.283,d=50+R()*110,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!isFree([x,y]))continue;S.loot.push({x,y,g:7,n:12+Math.floor(R()*10),quest:true,tip:tipAt(x,y)});return}},
 abt:()=>{CARON.pir();carDrill("Der Graue Abt",1.15,false)},
 schlund:()=>{let n=S.nests.find(x=>x.name==="Nebelschlund")||S.nests.find(x=>!x.found)||newNest();if(!n)return;n.name="Nebelschlund";n.arms=n.arms.map(a=>Math.ceil(a*1.1));n.guns=sum(n.arms);n.crew=Math.round(n.crew*1.1);n.loot+=5000;nestTip(n,4)},
 verrat:()=>{for(const n of S.nests)nestTip(n,NESTKREIS.length)},
 okke:()=>carGuest(5,HOME,"okke",900),wessel:()=>carGuest(HOME,0,"wessel",600),klaas:()=>{CARON.pir();carDrill("Klaas Kielholer",.8,true)},
 remenloot:()=>carLoot(20,[13,6,25],3,false),reimar:()=>carLoot(3,[28,14,7],1,true),
 enthuellt:()=>{S.elderPlus=(S.elderPlus||0)+.2},erpresst:()=>{S.elderPlus=(S.elderPlus||0)+.1},proof0:()=>{S.car.proof=1},
 verraten:()=>{S.suits=[];S.car.mette=0},
 mettecap:()=>{const c=newCap(HOME,true);Object.assign(c,{name:CARF.mette[0],ship:null,t:HOME});c.sk[4]=5;c.sk[0]=4.2;delete c.until;S.caps.push(c)},
 lorenz:()=>{CARON.pir();carDrill("Lütte Lorenz",1/3,true)},kalle:()=>{CARON.pir();carDrill("Kalle Klabaster",.35,false)},prise:()=>{CARON.pir();carDrill("Hein Hammerhai",.5,false)}};
function carDrill(name,k,job){if(S.pir.some(p=>p.name===name))return;const p=spawnPirate();if(!p)return;Object.assign(p,{name,n:1,arms:p.arms.map(a=>Math.floor(a*k)),crew:Math.max(5,Math.round(p.crew*k)),hp:55});p.guns=p.arms.reduce((a,b)=>a+b,0);p.bounty=Math.max(200,Math.round(p.bounty*k/10)*10);
 if(job)S.offers.push({id:S.nid++,type:"jagd",t:HOME,pid:p.id,name,pay:400,due:S.t+frist(90),end:S.t+frist(60)})}
// Reisende für die Karriere: ein sicherer Gast-Auftrag im Rathaus von t nach to (zählt als auftrag.<car>)
function carGuest(t,to,car,pay){if(S.offers.some(o=>o.car===car)||S.jobs.some(j=>j.car===car))return;S.offers.push({id:S.nid++,type:"gast",t,to,pay,due:S.t+frist(120),end:S.t+frist(120),car})}
// Treibgut vor einer Stadt mit markierter Gegend; rich: ein Schatz (zählt als schatz, bei Reimar auch als reimar)
function carLoot(t,gs,n,rich){const[cx,cy]=[T[t][1],T[t][2]];let k=0;for(let i=0;i<200&&k<n;i++){const a=R()*6.283,d=50+R()*120,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(!isFree([x,y]))continue;const g=gs[k%gs.length];
 S.loot.push({x,y,g,n:rich?Math.max(1,Math.round(12000/G[g][1])):10+Math.floor(R()*12),quest:true,rich,reimar:rich||undefined,tip:tipAt(x,y)});k++}}
Object.assign(CARON,{
 cap:()=>{if(S.tav.some(c=>c.t===HOME&&!c.pir))return;const c=newCap(HOME);let id=S.nid;while(id%32!==CARF.tideke[2])id++;S.nid=id+1;Object.assign(c,{id,name:CARF.tideke[0],until:S.t+90});c.sk[3]=Math.max(c.sk[3],2.2);S.tav=S.tav.filter(x=>x.t!==HOME);S.tav.push(c)}});
const CARSHOW=5;// so viele Aufgaben zeigt die Übersicht
const CARSLOTS=3;// so viele Aufgaben laufen gleichzeitig (Vertiefungen zählen nicht)
const carNew=()=>({v:2,act:{},done:{},shelf:[],offer:[],news:[],c:{},kap:{},post:{}});
// Alte Karriere-Stände (v1: Fenster-Warteschlange pop) anpassen
function carFix(){const c=S.car;c.offer??=[];c.news??=[];c.shelf??=[];c.kap??={};c.done??={};c.act??={};c.c??={};c.post??={};for(const o of[c.act,c.post])for(const id in o)if(!CARM[id])delete o[id];c.offer=c.offer.filter(id=>CARM[id]);c.shelf=c.shelf.filter(id=>CARM[id]);{const b=c.act.F28a?.b;if(b&&b["hausbeute@3"]==null){b["hausbeute@3"]=0;c.c["hausbeute@3"]=Math.max(0,(c.c.kapern||0)-(b.kapern||0))}}if(c.tracked)c.tracked=c.tracked.map(id=>CARM[id]?id:null);
 // Neue Übungen (kz-45) nur zeigen, wenn das Kapitel noch läuft
 for(const id of CARNEU)if(c.kap[CARM[id].kap]&&!c.act[id])c.done[id]??=-1;if(c.pop){if(c.pop.some(e=>e.start))c.intro=1;delete c.pop}c.v=2}
const CARNEU=["L11g","L13b"];
const carKey=g=>g.u?"ui."+g.u:g.k+(g.t!=null?"@"+g.t:"")+(g.g!=null?"#"+g.g:"");
const carIds=()=>CAR.map(m=>m.id).filter(id=>S.car?.act[id]);// alle laufenden, in Reihenfolge
const carMain=()=>carIds().filter(id=>!CARM[id].opt);// belegen einen der Plätze
const carSide=()=>carIds().filter(id=>CARM[id].opt);// Vertiefungen nebenbei
const carOpen=id=>{const c=S.car;return!c.done[id]&&!c.shelf.includes(id)&&!c.act[id]&&!c.offer.includes(id)};
const carDay=()=>Math.floor(S.t)+1;
// Beim Gast zählt der Gastgeber mit, aber nur, was eine laufende Aufgabe braucht
function carUI(n){if(NET&&!NET.host){if(carIds().some(id=>CARM[id].go.some(g=>g.u===n)))cmd("uiZaehl",[n]);return}ev("ui."+n)}
// Aufgabe beginnen: Zählerstand merken, damit nur zählt, was ab jetzt passiert
// Aufwand je Karriereauftrag: nach Grundlohn, +1 bei Frist mit Verlust; schwere Kämpfe von Hand eine Stufe höher
const CARTIER={F62:3,F86w:3,F95b:4,F112:4};
const carTier=m=>Math.min(4,CARTIER[m.id]??aufwand(m.pay?.g||0)+(m.frist&&m.lose?1:0));
const carBriefe=m=>S.car?.briefe?.[m.id]??(S.car?.act[m.id]||S.car?.done[m.id]||!(m.pay?.g>0)?0:lohnBriefe(carTier(m),m.pay.g));
function carBegin(id){const m=CARM[id],c=S.car;if(!m||!c)return;const b={};for(const g of m.go)if(!g.h&&!g.all){const k=carKey(g);b[k]=c.c[k]||0}if(m.fail)b[m.fail]=c.c[m.fail]||0;c.act[id]={b,t:S.t,origin:m.town};if(m.pay?.g>0){const a=carTier(m),n=lohnBriefe(a,m.pay.g);(c.rewards??={})[id]=lohn(m.pay.g,a);if(n)(c.briefe??={})[id]=n}c.offer=c.offer.filter(x=>x!==id);if(m.on)CARON[m.on]?.()}
// Angebote auffüllen (der Reihe nach, bis alle Plätze vergeben sind), gibt die neuen zurück.
// Vertiefungen eines Kapitels starten still, sobald dort eine Pflichtaufgabe angeboten oder begonnen ist.
function carFill(){const c=S.car,add=[];if(!c||c.quick&&c.act.L22)return add;
 if(c.kap[8]&&c.dark==null&&!c.askd){c.askd=1;c.news.push({dark:1})}
 for(const m of CAR){if(m.opt||m.branch||!carOpen(m.id)||m.dark&&c.dark!==1||m.wait&&!m.need())continue;if(carMain().length+c.offer.length>=CARSLOTS||m.need&&!m.need())break;c.offer.push(m.id);add.push(m.id)}
 const on=new Set(CAR.filter(m=>!m.opt&&(c.act[m.id]||c.done[m.id]||c.offer.includes(m.id))).map(m=>m.kap));if(c.dark===1&&c.kap[9])on.add(22);
 // Vertiefungen laufen nicht mehr alle auf einmal: höchstens CARSIDE gleichzeitig, dazu höchstens CARPOST Aushänge,
 // die man vor Ort abholt (Schenke, Rathaus, Bad, Werft, Markt). Die kleinen Übungen aus Kapitel 1 beginnen gleich.
 c.post??={};for(const id in c.post)if(!carOpen(id)||!CARM[id])delete c.post[id];
 for(const m of CAR){if(!m.opt||m.branch||!on.has(m.kap)||!carOpen(m.id)||c.post[m.id]||m.dark&&c.dark!==1||m.need&&!m.need())continue;
  if(m.kap===1||CARAUTO){carBegin(m.id);continue}
  if(Object.keys(c.post).length>=CARPOST)break;const[t,p]=carSpot(m);c.post[m.id]={t,p,d:Math.floor(S.t)};
  say(`${S.inf.includes(t)?`Dein Informant in ${T[t][0]} meldet`:"Man erzählt sich"}: ${CARF[m.who][0]} hat eine Aufgabe für dich. Abzuholen ${PLACEN[p]} von ${T[t][0]}.`)}
 return add}
// Wo eine Vertiefung abgeholt wird: Ort nach Person, eigene Angabe mit post/place
const WHOT={okke:5,holt:14,reimar:3,alheyd:9,tamm:13,ahlers:15},PLACE={wessel:"schenke",gesche:"markt",jost:"rathaus",grete:"rathaus",ilsabe:"schenke",claus:"werft",tideke:"schenke",brakel:"rathaus",alheyd:"markt",tamm:"markt",grote:"rathaus",okke:"markt",holt:"werft",ahlers:"bad",reimar:"schenke",westphal:"rathaus",abt:"schenke",mette:"bad"};
let CARAUTO=false;// nur für Tests: Vertiefungen ohne Abholen starten
const PLACEN={schenke:"in der Schenke",rathaus:"im Rathaus",bad:"im Badehaus",werft:"in der Werft",markt:"auf dem Markt"},CARSIDE=3,CARPOST=3;
const carSpot=m=>[m.post??(m.who==="westphal"?S.hanse:WHOT[m.who]??HOME),m.place??PLACE[m.who]??"rathaus"];
// Abholen: nur vor Ort (Schiff im Hafen oder Kontor), und nur wenn ein Platz für Vertiefungen frei ist
function carPostWhy(id,t){const c=S.car,q=c?.post?.[id];if(!q||q.t!==t)return"Diese Aufgabe gibt es hier nicht.";if(!present(t))return"Abholen nur mit einem Schiff im Hafen oder einem Kontor in der Stadt.";if(carSide().filter(x=>CARM[x].kap>1).length>=CARSIDE)return`Du hast schon ${CARSIDE} Vertiefungen. Erledige erst eine davon.`;return""}
function carPick(id,t){if(carPostWhy(id,t))return false;delete S.car.post[id];carBegin(id);S.car.act[id].origin=t;ev("aushang",t);return true}
// Annehmen: aus den Angeboten auf einen freien Platz
function carAccept(id){const c=S.car;if(!c?.offer.includes(id))return"Diese Aufgabe wird gerade nicht angeboten.";if(carMain().length>=CARSLOTS)return`Du hast schon ${CARSLOTS} Aufgaben. Erledige erst eine oder leg sie in die Mappe.`;carBegin(id);return null}
function carAcceptAll(){for(const id of[...(S.car?.offer||[])])carAccept(id)}
// Fortschritt je Ziel: [erreicht, nötig, Text]
function carProg(id){const m=CARM[id],a=S.car?.act[id];if(!m)return[];return m.go.map(g=>[g.h?Math.floor(CARHAT[g.h]()):a?(S.car.c[carKey(g)]||0)-(g.all?0:a.b[carKey(g)]||0):0,g.x||1,g.l])}
const carMet=id=>!CARM[id]?.choice&&carProg(id).every(p=>p[0]>=p[1]);
// Lohn: Taler, Ansehen, Schiff (liegt im Heimathafen, die Flotte gilt dafür nie als voll)
// Worum es ging, für die Karte am Rand
const carInfo=m=>[m.tx?`${(CARF[m.who]||CARF.wessel)[0]}: „${m.tx}“`:"",m.go?.length?"Ziel: "+m.go.map(g=>g.l).filter(Boolean).join(", ")+".":"",m.pay?"Lohn: "+carPayText(m)+".":""].filter(Boolean).join("\n");
function carPay(m,half){const p=m.pay||{};if(half){if(p.r)fame(p.r[0],Math.ceil(p.r[1]/2));return}{const g=S.car.rewards?.[m.id]??p.g??0;if(g<0)postGold("Karriere",g);karte(1,m.opt?"Vertiefung geschafft":"Aufgabe geschafft",m.ti,Math.max(0,g),"Karriere",carInfo(m))}if(p.r)fame(p.r[0],p.r[1]);if(p.rall)T.forEach((_,t)=>fame(t,p.rall));if(p.j)S.jokers=(S.jokers||0)+p.j;if(S.car.briefe?.[m.id])S.jokers=(S.jokers||0)+S.car.briefe[m.id];if(p.kon!=null&&!S.kon[p.kon]){S.kon[p.kon]=newKontor(p.kon);see(p.kon)}if(p.house&&S.houses[p.house[0]])S.houses[p.house[0]].w=Math.round(S.houses[p.house[0]].w*p.house[1]);
 if(p.ship!=null){const s=newShip(p.ship,HOME,Math.min(QREWARD,p.q||0));S.ships.push(s);say(`Die ${s.name} (${KINDS[p.ship][0]}) liegt jetzt für dich in ${T[HOME][0]}.`)}}
const carPayText=m=>{const p=m.pay||{};return[m.payx||"",p.g>0?`${(S.car.rewards?.[m.id]??(S.car.act[m.id]||S.car.done[m.id]?p.g:lohn(p.g,carTier(m)))).toLocaleString("de-DE")} Taler`:p.g<0?`du zahlst ${(-p.g).toLocaleString("de-DE")} Taler`:"",(p.j||0)+carBriefe(m)?`${(p.j||0)+carBriefe(m)} Meisterbrief${(p.j||0)+carBriefe(m)>1?"e":""}`:"",p.kon!=null?`Kontor in ${T[p.kon][0]}`:"",p.r?`Ansehen in ${T[p.r[0]][0]} ${p.r[1]>0?"+":"−"}${Math.abs(p.r[1])}`:"",p.rall?`Ansehen überall +${p.rall}`:"",p.house?`${HOUSES[p.house[0]]} verliert ${Math.round((1-p.house[1])*100)} % Vermögen`:"",p.ship!=null?`${kEin(p.ship,1)} ${KINDS[p.ship][0]}`:""].filter(Boolean).join(", ")};
// Kapitel geschafft, wenn keine Pflichtaufgabe daraus mehr offen ist (abgelegte zählen nicht)
const carKapDone=k=>CAR.filter(m=>m.kap===k&&!m.opt).every(m=>S.car.done[m.id]||S.car.shelf.includes(m.id));
function carFinish(id){const c=S.car,m=CARM[id];delete c.act[id];c.done[id]=carDay();if(m.endf)CARON[m.endf]?.();carPay(m);say(`${m.opt?"Vertiefung":"Aufgabe"} geschafft: ${m.ti}. Lohn: ${carPayText(m)}.`);
 const kap=!m.opt&&!c.kap[m.kap]&&carKapDone(m.kap)?m.kap:0;if(kap)c.kap[kap]=carDay();c.news.push({done:id,kap});carFill()}
// Kapitel 9 ist freiwillig: Ja startet es, Nein geht mit Kapitel 10 weiter (später im Reiter Karriere nachholbar)
function carDark(yes){const c=S.car;if(!c)return;c.dark=yes?1:0;c.askd=1;carFill()}
// Lehrbrief: alle Pflichtaufgaben der Lernkapitel 1 bis 10 (Kapitel 9 nur, wenn gewählt) erledigt oder abgehakt
const carBrief=()=>!!S.car&&CAR.filter(m=>m.kap<=10&&!m.opt&&!(m.dark&&S.car.dark!==1)).every(m=>S.car.done[m.id]);
// Aufgaben ohne Lohn abhaken (ok(m) sagt, welche), danach die nächsten anbieten
function carOff(ok){const c=S.car;let n=0;for(const m of CAR)if(ok(m)&&!(c.done[m.id]>0)){delete c.act[m.id];delete c.post?.[m.id];c.offer=c.offer.filter(x=>x!==m.id);c.shelf=c.shelf.filter(x=>x!==m.id);c.done[m.id]=-carDay();n++}return n}
// Lernteil überspringen: alles bis Kapitel 10 abhaken
function carSkip(){const c=S.car;if(!c)return 0;const n=carOff(m=>m.kap<=10&&!(m.dark&&c.dark!==1));
 if(c.dark==null){c.dark=0;c.askd=1}for(let k=1;k<=10;k++)if(!c.kap[k])c.kap[k]=carDay();carFill();return n}
// Für Leute, die das Spiel kennen: nur die Übungen aus Kapitel 1 bis 8 abhaken, die echten Ziele bleiben
const KENNER=new Set(["L19","L25","L30i","L32","L34","L36","L48","L48c","L53","L54","L55","L58","L60","L63","L66","L69","L70","L71"]);
function carKenner(){const c=S.car;if(!c||c.kenn)return 0;c.kenn=1;const n=carOff(m=>m.kap<=8&&!KENNER.has(m.id));for(let k=1;k<=8;k++)if(!c.kap[k]&&carKapDone(k))c.kap[k]=carDay();carFill();return n}
// Einmal am Tag nachsehen, ob neue Aufgaben möglich sind (z. B. nach einem neuen Rang).
// Prüft alle laufenden Aufgaben, gibt die fertigen zurück (im Spieltakt); Frist abgelaufen: ab in die Mappe
function carStep(progress){const c=S.car;if(!c)return[];if(c.fillT!==carDay()){c.fillT=carDay();carFill()}const out=[],sn=season();if(c.sn!==sn){if(c.sn!=null)ev("jahreszeit");c.sn=sn}for(const id of carIds()){const m=CARM[id];if(m.fail&&(c.c[m.fail]||0)>(c.act[id].b[m.fail]||0)){delete c.act[id];c.done[id]=-carDay();say(`„${m.ti}“ ist gescheitert.`);karte(0,"Aufgabe gescheitert",m.ti,0,"",carInfo(m));c.news.push({fail:id});carFill();continue}const goals=carProg(id);
 if(!m.choice&&goals.every(([v,n])=>v>=n)){carFinish(id);out.push(id)}else if(m.frist&&S.t>c.act[id].t+frist(m.frist)&&m.lose){delete c.act[id];c.done[id]=-carDay();const w=Math.min(S.gold,m.pay.g||0);postGold("Karriere",-w);say(`Zu spät! „${m.ti}“ ist verloren${w?`, die Wette kostet dich ${w} Taler`:""}.`);karte(0,"Zeit abgelaufen",`${m.ti}${w?`. Die Wette kostet dich ${f0(w)} Taler`:""}.`,0,"",carInfo(m));c.news.push({fail:id});carFill()}else if(m.frist&&S.t>c.act[id].t+frist(m.frist)){delete c.act[id];c.shelf.push(id);say(`Zu spät für „${m.ti}“. Die Aufgabe liegt jetzt in der Mappe im Rathaus von ${T[HOME][0]}, ohne Nachteil.`);karte(0,"Zeit abgelaufen",`${m.ti}. Liegt jetzt in der Mappe im Rathaus von ${T[HOME][0]}, ohne Nachteil.`,0,"",carInfo(m));c.news.push({late:id});carFill()}else if(progress&&!m.choice)progress(id,goals)}return out}
// Entscheidung: die gewählte Folgeaufgabe beginnt sofort, die andere fällt weg
function carChoose(id,k){const c=S.car,m=CARM[id],ch=m?.choice?.[k];if(!c||!ch||!c.act[id])return false;delete c.act[id];c.done[id]=carDay();for(const[,to]of m.choice)if(to!==ch[1])c.done[to]=-carDay();carBegin(ch[1]);say(`Entschieden: ${ch[0]}.`);carFill();return true}
// Später: angeboten oder laufend in die Mappe des Stadtschreibers im Rathaus der Heimatstadt, dann rückt die nächste nach
function carShelve(id){const c=S.car,m=CARM[id];if(!c||!m||m.fix||!c.act[id]&&!c.offer.includes(id))return false;delete c.act[id];c.offer=c.offer.filter(x=>x!==id);if(!c.shelf.includes(id))c.shelf.push(id);say(`„${m.ti}“ liegt jetzt in der Mappe im Rathaus von ${T[HOME][0]}.`);carFill();return true}
// Ablehnen: aus der Mappe für immer streichen (gilt als übersprungen, ohne Lohn)
function carDrop(id){const c=S.car;if(!c?.shelf.includes(id))return false;c.shelf=c.shelf.filter(x=>x!==id);c.done[id]=-carDay();say(`„${CARM[id].ti}“ abgelehnt.`);const k=CARM[id].kap;if(!c.kap[k]&&carKapDone(k))c.kap[k]=carDay();carFill();return true}
// Wieder aufnehmen: nur vor Ort in der Heimatstadt (Schiff im Hafen oder Kontor), braucht einen freien Platz
function carTake(id){const c=S.car;if(!c||!c.shelf.includes(id))return"Diese Aufgabe liegt nicht in der Mappe.";if(!atTown(HOME))return`Die Mappe liegt im Rathaus von ${T[HOME][0]}: Leg dort an oder eröffne ein Kontor.`;
 if(carMain().length>=CARSLOTS)return`Du hast schon ${CARSLOTS} Aufgaben. Erledige erst eine oder leg eine in die Mappe.`;
 if(carMain().length+c.offer.length>=CARSLOTS)c.offer.pop();c.shelf=c.shelf.filter(x=>x!==id);carBegin(id);say(`„${CARM[id].ti}“ wieder aufgenommen.`);return null}
// Sprung zu einer Aufgabe (Überspringen, Tests): alle Pflichtaufgaben davor gelten als erledigt
function carGo(id){const c=S.car,i=CAR.findIndex(m=>m.id===id);if(!c||i<0)return;c.act={};c.offer=[];for(let j=0;j<i;j++)if(!CAR[j].opt)c.done[CAR[j].id]??=carDay();carBegin(id);carFill()}
// Neues Spiel als Karriere: wenig Geld, kein Kontor, wenig Ansehen. Erst die Vorgeschichte, dann die ersten Angebote
function freshCareer(){fresh(CAREER_HOME);S.gold=2000;S.cash=[];S.kon[HOME]=null;S.rep[HOME]=6;S.offers=S.offers.filter(o=>o.t!==HOME);S.log=[];S.box=[];S.boxN=0;
 say(`Dein Vater ist in einer Seeschlacht gefallen, sein Kontor in ${T[HOME][0]} ist verkauft, um die Schulden zu zahlen. Geblieben sind die ${S.ships[0].name}, ein Beutel Taler und ${CARF.wessel[0]}, der am Kai auf dich wartet.`);
 S.car=carNew();S.car.intro=1;carFill()}
// Karriere im laufenden Spiel zuschalten: Kapitel 1 und, wer schon eine Weile handelt, Kapitel 2 sind abgehakt,
// ebenso alles, was der Stand schon erfüllt (pre). Abgehakt heißt: ohne Taler, mit halbem Ansehen
function carJoin(){if(S.car)return 0;S.car=carNew();const c=S.car,old=S.t>120||S.rank>=1;let n=0;
 for(const m of CAR)if(m.kap===1||m.kap===2&&old||m.pre?.()){c.done[m.id]=-carDay();carPay(m,true);n++}
 for(const m of CAR)if(!c.kap[m.kap]&&carKapDone(m.kap))c.kap[m.kap]=carDay();
 if(S.t>90&&S.rank>=1)c.pir=90;c.news.push({join:n});carFill();say(`Die Karriere ist zugeschaltet. ${n} Aufgaben sind schon abgehakt.`);return n}

// Bestehende Plätze behalten. Ausgeblendete Aufgaben bleiben aktiv.
function carTracked(){
 const c=S.car;
 if(!c)return [];
 const act=c.act,visible=id=>CARM[id]&&act[id]&&!act[id].hiddenQuest;
 const slots=c.tracked??=[];
 for(let i=0;i<CARSHOW;i++)if(!visible(slots[i]))slots[i]=null;
 if(slots.includes(null)){
  const waiting=Object.keys(act).filter(id=>visible(id)&&!slots.includes(id))
   .sort((a,b)=>(act[b].pin||0)-(act[a].pin||0)||!!CARM[a].opt-!!CARM[b].opt||act[a].t-act[b].t);
  for(let i=0;i<CARSHOW&&waiting.length;i++)if(!slots[i])slots[i]=waiting.shift()
 }
 return slots.filter(Boolean)
}
function carPin(id){
 const c=S.car;
 if(!c?.act[id]||!CARM[id])return false;
 carTracked();
 const slots=c.tracked,i=slots.indexOf(id);
 if(i>=0){
  c.act[id].hiddenQuest=true;
  slots[i]=null
 }else{
  delete c.act[id].hiddenQuest;
  const free=slots.indexOf(null);
  slots[free<0?CARSHOW-1:free]=id
 }
 carTracked();
 return true
}
function carNext(id){
 if(id==="L22"){
  const j=S.jobs.find(o=>o.type==="lief"&&S.ships.some(s=>s.at===dest(o)))||S.jobs.find(o=>o.type==="lief");
  return [j?jobText(j)+" · im Rathaus abliefern":"Nimm im Rathaus einen Lieferauftrag an.",0,1]
 }
 const goals=carProg(id),i=goals.findIndex(([v,n])=>v<n);
 if(i<0)return [CARM[id].choice?"Entscheidung treffen":"Geschafft",0,1];
 const [v,n,label]=goals[i];
 const step=CARSTEPS[id]?.[i]||label;
 return [step,v,n]
}
const CARSTEPS={
 L01:["{{Zieh mit dem Finger|Zieh mit gedrückter Maustaste}} über die Karte."],
 L02:["{{Spreize zwei Finger|Klick oben rechts auf +}}.","{{Zieh zwei Finger zusammen|Klick oben rechts auf −}}."],
 L04:["Mit − ganz herauszoomen."],
 L05:["Drück oben auf Pause.","Wähle oben 1×.","Wähle oben 5× oder schneller."],
 L06:["{{Tipp|Klick}} auf Rostocks roten Punkt und segle hin."],
 L07:["{{Drück lange|Mach einen Rechtsklick}} auf einen roten Stadtpunkt.","Erreiche den Zielhafen."],
 L09:["{{Tipp|Klick}} auf ein Stadtbild.","Öffne ein Gebäude.","Geh zurück zur Seekarte."],
 L10:["{{Tipp|Klick}} oben links auf dein Geld, das ist das Kontorbuch.","Kontorbuch → oben auf „Chronik“ {{tippen|klicken}}."],
 L11g:["{{Tipp|Klick}} rechts auf die Glocke.","{{Tipp|Klick}} im Fenster der Glocke auf das Zahnrad."],
 L12:["Nur auf See: {{Tipp|Klick}} die Möwe an, während sie segelt.","{{Tipp|Klick}} unten auf ☰ Flotte."],
 L13:[`Kaufe im Markt von ${CAREER_CITY} 10 Salz.`],
 L13b:[`Markt von ${CAREER_CITY}: rotes Band mit der Schriftrolle am Buch öffnen und eine Aufgabe annehmen.`]
};

// Kurze Einführung: eine echte Lieferung statt der ersten zwei Lernkapitel.
function quickVoyage(){
 const c=S.car;
 if(!c||c.quick||c.kap[2]||S.jobs.length>=4||!present(CAREER_HOME)||c.done.L22)return false;
 const o={id:S.nid++,type:"lief",t:CAREER_HOME,to:13,g:3,n:10,pay:600,rep:0,due:S.t+120,end:S.t+120,lesson:true};
 if(accept(o))return false;
 c.quick=true;
 for(const m of CAR)if(m.kap<=2){
  const id=m.id;
  delete c.act[id];delete c.post[id];
  c.offer=c.offer.filter(x=>x!==id);c.shelf=c.shelf.filter(x=>x!==id);
  if(id!=="L22")c.done[id]??=-carDay()
 }
 c.kap[1]=carDay();carBegin("L22");c.tracked=["L22"];
 return true
}

// Familiengeschichten. Die Spielstände enthalten nur Fortschritt und Entscheidungen.
const TALE_TEXT={
 "S01": [
  "Der Ring im Netz",
  "Ein Fischer aus Bergen zieht einen Siegelring mit Falken aus dem Netz. Es ist der Zweitring deines Vaters, den er nie abgelegt hat. Wie kam er ins Meer, so weit weg vom Ort der Schlacht?"
 ],
 "S02": [
  "Was wirklich geschah",
  "Ein Matrose des Seeadlers lebt noch, versteckt in Oslo. Er erzählt: Jemand hat den Kurs des Konvois an die Piraten verkauft."
 ],
 "S03": [
  "Der Verräter im Rat",
  `Die Spur führt ins Rathaus von ${CAREER_CITY}: Ein Ratsherr hat damals Geld von Haus Vandersee bekommen. Beweise liegen in einem Kontorbuch in Rostock.`
 ],
 "S04": [
  "Das Eis gibt nichts zurück",
  "Ein Schiff steckt im Eis vor Oulu fest, die Mannschaft hungert. Nur ein Schiff mit hoher Güte kommt durch die Eisfelder."
 ],
 "S05": [
  "Die Glocke von Köln",
  "Die neue Kirchenglocke von Köln ist schwer, der Rhein flach: Keine Kogge kommt damit hinauf. Wer sie auf einem leichten Schiff heil über den Fluss bringt, dessen Name wird eingraviert."
 ],
 "S06": [
  "Pest im Hafen",
  "In Bremen bricht eine Seuche aus. Die Stadt braucht Salz, Essig (Wein) und Tuch, sonst stirbt sie leer. Wer hinfährt, riskiert seine Mannschaft."
 ],
 "S07": [
  "Feuer im Speicherviertel",
  `Nachts brennt das Speicherviertel von ${CAREER_CITY}. Dein Kontor ist in Gefahr, und das von Haus Tamm direkt daneben.`
 ],
 "S08": [
  "Die Braut aus Nowgorod",
  "Okkes Tochter soll nach London heiraten. Die Mitgift: Pelzmäntel, Schmuck und Bernstein. Ihr Bruder ist dagegen und hat Piraten bezahlt."
 ],
 "S09": [
  "Das Wrack der Seeadler",
  "Taucher haben ein Wrack gefunden: der Seeadler. In der Kajüte liegt vielleicht das Logbuch deines Vaters."
 ],
 "S10": [
  "Der Sundwächter",
  "Am Sund verlangt ein falscher Zöllner mit drei Kriegsschiffen Gebühren von allen. Die Hanse will ihn weghaben, ohne Krieg mit dem König."
 ],
 "S11": [
  "Die Mönche von Wolkenrode",
  "Ein Kloster an der Küste braucht Wachs und Wein für das große Fest. Dafür bieten die Mönche ihr Geheimrezept für Kräuterlikör."
 ],
 "S12": [
  "Der Schuldner",
  "Die Witwe Ahlers schuldet halb Bremen Geld. Sie bittet dich um einen Kredit, sonst nimmt man ihr das Haus und das letzte Schiff."
 ],
 "S13": [
  "Das Rennen um den Hering",
  "Der Heringszug ist da. Wer als Erster mit Salz bei den Fischern ist, kauft den ganzen Fang."
 ],
 "S14": [
  "Der verschwundene Kapitän",
  "Tidekes Bruder ist mit seinem Schiff verschwunden. Zuletzt gesehen nahe einer Nebelbank."
 ],
 "S15": [
  "Die Hansetagsrede",
  "Auf dem Hansetag sollst du für deine Stadt sprechen. Vorher brauchst du Verbündete: drei Bürgermeister müssen dir ihre Stimme versprechen."
 ],
 "S16": [
  "Bernsteinräuber",
  "Jemand plündert nachts die Bernsteinstrände. Alheyd vermutet die Grotkops, doch es sind Leute aus Königsberg selbst, die hungern."
 ],
 "S17": [
  "Der Maler aus Brugge",
  "Ein berühmter Maler will dein Porträt für das Rathaus malen. Er braucht seltene Farben: Lapis aus dem Süden, Bernstein, Honig."
 ],
 "S18": [
  "Der falsche Erbe",
  "Ein Fremder taucht auf und behauptet, der ältere Sohn von Hinrich Valk zu sein. Er will das halbe Vermögen."
 ],
 "S19": [
  "Das Geisterschiff",
  "Fischer sehen nachts ein Schiff ohne Mannschaft treiben, mit brennender Laterne. Wer es birgt, darf behalten, was an Bord ist."
 ],
 "S20": [
  "Die Gesandtschaft",
  "Ein Fürst aus dem Osten schickt Gesandte. Sie müssen sicher, schnell und standesgemäß von Nowgorod nach Stockholm reisen."
 ],
 "S21": [
  "Meuterei",
  "Auf einem deiner Schiffe meutert die Mannschaft: zu wenig Heuer, zu lange auf See. Der Maat stellt Forderungen."
 ],
 "S22": [
  "Der Turm von Edinburgh",
  "Edinburgh will einen Leuchtturm, aber die Stadt ist pleite. Der Baumeister bietet: Du zahlst, die Stadt nennt ihn nach dir."
 ],
 "S23": [
  "Spione der Krone",
  "Ein König will die Hanse ausspionieren und bezahlt gut für Kopien der Kontorbücher. Mette kennt den Mittelsmann."
 ],
 "S24": [
  "Die Schatzkarte des Abts",
  "Der begnadigte Abt erzählt von einer Beute, die er vor Jahren auf einer Schäre vergraben hat. Seine Karte ist in drei Teile gerissen."
 ],
 "S25": [
  "Die große Flut",
  "Eine Sturmflut zerstört Deiche bei Bremen und Edinburgh. Felder stehen unter Wasser, Getreide wird knapp."
 ],
 "S26": [
  "Der Bernsteinthron",
  "Ein Fürst bestellt einen Thron mit Bernsteineinlagen. Alheyd braucht dafür Bernstein, Schmuck und die besten Tischler aus Köln."
 ],
 "S27": [
  "Kaperbrief",
  "Die Hanse stellt dir einen Kaperbrief gegen einen fremden Fürsten aus: Kapern ist jetzt erlaubt, gegen seine Schiffe."
 ],
 "S28": [
  "Der letzte Lotse",
  "Ohm Wessel ist alt. Er will ein letztes Mal hinaus, zu der Stelle, an der der Seeadler sank."
 ],
 "S29": [
  "Die eigene Kogge",
  "Claus will vor dem Ruhestand ein Meisterschiff bauen, das deinen Familiennamen trägt: die Neue Seeadler."
 ],
 "S30": [
  "Bundesvogt",
  "Westphal tritt ab. Die Hanse sucht einen Bundesvogt, der alle Städte zusammenhält. Drei Prüfungen: Geld, Schutz, Gerechtigkeit."
 ],
 "S31": [
  "Der Kopfgeldjäger",
  "Die Hanse hat einen Kopfgeldjäger auf dich angesetzt: Jarre Hollenbek mit einem schnellen Kriegsschiff. Er taucht immer wieder auf."
 ],
 "S32": [
  "Kinder des Hafens",
  `Im Hafen von ${CAREER_CITY} leben Waisenkinder von Seeleuten, die nicht zurückkamen. Wie du einst.`
 ],
 "E1": [
  "Entführt",
  "Ohm Wessel (oder, wenn er nicht mehr lebt, die Wirtin Ilsabe) verschwindet über Nacht. Ein Brief mit einem Falkensiegel fordert 50.000 Taler. Doch wer zahlt, sieht niemanden wieder. Die einzige Spur: ein Kartenausschnitt im Brief, unscharf, nur Küstenlinie."
 ],
 "E2": [
  "Tod im Kontor",
  "Dein treuester Verwalter wird tot im Kontor gefunden. Gift. Die Bücher sind manipuliert, es fehlen 80.000 Taler."
 ],
 "E3": [
  "Die Hanse zerbricht",
  "Drei Städte wollen die Hanse verlassen und sich einem König anschließen. Ohne sie fehlt halber Handel."
 ],
 "E4": [
  "Der schwarze Winter",
  `Ein Jahrhundertwinter friert die Ostsee zu. In ${T[0][0]}, ${T[3][0]}, ${T[5][0]} und ${T[20][0]} geht das Brot aus, und du bist einer der wenigen, die noch fahren. Zuerst entscheidest du: Nimmst du Wucherpreise und wirst reich, aber verhasst? Oder verlangst du den normalen Preis, und die Städte vergessen es dir nie? Danach bringst du jeder der vier Städte 125 Getreide ins Rathaus, zusammen 500, eine nach der anderen. Eine Frist gibt es nicht, und du kannst auch in mehreren Fuhren liefern.`
 ]
};
const TALES=(()=>{
 const visit=(t,txt,place="rathaus",fee=0)=>({t,txt,place,fee}),
 goods=(t,...cargo)=>({...visit(t,"Waren übergeben"),cargo}),
 pay=(t,fee,txt)=>visit(t,txt,"rathaus",fee),
 talk=(t,txt="Zeugen befragen",fee=0)=>visit(t,txt,"schenke",fee),
 ask=(...towns)=>towns.map(t=>talk(t)),
 choice=(...options)=>({txt:"Entscheide dich",options}),
 count=(key,n,txt)=>({key,n,txt}),wait=n=>({wait:n,txt:n+" Tage warten"}),
 test=(txt,ok)=>({txt,ok}),board=(t,txt,check=()=>true)=>({...visit(t,txt),board:check}),
 land=(t,txt,damage=100)=>({...visit(t,txt),land:damage}),
 sea=(txt,n=1,ships=1)=>({txt,sea:n,ships}),
 nest=count("versteck",1,"Ein Piratenversteck ausheben"),fight=count("sieg",1,"Ein Piratengefecht gewinnen"),
 roll=t=>({...talk(t,"Würfeln · ab 4 gewinnst du"),dice:true}),
 plan=(rank,reward,steps,extra={})=>({rank,reward,steps,...extra});
 return {
 S01:plan(2,0,[talk(0,"Ring beim Fischer auslösen",500),...ask(14,13,10)],{rep:[10,5]}),
 S02:plan(0,800,[board(17,"Matrosen aufnehmen"),land(10,"Matrosen zum Rat begleiten")],{after:"S01",limit:35}),
 S03:plan(0,0,[choice(["In Rostock einbrechen",0,0,-5,13],["Im Badehaus bestechen",1200,0,0,13]),choice(["Öffentlich anklagen",0,0,5,10],["Ratsherrn erpressen",0,5000,-3,10])],{after:"S02",when:()=>S.mayor.length>0}),
 S04:plan(4,4000,[goods(3,[0,40],[2,40])],{season:3,limit:20}),
 S05:plan(5,6000,[board(20,"Glocke laden · leichtes Schiff, 40 Platz frei",s=>!tiefK(s.k,21)&&space(s)>=40),land(21,"Glocke abladen · höchstens 10 Punkte Schaden",10)],{rep:[21,15]}),
 S06:plan(0,0,[goods(20,[3,100],[13,50],[6,50])],{wealth:100000,limit:30,all:3,random:true}),
 S07:plan(0,0,[choice(["Eigenen Speicher retten"],["Tamm helfen",0,0,2]),goods(10,[10,80],[1,80])],{when:()=>!!S.kon[10],random:true,rep:[10,8]}),
 S08:plan(4,5000,[board(5,"Braut an Bord nehmen"),land(22,"Braut an Land begleiten"),goods(22,[26,20],[28,10],[7,30])]),
 S09:plan(0,0,[talk(0,"Taucher anheuern",600),sea("Drei Tage beim Wrack ankern",3),visit(10,"Logbuch entziffern lassen")],{after:"S02",point:"wreck"}),
 S10:plan(5,8000,[sea("Sieben Tage mit drei Schiffen am Sund ankern",7,3),choice(["Angreifen"],["Verhandeln · 70 Ansehen",0,0,0,14])],{point:"sund",j:1}),
 S11:plan(2,2400,[goods(6,[13,40],[9,30])],{limit:25,rep:[6,5]}),
 S12:plan(3,0,[choice(["Darlehen vergeben",10000,0,4,20],["Holk übernehmen",Math.round(KINDS[2][3]/2),0,0,20])]),
 S13:plan(0,3000,[goods(14,[3,100])],{season:2,limit:18,rep:[14,8]}),
 S14:plan(3,0,[...ask(19,20,23),sea("Im Nebel beim Suchkreis ankern"),fight],{point:"fog"}),
 S15:plan(5,0,[goods(0,[0,40]),pay(1,1500,"Für den Rat spenden"),pay(2,3000,"Hafenkredit finanzieren")],{all:5}),
 S16:plan(4,0,[talk(9),talk(8),choice(["Räuber melden",0,4000],["Arbeit in eigener Bernsteindreherei anbieten"])]),
 S17:plan(5,0,[goods(10,[19,20],[7,20],[9,20]),wait(30)],{rep:[10,10]}),
 S18:plan(0,0,[visit(10,"Taufbuch anfordern"),test("Logbuch aus S09 vorlegen",()=>taleDone("S09")),...ask(0,17),visit(10,"Erbrecht vor dem Rat verteidigen")],{wealth:300000,rep:[10,10]}),
 S19:plan(0,0,[sea("Bei Nacht im Suchkreis ankern"),choice(["Ladung bergen · Ansteckungsgefahr",0,6000],["Ladung versiegeln",0,0,3])],{season:2,point:"ghost",random:true}),
 S20:plan(6,10000,[board(5,"Bewaffnetes Schiff mit Güte über 130 bereitstellen",s=>grade(s)>130&&s.guns>0),land(2,"Gesandte absetzen · höchstens 20 Punkte Schaden",20)],{j:1}),
 S21:plan(0,0,[choice(["Zusatzheuer zahlen",0,0,2],["Rädelsführer absetzen",0,0,-2],["Zweites Schiff zum Einholen schicken"])],{when:()=>S.ships.length>=8,random:true}),
 S22:plan(5,0,[test("Leuchtturm in Edins’ Burg stiften",()=>has(23,2)),goods(23,[10,100])],{rep:[23,15]}),
 S23:plan(0,0,[choice(["Bücher verkaufen",0,10000,-5],["Spion entlarven",0,0,5],["Falsche Bücher liefern",0,5000,2])],{when:()=>S.car.dark===1}),
 S24:plan(0,20000,[roll(17),talk(0,"Kartenteil kaufen",1500),goods(8,[2,30]),sea("An der Schäre ankern")],{when:()=>S.car.done.F39b>0,point:"abbot"}),
 S25:plan(0,0,[goods(20,[0,150],[1,50]),goods(23,[0,150],[1,50])],{season:3,limit:30,random:true,rep:[20,10]}),
 S26:plan(6,20000,[goods(9,[7,100],[28,30],[1,50]),board(9,"Thron laden · Güte über 140",s=>grade(s)>140),land(5,"Thron übergeben")],{j:1}),
 S27:plan(0,8000,[count("prise",5,"Fünf Piratenschiffe als Prise nehmen")],{when:()=>S.car.done.F28a>0,j:1}),
 S28:plan(6,0,[board(10,"Wessel an Bord nehmen"),sea("Mit Wessel am Wrack ankern und den Kranz ablegen"),land(10,"Wessel heimbringen")],{after:"S09",point:"wreck",beforeWinter:true}),
 S29:plan(5,0,[goods(10,[1,200],[5,80],[17,60],[6,40]),wait(90),test("Flottenplatz für die Neue Seeadler freihalten",()=>!fleetFull())]),
 S30:plan(6,0,[pay(10,100000,"Bundeskasse füllen"),count("versteck",10,"Zehn Verstecke ausheben"),test("In fünf Städten Bürgermeister sein",()=>S.mayor.length>=5)],{after:"E3",all:10,j:3}),
 S31:plan(0,0,[choice(["Jarre im Kampf stellen"],["Dreimal entkommen"],["Freikaufen · 40 Ansehen",5000,0,0,2])],{when:()=>(S.car.c.kapern||0)>=10}),
 S32:plan(3,0,[test(`Ein Bürgerhaus in ${CAREER_CITY} bereitstellen`,()=>S.homes[10][1]>0),goods(10,[0,50],[6,30])],{rep:[10,15]}),
 E1:plan(0,0,[roll(17),fight,talk(8,"Gerücht kaufen",500),goods(8,[2,20]),visit(2,"Bademeister bestechen","bad",1200),sea("An der Schäre ankern"),count("befreit",1,"Das Versteck Falkenschäre ausheben")],{wealth:600000,point:"rescue",all:10,j:2}),
 E2:plan(0,0,[... [10,13,20].map(t=>visit(t,"Bücher vergleichen","kontor")),talk(13,"Wer hatte Zugang? Der Schreiber trug den einzigen Schlüssel."),talk(20,"Die Wache bestätigt das Alibi des Verwalters."),choice(["Schreiber beschuldigen",0,80000,5],["Verwalter beschuldigen",0,0,-8])],{wealth:1000000,j:1}),
 E3:plan(6,0,[goods(0,[0,120]),pay(2,15000,"Bündnis finanzieren"),nest],{all:5,j:1}),
 E4:plan(0,0,[choice(["Wucherpreise verlangen",0,30000,-15],["Zu normalen Preisen verteilen",0,0,15]),...[0,3,5,20].map(t=>goods(t,[0,125]))],{season:3,random:true,j:1,when:()=>S.t>=720})
 }
})();
const taleDone=id=>!!S.car?.tales?.done[id];
function taleBook(){
 return S.car.tales??={runs:{},done:{},ready:{},past:[]}
}
function taleAllowed(id){
 const m=TALES[id],c=S.car,b=c?.tales;
 return !!(c&&m&&!b?.runs[id]&&!b?.done[id]&&S.rank>=m.rank&&(!m.after||taleDone(m.after))&&(!m.wealth||worth()>=m.wealth)&&(!m.when||m.when())&&
 (m.season==null||season()===m.season)&&(!m.beforeWinter||season()!==3)&&(!m.random||b?.ready[id]))
}
// Höchstens so viele Geschichten stehen gleichzeitig da: erst die laufenden, der Rest rückt nach, sobald eine geschafft ist
const TALEMAX=3;
const taleOffen=()=>Object.keys(TALES).filter(id=>id[0]==="S"&&taleAllowed(id)).slice(0,Math.max(0,TALEMAX-Object.keys(S.car?.tales?.runs||{}).length));
// Laufende: was eine Frist hat zuerst, dann was am weitesten ist
const taleLauf=()=>Object.entries(S.car?.tales?.runs||{}).sort(([a,x],[b,y])=>(TALES[a].limit?x.start+TALES[a].limit:1e9)-(TALES[b].limit?y.start+TALES[b].limit:1e9)||y.i-x.i);
function taleStep(id,r){
 if(r.extra)return r.extra;
 return TALES[id].steps[r.i]
}
function taleStart(id){
 if(!taleAllowed(id))return false;
 const b=taleBook();
 b.runs[id]={i:0,start:S.t,since:S.t,log:[],paid:{},base:{...S.car.c},days:0};
 if(id==="E2")postGold("Ereignis",-80000);
 if(id[0]==="E")(b.news??=[]).push(id);
 say("Neue Geschichte: "+TALE_TEXT[id][0]);return true
}
function talePoint(id){
 const point=TALES[id].point;
 return xy(nearFree(({wreck:[1550,1230],fog:[530,1110],sund:SUND,abbot:[1450,810],rescue:[1630,980],ghost:[730,1200]})[point]))
}
function taleCircle(id,r){
 const [x,y]=talePoint(id),z=taleStep(id,r).sea||taleStep(id,r).key==="befreit"?65:Math.max(85,600/2**r.i);
 return [x+z*.28,y-z*.24,z]
}
// Geschichten zahlen nach der Lohnregel, Aufwand nach Grundlohn
const taleLohn=m=>m.reward?lohn(m.reward):0;
function taleFinish(id,r){
 const m=TALES[id],b=taleBook();
 const gain=taleLohn(m);karte(1,"Geschichte geschafft",TALE_TEXT[id][0],gain||0,"Geschichten",TALE_TEXT[id][1]);
 if(m.rep)fame(...m.rep);
 if(m.all)T.forEach((_,t)=>fame(t,m.all));
 if(id==="S04"||id==="S14"){
  const c=newCap(id==="S04"?3:23,false);c.name=id==="S04"?"Reimar":"Tidekes Bruder";c.sk[1]=5;delete c.until;S.caps.push(c)
 }
 if(id==="S06"&&!has(20,3)&&!building(20,"f",3))S.found[20].push(3);
 if(id==="S25")fame(23,10);
 if(id==="S24")S.jokers=(S.jokers||0)+1;
 if(m.j)S.jokers=(S.jokers||0)+m.j;
 if(id==="S29"){const s=newShip(10,10,60);s.name="Neue Seeadler";S.ships.push(s)}
 if(id==="E1")S.houses[0].w=0;
 if(id==="S30")say("Die Siegel der Städte liegen vor dir. Als Bundesvogt führst du den Bund. Deine Reise geht weiter.");
 b.done[id]={day:S.t,log:r.log,choice:r.choice};delete b.runs[id];
 say("Geschafft: "+TALE_TEXT[id][0]+(gain?" · "+gain.toLocaleString("de-DE")+" Taler":"")+(m.j?` · ${m.j} Meisterbrief${m.j>1?"e":""}`:""))
}
function taleAdvance(id,r){
 r.i++;r.paid={};r.since=S.t;r.days=0;delete r.extra;
 if(id==="E1"&&TALES[id].steps[r.i]?.key==="befreit")rescueCamp();
 if(!TALES[id].steps[r.i])taleFinish(id,r)
}
function taleFail(id,reason){
 const b=taleBook();delete b.runs[id];b.past.unshift(id+" · "+reason);
 say(TALE_TEXT[id][0]+": "+reason+". Neuer Versuch im Geschichtenbuch möglich.");
 karte(0,reason==="Frist verpasst"?"Zeit abgelaufen":reason,TALE_TEXT[id][0]+". Neuer Versuch im Geschichtenbuch möglich.",0,"",TALE_TEXT[id][1])
}
function taleDay(){
 if(!S.car)return;
 const b=taleBook();
 for(const [id,m] of Object.entries(TALES)){
  if(m.random&&!b.done[id]&&!b.ready[id]&&S.t>30&&(m.season==null||season()===m.season)&&R()<.025)b.ready[id]=true;
  if(id[0]==="E"&&Object.keys(b.runs).length<TALEMAX&&taleAllowed(id))taleStart(id)
 }
 if(b.due&&S.t>=b.due){delete b.due;const v=R()<.85?11500:0;if(v)postGold("Geschichten",v);say(v?"Ahlers zahlt 11.500 Taler zurück.":"Die Witwe ist zahlungsunfähig.")}
 if(b.annual&&S.t>=b.annual){b.annual+=360;postGold("Geschichten",5000)}
 for(const [id,r] of Object.entries(b.runs)){
  const m=TALES[id],q=taleStep(id,r);
  if((m.limit&&S.t>r.start+m.limit)||(m.beforeWinter&&season()===3)){taleFail(id,"Frist verpasst");continue}
  if(r.ship&&!shipOfId(r.ship)){taleFail(id,"Schiff verloren");continue}
  if(q.key==="befreit"&&!taleCount(r,q)&&!S.nests.some(n=>n.rescue))rescueCamp();
  if(q.sea){
   const [x,y,z]=taleCircle(id,r);
   const nearby=S.ships.filter(s=>s.at<0&&s.anchor&&Math.hypot(s.anchor[0]-x,s.anchor[1]-y)<=z);
   r.days=nearby.length>=q.ships&&(!r.ship||nearby.some(s=>s.id===r.ship))?r.days+1:0
  }
  if(q.wait&&S.t>=r.since+q.wait||q.key&&taleCount(r,q)>=q.n||q.sea&&r.days>=q.sea)taleAdvance(id,r)
 }
}
// Ein Schritt in ganzen Worten
function taleSatz(q){const wo=q.t==null?"":`${T[q.t][0]}, ${({rathaus:"Rathaus",schenke:"Schenke",bad:"Badehaus",kontor:"Kontor"})[q.place]}`;
 if(q.cargo)return`Bring ${q.cargo.map(([g,n])=>n+" "+G[g][0]).join(", ")} nach ${T[q.t][0]} und gib es im Rathaus ab`;
 if(q.options)return"Entscheide dich: "+q.options.map(o=>o[0]).join(" oder ");
 return(wo?wo+": ":"")+q.txt+(q.fee?` (${f0(q.fee)} Taler)`:"")}
// Weg durch die Geschichte: erledigt, jetzt dran, und was als Lieferung noch kommt. Andere Schritte bleiben eine Überraschung
function taleWeg(id,r){const A=TALES[id].steps,o=[];let z=0;A.forEach((q,i)=>{if(i<r.i)o.push(["ok",q.options?"Entschieden: "+(r.log.find(l=>q.options.some(x=>x[0]===l))||q.options[r.choice]?.[0]||""):taleSatz(q)+(q.dice&&r.wurf?`, gewonnen mit einer ${r.wurf}`:"")]);else if(i===r.i)o.push(["jetzt",taleSatz(taleStep(id,r))]);else if(q.cargo)o.push(["",taleSatz(q)]);else z++});
 if(z)o.push(["",z>1?`Danach noch ${z} weitere Schritte`:"Danach noch ein weiterer Schritt"]);return o}
const taleCount=(r,q)=>(S.car.c[q.key]||0)-(r.base[q.key]||0);
function taleCargo(t,g,n){
 let left=n;
 for(const x of deliverySources(t)){
  const have=x.hold[g],take=Math.min(left,have);if(!take)continue;
  x.paid[g]*=(have-take)/have;x.hold[g]-=take;left-=take;S.stock[t][g]+=take;
  if(!left)break
 }
 return n-left
}
function taleAct(id,i,opt=0){
 const b=S.car?.tales,r=b?.runs[id];if(!r||i!==r.i)return "Dieser Schritt ist bereits vorbei.";
 const q=taleStep(id,r),o=q.options?.[opt],t=o?.[4]??q.t;
 if(q.options&&!o)return "Wähle einen Weg.";
 if(t!=null&&!atTown(t))return "Ein Schiff oder Kontor in "+T[t][0]+" fehlt.";
 if(q.ok&&!q.ok()||q.sea||q.key||q.wait)return "Das Ziel ist noch offen.";
 if(q.cargo){
  for(const [g,n] of q.cargo){const a=r.paid[g]||0;r.paid[g]=a+taleCargo(t,g,n-a)}
  if(q.cargo.some(([g,n])=>r.paid[g]<n))return "Noch offen: "+q.cargo.filter(([g,n])=>r.paid[g]<n).map(([g,n])=>(n-r.paid[g])+" "+G[g][0]).join(", ")
 }
 let wurf="";if(q.dice){const n=r.wurf=1+Math.floor(R()*6);wurf=`Du würfelst ${n}. `;if(n<4)return wurf+"Versuch es noch einmal."}
 if(q.board){
  const s=S.ships.find(s=>s.at===t&&q.board(s));
  if(!s)return "Ein passendes Schiff muss hier anlegen.";
  r.ship=s.id;r.hp=s.hp
 }
 if(q.land){
  const s=shipOfId(r.ship);
  if(!s||s.at!==t)return (s?.name||"Das Schiff")+" muss hier anlegen.";
  if(r.hp-s.hp>q.land){taleFail(id,"Zu großer Rumpfschaden");return "Zu viel Schaden. Starte die Fahrt erneut."}
  delete r.ship
 }
 let cost=o?.[1]||q.fee||0;
 if(id==="S21"&&opt===0)cost=Math.ceil(sum(S.ships.map(s=>s.crew))*WAGE*30);
 if(cost>S.gold)return "Dir fehlen "+Math.ceil(cost-S.gold)+" Taler.";
 if(o){
  if(id==="S10"&&opt===1&&S.rep[14]<70||id==="S31"&&opt===2&&S.rep[2]<40)return "Zu wenig Ansehen vor Ort.";
  if(id==="S12"&&opt===1&&fleetFull())return "Halte einen Flottenplatz frei.";
  if(id==="S16"&&opt===1&&!kontors().some(k=>k.biz[7]))return "Baue zuerst eine Bernsteindreherei.";
  r.log.push(o[0]);r.choice=opt;
  if(o[2])postGold("Geschichten",o[2]);if(o[3])T.forEach((_,j)=>fame(j,o[3]));
  if(id==="S03"&&i===1){if(opt)b.annual=S.t+360;else S.houses[0].w*=.7}
  if(id==="S07"&&opt){S.houses[3].feud=false;S.houses[3].mood=60}
  if(id==="S12"){if(opt)S.ships.push(newShip(2,20));else b.due=S.t+360}
  if(id==="S19"&&!opt&&R()<.35)S.ships[0].pest=S.t+10;
  if(id==="S10"&&!opt||id==="S31"&&opt!==2||id==="S21"&&opt===2){
   r.extra=id==="S21"?{key:"seekonvoi",n:1,txt:"Auf See zwei Schiffe zum Konvoi verbinden"}:opt?{key:"entkommen",n:3,txt:"Dreimal entkommen"}:{key:"sieg",n:1,txt:"Pirat besiegen"};
   r.base={...S.car.c};return "Neuer Schritt: "+r.extra.txt
  }
 }
 if(cost)postGold("Geschichten",-cost);
 taleAdvance(id,r);
 return wurf+(taleDone(id)?"Geschafft: "+TALE_TEXT[id][0]:"Etappe geschafft.")
}

function rescueCamp(){
 const [x,y]=talePoint("E1"),arms=kit(34,12);
 const n={id:S.nid++,name:"Falkenschäre",x,y,found:true,guns:sum(arms),arms,crew:32,loot:7500,cool:0,rescue:true};
 S.nests.push(n);say("Auf der Falkenschäre halten die Entführer ihre Geisel fest.")
}
