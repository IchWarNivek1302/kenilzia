# Stand der Nachtarbeit (Kenilzia)

Diese Datei sagt, was fertig ist und was als Nächstes kommt. Bei „weiter“: hier lesen und am ersten offenen Punkt weitermachen, ohne nachzufragen.
## 26.12.2026 · Bildaufträge für ChatGPT (nichts am Spiel geändert)
- `werkzeug/bildauftraege.md`: die 15 wichtigsten Bilder und 3D-Modelle, die noch fehlen, als fertige Prompts mit Regeln und Startprompt. ChatGPT arbeitet sie selbst ab und lädt nach jedem zweiten hoch, nach `werkzeug/bildbogen/neu/`.
- Drin sind: eigene Stadtbilder für alle 24 Städte auf der Seekarte, sechs fehlende Häuser (das Spital zeigt bisher die Schule), Inseln fürs Seegefecht, zwölf Ansichten für Übersee, acht Ereignisbilder, 48 Raritäten und Vorräte, Fischerhütten, zwölf Bittsteller, dazu als 3D-Modelle Mannschaft, kleine Boote und Treibgut.
- `python3 werkzeug/bildcheck.py` zeigt, was schon da ist und was nicht passt. Nächster Schritt, sobald Bilder da sind: einbauen, wohin steht am Ende von `bildauftraege.md`.

## 26.12.2026 · kz-178
- Geld verleihen: Das Pfand war oft mehr wert als der Kredit, man verlor also nie etwas. Jetzt fehlt immer ein Teil, wenn jemand nicht zahlt: bei „grundsolide“ rund 5 %, „zuverlässig“ 10 %, „wackelig“ 15 %, „windig“ 25 %. Gerechnet wird mit dem, was die Stadt heute für die Ware zahlt. Was fehlen würde, steht vorher dabei.
- Ist die Ware bis dahin teurer geworden, geht der Überschuss an den Schuldner zurück. Ist kein Platz, verkauft der Pfandmeister sie und behält 10 %.
- Stunden geht nur noch einmal je Kredit. Vorher konnte man beliebig oft stunden und bekam jedes Mal 10 % mehr, bis doch gezahlt wurde. Danach zahlt nur noch etwa jeder Zweite.
- Gepfändete Ware hat jetzt einen Einkaufspreis, nämlich den Kredit. Vorher stand sie mit 0 im Kontor und der Verkauf sah nach reinem Gewinn aus.
- Pfandhaus am Handy: Bei Schuldnern, die nicht zahlen, stehen die Knöpfe unter dem Text und nicht mehr daneben.

## 26.12.2026 · kz-177
- Lernteil überspringen: Jede Aufgabe aus Kapitel 1 bis 10 hat jetzt einen Knopf „Überspringen“, in der Aufgabenliste, im Kontorbuch, im Fenster mit neuen Aufgaben, am Aushang und in der Mappe.
- Vorher geht ein Fenster auf, das kurz erklärt, was die Aufgabe gezeigt hätte: ein Bild aus dem Spiel mit nummerierten Ringen, dazu die Schritte. Dann „Überspringen“ oder „Selbst machen“. Solange du liest, steht die Zeit. Übersprungenes bringt keinen Lohn.
- Anleitung mit Bildern: alle zehn Kapitel zum Durchblättern, mit 75 Bildern. Dort lässt sich ein ganzes Kapitel oder der ganze Lernteil auf einmal überspringen, auch gleich beim Start eines neuen Spiels. Jederzeit unter Hilfe zu finden, die Suche dort zeigt auch die passenden Stellen.
- Karriere: Ist gerade keine Aufgabe da, steht jetzt dort, ab welchem Rang es weitergeht. Vorher hieß es, es gäbe noch keine weiteren Kapitel.
- Dunkles Aussehen: Das × zum Schließen der Fenster ist wieder zu sehen.

## 26.12.2026 · kz-176
- Geraubte Schiffe: Kapert ein Pirat ein Schiff von dir, kommt jedes Mal ein Kopfgeldauftrag, um es zurückzuholen. Ohne Frist, der Lohn kommt zum Kopfgeld dazu. Nach ein paar Tagen sichtet jemand den Dieb: Eine Schiffsglocke läutet, die Zeit steht, und für 2 Tage liegt ein großer Suchkreis auf der Karte. Das Fenster dazu zeigt, wer hinfahren kann und wie lange das dauert, ein Knopf schickt das Schiff los. Wer zu spät kommt, hört erst nach 14 Tagen wieder etwas. Kommt der Dieb in Sicht, hält der Zeitraffer noch einmal an.
- Der Auftrag steht in der Aufgabenliste, unter Lage und in der Glocke. In den Schenken weiß keiner, wo der Dieb steckt.
- Flotte: bis zu 50 Schiffe, bei jedem Rang. Vorher wuchs die Grenze mit dem Rang (4 plus 2 je Stufe).
- Handelszüge entern: Auf „Auto“ teilen sich deine Schiffe auf. Die langsamen halten die Wachen auf, die schnellen holen sich die Frachter. Gemessen mit drei guten Schiffen gegen einen Zug aus fünf: vorher im Schnitt 1 geentert, jetzt 3 bis 4. Steuerst du selbst, machen das die Begleiter mit „Angriff“, und der Befehl „Entern“ gilt auch auf „Auto“.
- Frachter bleiben bei ihren Wachen und laufen nicht mehr gleich alleine davon. Voll beladen sind sie langsamer, und manche streichen vor einem starken Gegner die Flagge.
- Verwalter: Der Knopf hieß immer „Verwalter einstellen“, auch wenn er längst da war. Jetzt steht da, dass er da ist und wie viele Aufträge er hat. Er kündigt nie, auch nicht bei leerer Kasse. Ausgeschaltete Aufträge verschwinden nicht mehr, sondern stehen als „pausiert“ da, mit „Weiter“ und den alten Preisen. Fällt ein Kontor an ein Handelshaus, warten seine Aufträge auf das nächste Kontor in dieser Stadt.
- Karte: Unter der Piratenflagge steht nicht mehr über jedem Händler „Sieg 90 %“. Die Siegchance zeigt der Kasten, wenn du ein Schiff antippst.
- Hilfe: neuer Eintrag „Geraubte Schiffe“, „Entern“ ergänzt.

## 25.12.2026 · kz-175
Neue Schauplätze im Seegefecht. Berg, Wracks und die nähere Kamera gehören jetzt immer dazu, alles andere kommt nur ab und zu, höchstens zwei Dinge auf einmal. Etwa die Hälfte der Gefechte hat etwas Besonderes, die ersten drei bleiben schlicht.
- Kamera: Einer gegen einen ist man bis zu doppelt so nah dran. Bei mehreren Schiffen geht sie von selbst so weit zurück, dass alle im Bild sind, auch neben der Übersicht und den Tafeln.
- Berginsel: hält Kugeln auf und versperrt die Sicht. Was dahinter liegt, sieht man erst beim Herumfahren, und manchmal lauert dort noch ein Pirat. Im Windschatten ist man langsamer.
- Enge: zwei Berge mit einer Lücke, durch die immer nur ein Schiff nach dem anderen passt.
- Eisberge (im Winter, im Norden öfter): treiben mit dem Wind, brechen unter Beschuss in Stücke. Wer einen rammt, hat ein Leck.
- Wracks: Ein gesunkenes Schiff bleibt halb unter Wasser liegen, hält Kugeln auf und ist im Weg. Antippen fährt hin: Taler, Ware, und aus eigenen Wracks werden Leute gerettet.
- Strömung: ein helles Band. Mit ihr schnell, gegen sie langsam, quer treibt sie ab. Im Belt und im Kanal häufiger.
- Böen und drehender Wind: Dunkle Flecken machen schneller. Fünf Sekunden bevor der Wind dreht, läutet eine Glocke.
- Gewitter: Wer sich auf der Karte in einem Gewitter trifft, kämpft auch darin, mit Regen und wenig Sicht. Glimmt ein Mast, schlägt gleich der Blitz ein. Große Schiffe trifft es öfter, ohne Segel halb so schlimm.
- Nacht am Leuchtturm: Man sieht nur, was nah ist, Licht hat oder im Lichtkegel liegt. Laterne an heißt weiter sehen und selbst gesehen werden (am PC Taste L).
- Wale: Taucht einer auf, kippen kleine Schiffe fast um. Wer auf ihn schießt, wird gerammt. Wer ihn in Ruhe lässt, dem hilft er manchmal gegen die anderen.
- Geisterschiff (ganz selten): Kugeln treffen nur, solange es leuchtet. Wer es erlöst, bekommt Gold, einen Meisterbrief und seine Laterne, dazu die Ehre „Geisterjäger“.
- Behoben: Schiffe blieben an Inseln und Ufern kleben, manchmal über eine Minute. Jetzt gleiten sie daran entlang und drehen sich frei, nur frontal läuft man noch auf.
- Hilfe: neuer Eintrag „Berge, Eis und Wetter im Gefecht“.

## 25.12.2026 · kz-174
- Wahlen: Am Wahltag bleibt die Zeit stehen, auch im Zeitraffer und auf der Schnellreise. Man gibt seine Stimme ab (Bürgermeister, Eldermann, die drei Gesetze beim Hansetag) und sieht danach, wer gewonnen hat, mit allen Stimmen. Auch eine Abwahl steht jetzt groß da, samt Nachfolger.
- Lieferaufträge fürs Rathaus: Was das Rathaus sucht, gibt es an diesem Markt solange nicht zu kaufen. Das gilt für angenommene Aufträge, offene Angebote, Briefe, Geschichten und Hauptaufgaben. Verkaufen geht weiter. Der Auftrag sagt, wo die Ware zuletzt günstig war, Frist und Lohn rechnen den Umweg mit.
- Seegefecht, Ergebnis: Ein besiegter Konvoi steht groß da („5 Schiffe besiegt!“, geentert und versenkt mit Bildern), und jedes Schiff bringt Ware und eine Bordkasse. Vorher zählte nur die Ladung des ersten Schiffs. Die Beute steht in einem eigenen Kasten.
- Ein geentertes Schiff fährt nicht mehr weiter: Ist die Flotte voll, wird es ausgeräumt und versenkt. Vorher ließ man es treiben, und es segelte einfach davon.
- Händler laden, was ihr Schiff und die Route hergeben: im Schnitt rund 80 % statt 12 bis 20 % voll, mit bis zu sechs Waren. Gemessen in Testspielen: Die Preise in den Städten bleiben gleich.
- Eigene Verluste: Sinkt ein Schiff oder kommen Piraten, gehen höchstens 40 % der Ladung verloren, beim Aufgeben 30 %. Der Rest wird gerettet. Dabei steht, was weg ist und was es im Einkauf wert war. Auch die Zöllner am Sund nehmen Schmugglern nur noch 40 %.
- Strafen: Wer nicht zahlt, wird gepfändet, mit 20 % Aufschlag, erst aus der Kasse, dann aus dem Lager vor Ort. Geächtet wird nur noch, wer Städte überfällt oder Stimmen kauft und erwischt wird. Laufende Ächtungen aus unbezahlten Strafen sind aufgehoben.
- Kapitän in der Lehre: Vorher steht da, wie lange er fehlt und wer solange führt. Danach kommt er von selbst zurück an Bord, auch wenn sein Schiff woanders liegt. Eine angehaltene Route geht dann weiter.
- Verwalter: Im Markt mit eigenem Kontor steht immer, dass er da ist und wie viele Aufträge er hat. Er war nie weg, nur ausgeblendet.
- Schiffsblatt: Die Reihe der Schiffsnamen lässt sich wischen, bleibt stehen und hat Pfeile. „Ganzer Konvoi“ und die Ladung sind zuklappbar, jedes Schiff darin lässt sich antippen. Steht ein Schiff im Konvoi, ist „Konvoi verlassen“ gleich oben, auch in der Flottenleiste.
- Werft: „Angebot der Werft“ und „Neubau nach Liste“ sind zuklappbar.
- Miete: Auf den Knöpfen steht jetzt „12 Taler am Tag“ und „Ansehen +3,6 im Monat“. Die Zahlen stimmten, man las sie nur leicht als Ansehen.

## 25.12.2026 · kz-173
- Aufgabenleiste: Hauptaufgaben stehen jetzt immer oben, Vertiefungen füllen nur den Rest. Beim ausführlichen Start belegten vorher fünf Vertiefungen alle Plätze, und die drei Hauptaufgaben fand man nur im Kontorbuch. Eine Vertiefung, die man selbst auswählt, bleibt sichtbar.
- Das erste Schiff heißt in neuen Karrieren wirklich „Möwe“, so wie in der Vorgeschichte und in den ersten Aufgaben. Vorher bekam es einen Zufallsnamen.
- Geschichte „Entführt“: Im Text stand noch eine Notiz („oder, wenn er nicht mehr lebt, …“). Sie ist weg.

## 25.12.2026 · kz-172
- Amtsgehalt halbiert: Ab Herr der Ostsee zahlt die Hanse 150 Taler am Tag, als Fürst der Kaufleute 300, als Erster der Hanse 500 (vorher 300, 600 und 1.000). Gehalt als Bürgermeister (60) und als Eldermann (250) bleibt.
- Gemessen in vier Testspielen über je 16 Jahre, jedes einmal mit altem und einmal mit neuem Gehalt: Im besten Spiel kamen 1415 vorher 36 % aller Einnahmen aus dem Amt, jetzt 20 %. Das Vermögen lag dort am Ende bei 4,0 statt 4,6 Mio, der Rang war derselbe. Bis Bundesvogt ändert sich nichts.
- Behoben: „ernennt dich zum Fürst der Kaufleute“ heißt jetzt „zum Fürsten“, ebenso bei Ratsherr, Ratsältester, Herr der Ostsee und Erster der Hanse.

## 25.12.2026 · kz-171
- Neue Töne: Alle 20 Tiere haben echte Laute statt der gebrummten, und die neun Figuren in der Stadt rufen beim Antippen etwas. Wo man dich nicht mag, kommt nur ein knappes „Hm“ oder „Was gibt's?“.
- Expeditionen klingen jetzt: Auslaufen, Heimkehr, niemand kehrt zurück, Land in Sicht, Schatz, Frage des Kapitäns, Meuterei, Treibeis, Korsaren, fremder Hafen, neue Niederlassung.
- Eigene Töne für neue Aufgabe, Auftrag abgeliefert, große Aufgabe, Großvorhaben, Hochzeit, Piraten in Sicht, gewonnenes Gefecht, Stapellauf, Stadtfest, Gründung und Aufstieg der eigenen Stadt, den ersten Besuch in einem Hafen, großen Einkauf (ab 40 Fass) und großen Verkauf (ab 3.000 Taler). Im Winter klingen Karte und verschneite Stadt anders. Die Schenke hat ein eigenes Lied, die Überseekarte im Rathaus auch.

## 24.12.2026 · kz-170
- Mehrspieler: Beim Geleit für einen Schatz wartet das Schiff jetzt, bis du dem Fremden geantwortet hast. Bei hohem Tempo war es vorher schon im Hafen, bevor man die Frage lesen konnte. Die Wartezeit zählt nicht zur Frist, nach 45 Tagen geht es ohne Antwort weiter.

## 24.12.2026 · kz-169
- Koop: Eure Fahrten stören sich nicht mehr. Schlich sich einer bei Nacht durch die Blockade, brach das Fenster des anderen die Fahrt sofort ab, und der Lohn war weg. Bei der Regatta bekam der andere mitten im Rennen die Frage „Zurück an den Start?“ mit dem Knopf „Aufgeben“.
- Koop: Den Kampf aus der Köder-Falle bekommt, wer sie gestellt hat, und nicht, wer das Schiff davor gesteuert hat. Dasselbe gilt fürs Geleit und wenn du mehrere Schiffe auf einmal losschickst.
- Mehrspieler: Fragen, die der andere schon beantwortet hat oder deren Frist vorbei ist, gehen von selbst zu.
- Reißt die Verbindung mitten im Gefecht ab, bleibt kein Schiff mehr gesperrt, auch nicht, wenn es vorher der andere gesteuert hat.

## 24.12.2026 · kz-168
- Glocke und Tagebuch sind nicht mehr voll mit derselben Meldung. Standen in einem Kontor zwei Betriebe still, meldeten sich beide jeden Tag, in großen Spielen waren das drei von vier Nachrichten. Jetzt meldet sich jeder Betrieb einmal, und zwar mit Namen („Brauerei in Danzig stockt“ statt „Betriebe in Danzig stocken“), und erst wieder, wenn er zwischendurch 20 Tage lief.
- Das Fenster „Kontor voll“ springt nicht mehr alle paar Tage auf, wenn der Verwalter zwischendurch ein paar Fass verkauft.
- Ist die Kasse leer, sagt die Glocke, in welchem Kontor noch Ware liegt und was sie wert ist. Ein Tipp führt direkt zum Verkauf.
- Handbuch: neuer Eintrag „Expeditionen“.

## 24.12.2026 · kz-167
- Mehrspieler mit zwei Familien: Jede Familie hat jetzt ihr Kassenbuch. Bisher blieb es leer, sobald die zweite Familie dabei war, und damit fehlten auch die Monatsabrechnung in der Glocke, „Woher das Geld kam“ und die Einnahmen im Jahresrückblick. In laufenden Spielen zählt es ab jetzt.

## 24.12.2026 · kz-166
- Jede Stadt liegt jetzt im Bild so, wie sie auf der Karte liegt. In London ist die Stadt links und das Wasser rechts, in Hamburg die Stadt unten und das Wasser oben. Es gibt vier Blickrichtungen, auch selbst gegründete Städte haben ihre.
- Mauer, Tore, Türme, Kai, Fischereien, Werft, Leute und Schiffe passen in jeder Richtung. Für die Mauer von außen kamen zehn Bilder dazu.
- Türme und neue Viertel heißen nach der Himmelsrichtung, in der sie wirklich liegen. Der kleine Mauerplan ist mitgedreht.
- Im Gefecht vor einer Stadt und bei der Nachtfahrt liegt das Wasser auf derselben Seite wie in der Stadt, es bleibt dort nur immer unten.
- Beim Betreten sind Markt, Kontor und die ersten Schiffe am Kai gleich im Bild. Liegt das Wasser oben, stehen die Namen der Schiffe vor allem anderen.
- Der Hafen läuft flüssiger: Fahrende 3D-Schiffe werden nur noch gezeichnet, wenn man sie sieht, und reihum statt alle auf einmal.

## 24.12.2026 · kz-165
- Korsaren auf Expeditionen kannst du jetzt selbst bekämpfen: „Selbst kämpfen“ steht als erste Antwort in der Frage. Du steuerst deine Expeditionsflotte wie in jedem Seegefecht, im Süden zwischen Palmeninseln in hellem Wasser, im Norden im Eismeer. Was du enterst, segelt danach mit, höchstens zwei Schiffe je Gefecht. Der Kapitän kann weiter allein kämpfen.
- Manchmal führt ein Schiff fremder Bauweise die Korsaren an. Man sieht es schon in der Frage. Wer es entert, dem gehört es, auch wenn die Flotte sonst voll ist. So selten wie vorher.
- Klappt das Ausweichen nicht, darf man jetzt trotzdem noch selbst kämpfen.
- Das Boot mit dem Huhn gibt es nur noch auf Expeditionen, dafür begegnet es gut jeder zweiten Reise. Es hängt im Schlepp und bremst nicht.
- Neue Begegnungen unterwegs: ein Wal, ein Strudel, ein Feuer auf den Klippen, ein brennendes Schiff, eine ferne Werft und eine Korsarenburg, die man bei Nacht überfallen oder bei Tag selbst angreifen kann.
- Wer zum Kapern auszieht, trifft jetzt etwa drei Korsaren je Reise statt einen. Die Beute wächst mit ihrer Stärke.
- Alle sechs fremden Schiffe sind jetzt 3D-Modelle, im Hafen und im Gefecht.

## 24.12.2026 · kz-164
- Balancing, gemessen mit künstlichen Spielern über je 16 Jahre: Wer mit festen Routen spielt, wächst durch. 1403 sind es 120.000 bis 270.000 Taler, 1407 rund 1 Mio, 1415 zwischen 1,2 und 4,5 Mio.
- Handelshäuser: Das stärkste kommt weiter bis zum Zehnfachen deines Vermögens, dahinter fällt es jetzt schneller ab (6, 3, 1,5, 0,8 und 0,5). Vorher waren ab 1411 alle sechs reicher als selbst ein guter Spieler, und man blieb für immer Letzter. In alten Ständen schrumpfen die Häuser langsam auf die neuen Grenzen.
- Karriere „Die Herausforderung“ und „Doppelt so reich“ waren spät im Spiel nicht zu schaffen, weil die Tamms davonzogen. Jetzt reden ihre Schreiber für den Preiskampf schon, sobald sie reicher sind als du, und ein ruiniertes Haus hat nicht mal mehr halb so viel wie du. Der Hinweis steht in der Aufgabe.
- Piraten: Seit sie gern Händler überfallen, waren sie danach zehn Tage lang satt und ließen auch dich in Ruhe, du hattest nur halb so oft Besuch wie früher. Jetzt achten sie nach ein bis drei Tagen wieder auf deine Schiffe.
- Verwalter: Der vorgeschlagene Preis richtet sich nach dem, was in der Stadt üblich ist. Vorher stand überall 115 % vom Grundpreis, damit verkaufte er in der Stadt, die die Ware herstellt, praktisch nie, und Käse, Kleidung oder Leinen kaufte er nie ein. Eigene Preise bleiben, wie sie sind.
- Die Rechenwerkzeuge `werkzeug/oekonomie.js` und `werkzeug/aufgaben.js` laufen wieder und nehmen ihre Dateiliste jetzt aus dem Test.

## 24.12.2026 · kz-163
- Expeditionen einmal komplett durchgespielt, vom ersten Taler bis zur Heimkehr mit erbeutetem Schiff, und dabei aufgeräumt:
- Fehler weg: Beim fremden Kauffahrer gab es ein Fenster ohne Ausweg, wenn alle Häfen bekannt und die Reisekasse klein war. Jetzt kann man immer winken und weitersegeln. Entschied der Kapitän, blieb der ganze Spieltag stehen, auch das ist weg.
- Die Flotte dreht nicht mehr um, wenn sie im nächsten bekannten Hafen Fisch und Wasser bekommt und das Geld dafür in der Reisekasse liegt. Auch der Heimweg führt über einen bekannten Hafen, wenn die Vorräte sonst nicht bis London reichen. Mit viel Mannschaft kam man vorher nie bis zu den Korsaren. Im Plan steht jetzt, bis zu welchem Hafen die Vorräte reichen.
- An Orten mit Wasser füllt die Flotte freie Laderäume mit Fässern: bis zu 90 statt immer 30 Tage. Der Kapitän kauft erst Essen mit etwas Reserve, dann Waren. Kurz vor dem Ziel hält er nicht mehr extra an.
- „Fehlenden Proviant laden“ verteilt knappen Platz: Essen und Trinken reichen gleich lang. Vorher lag der Laderaum voll Hering und es gab kaum etwas zu trinken.
- Die Schätzung vor der Abfahrt ist ehrlich: Sie rechnet 300 Probefahrten mit deinen Schiffen. Vorher stand bei weiten Reisen „81 % glatt“, in Wirklichkeit war es jede fünfte. Dazu eine Warnung vor Skorbut bei langen Strecken ohne Halt.
- Ist die Flotte voll, sagt der Plan vorher, dass ihr kein Schiff erobern könnt, und im Tagebuch steht, dass ihr eins treiben lassen musstet.
- Mehr Zahlen mit Tausenderpunkt.

## 24.12.2026 · kz-162
- Neu: Regatta um Bornholm. Jeden Mai kommt die Einladung, vom 10. bis 26. Juli startest du mit einem eigenen Schiff in Kopenhagen gegen je ein Boot der sechs Häuser. Du steuerst selbst, eine Runde dauert gut anderthalb Minuten: innen herum ist der Weg kürzer, aber dort liegen Schären. Die dunklen Flecken auf dem Wasser sind Böen und schieben. Die Häuser rüsten von Jahr zu Jahr auf, gewinnen kann also nur, wer sein Schiff auf Tempo umbaut und leer antritt. Vorher kann man auf sich oder auf ein Haus wetten. Der Sieger trägt ein Jahr das Blaue Band. Wer nicht steuern will, lässt den Steuermann fahren. Im Mehrspieler werden die Zeiten beider Familien verglichen.
- Neu: Bei Nacht durch die Blockade. Ab Rang Händler wird ab und zu eine Stadt abgeriegelt. Bei Tag nehmen die Wachboote jedem die gesuchte Ware ab, bei Nacht kommst du mit einem einzelnen Schiff vielleicht durch. Die Boote sehen nur, was in ihr Licht kommt. Weniger Segel, Nebel und Inseln verstecken dich, nach gut zwei Minuten wird es hell. Erwischt heißt: Ladung weg, Schiff behalten, neuer Versuch möglich.
- Beide Fahrten laufen in der Kampfansicht, nur ohne Kanonen: Finger aufs Wasser halten, das Schiff folgt ihm. Am PC mit A und D oder gehaltener Maustaste.
- Inseln auf der kleinen Gefechtskarte haben jetzt ihre echte Form.

## 24.12.2026 · kz-161
- Neu: Geleit für einen Schatz. Ab Rang Händler bittet dich ab und zu ein Handelshaus, das Schiff mit seinem Geld zu begleiten. Es fährt auf der Karte neben deinem her. Unterwegs kommt nachts jemand längsseits und bietet das Doppelte, wenn du wegschaust. Du kannst ablehnen, zum Schein annehmen und die Bande mit geladenen Kanonen erwarten, oder wegschauen. Beim Überfall kämpfst du neben dem Schatzschiff, das nach links flieht. Jede Antwort hat Folgen, die erst Monate später kommen: ein geschenktes Schiff, ein verratenes Versteck, Erpressung, die Rache der Bande oder gar nichts.
- Neu: Der Köder. Ab Rang Kaufmann sucht der Rat jemanden für eine Falle. Ein voller Frachter fährt allein voraus, deine Kriegsschiffe folgen mit dem Abstand, den du oben in der kleinen Leiste einstellst. Zu nah, und keiner beißt an. Zu weit weg, und der Frachter ist ausgeraubt, bevor Hilfe da ist. Nebel hilft dir. Im Auftrag steht, wie schreckhaft die Bande ist und wie schnell sie umlädt, daraus ergibt sich der beste Abstand.
- Beide Male zählt es, mehr Kanonen mitzunehmen: Die Gegner richten sich nur zum Teil nach deinem Verband.
- Beim Treffen mit Piraten steht jetzt auch, wie oft der Gegner im schnellen Kampf entkommt und wie oft du verlierst. Vorher stand dort nur „leicht · Sieg etwa 33 %“, und keiner wusste, warum.

