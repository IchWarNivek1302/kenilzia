# Übergabe für eine andere KI (ohne Zugriff aufs Repo)

Für ChatGPT, Gemini oder jede KI, die nicht selbst ins Repo schreiben kann. Stand bk-146, 20.12.2026.
Die ausführliche Übergabe mit allen offenen Punkten und Ideen steht in `UEBERGABE.md`, die Regeln im Code in `CLAUDE.md`.

## Erste Nachricht an die KI (kopieren)
> Du hilfst mir beim Browserspiel **Kenilzia** (Handelsspiel mit Segelschiffen an Nord- und Ostsee um 1400, auf Deutsch, zuerst fürs Handy). Code: https://github.com/IchWarNivek1302/bernsteinkurs, Spiel: https://ichwarnivek1302.github.io/bernsteinkurs/
> Lies zuerst diese Übergabe (hänge ich an) und halte dich genau an „So arbeitest du“. Antworte auf Deutsch, locker und kurz. Sag offen, wenn du etwas nicht weißt oder eine Datei brauchst. Frag mich nach der Datei, die du ändern willst, statt zu raten.

Kann die KI Links öffnen, findet sie jede Datei roh unter
`https://raw.githubusercontent.com/IchWarNivek1302/bernsteinkurs/main/<pfad>`, zum Beispiel `.../main/UEBERGABE.md`, `.../main/CLAUDE.md`, `.../main/js/logic.js`.

## Das Spiel in Kürze
- Endloses Handelsspiel: 24 Häfen (Heimat Lübeck), 37 Waren mit Warenketten, Kontore, Betriebe, Häuser, Bürgermeister, Eldermann, Hansetag mit Gesetzen, sechs Handelshäuser als Gegenspieler mit eigenen Flotten, Piraten, Seegefechte zum Selbststeuern, Kapitäne mit sechs Fähigkeiten, Expeditionen nach Übersee auf echter Weltkarte, Karriere mit 240 Aufgaben, 32 Geschichten, Ehrentafel, Großvorhaben ab 200.000 bis 10 Millionen Vermögen.
- Alles ist selbst gemacht (Name, Welt, Bilder, Texte). Nichts aus anderen Spielen übernehmen, nur allgemeine Ideen. Echte Geografie ist erlaubt.
- Zuletzt gebaut (bk-144 bis bk-146): Sicherung als Datei jede Woche plus 7 Tageskopien im Browser, Zwei-Finger-Zoom auf der Überseekarte, Gefahren und Strafen bei Großvorhaben, Meisterbriefe für schwere Aufgaben, Test mit festem Zufall.

## Technik, die man wissen muss
- Kein Build, keine Pakete. Klassische Skripte mit **einem gemeinsamen globalen Bereich**, Reihenfolge in `index.html`: world, welt, logic, state, icons, art, mapview, texts, controls, city, panels, battle, main, career, carui, deckprof. **Zwei gleiche globale Namen brechen das ganze Spiel.** Neue Namen vorher suchen lassen.
- `js/world.js`, `js/welt.js`, `js/logic.js`, `js/career.js` haben **keinen DOM-Zugriff** (der Test lädt sie in Node). Dort kein `document`, `$()`, `toast()`, `f()`.
- Spielstand `S` (Version `v:3`, Welt `world:2`) in localStorage `bernsteinkurs`. Neue Felder immer in `defaults()` (logic.js) mit Vorgabewert ergänzen, damit alte Spielstände weiterlaufen.
- Waren, Städte, Schiffstypen, Waffen werden über ihre Nummer gespeichert: **nur hinten anhängen, nie umsortieren.**
- Wichtige Helfer:

  | Helfer | Wofür |
  |---|---|
  | `ev(name, stadt, ware, menge)` | Ereignis; zählt für Karriere, Bitten, Jahr, Großvorhaben |
  | `say(text)` | Eintrag ins Logbuch |
  | `finMsg(text)` | Fenster mit Meldung |
  | `postGold(quelle, betrag)` | Geld buchen |
  | `fame(stadt, d)`, `merit(stadt, d)`, `mood(haus, d)` | Ansehen, Verdienste, Haltung eines Handelshauses |
  | `worth()` | Vermögen für alle Schwellen; `S.gold` nur für „kann ich das bezahlen“ |
  | `R()`, `pick(liste)` | Zufall |

- Nach Änderungen am Zustand in der Oberfläche: `save(); draw(true)`.
- Oberfläche auf Deutsch, Knöpfe mindestens 36 px hoch, muss bei 360 px Breite passen. Unterschiedliche Texte für Handy und PC: `{{Handy|PC}}`.
- Große Dateien (ungefähr): `logic.js` 265 KB, `panels.js` 140 KB, `career.js` 138 KB, `style.css` 63 KB, `city.js` und `battle.js` je 43 KB, `main.js` 38 KB. Nicht die ganze Datei einfügen lassen, sondern den Abschnitt, um den es geht (nach dem Funktionsnamen suchen).

## So arbeitest du
1. Erst fragen, welche Datei oder Funktion betroffen ist, und dir genau diesen Teil geben lassen.
2. Änderungen als **Suchen und Ersetzen** liefern: „In `js/logic.js` diesen Text suchen: … und ersetzen durch: …“. Der Suchtext muss genau einmal in der Datei vorkommen. Neue Funktionen als vollständigen Block mit Angabe, wo er hingehört. Keine ganzen Dateien neu schreiben.
3. Bei neuen Feldern im Spielstand den passenden Zusatz für `defaults()` mitliefern.
4. Danach sagen, was der Spieler testen soll (`npm test` im Projektordner, dann kurz im Browser).
5. Für die Veröffentlichung (wenn jemand mit Repo-Zugriff übernimmt): eigener Branch, `npm test`, `VERSION` in `sw.js` erhöhen (jetzt `bk-146`, nächste `bk-147`), Eintrag oben in `werkzeug/stand.md`, dann nach `main`. Push auf `main` veröffentlicht automatisch.

## Feste Regeln des Spielers
- **Geheime Schiffstypen nie vor dem Fund nennen**: Sturmschwalbe, Eisenkrone, Sonnenfalke, Walrücken, Seegurke, Nachtrochen. In Texten nur „ein Schiff fremder Bauweise“.
- Neue Häfen nur nach Rückfrage. Balancing ganz am Ende. Eigene Städte gründen und Mehrspieler kommen später.
- Wenig testen: keine neuen Testsysteme bauen.
- Keine persönlichen Daten in Code, Commits oder Anfragen nach außen.
- Spielstände nie ins öffentliche Repo.

## Was als Nächstes ansteht
1. Bilder für Silberflotte und Flaggschiffe der Schwarzen Armada (Bilder auf reinem Grün `#00FF00`, Stil-Vorlage in `UEBERGABE.md`, Abschnitt 7).
2. **Handelskrieg gegen ein Handelshaus** ab 1 Mio Vermögen (Wunsch des Spielers, genauer Plan in `UEBERGABE.md`, Abschnitt 6): Kriegserklärung in beide Richtungen, das Haus greift beim Handeln an, Überfälle aufs Kontor, Preisaufschläge, gekaufte Stimmen; du kaperst ohne Klage, blockierst, kaufst ihm die Rohstoffe weg; Ende durch Frieden mit Bedingungen oder Untergang des Hauses.
3. Wegweiser in der Stadt (Gebäude einer Aufgabe leuchten lassen).
4. Weitere Großvorhaben und Ideen nur, wenn der Spieler sie bestellt (Liste in `UEBERGABE.md`, Abschnitt 6).
5. Zwei-Finger-Zoom der Überseekarte am echten Handy prüfen.
