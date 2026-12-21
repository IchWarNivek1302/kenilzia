# Prompt für ChatGPT: Oberfläche im Stil um 1400 (Pergament, Schriftrollen, Siegel)

Zum Kopieren. Alles unter der Linie an ChatGPT geben.

---

Du arbeitest am Browserspiel **Kenilzia** (Repo `IchWarNivek1302/bernsteinkurs`, Seite auf GitHub Pages). Ein Handelsspiel an Nord- und Ostsee um das Jahr 1400: Koggen, Kontore, Hanse, Siegel, Zünfte. Zuerst fürs Handy gebaut (360 bis 430 px breit), läuft aber auch am PC.

**Problem:** Alle Fenster, Karten und Knöpfe sehen aus wie eine moderne App: weiße Flächen (im Dunkelmodus dunkelblaue), runde Ecken, knallroter Knopf. Das passt nicht ins 14. Jahrhundert. Alles, was sich öffnet oder Text zeigt, soll aussehen wie Pergament, Schriftrolle, Urkunde, Kontorbuch, Wachssiegel, Holz und Messing.

**Wichtig, Reihenfolge:**
1. Erst schauen: Lies `style.css`, `index.html`, `CLAUDE.md` und `UEBERGABE.md`. Öffne das Spiel bei 390 px Breite und schau dir die Bausteine unten an.
2. Dann **vorschlagen, nicht einbauen**: Zeig mir 2 bis 3 Stilrichtungen als Probebilder (z. B. A: helles Pergament mit dunkelbrauner Tinte, B: Kontorbuch mit Leder und Messingecken, C: Urkunde mit Wachssiegel). Für jede Richtung ein Bild, wie ein Dialog, eine Aufgabenkarte und ein Knopf aussehen würden, am Handy.
3. Ich wähle eine Richtung. Erst dann alle Bilder dafür machen und einbauen.

**Was gebraucht wird (alle Bausteine der Oberfläche):**

| Baustein | Wo im Spiel | Code |
|---|---|---|
| Großer Dialog | Spielstart, Neu anfangen, „Fertig!“-Meldungen | `#dlg`, `#fin` |
| Kleiner Frage-Dialog | Ja/Nein, „Lern das“, Güte-Erklärung | `#ask` |
| Begegnung auf See | Pirat, Händler, Versteck | `#enc` |
| Unteres Blatt (Sheet) | Stadt, Markt, Werft, Rathaus, Kontorbuch, wird von unten hochgezogen | `#sheet` |
| Karten im Blatt | Aufträge, Schiffe, Werftangebote, Großvorhaben, Meisteraufträge | `.card`, `.bit`, `.job`, `.kind`, `.biz` |
| Aufgabenkarten mit Gesicht | Karriere, Geschichten | `.carcard`, `.carmini` |
| Aufklapp-Zeilen | „Meisterwerk der Werft“, „Aushänge“ | `details`/`summary` |
| Hauptknopf | Annehmen, Bauen, Segeln (heute knallrot) | `button.go` |
| Normaler Knopf | alle anderen | `button` |
| Kleine Marken | Güte-Zahl, Schiffsstufe | `.grade` (normal, gut, prächtig, schlecht) |
| Fortschrittsbalken | Ziele, Rumpf, Ladung | `.bar`, `.cargoal` |
| Geldanzeige oben links | Taler, Wochenbilanz, Datum | `#hud`, `#purse` |
| Hinweis oben | kurze Meldungen | `#tip`, `#toast` |
| Leiste unten | Flotte, gewähltes Schiff | `#tbar` |