## 24.12.2026 · kz-160
- Neu im Mehrspieler: Aufgaben für euch beide, als zwei Familien und im Koop. Gemeinsam: Eine Stadt hungert, keiner darf mehr als 70 % allein liefern, am Ende werden beide belohnt. Wettlauf: Wer eine Bestellung zuerst voll im Rathaus abgibt, gewinnt. Wettstreit (nur zwei Familien): Wer macht in der Zeit mehr Gewinn mit einer Ware.
- Die Stadt liegt für beide etwa gleich weit weg, die Menge richtet sich nach dem Ärmeren. Gelieferte Fässer sind sofort bezahlt, verlieren kostet also nichts. Ist einer nicht da, ruht die Frist. Der Punktestand bleibt stehen.

## 24.12.2026 · kz-159
- Neu: Preiskampf. Hat ein Handelshaus über eine Million und mehr als fünfmal so viel wie du, sitzen seine Schreiber in der Schenke seiner Heimatstadt. Für eine Runde verraten sie, in welcher Stadt das Haus mit welcher Ware am meisten verdient, je Ware und gesamt. Die Zahlen sind echt, die Häuser führen jetzt Buch über ihre Fahrten.
- Unterbiete das Haus in seinen fünf besten Märkten: Liegt dein Verkaufspreis dort 30 Tage lang unter der Grenze (nicht am Stück nötig) und verkaufst du selbst dort, gibt es den Markt für zwei Jahre auf. Nach dem zweiten Markt schickt es einen Kaperer. Nach allen fünf ist es ruiniert und ärmer als du: Handgeld, zwei Meisterbriefe, sein bester Markt wird dein Stammkunde, zwei seiner Schiffe stehen billig in der Werft.
- Fortschritt in der Übersicht links, unter „Lage“, oben im Markt der Stadt und auf der Karte (die Städte leuchten).
- Beim dunklen Auftrag stand „er wartet“, auch wenn eine Frau fragt.

## 24.12.2026 · kz-158
- Handy: Fahrtberichte und Aufgaben sind jetzt zwei Schubladen am linken Rand. Zugeklappt sieht man nur einen schmalen Balken, aufgeklappt ein kleines, durchsichtiges Fenster mit kleinerer Schrift. Am PC bleibt alles, wie es war.
- Handy: Ein Schiff oder einen Konvoi antippen wählt nur aus, noch einmal antippen öffnet das Fenster.
- Kein Flackern mehr, wenn die Stadt weit herausgezoomt ist. Der Browser brauchte dafür mehr Bildspeicher, als ein Handy hat.
- Tempo zu zweit: Haken „Immer mitgehen“ direkt in der Leiste und ein Knopf für annehmen, Pause und zurück zum Tempo (Taste B). Alle Tasten sind in den Einstellungen umstellbar, das Kontorbuch liegt jetzt auf K.
- Neu: Deine Stadt wird angegriffen. Eine Piratenflotte kündigt sich an, segelt sichtbar heran und ankert vor deiner Heimat oder der Stadt, die du regierst. Du kannst sie abfangen, vor der Stadt zusammen mit den eigenen Türmen kämpfen oder Schiffe zu Hilfe rufen. Kommt keiner, entscheiden Türme und Stadtwache. Die große Armada (Großvorhaben) läuft jetzt genauso.
- Der dunkle Auftrag gegen ein achtmal reicheres Haus kommt erst ab 200.000 eigenem Vermögen.
- Im Duell-Fenster waren „Du“ und „Gegner“ weiß auf hellem Papier, jetzt lesbar.

## 24.12.2026 · kz-157
- Quests aufgeräumt: 207 statt 244 Karriereaufgaben. Was sich wiederholte, ist weg oder zusammengelegt, 41 sind neu geschrieben (Duell mit den Tamms, Eisrunde, Geleit wieder trennen, Silberschiff mit Karte, Eldermann mit zwei echten Entscheidungen). Alte Spielstände laufen weiter, volle Kapitel schließen von selbst.
- Neun Stadtgeschichten haben einen eigenen Mittelteil statt „Bau ein Haus“: Reisende, ein Pirat vor der Stadt oder eine Entscheidung mit Folgen.
- Bitten der Städte: 24 statt 37, „Baustelle der Stadt“ wechselt durch sieben Baustellen.
- Neu: Räuberlager für den Anfang. Ab Händler erzählen die Schenken von zwei Booten und einer Schanze, mit zwei bewaffneten Schiffen zu schaffen. Eigene kleine Bucht im Gefecht, dazu eine Aufgabe in Kapitel 8 und eine Bitte.
- Die lange Seite „Einwohner, Mieten und Wehranlagen“ heißt jetzt „Leute, Miete und Schutz“ und besteht aus drei kurzen Karten, Erklärungen hinter dem kleinen i.
- Behoben: Bei Kopfgeld stand im Mehrspieler eine falsche Frist. Das Aufgabenbuch (`werkzeug/aufgaben.js`) lief nicht mehr.

## 24.12.2026 · kz-156
- Stadtmauer: Die Stadt baut. Die Stadtkasse zahlt den Lohn und kauft Ziegel und Holz jeden Tag am Markt. Als Bürgermeister gibst du den Auftrag, ohne Amt baut der Rat, sobald du den Lohn spendest. Geld, Ziegel und Holz kann man spenden und bekommt dafür Ansehen. Die erste Mauer wächst sichtbar um die Altstadt, bei Mangel wird langsamer gebaut, und ruht der Bau, steht der Grund dabei.
- Mehrspieler-Tempo: Kommt ein Schiff an, wird nur noch gefragt, wem es gehört. Der eigene Tempowunsch bleibt stehen, bis man ihn selbst ändert. Wer handelt oder ein Fenster offen hat, bremst alle auf 1×, aber höchstens 40 Sekunden am Stück, dann geht es mit 5× weiter. Oben steht immer, warum es gerade nicht schneller geht. Ist man gerade in einer anderen Stadt, meldet sich das Schiff mit einer Karte am Rand.
- Fristen sind im Mehrspieler anderthalbmal so lang (Aufträge, Karriere, Bitten, Duelle, Vorhaben).
- Entern: Ein heiles Schiff wehrt sich anderthalbmal so stark. Erst schießen, dann entern. Entermesser zählen etwas weniger und kosten 80 statt 50 Taler.
- Duelle: Die Gegner sind jetzt wirklich etwa gleich stark. Mit Frachtern verlor man vorher fast immer, mit Orlogkoggen gewann man fast immer.
- Karteneinstellungen gelten im Mehrspieler nur für den, der sie einstellt. Preise und Ansehen stehen mit Komma statt Punkt.

## 24.12.2026 · kz-155
- Mehrspieler, Verbindung neu gebaut: Es gehen nur noch echte Änderungen über die Leitung, etwa die Hälfte weniger. Ein langsames Handy läuft nicht mehr minutenlang hinterher (im Test vorher bis zu 500 Spieltage).
- Reißt die Verbindung ab (Handy gesperrt, WLAN gewechselt), verbinden sich beide von allein neu. Der Raum-Code bleibt für jedes Spiel gleich und steht beim Mitspieler schon im Feld. Legt der Gastgeber sein Fenster in den Hintergrund, läuft die Welt weiter.
- Mehrspieler, zweite Familie: Sie bekam keine Karriereaufgaben und keine erledigt. Ihre „Fertig“-Fenster erschienen beim Gastgeber. Kästen wie der Jahresrückblick und die Rumpfwarnung kamen beim Mitspieler immer wieder. In der dunklen Ecke und im Pfandhaus sah er andere Angebote, als der Gastgeber kannte.
- Zwei Spieler mit gleichem Namen waren im Koop derselbe Spieler, jetzt bekommt der zweite eine 2.
- Kamera im Kampf beginnt näher dran. Zehn Hinweise in der Karriere nannten Knöpfe, die es nicht mehr gibt. „Schiffe der Gebrüder Tamm“ zählt jetzt wirklich nur deren Schiffe.
- Aufgeräumt: 56 Bilder, die nirgends mehr vorkommen, und etwa 40 ungenutzte Funktionen sind weg. Veraltete Stellen in README und Übergabe berichtigt. „Die Rache des Hauses“ steht als zurückgestellte Idee in `UEBERGABE.md`.

## 24.12.2026 · kz-154
- Stadtmauer: Zuerst kommt die Mauer um die Altstadt (12.000 Taler, ab Kaufmann), danach Viertel für Viertel nach außen. Vorher konnte man eine Stadt ohne Mauer erweitern, und die neue Mauer verschwand nach dem Bau wieder. Alte Stände bekommen die fehlende Mauer.
- Die Mauer steht jetzt als Karte im Baumenü unter „Stadt“, mit kleinem Plan: was steht, was kommt als Nächstes, wie viele Bauplätze es bringt. Fehlen Ziegel oder Holz im Kontor, kaufen die Maurer am Markt (15 % teurer, abschaltbar). Vorher stand der Bau dann einfach still.
- Baumenü: Auf jeder Betriebskarte steht der Gewinn pro Woche, oben die Zahl deiner Betriebe. Nach dem Bauen gibt es „Noch einmal“. Baustellen kann man abbrechen: am selben Tag kommt alles zurück, später die Hälfte.
- Kontor, Betriebe: statt drei fast gleicher Bilder je Betrieb eine kurze Karte mit Menge, Auslastung, Gewinn zum Aufklappen und Ausbau je Bauplatz.
- Kurze Meldungen liegen am Handy nicht mehr auf dem Titel des Blattes.
- Behoben: Die Reiter oben im Blatt reagierten in schmalen Fenstern nicht auf Maus und Stift. Im Mehrspieler zählten Brunnen, Kran, Leuchtturm, Spital und Mauer nur für die Familie, die sie gebaut hat, die Stadt der anderen sah sie nicht. Die sechs Mauern, die es von Anfang an gibt, zählten als eigene Stiftungen.

## 24.12.2026 · kz-153
- Duell mit einem Handelshaus: Ab und zu fordert dich ein Haus heraus (oder du forderst selbst, Knopf bei den Handelshäusern im Kontorbuch). Treffpunkt auf See, höchstens 1 bis 4 Schiffe je Seite, beide setzen Geld, der Sieger bekommt alles und darf Geentertes behalten. Wer abdreht oder nicht kommt, verliert den Einsatz. Die Gegner sind etwa so stark wie deine besten Schiffe.
- Dunkler Auftrag: Hat ein Haus achtmal so viel Vermögen wie du, bietet dir jemand Geld, wenn du fünf seiner Schiffe verschwinden lässt (Begleitschiffe zählen mit). Seine Schiffe sind so lange auf der Karte rot umrandet.
- Piraten: Das reichste Handelshaus wird jetzt am häufigsten überfallen, vorher war das reiner Zufall und selten. In der Hauskarte steht, wie oft es im letzten Jahr geplündert wurde.
- Der große Suchkreis um gesichtete Piraten bleibt nur noch, wenn du danach gefragt hast, sie jagst oder die Karten-Einstellung an ist. Sonst verblasst nur ein kleines Zeichen.
- Schiffe der Konkurrenz sind verschieden gut (etwa 80 bis 135) statt alle gleich. Alte Spielstände werden einmal gemischt.
- Behoben: versenkte Begleitschiffe eines Händlers kamen zurück, wenn der Rest entkam. Im Mehrspieler blieben Gegner und Schiffe gesperrt, wenn jemand mitten im Gefecht die Verbindung verlor. Warenbilder in den Karten der Handelshäuser waren riesig.

## 24.12.2026 · kz-152
- Türme: nur noch vier Plätze je Stadt (zwei am Hafen, zwei hinten), kleine Städte haben höchstens einen. Dafür ist jeder Turm deutlich stärker. Was fällt, bleibt eine Ruine, in der Stadt und im nächsten Gefecht, auch nach Flucht oder Abbruch. Fremde Städte bauen frühestens nach zwei Jahren wieder auf, Schaden an stehenden Türmen heilt 1 % am Tag, versenkte Wachschiffe fehlen 60 Tage. Alte Spielstände werden umgestellt.
- Kampf vor Stadt und Piratenversteck neu gemalt: geschwungene Küste mit Buchten, weiches Flachwasser, Brandung, Kaimauer. Verstecke liegen in einer Bucht mit zwei Landzungen, dort stehen Klippenturm, Schanzen und Ausguck, dahinter Lager mit Feuern, Höhle, Stegen und Wrack. Festungen bekommen Mauer, Tor und Bergfried. Winter und Herbst passen jetzt auch bei Inseln und Bäumen.
- Türme stürzen in Staub und Trümmern ein, Schiffe hinterlassen Treibgut, Kugeln fliegen im Bogen, Pulverdampf und Rauch sind weich, Nebelbänke sehen aus wie Nebel. Die Kamera bleibt näher dran.
- Begleiter kämpfen besser: Sie gehen auf Schussweite ihrer Kanonen ran statt nur mit den Langrohren zu schießen, jagen schnelleren Schiffen nicht mehr endlos nach und feuern auch auf Türme.
- Offline-Speicher: `rechner.js`, `wetter.js` und mehrere Bilder fehlten in `sw.js`, die installierte App konnte ohne Netz hängen bleiben. Der Test prüft die Liste jetzt. Busch hat endlich ein Winter- und ein Herbstbild.

## 24.12.2026 · kz-151
- Wappen auf der Karte: ein Drittel so groß, blasser und halb durchsichtig. In Listen und Fenstern wie gehabt.

## 24.12.2026 · kz-150
- Kapitäne: höchstens zwei Lehren je Kapitän in 360 Tagen (`LEHRMAX`, `lehrAb`, `c.lehr`). In der Schenke steht, ab wann er wieder darf.
- Wappen der Handelshäuser auf der Karte kleiner und direkt am Schiff.
- Nachfrage, bevor ein Klick auf die Karte ein Schiff von seiner Handelsroute abbringt (`wegVonRoute`), auch bei mehreren gewählten Schiffen.

## 24.12.2026 · kz-149
- Sabotage in der Dunklen Ecke jeder Schenke (`SAB`, `sabStart`, `sabDay`, `sabBox`): Speicher anzünden (−8 bis 13 %), Werft lahmlegen (Neubauten weg, 120 Tage kein Schiff), Kapitän bestechen (bringt sein Schiff). Preis nach Hausvermögen, Chance mit Heimatstadt und Piraterie-Sternen, danach 60 Tage Wache und 20 Tage Pause. Auffliegen: Klage, Ruf, Sympathie −35. Schaden senkt `h.hf` für immer, gekaperte Schiffe auch ein wenig.
- Obergrenze der Handelshäuser: das stärkste bis zum Zehnfachen deines Vermögens (`HAUSX`). Karriere F105 verlangt jetzt nur noch, reicher als jedes Haus zu sein.
- Jedes Handelshaus hat ein Wappen (`HWAPPEN`, `hausSvg`, `hausBild`): an seinen Schiffen auf der Seekarte, im Schiffsfenster, in der Rangliste, bei den Häusern und bei der Sabotage. Abschaltbar unter Karte.
- Flottenliste: Zeilen viel flacher, am PC mit Spaltenköpfen.

## 24.12.2026 · kz-148
- Piraten im Schnellkampf: statt „Kämpfen“ jetzt „Entern (Schiff + Beute)“ und „Versenken (nur Beute)“ mit eigenen Chancen (`fight(s,p,k,art)`, Entern mit 85 % Stärke, `ENTERK`). „Kapitän machen lassen“ entert, wenn die Chance gut genug und die Flotte nicht voll ist.
- Erbeutete Waffen werden nicht mehr verkauft: erst auf die Prise, dann auf den eigenen Konvoi, der Rest ins Kontor (Heimat, sonst das nächste). Verkauft wird nur ohne Kontor. Vom geenterten Schiff bleiben 70 statt 40 % der Waffen.
- Flottenliste (Knopf „Flotte“): alle Schiffe nach Konvois geordnet, jeder Konvoi mit eigener Farbe, Ort und gemeinsamer Kampfkraft; je Schiff Zustand, Ladung, Tempo, Kampfkraft, Kapitän mit den besten Fähigkeiten, Güte. Am PC als breite Tabelle (`flListe`, `flZeile`). Routen und Kontore stehen in eigenen Reitern (`fSicht`).

- Fehler behoben: Handelshäuser wuchsen jeden Tag um 0,22 % ohne Grenze (nach zwölf Jahren über 100 Mio). Jetzt laufen sie auf eine Obergrenze zu (`houseWachs`, `hausMax`: 400.000 je Jahr mal Rangfaktor `h.hf` mal Ruf, mindestens 40 % deines Vermögens). Schlechter Ruf (Gerüchte) senkt die Grenze. Ein fast pleites Haus erholt sich. Alte Stände werden einmal berichtigt (`S.hausneu`).

## 24.12.2026 · kz-147
- Schenke, Gerüchte: Der Knopf Piratenversteck tat nichts, solange keine Aufgabe ein Versteck brauchte. Jetzt entsteht beim Fragen eins (`buyTip`, `nestNeuWhy`), ab Rang Kaufmann, ohne Aufgabe höchstens eins gleichzeitig. Geht es nicht, ist der Knopf grau und der Grund steht darunter. Die Antwort steht auch direkt unter den Knöpfen (`tipTx`).

- Ware, die nichts gekostet hat (Treibgut, Beute), zeigt im Markt und in der Ladung den Durchschnitt 0 statt eines leeren Feldes.

## 24.12.2026 · kz-146
- Kontorbuch, Flotte: Die Liste war zerrissen, weil der Güte-Knopf (`gradeTag` mit `src`) in der Schiffszeile steckte, die selbst ein Knopf ist. Neue Zeile `flZeile`: ein Schiff je Zeile, Güte als Plakette. Regel: nie ein Knopf in einem Knopf.

## 24.12.2026 · kz-145
- Werft: Jede Ausbaustufe macht sie um ein Drittel schneller (`YARDSPD` 1,33 je Stufe, `werftT(t,Tage)`): Neubau, Reparatur, Umbau, Ausbau, Meisterwerk, Lernen, auch bei den Handelshäusern. Stufe 5 arbeitet gut dreimal so schnell wie Stufe 1. Laufende Arbeiten werden kürzer, sobald die Stufe fertig ist (`yardFix`).

- Markt: Mengenknöpfe 1, 5, 10, 50 und Max, schmaler als vorher, 36 hoch zum Tippen. Schritte im Routenplan ebenso mit 50.

## 23.12.2026 · kz-144
- Angriff auf eine Stadt: Es ist jetzt genau die Stadt, die man auch sieht, wenn man friedlich einläuft (`stadtKueste` malt `cityScene` auf die Leinwand). Gleiche Häuser, eigene Bauten, Mauer, Jahreszeit und genau die Türme, die dort stehen, mit gleicher Stufe. Das Ufer läuft schräg wie in der Stadtansicht (`war.schr`, `ufer(x)`).
- Die Geschütze der Wehranlage sind insgesamt so viele wie vorher und verteilen sich auf die echten Türme. Türme hinten in der Stadt schießen weiter und sind auch von See zu treffen (`u.tief`, `fern`).
- Stadtansicht: zwei Zoomstufen weiter heraus, ringsum Wald (`ZNAH`, `CV.fern`, `cityFern`).
- Übersicht links: Großvorhaben haben eine eigene Überschrift neben Aufgaben und Geschichten.
- Würfeln in Geschichten: Fenster mit Würfel, Ergebnis, was es gebracht hat und nächstem Schritt. Der letzte Wurf steht auch an der Aufgabe.

## 23.12.2026 · kz-143
- Angriff auf Städte, Piratenverstecke und Festungen: statt Wiese und grauen Kreisen eine richtige Küste (`js/kueste.js`). Städte zeigen Kai, Stege, Kran, Kirche, Rathaus und Häuser nach Einwohnern, die Stadtmauer nur, wenn es sie gibt, Türme nach Ausbau. Verstecke liegen in einer Felsbucht mit Hütten, Festungen haben graue Mauern und einen Bergfried. Türme haben Kanonenrohr, Lebensbalken nach dem ersten Treffer, Rauch, Feuer und am Ende eine Ruine. Winterbilder wie in der Stadt.
- Die Küste ist 430 tief (vorher 160), alles andere rückt mit. Reihenfolge und Abstand der Türme fast gleich (`KTURM`).

## 23.12.2026 · kz-142
- Piratenverstecke und Festungen sind nicht mehr von selbst markiert. Gerüchte in der Schenke (`buyTip` mit Kennung, `nestTip`) zeigen ein Suchgebiet: 700, 430, 270, 170, 100 (`NESTKREIS`), jeder Kreis liegt im vorigen und enthält das Versteck. Die Schenke hat je bekanntem Versteck einen Knopf. Gesehen wird es erst ab 75 (`NESTSEE`, vorher 170), das Bild auf der Karte ist halb so groß. Entdeckte bleiben markiert. Alte Spielstände: gekaufte Gerüchte zählen als drei, Festungen als eins.

## 23.12.2026 · kz-141
- Angenommene Großvorhaben stehen jetzt in der Übersicht auf der Karte unter „Aufgaben“ (`gvRows`, aufklappbar mit allen Zielen, Lohn und Frist, ausblendbar) und im Reiter Karriere zwischen Geschichten und Aufgaben (`gvMinis`). Annehmen weiter hinter dem roten Band.

## 23.12.2026 · kz-140
- Seegefecht: Knopf „Abbrechen“ oben (`warAb`, `abbruchArt`). Umsonst, wenn kein kampflustiger Pirat näher als 450 ist oder der Gegner flieht (Ergebnis `abbruch`). Sonst nimmt der Pirat die halbe Ladung oder Lösegeld (`aufgabe`, wie `yieldTo`). Gekaperte Schiffe bleiben bei ihm. Solange die Frage offen ist, steht das Gefecht.
- Eingeholte Gegner stehen im Gefecht wie auf der Seekarte (`treffKurs`, `frontal`): gleiche Peilung, gleicher Kurs, beide mit Fahrt. Frontal erwischt drehen sie bis zu 7 Sekunden nur mit 30 % (`WENDE`, `WENDEF`), von hinten fahren sie schon weg.
- Karte: Bei laufender Jagd heißt „Anhalten“ jetzt „Verfolgung abbrechen“.

## 23.12.2026 · kz-139
- Piraten kapern echt: Ein überwältigtes Schiff bekommt eine Prisenmannschaft und kämpft im selben Gefecht gegen dich (`entfuehrt`). Zurückentern holt es wieder (`zurueck`), fast zerschossen streicht es die Flagge (`streicht`). Sieg: alles gehört wieder dir. Flucht oder Niederlage: Der Pirat behält es (`S.kapt`, `kaptNimm`), ist damit stärker, wird auf der Karte rot eingekreist und bringt es ins nächste Gefecht mit. Nach dem Sieg kommt es zurück (`kaptHeim`). Verschwindet er anders, bringen Fischer es in einen Hafen (`kaptTag`). Gilt nur gegen Piraten auf See, nicht bei Händlern, Städten und Verstecken.
- „Aus alten Tagen“ öffnet kein Fenster mehr, steht nur im Logbuch und höchstens zweimal im Jahr.
- Schiffsblatt: Knopf „Konvoi beitreten“ unter „Konvoi bilden“ (`kvBei`).

## 23.12.2026 · kz-138
- Pirat sein leichter: Andere sehen beim Hissen nur noch 90 weit (vorher 230), Häfen 120 (290), Piraten zählen gar nicht mehr. Zeugen beim Kapern nur noch bis 45 (150). Je Stern Piraterie 8 % weniger, im Nebel höchstens 60 (`sichtAuf`). Gemessen: Hissen geht auf 78 % statt 46 % des Meeres, Zeugen bei gut 40 % statt 91 % der Angriffe, davon klagen weiter 40 %.

## 23.12.2026 · kz-137
- Kampfkraft bei Konvois: Im Konvoi-Fenster, in der aufgeklappten Liste der Schiffsleiste und unter „Ganzer Konvoi“ stehen je Schiff die Kanonen (`kraftRow`), dazu die Summe (`kvKraft`, mit dem Kampfstern des führenden Kapitäns). Im Fenster rechnet die Summe beim Anhaken mit.
- Visitenkarte eigener Schiffe: neue Zeile Kampfkraft mit Waffen, Leuten und Zustand von jetzt.

## 23.12.2026 · kz-136
- Marktleiste: Schiffswahl, Kontor und Umladen haben feste Breiten, die Leiste springt beim Blättern nicht mehr. Lange Schiffsnamen werden kleiner (`.pn`, `p2`, `p3`) und am Ende gekürzt.
- Markt neben Kontor oder Route ist jetzt schon ab 584 px Breite zweispaltig (vorher 700), die linke Seite ist dafür etwas schmaler.

## 23.12.2026 · kz-135
- Schneller Kampf gegen Konvois und Piratenverbände bringt jetzt alle Schiffe, die sich ergeben (`zugPrisen`: Frachter 85 %, Wachen 60 %), nicht nur das Führungsschiff. Der Rest der Ladung verteilt sich auf die Prisen. Die Meldung sagt, wie viele weg sind oder ob die Flotte voll ist.
- Selbst gesteuert: Wer schon Händler geentert hat und dann den Rand verlässt, behält sie.

## 23.12.2026 · kz-134
- Mindestmannschaft noch einmal halbiert, jetzt 20 % der Grundmannschaft (`MINQ`): Kogge 2, Karacke 6, Kriegsholk 8, Eisenkrone 12.
- Schenke, Matrosen: Knopf „Alle Schiffe auf Mindestbesatzung“ für alle eigenen Schiffe in der Stadt (`minBtn`, `hireMin`), mit Zahl und Preis.

## 23.12.2026 · kz-133
- Kontor, Betriebe: Bei jedem Betrieb steht oben, wie viel er pro Woche herstellt, wie viel möglich wäre und woran der Rest liegt (`bizLage`, `bizLeist`), dazu die echte Menge der letzten 7 Tage (`k.h7`). Eigene Betriebe stehen vorn.
- Fehlende Zutaten kaufen Betriebe selbst am Markt (`zutatHol`), solange es sich lohnt und über 300 Taler da sind. Je Betrieb abschaltbar (`k.zaus`). Vorher standen sie ohne Zutaten im Kontor still.

## 23.12.2026 · kz-132
- Schenke: Hinter dem „i“ bei der Lehre steht jetzt neben der Dauer auch, was ein Stern je Fähigkeit bringt (`capHelp("sterne2")`), mit genaueren Zahlen in `CHELP`.

