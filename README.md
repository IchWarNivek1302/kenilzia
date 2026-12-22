# Kenilzia

Endloses Handelsspiel im Browser, zuerst für Handys gebaut. Nord- und Ostsee mit Flüssen, Lübeck als Karrierestadt und weiteren echten Hafenstädten (Stockholm, Kopenhagen, London, Köln …), 24 Häfen und 37 Waren mit Warenketten.

Vom Hausierer zum Bundesvogt: Handle zwischen den Häfen, eröffne Kontore, baue Betriebe, stelle einen Verwalter ein,
erfülle Aufträge der Stadträte, rüste Schiffe mit Kanonen und Mannschaft aus und stell dich den Piraten.
Jahreszeiten verändern Ernte und Bedarf, im Winter treibt im Norden Eis, Stürme ziehen über die See.

Neu in Version 2:
- Jede Stadt öffnet sich über die ganze Seite: ziehen zum Umschauen, Gebäude antippen öffnet es. Rathaus, Kirche, Markt, Kontor, Schenke, Badehaus, Pfandhaus, Schmiede, Werkstätten, Werft, Kai mit Schiffen. Leute, Tiere und Möwen beleben die Gassen.
- Bauen nur mit eigenem Kontor, eigenem Schiff im Hafen und genug Ansehen. Jedes Bauwerk steht auf einem festen Bauplatz, braucht Holz und Ziegel und wächst als Baustelle Tag für Tag.
- Wohnhäuser bringen Miete, Mannschaft kostet Heuer. Wer genug Ansehen hat, wird Bürgermeister und baut seine Stadt aus: Türme, neue Bauplätze, Feste.
- Aufträge holst du persönlich im Rathaus ab, auch Lieferungen in andere Städte, Kopfgelder auf Piraten mit Hinweisen und Angriffe auf Piratenverstecke.
- Piraten kommen erst später, sind etwa so stark wie du, plündern auch andere Händler und sind nur aus der Nähe zu sehen.
- Die Handelshäuser fahren mit eigenen Flotten, die mit der Zeit und mit deinem Erfolg wachsen. Verlorene Schiffe bauen sie in den Werften nach. Ab und zu kreuzt ein reicher, schwer bewachter Kauffahrer.
- Neue Schiffe brauchen Holz, Pech, Seile und Segeltuch. Was der Markt nicht hat, musst du herbringen.
- Spät im Spiel locken Expeditionen nach Übersee: Die Welt ist grau, bis eine Flotte dort war. Echte Küsten von Afrika, Amerika und Indien tauchen nach und nach auf. Wie weit man kommt, entscheidet der Proviant, also braucht man für lange Fahrten mehr Schiffe. In erkundeten Häfen kann man gezielt einkaufen lassen.
- Werften haben drei Stufen: so viele Schiffe können dort gleichzeitig gebaut werden. Ein ganzer Geleitzug kann zusammen ausgebessert werden.
- Seegefecht zum selbst Steuern: Wind, Breitseiten links und rechts, Entern. Schaden macht langsamer.
- 5 Grundschiffe in der Werft. Durch Umbau werden daraus größere, schnellere oder wehrhaftere Schiffe, jeweils mit einem Nachteil (insgesamt 11 Typen), 8 Waffen mit eigener Reichweite, Schaden, Nachladezeit und Gewicht, je ein Platz an Deck.
- Güte jedes Schiffs von 50 bis 200: je besser, desto mehr glänzt es. Seltene Prachtschiffe lassen sich kapern.
- Meisterwerk der Werft: Rezepte aus Waren, sechs Wagnisstufen. Misslingt es, sinkt die Güte, ein Meisterbrief aus schweren Aufträgen schützt davor.
- Geleitzüge, Piratenflagge, Überfälle auf Städte, drei Speicherplätze.
- Großvorhaben, freiwillig, gestaffelt nach Vermögen von 200.000 bis 10 Millionen: Festungen ausheben, eine arme Stadt groß machen, Warenketten der Zünfte, die Krone der See, bis zur Schwarzen Armada. Geheime Aufträge verraten nur die Informanten am Ecktisch der Heimat-Schenke: Piratenaufträge gegen Handelshäuser und Städte, die Krone der Bruderschaft oder Fahrten bis ans Ende der Weltkarte.
- Goldene Ringe auf der Karte zeigen Zielstädte laufender Aufgaben, der Markt zeigt den Gewinn vor dem Verkauf. Ehrentafel mit Siegeln, Kartenschmuck von Robben bis Zollturm.
- Vermögen zählt Besitz zum Marktwert, ein Kauf macht nicht ärmer. Wer verkauft, bekommt 30 % unter Marktwert.
- Piratenverstecke gibt es nur, wenn eine Aufgabe sie verlangt, und sie sind stark.