**Bilder, die gebraucht werden (alle als webp, mit Transparenz wo nötig):**
- **Pergament-Fläche** als Kachel, nahtlos wiederholbar, hell und ruhig, damit Text gut lesbar bleibt (2 Varianten: hell für Tag, dunkleres gealtertes für Nacht/Dunkelmodus).
- **Ränder als 9-Teile-Bild** (`border-image`): (a) Schriftrolle mit eingerollten Enden oben und unten für große Dialoge, (b) schlichter Pergamentrand mit leicht ausgefransten Kanten für Karten, (c) Urkundenrand mit feiner Zierlinie für wichtige Dinge (Meisteraufträge, Großvorhaben, Rang).
- **Wachssiegel** rot, grün, gold, schwarz (je 128 px), für Hauptknopf, Erfolg, Meisterbrief, Piraten.
- **Knöpfe**: Holz- oder Lederschild, normal und gedrückt, plus Hauptknopf mit Wachssiegel. Muss als 9-Teile-Bild dehnbar sein, mindestens 40 px hoch.
- **Kleine Marken** für Güte: Bronze (über 100), Silber (125), Gold (150), Prunk (175, leuchtend) und angelaufen (unter 100).
- **Fortschrittsbalken**: Tintenstrich oder Seil, leer und voll.
- **Blattkopf** fürs Sheet: Holzleiste oder Buchrücken mit Griff zum Hochziehen.
- **Geldanzeige**: kleines Holz- oder Messingschild.
- **Trennlinie**: Federstrich mit Schnörkel.

**Lesbarkeit geht vor Stimmung:**
- Nicht zu dunkel und nicht zu hell. Das normale Pergament ist ein warmes, helles Beige (nicht reinweiß, nicht vergilbt-dunkel). Die Schrift bleibt immer klar lesbar, auch bei Sonne am Handy.
- Nicht unübersichtlich: wenig Flecken, keine Risse oder Muster im Textbereich, Verzierungen nur am Rand. Lieber schlicht als überladen. Viele Karten untereinander müssen ruhig wirken.
- Eine schwarze oder sehr dunkle Rolle als Standard wäre falsch.

**Sonderrollen für besondere Dinge (sparsam, jeweils mit gutem Kontrast):**
- **Schwarze Rolle mit heller Schrift**: Piraten, Dunkle Ecke, geheime Großvorhaben.
- **Weiße Urkunde mit schwarzer Schrift und Goldrand**: Meisteraufträge, Ränge, Ehren, Meisterbriefe.
- **Rote Rolle mit hellem Text** (gedecktes Weinrot, kein Knallrot): Warnungen, Gefahr, Klagen, Fristen, die ablaufen.
- **Seekarten-Rolle** (Pergament mit feinen Kartenlinien am Rand): Expeditionen und Übersee.
- Gern weitere Vorschläge für Events, aber jede Sonderrolle braucht eine eigene, gut lesbare Schriftfarbe.

**Regeln, die nicht brechen dürfen:**
- Text muss gut lesbar bleiben: dunkle Tinte (etwa #2b1d0e) auf hellem Pergament, Kontrast mindestens 4,5 : 1. Keine Muster hinter dem Text, die unruhig sind.
- Alle Knöpfe mindestens 36 px hoch, besser 40. Bei 360 px Breite prüfen, nichts darf überlaufen.
- Dunkelmodus nicht vergessen (`light-dark()` in `:root`): dort gealtertes, dunkleres Pergament oder dunkles Leder mit heller Schrift.
- Schriften bleiben: Überschriften „Grenze Gotisch“, Text „Alegreya Sans“.
- Bilder klein halten (Kacheln unter 60 KB, Ränder unter 40 KB). Pfade relativ (`img/ui/...`). Neue Bilder in `sw.js` in `PIC` eintragen und `VERSION` erhöhen, Kopierschritt im Workflow prüfen.
- Nur CSS und Bilder ändern, keine Spiellogik. `npm test` muss weiter laufen.
- Nichts aus anderen Spielen nachmachen, eigener Stil.
- Nie die Namen der geheimen Schiffstypen in Bilder oder Texte schreiben.

**Ablauf am Ende:** eigener Branch, `npm test`, Bilder bei 390 px anschauen (Startdialog, Werft, Rathaus mit Meisteraufträgen, Güte-Fenster, Begegnung auf See, Kontorbuch), dann erst auf `main`.