## 23.12.2026 · kz-131
- Reparieren von Hand gibt es nur noch ganz oder gar nicht (`repair`, `repBtn`). Der Knopf im Schiffsblatt schickt das Schiff direkt in die Werft, ohne Umweg über die Stadt. Fehlendes Holz und Eisen holt die Werft wie beim Konvoi zum doppelten Preis. Automatisches Ausbessern auf Routen bleibt wie es war.

## 23.12.2026 · kz-130
- Markt hat oben die Reiter „Waren“ und „Waffen“ (`mArt`, `waffMarkt`, `waffZeilen`). Mit dem Kontor kauft und verkauft man Waffen fürs Lager (`konWaffe`), beim Umladen (`waffeUm`, kostet nichts) und beim Schiff steht das Deck mit den Plätzen darüber. Im Konvoi wählt man das Schiff darüber aus.

## 23.12.2026 · kz-129
- Reichweite aller Waffen 20 % größer (Spalte 4 in `WPN`), gilt auch für Gegner und Türme.

## 23.12.2026 · kz-128
- Piratenflagge bleibt oben, bis man sie einholt (keine Woche, keine Ruhezeit mehr). Angegriffen wird nur noch, wen man antippt und angreift. Kein Hafen lässt das Schiff ein: Es liegt davor (`s.vor`), `stadtBox` fragt: angreifen, Flagge einholen und einlaufen (3 Ansehen), abwarten.
- Städte überfallen bringt viel mehr: Stadtkasse, Geld der Kaufleute (`RAUBKOPF`, wächst in 360 Tagen nach) und 80 % der Speicher, begrenzt durch die Leute (`RAUBMANN`). Nach einem Überfall 90 Tage Pause je Stadt. Große Städte haben bis zu drei Wachschiffe (`guardN`). Drei Sterne Piraterie sind nicht mehr nötig, jeder Stern bringt 10 % mehr.
- Klagen: Zeugen nur noch in Sichtweite (`KSICHT` 150 statt 270/290) und nur in 40 % der Fälle (`KLAGEP`). Vor dem Angriff steht da, ob jemand zusieht (`sehWer`).
- Ladung verkaufen: Knopf „Ganze Ladung verkaufen“ in Schiffsblatt, Prise und Markt (`ladVerkauf`). Wer geächtet ist, bekommt beim Hehler 60 %. Schiffe lassen sich mit Ladung, als Mitfahrer im Konvoi und auch ohne Werft verkaufen.
- Mindestmannschaft auf 40 % gesenkt (`MINQ`, `minK`), Kogge 4 statt 10. Routen füllen bei Bedarf bis zur alten Zahl auf, Prisen nehmen weniger Leute mit.
- Ganzen Konvoi reparieren: großer Knopf in Werft und Schiffsblatt (`convBtn`), Dauer wie alle zusammen. Fehlendes Holz und Eisen holt die Werft zum doppelten Preis (`convMat`).

## 23.12.2026 · kz-127
- Konvoi anklicken (Karte, Übersicht, Hafen, Stadt, Schiffsleiste) wählt immer das Führungsschiff (`waehle` in state.js). Einzelne Schiffe des Konvois gibt es weiter über den Anker in der Leiste und die Auswahl in Werft und Markt.

## 23.12.2026 · kz-126
- Entermesser kosten 50 statt 12 Taler (`KNIFEP`), der Preis steht auf den Knöpfen. „Alle“ zeigt die Summe; reicht Geld oder Platz nicht, steht dort die mögliche Zahl (`kMehr`). Aufgabe L51 zahlt dafür 250 statt 60.

## 23.12.2026 · kz-125
- Seegefecht: Wer mehrere Schiffe entert (Piratenverband, Begleitschiffe, Wachschiffe), bekommt jetzt jedes davon, nicht nur das erste (`mehrPrisen`). Ist die Flotte voll, steht das mit Zahl dabei. Vorstoß-Quest bleibt wie sie war.

## 23.12.2026 · kz-124
- Schenke, Dunkle Ecke: Die Antwort der Seeleute auf die Piratenfrage bleibt unter dem Knopf stehen (vorher nur kurzer Hinweis), mit Datum für die nächste Frage. Ohne Schiff im Hafen steht der Grund dabei.

## 23.12.2026 · kz-123
- Visitenkarte: neben jedem Wert steht in Klammern, wie viel Güte, Meisterwerk und Ausbau dazugeben, z. B. 195 Fass (+25). Umbau zeigt die echten Werte dieses Schiffs vorher und nachher samt allem, was mitgeht, statt der Grundwerte.

## 23.12.2026 · kz-122
- Blinder Passagier von damals meldet sich: Das Fenster zeigt jetzt, was es gebracht hat (Taler, Ansehen, Meisterbriefe, Sympathie, `stowDiff`), bei Sympathie auch den neuen Stand und wofür sie gut ist.

## 23.12.2026 · kz-121
- Stadtmauer erweitern: kein Bürgerentscheid mehr, sondern Baumenü → Stadt → „Bauen“ (auch im Rathaus und unter Stadt). Sechs statt drei Erweiterungen (`WIDEMAX`), 40 bis 90 Tage, 150 bis 650 Ziegel und 40 bis 140 Holz. Die Maurer holen das Material täglich aus dem Kontor (`mauerDay`, `S.wbau`), fehlt etwas, ruht der Bau. In der Stadt wächst die neue Mauer sichtbar mit Gerüst.
- Jede Erweiterung bringt ein ganzes Viertel mit Straßen, Bürgerhäusern und rund 20 Bauplätzen (`weitLots`, Nummern ab `WL0`). Wer schon erweitert hat, bekommt die Plätze beim Laden.

- Meisterwerk fertig: große Tafel im Fenster, golden „Juhu, geklappt!“ oder rot „Misslungen!“ mit Wackeln und Krachen, dazu Güte vorher → nachher (`mwBox`).

## 23.12.2026 · kz-120
- Fischereien stehen am Ufer: 4 Uferplätze neben der Werft vor der Mauer (`UF0`, `UFER`), nur für Fischereien, zählen nicht zu den Bauplätzen der Stadt. Alte Fischereien ziehen beim Laden kostenlos um (`fischUmzug`), sind es mehr als 4, wachsen sie zu höheren Stufen zusammen. Auch die Fischerei der Stadt steht am Wasser.
- Steg und Boot vor jeder Hütte, das Boot rudert in Betrieb hinaus und zurück (`fischerei` in `city.js`, `fang` in `regung.js`). Bei Eis oder Stillstand bleibt es am Steg. Bilder vorerst aus dem Bestand, A1 bis A3 aus `prompt_offen.md` können sie ersetzen.
- Fischereien am Ufer zählen für den Nachbarschaftsbonus überall als Nachbar (`nbNah`).
- Badehaus: höchstens 2 Gerüchte je Handelshaus und je Stadt in 180 Tagen (`rumorNo`, `h.gz`), der Ruf erholt sich um 1 Punkt im Monat bis 50.
- Fertig-Fenster: kleiner Erfolgsklang (`mini`) statt Baustellengeräusch, bei schlechten Nachrichten das Horn, bei neuen Angeboten Papier.

## 23.12.2026 · kz-119
- Höchste Güte wächst mit dem Vermögen: bis 200, ab 20 Mio. bis 250, ab 40 Mio. bis 275, ab 100 Mio. bis 300 (über 275 höchstens 5 Schiffe). Je Wert weiter höchstens 100 Punkte. Die Werft zeigt Obergrenze, nächste Schwelle und freie Plätze.

- Zustandsbalken auf Karte und im Hafen nur noch am gewählten Schiff (`istWahl`), sonst zeigt es der Rauch.
- Schiffsleiste: statt Rumpfbalken nur eine kleine Prozentzahl oben links, der Ladungsbalken ist wieder da.
- Werft aufgeräumt: Erklärungen zu Meisterwerk, Ausbau und Umbau stehen hinter dem i.

## 23.12.2026 · kz-118
- Meisterwerk: Steckbrief vorher und nachher (jetzt → gelingt es) vor dem Versuch, dazu was ein Fehlschlag kostet und wie viele Punkte bis Güte 200 frei bleiben.
- Neu: Ausbau der Werft in drei Stufen (`AUSBAU`, `s.aus`), nur Geld und Zeit, ohne Risiko, zählt nicht zur Güte. Je Stufe Laderaum +5 %, Tempo +3 %. Umbau nimmt Güte, Meisterwerke und Stufen mit, der Preisunterschied der Stufen wird nachgezahlt.
- Zustandsbalken als Kerbholz mit Eisenbeschlägen (Schiffsblatt, Leiste, Karte, Hafen), Farben wie in alten Handschriften.
- Tempo je Gütepunkt ½ % statt ¼ % (`TEMPOT`), auch für fremde Schiffe. Alte Stände rechnen beim Laden neu.

## 23.12.2026 · kz-117
- Zeitraffer hält an (auf 1×), wenn die Werft ein Schiff fertig gebaut, repariert, umgebaut oder verbessert hat, mit kurzer Meldung. Werftpausen auf Routen halten nicht an.

## 23.12.2026 · kz-116
- Großvorhaben haben im Kontorbuch ein eigenes rotes Band wie der Aushang am Markt, mit Zahl der annehmbaren. Klick rollt das Blatt aus. Glocke und „Ansehen“ führen direkt dorthin. Unter Lage stehen sie nicht mehr.

## 23.12.2026 · kz-115
- Zustand sichtbar: Balken unter beschädigten Schiffen auf Seekarte und im Hafen, in der Schiffsleiste und als Klappe oben im Schiffsblatt mit Knopf zur Werft. Rauch in fünf Stufen (80, 60, 40, 20 %), zuletzt mit Schlagseite und Glut.
- Schiffe auf der Seekarte 20 % kleiner.
- In der Werft liegende Schiffe machen längsseits an der Werft fest, mit Schild (Hammer und Schraubenzieher) und Resttagen.
- Schiff verkaufen: mit Waffen oder Waffen ins eigene Kontor, mit Nachfrage. Zeigt, dass die Mannschaft abgemustert wird.
- Visitenkarte je Schiff: Beschreibung und Sterne, silbern vom Schiffstyp, golden dazugewonnen, rot verloren. Im Schiffsblatt und in der Werft (eigene, Angebot, Neubau).
- Über 100 Namen je Schiffstyp (`js/namen.js`), zufällig vergeben. Würfel im Umbenennen-Fenster.
- Grünstich weg: Schiffs- und Deckbilder nachgefärbt, Schein veredelter Schiffe jetzt Bernstein statt Gelb und Grün.
- Höchstens drei Geschichten auf einmal, die nächste rückt nach.
- Fremde Schiffe: nur noch wie viel sie geladen haben, nicht was.
- Prisen tragen in Schiffsleiste und Flotte ein Schild.

## 23.12.2026 · kz-114
- Geentertes Schiff (Prise): fährt nicht mehr still im Konvoi mit, sondern allein mit einer Notbesatzung in den nächsten Hafen. Die Beute bleibt an Bord, nach dem Gefecht sieht man sie und kann über „Prise ansehen“ zum Schiff springen. Unterwegs lassen Piraten sie in Ruhe, bei der Ankunft kommt eine Meldung. Dem Sieger bleiben genug Leute.
- „Reparatur verfolgen“ heißt jetzt „Zur Werft schicken“ und tut das auch: Das Schiff läuft die nächste Stadt mit Werft an. Schiffe auf Routen fahren weiter.
- Meisterwerk: Was an Waren fehlt, kauft die Werft auf dem Markt dazu, mit 15 % Aufschlag.
- Werft, Waffen: Dort steht jetzt, bis zu wie vielen Plätzen ein Schiff ausbaubar ist und wie viele Punkte bis zum nächsten fehlen.

## 23.12.2026 · kz-113
- Seegefecht viel flüssiger: Die verdeckte Weltkarte wird nicht mehr mitgemalt, alle 3D-Schiffe entstehen zusammen auf einem Blatt, das Meer besteht aus fertigen Stempeln, Schiffe außerhalb des Bildes werden übersprungen. Reicht es trotzdem nicht, senkt das Gefecht von allein die Auflösung und nimmt zuletzt die gemalten Schiffe.
- Meisterwerk der Werft: Der große Knopf ist immer aus Holz (dunkler, solange etwas fehlt), und das Fenster bleibt bei jedem Umbau gleich groß.

## 23.12.2026 · kz-112
- Routenblatt friert nicht mehr ein (öffnen, ändern, „Fertig“): Der Rechenmeister hat sein Angebot am Stück gerechnet, bei langen Routen rund 3 Sekunden. Jetzt rechnet er in kleinen Häppchen nebenher und dazu etwa viermal so schnell, mit genau denselben Räten.

## 23.12.2026 · kz-111
- „Meisterwerk der Werft“ sieht jetzt nach etwas aus: Goldrahmen, grünes Leder, goldenes Siegel, Lorbeerkranz ums Schiff, Güte als Balken mit Vorschau, Rezepte als Bildkarten, Wagnis groß in Prozent, und wenn es nicht geht, steht da, was fehlt.
- Markt: Die Mengen-Knöpfe (1, 5, 10, Max) stehen fest rechts neben dem Lagerbild und springen beim Handeln nicht mehr, das Band „Dringend gesucht“ schiebt die Liste nicht mehr.
- Kogge und Windläufer ohne Grünstich in Segel und Rumpf (`werkzeug/schiffe3d/entgruenen.py`), lange Schatten laufen im Gefecht weich aus statt abgeschnitten zu sein.
- Kontor: Bei selbst hergestellten Waren heißt der Durchschnitt „Selbstkosten Ø“ (Löhne, Unterhalt und verbrauchte Rohstoffe waren schon immer drin).
- Alle noch fehlenden Bild-Prompts stehen in `werkzeug/prompt_offen.md`: Fischerei am Ufer, sechs Schiffe fremder Bauweise, Handwerker bei der Arbeit, neue Leute.
- Idee vom Spieler, wartet auf die Bilder: eigene Bilder für die Fischerei am Ufer (seit kz-120 dort, mit Bildern aus dem Bestand), Fischer bei der Arbeit.

## 23.12.2026 · kz-110
- Beim allerersten Start kommt zuerst die Frage nach dem Konto: anlegen, anmelden oder „Zunächst ohne Konto spielen“, danach die Wahl des Spiels (`pickTeil`). Wer schon angemeldet ist oder ein weiteres Spiel beginnt, sieht die Frage nicht.
- Wolke an der Kasse, solange man angemeldet ist: grün mit Haken = gesichert, orange mit Ausrufezeichen = Server gerade nicht erreichbar oder Konto voll. Antippen öffnet die Einstellungen.
- Autosave und Hauptspielstand im Konto sind getrennt: Von allein wird nur der Autosave überschrieben, der Hauptspielstand nur über „Hauptspielstand sichern“ (mit Nachfrage). Laden unter „Spiele im Konto“. Platz 1 bis 3 auf dem Gerät bleiben wie bisher unberührt.
- Beim Schließen, Wegwischen und Tabwechsel wird noch einmal gespeichert (`saveWeg`) und ins Konto geladen, eine Nachfrage braucht es nicht.
- Der Cloudflare-Server mit den Konten ist veröffentlicht.

## 23.12.2026 · kz-109
- Konto mit Name und Passwort (Einstellungen oben, auch im Fenster beim ersten Start): das laufende Einzelspiel wird von allein gesichert und geht auf jedem Gerät weiter. Ohne Netz normal weiter, später wird nachgeholt.
- Wurde auf zwei Geräten gespielt, fragt das Spiel, welcher Stand gilt (Tag und Vermögen stehen dabei). Der andere bleibt unter „Ältere Stände“, bis zu fünf je Spiel, zwölf Spiele je Konto.
- Passwort vergessen: einmaliger Notfall-Code statt E-Mail. Konto lässt sich ganz löschen.
- Mehrspieler-Spiele liegen weiter nur beim Gastgeber.

## 23.12.2026 · kz-108
- Alle übrigen Schiffe in 3D: Karacke, Ewer, Kaperjolle (mit Riemen und Schilden), Hulk, Orlog, Windläufer, Kriegsholk und das Piratenschiff (schwarze Flagge, geflickte Segel). Die Schiffe fremder Bauart bleiben gemalt, dafür gibt es keine Vorlagen aus mehreren Winkeln.

## 23.12.2026 · kz-107
- Ehrenaufgaben nimmt man jetzt an (Kontorbuch, Chronik), höchstens 3 zugleich, mit Fortschritt. Gezählt wird ab dem Annehmen, das Friedensjahr sind 360 Tage am Stück. Lohn etwa 3 % vom Vermögen. Was beim Annehmen schon erfüllt ist, bringt ein Fünftel.
- Treibgut: Sichtweite viel kleiner (1 Stern direkt daneben, 5 Sterne ein Kreis von drei Schiffslängen), Funde liegen neben den Fahrbahnen, Gerüchte nennen kleinere Gebiete, Schätze 20 % weniger wert.
- Gefecht: schlichter Rahmen statt Bojen.
- Als Nächstes: übrige Schiffe in 3D, danach Anmeldung mit Name und Passwort (Spielstand auf jedem Gerät, über den Cloudflare-Server).

## 23.12.2026 · kz-106
- Holk und Kraweel in 3D, im Hafen und im Gefecht. Der Holk mit zwei Masten, Kastellen vorn und achtern, Mastkorb und Geschützpforten, die Kraweel mit drei Masten, vier Rahsegeln und Lateinsegel am Besan. Jedes Segel dreht um seinen eigenen Mast.
- Übrig für 3D: Karacke, Ewer, Kaperjolle, Hulk, Orlog, Windläufer, Kriegsholk, Pirat.

## 23.12.2026 · kz-105
- Baumenü neu: Rubriken Wohnen, Rohstoffe, Handwerk, Stadt, Bestand mit Bildkarten. Darunter Ertrag, Zutaten, Arbeiter, Gewinn und Baustoffe (rot, was im Kontor fehlt). Bei der Platzwahl zeigt der PC das Haus als Vorschau, bei Betrieben steht der Nachbarbonus am Platz.
- Blinde Passagiere: Bezahlen, Mitnehmen und Absetzen bringt sofort nichts mehr. Erst nach Monaten kommt ein Fenster „Weißt du noch?“: Lehre für einen Kapitän nach Wahl, Geld, Ansehen oder ein Meisterbrief. Gut ein Drittel scheitert, mit Ausrede.

## 23.12.2026 · kz-104
- Baumenü ohne Umweg: Knopf „Bauen“ in der Stadt, im Zunfthaus und im Kontor unter Betriebe. Erst aussuchen, dann den Platz antippen oder „Platz egal“. Freie Plätze sind deutlicher zu sehen, auch vor der Mauer, gesperrte erscheinen beim Bauen grau.
- Betriebe drosseln oder antreiben: Zu, 50, 75, 100, 120, 140 %. Weniger spart Lohn und Unterhalt, mehr bringt Ware, kostet aber Lohn, Zufriedenheit und Ansehen.

## 23.12.2026 · kz-103
- Chronik beginnt mit „Woher das Geld kam“: große Beträge mit Namen (`S.gross`, laufender Tag in `S.grossH`, Text als dritter Wert von `postGold`) und je Monat der Saldo pro Posten. Alte Stände übernehmen, was noch in Glocke und Kassenbuch steht. Der Jahresrückblick nennt die größten Posten (`S.yr.q`).
- Ehrenaufgaben und Aufgaben der Jahreszeit laufen ohne Annehmen mit und bringen nur noch 20 % (`PASSIV`).
- Fenster „Fertig!“: neue Angebote (Großvorhaben, Briefe) stehen getrennt unter „Neue Angebote“. Hafenzettel nennt aufgeklappt auch den Gewinn je Stück.
- Gefecht: Karte 5200 × 3600 statt 3200 × 2200, Wasser auch außerhalb, Grenze mit Bojenleine (`paintRand`, `AGR`), mehr Inseln und Nebel. „Der Vorstoß“ behält seinen Fluchtweg.

## 23.12.2026 · kz-102
- Verwalter: Haken „auch für Routen“ neben „davon behalten“. Dann geht ein Feld auf, wie viel alle Handelsrouten im Kontor liegen lassen (derselbe Wert `k.keep` wie unter Lager, Befehl `behalten`). Ohne Haken dürfen Routen alles abholen.
- Bauen in einer Stadt braucht kein Schiff im Hafen mehr, das eigene Kontor reicht (`buildRight`).

## 23.12.2026 · kz-101
- Schnigge als 3D-Schiff in Hafen und Seegefecht (Textur aus `werkzeug/schiffe3d/schnigge_textur.py`, rund 7.200 Dreiecke). `schiff3d.js` kann jetzt mehrere Bauarten: Maße in `ART`, Aufbauten in `baue(art)`, Freigabe in `DREIS`.
- Der User will die Schiffe einzeln: eins live, dann auf sein Go warten. Offen: Holk, Kraweel, Karacke, Ewer, Kaperjolle, Hulk, Orlog, Windläufer, Kriegsholk, Pirat.

## 23.12.2026 · kz-100
- Route neben dem Markt (PC): Minikarte und Seekarten-Knopf bleiben sichtbar, das Blatt lässt links Platz (erst unter 1020 px Breite weicht beides).
- Routensuche: „auto“ eintippen, in der Liste wählen oder „Preis auto“ antippen zeigt nur Waren, deren „mindestens Taler“ auf auto steht (`rAuto`, `rAutoG`).
- Hafenzettel: neben Einnahmen und Ausgaben jetzt Gewinn oder Verlust der Verkäufe, je Ware und gesamt (dritter Wert in `z.v`, `hzWin`).

## 23.12.2026 · kz-99
- Piraten waren praktisch nie zu sehen: Sie hielten 380 Abstand zu jedem Hafen, damit blieb fast nur der leere Nordatlantik. Jetzt lauern sie an den Handelswegen (`pirWeg`, `PIRWEIT` 80) und greifen bis kurz vor den Hafen an (`PIRRUHE` 45, vorher 260). Alte Piraten kommen von selbst zurück.
- Piraten jagen jetzt auch Händler. Zwei von fünf Händlern warten ihr Schiff schlecht (`schlamp`), werden langsamer und verlieren öfter Ladung oder Schiff, gesunde entkommen meist (`rivFlucht`). Piraten sind nie heil (`pirHeil`, 58 bis 79 %), darum flieht es sich leichter.
- Überfall: Fenster jetzt auch bei Schiffen auf Route. „Selbst steuern“ oder „Kapitän machen lassen“ (`kapMacht`: greift bei guten Aussichten an, sonst Flucht). Sieg bringt dazu sein Raubgut und einen Teil seiner Waffen (`pirBeute`). `autoFight` ist weg.
- Schwarze Flagge mit Totenkopf über jedem Piraten, auf der Seekarte und im Gefecht (`pirFlagge` in `art.js`).
- Die Kogge ist auch im Hafen ein 3D-Schiff (`dreiMal` in `hafen.js`), gleicher Schalter wie im Gefecht. In Safari bleiben dort die Bilder.

## 23.12.2026 · kz-98
- Kogge im Seegefecht als echtes 3D-Schiff (`js/schiff3d.js`, WebGL2 ohne Bibliothek): dreht stufenlos, schaukelt, neigt sich, Segel folgt dem Wind und dem Segelregler, Schatten, Schaum, Untergang mit Volllaufen. Rund 7.200 Dreiecke, Textur aus dem Foto (`werkzeug/schiffe3d/kogge_textur.py`).
- Schalter „Kogge im Gefecht · 3D/Bild“ unter Seekarte (`S.layers.flachShips`). Ohne WebGL2 kommen von selbst die 5-Grad-Bilder. Karte und Hafen unverändert. Offen: Bildrate auf dem Handy, dann die anderen Bauarten.

## 23.12.2026 · kz-97
- Blinde Passagiere sind nicht mehr auswendig zu lernen: 16 Leute mit wechselnden Namen und Vorgeschichten, drei zufällige Antworten, und jede Antwort würfelt aus mehreren Ausgängen, sofort und später.
- Beträge hängen am Vermögen (1 bis 2 %, bei kleinem Vermögen etwas mehr), auch beim Diebstahl von Ware. Was Bezahlen kostet, steht am Knopf.
- Lehrling und Katharina bringen dem Kapitän öfter etwas bei (35 %). Katharina heimzubringen geht immer gut aus.

## 23.12.2026 · kz-96
- Konvoi in der Schiffsleiste: Tippen auf das Schiff mit dem Anker klappt alle Schiffe des Konvois nach oben auf, viele scrollen. Antippen öffnet das einzelne Schiff.
- Blinde Passagiere alle 250 bis 350 Tage, dazu sechs neue Leute mit zufälligen Namen, die immer wieder kommen.
- Sicherungen, Plätze und Spieleliste zeigen neben Datum und Talern das Vermögen, die Sicherungsdatei trägt es im Namen.

## 23.12.2026 · kz-95
- Blinder Passagier: Wer an Bord bleibt, bringt dem Kapitän mit 20 % einen halben Stern, mit 40 % passiert nichts, mit 30 % wird etwas Geld oder 3 bis 5 Fass gestohlen, mit 10 % kostet es 5 Ansehen in der Heimatstadt und die Person ist fort. Das Fenster zeigt danach alle Folgen, beim Kapitän die Werte vorher und nachher.
- Abgeben im Rathaus (Aufträge, Aufgaben, Spenden im Hungerwinter): Ein Fenster zeigt, was es gebracht hat, also Lohn, Ansehen, Verdienste und den Stand der Aufgabe. Beim Spenden steht das schon vorher am Knopf.
- Konvoi im Hafen: nur noch eine kleine weiße Zahl mit dünnem grünem Rand über dem Schiff, ohne Kästchen.

## 23.12.2026 · kz-94
- Route: „Zum Schluss auffüllen mit …“ je Halt. Füllt freien Platz mit einer Ware bis zu einem Höchstpreis, erst nach allen anderen Aufträgen, und legt sie im nächsten Kontor der Route ab.
- Konvoi im Hafen: kleines Kästchen mit der Zahl über dem Schiff statt „+1“ am Namen.
- Kontorlager viermal so groß: Start 1.200, höchstens 20.400, 12 statt 24 Ausbaustufen mit je +1.600 (2.300 bis 18.800 Taler). Bestehende Kontore wachsen mit, halbe Stufen werden aufgerundet (`S.lag4`).