## Auf GitHub bringen
1. Auf github.com ein neues, leeres Repository `bernsteinkurs` anlegen (ohne README).
2. Im Projektordner ausführen, DEIN-NAME ersetzen:
   ```
   git init -b main
   git add .
   git commit -m "Erster Stand"
   git remote add origin https://github.com/DEIN-NAME/bernsteinkurs.git
   git push -u origin main
   ```
3. Im Repository unter Settings, Pages bei Source "GitHub Actions" wählen.
4. Unter Actions den Lauf "Testen und veröffentlichen" einmal neu starten. Danach liegt das Spiel auf https://DEIN-NAME.github.io/bernsteinkurs/

Mit kostenlosem GitHub-Konto braucht Pages ein öffentliches Repository.

## Weiterbauen
`claude` im Projektordner starten. `CLAUDE.md` erklärt die Regeln, `werkzeug/technik.md` die Einzelheiten.
- `npm start`: lokal spielen, zeigt auch die Adresse für das Handy im selben WLAN
- `npm test`: Spielregeln prüfen

Es wird nur Node gebraucht, keine Pakete.

## Pfandhaus und Kosten
- Schulden nimmst du nur gezielt im Pfandhaus auf. Ist die Kasse leer, bleiben die Löhne aus und Matrosen laufen davon.
- Im Pfandhaus vergibst du auch Kredite an Bürger. Zahlt einer nicht, pfändest du seine Ware oder stundest die Schuld.
- Laufende Kosten richten sich nach deinen Angestellten: Mannschaft, Lagerknechte, Arbeiter in den Betrieben.
- Neues Spiel: Geldanzeige oben links antippen (Kontorbuch), Reiter „Einstellungen“, ganz unten „Neues Spiel“.

## Als App installieren
Auf Android in Chrome die Spielseite öffnen, dann im Menü (drei Punkte) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen. Das Spiel startet dann ohne Browserleiste und läuft auch ohne Netz. Auf dem iPhone in Safari: Teilen, „Zum Home-Bildschirm“.

## Bedienung
- Stadtbild antippen: die Stadt öffnet sich. Gebäude antippen öffnet Markt, Kontor, Werft, Schenke, Rathaus und mehr. Ziehen zum Umschauen, Rad oder zwei Finger zum Zoomen, am PC auch Pfeiltasten oder W/A/S/D. Esc verlässt die Stadt.
- Roten Punkt einer Stadt antippen: das gewählte Schiff segelt hin. Lange drücken (Maus: Rechtsklick): hinsegeln im Zeitraffer.
- Aufs Meer tippen: ein fahrendes Schiff fährt sofort dorthin. Schiffe antippen wählt sie aus, auch die kleinen neben der Stadt. Fremde Schiffe antippen zeigt Ladung und Stärke.
- Übersichtskarte oben links: Schiff antippen wählt es, antippen segelt hin, lange drücken im Zeitraffer, ziehen verschiebt, Rad zoomt. Mit dem Griff am Rand lässt sie sich größer ziehen. Taste M zeigt die ganze Karte.
- Geldanzeige oben links (Taste B): Kontorbuch mit Lage, Besitz, Aufträgen, Chronik und Einstellungen
- Tempo: Schieber oben (Handy) oder Tasten 1, 2, 3, 4 (1×, 5×, 10×, 20×), F12 für 20×, Leertaste für Pause, Esc schließt
- Markt: Kaufen und Verkaufen geht sofort, solange ein eigenes Schiff im Hafen liegt oder ein Kontor da ist. Zurückgeben geht zum selben Preis, solange du mit demselben Schiff in der Stadt handelst. Dringend gesuchte Ware bringt mehr.
- Seegefecht: ⟲ ⟳ halten zum Steuern (Tasten A/D oder Pfeile), Feuer links oder rechts (Q/E, Leertaste beide Seiten), F entern, W/S Segel
