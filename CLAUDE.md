# Kenilzia

Endloses Handelsspiel im Browser (Segelschiffe, Hanse, 24 Häfen, 37 Waren), zuerst fürs Handy, mit Mehrspieler. Alles selbst gemacht, nichts aus anderen Spielen übernehmen. Live: https://ichwarnivek1302.github.io/kenilzia/. Nur in diesem Repo arbeiten, `bernsteinkurs` wird nicht mehr gebraucht.

## Sparsam lesen
Nicht das ganze Projekt lesen (rund 1,4 Mio Zeichen). Mit `grep -n` die Stelle suchen, dann nur diese Zeilen. Die Zeilen im Code sind sehr lang: Ausgaben mit `cut -c1-300` kürzen.
- Einzelheiten je Thema: `werkzeug/technik.md`, nur den passenden Abschnitt (`grep -n "^## " werkzeug/technik.md`). Vor Änderungen an einem Thema dort nachsehen
- Bilder und 3D-Modelle von ChatGPT: Aufträge und Einbau in `werkzeug/bildauftraege.md`, Stand mit `python3 werkzeug/bildcheck.py`
- Stand, Wünsche, offene Punkte, Ideen: `UEBERGABE.md` (Abschnitte 5 und 6), nur wenn gefragt
- Verlauf: `head -30 werkzeug/stand.md`. Mehrspieler: `werkzeug/mehrspieler.md`

## Arbeitsweise
- Antworten auf Deutsch, locker und kurz. Einfaches selbst entscheiden, bei sehr großen Umbauten kurz fragen. Keine persönlichen Daten in Commits
- Kein Build, keine Pakete. Ansehen: `python3 -m http.server 8765` oder `npm start` (mit Mehrspieler-Vermittler)
- Vor jedem Commit `npm test` (anderer Zufall: `SEED=7 npm test`), dazu höchstens ein kurzer Playwright-Blick bei 390 px, keine neuen Testsysteme. Dann direkt auf `main` pushen, das veröffentlicht über GitHub Pages. Danach die Actions prüfen
- Ändert sich das Spiel: `VERSION` in `sw.js` erhöhen (`kz-N`) und oben in `werkzeug/stand.md` einen Eintrag ergänzen
- Neue Spieldateien: `index.html`, `FILES` in `sw.js` und Kopierschritt in `.github/workflows/pages.yml`. Pfade immer relativ (`js/...`)

## Dateien
Klassische Skripte mit einem gemeinsamen globalen Scope, Reihenfolge in `index.html` wichtig. Zwei gleiche globale Namen brechen alles.
- Ohne DOM (der Test lädt sie, dort kein `$()`, `toast()`): `world` Welt und Wege, `logic` Regeln, `career` Karriere, `lern` Erklärungen zum Lernteil, `befehle` Befehle, `glocke` Nachrichten, `linien` feste Linien, `eigen` eigene Städte, `duell` Duelle, `preis` Preiskampf, `zwei` Aufgaben für zwei, `geleit` Geleit für einen Schatz und Köder, `rennen` Regatta und Nachtfahrt, `wehr` Piratenflotte vor der eigenen Stadt, `spur` Kopfgeld für geraubte Schiffe, `schauplatz` was im Seegefecht wartet, `fahrt` Expeditions-Ereignisse, `korsar` Korsaren und neue Begegnungen dort, `stadtplan`
- Oberfläche: `panels` Blätter und `draw()`, `carui` Aufgaben, `lernui` Lernteil überspringen und Anleitung mit Bildern, `mapview` Karte zeichnen, `wetter` Gewitter und Nebel, `controls` Tippen und Ziehen, `city` Stadtansicht, `battle` Seegefecht, `schauplatzui` Berge, Eis, Wetter und Sicht darin, `duellui`/`preisui`/`zweiui`/`geleitui`/`rennenui`/`wehrui`/`spurui`/`korsarui` Fenster dazu, `glockui` Glocke, `texts` Texte und Ton, `art`/`icons` Bilder, `layout` Bedienelemente anordnen, `tiere` Deko, `state` Speichern und Spiele, `net` Mehrspieler, `main` Klicks, Spielschleife, Start
- Erzeugt, nicht von Hand ändern: `js/welt.js` (`werkzeug/welt.py`), `js/deckprof.js` (`werkzeug/deckprofil.py`), die Zeile `SPBILD` in `js/schauplatz.js` (`werkzeug/gefecht/umriss.py`), `img/anleitung` (`werkzeug/anleitung.js`)

## Regeln, die immer gelten
- **Neue Knöpfe, die den Spielstand ändern, nie direkt eine Regel aufrufen**, sondern `cmd("name",[werte],ergebnis=>{Meldung, save(); draw(true)})`. Meldungen und Töne nur im Rückruf, weil die Antwort im Mehrspieler später kommt. Oberflächen-Zustand (`part`, `draft`, `cur`, Zoom) bleibt lokal.
- Spielstand `S` (`v:3`, `world:2`) in localStorage `kenilzia`. **Alte Stände müssen weiter laden:** neue Felder in `defaults()` mit Vorgabewert, neue Listen je Stadt auch in `OPAD` (`eigen.js`)
- Waren, Städte, Schiffstypen `KINDS`, Waffen `WPN`, `SEGEL`, `SITES` hängen am Index: nur hinten anhängen, nie umsortieren. Neue Ware auch in `ICON`
- Nach Änderungen am Zustand `save(); draw(true)` aufrufen. Nur die Karte neu zeichnen: `dirty = true`.
- Handeln nur mit Schiff im Hafen (`x.at`) oder Kontor `S.kon[t]`. Platz einer Ware immer mit `fits(x,g)`, nie `space(x)` direkt
- Schwellen (Ränge, Vorhaben) hängen am Vermögen `worth()`, `S.gold` nur für „kann ich das bezahlen“
- Oberfläche auf Deutsch, Bedienflächen mindestens 36 px hoch, bei 360 px Breite prüfen. Texte für Handy und PC: `{{Handy|PC}}`. Die Tempo-Spalte `#rcol` darf nie verdeckt sein
- Geheime Schiffstypen nie vor dem Fund nennen: Sturmschwalbe, Eisenkrone, Sonnenfalke, Walrücken, Seegurke, Nachtrochen. In Aufgaben nur „ein Schiff fremder Bauweise“
- Echte Städtenamen. Neue Häfen nur nach Rückfrage. Balancing ganz am Ende
- `kenilzia` und `bernsteinkurs` teilen sich den Browser-Speicher: eigene Namen behalten (Spielstand `kenilzia…`, IndexedDB `kz-mehr`, Offline-Speicher `kz-N`)