## 23.12.2026 · kz-93
- Mehrere Schiffe wählen: Strg oder Umschalt und Klick, Kästchen ziehen, am Handy „Mehrere“ in der Leiste. Alle fahren zum selben Ziel oder werden zusammen ein Konvoi.
- Seegefecht: Kästchen auf dem Wasser wählt eine Gruppe. Befehl, Kurs und Ziel gelten dann nur für sie. Neuer Befehl „Flanke“.
- Ein Konvoi liegt im Hafen und auf der Karte als ein Schiff. Die einzelnen Schiffe wählt man oben im Schiffsblatt. Fähnchen für die Güte und Routen-Zeichen am Schiff viel kleiner.
- Markt: Grün und Rot richten sich nach dem Durchschnitt für die gewählte Menge, vorher nach dem Preis des ersten Fasses.

## 23.12.2026 · kz-92
- Gelber Kasten beim Drüberfahren über Schiffe im Hafen behoben (Leuchten saß im Bild statt an der Gruppe). Zeichen „fährt eine Route“ (`routeMark`, `routeMarkC` in `art.js`) an Schiffen auf der Karte, im Hafen und in der Leiste. Beim Drüberfahren steht „Güte“ dabei. Text zu Jöns und seinen Zinsen klarer.

## 23.12.2026 · kz-91
- Routen: Flotte beginnt mit einer Übersicht (gleiche Strecke in einem Kasten, je Schiff „Ändern“). Im Reiter Route stehen die Halte oben, Antippen öffnet genau diese Stadt. Editor: alle Städte zugeklappt, Suchfeld mit Auswahl je Ware, eine Liste je Stadt in Marktreihenfolge (ohne „An Bord aus …“), dezente Preiszeile (Einkauf bis, zahlt jetzt, höchstens in 90 Tagen), speichert beim Rausgehen, Vorlagen für alle Schiffe. Route neben dem Markt geht nur noch bei fahrender Route von selbst auf.
- Hafenzettel: Hält das gewählte Schiff auf seiner Route, steht 8 Sekunden links unten, was passiert ist und warum etwas nicht ging. Bei Pause bleibt er stehen. Alles auch im Logbuch (Reiter Route, letzte 8 Halte).
- Preise ohne Informant bleiben 90 statt 60 Tage bekannt (`KNOWDAYS`).
- Verschleiß auf See und im Gewitter doppelt (0,02 % und 0,7 % am Tag), Eis unverändert. Umblättern des Blatts ohne Animation.

## 23.12.2026 · kz-90
- Orlog, Kriegsholk und Pirat drehen sich in 5°-Schritten. Damit sind alle zwölf eigenen Bauarten fertig. Piraten auf der Karte fahren das neue Piratenschiff mit dunklen Segeln, die vier Berüchtigten etwas größer. Noch gemalt: fremde Bauarten und Silberflotte.

## 23.12.2026 · kz-89
- Windläufer dreht sich in 5°-Schritten. Segelmasken kommen jetzt direkt aus dem 3D-Modell (`schiffe3d/maske.py <name>`, danach `schiffe_drehen.py <name>`), auch für Hulk und Kaperjolle. Es fehlen noch Orlog, Kriegsholk und Pirat.

## 23.12.2026 · kz-88
- Kaperjolle dreht sich in 5°-Schritten. Holzton, Plattform und Taue habe ich in `schiffe3d/kaperjolle.py` nachgestellt und neu gerendert (Skripte laufen hier im Container, 20 s je Schiff).

## 23.12.2026 · kz-87
- Hulk dreht sich in 5°-Schritten (Drehbögen aus `schiffe3d/hulk.py` von ChatGPT, Farbton beim Einbau über `TON` angeglichen).

## 23.12.2026 · kz-86
- Schiffsgrößen im Hafen je Bauart (`HGROSS`): Kaperjolle, Schnigge und Ewer deutlich kleiner, Kriegsholk, Hulk und Karacke deutlich größer. Kriegsholk auch auf der Karte größer (hing vorher am kleinen Laderaum).
- Neue Fotos für Hulk (zweimastiger Riesenfrachter) und Orlog (einmastige Kriegskogge), beide liegen bis zu ihren Drehbildern als Foto im Hafen (`FOTO`), Segelfarbe über `seite/<name>_s.webp`. Orlog auf Karte und im Gefecht noch mit altem Dreimaster.
- Am Kai wird erst jeder zweite Platz belegt (`liegeplatz`), in den Lücken liegen große Schiffe weiter draußen, damit sie nicht ineinander ragen.

## 23.12.2026 · kz-85
- Echte Schiffe: Kogge, Schnigge, Holk, Kraweel, Karacke und Ewer drehen sich in Hafen, Karte und Seegefecht in 5°-Schritten (`DREH`, `drehDraw`, `drehUrl` in `art.js`, Sammelbilder `img/schiffe/dreh`, erzeugt mit `schiffe_drehen.py`, Segel über eigene Tuchebene gefärbt).
- Werft und Flotte zeigen für alle 12 Bauarten Fotos, auch ab Güte 125 (vorher gemalte Prunkbilder), die Stufe zeigen Schein und Wimpel. Bilder in der Werft größer.
- Offen: Drehbögen für Hulk, Kaperjolle, Windläufer, Orlog, Kriegsholk, Pirat (Auftrag für ChatGPT in `prompt_schiffe.md`), bis dahin alte Ansichten.

## 22.12.2026 · kz-84
- Füllstand des Kontors zeigt einen gemauerten Speicher (`img/dinge/speicher.webp`, Klasse `speicher`) statt des Schiffsrumpfs, auch oben im Kontor-Blatt.
- Neue Prompts für fotorealistische Schiffe mit Ablageorten (`prompt_schiffe.md`), graue Winkelhilfen in 5-Grad-Schritten für 12 Schiffstypen (`bildbogen/winkel/`).

## 22.12.2026 · kz-83
- Hafen: wehende Segel, Verformen und Überblenden beim Wenden wieder entfernt (auf Wunsch, Ruckeln). Schiffe wechseln direkt zwischen den 8 gemalten Ansichten.
- Vorlagen und Prompts für 5-Grad-Schritte: `prompt_schiffe.md`, `vorlage_schiffe.js`. Prompt für den Kontor-Füllstand: `prompt_kontor.md`.

## 22.12.2026 · kz-82
- Mieter nur mit Arbeit: `townLabor` zählt Suchende (`zuzug` 1 je 400 Einwohner, mindestens 8, dazu einer je Stelle in Kontor und Betrieben). Mehr Häuser als Suchende bleiben leer. Unterhalt je Wohnplatz verdoppelt (2 Taler pro Woche), zu viele Häuser machen Verlust.
- Häuser schließen und öffnen (`S.hzu`, Befehl `hausZu`): keine Mieter, ein Viertel Unterhalt. Baublatt zeigt Suchende, Belegung und warnt vor dem Bauen (`mieterBox`).
- 12 Bauplätze vor der Mauer im Westen, sofort frei (`VORST`, Nummern ab `LOTSIN` = 30, `lotDa`).
- Werftangebote kosten höchstens Neubau + 85 % von dem, was Selbstverbessern im Schnitt kostet (`diyCost`). Vorher waren Kraweel und Karacke mit hoher Güte teurer.
- Routenplaner: Warnung „Zu teuer für diese Route“ nennt die Verkaufsstadt und eine bekannte Stadt, die mehr zahlt.
- Hafen: alle Ansichten werden vorgeladen, Segelstreifen nur bei ruhenden Schiffen gerechnet.

## 22.12.2026 · kz-81
- Übersicht links: eigener Abschnitt „Geschichten“ unter „Aufgaben“ (`storyRows`, einklappbar, `kz-gesch`). Dort stehen laufende Geschichten mit Schrittliste (`taleWeg`, `taleSatz`), Jahreszeit-Aufgaben mit Erklärung (`JZHOW`, `jzWie`) und wartende Geschichten. Mit × ausblenden, „Ausgeblendete zeigen“ holt sie zurück.
- Hafen: Schiffe wenden stufenlos. Zwischen den 8 gemalten Ansichten wird das Bild gestaucht und geschert (`hLage`). Segel wehen (`wehen`: Streifen aus 12 Bildern, Tuchmaske `tuchMaske` in art.js, Takt über REGUNG).
- Vorlagen und Prompts für schärfere Schiffsbilder mit 16 Richtungen: `prompt_schiffe.md`, `vorlage_schiffe.js`.

## 22.12.2026 · kz-80
- Goldene Ringe auf der Seekarte sind jetzt erklärt: `goalWhy` liefert je Stadt den Grund. Er steht in der Aufgabenübersicht (auch ohne Karriereaufgabe), im Stadtschild beim Zeigen mit der Maus und oben im Markt (`zielBox`). × blendet aus, dann leuchtet die Stadt nicht mehr (`kz-zielweg`, nur im Browser).
- Neue Aufgaben der Jahreszeit werden im Logbuch gemeldet.

## 22.12.2026 · kz-79
- Hafen zeigt die gemalten Schiffe (8 Richtungen, weich überblendet) statt der gerechneten Modelle. Fremde Bauarten und Hulk mit ihrem gemalten Porträt. „Schiffsbilder“ in den Einstellungen gilt nur noch für Seekarte und Gefecht.
- Segelfarbe auf gemalten Schiffen deckt gleichmäßig (`sailPic` nach Sättigung), Gischt bleibt weiß.
- Werftangebote (`offerCost`): bis Güte 105 immer mindestens 5 % billiger als der Neubau. Darüber nie teurer als ein größeres Schiff, das alles mindestens so gut kann (`offerTop`), Aufschlag für Tempo halbiert. Die Karte nennt den Unterschied zum Neubau und den echten Laderaum.

## 22.12.2026 · kz-78
- Karten am Rand: Antippen des Textes klappt auf, worum es ging (`o.x`, aus `jobInfo`, `bitInfo`, `carInfo`). Der Knopf holt weiter mit einem Klick ab.
- Treibgut-Gerüchte: doppelter Radius (`TIPR` 340), Form Pfütze oder Wolke (`tipRand`), etwa jedes dritte nennt zwei Stellen, nur in einer liegt etwas (`tip.b`, je 260). Aufgaben 240 (`TIPQ`), Bitten mit Frist wie bisher 170 (`TIPFRIST`). Das Gebiet wird so gelegt, dass viel Wasser darin ist (`tipBlob`).

## 22.12.2026 · kz-77
- Fehler behoben: Treibgut lag meist draußen am Kartenrand im Atlantik. Es liegt jetzt nur noch mindestens 170 vom Rand und höchstens 420 vom nächsten Hafen (`lootOk`, `driftSpot`). Erst wird ein Hafen ausgelost, dann ein ruhiger Fleck in seiner Nähe, darum verteilt es sich über Nord- und Ostsee. Ungesehene alte Funde am Rand ziehen samt Gerücht um (`renewLoot`). Neue Piratenverstecke und Schätze bleiben ebenfalls vom Rand weg.
- Suchkreis: Der Fund liegt zufällig irgendwo im Kreis (`tipAt`), vorher bei Aufgaben fast genau in der Mitte.

## 22.12.2026 · kz-76
- Karten am linken Rand (`S.abh`, `karte`, `kartenTick`): Geschaffte Aufträge, Bitten, Karriereaufgaben und Geschichten warten dort mit „Belohnung abholen“, erst dann kommt der Lohn in die Kasse (Münzen und Ton). Geplatzte zeigen „Zeit abgelaufen“ oder den Grund und gehen nach 12 Sekunden von allein.
- Kein Lohn geht verloren: Reicht das Geld am Zahltag nicht oder liegt er 30 Tage, kommt er von allein (`lohnTag`). Er zählt schon vorher zum Vermögen.
- Geht ein Schiff verloren oder wird verkauft, wird der geplatzte Brief oder Gast jetzt gemeldet, vorher verschwand er still. Gescheiterte Vorhaben heißen im Fenster nicht mehr „Fertig!“.
- Verwalter: Je Ware steht der Durchschnittspreis der Ware im Lager und der letzten Einkäufe des Verwalters (dieser und voriger Monat, `k.ek`, `mgrEk`; gezählt ab jetzt).

## 22.12.2026 · kz-75
- Schiffsblatt: Ladung steht oben, darunter „Schiff und Ziel“ und „Kapitän“, alle drei zum Zuklappen (`sbFold`). Anfangs ist nur Ladung offen, der Zustand wird je Gerät gemerkt (`kz-sbzu`). Warnungen (beschädigt, zu wenig Leute) bleiben immer sichtbar.
- Esc wählt das Schiff ab (`cur=-1`, `abwahl`): Klicks aufs Meer oder auf Städte schicken dann keins los (`ohneWahl`). `ship()` liefert solange das zuletzt gewählte. Esc räumt der Reihe nach weg: fremdes Schiff, Blatt, Stadt, Auswahl.

## 22.12.2026 · kz-74
- Seewege: Der Öresund nördlich von Kopenhagen ist jetzt befahrbar (`KANAL` in wasser.py). Schiffe nehmen den kürzeren Weg, Sund oder Belt zwischen den Inseln; bei fast gleicher Länge den Belt, weil er keinen Zoll kostet (`seaWay`, Fahrrinne `SUNDP` in world.js).
- Sundzoll gilt auch an der Nordseite (`SUNDN`), je Fahrt einmal.

## 22.12.2026 · kz-73
- Route: Unter „An Bord“ steht heller „⚒ … stellt her“, was die Stadt selbst herstellt, auch wenn gerade nichts da ist.
- Routengewinn: „Warum Minus?“ nennt den Grund, dazu Gewinn je Ware und Kosten nach Art (`rGrund`, `r.wg`, `books[].art`, gezählt ab jetzt). Handgeld zählt jetzt bei Mannschaft statt bei Ware.
- Fehler behoben: Mit + und − landete der Mindestpreis schnell bei 1 Taler (alles ging mit Verlust weg), jetzt springt er zurück auf „auto“. Vertippte alte Mindestpreise werden nicht mehr vorgeschlagen. Im Editor warnt eine rote Zeile bei Preisen, die Verlust bringen (`rVerlust`).
- Handelssaldo zählt bei Konvois alle Schiffe, vorher nur das Führungsschiff.
- Fehler behoben: Die Einkaufsmenge des Verwalters sperrte die Ware für Routen (`konKeep` entfällt). „aus Kontor“ holt jetzt alles bis auf „bleibt immer“ (`k.keep`), der Verwalter kauft nach.
- Routengewinn „Das bremst die Route“: Ware, die sich im Kontor sammelt und die niemand abholt (`routeLiegt`), und Einkäufe, für die das Geld fehlte. Finanzbericht nennt den Einkaufswert aller Ware im Lager und an Bord.

## 22.12.2026 · kz-72
- Konvoi und Route: Die Route gehört jetzt dem ganzen Konvoi. Hat das Führungsschiff keine, übernimmt es die eines Mitfahrers, eine laufende fährt ohne Halt weiter. Vorher blieb sie beim alten Schiff liegen. Im Konvoi-Fenster steht, wessen Route gilt.
- Route: „Route von einem anderen Schiff nehmen“ kopiert die Route von z. B. Seestern, auch für einen Konvoi. Der Reiter Route zeigt bei Mitfahrern immer die Route des Konvois.
- Schiffsblatt: Im Konvoi steht ganz oben die gesamte Ladung, je Ware zusammengezählt (`kvAlles`), darunter wie bisher das einzelne Schiff.
- Verwalter arbeitet weiter, auch wenn das Kontor offen ist (früher wartete er so lange).

## 22.12.2026 · kz-71
- Verwalter leichter zu finden: Handelt man im Markt mit dem Kontor, führt „Verwalter einstellen“ direkt hin. Im Verwalter steht jetzt sichtbar, dass Preis und Menge nach dem Tippen auf „Kaufen“ oder „Verkaufen“ erscheinen.

## 22.12.2026 · kz-70
- Kontor: Ab 800 px Breite steht der Markt auf Wunsch rechts daneben, bei Verwalter, Lager und Betrieben (eigenes Lesezeichen „Markt“, gemerkt in `kz-duok`). „Kaufen / Verkaufen“ und „Umladen“ öffnen ihn dort ebenfalls daneben, statt das Kontor zu verlassen. Am Handy bleibt es beim Wechsel.

## 22.12.2026 · kz-69
- Kapitäne: Auf ein Schiff mit Kapitän kommt kein zweiter. Früher wurde der alte still ausgetauscht, jetzt muss er erst an Land.
- Routen: Balken je Halt, wie voll Schiff oder Konvoi nach dem Laden wäre, mit „… Platz fehlen“. Platzbedarf je Ware. Schritte 1, 5, 10 für alle − und + (auch „bleibt immer“ im Kontor).
- „Übernehmen aus Lübeck: Verkäufe / Alles“ holt die Einstellungen der Stadt davor, „alle verkaufen“ stellt alles an Bord auf Verkauf. Verkaufte Ware bleibt in den Städten danach als „Vielleicht noch übrig“ sichtbar.
- Ab 800 px Breite steht die Route auf Wunsch neben dem Markt (Lesezeichen „Route“ im Markt, gemerkt in `kz-duo`).

## 22.12.2026 · kz-68
- Routen: Was aus den Städten davor an Bord ist, steht an jedem Halt ganz oben („An Bord aus Lübeck“), auch unter „Eingestellt“. Der Filter „An Bord“ entfällt.
- Mengen und Preise stehen gerade untereinander. Statt des Pfeils ein Griff zum Ziehen, nur wenn an einem Halt mehrere Waren geladen werden (Reihenfolge bei knappem Platz).

## 22.12.2026 · kz-67
- Handelsrouten neu: Jeder Halt zeigt alle Waren wie im Markt (Kauf, Verkauf, Gewinn bis zur nächsten Stadt). Ein Knopf je Ware schaltet um: Kauf, Verkauf, in Kontor, aus Kontor, nichts. Darunter Menge und Preis mit − und +. Filter „Alle Waren“, „Eingestellt“ (mit Vorrang), „An Bord“. „Alles Übrige an Bord“ hat denselben Knopf.
- Fester Bestand „bleibt immer“ je Ware im Kontor (Reiter Lager, auch direkt in der Route): Routen und Verwalter lassen ihn liegen.
- Dieselbe Stadt darf mehrmals hintereinander stehen („Stadt gleich noch einmal“), das Schiff legt dazwischen nicht ab. Verkaufen und Abladen kommt je Halt immer vor Holen und Kaufen. Hinweis, wenn Ware geladen, aber nirgends verkauft wird.

## 22.12.2026 · kz-66
- Spielstand-Code: Ein abgeschnittener Code wird als solcher erkannt und die Meldung nennt die angekommenen Zeichen. Bei langen Codes empfiehlt das Spiel die Datei, „Teilen“ verschickt gleich die Datei.

## 22.12.2026 · kz-65
- Flackern in der Stadt an der Wurzel behoben: CSS-Animationen gaben jedem wiegenden Baum und jeder Möwe eine eigene Grafikebene (rund 160, ständig neue), dabei fehlten Häuser und Felder für 1 bis 2 Bilder. `js/regung.js` bewegt sie jetzt selbst: 15 Ebenen, keine neuen, dazu flüssiger.

## 22.12.2026 · kz-64
- Hafen neu (`js/hafen.js`): Schiffe liegen auf einer eigenen Ebene vor Kai, Leuten, Säcken und Möwen. Sie wenden in 5°-Schritten, segeln in Fahrtrichtung, legen längsseits an, fahren ein und aus und behalten ihren Liegeplatz. Mit Wasserlinie, Schaum und Schatten statt Schweben. „Klassisch“ zeigt gemalte Schiffe in 8 Richtungen.
- Stadt flackert nicht mehr: `cityBild` tauscht nur geänderte Teile, neue Bilder werden vorher geladen.
- Konvoi-Fenster (`konvoiBox`, Befehl `konvoi`): Schiffe anhaken, Führung per Krone, ein Knopf. Erreichbar über die Schiffsleiste und das Schiffsblatt. Überall heißt es jetzt Konvoi.
- „Route speichern“ speichert ohne Rückfrage, Liste „Gespeicherte Routen“ mit Laden, Umbenennen, Löschen. Kein Browserfenster mehr, Namen gehen über `nameBox`.

## 22.12.2026 · kz-63
- Routen-Editor speichert von selbst, sobald man ihn verlässt: laufende Routen werden im Lauf geändert (Gewinn und Runden bleiben), Entwürfe liegen im Spielstand (`s.rplan`). Knöpfe zu Markt und Kontor, das Lesezeichen „Route“ gibt es auch im Kontor.
- Nach dem Eintippen einer Zahl ging der erste Klick auf einen Knopf verloren, behoben.
- Kleine Namensschilder an den eigenen Schiffen in der Stadtansicht.

## 22.12.2026 · kz-62
- Routen-Editor: je Ware Auswahl „Kontor“ (nichts, daraus holen, dort abladen, feste Menge). „+ Ware“ ist gegliedert: an Bord, aus dem Kontor holen, kaufen mit und ohne Gewinn, Zahl als „Taler je Fass“ erklärt.

## 22.12.2026 · kz-61
- Stadtmauer, Tore und Türme mit den gemalten Bildern (`werkzeug/bildbogen/neu`): `mauer.py` legt sie deckungsgleich aufs Modell, Schatten, Kanten und Schnee kommen weiter aus dem Modell. Mauerstücke tragen die gemalten Oberflächen. Turmschatten nicht mehr abgeschnitten.

## 22.12.2026 · kz-60
- Neue Landkarte im Stil „Landschaften“ (`werkzeug/kartenstil.py`, einbauen mit `karteein.py`): Äcker, Heide, Moor, Laub-, Misch- und Nadelwald je nach Gegend, Berge mit Schnee, natürlichere Küsten. Hel, Frische und Kurische Nehrung sind weg.
- Wasserraster neu gerechnet (`wasser.py`): alle 24 Häfen erreichbar, Wege fast unverändert. Köln hat eine andere Rheinmündung: aus dem Norden bis 17 % länger, von London 20 % kürzer.

## 22.12.2026 · kz-59
- Wetter (`js/wetter.js` zeichnet, Regeln in `logic.js`): Gewitterwolke mit Regen und Blitzen statt Wirbel, `GEWITTER` = fünfmal so viel Rumpfschaden wie im alten Sturm, auch für Geleitschiffe. Dezente Nebelbänke `S.fog`, fremde Schiffe und Piraten darin sieht man erst ab `NEBELSICHT`, umgekehrt gilt das auch.
- Handelsrouten und Händler umfahren Gewitter (`umfahren`, beim Auslaufen und jeden Tag). Von Hand gefahrene Schiffe nicht, dafür Warnung beim Losschicken.
- Routen pausieren und mit einem Knopf weiterfahren (Karte, Markt, Schiffsblatt, Route), auch nach Konvoi und Verfolgung. „Route ändern“ lässt die alte Route laufen, bis die Änderung übernommen ist.

## 22.12.2026 · kz-58
- Rechenmeister: jede Rechnung wird vorher bezahlt (`s.rmA` Angebot, 30 Tage gültig, danach ein neues; `s.rm` bezahlte Rechnung), Grundlohn, wenn kaum etwas zu holen ist. Erklärtexte der Routenübersicht hinter „i“.
- Pause endet mit 1×, sobald ein Befehl den Spielstand ändert (`CMDWATCH`, Ausnahmen `STILL` in `main.js`).
- Stadtansicht: Hafenwasser antippen schickt das gewählte Schiff her oder verholt es im Hafen, bei fester Route mit Rückfrage.

## 22.12.2026 · kz-57
- Rechenmeister in der Routenübersicht (`js/rechner.js`): rechnet die Route mit den echten Marktregeln durch, macht ein Angebot, der Lohn ist nach rund 3 Runden wieder drin (±20 %). Danach Ratschläge zum Übernehmen und Auffälligkeiten je Stadt (Kontor voll, unverkaufte Ware, leerer Laderaum). Neu rechnen geht jederzeit, ohne Fund kostet es nichts. Neues Gesicht `img/karriere/f24.webp`.
- „Ausbessern“ heißt im Spiel überall „reparieren“ (der interne Ereignisname `ausbessern` bleibt, alte Stände brauchen ihn).

## 22.12.2026 · kz-56
- Köln und Nowgorod sind Flusshäfen: nur Schnigge, Ewer und Kaperjolle kommen hin (`FLUSS` in `logic.js`, weitere Städte dort eintragen). Gilt für Kurs, Konvoi, Route, Werft, Umbau und die Händler. Die Häuser halten dafür leichte Verbände aus Ewern und Schniggen.
- Kölner Glocke fährt jetzt auf einem leichten Schiff.

## 22.12.2026 · kz-55
- Routen-Editor kompakt: je Ware eine schmale Zeile, antippen öffnet Kaufen bis, Verkaufen ab, Kontor halten, an Bord behalten. Das Kontor wird nur bis zur eingestellten Menge gefüllt. Je Stadt: Verkauf erst ab X % Gewinn, „Was übrig bleibt, ins Kontor abladen“ (in der Heimat als Start vorgewählt), Ausbessern.

## 22.12.2026 · kz-54
- Stadtkasse je Stadt: Kopfsteuer rein, Wache und Türme raus. Türme, Stadtmauer, Erweiterung und Fest bezahlt die Kasse, einzahlen darf jeder (bringt Ansehen). Bürgermeister: Steuerhöhe, Sondersteuer (Rat stimmt eher bei knapper Kasse zu), Fest mit Standgeldern, Griff in die Kasse. Überfälle nehmen einen Teil der Kasse, begrenzt durch die eigene Mannschaft; Piraten auch, wer sie versenkt, bekommt das Geld. Leere Kasse: Türme nur 60 %.
- Einwohner hängen an Arbeit und Wohnraum: je Stelle und je Wohnplatz 12 Leute, die Stadt wächst bis zum kleineren. Kasten im Rathaus zeigt den Engpass. Städte wachsen ohne Ausbau nur noch langsam (4 Jahre etwa +25 % statt +70 %).

## 22.12.2026 · kz-53
- Routen-Editor neu: beginnt mit einer Stadt, weitere per „+ Stadt hinzufügen“. Je Stadt Blöcke Verkaufen, Kontor, Kaufen per Plus, alles auf- und zuklappbar, zugeklappt mit Kurzfassung. Verkaufen schlägt vor, was vorher geladen wurde.
- Kontor: abladen, einladen, X im Kontor halten, X an Bord halten. Ausbessern als Haken je Stadt mit Prozent. „Route ändern“ öffnet die laufende Route im Editor.

## 22.12.2026 · kz-52
- Rotes Lesezeichen „Route“ links am Blatt: im Markt für das gewählte Schiff oder den Konvoi und im Schiffsblatt. In der Route führt „Zurück“ dorthin, woher man kam (`routeShip`, `routeBack`, `#routebtn`).

