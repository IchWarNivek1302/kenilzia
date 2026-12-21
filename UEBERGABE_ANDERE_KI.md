# Übergabe für eine andere KI (ChatGPT, Gemini …)

Stand 21.12.2026: Kenilzia `kz-23`, Bernsteinkurs `bk-170`.
Ausführlich: `UEBERGABE.md` (offene Punkte, Ideen), `CLAUDE.md` (Regeln im Code), `werkzeug/mehrspieler.md` (Mehrspieler).

## Erste Nachricht an die KI (kopieren)
> Du hilfst mir beim Browserspiel **Kenilzia** (Handelsspiel mit Segelschiffen an Nord- und Ostsee um 1400, auf Deutsch, zuerst fürs Handy, jetzt auch zu zweit übers Internet).
> Es gibt jetzt **zwei Repositories**. Das Hauptspiel ist ab jetzt **kenilzia**:
> Code https://github.com/IchWarNivek1302/kenilzia · Spiel https://ichwarnivek1302.github.io/kenilzia/
> Das alte Repo **bernsteinkurs** ist das Einzelspieler-Original und dient nur noch zum Testen.
> Lies zuerst diese Übergabe: https://raw.githubusercontent.com/IchWarNivek1302/kenilzia/main/UEBERGABE_ANDERE_KI.md
> Halte dich genau an „So arbeitest du“. Antworte auf Deutsch, locker und kurz. Frag nach der Datei, die du ändern willst, statt zu raten.

Jede Datei gibt es roh unter `https://raw.githubusercontent.com/IchWarNivek1302/kenilzia/main/<pfad>`.

## Was sich geändert hat, seit du zuletzt dabei warst

### Zwei Repositories
| Repo | Wofür | Version | Adresse |
|---|---|---|---|
| `kenilzia` | **Hauptspiel**: alles aus Bernsteinkurs plus Mehrspieler | `kz-N` in `sw.js` | ichwarnivek1302.github.io/kenilzia |
| `bernsteinkurs` | Einzelspieler-Original, Testfeld | `bk-N` in `sw.js` | ichwarnivek1302.github.io/bernsteinkurs |

- Kenilzia ist ein Klon von Bernsteinkurs mit ganzem Verlauf.
- **Arbeitsweise:** Was beide Spiele betrifft (Regeln, Oberfläche, Bilder, Fehler), wird zuerst in **bernsteinkurs** gebaut und gepusht, dann per Merge in **kenilzia** übernommen. Was nur den Mehrspieler betrifft, kommt nur in kenilzia.
- Beim Merge gibt es fast immer einen Konflikt in `sw.js`. Dort gilt immer die Kenilzia-Seite, dann `kz-N` um eins erhöhen.
- Bilder sind in beiden Repos gleich. Eine Bildänderung also in bernsteinkurs machen und nach kenilzia übernehmen, oder in beiden gleich ablegen.
- Push auf `main` veröffentlicht beide Spiele automatisch über GitHub Pages.

### Mehrspieler (nur kenilzia)
- **Spielarten:** Einzelspieler Karriere, Einzelspieler frei, **Koop** (eine Familie, eine Kasse) und **Zwei Familien** (jeder eigene Kasse, Schiffe, Kontore, Karriere; Welt, Märkte, Piraten und Zeit gemeinsam).
- **Weitere Regeln:**
  - Jeder hat eine eigene Heimatstadt.
  - Im Mehrspieler gibt es keinen Lernteil.
  - Für dich ist die andere Familie ein Handelshaus wie die NPC-Häuser: Ihre Kasse siehst du nicht, ihre Schiffe tragen einen kleinen Punkt in ihrer Farbe.
  - Partnerschaft, Krieg und Frieden gibt es (`S.pact`). Angreifen geht nur im Krieg und nur unter Piratenflagge.
