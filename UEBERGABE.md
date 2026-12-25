# Übergabe: Kenilzia (Stand kz-172, 25.12.2026)

**Ab jetzt wird nur noch im Repo `IchWarNivek1302/kenilzia` gearbeitet** (Spiel: https://ichwarnivek1302.github.io/kenilzia/). Das alte Repo `bernsteinkurs` wird nicht mehr gebraucht: nichts mehr dort bauen, nichts mehr von dort holen. Alle Änderungen direkt hier, `VERSION` in `sw.js` als `kz-N` erhöhen, direkt auf `main` pushen.

Diese Datei reicht, um mit einer neuen KI weiterzuarbeiten. Für eine KI ohne Repo-Zugriff gibt es die kürzere Fassung `UEBERGABE_ANDERE_KI.md`. Danach `CLAUDE.md` lesen (Regeln), Einzelheiten je Thema in `werkzeug/technik.md`. Mehrspieler: `werkzeug/mehrspieler.md`. Verlauf: `werkzeug/stand.md`. **Abschnitt 0 nennt das Neueste in Kürze, der Rest beschreibt den Stand kz-46. Alles dazwischen steht in `werkzeug/stand.md`.**

**Für ein neues Chatfenster** diesen Satz als erste Nachricht schicken:
> Wir arbeiten am Browserspiel Kenilzia im Repo IchWarNivek1302/kenilzia (nur dort, bernsteinkurs brauchen wir nicht mehr). Halte dich an `CLAUDE.md` und lies nur, was du für die Aufgabe brauchst. Heute will ich: …

## 0. Stand 25.12.2026 in Kürze
- **Neu seit kz-152**, Einzelheiten in `werkzeug/stand.md`: zerstörte Türme bleiben weg, dafür wenige und starke; Städte in vier Blickrichtungen wie auf der Karte; Stadtmauer baut die Stadtkasse, Spenden helfen; Verbindung und Tempo im Mehrspieler neu; Expeditionen mit selbst gesteuerten Korsaren und 3D-Schiffen fremder Bauweise.
- **Neue Quests:** Duell, dunkler Auftrag, Preiskampf, Räuberlager, Piratenflotte vor deiner Stadt, Geleit, Köder, Regatta, Nachtfahrt, Aufgaben für zwei.
- **Amtsgehalt** ab Rang 8 ist seit kz-172 halbiert (`RANKPAY` 150/300/500).
- **Ideen, noch nicht bestellt (nur auf Wunsch des Spielers bauen):** Anteile an Handelshäusern kaufen; Wettfahrt der Entdecker auf Expedition; Duell und Preiskampf auch im Handelskrieg zählen lassen.

## Stand 21.12.2026 in Kürze
- **Mehrspieler läuft übers Internet:** Koop (eine Kasse) und Zwei Familien (eigene Kassen, gemeinsame Welt). Vermittler auf Cloudflare (`werkzeug/cloudflare-worker.js`, fest eingetragen als `MPRELAY` in `js/net.js`), läuft dauerhaft, Spiel-Updates brauchen kein neues Hochladen dorthin.
- Mehrere Spielstände (Einzel, Koop, Zwei Familien) in `state.js`.
- Zuletzt: Bedienelemente selbst anordnen (`js/layout.js`), neues HUD (Tempo hochkant rechts), Karte aufgeräumt, Zollturm und Messen antippbar, Treibgut wächst mit dem Vermögen (`lootWorth`), Wissen über Städte nur mit Informant aktuell und nach 60 Tagen vergessen (`infoLive`, `knownOk`, `KNOWDAYS`), Informantenlohn in Stufen (`INFSTEP`), weniger Verschleiß (Sturm/Eis ÷10), weniger Verkehr und kleinere Konvois am Anfang (`trafficGoal`, `convMax`), vorsichtige Piraten von Anfang an (`p.shy`), Jahresrückblick-Fenster weg.
- kz-27: flachere Preise und Wichtigkeit der Waren, Markt als Liste in Gruppen (zwei Spalten am PC), Laderaum als Schiffsrumpf, Routen je Ware mit Kaufen/Verkaufen/Kontor, Menge, Preisgrenze, Vorrang und Hafen-Schalter.
- Quests sind seit kz-157 ausgedünnt: ähnliche zusammengelegt, Lieferaufgaben ersetzt, Stadtgeschichten mit eigenem Mittelteil.
- **Offen:** Kirche/Markt/Rathaus umfärben (macht ChatGPT), Mehrspieler: Gefecht gegen die andere Familie selbst steuern, Kurznachrichten und Zeichen auf der Karte.

## 1. Worum es geht
- **Kenilzia** ist ein endloses Handelsspiel im Browser, auf Deutsch, zuerst fürs Handy gebaut, als App installierbar. Früher hieß es Bernsteinkurs.
- Spiel: https://ichwarnivek1302.github.io/kenilzia/ · Repo: https://github.com/IchWarNivek1302/kenilzia
- Inhalt: Segelschiffe, 24 Häfen an Nord- und Ostsee (echte Städtenamen, Lübeck ist die Karrierestadt), 37 Waren mit Warenketten, Kontore, Betriebe, Wohnhäuser, Stiftungen, Bürgermeister und Eldermann, Hansetag mit Gesetzen, sechs Handelshäuser als Gegenspieler mit eigenen Flotten, Piraten, Seegefechte zum Selbststeuern (mit Geleitzug), Kapitäne mit sechs Fähigkeiten, Expeditionen nach Übersee auf echter Weltkarte mit Nebel, Karriere mit gut 200 Aufgaben in 22 Kapiteln, 32 Geschichten, Ehrentafel mit 44 Ehren, Jahreszeit-Aufgaben, Bitten der Städte, Messen, Sundzoll, Schmuggel und jetzt **Großvorhaben**.
- Ränge (Vermögen und Ansehen): Hausierer 0, Krämer 4.000, Händler 12.000, Kaufmann 35.000, Großkaufmann 90.000, Ratsherr 200.000, Ratsältester 400.000, Bundesvogt 800.000.
- **Eigenständig**: Name, Welt, Bilder und Texte sind selbst gemacht. Aus anderen Spielen nichts übernehmen, nur allgemeine Ideen. Echte Geografie ist erlaubt.

## 2. Arbeitsweise (bitte genau so)
- Antworten auf Deutsch, locker und kurz. Fehler offen sagen. Einfache Dinge selbst entscheiden, bei sehr großen Umbauten kurz fragen. Sagt der Spieler „mach alles“, am Stück bauen.
- Keine persönlichen Daten in Commits oder Anfragen nach außen.
- Vor jedem Commit `npm test`, dann direkt auf `main` pushen (Wunsch des Spielers). Push auf `main` testet und veröffentlicht über GitHub Pages (`.github/workflows/pages.yml`). Prüfen: `curl -s "https://api.github.com/repos/IchWarNivek1302/kenilzia/actions/runs?per_page=1"`.
- Nach jeder Änderung `VERSION` in `sw.js` erhöhen (die aktuelle steht dort). Neue Spieldateien auch in `FILES`/`PIC` in `sw.js` und in den Kopierschritt des Workflows.
- `werkzeug/stand.md` oben um einen Eintrag ergänzen.
- Wenig testen (Wunsch des Spielers): `npm test` und höchstens ein kurzer Playwright-Blick bei 390 px. Keine zusätzlichen Testsysteme bauen. Der Test nutzt festen Zufall (gleicher Ablauf bei jedem Lauf); mit `SEED=7 npm test` lässt sich ein anderer Ablauf prüfen. Nach dem Push die Actions prüfen: Meldet GitHub beim Veröffentlichen „try again later“, liegt es an GitHub, dann `gh run rerun <id> --failed`. Lokal: `python3 -m http.server 8765` im Projektordner.
- Oberfläche auf Deutsch, Knöpfe mindestens 36 px hoch, bei 360 px Breite prüfen. Texte für Handy und PC verschieden: `{{Handy|PC}}`.
- **Geheime Schiffstypen nie vor dem Fund nennen** (in Oberfläche und Texten): Sturmschwalbe, Eisenkrone, Sonnenfalke, Walrücken, Seegurke, Nachtrochen. In Aufgaben nur „ein Schiff fremder Bauweise“.
- Neue Häfen nur nach Rückfrage. Balancing ganz am Ende. Eigene Städte gibt es seit kz-40 (`js/eigen.js`), Bauorte nur in `SITES` ergänzen (hinten anhängen).

## 3. Technik in Kürze
- Kein Build, keine Pakete. Klassische Skripte mit gemeinsamem globalem Scope, Reihenfolge in `index.html`: world, welt, logic, state, icons, art, mapview, texts, controls, city, panels, battle, main, dazu linien, career, carui, deckprof. Zwei gleiche globale Namen brechen alles (der Test prüft das).
- `js/world.js`, `js/welt.js`, `js/logic.js`, `js/career.js` sind **ohne DOM**, der Test lädt sie mit `new Function`. Dort kein `$()`, `f()`, `toast()`.
- Spielstand `S` (Version `v:3`, Welt `world:2`) in localStorage `kenilzia`. Neue Felder in `defaults()` (logic.js) mit Vorgabewert. Waren, Städte, Schiffstypen, Waffen nur hinten anhängen.
- Ereignisse: `ev(name, stadt, ware, menge)` in logic.js füttert Karriere, Jahreszähler, Bitten und Großvorhaben. Neue Aufgabe braucht oft einen neuen `ev`-Aufruf.
- Meldungen: `say(text)` ins Logbuch und in die Glocke (Thema aus dem Text, `NREGEL` in `js/glocke.js`, bei neuen Texten prüfen), `finMsg(text)` zusätzlich als Fenster, außer bei Bau, Werft, Lager, Kapitänen (nur kurz oben). Geld: `postGold(quelle, betrag)`. Ansehen: `fame(stadt, d)`.
- Wer ohne Repo-Zugriff arbeitet (z. B. ChatGPT): diese Datei, `CLAUDE.md` und die betroffene Datei aus `js/` hineinkopieren lassen, Änderungen als vollständige Funktionen zurückgeben, damit sie sich leicht einsetzen lassen.

## 4. Was zuletzt geändert wurde
**bk-156**
- Bilder für Handelskrieg und Familie eingebaut: Kopfbilder `krieg_szene`/`hochzeit_szene` in `warBox`/`famBox`, Symbole `kriegsflagge`, `kriegsbrief`, `hochzeit`, `wiege` (Klassen `kzscene`, `kzico`). Kinder heißen nie wie der Ehepartner.

**bk-154**
- Güte fremder Schiffe: Antippen sagt „aus Verbesserungen“ statt „aus Meisterwerken“ (`gradeInfo(...,npc)`). Prachtschiffe und Legenden auf der Karte mit Rumpfbild und Glanz nach Stufe (`fine` in `boat`).
- Handelskrieg (`S.war`, `warWhy`, `warStart`, `warDay`, `warEnd`, `warPeace`, Kaperer `warRaider` mit `p.war`): ab 1 Mio, du erklärst ihn bei Fehde oder Sympathie unter −30, das Haus erklärt ihn dir bei Fehde und Sympathie ab −85. Kapern seiner Schiffe ohne Flagge und Klage, Kriegspreise in seiner Heimat (+25 %/−20 %), Überfälle aufs Kontor. Punkte: Prise +4, versenkt +3, Kaperer +5, Blockade +0,3 am Tag, Lieblingswaren kaufen; Minus: verlorene Gefechte −4, Kontor geplündert −1. Ab +40 Friedensangebot (15 % Tribut, 2 Meisterbriefe, ein Jahr Vorrecht 10 %, bei Untergang 2 Schiffe günstig in der Werft), ab −25 Entschädigung 5 % (sonst Kontor weg), Freikauf `warPrice`, nach 360 Tagen erzwingt der Hansetag Frieden, dann 360 Tage Pause. Anzeige `warBox` unter Lage. Ehre h53.
- Ruf „Gefürchtet“ `S.fear` (0 bis 100, `fear`, `fearWord`, sinkt 0,03 am Tag): Kapern +4, Krieg +8, Flagge +1. Ab 40 Waffen 15 % billiger (`fearArm`) und Entern leichter (`fearBoard`), ab 60 meiden dich Piraten und kein Eldermann, ab 80 kein Bürgermeister, Wahlchance sinkt (`fearVote`). Anzeige `rufBox`.
- Erinnerungen `S.mem` (`remember`, `MEMK`, `ECHO`, `echoDay`): Kapern, Wahlen, Bündnisse, Blockaden, Stiftungen, Krieg, Klagen kommen nach einem Jahr oder später zurück (Witwe, Rächer „Der Sohn des Kapitäns“, Geschenke, Ehrungen).
- Familie `S.fam` (`wed`, `famDay`, `handOver`, `famBox`): Heirat ab Rang 5 mit Bündnis oder Sympathie 60 (Fest 2 % Vermögen), Haus bleibt Freund (Sympathie mindestens 40, kein Krieg). Bis 4 Kinder, mit 16 Kapitän (`c.kin`), mit 55 Übergabe an ein Kind ab 18 (3 Meisterbriefe, Ehre h55). Ehre h54 für die Heirat.

**bk-150**
- Güte fremder Schiffe wirkt wie bei eigenen: Tempo (`npcSpdF`, in `foeSpd`, `pirMove`, Händler `r.spd`, Gefecht), Rumpf (`npcTough` in `rstr`/`pstr`), Laderaum (`npcCapF` in `rivHold`). Güte im Feindfenster (`foeBox`) antippbar, Karte leuchtet ab 125, dunkler Schatten ab 85. Prisen behalten die Veredelungen.
- Prachtschiffe (Güte 140 bis 170, `makeFine`, `fineOk`): ab 500.000 Vermögen, höchstens 2 (`PRACHTMAX`), meist reiche Kauffahrer (1/20 der reichen, 1/120 der anderen, dann reich mit großem Verband), Piraten 1/150. Gerüchte in der Schenke. Ehre h51 „Prachtprise“.
- Legenden (Güte 175 bis 200, `spawnLegend`, `legendDay`, Zustand `S.leg`): ab 1,5 Mio, höchstens eine, etwa einmal im Jahr (1/150 am Tag, danach `LEGGAP` 300 bis 420 Tage Pause), 60 bis 120 Tage auf See, Tempo +12 % extra, doppelte Wachen, eigener Name (`LEGN`, Piraten `LEGP`), goldener Ring auf der Karte, Gerücht in der Schenke. Nur durch Entern zu gewinnen, versenkt ist sie verloren. Ehre h52 „Legende gekapert“.
- Reiche Häuser bessern ihre Schiffe nach (`rivUp`, `houseQ`, alle 30 Tage `houseUpDay`): ab 30.000 bis 400.000 Hausvermögen Güte 110 bis 135, nie Pracht.

**bk-149**
- Güte antippen (Werftangebot, Werft, Schiff): Fenster zeigt, woher die Punkte kommen, je Wert von der Werft oder aus Meisterwerken, und welche Werte gewöhnlich sind (`gradeParts`, `gradeInfo`, `infoBox`, Knopf `data-gi` in `gradeTag(g,src)`). Karriere-Aufgabe „Güte“ erklärt das.

**bk-148**
- Mehrere Expeditionen gleichzeitig (`S.exp.runs`, Anzeige `S.exp.sel`, Reiter `xRunTabs`): Rang Ratsältester 2, Bundesvogt 3, ab Herr der Ostsee 4. Alte Stände mit `exp.cur` werden in `xinit` umgezogen.
- Fremde Bauweisen: Lernen nur auf Auftrag („Lern das“), das Schiff bleibt 90 bis 120 Tage in der Werft (`s.work.w:"lern"`, `KINDS[k][12]`). Neubau 300 bis 540 Tage (`[14]`), nur Werftstufe 3, je Werft ein fremder Neubau, Meisterbriefe je Bau 1/2/5 (`[15]`, `foreignBriefs`).
- Lohnregel `lohn(pay,a)`: max(Grundlohn × F, Anteil × Rechenwert), Aufwand A1 bis A5 (`AUFWAND`), über 2 Mio zählt das Vermögen nur zu einem Viertel (`rechenwert`), kein Deckel. A4 1 Meisterbrief, A5 2 bis 3 (`lohnBriefe`). Gilt für Karriere (`carTier`, `CARTIER`, Briefe in `S.car.briefe`), Geschichten (`taleLohn`), Stadtgeschichte Stufe 3 (`arcPay`, 1 Meisterbrief), Ehrenaufgaben (je 1 Meisterbrief). Lieferaufträge: Warenwert ohne F (`o.ware`), höchstens einer je 30 Tage (`S.liefT`, `LIEFGAP`). Bitten ebenso (`b.ware`, `bitReward`).
- Ränge 8 bis 10: Herr der Ostsee, Fürst der Kaufleute, Erster der Hanse (1,5/3/6 Mio, Ansehen 85/90/95, Meisterbriefe 3/5/8 in `RANKS[i][3]`). Rangsold `RANKPAY`, Sundzoll je Rang 10 % billiger. Neue Ehren h45 bis h50. Werftstufe 4 und 5 mit Meisterbriefen (`YARDBRIEF`, `YARDMAX`).
- 15 Meisteraufträge `MA` (Ende von `logic.js`): Brett im Rathaus der Hansehauptstadt ab 1 Mio (`maBoard`), höchstens 2 (`MAMAX`), Wiederholung nach 180 Tagen +15 % schwerer, nach Scheitern 60 Tage Pause. Lohn `lohn(MAG,4)` plus 1 oder 2 Meisterbriefe. 7 mit Expedition (Haken `maXEnd`, `maArrive`), Festung `maFort`, Kopfgeld `maHunter`, Hansetag `maLaw`, Prachtschiff `maGive`. Laufende unter Lage (`maList`).
- Fehler: Versiegelte Briefe kommen nach Vermögen (täglich `unsealLetters`), Jahresbilanz verlangt +20 %, höchstens +max(100.000, 5 %), Text „Die Flotte des Königs“ sagt jetzt, dass der Lohn der Kaufpreis ist, Startbildschirm zeigt Geld und Hinweis erst nach der Wahl.
- Güte: Werftangebote, Händler, Piraten und Funde höchstens 130 % (`QMAX`, `rollQ`), mehr nur über das Meisterwerk mit Risiko. Werftangebote über 105 % steil teurer (`QPRICE`/`qPrem`: 110 % = 1,4-fach, 115 % = 3-fach, 130 % = 12-fach), manchmal mit Nachlass (`o.f`, `offerCost`/`offerWhy`), ab 125 % zusätzlich ein Meisterbrief (`QBRIEF`). Höchste Güte im Angebot nach Werftstufe (`YARDQ`, `yardQ`): Stufe 1 bis 115 %, 2 bis 120 %, 3 und 4 bis 125 %, voll ausgebaut bis 130 %. Belohnungsschiffe höchstens 160 % (`QREWARD`, Schwarze Armada jetzt 160 statt 200). Alte Stände: zu gute Angebote, Händler und Piraten werden auf 130 % gekappt, eigene Schiffe behalten ihre Güte.
- Neu: `werkzeug/aufgaben.js` schreibt das Aufgabenbuch aus dem Spielcode (Lohn bei drei Vermögen).

**bk-147**
- Neue Schiffsporträts, Gütestufen mit Aura (125/150/175/200), besondere Flotten auf der Karte, Szenen für Karriere, Stadtgeschichten, Geschichten und Großvorhaben, Werftbilder (`img/g147/`), Wracks. Keine Änderung der Spielwerte.

**bk-146**
- Test mit festem Zufall (`SEED`), jeder Lauf gleich. Drei zufallsabhängige Tests repariert (Kontor, Expedition, Treibgut), 140 Startwerte geprüft. Der einmalige Ausfall beim Hansetag ließ sich nicht nachstellen; mit festem Zufall kann er nicht mehr zufällig kommen.
- Ideen gesammelt: Handelskrieg gegen ein Handelshaus (Wunsch des Spielers) und weitere, siehe Abschnitt 6.

**bk-145**
- Preisaufzeichnung `S.ph` gestrichen (kannte auch Städte, in denen man nie war).

**bk-144**
- Sicherung: wöchentliche Erinnerung „Datei speichern“, Laden über Einstellungen → Sicherung laden; dazu jeden Tag eine Kopie im Browser (die letzten 7, „Kopien im Browser“).
- Zwei-Finger-Zoom auf der Überseekarte.
- Großvorhaben mit Gefahren und Strafen beim Scheitern (`gvRisk`, `gvHunter`, `gvEnd`), Meisterbriefe 1 bis 10 je Großvorhaben, dazu in schweren Karriere-Aufgaben und Geschichten.

**bk-141**
- Expeditionen: Tempo nach Wind und Strömung je Gegend, Elmina etwa 1,5 Jahre, Indien höchstens 2 Jahre. Je weiter weg, desto mehr Ertrag (`xfar`). Ohne Sterne sieht die Flotte immer mindestens 20 km.
- Kapitänsfähigkeiten erklärt („Was bringen die Sterne?“ in Schenke und Kapitänsblatt, Hilfe im Kontorbuch).
- Gesamtprüfung: Fehler „fremde Händler zählten als eigene Ankunft“ behoben (schenkte Quests und Geld), Preisbuch-Mission wieder lösbar (Preisbuch im Kontorbuch unter Karte). Questtexte korrigiert (Kanonen statt Bomben, sechs Fähigkeiten, Doppeltipp, Rang braucht Zeit).
- Aufgeräumt: 335 ungenutzte Bilder, tote Funktionen.

**bk-142**
- **Vermögen statt Kasse**: `worth()` zählt Schiffe, Kontore, Betriebe, Häuser, Waren und Waffen zum Marktwert. Wer ein Schiff kauft, wird nicht ärmer. Ränge, Ehren, Geschichten mit Schwelle und Großvorhaben hängen am Vermögen. `S.gold` nur noch für „kann ich das bezahlen“.
- **Verkauf immer 30 % unter Marktwert** (`SELLF` 0,7): Schiffe, Waffen, Betriebe, Häuser.
- **Großvorhaben** (Kontorbuch → Lage), je Gruppe eines zur Zeit, mit Frist, nach Scheitern 120 Tage Pause:
  - Hanse (offen): 200.000 „Die Rabenflotte“ (2 Festungen, 8 Siege, Geleitzug 3), 400.000 „Eine Stadt zum Blühen bringen“ (kleine Stadt mit Kontor, Betrieben, Häusern, Stiftungen, +30 % Einwohner, Ansehen 70), 600.000 „Der Schwarze Admiral“ (3 Festungen, 15 Siege, Türme, Geleitzug 6), 1 Mio „Die Krone der See“ (Zitadelle, 3 Bürgermeister, Ansehen in 12 Städten, 4.000 Fass, 7 Kontore; Lohn mit Kriegsholk), 1,5 Mio „Der Hansebund“ (Eldermann, 5 Bürgermeister, 3 Gesetze, Ansehen in 15 Städten).
  - Piraten (geheim, Kapitän mit 3 Sternen Piraterie nötig): 200.000 „Die Route von …“ (6 Schiffe des reichsten Hauses), 400.000 „Blockade von …“ (8 Händler von oder nach einer Stadt), 600.000 „Die Silberflotte“ (reicher Kauffahrer mit doppelter Wache und 60.000 Talern, entern, versenkt ist sie verloren), 1 Mio „Der Fall von …“ (Haus um die Hälfte ärmer machen).
  - Übersee (geheim, Expeditionen nötig): 600.000 „Das Gold der Fieberküste“ (40 Gold oder Elfenbein), 1 Mio „Weiße Flecken“ (4 neue Orte, 3.000 km Unbekanntes), 1 Mio „Bis nach …“ (fernster Ort mit Raritäten, hin und zurück), 1,5 Mio „Die Kaufmannsrepublik“ (4 Niederlassungen, 300.000 Taler Raritäten, Schiff fremder Bauweise).
  - Lohn 40 bis 55 % der Schwelle, dazu Meisterbriefe und Ansehen.
- **Informanten am Ecktisch** der Schenke in der Heimatstadt: Einäugige Grete (Piraten) und Steuermann Okke (Übersee). Sie verraten das nächste geheime Vorhaben gegen Geld, sobald Vermögen und Rang reichen. Ist man reich genug, ruft eine Meldung in die Schenke.
- **Piratenverstecke nur für Aufgaben** (Karriere, Bitten, Geschichten, ab Rang Kaufmann) und stärker (seit kz-43 etwa 4,4 mal das beste Schiff, gedacht für vier bis fünf Schiffe, doppelte Beute). Festungen der Großvorhaben 2,2 bis 5 mal ein kleines Versteck. Piraten auf See gibt es weiter, auch ohne Versteck.
- Hilfe, README, CLAUDE.md ergänzt. `werkzeug/` aufgeräumt: alte Ausschneide-Skripte, Kartenvorlagen, alle alten Prompt-, Entwurfs- und Übergabedateien gelöscht (in der Git-Geschichte).

**bk-143**
- Großvorhaben in Stufen nach Vermögen, alle freiwillig (Übersicht in `werkzeug/stand.md`): 200.000, 500.000, 1, 1,5, 2, 5 Millionen und bei 10 Millionen „Die Schwarze Armada“ (4 Festungen, 4 Flaggschiffe, Sperre vor der Heimat, jeden Monat Plünderung, Getreide für hungernde Städte, Geleitzug 15, Ansehen 80 in 20 Städten; Lohn 5 Mio, Kriegsholk Güte 200, Titel „Herr der See“, zollfrei am Sund). Neue offene Gruppe „Die Zünfte“ (Heringskönig, Tuchstraße, Messe der Welt, Bank der Hanse). Neue geheime: „Die Bruderschaft“ (Piratenkönig), „Die Welt in einer Truhe“.
- Wegweiser-Ringe um Zielstädte, Gewinnvorschau im Markt, Silberflotte markiert, Festungen mit Burgbild.
- Bilder aus den Bögen eingebaut: Siegel, Gegenstände, Orte, Seezeichen als Kartenschmuck.
- Chrome meldet den Spielstand als dauerhaft an (Browser löscht ihn dann nicht beim Aufräumen).

## 5. Was noch zu tun ist (Reihenfolge nach Nutzen)
1. **Bilder (Rest)**: Winterbild für `kontor_gold`, Galionsfiguren, Silberflotte, Armada-Flaggschiffe und Seegefecht von oben sind fertig.
2. **Handelskrieg** ist gebaut (bk-154). Später vielleicht: Seiten wählende Häuser, Stimmenkauf am Hansetag, Speicher anzünden. Sicherung online (privates Gist) weiter offen.
3. **Wegweiser in der Stadt**: das Gebäude einer Aufgabe kurz leuchten lassen (auf der Karte gibt es die Ringe schon).
4. **Weitere Großvorhaben** und Ideen aus Abschnitt 6, nur wenn der Spieler sie bestellt (ausdrücklich für später aufgehoben).
5. **Zwei-Finger-Zoom der Überseekarte** am echten Handy prüfen (in bk-144 gebaut, nur ohne Finger getestet).
6. **Bilder optional**: Seegefecht streng von oben, weitere Stadtgebäude mit Winterfassung, Galionsfiguren, Tiere auf der Karte.
7. **Handy-Messung**: Bildrate in großer Winterstadt und mit 60+ Händlern auf einem Mittelklasse-Handy.
8. **Neue Häfen** nach Zeitplan (nur nach Rückfrage).
9. **Eigene Städte**: gebaut in kz-40. Offen: Balancing nach echtem Spielen.
10. **Mehrspieler** (später): erst Koop (eine Familie), dann zwei Familien. Plan: kostenloser Vermittler (z. B. Cloudflare Worker mit Durable Object und WebSocket), erst ein Gastgeber rechnet die Welt, später der Server. Eigenes Repo als Klon, Bernsteinkurs bleibt Einzelspieler. Neue Knöpfe so bauen, dass jeder genau eine Logik-Funktion mit einfachen Werten aufruft.
11. **Ganz am Ende Balancing**: Startgeld je Schwierigkeit, Piraten erst ab Krämer, Miete der Häuser, Kontor-Preis, Verwalter-Menge, Lohn der Aufgaben im Verhältnis zum Vermögen, Großvorhaben (Lohn, Stärke der Festungen, Fristen), Expeditionen gegen normalen Handel, Jahreszeit-Aufgaben, Bürgermeistergehalt. Vorher ein Node-Skript, das viele Jahre mit einfachen Regeln spielt und Vermögen, Rang und Gewinn je Monat aufschreibt.
    - Aus einem echten Stand (kz-102, Vermögen 200.000 bis 300.000): In 14 Tagen kamen 60.000 aus „Friedensjahr“ (seit kz-103 nur 20 %), dazu Treibgut für 19.900 und 33.400 Taler (`LOOTV`, ein Fund ist rund ein Zehntel des Vermögens). Großauftrag 500 Getreide für 100.000 Taler, Einkauf etwa 6.000 (`grandOrder`). Normaler Handel bringt dort 5.000 bis 8.000 im Monat.

## 6. Ideen für später
**Langfristige Wünsche des Spielers (22.12.2026), noch nicht beauftragt, vorher fragen:**
- **Mehr Schiffe:** neue Schiffstypen aus Europa (eigene, in der Werft oder durch Umbau) und weitere fremde Bauweisen, die man nur auf Expeditionen findet. Technik: `KINDS` nur hinten anhängen, dazu `SLOTX`, `UMBAU`, Bilder für Werft, Karte, Hafen, Deck; fremde Bauweisen hängen am Ort (`XPL[i][8]`) und werden nie vor dem Fund genannt.
- **Landhandel und Land-Expeditionen** (irgendwann, Zukunft): Handel über Land und Reisen ins Binnenland neben der Seefahrt.

**Mehr Großvorhaben** (vom Spieler ausdrücklich für später aufgehoben, Stand bk-144)
- Hanse: „Die große Hungersnot“ (Getreide an fünf hungernde Städte in einem Winter), „Die Leuchtfeuerkette“ (Türme in sechs Küstenstädten), „Die Pest eindämmen“ (Quarantäne und Kräuter liefern), „Die Flussfahrt“ (Köln und Bremen über Jahre mit Baustoffen beliefern, danach fahren größere Schiffe den Fluss hinauf).
- Piraten: „Der Kaperbrief“ (eine Stadt im Streit erlaubt das Kapern der Schiffe einer anderen, dann ohne Klage), „Hehlerware“ (Beute in einem bestimmten Hafen unter der Hand verkaufen), „Der Gefangenenaustausch“, „Der Verräter im Rat“ (Grete will, dass du einen Ratsherrn erpresst).
- Übersee: „Die Gesandtschaft“ (einen Gesandten zum fernsten Ort und zurück bringen, er darf nicht sterben), „Der Botaniker“ (Pflanzen lebend heimbringen, brauchen Wasser), „Die verschollene Expedition“ (Wrack im Nebel finden, Gegend nur ungefähr), „Kartenrennen“ gegen die Entdecker eines Handelshauses.
- Doppelspiel: Grete und der Rat wollen gleichzeitig etwas von dir, irgendwann musst du einen verraten. Ketten: „Der Herr ohne Namen“ hinter den Piratenaufträgen wird nach und nach enthüllt.
- Folgen: Nach Piratenaufträgen jagt dich ein Kopfgeldjäger der Hanse, bis du ihn besiegst oder dich freikaufst.

**Handelskrieg gegen ein Handelshaus** (Wunsch des Spielers, ab 1 Mio Vermögen; baut auf Häusern, Sympathie `mood`, Fehde `feudPirate` auf)
- Erklärung in beide Richtungen: Du erklärst den Krieg (Kontorbuch, Lage; nur bei Fehde oder schlechter Haltung, kostet Ansehen in neutralen Städten). Oder das Haus erklärt ihn dir, wenn du ihm zu sehr schadest: Lieblingswaren wegkaufen, seine Schiffe kapern, es beim Hansetag überstimmen, seinen Platz unter den Häusern nehmen. Kriegserklärung kommt als Brief.
- Im Krieg greift das Haus an: Seine bewaffneten Händler und angeheuerte Kaperer stellen deine Schiffe auf See (Begegnung wie bei Piraten, mit Hausflagge), Überfälle auf dein Kontor in seiner Heimat, Aufschlag auf alle Preise in seinen Städten, gesperrte Werft, gekaufte Stimmen beim Hansetag gegen dich.
- Du kannst zurückschlagen: seine Schiffe ohne Klage kapern, seinen Heimathafen blockieren, ihm die Rohstoffe wegkaufen, Städte für dich gewinnen, über Informanten sabotieren, seinen Speicher anzünden.
- Kriegsstand als Punkte (Prisen, versenkte Schiffe, Blockadetage, Vermögen des Hauses). Ende durch Frieden mit Bedingungen (Tribut, ein Kontor oder Schiffe, Handelsvorrecht in seiner Heimat) oder Untergang des Hauses (Schiffe gehen auf den Markt). Verlierst du: Kriegsentschädigung, Kontor in seiner Stadt weg.
- Kriegsmüdigkeit auf beiden Seiten, andere Häuser wählen Seiten, der Hansetag kann Frieden erzwingen. Lohn bei Sieg auch Meisterbriefe.

**Weitere Ideen** (gesammelt in bk-146)
- Anteile an Handelshäusern kaufen (Gewinnanteil jedes Jahr), mit genug Anteilen feindliche Übernahme statt Krieg.
- Kartell gegen dich: Ab etwa 5 Mio Vermögen sprechen sich die Häuser ab (gemeinsame Preise, Boykott), du musst es sprengen (ein Haus herauskaufen, Beweise beim Hansetag).
- Söldner und Geleitschutz: bewaffnete Begleitschiffe mieten, oder selbst fremde Händler gegen Lohn begleiten.
- Zollkrieg zwischen zwei Städten: Beide verlangen Strafzoll voneinander, du wählst eine Seite oder verdienst als Schmuggler an beiden.
- Gefangene und Lösegeld: Kapitäne können gefangen werden; freikaufen, befreien oder tauschen.
- Gerüchte des Rivalen: Ein Haus streut Lügen über dich (Ansehen sinkt in mehreren Städten), du widerlegst sie mit Zeugen aus der Schenke.
- Sturmflut oder Großbrand zerstört einen Hafen für Monate: Preise schießen hoch, Wiederaufbau als Aufgabe.
- Heringszüge: Fischschwärme wandern übers Jahr, wer sie findet, fischt billig (Kapitän mit Weitsicht).
- Königliche Privilegien versteigert: Alleinrecht auf eine Ware für ein Jahr, Häuser bieten mit.
- Wrackbergung mit Tauchern: versunkene eigene oder fremde Schiffe heben, Ladung teilweise retten.

**Zurückgestellt vom Spieler (24.12.2026), nicht verworfen**
- „Die Rache des Hauses“: Wer ein Haus im Duell schlägt oder den dunklen Auftrag annimmt, bekommt Wochen später Besuch. Söldner lauern einem deiner Schiffe auf, oder in einem Kontor brennt es. Man kann vorher zahlen, sich entschuldigen oder es darauf ankommen lassen. Technik: Duell in `js/duell.js` (`S.duell`), Stimmung der Häuser `mood`.

**Preisverlauf (optional)**
- Wöchentliche Preise als kleine Kurve im Markt, aber nur für Städte, die man kennt: selbst dort gewesen (Preise vom Besuch) oder mit Informant (laufend). Die alte Aufzeichnung `S.ph` für alle Städte wurde in bk-145 gestrichen, weil sie auch Unbekanntes kannte.

**Spiel allgemein**
- Ruf als zwei Werte: Ansehen und „Gefürchtet“. Gefürchtet öffnet Schmugglerwissen und billigere Waffen, schließt Ämter.
- Folgen von Entscheidungen merken (Schweigen, Erpressung, Ehrlichkeit) und Jahre später darauf zurückkommen.
- Informantennetz: Informanten auch in anderen Städten anwerben, die Gerüchte über Silberflotten, Blockaden und Festungen bringen.
- Vermögensverlauf als kleine Kurve in der Chronik, Platz unter den Handelshäusern.
- Seeversicherung im Pfandhaus, Wechselbriefe zwischen Städten.
- Erbe und Familie: Heirat in ein Handelshaus, später übernimmt ein Kind.
- Wetterprophet: Kapitän mit viel Seemannschaft sagt Stürme an. Wetterbericht in der Schenke gegen Taler.
- Brieftauben zwischen Kontoren (gute Preise sofort, Befehle aus der Ferne).
- Berühmte Schiffe: Schiffe sammeln Erlebnisse und bringen Ansehen beim Einlaufen.
- Wettrennen zum Saisonmarkt (Rivalen sichtbar, wer zuerst da ist, verkauft am teuersten).
- Zünfte mit eigenen Wünschen, die Preise und Bauten beeinflussen. Belagerung einer Stadt über mehrere Tage.
- Lange Aufgaben (prüfen, was davon schon gebaut ist): ein Jahr ohne Verlust, alle Messen in einem Jahr, Wiederaufbau nach Brand, Eisroute im Winter, Kapitän von 1 auf 4 Sterne, großen Kredit in Raten tilgen.
- Expeditionen: Handelsposten ausbauen (Lager, Wache, Werft), Seekarten als Ware, Kapitänsmerkmal „Navigator“, Logbuch-Bild zum Teilen.

## 7. Bilder machen
- Bögen auf reinem Grün `#00FF00`, ein Prompt pro Nachricht, Kennung davor. Danach mit `werkzeug/ausschneiden_raster.py <bild> <spalten> <reihen> <zielordner> <namen,...> <breite>` schneiden, als webp nach `img/...`, Pfade in `sw.js` (`PIC`) eintragen.
- Stil-Vorlage zum Anpassen:
  ```
  Sprite sheet for a 2D isometric medieval Hanseatic trading game (northern Europe, around 1400).
  Hand-painted digital art, rich but soft colours, crisp clean outlines, high detail, sharp, no blur, no noise.
  True isometric view (2:1, camera from the south-east, looking down about 30 degrees). Light from the upper left.
  Every object complete, centered in its own grid cell, empty space around it, nothing touches the borders, nothing overlaps, same scale.
  Plain flat pure green background (#00FF00) everywhere, no ground plane, no text, no labels, no grid lines, no frame.
  Grid of N columns and M rows: ...
  ```
  Für Schiffe im Gefecht und Decks: „seen from straight above, ships pointing to the right“.

## 8. Werkzeuge in `werkzeug/`
- `welt.py`: Weltkarte für Expeditionen (`js/welt.js`) aus Natural Earth.
- `kueste.py`, `staedte.py`, `kartenbild.py`, `kartenkacheln.py`: Spielküste, Städte setzen, Kartenbild, Kacheln für die Nahansicht (Pfade in den Skripten anpassen, Daten liegen nicht im Repo).
- `deckprofil.py`: Waffenplätze je Deckbild (`js/deckprof.js`), nach neuen Deckbildern laufen lassen (braucht scipy).
- `schnee.py`: Schneebilder für Stadtbilder ohne eigenes Winterbild.
- `ausschneiden.py`, `ausschneiden_raster.py`: Bögen freistellen und schneiden.
- `bildbogen/`: Rohbögen zum Neuschneiden.
- `prompt_pergament.md`: Prompt für den Pergament-Stil der Oberfläche (ChatGPT).
- `aufgaben.js`: Aufgabenbuch aus dem Spielcode, `node werkzeug/aufgaben.js datei.md`.
- `stand.md`: Verlauf aller Änderungen.