## 22.12.2026 · kz-51
- Stadtmauer, Tore und Türme neu: Backstein auf Feldstein, aus einem Modell gerechnet (`werkzeug/mauer.py`), Mauer läuft in Ecktürme, Hafentürme und Tore. Bilder aus ChatGPT können das ersetzen: `werkzeug/prompt_mauer.md`.
- Türme einzeln: acht Plätze je Stadt, je drei Stufen (4.000, 7.000, 11.000 Taler, je 20 Tage), Liste im Rathaus beim Bürgermeister. Alte Stände werden umgerechnet.
- Leute und Tiere laufen zufällige Wege (`js/leute.js`), Schafe und Kühe laufen auf der Weide. Antippen: Leute reden je nach Ansehen, Tiere geben Laut. Laufende Animationen in Lübeck 464 → 66.
- Betriebe antippen zeigt Besitzer, Ware und Menge pro Woche.
- Pflaster unter den Häusern, Schotterstraßen bis ans Pflaster, Bauplätze ohne Nummer nur abgesteckt, am Anfang mehr kleine Häuser, die mit den Einwohnern wachsen. In der Stadt kein + und − mehr, Seekarte-Knopf oben an der Übersichtskarte, kein blaues Aufblitzen über Land.
- Seeenge: Alles südlich davon ist gesperrt, bis man in zwei Städten Bürgermeister ist (oder das Logbuch schon hat).
- Schiffsfenster zeigen den Rumpf mit Füllung und Fasszahl, auch bei fremden Schiffen und Konvois.
- Offen: Bilder aus ChatGPT einsetzen, falls sie kommen.

## 22.12.2026 · kz-50
- Lehre von 0 auf 1 Stern kostet 500 Taler (war aus Versehen gratis).

## 22.12.2026 · kz-49
- Schiffswahl mit zwei Klicks: Tipp auf den Schiffsnamen im Markt klappt eine Liste auf, Konvois oben, darunter alle Schiffe im Hafen. Gleiche Liste in Werft und Schenke (ohne Konvois), geprüft mit 50 Schiffen.

## 22.12.2026 · kz-48
- Kapitänskarten zugeklappt immer gleich groß: Name in einer Zeile ganz oben, darunter Bild und Fähigkeiten. Aufgeklappt steht „Lernen“ mit Preis direkt neben den Sternen.
- Schenke und Unterreiter (auch Kontor) mit den grünen Leder- und hellen Schildern. Erklärung zu den Entermessern hinter dem kleinen i (Schenke und Werft).

## 22.12.2026 · kz-47
- Markt-Kopf aufgeräumt: „Stadt betreten“ neben dem Stadtnamen, Kreuz in der Ecke, Einwohner und Ansehen im Markt weg (stehen in der Stadt).
- Schiff oder Konvoi, Kontor und Umladen immer in einer Zeile, auch bei 360 px. Die Zeile „Laderaum“ ist weg (steht unter dem Schiffsnamen), dafür ist der Rumpf rund doppelt so breit.

## 22.12.2026 · kz-46
- Aushang-Band nur noch Schriftrolle und Zahl, zurück mit geschwungenem Pfeil, beides ohne Text.
- Schiffsleiste ab 9 Einträgen zur Übersicht ausklappbar, mit Filtern (Alle, Im Hafen, Auf See, Ohne Route, Beschädigt), geprüft mit 101 Schiffen. Mausrad schiebt die Leiste, Namen am Handy liegen nicht mehr übereinander. Werft-Warnung nennt höchstens 6 Schiffe.

## 22.12.2026 · kz-45
Wunschliste aus dem Testspiel (Word-Datei), alles umgesetzt:
- Fenster: Tempo, Aufgaben und Glocke bleiben immer sichtbar. Am PC steht das Blatt links neben der Spalte, am Handy geht jedes Blatt fast bis oben und die Leiste liegt quer darüber. Klick daneben schließt (erst ab etwa 5 mm), × an den Schriftrollen, Text läuft nicht mehr über die Rollen-Enden, Kontorbuch überall gleich.
- Aufgaben: bis zu 5 in der Übersicht, einzeln aufklappbar. Gestrichen: „Näher heran, weiter weg“ L03, Günstiges L14, Menge L15 (jetzt einmaliger Hinweis im Markt), „Einstellung ändern“. Neu: Glocke einstellen, Der Aushang. Rostock und Fisch zählen rückwirkend, Kapitän erst mit zweitem Schiff. Segelfarbe beim Start, danach fest (alte Stände wählen einmal).
- Karte: Schiffe im Hafen größer und auf der Landseite, Konvoi-Zahl kleiner und mittig, „Dringend gesucht“ in Rot mit Rand.
- Markt: Aushang als rotes Band zum Umblättern, Waren nach Namen, Durchschnittspreis grün oder rot.
- Kontor mit Reitern Verwalter, Lager, Betriebe. Verwalter kauft und verkauft je Ware auch zugleich, Holzknöpfe, kein Springen mehr.
- Schenke mit Reitern Schankraum, Dunkle Ecke, Ecktisch, Kapitäne als Klappkarten mit Zeichen, Erklärungen hinter „i“. Informant nur mit Schiff im Hafen, nicht in der Heimat, nicht neben dem Kontor.
- Töne: kleiner Ton für kleine Aufgaben, eigener Ton für den Rang. Vermögen in Worten statt Linie.
- Spielzeit laut Spieler: 10 Minuten 6.100 Vermögen (30. Mai 1400), 22 Minuten 7.223 (7. Juli 1400).
- Offen: Klang der beiden neuen Töne im Spiel beurteilen.

## 22.12.2026 · kz-44
- Glocke in der rechten Spalte: kleines, durchscheinendes Fenster mit sechs Reitern (Zu tun, Aufgaben, Geld, Bauten, Flotte, Welt), Zahl für Neues, rot für Dringendes, Abrechnung jeden Monat, Sprung zum Schiff oder zur Stadt, Filter je Thema am Zahnrad. Ankünfte, eigene Befehle und Stürme sind anfangs aus. Bau, Werft, Lager und Kapitäne öffnen kein Fenster „Fertig!“ mehr.
- Karriere „Ich kenne das Spiel“: 61 Übungen weg, echte Ziele bleiben, Start mit 3.000 Talern. Auch später im Kontorbuch („Nur Übungen überspringen“).
- Behoben: Nach dem Überspringen des Lernteils kamen keine Aufgaben, keine Piraten und kein Sundzoll mehr. Falsche Artikel („die Heringsmarkt“, „eine Ewer“, „wird Gewürze knapp“), Text der Kapitänsaufgabe.
- Gemessen mit einem Karriere-Testspieler (22 s je Hafenbesuch, mit Routen, ohne Betriebe), Vermögen nach 30 / 60 / 90 / 120 / 180 / 240 Minuten: Kenner 34 bis 46 / 69 bis 74 / 95 bis 134 / 144 bis 193 / 420 bis 455 / 510 bis 560 Tausend, neu etwa 26 / 45 / 65 bis 89 / 65 bis 142 / 90 bis 266 / 141 bis 579 Tausend. Nach 2 Stunden ist etwa Jahr 1,6 bis 2 vorbei. Betriebe, deren Ware liegen bleibt, fressen den Gewinn von zehn kleinen Schiffen auf.
- Übungsgefechte: Lorenz, Kalle, Hein mit Schnigge oder Kogge immer zu schaffen, Klaas und der Graue Abt mit einer Orlogkogge 94 bis 100 %, der Schwarze Ulf mit einem Schiff etwa 10 %, mit dreien 80 bis 95 %.
- Offen: Der Spieler testet eine lange Runde und notiert nach 30, 60, 90 und 120 Minuten Jahr, Geld, Vermögen, zu schwer, zu leicht. Danach gemeinsam nachstellen.

## 22.12.2026 · kz-43
- Entern Mann gegen Mann in Runden: Beide Seiten verlieren Leute, Entermesser helfen. Bis zu fünf (und mehr) eigene Schiffe legen gemeinsam an einem Gegner an, neuer Befehl „Entern“ für die Begleiter, Knopf „Rückzug“ oder „Losmachen“, Balken über dem Kampf. Zu fünft gegen 30 Piraten fallen im Schnitt etwa 15 Leute. Auch im Schnellkampf kostet Entern Leute.
- Gegner wehren sich: Piraten entern selbst (auch gemeinsam), fahren Schlangenlinien und zielen mit Vorhalt. Vorher zeigen Ausrufezeichen und rote Bahn, wohin sie feuern. Im Test treffen sie Ausweichende mit 11 bis 51 % der Kugeln, andere mit 41 bis 90 %.
- Schnellkampf höchstens 90 % Sieg, der Gegner kann entkommen (mindestens 5 %). Ab vierfacher Stärke keine Niederlage.
- Einzelne Piraten nach dem besten Schiff bemessen: ein einzelnes Schiff gewinnt etwa 55 bis 90 % (leichte Kogge gegen frühe Piraten etwa 95 %), fünf oder zehn Schiffe gegen einen im Test immer.
- Piratenverstecke (vier Schanzen, bis zu drei Wachschiffe): selbst gesteuert mit 1 Schiff 0 %, 3 Schiffen etwa 20 bis 35 %, 4 etwa 25 bis 40 %, 5 etwa 65 bis 85 %, 8 immer. Schnellkampf 10 / 35 / 47 / 55 / 72 %. Festungen der Großvorhaben: 5 Kriegsholks etwa 25 %, 8 bis 10 etwa 90 %.
- Meer im Gefecht dunkler, vier Stimmungen je Gefecht, tiefe und flache Stellen, Wolkenschatten, Schaumkronen.
- Offen: Der Testspieler weicht nur plump aus, mit großen Kriegsschiffen lohnt es für ihn nicht. Am Handy nachfühlen, ob sich Ausweichen gut anfühlt (`AIMT`, Zeit bis zum Schuss, 0,9 s).

## 22.12.2026 · kz-42
- Entscheidungen unterwegs auf Expeditionen (`js/fahrt.js`): zehn Lagen (Sturm, Eis, Korsaren, Fieber, Wrack, Bucht, Kauffahrer, Meuterei, knapper Proviant, Hof), 2 bis 9 Fragen je Fahrt, wahlweise „Frag mich“ oder „Kapitän entscheidet“. Ertrag im Schnitt wie vorher.
- Alle Städte, Bauorte und Orte in Übersee haben echte Namen, alte Stände werden umbenannt (`renameOld`).
- Seegefecht: Begleiter kämpfen auch im Handbetrieb, Befehlsleiste immer sichtbar, „Feuer!“ wird grün, wenn die Seite trifft, Schiffe ohne Waffen entern, angeschlagene Gegner fliehen statt am Rand zu kreisen, Piraten gegen starke Verbände zäher (vorher immer 100 % Sieg, jetzt 80 bis 97 %).
- Segelfarbe im Einzelspiel wählbar (12 Farben, Einstellungen), sichtbar auf Karte, im Hafen und im Gefecht.
- Balancing mit Testspielern (4 bis 6 Jahre): Sundzoll 2,5 statt 4 %, Gemeinsame Flotte 8 statt 15 Taler je Schiff. Vorher gingen 30 bis 50 % des Handelsgewinns an den Zoll. Vermögen nach 4 Jahren etwa 84.000 statt 71.000. Betriebe unverändert (Marge vor Ort 15 bis 47 %, bezahlt nach 2 bis 15 Monaten).
- Klein: Schiffe auf Expedition zeigen „auf Expedition“ statt „Werft“, Tausenderpunkte im Reisetagebuch, `oekonomie.js` läuft wieder.
- Offen: Festung mit nur einem Schiff ist fast aussichtslos (Hinweis im Fenster), mit zwei bis drei Schiffen 70 bis 100 %.

## 22.12.2026 · kz-41
- Expeditionen gründlich geprüft (Rechenläufe mit je 15 bis 25 Fahrten, 5 Schiffe, Kapitän mit 3 Sternen). Gefunden und behoben:
  - Jenua, Lagunenstadt und Iskandar waren praktisch unerreichbar: Die Schätzung nahm die Luftlinie über Land (Jenua 111 statt etwa 420 Tage), der Proviant reichte nie, jede Fahrt drehte um. Orte auf der Karte rechnen jetzt mit dem echten Seeweg (`xleg`), Bedarf mit Reserve (`want`), Verlustrisiko mit Gefechten (`fights`).
  - Lohn (`xfar`: Verkauf, Einkauf, Raritäten, Prämie) zählt nach Seeweg statt Luftlinie. Nahe Ziele zahlen etwas mehr.
  - Aufträge nannten Orte, die man nicht ansteuern konnte (x3, M1, M3, M5): Sie kommen bei Annahme auf die Karte (`xchart`), goldener Ring für Ziele (`xgoals`). Ebenso Schatzkarten.
  - Wasserfassen an einem neuen Ort zahlte weder Prämie noch Schatz (`xland`). Ersatzsegel, Holz und Pech galten nur je Schiff statt für die Flotte (`xmend`). Prisen hatten Mannschaft ohne Vorräte. Meisteraufträge M4 und M7 wurden nach vielen Wiederholungen unmöglich. Raritätenpreise fielen für immer. Anzeige des Raritätenwerts war zu hoch. Ohne Bürgermeisteramt kam man nicht mehr an Raritäten und Niederlassungen. Kapitäne gingen mitten auf See in den Ruhestand.
- Bauorte für eigene Städte stehen nur auf der Karte, solange das Vorhaben angenommen ist (Lage, `S.ownQ`), nach der Gründung sind sie wieder weg (Wunsch).
- Neu: Knopf „Fehlendes laden“ (`xSupply`), Halt auslassen (`xSkip`), Reise noch einmal planen, Notreparatur auf See, Niederlassung bessert Schiffe aus und schickt Leute, Wache gegen Überfälle (`xGuard`), 7 Ehren (h56 bis h62).
- Gemessen (Handelsreise, Gewinn): Ulisbo 21.000 in 190 Tagen, Kabeljaukap 67.000 in 275, Goldküste 205.000 in 550, Iskandar 205.000 in 615, Kalikut mit Zeilan 690.000 in 770.
- Ideen, noch nicht gebaut: Entscheidungen unterwegs (Korsaren angreifen oder ausweichen, bei Fieber ankern), Kurs unterwegs ändern, Aufträge der Orte in Übersee, Niederlassungen ausbauen, Geschichten mit Expedition.
## 22.12.2026 · kz-40
- Eigene Städte (`js/eigen.js`, ohne DOM): 19 feste Bauorte `SITES` an den Küsten, jeder mit eigenen Waren, Vor- und Nachteil. Voraussetzung `ownNeed`: Rang Ratsältester, 120 Tage im Amt als Bürgermeister (`S.mayDays`), Ansehen 50 in der Hauptstadt, Gründungsbrief 60.000 (zweite 120.000, dritte 200.000), 2 Meisterbriefe, Ladung `OWNLOAD` an Bord. Höchstens drei, die nächste erst, wenn die letzte eine Stadt ist.
- Aufbau als Mega-Quest in fünf Schritten (`OSTAGE`, `ownGoals`): Bauwerke `BAUTEN`, Stiftungen, Türme, Einwohner, Versorgung. Lohn Taler, Meisterbriefe, Ansehen. Einwohner `ownGrow` begrenzt durch Wohnraum und Arbeit (`ownRoom`). Steuern `OTAX` erst mit Rathaus, Gehalt je Stufe. Amt für immer.
- Gemessen (Zeitraffer, gut versorgt): fertig nach 1,7 bis 2,8 Jahren, Baukosten 480.000 bis 690.000 Taler ohne Türme, Häuser und Betriebe, am Ende etwa 550 bis 700 Taler am Tag aus Steuern und Gehalt.
- Städte ab Nummer `T0` (24) stehen in `S.own`, `ownSync` baut daraus `T`, `PORT`, `ICY` neu auf, `ownPad` verlängert die Listen je Stadt. Mehrspieler: `own` liegt in der Welt (`FAMW`), regieren darf nur die Gründerfamilie (`isMine`).
## 21.12.2026 · kz-39
- Neue Datei `js/linien.js` (ohne DOM): Nachbarschaftsbonus (`nbBonus`, 6 % je Zulieferer, 3 % je gleichem Betrieb nebenan, höchstens 15 %), Routen auf einen Blick (`routeState`, Anzeige `routeDesk` unter Flotte), Routenvorschlag nur mit Einstellung „Handel: Leicht“ (`routeTips`, `tipBox`), Lieferverträge (`S.vtr`, Rathaus und Lage), Wettstreit „Linie gegen Linie“ (`S.linie`, 90 Tage, Sieg macht die Stadt zum Stammkunden `S.cust`, +3 % beim Verkauf), blinder Passagier (`S.stow`, vier Leute mit je drei Entscheidungen, Folgen nach 2 bis 4 Jahren, Fenster `linPop`).
- Ehrenaufgaben zahlen die Hälfte.
## 21.12.2026 · kz-38
- Großaufträge etwa dreimal im Jahr (`BULKGAP` 120 Tage) statt alle 30 Tage, Lohn unverändert. 60 Tage zum Annehmen, 180 zum Liefern (Wunsch).
- Mittleres Spiel etwas leichter, Ziel automatische Routen: mehr Kapitäne in den Schenken (höchstens 4 statt 3, ein gutes Drittel in der Heimat, bleiben 45 bis 75 Tage), mehr davon mit 2 Handelssternen. Eigener Handel mit knapper Ware bringt unter 50 Ansehen doppelt so viel Ansehen.
- Eingespielte Route: je Runde 1 % mehr beim Verkauf, höchstens `FAMMAX` (5 %), solange die Häfen gleich bleiben (`s.rfam`, `routeFam`, `famPay`). Anzeige bei der Route.
- Sieben kleine Bitten dazu (Ende von `BIT`): feste Linie, Runden fahren, zwei Häfen verbinden, drei Städte besuchen, Lehre, Betrieb bauen, Verkauf über das Kontor.
- Simulation mit Routen: Der Engpass waren Kapitäne (nach einem Jahr 1 von 8 Schiffen auf Route). Auffällig: Beim Rang Ratsherr zahlen mehrere Ehrenaufgaben auf einmal, in der Simulation 420.000 Taler an einem Tag bei 200.000 Vermögen. Noch nicht geändert, Frage an den Spieler.

## 21.12.2026 · kz-37
- Stadtplan neu (`js/stadtplan.js`, ohne DOM): feste Viertel statt Zufall. Hafen am Kai, Marktplatz mit Rathaus und Kirche, Bürgerviertel im Westen, Handwerkerviertel mit zusammenhängenden Bauplätzen im Osten, städtisches Gewerbe im Nordosten. Vor der Mauer freie Wiese zum Weiterbauen, dahinter Wege, Feldblöcke und am Rand Wald.
- Alle Plätze sind fest: Beim Erweitern rückt nur die Mauer drei Felder weiter (Osten, Westen, Norden). Vorher wurde die ganze Stadt neu gewürfelt.
- Umbau-Modus in der Stadt (Knopf „Umbauen“, nur mit Kontor, kostenlos): Gebäude, Bauplätze, Bürgerhäuser und Bäume verschieben oder tauschen, auch vor die Mauer. Stand `S.cpos[stadt][kennung]=[i,j]`, Befehle `stadtUmbau` und `stadtGrundplan`.
- Eigene Gebäude verschwinden nicht mehr, wenn die Einwohnerzahl sinkt.
- Tipper auf ein Fenster, das gerade zugeht, lösen keinen Fehler mehr aus.

## 21.12.2026 · kz-36
- Kurze Meldungen (`toast` in texts.js) sind klein und durchscheinend und stehen oben zwischen Geld und Tempo (`toastPos`), nicht mehr als großes Feld über der Karte (Wunsch). Segelmeldung kürzer.
- Zurückgeben im Markt: brachte beliebig oft Ansehen, Verdienste und Aufgabenfortschritt. Jetzt zählt zurückgegebene Ware beim nächsten Handel nicht noch einmal (`S.undo`), der alte Einstand kommt zurück (`x.sl`).
- Schiffe auf Expedition gelten in Donlon nicht mehr als anwesend (`present`, `atTown`, `buildRight`, Aufträge, Schenke).
- Abriss nach verlorenem Kontor stürzte ab. Kontor im Handelskrieg verloren: die Bauplätze der Betriebe werden frei.
- Kapitän eines verlorenen oder verkauften Schiffs wartet im nächsten Hafen (`ashore`). Kopfgeld ohne Pirat verfällt ohne Strafe. Schiff verkaufen und Seeleute fragen laufen über `cmd` (ging beim Gast im Mehrspieler nicht). Ein Fehler in einem Bild hält das Spiel nicht mehr an (`frame`).

## 21.12.2026 · kz-35
- Seltene Tiere, nur fürs Auge (`js/tiere.js`, ein Namensraum `KZTIERE`, Daten aus sichtungen.json, wege.json, stadttiere.json als Konstanten). Eigener Zufall je Gerät, nichts in `S`, keine Befehle, keine Töne, bei reduzierter Bewegung ganz aus.
- Seekarte: Seehund, Kegelrobbe, Buckelwal, Riesenhai (Bögen `img/karte/meerestiere`, 4 Spalten à 192, Anker 96/161). Eigene Uhr nur für aktive Kartenzeit (steht in Stadt, Gefecht, Dialogen, Blatt am Handy, Pause, Hintergrund, Zoom unter 0,65), Versuch alle 480 bis 960 s, Art nach Gewicht über alle vier; nicht verfügbar (Monat, Sperrzeit, keine Strecke der Art im Bild) = Versuch entfällt, nur sichtbare Strecke fehlt = nach 45 s noch einmal. Nur Strecken aus wege.json, die zum Raster passen (frei mit 5 px Puffer, Wal auf offener See, fern von Häfen), 100 px zu Städten, 55 zu sichtbaren Schiffen, 40 zu Treibgut und Kartenschmuck, sichtbar ohne HUD. Gezeichnet in `paint` nach dem Kartenschmuck. Die festen Robben, Walflossen und Wale aus `decorInit` sind raus (gefiltert nach der Erzeugung, übrige Plätze gleich).
- Stadt: acht Gäste (Katzen, Hund, Gans, Eichhörnchen, Igel, Hausratte, Dohle; Streifen `img/stadt/gaeste`, 4 × 160). Dauerhafte Katzen und Hunde in der Stadt sind raus, höchstens zwei Kleintiere aus beiden Listen (Zufallsfolge bleibt gleich). Eigene Stadtuhr für alle Städte, Platz nur auf freiem Pflaster, Kai oder Gras in der Zone der Art (sonst ein bis zwei Felder weiter), kein Tier hinter Gebäuden: geprüft an den echten Bildpixeln, die danach gezeichnet werden (Tiefenmarken `.kzz` in `cityScene`, Gast in `#kzgast`). Tiere, Schiffe und Namensschilder werden über `KZTIERE.mark` gemerkt und gemieden.

## 21.12.2026 · kz-34
- Immer hell: `<html data-theme="light">` in index.html, der Dunkelmodus des Geräts wird ignoriert (Wunsch: am Handy nie dunkel). Die Dunkel-Regeln in style.css bleiben, greifen aber nicht mehr.

## 21.12.2026 · kz-33
- Markt im Dunkelmodus: Preisknöpfe dunkel mit heller Schrift, ausgegraute Preise lesbar (style.css `.mv3 .mr>button`).
- Aufgabenbilder aus den Bildbögen (`kzBild`) mit `preserveAspectRatio="xMidYMid slice"`: Nachbarbilder schauen nicht mehr links und rechts rein.
- Stadt: auf der Kaizeile außerhalb der Stadt keine Bäume, Felder oder Höfe mehr. Winzige Standbilder auf Höfen (Pferdewagen, Esel …) raus, nur grasende Kuh/Schaf bleiben. Laufendes Vieh bleibt im eigenen Feld (kein Verschwinden unter Nachbarfeldern). Am Kai weniger stehende Leute, zufällig gespiegelt, dazu bis zu 5 Leute, die den Kai entlanglaufen.
- Karte: Vogelfelsen und Robbenfelsen stehen still, Eisberge wippen nur noch leicht. Zollturm am Sund und Messestand neben den Messestädten (sahen aus wie Fake-Städte) entfernt; Messen stehen weiter in Stadt und Lage.

## 21.12.2026 · kz-32
- Seewege aus der gemalten Karte: `python3 werkzeug/wasser.py` liest `img/karte/k`, schreibt `js/wasser.js` (Wasserraster `free`, Hafenzellen `port`, Flusswege `riv`). world.js nimmt das Raster statt der SHAPES-Polygone. Städte am Fluss (St. Pauli, Remen, Kölle, Nishni, Linigarad, Dansk …) werden über den gemalten Fluss angefahren (`withRiver`), Schiffe auf dem Fluss fahren erst zurück zum Meer (`riverAt` in `plan`).
- Schmale Durchfahrten per `KANAL` in wasser.py freigegeben: Kalmarsund, Öresund bei Helsingör.
- Hinweis „Zum Weitersegeln Hafenpunkt oder Meer wählen“ entfernt.
- Kurische Nehrung ist dünner als eine Zelle, Schiffe nach Melem/Linigarad können sie streifen.

## 21.12.2026 · kz-31
- Wirtschaft neu (neues Spiel nötig): Tabelle `BETR` in logic.js je Betrieb mit Menge pro Woche, Arbeitern, Unterhalt, Baukosten, Bautagen, Jahreszeiten und Nebenprodukt. Ersetzt die Formel aus dem Warenpreis. Unterhalt läuft über `kontorCost` (wöchentlich, auch bei Stillstand), Herstellkosten je Stück enthalten Zutaten, Lohn und Unterhalt.
- Grob abgestimmt mit `node werkzeug/oekonomie.js`: vor Ort mit gekauften Zutaten etwa 15–45 %, im Fernhandel 45–80 %, Amortisation 4–15 Monate. Vorher brachten Rohstoffbetriebe 98 % und zahlten sich in 3 Wochen ab, Leinen/Segeltuch/Kerzen machten Verlust. Zutatenmengen in `NEED` dafür kleiner (gelten nur für eigene Betriebe).
- Wachs als Nebenprodukt der Imkerei (1 je 4 Honig), Kerzen brauchen 0,3 Wachs.
- Bonus ab 3/6/9 gleichen Betrieben in einer Stadt (+5/10/15 %), `MAXBIZ` 10.
- Wirtschaftsblatt unter jedem eigenen Betrieb im Kontor (`bizStats`, `bizSheet`): Menge diese Woche, Auslastung, Arbeiter, Zutaten in Tagen, Kosten, Herstellung je Stück, Verkauf hier, Gewinn pro Woche, Amortisation.
- Routengewinn getrennt nach Ware und Schiffskosten (`routeEntry(s,betrag,kosten)`).
- Eigene Segel in Spielerfarbe (`SEGEL`, `plCol`, `shipCol`; Bild über `sailPic` eingefärbt, gezeichnete Rümpfe über `sailPal`). Einzelspiel Taubenblau (`S.col`), im Mehrspieler Farbwahl beim Eröffnen und Beitreten, jede Farbe nur einmal (`mpColor`). Ersetzt `MPCOL`.
- Händlerhäuser fahren gemischter (`rivKind`): mehr Holk, Ewer, Kraweel schon früh.