- **Technik:**
  - Jeder Knopf schickt einen Befehl `cmd(name,args,fertig)` (`js/befehle.js`). Der Gastgeber führt ihn aus (`runCmd`) und schickt die Änderungen an den Gast (`mpDiff`, `js/net.js`).
  - Bei zwei Familien liegt der Spielstand je Familie in `S.fams`. Umgeschaltet wird mit `famUse(i)`.
  - **Neue Knöpfe deshalb immer als Befehl in `befehle.js` bauen, nie den Zustand direkt aus der Oberfläche ändern.**
- **Server:** ein kleiner Vermittler auf **Cloudflare** (kostenlos, Konto gehört dem Spieler). Er leitet nur Nachrichten zwischen den Spielern weiter und kennt das Spiel nicht.
  - Code: `werkzeug/cloudflare-worker.js`, Einstellung: `werkzeug/cloudflare/wrangler.toml`
  - Adresse fest im Spiel: `MPRELAY` in `js/net.js`
  - Spiel-Updates brauchen **kein** neues Hochladen zu Cloudflare. Neu hochladen (`npx wrangler deploy`) nur, wenn sich der Vermittler selbst ändert.
  - Zu Hause ohne Internet: `npm start`, dann läuft der Vermittler in Node (`vermittler.js`).
- **Spielstände:** Es gibt mehrere Spielstände (Liste `kz-spiele` in localStorage, `games()`/`gameAct()` in `state.js`). Mehrspieler-Spiele speichert der Gastgeber.

### Zuletzt in beiden Spielen geändert (bk-157 bis bk-170)
- Fehler behoben: Kaufen und sofort Zurückverkaufen bringt keinen Gewinn mehr (`demF`, `sellX`, `SELLCAP`).
- Fremde Konvois zeigen jedes Schiff einzeln. Die Flottenleiste unten lässt sich einklappen.
- **Oberfläche:**
  - Tempo steht hochkant oben rechts, darunter das Aufgabensymbol und am PC die Zoomknöpfe (`#rcol`).
  - Die Aufgaben stehen unter den Talern und sind durchsichtig.
  - Der Wind ist rund unten rechts.
  - Das „Kenilzia“-Schild oben links ist weg.
  - Am Handy ist alles verkleinert (CSS `zoom`), am PC mit Maus wieder groß.
- **Bedienelemente selbst anordnen** (Einstellungen): ziehen, speichern, getrennt für Handy und PC (`js/layout.js`, localStorage `bk-lay-handy`/`bk-lay-pc`).
- **Karte aufgeräumt:**
  - Weg sind Fischerdörfer, Walfang, Kapellen, Wracks, Tonnen und das Leuchtfeuer.
  - Der Zollturm ist dezent. Zollturm und Messezelte erklären sich beim Antippen (`mapSign`).
  - Der Stadt-Klickbereich und das Hover sind kleiner.
- **Markt:** Ware an Bord ist gold umrandet (`.bord.has`).
- **Spielwerte:**
  - Sturm- und Eisschaden sind ein Zehntel von früher.
  - In den ersten 2 Jahren ist ein Viertel weniger Verkehr.
  - Konvois sind erst höchstens 3 Schiffe groß, ab Jahr 3 vier, ab Jahr 10 fünf (`convMax`).
  - Von Anfang an gibt es bis zu 3 vorsichtige Piraten (`p.shy`).
- **Treibgut** wächst mit dem Vermögen: ab 100.000 etwa 7.500, ab 10 Mio etwa 300.000, ±20 % (`lootWorth`/`lootScale`).
- Der Jahresrückblick als Fenster ist weg. „Der schwarze Winter“ kommt erst ab dem 3. Jahr.

## Deine Aufgabe jetzt: Kirche, Markt und Rathaus umfärben
Diese drei Gebäude wirken in der Stadt dunkler und satter als alle anderen. Sie sollen zur Farbgebung der übrigen Gebäude passen, etwa Schenke, Kontor, Werft, Pfandhaus und Badehaus: gleiche Helligkeit, gleiche Sättigung, gleiche Lichtstimmung.

- **Dateien:** jeweils Sommer- und Winterbild
  - `img/stadt/geb/kirche.webp`, `img/stadt/geb/markt.webp`, `img/stadt/geb/rathaus.webp`
  - `img/stadt/w/geb/kirche.webp`, `img/stadt/w/geb/markt.webp`, `img/stadt/w/geb/rathaus.webp`