## 21.12.2026 · kz-30
- Warenbilder: `ico(g)` zeigt jetzt `img/waren/NN.webp` statt SVG (Wappen nutzt weiter `ICON`).
- Laufende Tiere aus `img/fauna` (`FA` und `faWalk` in city.js): in der Stadt Hund, Katze, Huhn, Hahn, Taube; draußen bei Höfen und Weiden Vieh, im Wald Wild (Bär nur ohne Schnee, Ren nur im Schnee). Kuh, Schaf und Schwein nutzen Vorder- und Rückansicht, alle anderen die gespiegelte Seitenansicht.
- sw.js: `waren` und `fauna` in `PIC`, beide wie Stadtbilder aus dem Offline-Speicher.

## 21.12.2026 · kz-29
- Neue Winterbilder eingebaut: `img/stadt/w/land` (8), `w/werk` (20), `w/haus` raeucherei/saege/werkstatt/ziegelei. `W3` in city.js, `PIC` in sw.js, `cityFace` nimmt für diese die Sommer-Regel.

## 21.12.2026 · kz-28
- Routenfenster: Haken „Übrige Ware mit Gewinn verkaufen“ mittig neben „+ Ware“, Felder Menge/Preis breiter.

## 21.12.2026 · kz-27
- Preise flacher (`price`, `PMIN`/`PAMP`/`PK`/`PNOT`): Herstellerstadt etwa 70 %, neutral 100 %, Bedarfsstadt etwa 140 %, leer bis gut 220 % des Grundpreises (vorher 3- bis 10-fache Spannen). Handel bringt spürbar weniger.
- Wichtigkeit der Waren `WICHT` (Gewicht in `supply`), Grundbedarf `GRUND` (Getreide, Fisch, Bier, Holz) zählt in jeder Stadt; Anzeige `wichtBox` unter Versorgung.
- Markt als Liste in Gruppen (`mList`, `mGroups`, Vorgaben `MGRP0`, eigene Gruppen in localStorage `kz-mgrp`), am PC zwei Spalten, Schiffswahl mit ◀ ▶, Filter Alle/An Bord/Günstig/★, Zeilen mit Ware an Bord dunkler. Hinweistext und Filter „Gewinn“ entfernt.
- Laderaum als Schiffsrumpf (`fass`, Bild `img/dinge/rumpf.webp`): rot Waffen und Mannschaft, orange Ware, dunkles Holz frei. „Stadt betreten“ im Pergament-Stil.
- Routen je Ware (`st.items` mit `a` kauf/verk/ein/aus, Menge `n`, Preisgrenze `p`, Reihenfolge = Vorrang), Halt `normal`/`werft`/`aus`, `rest` (übrige Ware mit Gewinn verkaufen), sinnlose Halte überspringen (`stopUseful`, `routeNext`, `doStopX`), Verwalter-Zielmenge blieb im Kontor (bis kz-72). Gemerkte Preise `kz-rpreis`, gespeicherte Routen `kz-routen`. Alte Routen fahren unverändert.

## 21.12.2026 · bk-156
- Bilder für Handelskrieg und Familie eingebaut: Kopfbilder `krieg_szene`/`hochzeit_szene` in `warBox`/`famBox`, Symbole `kriegsflagge`, `kriegsbrief`, `hochzeit`, `wiege` (Klassen `kzscene`, `kzico`). Kinder heißen nie wie der Ehepartner.

## 21.12.2026 · bk-155
- Handelskrieg und Familie haben in `img/dinge/` vier transparente Symbole (kriegsbrief, kriegsflagge, hochzeit, wiege) und zwei Kopfbilder (krieg_szene, hochzeit_szene). Alle sechs WebP stehen in `PIC` im Offline-Cache. Offen bleibt die Anzeige in `warBox` und `famBox` in `js/panels.js`.

## 21.12.2026 · bk-154
- Güte fremder Schiffe: Antippen sagt „aus Verbesserungen“ statt „aus Meisterwerken“ (`gradeInfo(...,npc)`). Prachtschiffe und Legenden auf der Karte mit Rumpfbild und Glanz nach Stufe (`fine` in `boat`).
- Handelskrieg (`S.war`, `warWhy`, `warStart`, `warDay`, `warEnd`, `warPeace`, Kaperer `warRaider` mit `p.war`): ab 1 Mio, du erklärst ihn bei Fehde oder Sympathie unter −30, das Haus erklärt ihn dir bei Fehde und Sympathie ab −85. Kapern seiner Schiffe ohne Flagge und Klage, Kriegspreise in seiner Heimat (+25 %/−20 %), Überfälle aufs Kontor. Punkte: Prise +4, versenkt +3, Kaperer +5, Blockade +0,3 am Tag, Lieblingswaren kaufen; Minus: verlorene Gefechte −4, Kontor geplündert −1. Ab +40 Friedensangebot (15 % Tribut, 2 Meisterbriefe, ein Jahr Vorrecht 10 %, bei Untergang 2 Schiffe günstig in der Werft), ab −25 Entschädigung 5 % (sonst Kontor weg), Freikauf `warPrice`, nach 360 Tagen erzwingt der Hansetag Frieden, dann 360 Tage Pause. Anzeige `warBox` unter Lage. Ehre h53.
- Ruf „Gefürchtet“ `S.fear` (0 bis 100, `fear`, `fearWord`, sinkt 0,03 am Tag): Kapern +4, Krieg +8, Flagge +1. Ab 40 Waffen 15 % billiger (`fearArm`) und Entern leichter (`fearBoard`), ab 60 meiden dich Piraten und kein Eldermann, ab 80 kein Bürgermeister, Wahlchance sinkt (`fearVote`). Anzeige `rufBox`.
- Erinnerungen `S.mem` (`remember`, `MEMK`, `ECHO`, `echoDay`): Kapern, Wahlen, Bündnisse, Blockaden, Stiftungen, Krieg, Klagen kommen nach einem Jahr oder später zurück (Witwe, Rächer „Der Sohn des Kapitäns“, Geschenke, Ehrungen).
- Familie `S.fam` (`wed`, `famDay`, `handOver`, `famBox`): Heirat ab Rang 5 mit Bündnis oder Sympathie 60 (Fest 2 % Vermögen), Haus bleibt Freund (Sympathie mindestens 40, kein Krieg). Bis 4 Kinder, mit 16 Kapitän (`c.kin`), mit 55 Übergabe an ein Kind ab 18 (3 Meisterbriefe, Ehre h55). Ehre h54 für die Heirat.

## 21.12.2026 · bk-150
- Güte fremder Schiffe wirkt wie bei eigenen: Tempo (`npcSpdF`, in `foeSpd`, `pirMove`, Händler `r.spd`, Gefecht), Rumpf (`npcTough` in `rstr`/`pstr`), Laderaum (`npcCapF` in `rivHold`). Güte im Feindfenster (`foeBox`) antippbar, Karte leuchtet ab 125, dunkler Schatten ab 85. Prisen behalten die Veredelungen.
- Prachtschiffe (Güte 140 bis 170, `makeFine`, `fineOk`): ab 500.000 Vermögen, höchstens 2 (`PRACHTMAX`), meist reiche Kauffahrer (1/20 der reichen, 1/120 der anderen, dann reich mit großem Verband), Piraten 1/150. Gerüchte in der Schenke. Ehre h51 „Prachtprise“.
- Legenden (Güte 175 bis 200, `spawnLegend`, `legendDay`, Zustand `S.leg`): ab 1,5 Mio, höchstens eine, etwa einmal im Jahr (1/150 am Tag, danach `LEGGAP` 300 bis 420 Tage Pause), 60 bis 120 Tage auf See, Tempo +12 % extra, doppelte Wachen, eigener Name (`LEGN`, Piraten `LEGP`), goldener Ring auf der Karte, Gerücht in der Schenke. Nur durch Entern zu gewinnen, versenkt ist sie verloren. Ehre h52 „Legende gekapert“.
- Reiche Häuser bessern ihre Schiffe nach (`rivUp`, `houseQ`, alle 30 Tage `houseUpDay`): ab 30.000 bis 400.000 Hausvermögen Güte 110 bis 135, nie Pracht.

## 21.12.2026 · bk-149
- Güte antippen (Werftangebot, Werft, Schiff): Fenster zeigt, woher die Punkte kommen, je Wert von der Werft oder aus Meisterwerken, und welche Werte gewöhnlich sind (`gradeParts`, `gradeInfo`, `infoBox`, Knopf `data-gi` in `gradeTag(g,src)`). Karriere-Aufgabe „Güte“ erklärt das.

## 21.12.2026 · bk-148
- Mehrere Expeditionen gleichzeitig (`S.exp.runs`, Anzeige `S.exp.sel`, Reiter `xRunTabs`): Rang Ratsältester 2, Bundesvogt 3, ab Herr der Ostsee 4. Alte Stände mit `exp.cur` werden in `xinit` umgezogen.
- Fremde Bauweisen: Lernen nur auf Auftrag („Lern das“), das Schiff bleibt 90 bis 120 Tage in der Werft (`s.work.w:"lern"`, `KINDS[k][12]`). Neubau 300 bis 540 Tage (`[14]`), nur Werftstufe 3, je Werft ein fremder Neubau, Meisterbriefe je Bau 1/2/5 (`[15]`, `foreignBriefs`).
- Lohnregel `lohn(pay,a)`: max(Grundlohn × F, Anteil × Rechenwert), Aufwand A1 bis A5 (`AUFWAND`), über 2 Mio zählt das Vermögen nur zu einem Viertel (`rechenwert`), kein Deckel. A4 1 Meisterbrief, A5 2 bis 3 (`lohnBriefe`). Gilt für Karriere (`carTier`, `CARTIER`, Briefe in `S.car.briefe`), Geschichten (`taleLohn`), Stadtgeschichte Stufe 3 (`arcPay`, 1 Meisterbrief), Ehrenaufgaben (je 1 Meisterbrief). Lieferaufträge: Warenwert ohne F (`o.ware`), höchstens einer je 30 Tage (`S.liefT`, `LIEFGAP`). Bitten ebenso (`b.ware`, `bitReward`).
- Ränge 8 bis 10: Herr der Ostsee, Fürst der Kaufleute, Erster der Hanse (1,5/3/6 Mio, Ansehen 85/90/95, Meisterbriefe 3/5/8 in `RANKS[i][3]`). Rangsold `RANKPAY`, Sundzoll je Rang 10 % billiger. Neue Ehren h45 bis h50. Werftstufe 4 und 5 mit Meisterbriefen (`YARDBRIEF`, `YARDMAX`).
- 15 Meisteraufträge `MA` (Ende von `logic.js`): Brett im Rathaus der Hansehauptstadt ab 1 Mio (`maBoard`), höchstens 2 (`MAMAX`), Wiederholung nach 180 Tagen +15 % schwerer, nach Scheitern 60 Tage Pause. Lohn `lohn(MAG,4)` plus 1 oder 2 Meisterbriefe. 7 mit Expedition (Haken `maXEnd`, `maArrive`), Festung `maFort`, Kopfgeld `maHunter`, Hansetag `maLaw`, Prachtschiff `maGive`. Laufende unter Lage (`maList`).
- Fehler: Versiegelte Briefe kommen nach Vermögen (täglich `unsealLetters`), Jahresbilanz verlangt +20 %, höchstens +max(100.000, 5 %), Text „Die Flotte des Königs“ sagt jetzt, dass der Lohn der Kaufpreis ist, Startbildschirm zeigt Geld und Hinweis erst nach der Wahl.
- Güte: Werftangebote, Händler, Piraten und Funde höchstens 130 % (`QMAX`, `rollQ`), mehr nur über das Meisterwerk mit Risiko. Werftangebote über 105 % steil teurer (`QPRICE`/`qPrem`: 110 % = 1,4-fach, 115 % = 3-fach, 130 % = 12-fach), manchmal mit Nachlass (`o.f`, `offerCost`/`offerWhy`), ab 125 % zusätzlich ein Meisterbrief (`QBRIEF`). Höchste Güte im Angebot nach Werftstufe (`YARDQ`, `yardQ`): Stufe 1 bis 115 %, 2 bis 120 %, 3 und 4 bis 125 %, voll ausgebaut bis 130 %. Belohnungsschiffe höchstens 160 % (`QREWARD`, Schwarze Armada jetzt 160 statt 200). Alte Stände: zu gute Angebote, Händler und Piraten werden auf 130 % gekappt, eigene Schiffe behalten ihre Güte.
- Neu: `werkzeug/aufgaben.js` schreibt das Aufgabenbuch aus dem Spielcode (Lohn bei drei Vermögen).

## 21.12.2026 · bk-147
- Neue Schiffsporträts, Gütestufen, animierte Aura und besondere Flotten auf der Karte. Szenen für Karriere, Stadtgeschichten, Geschichten und Großvorhaben, Werftbilder und Wracks. Keine Änderung der Spielwerte.

## 20.12.2026 · bk-146
- Test mit festem Zufall: `Math.random` bekommt im Test einen Startwert (Vorgabe 20261220, anders mit `SEED=…`), jeder Lauf ist gleich. Damit gefunden und behoben: Kontor-Test kaufte bei teurem Salz nur 10 statt 20 Fass (jetzt genug Geld und Ware), Expeditions-Test „fährt weiter“ scheiterte, wenn Korsaren die Flotte versenkten (zählt jetzt auch als unterwegs gewesen), Treibgut-Test scheiterte, wenn ein abgelaufener Fund zufällig wieder am selben Ort landete (prüft jetzt die alte Frist). 140 Startwerte geprüft. Der einmalige Ausfall beim Hansetag ließ sich in über 100 Läufen nicht nachstellen.
- Ideen in UEBERGABE.md: Handelskrieg gegen ein Handelshaus ab 1 Mio Vermögen, Anteile und Übernahme, Kartell, Söldner, Zollkrieg, Lösegeld, Gerüchte, Sturmflut, Heringszüge, Privilegien, Wrackbergung.

## 20.12.2026 · bk-145
- Preisaufzeichnung `S.ph` gestrichen (kannte auch Städte, in denen man nie war), alte Stände räumen sie in `defaults()` weg. Idee für später in UEBERGABE.md.

## 20.12.2026 · bk-144
- Sicherung: Einmal pro Woche fragt das Spiel, ob der Stand als Datei gespeichert werden soll (`saveFile`, `backupCheck`, gemerkt in localStorage `kz-datei`/`kz-frag`/`kz-erst`). Zurückholen: Einstellungen → Sicherung laden → Datei wählen. Dazu jeden Tag eine Kopie im Browser (IndexedDB `kenilzia`, Speicher `sich`, die letzten 7, `snapshot`/`snapList`/`snapBox`). Dateiname ohne Umlaute (`fileName`).
- Überseekarte: Zoomen mit zwei Fingern (`XPT`/`XPIN` in main.js).
- Großvorhaben mit Gefahren: etwa alle 40 Tage schlägt die Gegenseite zurück (`gvRisk`, je Gruppe anders, härter mit der Stufe `gvTier`): Überfälle auf Schiffe bis zum Untergang (`gvShipHit`), geplünderte oder abgebrannte Kontore, verdorbene Ladung, Kopfgeldjäger (`gvHunter`, `p.gvh`), Spitzel, Sabotage, Fieber. Scheitern kostet: Hanse und Zünfte 2 % der Schwelle und überall Ansehen, Piraten schicken „Gretes Rächer“, Übersee 1 %. Gefahr steht auf jeder Karte.
- Meisterbriefe: jedes Großvorhaben 1 bis 10 (Schwarze Armada 10), schwere Karriere-Aufgaben 1 bis 3 (u. a. Kutte im Nebel, Nebelschlund, Kriegsholk, Eldermann, Kein Versteck mehr, Prachtflotte, Bundesvogt), schwere Geschichten 1 bis 3 (`j` in `TALES`).
- 95 Tests (neuer Teil: Gefahren, Vertragsstrafe, Meisterbriefe).

## 20.12.2026 · bk-143
- Großvorhaben gestaffelt: 200.000 (Rabenflotte, Route eines Hauses, neu Heringskönig), 500.000 (Stadt zum Blühen, Blockade, Gold der Fieberküste), 1 Mio (Schwarzer Admiral, Silberflotte, Weiße Flecken, neu Tuchstraße), 1,5 Mio (Krone der See, Fall eines Hauses, bis zum fernsten Ort), 2 Mio (Hansebund, Kaufmannsrepublik, neu Bruderschaft, neu Messe der Welt), 5 Mio (neu Große Armada, Welt in einer Truhe, Bank der Hanse), 10 Mio (neu Schwarze Armada: 4 Festungen, 4 Flaggschiffe, Sperre vor der Heimat, monatliche Plünderung, Lohn 5 Mio, Kriegsholk Güte 200, Titel und zollfrei am Sund). Neue offene Gruppe „Die Zünfte“.
- Wegweiser (goldene Ringe um Zielstädte), Gewinnvorschau im Markt, Silberflotte auf der Karte markiert, Festungen heißen überall Festung und haben ein Burgbild.
- Bilder eingebaut: Siegel in der Ehrentafel, Gegenstände als Zeichen der Großvorhaben und der Rangkarte, Orte (Festung, Messezelte, Zollturm, Walfang, Fischerdorf, Kapelle) und Seezeichen (Robben, Vogelfelsen, Wale, Wrack, Tonne, Leuchtfeuer, Ruderboot) als Kartenschmuck.
- Chrome: Spielstand wird als dauerhaft angemeldet (`navigator.storage.persist`).

## 20.12.2026 · bk-142
- Vermögen statt Kasse: `worth()` zählt Schiffe, Kontore, Betriebe, Häuser, Waren und Waffen zum Marktwert, ein Kauf ändert das Vermögen kaum. Verkauf immer 30 % unter Marktwert (`SELLF`, `shipMarket`, `shipSale`). Geschichten mit Vermögensschwelle (`wealth`) prüfen jetzt das Vermögen statt der Kasse.
- Großvorhaben (`GV`): Hanse offen (200.000 Rabenflotte, 400.000 Stadt zum Blühen, 600.000 Schwarzer Admiral, 1 Mio Krone der See, 1,5 Mio Hansebund), Piraten geheim (Route eines Hauses, Blockade einer Stadt, Silberflotte, Fall eines Hauses), Übersee geheim (Gold der Fieberküste, Weiße Flecken, bis zum fernsten Ort, Kaufmannsrepublik). Lohn 40 bis 55 % der Schwelle plus Meisterbriefe, Ansehen, Schiff. Je Gruppe eins, Frist, nach Scheitern 120 Tage Pause.
- Informanten am Ecktisch der Heimat-Schenke (Einäugige Grete, Steuermann Okke) verraten geheime Vorhaben gegen Geld, sobald Vermögen und Rang reichen.
- Piratenverstecke nur noch, wenn eine Aufgabe sie braucht (`nestWant`, ab Rang Kaufmann), 1,5 bis 2 mal so stark wie das beste Schiff. Festungen der Großvorhaben 2,2 bis 4 mal stärker. Piraten auf See kommen auch ohne Versteck. Stadtbitte „Das Nest vor der Tür“ erst ab Rang 3.
- Hilfe ergänzt (Vermögen, Großvorhaben, Verstecke). README und CLAUDE.md nachgezogen.
- Werkzeug aufgeräumt: alte Ausschneide-Skripte, Kartenvorlagen und alle alten Prompt- und Entwurfsdateien gelöscht (stehen in der Git-Geschichte). Neue, vollständige Übergabe in `UEBERGABE.md`.
- 95 Tests.

## 20.12.2026 · bk-141
- Expeditionen schneller und nach Lage: `XSLOW` 2,4 (etwa 38 km am Tag), dazu Wind und Strömung je Zelle (`xwf`/`xwindInit`: offene See schneller, Küsten, Kalmen am Äquator und Gegenwind im Indischen Ozean langsamer). Gemessen mit drei Schiffen: Ulisbo etwa 6 Monate hin und zurück, Mayaküste 13, Goldküste etwa 1,5 Jahre, Indien (Kalikut) 1,8, Malak knapp 2 Jahre.
- Je weiter weg, desto mehr Ertrag (`xfar`): billigerer Einkauf, höhere Verkaufspreise daheim, mehr und wertvollere Raritäten. Reingewinn bei 100.000 Einsatz etwa: Ulisbo 23.000, Mayaküste 110.000, Goldküste 135.000, Kalikut 200.000, Malak 460.000.
- Ohne Sterne sieht die Flotte immer mindestens 20 km.
- Kapitänsfähigkeiten erklärt: „Was bringen die Sterne?“ in der Schenke und am Kapitän (`CHELP`/`capHelp`), Hilfe im Kontorbuch ergänzt.
- Gesamtprüfung (Bericht `werkzeug/PRUEFUNG-bk-141.md`, in bk-142 in `UEBERGABE.md` aufgegangen): Fehler behoben (fremde Händler zählten als eigene Ankünfte, Preisbuch-Mission nicht lösbar), Questtexte korrigiert (Kanonen statt Bomben, sechs Fähigkeiten, Bedienung, Ränge), Empfehlungen und Erweiterungsideen.
- Aufgeräumt: 335 ungenutzte Bilder (3,3 MB), 10 tote Funktionen, alte Deck-, Geh- und Winterbildlogik, zwei alte Übergabedateien. Preisbuch jetzt im Kontorbuch unter Karte.
- 94 Tests. Browser: alle 24 Städte in 12 Monaten ohne fehlende Bilder, alle Reiter und Gebäude bei 390 px ohne Fehler.

## 20.12.2026 · bk-140
- Expeditionen 5-mal langsamer (`XSLOW`, etwa 18 km am Tag): Ulisbo hin und zurück rund 7 Monate, Goldküste etwa 2½ Jahre, Indien 5 bis 6 Jahre. Mindestens 3 Monate (`XMINDAYS`). Ereignisse auf See je Tag seltener (`XEVT` 0,4), Fieber halbiert, Skorbut erst nach 120 Tagen ohne Landgang.
- Aufdecken kreisförmig entlang der Fahrspur (`S.exp.sight`) statt in Kästchen. Sichtweite = Weitsicht + Erkundung, je 1 Stern 50 km bis 5 Sterne 150 km, höchstens 300 km. Nur noch feine Küsten.
- Neue Kapitänsfähigkeit Erkundung (`CSK[5]`), lernt in unbekannten Gewässern, auch per Lehre. Alle Fähigkeiten können 0 Sterne haben (Weitsicht auf der Hauptkarte zählt mindestens wie 1 Stern).
- Laufende Expeditionen aus bk-138 fahren nach den neuen Karten weiter. Stände aus bk-139 (Kästchen-Nebel) werden übernommen.

## 20.12.2026 · bk-139
- Expeditionen neu auf echter Weltkarte: `js/welt.js` aus Natural Earth (gemeinfrei) über `werkzeug/welt.py` (braucht shapely, numpy). Ausschnitt 100° W bis 125° O, 45° S bis 75° N. Pazifik, Schwarzes Meer und Suez sind nicht erreichbar. Engen von Hand offen (Gibraltar, Dover, Bab al-Mandab, Hormus, Malakka, Sund).
- Nebel: alles grau ohne Küsten, bis die Flotte nah war (etwa 110 km genau, 320 km grob, mehr mit Weitsicht und bei Erkundungsfahrten). Bleibt für immer. Bekannt zu Beginn: Nordsee, Ostsee, Biskaya, grob Iberien und Island.
- 33 Orte mit verdrehten Namen (`XPL`), Waren, Raritäten, Wasser, Niederlassungen. Halte mit Einkaufsliste (Waren und Raritäten erst nach dem ersten Besuch bekannt) oder freie Wegpunkte auf dem Meer.
- Kapitän segelt selbst (A* über Wasserraster), Tempo wie Hauptkarte (`XKMDAY` = SPEED/1,2 ≈ 90 km am Tag). Donlon bis Lissabon-Ersatz etwa 21 Tage, Goldküste 78, Indien etwa 217 Tage einfach. Umkehr, wenn der Proviant nur noch für den Heimweg reicht, Wasser fassen an bekannten Orten unterwegs, Skorbut nach 90 Tagen ohne Landgang. Planung zeigt Umkehrgrenze als Kreis.
- Karte: Mercator, Ziehen, Mausrad, Knöpfe für Zoom, Heimat und Flotte. Fahrspuren der letzten Reisen.
- Alte Stände (bk-138): Gebiete werden auf Orte umgelegt, laufende Expedition kehrt sofort heim.
- Offen: Balancing der Preise und Prämien, Pinch-Zoom.

## 20.12.2026 · bk-138
- Schiffbau braucht Baustoffe (`shipMat`: Holz, Pech, Seile, Segeltuch). Erst aus eigenen Schiffen im Hafen und Kontor, Rest vom Markt mit 15 % Aufschlag (`matPlan`, `matTake`, `buildCost`, `buildWhy`). Fehlt es auf dem Markt, geht kein Neubau. Werftlohn `shipWage` = Preis ohne Baustoffe, Gesamtkosten ähnlich wie vorher. Umbau braucht Baustoffe für den zusätzlichen Laderaum (`umbauMat`).
- Häuser kaufen Baustoffe am Werftort, den Rest bringen ihre Händler (`hbStock`, Vorrang in `rival`). Bauzeit läuft erst, wenn alles da ist, nach 120 Tagen ohne Baustoffe geben sie auf.
- Expeditionen (`xStart`, `xDay`, `xEnd`): Überseekarte mit 11 Gebieten (`XREG`, `XLINK`), bereiste bleiben aufgedeckt (`S.exp.seen`/`visited`). Route aus bis zu 6 Zielen, vier Arten (Misch, Erkundung, Handel, Kapern), Reisekasse. Schiffe gesperrt (`s.away`, `s.work.w:"x"`). Essen und Bier je Mann und Tag (`XEAT`, `XSIP`), frisches Wasser an Rastorten, Ersatzsegel, Holz und Pech. Ereignisse: Sturm, Eis, Fieber, Korsaren mit Prisen, Flaute, Wracks, Schatzkarten, Schiffbrüchige, Meuterei. Handel in Übersee mit Reserve für die Heimfahrt (`xspare`), Raritäten (`S.exp.rare`, Verkauf `xSellRare`), Niederlassungen (`xPost`, alle 90 Tage Ertrag). Geheime Bauweisen je Gebiet (`XRARE`, 20 % je Prise, beim Kapern 30 %). Tagebuch je Reise, frühere Reisen im Rathaus. Anzeige im Rathaus Donlon und im Kontorbuch (Lage).
- Simuliert: 60 Reisen mit zwei unbewaffneten Schiffen und vollem Proviant, Ø 9–10 Monate, etwa jede vierte verliert ein Schiff. Mit halbem Proviant deutlich mehr Verluste. Balancing offen.
- 93 Tests, achtmal hintereinander grün. Browsertest 390 px ohne Fehler, keine geheimen Schiffsnamen in der Oberfläche vor dem Fund.

## 20.12.2026 · bk-137
- Schiffsverkehr: Handelshäuser betreiben eigene Flotten. Anfangs 20 Händler, nach einem Jahr 30, nach drei 45, nach fünf 60, langfristig bis 80 (`trafficGoal`). Jedes Haus strebt außerdem etwa die Hälfte deiner Flotte an (Geschick `HOUSESK`, Vermögen), höchstens 16 je Haus (`houseGoals`).
- Häuser bauen verlorene Schiffe nach (`houseBuild`, `S.hbuild`): kostet Geld, dauert die normale Bauzeit, belegt einen Werftplatz, nie in deiner Heimatstadt. Piraten versenken oder beschädigen Händler, beschädigte Verbände bessern im Hafen ganz aus (ohne Werftplatz).
- Werften mit Stufe 1 bis 3 (`S.ylv`, `yardLv`): so viele Neubauten gleichzeitig, deine und die der Häuser. Ausbau im Werftbereich (25.000 / 70.000 Taler, 60 / 120 Tage), reiche Häuser bauen ihre Heimatwerft selbst aus. Ganzer Geleitzug geht auf einmal in die Werft, Dauer nach Gesamtschaden (`repairConvoy`).
- Verbände unterschiedlich groß (Frachter fliehen im Gefecht, Wachen kämpfen), mehr Verkehr um wohlhabende Städte, Händler rechnen ein, was andere schon zum Ziel bringen. Gelegentlich reiche, schwer bewachte Kauffahrer (goldener Ring auf der Karte, Truhe beim Entern).
- Behoben: Händler mit zu wenig Mannschaft lagen dauerhaft im Hafen fest und handelten dort im Kreis. Flieht der Händler im Gefecht, zählt das nicht mehr als Sieg, nur weil eine Wache sank. Verfolgung und Gegnerfenster nutzen feste Kennungen statt Listenplätze.
- Gemessen: 6,5 Spieljahre in Node in 4,4 s, Desktop-Browser (headless) 60 Bilder/s mit 46 Händlern. Handy-Bildrate offen. 91 Tests.

## 20.12.2026 · bk-136
- Vergleichstest: Stadtanimationen laufen beim Ziehen, Zoomen und Verschieben per Tastatur weiter. Vier Zoomstufen, Kameratechnik und reduzierte Bewegung unverändert. Vergleich mit bk-135 auf dem Endgerät offen.
- Testfahrt zum Logbuch mit stabilem Ansehen im Bürgermeisteramt, damit eine Abwahl nicht zufällig den Zugangstest verändert. Spielregel unverändert.

## 20.12.2026 · bk-135
- Aufgabenliste liegt bei geöffnetem Fenster dahinter. Doppeltipp-Schnellreise im Zahnrad auf 20× oder 50× einstellbar, Standard 20×, pro Gerät gespeichert. 90 Tests inklusive beider Geschwindigkeiten.
- Rückmeldung: Performance und Zoom gut. Beim Bewegen Animationen weiterhin kurz pausieren. Später messen, ob durchlaufende Animationen flüssig bleiben.
- Für später: Anschluss der Stadtmauer an die Ecktürme schließen. Alte Lernmission P01 nach Entfernen des Preisreiters überarbeiten.
- Externe Prüfung und Projektübersicht damals in werkzeug/PRUEFUNG-bk-135.md (in bk-141 durch PRUEFUNG-bk-141.md ersetzt).

## 20.12.2026 · bk-134
- Stadt mit fester SVG-Fläche und CSS-Transformation, pausierten Animationen während der Bewegung und vier geräteabhängigen Zoomstufen. Kameratest 360/1920 px, 500 Bewegungen ohne ViewBox-Wechsel. FPS auf echten Geräten noch prüfen.
- Gerenderte Natursteinmauern und Rundtürme im Sommer und Winter. Freie Eckfelder, Werft und zusätzliche Wehrtürme eingerückt. Bisherige Tore bleiben. 32 alte Mauermotive und sechs ungenutzte Screenshots entfernt.
- Touch am Stadtbild, Namen oder Hafenpunkt: Doppeltipp 20×, Halten öffnet die Stadt ohne Fahrt. Einzelaktion nach 320 ms. Kleine Karte mobil und Kartensymbol allgemein entfernt. Aufgaben mobil kleiner, transparent und anfangs eingeklappt. Preisreiter entfernt. Waffen im Kontor sichtbar.
- Geldspenden wirken höchstens alle 90 Tage. Spenden, Stiftung, Hungerhilfe und Tresen zusammen höchstens +10 je Stadt. Kosten abhängig vom Vermögen. Gerüchte senken das Ansehen des reichsten nicht verbündeten Hauses und bremsen dessen Wachstum. Normale Fahrten erhöhen Weitsicht, Handel und Segeln erst nach jeweils 500 Ankünften um einen halben Stern. Lehrgänge separat.
- Meerenge bei Donlon mit Amtsprüfung, Rang allein reicht nicht. Fernreisen weiterhin nur Planung nach dem geheimen Fund. Schiffsporträts entsprechen dem Entwurf, Drehmodelle bleiben vereinfacht.
- 90 Tests. Keine neuen Häfen. Kein Endbalancing.

## 20.12.2026 · bk-133
- Sechs verborgene, eigenständige Schiffstypen mit unterschiedlichen Rümpfen, Segeln, Kapazitäten und Waffenplätzen. Freigestellte gemalte Porträts nach dem bisherigen Entwurf für Werft, Flotte und Stadthafen; jeweils 72 aus räumlicher Geometrie projizierte Ansichten auf der Seekarte und im Gefecht, auch im klassischen Kartenmodus. Keine Einzelbilder pro Winkel oder Sammlung im UI. 
- Bei einer gelungenen Kaperung mit Platz in der Flotte insgesamt höchstens 1 % Chance auf einen dieser Typen, gleichmäßig auf die Typen verteilt. Auch ohne aktive Reise möglich. Typ und Bauweise werden nur bei tatsächlichem Fund sichtbar; unbekannte Typen fehlen in der Werftliste.
- Vermessung in einer Werft mit dem eigenen erbeuteten Schiff im Hafen: 120.000 bis 600.000 Taler, je Typ 180–360 Tage. Danach ist die Bauweise in allen Werften bekannt; das vermessene Schiff bleibt während der Forschung verfügbar. Exotische Bauweisen brauchen vorher doppelte Reparaturzeit, danach normale. Neubau dauerhaft doppelte Bauzeit gegenüber der jeweils gewählten normalen Vergleichsbauweise. 
- Desktop-Browsertest zu bk-132: Hafen per Linksklick mit 1× angefahren; Stadt geöffnet, verschoben und verlassen. Automatisierte Steuerungstests bei 360/1920 px. Noch keine Messung der tatsächlichen Bildrate auf dem Endgerät.
- 88 Prüfungen: u. a. Fundwahrscheinlichkeit, Schiffskapazität, 72 Ansichten, Forschungsdauer, Reparaturzeit, Spielstand und Geheimhaltung der Werftliste. Als Nächstes: eigentliche Weltreise/Expeditionen. Keine neuen Häfen und kein Endbalancing.

## 20.12.2026 · bk-132
- Weltweit 42 Spieltage Mindestabstand zwischen neuen gewöhnlichen Treibgut-Funden, auch bei Gerüchten, Wracks, abgeworfener Ladung, Schätzen und beim Ortswechsel. Maximal zwei gewöhnliche und ein besonderer Nicht-Quest-Fund gleichzeitig. Questfunde einschließlich des Lernauftrags L44 sind ausgenommen. Der Cooldown bleibt im Spielstand erhalten.
- Sichtweite bei 2,5 Sternen Weitsicht: 115 statt rund 178 Karten-Einheiten für Schiffe, 54 statt 126 für Treibgut (ohne Glückspilz). Halbe Sterne wirken mit, Sichtkreise nutzen dieselben Radien. Bereits sichtbare Funde bleiben wie zuvor markiert.
- Doppelte Kameraaktualisierung in der Stadt pro Animationsbild entfernt. Automatisierte Steuerungstests für 360 und 1920 px weiterhin grün. Reale Bildrate noch offen: lokaler Browser konnte nicht gestartet werden.
- 86 Prüfungen bestanden. Vorhandene lokale Arbeiten an seltenen Schiffstypen separat gesichert; noch nicht veröffentlicht. Keine neuen Häfen oder Endbalancing.

## 20.12.2026 · bk-131
- Klick oder Tipp aufs Wasser startet direkt mit 1×. Hafenpunkte haben Vorrang bei überlappenden Schiffen. Rechtsklick und Halten bleiben Zeitraffer.
- Seekarte bis 6×, Mausrad normalisiert und Zoomtasten zentrieren auf der freien Fläche.
- Stadt bündelt Kamera und Mausabfragen pro Bild. Transparenzmasken und Mauerbilder werden wiederverwendet, weniger Bäume bewegen sich gleichzeitig.
- Steuerung bei 360 und 1920 Pixeln im automatisierten Test. Bildrate auf Endgeräten noch offen.

## 20.12.2026 · bk-130
- Zwei verdeckte Geschichten mit eigenen Etappen, Teillieferungen und fester Einmalzahlung in Karriere und freiem Spiel. Keine normalen Auftragsplätze belegt. Fortschritt und ausgeblendete Briefe bleiben gespeichert.
- Verborgene Reiseplanung mit Vergleich von Fahrtzeiten, Vorräten und Risiken. Nur Vorschau, noch keine Abfahrt. Keine unbekannten Inhalte in Hilfe, Statistik, Listen oder Vorschau verraten.
- Tests prüfen Freischaltung, Geldbewegung, Lagerbuchung, Ladefortschritt, Flottenprüfung und Erreichbarkeit auf dem echten Wasserraster. Weiterentwicklung und Balancing offen.

## 20.12.2026 · bk-129
- Stadtmauer als SVG auf dem 2:1-Raster mit graubeigem Naturstein, Torbögen, Zinnen, Rundtürmen und Winterauflagen. Stadtbild und Name öffnen die Stadt, Zielpunkt segelt. Beschrifteter Zugang aus dem Markt.
- Werft-Meisterwerke kosten 2.000 / 5.000 / 12.000 / 30.000 / 75.000 Taler pro Versuch. Nur Erfolge erhöhen die Preisstufe, je Schiff und Eigenschaft. Deck und Verbreiterung teilen sie. Alte Schiffe ohne mastery werden anhand vorhandener Punkte eingestuft, je vier angefangene Punkte ein Erfolg. Teurere Kanone, Bombarde, Langrohr und Donnerbüchse. Güteobergrenze bleibt 200.
- Alle 30 Tage höchstens ein Großauftrag im Heimatrathaus. Ab 200.000 / 500.000 / 1 Mio. Vermögen 500 / 1.000 / 1.500 Einheiten für 100.000 / 200.000 / 300.000 Taler Festlohn. Im Zielrathaus Teillieferungen aus Schiffen und Kontor, Restmenge gespeichert, Lohn einmal bei Abschluss. Frist 120 Tage ab Aushang.
- Tests für Preisstaffel, alte Schiffe, Teillieferung, Laden, Einmalzahlung und Maueranschlüsse. Endgültiges Balancing offen.

## 19.12.2026 · bk-128
- Betriebe im Kontor und in der Bauplatzliste bis Stufe 3 verdichten. Pro Stufe gelten Kosten, Bauzeit, Personal, Ertrag und Stadtlimit wie beim Neubau. Vorhandene Stufen arbeiten weiter. Verkauf entfernt eine fertige Stufe, Abriss den ganzen Standort. Alter Spielstand ohne lv gilt als Stufe 1.
- Vorschau für die drei Hausstufen, Betriebe, fünf Turmstufen und fünf Kontoransichten bei 300, 500, 1500, 3100 und 5100 Lagerplätzen. 24 Lagererweiterungen unverändert.
- Schiffsstufen anhand der bestehenden Güte ab 101, 125, 150 und 175. Wappen in Werft, Flotte und Hafen, Details an 3D-Modellen auf Karte und im Gefecht. Klassische Sprites unverändert.
- Tests für Ausbau, Speichern, Verkauf, Abriss und 72 Richtungen in allen fünf Schiffsstufen.

## 19.12.2026 · bk-127

- Stadtansicht: feste Giebelrichtung statt zufälliger Spiegelung, Korrekturen am Fußpunkt für Sommer- und Wintergebäude, Werkstätten und Wohnhäuser. Kräftige Ziegeltöne angeglichen. Straßenraster, Klickflächen und Kontorausbau bleiben unverändert.

## 19.12.2026 · bk-126

- Alle Stadtgeschichten sind auch ohne eigenes Kontor erreichbar. Im Rathaus Gemeindehaus stiften und Zunft mit realem Rohstoffverbrauch beauftragen. Keine Miete für öffentliche Wohnungen. Kurzstart auch bei laufendem Einstieg im Karrierebuch. Ereignisdialog, Kartenausschnitt mit abnehmender Unschärfe, eigene Falkenschäre für E1, Handels- und Heuervorteile aus Geschichten.
- Simulierte Fortschrittsprüfung für einen Weg durch alle 36 Geschichten. Keine vollständige Browserprüfung. Besondere Gegner, manche Folgen und Belohnungen sowie die Story-Bilder bleiben ausstehend.

## 19.12.2026 · bk-125

- Drehbare Schiffe auf Karte und im Gefecht. 72 aus räumlicher Geometrie gezeichnete Perspektiven je Modell, begrenzter Zwischenspeicher und weiche Kurswechsel. Alte Bilder über Kontorbuch → Karte wählbar. Fußgänger bremsen vor dem Wenden ab.

## 19.12.2026 · bk-124

- Jedes Rathaus hat drei zusammenhängende Aufgaben zu Lieferung, Vermietung und eigener Produktion. Mieter verändern Einwohnerzahl, Wochenbedarf und verfügbare Kräfte. Freie Kräfte erhöhen den lokalen Ausstoß bei guter Versorgung. Baumenü zeigt Auswirkungen, Stadtbild reagiert auf Belegung. Keine neuen Hafenindizes.

## 19.12.2026 · bk-123

- 32 Geschichten und E1–E4 unter Karriere → Geschichten. Etappen, Entscheidungen, Fristen, Teillieferungen, Passagiere, Suchkreise und Ereignisse. Erste spielbare Fassung mit vorhandenen Mechaniken: Standardgefechte und Zähler statt benannter Gegner, Zeitlimit statt sichtbarem Rennschiff, vereinfachte Sonderbelohnungen. Neue Storybilder und Expedition bleiben offen.

## 19.12.2026 · bk-122

- Optionaler Kurzstart im ersten Auftragsfenster ersetzt Kapitel 1 und 2 durch eine Salzlieferung. Lernhinweise im Tracker, Lieferungen mit Zielring, Abgabe in Lage oder Rathaus auch gemeinsam aus Schiffen und Kontor.


## 19.12.2026 · bk-121

- Verschleiß auf See inklusive Begleitschiffen 0,01 statt 0,03 Punkte pro Tag. Sturm und Eisflächen halbiert, Kollisionen und Kämpfe unverändert. Große Warnung bei höchstens 40 Prozent, einmal je Schadensphase, auch beim Laden. Optionale Reparaturaufgabe in der Übersicht, öffnet Schiff bzw. Werft, endet über 40 Prozent. Laufende Karriereaufgaben bleiben erhalten. Test für geladene Lieferaufträge.

## 19.12.2026 · bk-120

- „Geliefert wie bestellt“ zeigt Annahme oder Ware, Menge und Ziel. Zielort öffnet das Rathaus direkt. Lieferungen stehen oben mit Beständen je Schiff und Kontor, Hinweisen bei fehlender oder verteilter Ware und Verweisen auf andere Zielstädte. Abgaberegeln und Spielstände unverändert.

## 19.12.2026 · bk-119

- Freie Plätze füllt die älteste offene, sichtbare Aufgabe. × blendet direkt aus, ohne abzubrechen. Die Auswahl bleibt beim Laden erhalten. Im Karrierereiter lassen sich Aufgaben wieder einblenden, bei voller Übersicht gezielt auf Platz 3.

## 19.12.2026 · bk-118

- Korrektur der Aufgabenübersicht: zuerst die drei ältesten laufenden Aufgaben, bereits manuell angeheftete Aufgaben bleiben erhalten. Nach Abschluss oder Entfernen kein automatisches Nachrücken. Über „Aufgabe auswählen“ und die Karrierekarte frei gewordene Plätze selbst belegen. Entfernen beendet keine Aufgabe.

## 19.12.2026 · bk-117

- Auf See und in der Stadt zeigt die einklappbare Übersicht links oben bis zu drei aktive Karriereaufgaben samt nächstem offenen Ziel und Fortschritt. Antippen öffnet die Aufgabe. Unter Karriere lassen sich auch Vertiefungen anheften und lösen. Freie Plätze zeigen die neuesten Aufgaben, die vierte Anheftung ersetzt die älteste. Optionale Markierung am laufenden Auftrag, alte Spielstände bleiben lesbar.

## 19.12.2026 · bk-116

- Seekarte: Änderungen der Warenblasen müssen 800 ms bestehen. Kurze Ausschläge wie in Remen und Stockrost verschieben die Reihe nicht mehr. Bestehende Waren behalten ihre Reihenfolge. Nur Anzeige, keine Änderungen an Preisen oder Spielständen. Regressionstest für Flackern, Reihenfolge und dauerhafte Änderungen.

## 19.12.2026 · bk-115

- Konvoi als ein Eintrag mit Schiffsauswahl. Umladen nutzt alle anwesenden Mitglieder mit Einstandspreis. Trennung per Rückfrage. Kontorhandel pausiert im Kontor, Lager bis 5100.

- Routen arbeiten über den Verband. Ins Kontor entlädt alles, lädt nur aus Bestand mit Stücklimits und anteiligem Laderaum. Bei Überlauf hält die Route an, Rest bleibt an Bord.

- Finanzbericht unter Lage mit Monatsaufschlüsselung aus tatsächlichen Buchungen. Alte Summen bleiben erhalten. Wochenprognose ohne Handel am Geldbeutel.

- Steilere Preiskurve, Auftragsvergütung bei Annahme fest, höhere Pfandrisiken, Herkunft und Wahlfortschritt. Musik einmalig einen Schritt höher. Crew 0,1 Fass, Reparatur mit Wartezeit, weniger Verschleiß. Erfahrung pro Ankunft statt Handelsmenge.

- Städte: Bedarf an Arbeitskräften inkl. Schmiede und Miliz, Fischerei in jedem Hafen, Wohnplätze 5/12/28, Hausausbau am gleichen Platz, Abriss ohne Erstattung, 14 Tage Abstimmung ab 65 % Zufriedenheit. Hausunterhalt wöchentlich.

- Kontor am Kai mit Direktzugriff, eigene Bauplätze ausblendbar, kleine Wimpel, Seekarte und Ansehen. Wasservögel unterhalb der Schiffe, Bäume mit Abstand zu Nutzflächen. Kürzere Gehwege auf Pflaster mit mittiger Tiefensortierung.

- Stabilere Grenzen für Bedarf und Überangebot, konstanter Platz für Meldungen. Test bei 360 px mit Begleitschiff und Verwalter, danach Seekarte über die Flottenleiste gesetzt.

- Halbe Sterne sichtbar, Handelsbonus bis 6 %. Zusätzliche Buchungskategorien für Werft, Waffen, Bau, Kredite, Beute, Wahlen und Sonstiges.

- Auswahlfelder der Routen und Verwalter mit umbrechender Beschriftung. Vergütung der Stadtbitten bei Annahme eingefroren.

- Kontrolle mit 23 Salz und 28 Spieltagen Finanzbericht. Lager, Konvoiroute, Überlauf, Wohnraum, Ablehnung der Erweiterung und 500/1000 normale Ankünfte als Regressionstests. Neue Kostenprognose ist keine Zusage über künftige Auslastung.

- Vergütung einer angenommenen Stadtbitte im Test auch nach Vermögensänderung fest. Hinweis für F04 an Bürgerentscheid angepasst.

## Für die abschließende Balancing-Runde
- Schwere Waren müssen sich trotz ihres hohen Platzbedarfs stärker lohnen. Gewinn pro belegtem Laderaum mit leichten Waren auf vergleichbaren Strecken prüfen und die Handelsspanne entsprechend erhöhen. Noch offen.

## 19.12.2026 · Handelsfenster (bk-114)
- Bis 560 px breit, bei 360 px zwei Spalten. Vollständige Warennamen, bei Bedarf Umbruch. Dringende Nachfrage mit drei goldenen Pfeilen auf Dunkelrot statt Text in der Kachel. Hinweis oben bleibt.

## 19.12.2026 · Rangaufstiege, Treibgut und Stadtbitten (bk-113)
- Rangaufstieg einzeln nach mindestens 2 bis 8 Monaten pro Rang, zusätzlich zu Ansehen und Vermögen. Restzeit unter Lage. Alte Spielstände behalten ihren Rang, ab Krämer beginnt die Frist beim ersten Laden.
- Bei 80 % der normalen Funde bevorzugt geschützte Küsten abseits von Nachbarhafenrouten und laufenden Fahrten, Grundsicht 110 statt 28. Sichtungen im Logbuch und auf der Minikarte für 28 Spieltage nach letzter Sichtung, auf der Seekarte bis zur Bergung oder zum Ortswechsel nach 360 Tagen. Questfunde bleiben erhalten, alte Suchgebiete vorsichtshalber ebenfalls.
- Kontrast im Dunkelmodus für Stadtbitten, Jahreszeit-Aufgaben, Kontorbuch, Hinweise, Erfolge und Finanzzahlen korrigiert.

## 19.12.2026 · Aufgaben und Tempo (bk-112)
- Teilziele aller aktiven Karriereaufgaben mit Checkliste, Zähler und Sofortmeldung. Auch Stadtgebäude mit Infotext zählen. Erreichte Handlungsschritte sofort speichern. Bestandsziele beziehen sich weiter auf den aktuellen Bestand.
- Goldene Schriftrolle unter der Minikarte mit Haken und rotem Ausrufezeichen bei neuen Meldungen, 57 px.
- 50× ersetzt 20× in Spieltempo, Zeitraffer, Tasten, Standardtempo und Hilfetexten. Bisherige Einstellung 20× wird als 50× gelesen.

## 19.12.2026 · Markt und Musik (bk-111)
- Marktfelder bleiben beim Handeln gleich groß. Rückgabe und Rückkauf unter der Warenliste, getrennt vom Werftbefehl. Hinweis für L16 angepasst.
- Musik einmalig auf maximal 1 von 100 setzen. Stumm bleibt stumm. Anschließend frei in Einerschritten regelbar.
- Eisenkauf, Rückgabe und Verkauf bei 360 und 1366 px geprüft. Musikwert bleibt nach eigener Änderung und Neuladen erhalten.

## 19.12.2026 · Handel, Stadt und Gefecht (bk-110)
- Gesamte Übergabe damals in `werkzeug/UEBERGABE-bk-110.md` (in bk-141 entfernt, siehe Git-Geschichte).

- Stadtgrafiken beim Leerlauf vorladen, identische Motive teilen, erste Ansicht nach Dekodierung einblenden.

- Je Breitseite getrennte Reichweitenbögen. Gelb gestrichelt lädt nach, grün ist im Schussfeld. Treffer zeigen den tatsächlichen Rumpfverlust in Prozentpunkten.

- Marktfilter inkl. gespeicherter Favoriten. Erweiterte Gewinnkarte als Idee in vorschlaege.md.

- Sieben Waren angehängt, vorhandene Werkstattbilder aus G-NEU1 eingebunden, Kapitel 7 um eine freiwillige Lernaufgabe ergänzt. Grundwerte vorläufig, kein Endbalancing.

- Kamera am Bildschirmrand oder mit gedrücktem Mausrad verschieben, ◎ zurück zur automatischen Übersicht.

- Monatliche Zahlungsströme, Routenbuch, Betriebsdiagnose, Sammelbefehl und Kapitänslogbuch. Piratenberichte gibt es durch Ausguck oder Gespräche, kein automatisches Nachführen im Nebel.

- Kartenebenen, Kurswahl für mehrere Schiffe, Lagerübersicht, Finanzbericht, Routenbuch, Kapitänsprofil, Handbuch und zwei rotierende Wochenstände. Stadtbild folgt Ausbau und Versorgung.

- 63 Prüfungen, Marktfilter und Übersichten bei 360 px sowie Kamera mit Rand und Mitteltaste am PC geprüft. Stadtbilder kommen im installierten Spiel aus dem versionierten Cache. Neue Berichte beginnen ab dem Update.

## 19.12.2026 · Einstieg und Seegefechte (bk-109)
- Sechs Szenen mit den passenden vorhandenen Bildern. Weiter, zurück und überspringen bleiben erhalten.

- Nachladen für sämtliche Waffentypen und beide Seiten geprüft. Deckbelegung entscheidet über Feuerbereitschaft.

- Manuell und Auto getrennt. „Entern“ oder F merkt pro Schiff genau einen Enterversuch beim nächsten Rammstoß vor. Keine taktische Pause.

- Kursvorschau beim Ziehen, Zielmarkierung, Schussfelder, Kamera mit Zweifingergeste und Mausrad, Segelregler und größere Bedienflächen. Hilfe aktualisiert.
- Browser geprüft bei 360 × 740 und 1366 × 768. Regler, Zielwahl, Kurs, Nachladen und Enterbereitschaft getestet. Punkt 6 (Markt) noch offen.