- **Zum Vergleich:** `img/stadt/geb/schenke.webp`, `kontor.webp`, `werft.webp`, `pfand.webp`, `bad.webp`
- **Format beibehalten:** webp mit durchsichtigem Hintergrund (RGBA), etwa 400 × 400 Pixel, gleiche Größe, gleicher Ausschnitt und gleiche Form. Das Spiel richtet die Bilder nach Umriss und Fußpunkt aus (`CITY_FACES` in `js/city.js`). Ändert sich der Umriss, sitzen sie schief.
- Am besten nur Farben angleichen (Helligkeit, Sättigung, Farbton), nicht neu malen.
  - Wenn du neu malen musst: Bogen auf reinem Grün `#00FF00`, isometrisch 2:1, Licht von oben links, Stil wie die Vorlage in `UEBERGABE.md`, Abschnitt 7.
  - Danach mit `werkzeug/ausschneiden_raster.py` freistellen.
- Danach `VERSION` in `sw.js` erhöhen, damit Handys die neuen Bilder laden. Die Bilder in beiden Repos gleich ablegen.

## Technik, die man wissen muss
- Kein Build, keine Pakete. Klassische Skripte mit **einem gemeinsamen globalen Bereich**.
  - Reihenfolge in `index.html` (kenilzia): world, welt, logic, career, befehle, state, icons, art, mapview, texts, controls, city, deckprof, panels, battle, carui, net, main, layout.
  - **Zwei gleiche globale Namen brechen das ganze Spiel.** Neue Namen vorher suchen lassen.
- `world.js`, `welt.js`, `logic.js`, `career.js`, `befehle.js` haben **keinen DOM-Zugriff**, denn der Test lädt sie in Node.
- Spielstand `S`. Neue Felder in `defaults()` (logic.js) mit Vorgabewert ergänzen. Waren, Städte, Schiffstypen und Waffen nur hinten anhängen.
- Oberfläche auf Deutsch, Knöpfe mindestens 36 px hoch, muss bei 360 px Breite passen.
- Neue Dateien in `FILES` in `sw.js` eintragen. Vor jedem Commit `npm test`.

## So arbeitest du
1. Erst fragen, welche Datei oder Funktion betroffen ist, und dir genau diesen Teil geben lassen.
2. Änderungen als **Suchen und Ersetzen** liefern. Der Suchtext muss genau einmal vorkommen. Keine ganzen Dateien neu schreiben.
3. Bei neuen Feldern im Spielstand den Zusatz für `defaults()` mitliefern.
4. Sagen, was der Spieler testen soll.
5. Zuerst in bernsteinkurs bauen, dann nach kenilzia übernehmen (siehe oben).

## Feste Regeln des Spielers
- **Geheime Schiffstypen nie vor dem Fund nennen.** In Texten nur „ein Schiff fremder Bauweise“.
- Neue Häfen nur nach Rückfrage. Balancing ganz am Ende.
- Wenig testen, keine neuen Testsysteme.
- Keine persönlichen Daten in Code, Commits oder Anfragen nach außen. Spielstände nie ins Repo.
- Nichts aus anderen Spielen übernehmen. Name, Welt, Bilder und Texte sind selbst gemacht.

## Was noch offen ist
- **Quests besser verteilen:** Im ersten Jahr kommt zu viel gleichzeitig. Vorschlag: zufällige Geschichten erst ab bestimmten Jahren, höchstens 2 gleichzeitig, nie zwei mit derselben Ware oder Stadt. Wer schneller ist, kann spätere Geschichten vorziehen. Noch nicht entschieden.
- **Mehrspieler:**
  - Selbst gesteuertes Gefecht gegen die andere Familie
  - Kurznachrichten und Zeichen auf der Karte
  - Aufgaben für zwei
- Wegweiser in der Stadt.
- Weitere Ideen in `UEBERGABE.md`, Abschnitt 6, nur auf Bestellung.