## Auftrag (vom 19.12.2026, 0:26 Uhr)
1. Spiel ansehen (Code + kurz Browser). Kleine Fehler und klare Verbesserungen direkt einbauen, jede einzeln veröffentlichen. Große Vorschläge (sehr viele, mit fertigen Bild-Prompts) in `werkzeug/vorschlaege.md`, die besten 10 zeigen.
2. Karrieremodus nach `werkzeug/karriere-prompt.md` entwerfen → `werkzeug/karriere-entwurf.md`, Kapitel und erste Lernmissionen zeigen.
3. Erst nach OK einbauen: zuerst Lernmissionen, dann fortgeschrittene, jede Stufe einzeln veröffentlichen.
- Einfache Sachen selbst entscheiden und einbauen, nur große Umbauten auflisten.
- Die wiederkehrende Aufgabe „weiter“ ist gelöscht. Weiter geht es nur, wenn du es sagst.

## Entscheidungen von dir (19.12.2026, nachts)
- Top 10 aus `vorschlaege.md`: **Ja** zu 1 Handelshäuser als Gegenspieler, 2 drei neue Warenketten, 3 Messen, 4 Sundzoll/Schmuggel, 5 Seeschlacht mit mehreren Schiffen, 6 Hansetag, 9 Ehrentafel und Jahreschronik.
- 7 Neue Häfen: ja, aber sie **erscheinen nach und nach**: der erste nach 3 Spieljahren, dann nach weiteren 2, 1,5, 2, 1 und 3 Jahren (sechs Häfen).
- 8 Proviant und Moral: vielleicht später.
- 10 Preisbuch und Handelsberater: **Ja**, genau wie das Muster im Chat (Preisbuch mit Tabelle der zuletzt gesehenen Preise, Berater schlägt Fahrten vor).
- Karriere: „klingt erst mal okay“. Wünsche: **nicht zu viele stumpfe Missionen (bring A nach B)**, **3 Aufgaben gleichzeitig** (eingebaut).
- Die 10 Fragen sind beantwortet, siehe Teil 13 in `karriere-entwurf.md`. Kurz: Freies Spiel mit Startgeld-Wahl 2.000 (empfohlen) / 10.000 / 25.000; Karriere im laufenden Spiel zuschaltbar (Erfülltes ohne Taler, halbes Ansehen); Piraten in der Karriere erst ab der Übungsaufgabe in Kapitel 6; Mappe hält, bis man ablehnt; Lohn-Schiffe liegen im Heimathafen, Flotte nie voll dafür; Schatten freiwillig („Willst du auch die dunkle Seite lernen?“); 48 Pflicht + Vertiefung nebenbei; vorhandene Gesichter; Vater in der Seeschlacht gefallen, epische Vorgeschichte mit 20 Bildern.
- Später (nicht jetzt): Expeditionen in andere Welten, eigene Städte bauen.
- Spielstand zwischen Handy und PC: **kein Online-Speicher vorerst**, der kopierbare Spielstand-Code reicht (eingebaut).
- Mehrspieler zu zweit (gleiche oder verschiedene Familie, „nur gemeinsam“ oder „auch allein“): Gedanken und Technik in `werkzeug/mehrspieler.md`, noch nichts gebaut. **Entschieden:** erst das Spiel fertig, dann Koop und danach zwei Familien, über einen kostenlosen Server (Cloudflare), im eigenen Repo „kenilzia“ (siehe Abschnitt „Entscheidung“ dort).
- Neu (19.12. früh): Aufgaben nicht aufdrängen, sondern „!“ zum Annehmen; Aufgaben von verschiedenen Leuten; Handy/PC erkennen und Steuerung passend erklären, Grundsteuerung in den Einstellungen (alles eingebaut).
- Für spätere Nebenmissionen: In den Schenken sitzen zwielichtige Gestalten mit schmutzigen Aufträgen: viel Geld, hohes Risiko für das Ansehen, nie Pflicht.
- Am Ende, wenn alles fertig ist: Liste mit mindestens 30 neuen, anspruchsvollen Story-Missionen mit Bild-Prompts, dazu unvorhersehbare Pflicht-Ereignisse (z. B. ab 600.000 Talern: Entführung oder Todesfall, Schnitzeljagd mit Kartenstücken, die man sich in mehreren Schenken erarbeitet).

## Fertig
- [x] Repo geklont, Übergabe, CLAUDE.md, Auftrag gelesen
- [x] Wiederkehrende Aufgabe eingeplant
- [x] 1a Code gelesen (logic, panels, main, texts, state, Teile von city)
- [x] 1b Browser: Handy 360 px angesehen (Karte, Markt, Stadt, Rathaus, Werft, Kontorbuch)
- [x] Fix veröffentlicht: Übersichtskarte verdeckte in der Stadt das Blatt, Start-Hinweis lag unter der Übersichtskarte
- [x] Fix veröffentlicht: Rückmeldung bei Spende, Gerücht, Bestechung, Betriebsbau; Gerüchte-Pause zeigt Datum; Stadtgespräch erkennt Bürgermeister; Beschreibung 24 Häfen/30 Waren
- [x] Fix veröffentlicht: README-Bedienung auf aktuellen Stand (Markt sofort, keine Figur, Übersichtskarte, Tasten)
- [x] Fix veröffentlicht: Kurzanleitung im Spiel erklärt Rathaus, Schenke, Übersichtskarte
- [x] 1d `werkzeug/vorschlaege.md`: über 200 Ideen in 12 Gruppen, Top 10, fertige Bild-Prompts
- [x] 3a Karriere Stufe 1 veröffentlicht: Grundgerüst (career.js ohne DOM, carui.js), drei Aufgaben gleichzeitig, Banner, Reiter Karriere, Mappe im Rathaus Beckelü, goldene Hinweise, Ring um Zielstädte, Kapitel 1 und 2 (L01–L24), Test dazu (25/25), Browser-Check 360 px ohne Fehler
- [x] Antworten auf die 10 Fragen in den Entwurf eingearbeitet (Teil 13)
- [x] Spielstand-Code veröffentlicht: Einstellungen → „Handy und PC“: Code holen (kopieren, teilen, als Datei), Code einfügen (oder Datei wählen). Test prüft jetzt auch doppelte Namen über alle Skripte.
- [x] 3b Karriere Stufe 2 veröffentlicht: Kapitel 3–5 (L25–L48), neue Zähler, Wirtin, Schiffbaumeister, Kapitänin in der Schenke
- [x] `werkzeug/UEBERGABE-KI.md`: Übergabe mit Technik und TODO-Paketen
- [x] `werkzeug/mehrspieler.md`: Spielarten, Technik, Fahrplan, Entscheidungen
- [x] 3a+ Karriere Stufe 1b veröffentlicht: Aufgaben kommen nicht mehr ungefragt, nur ein „!“ am Banner, dort annehmen oder „Später“; Auftraggeber verschieden (Wessel, Marktfrau Gesche Wiebe, Stadtschreiber Jost Kerkhoff, Kontorschreiberin Grete Lüders, mit Gesichtern); Pflicht (6 je Kapitel) und Vertiefungen nebenbei ohne Platz; Mappe mit „Ablehnen“; Karriere im laufenden Spiel zuschalten (Einstellungen); Piraten in der Karriere erst ab Kapitel 6; Lohn-Schiffe im Heimathafen; Vorgeschichte (20 Seiten Text, Bilder später); Startgeld-Wahl 2.000/10.000/25.000; Steuerung je Gerät (Handy/PC erkannt) in Tipps und in den Einstellungen
- [x] Fix veröffentlicht: Karriere-Banner in der Stadt war unter der Übersichtskarte
- [x] Markt „Max“ ohne Deckel, echter Gesamtpreis, Stückzahl auf dem Knopf; Test: 3×10 kostet wie 30×1, wenig Lager = teurer einkaufen und mehr Erlös
- [x] 3c Kapitel 6 „Kanonen und Klingen“ (L49–L56, Übungspiraten) und Kapitel 7 „Bürger der Stadt“ (L57–L67) veröffentlicht
- [x] Wiederkehrende Aufgabe „weiter“ gelöscht (Wunsch: manuell)
- [x] `werkzeug/vorgeschichte.md`: Vorgeschichte „Der letzte Geleitzug“, 20 Seiten Text, 20 Bild-Prompts G01–G20
- [x] 2 `werkzeug/karriere-entwurf.md`: 22 Kapitel, 84 Lernmissionen, 115 fortgeschrittene, 30 Bitten, 12 Jahreszeit-, 16 Ehrenaufgaben, Mappe im Rathaus, Anzeige, Technik, Bild-Prompts K1–K3, 10 offene Fragen

## Offen (der Reihe nach)
**Genaue Reihenfolge mit Paketen: `werkzeug/UEBERGABE-KI.md` (auch für andere KIs).**
- [x] 3c/3d Kapitel 8–10 veröffentlicht: Werftkunst, Schatten im Hafen (freiwillig, Mette fragt), Rat und Würde, Lehrbrief, Lernteil überspringen
- [x] Markt am Handy kompakter: drei Waren je Zeile
- [x] Kapitel 11 „Bürgermeister von Beckelü“ veröffentlicht (F01–F10)
- [x] Kapitel 13 „Haus gegen Haus“ veröffentlicht
- [x] Entscheidungen mit zwei Knöpfen: Die volle Kasse (F08), Die Fälscher (F18), Fehde oder Frieden (F27/F28)
- [x] Kapitel 12 „Die Bernsteinküste“ veröffentlicht (F11–F20)
- [x] Quest-Idee Q1 „Der Vorstoß“ (mehrere Schiffe, schnelles Schiff vorschicken) in `vorschlaege.md`
- [x] Schiff aus der Stadtansicht herholen (unten wählen, ins Hafenwasser tippen); unter Piratenflagge kein Einlaufen, Türme feuern (`intruder`)
- [x] Tresen: Knöpfe immer aktiv, Grund als Meldung (`drinkWhy`), Ansehen 0,01/0,02/0,05, während Baurecht in Beckelü 0,3/0,7/2,5
- [x] Preisbuch und Handelsberater (Kontorbuch → Preise), Lernmission P01
- [x] 12 neue Ideen in `vorschlaege.md` (Abschnitt „Neue Ideen“)
- [x] Zwielichtige Aufträge in Schenken (Schmuggel, Verleumden, Versenken)
- [x] Kapitel 14 „Der Graue Abt“ (F31–F40)
- [ ] **Ganz am Ende: Belohnungen ausbalancieren** (Wunsch 19.12.): Spiel simulieren (Node-Skript, viele Jahre), dann Lohn an Vermögen/Gewinn koppeln, damit Missionen sich auch mit 500.000 Talern lohnen. Auch Lohn ohne Geld (Ansehen, Rechte, Schiffe, Meisterbriefe).
- [x] Ehrentafel (44 Ehren) und Jahreschronik mit Rückblick zum Jahreswechsel (Kontorbuch → Chronik)
- [x] Karriere Kapitel 15–21 und Kette 22 „Mettes Netz“ (F41–F115), die Karriere ist damit komplett
- [x] Wünsche 19.12. vormittags: weniger Reiter im Kontorbuch (Aufträge jetzt unter Lage, Einstellungen als ⚙), Tempo nur Pause/1×/5×/20× (neues 1× = altes 0,1×), Karriere-Zeichen („!“ oder Schriftrolle) neben dem Windpfeil ohne Text, Schiffe auf der Karte 30 % kleiner (`SHIPK`), Tipps der Aufgaben zum Aufklappen, Aufgaben im Kontorbuch als Kurzform (antippen für Details), „Zum Hafen hinaus“ nur noch als Kartensymbol unten rechts, Stadt-Knopf neben dem Stadtnamen im Markt, kein Popup bei Feuer, rotes „!“ an der Bedarfsblase bei dringendem Bedarf
- [x] Waren mit Gewicht (`BULK`, `fits`), feiner abgestuft (Schmuck 0,1 bis Eisen/Erz 2, Holz 1,6, Salz 1,2, Tuch 0,4), Gewichtskreis an jeder Ware, Füllstandsbalken an Schiff, Kontor und Flottenleiste (Waffen grau)
- [x] Heimatstadt im freien Spiel wählbar (`S.home`, `fresh(home)`), Karriere immer Beckelü; zweites Kontor in der Karriere (L81) nur in einer fernen Stadt (`KONFAR`)
- [x] Bitten der Städte, Jahreszeit- und Ehrenaufgaben aus dem Entwurf
- [x] Messen, Sundzoll und Schmuggel, Informanten, Werftpause, 20 Quests mit Aushängen, Deck mit Ausbau
- [x] Seeschlacht mit mehreren Schiffen samt Quest „Der Vorstoß“
- [x] Handelshäuser als Gegenspieler und Hansetag
- [ ] Freigegebene Neuerungen, je mit Lernaufgabe: Handelshäuser als Gegenspieler, Hansetag, neue Häfen nach Zeitplan (vorher fragen), Seeschlacht mit mehreren Schiffen samt Quest „Der Vorstoß“
- [ ] Story-Missionen S01–S32 und Ereignisse E1–E4 einbauen (Schnitzeljagd braucht `S.hunt`)
- [ ] Stadtgeschichten (je Stadt 3 Aufgaben), weitere Ideen 1–12 in `vorschlaege.md`
- [ ] Bilder einbauen, sobald sie da sind (Vorgeschichte zuerst)

- [x] 5 Liste mit 32 Story-Missionen und 4 Pflicht-Ereignissen samt Bild-Prompts (`werkzeug/story-missionen.md`), noch nicht eingebaut

## Notizen
- Hilfsskript zum Veröffentlichen: Test, Commit im Branch, Fast-Forward nach main, Push (im Scratchpad, bei Bedarf neu schreiben).
- Kleine Ideen für 1c: Startgeld 50.000 überspringt die ersten Ränge (nur als Vorschlag L1, nicht ändern); Kontorbuch zeigt am Tag 0 Kosten 0 und Hausierer (harmlos).
- Karriere ist freigegeben: Stufen im Branch `karriere` bauen, testen, dann per Fast-Forward nach main (veröffentlicht). Zähler: `ev(name,stadt,ware,n)` in logic.js, Bedienhandlungen `carUI(name)`.
- sw.js VERSION ist jetzt bk-108 (career.js, carui.js neu). Nur bei neuen Dateien erhöhen (Netz zuerst, sonst lädt die App jedes Mal alle Bilder neu).

## 19.12. Messen, Sundzoll, Informanten (bk-92)
- Messen: `FAIRS` (5 feste Termine, je 15 Tage, Verkauf +35 %, Ankündigung 30 Tage vorher, `fairDay`), Liste in Lage, Markierung „Messe“ im Markt. Lernaufgabe L48c.
- Sundzoll: Kreis `SUND` vor Kobenhavn, 4 % der Ladung (halb als Bürgermeister/Eldermann, Faktor `S.zoll` für Hansetag), Schmuggel je Schiff `s.smug` (Risiko 35 % minus Kapitän). In der Karriere erst ab L48b oder Piratenzeit.
- Informanten (Wunsch Kev): Namensschild auf der Karte antippen öffnet den Markt ohne Hinfahren (`labHits`). In besuchten Städten (`S.been`) Informant anheuern (`S.inf`, 5 Taler/Woche): meldet täglich Preise, Lager, Bedarf.
- Aufgaben-Kärtchen im Kontorbuch waren im Dunkelmodus unlesbar (helle Fläche, helle Schrift): behoben.

## 19.12. Werftpause auf Routen + lange Routen-Aufgaben (bk-93)
- Wunsch Kev: Route bessert nicht mehr sofort bei 55 % aus, sondern nach Einstellung `s.fixAt` (aus/40–90 %, Vorgabe 60) im Werfthafen (`fixPorts`: Heimat auf der Route, sonst Kontor-Häfen, sonst jeder Halt; unter 25 % überall). Schiff wartet als `s.work` w:"f" (10 % am Tag), dann `depart` zur nächsten Station. Kosten gegen `r.earn` (`r.fixC`).
- Runden: `lapStep` zählt Halte, `r.laps/last/best`, beste Runde je Städtezahl `S.lapBy`, `lapBest(n)`. Routen jetzt bis 16 Häfen.
- Aufgaben: L45b Werftpause (Kap 5), F99a Zehn Häfen (8000/Runde), F99b Die große Runde (15 Städte, 25000/Runde) in Kap 21. Zahlen beim Balancing prüfen.
- Kev will viele weitere, auch längere Quests: Ideen in vorschlaege.md sammeln.

## 19.12. Kapitäns-Regel + Quests (bk-94)
- Route nur mit Kapitän mit mind. 2 Sternen Handel (`routeWhy`, `ROUTESK`), Geleitzug nur mit Kapitän auf dem Führungsschiff (`convWhy`). Geht der Kapitän von Bord, hält die Route im nächsten Hafen an (`oldRoute`). Startkapitän im freien Spiel hat mind. 2,1 Handel.
- Quests: F40r „Nach dem Raubzug“ (Kap 14, Tinstett geplündert `CARON.raub`, 7 Waren `RAUB`), F70g „Geleitschutz“ (Kap 17, Verband Kampfkraft 400 + 800 Laderaum), F99c „Die Armada“ (Kap 21, 10 Schiffe in einem Verband).
- Als Nächstes (Wunsch Kev): Kampfkraft als Bild (Kanonen statt Bomben, Stufen 0–20), Autokampf mit Pech, Flucht, Prise versehentlich versenkt.

## 19.12. Kanonen statt Bomben, Schnellkampf mit Pech, Werftstadt wählbar (bk-95)
- Kampfkraft überall als Kanonen (`kLv`, `guns`), 0–20 Stufen in halben Kanonen. Verband: Log-Skala statt Durchschnitt (mehr Schiffe = stärker, aber abnehmend). Karte zeigt beim Kapern „Sieg x %“.
- Schnellkampf: Verlierer entkommt, wenn schneller; Sieg kann das schwächste Geleitschiff kosten; beim Entern kann die Prise abbrennen; Händler können entkommen.
- Route: Werftstadt wählbar (`s.fixT`), Preis je 10 % in der Auswahl (Heimat 0,6, Kontor 0,75, fremd 1,2, Werft am Ort 0,7).
- Geleitschutz-Quest jetzt „7 Kanonen und 800 Laderaum“.

## 19.12. Quests zweite Runde (bk-96)
- L30i Augen und Ohren (Kap 3, 3 Informanten), F30w Die Wettfahrt (Kap 13, Pelze Nishni→Beckelü in 40 Tagen, `lose:1`: zu spät = verloren, Wette 3000 weg), F30m Das Monopol (Kap 13, Wein in Kölle 20 Tage beherrschen, `S.mono`/`monoDay`, kostet Ansehen), F48s Der Spekulant (Pelze im Winter, `wintergewinn`), F48t Messegewinn (`messegewinn`), F86w Schiffbrüchige im Eis (Kap 19, Loot `cast`, Suchgebiet, heimbringen), F95b Blockade brechen (Kap 20, Pirat `p.block` liegt vor Dansk, `blockDay` leert die Stadt).
- „Spur des Abts“ gibt es schon (Kap 14, F31–F39). Brautfahrt abgelehnt.
- Waffen zeigen Stärke je Stück und Kampfkraft vorher → nachher in Kanonen.
- bk-97: Kanonen in zwei Reihen à 5 (passt in die Kacheln).

## 19.12. Bilder eingebaut (bk-108)
- Vorgeschichte G01–G20 (`img/geschichte`, `STORYPIC`), alle Quest-Bilder (`img/quests`, `QPICON`), Gesichter der Handelshäuser (`img/karriere/haus0..5`, `HOUSEPIC`), Figuren K1/K2 (`img/karriere/f0..f23`, Zuordnung `CARFK` in career.js), neue Waffen mit Lafette und leere Lafette (`w0..w7`, `leer`, `RAILPIC`).
- Noch nicht eingebaut, Bögen in `werkzeug/bildbogen/`: K3 Urkunden, F3 Siegel, B1 Orte, B2 Seezeichen, C2 (schräg, neu von oben nötig). Offene Prompts: `werkzeug/bilder-offen.md`.
- Schneiden nach Raster: `werkzeug/ausschneiden_raster.py`.

## 19.12. Handelshäuser und Hansetag
- Sechs Handelshäuser (`HOUSEX`) mit Heimatstadt und Lieblingswaren, Sympathie -100 bis 100 (`S.houses`). Wer ihre Lieblingswaren in ihrer Heimat billig aufkauft oder ihre Schiffe kapert, macht sie sauer. Geschenk (500, alle 30 Tage), Bündnis ab 60 (höchstens 2, ±5 % Preise in ihrer Heimat), Fehde ab -60 (±8 %, Kaperfahrer, Sabotage am Kontor, Sühne 3000).
- Hansetag alle zwei Jahre in Donlon: drei Gesetze stehen zur Wahl (halber Sundzoll, gemeinsame Flotte, Embargo, Kornpreis-Deckel). Stimmen: eigene Bürgermeisterstädte, Heimat verbündeter Häuser, Städte mit Ansehen ab 70. Eldermann darf einmal einen Punkt tauschen. Gesetze gelten zwei Jahre.
- Kontorbuch, Reiter Lage: Karten der Häuser und Kasten Hansetag. Gesichter der Häuser fehlen noch (Bilder F1, `HOUSEPIC`).
- Lernaufgaben F21h „Freund und Feind“ (Kap. 13) und F51h „Der Hansetag“ (Kap. 16).

## 19.12. Seeschlacht mit mehreren Schiffen und „Der Vorstoß“ (bk-107)
- Im Gefecht unten eine Schiffsleiste: eigene Schiffe antippen wählt sie (Zustand als Balken), Händler der Hanse werden mit angezeigt. Befehle für alle Begleiter: Folgen, Angriff, Schutz, Abdrehen.
- Sinkt das Flaggschiff, führt das nächste eigene Schiff weiter. Gesunkene Schiffe gehen auch bei Sieg verloren (Meldung).
- Schiffe können nicht mehr durcheinander fahren, sie schieben sich weg und bremsen. Rammen bei Berührung entert weiter.
- Quest F45v „Der Vorstoß“ (Kap. 12, Aushang in Kobenhavn): mit mindestens zwei Schiffen und Kapitän vorne zwei Händler gegen drei Seewölfe durchbringen. Endet, sobald alle Händler durch sind; Kopfgeld nur für versenkte Piraten; Bonus, wenn das schnellste Schiff zuerst trifft. Mit Verlust: in 10 Tagen neuer Versuch.

## 19.12. Neue Decks ohne Kanonen (bk-101)
- Elf Deckbilder `img/schiffe/deck/k0…k10.webp` aus D-DECK-A/B, `DECKK=true`, Rumpflinie neu gerechnet. Plätze gerade in einer Reihe, Größe nach Deckhöhe begrenzt, leere Plätze als Holzrahmen mit drei Sprossen (SVG), Waffen stehen auf dem Rahmen mit dunklem Umriss; immer genau eine Reihe je Seite ohne Überlappen, bei vielen Plätzen fast die ganze Schiffslänge, Bild `leer.webp` folgt mit D-WAFFEN oder D-SCHIENE.

## 19.12. Waffenplätze mit Ausbau, Waffen auf dem Deck, Spitznamen (bk-100)
- Plätze je Seite (Anfang bis höchstens): Ewer 0–1, Hulk 0–4, Schnigge 1–2, Kogge 0–5, Kaperjolle 3–5, Windläufer 2–6, Orlogkogge 6–8, Holk 2–10, Kraweel 4–12, Karacke 6–15, Kriegsholk 10–15 (`SLOTX`). Geschützdeck: je 10 Punkte +1 je Seite.
- Deck: Waffen sitzen direkt an der Bordwand, folgen der Rumpflinie (`DECKPROF`), keine Kringel mehr. Leere Plätze als silberne Schiene. Die alten Deckbilder haben noch gemalte Kanonen; neue Decks ohne Kanonen kommen (Prompts D-DECK-A/B, D-WAFFEN), dann `DECKK=true`, `RAILPIC=true`, `deckprofil.py` laufen lassen.
- Schiffe umbenennen: ✎ neben dem Namen im Schiffsblatt.
- Bilder: `werkzeug/bilder-anleitung.md` (Schritte, kostenlose Dienste), `werkzeug/chatgpt-uebergabe.md` (Text für den Chat-Anfang), Schneiden mit `werkzeug/ausschneiden_decks.py`.
- Alte Spielstände sind während der Entwicklung egal (Wunsch), neu anfangen ist in Ordnung.

## 19.12. Waffenplätze neu, alte Deckbilder, Quest-Bilder vorbereitet (bk-99)
- Waffenplätze je Seite: Ewer/Hulk 1+1, Schnigge 2+2, Kogge 3+3, Holk/Kaperjolle/Windläufer 6+6, Kraweel 10+10, Karacke/Orlogkogge 13+13, Kriegsholk 15+15. Höchstens 30 (SLOTCAP), auch mit Ausbau. Alte Spielstände: zu viele Waffen werden abgebaut und erstattet (slotFix).
- Deck zeigt wieder die alten gemalten Deckbilder (Wunsch), Liste DECKS in panels.js. Neue Deckbilder deck2…deck30: Prompts in bilder-prompts.md (D-DECK).
- Quest-Bilder: Zuordnung QPIC in carui.js, an mit QPICON=true. Prompts Q-SUND … Q-KOENIG in bilder-prompts.md Abschnitt 5.

## 19.12. Aushänge, fünf Quests, Deck mit Seiten (bk-98)
- Aushänge (Wunsch Kev): Vertiefungen ab Kapitel 2 starten nicht mehr von selbst. Höchstens 3 laufen (`CARSIDE`, Übungen aus Kap 1 zählen nicht), höchstens 3 Aushänge (`CARPOST`) in `S.car.post`. Ort je Person (`WHOT`, `PLACE`, eigene `post`/`place`), Meldung über Informant. Abholen im Gebäude (`carPosts`, `carPick`), Liste im Kontorbuch, 📜 auf der Karte. Tests: `CARAUTO=true` startet wie früher.
- Quests: F20e Das Erbe (Kap 12, Ware abgeben `give`, Kontor in Bire mit Zufallsinhalt 8k–120k, `endf`), F55h Hungerwinter (Kap 16, `S.hunger`, verkaufen oder spenden), F60v Der Verräter (Kap 17, `S.trait`, Hinweise in Schenken `traitClue`, `accuse`), F67p Die Pest im Hafen (Kap 18, `S.pest`, Quarantäne `s.pest`, `pestbruch`), F99k Flotte des Königs (Kap 21, 10 Schiffe ab 5 Kanonen und Güte 110, `kingOk`).
- Deck: `s.deck` je Platz eine Waffe, abwechselnd links/rechts, tauschen durch Antippen (`deckSwap`). Im Gefecht feuert jede Breitseite nur ihre Seite (Fremde halb/halb) – Gefechte dauern länger, beim Balancing prüfen. Rumpf jetzt per CSS gezeichnet, weil die Deck-Bilder fest eingemalte Kanonen haben.
- Test prüft jetzt auch doppelte `function`-Namen.
