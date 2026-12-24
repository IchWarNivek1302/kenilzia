# Mehrspieler zu zweit: Gedanken, Technik, Aufgaben

Koop und zwei Familien sind gebaut und laufen übers Internet. Oben steht, wie es heute ist, ab „Entscheidung (19.12.2026)“ die Überlegungen von damals.

## Stand (21.12.2026): Koop und zwei Familien zu Hause testbar

**So testest du:** Auf dem PC im Projektordner `npm start`. Die Adressen für PC und Handy stehen dann im Fenster. Auf beiden Geräten diese Adresse öffnen (Handy im selben WLAN). Einer: Kontorbuch → Einstellungen → Mehrspieler → Spielart wählen (zwei Familien oder Koop) → „Neues Spiel“ (oder mit dem eigenen Spielstand). Der Raum-Code erscheint, mit Knopf zum Kopieren. Der andere: Mehrspieler → Name, Raum-Code, Heimat → Beitreten.

Gebaut:
- Befehle `cmd` für alle Knöpfe (`js/befehle.js`), Vermittler in Node und für Cloudflare, Gastgeber und Gast (`js/net.js`).
- Koop: eine Kasse; der Mitspieler bekommt beim ersten Beitreten eigene Heimat, Kontor und Schiff (`mitspieler`). Kommt er mit demselben Namen zurück, ist er derselbe Spieler.
- Neues Koop-Spiel: freies Spiel mit 10.000 Talern, Karriere ohne Lernteil (`carSkip`).
- Tempo (neu in kz-156, Regeln in `tempoGilt` in `befehle.js`): Es gilt das kleinste Wunschtempo, ein Wunsch bleibt, bis man ihn selbst ändert. Wer 15 Sekunden nichts tut, folgt. Mit dem Haken „Immer mitgehen“ (kz-158, Speicher `kz-mitgehen`, `w.follow`) zählt der eigene Wunsch gar nicht, und wer zu tun hat, bremst auch nicht; nur Pause und Kampf gelten weiter. Haben ihn alle, gilt der zuletzt gewählte Wunsch (`w.vt`). Wer trotz Haken langsamer stellt, verliert ihn. Der eine Knopf (`tempoAkt`/`tempoKnopf`, Taste `tempo`, sonst B) nimmt den Wunsch des anderen an, macht Pause oder führt zurück zum letzten Tempo. Wer in einer Stadt oder einem Fenster zu tun hat (`mpTut`), bremst alle auf 1×, solange sein Vorrat reicht (`RUHE` 40 Sekunden, füllt sich halb so schnell wieder), danach läuft es mit 5×. Haben alle zu tun, gilt 1× ohne Verbrauch. Eine Ankunft bremst nur drei Sekunden auf 5×, gefragt wird nur der Besitzer (`mpAnkunft`, sonst Karte am Rand `mpKarten`). Begegnung und Gefecht: 1× für alle, danach gelten wieder die Wünsche. Pause von jedem, nach einer Minute aufhebbar. Der Grund steht in der Leiste oben (`MP.grund`).
- Fristen sind im Mehrspieler anderthalbmal so lang: neue Fristen immer mit `frist(Tage)` (`logic.js`) anlegen.
- Begegnungen gehen an den, der das Schiff zuletzt losgeschickt hat (`s.pl`). Schiff und Gegner stehen still (`fight`), die Welt läuft mit 1× weiter. Selbst gesteuertes Gefecht läuft beim Spieler, Ergebnis als Befehl `gefechtEnde`.
- Der Gastgeber speichert das Mehrspieler-Spiel getrennt (`kenilzia-mp`, „Letztes fortsetzen“), sein Einzelspiel bleibt unberührt. Der Gast speichert nichts. Nach dem Ende laden beide ihr Einzelspiel neu.

- Zwei Familien (`S.fmode="zwei"`): jede hat eigene Kasse (10.000 Taler), Schiffe, Kontore, Kapitäne, Karriere, Ruf und Ränge. Welt, Märkte, Piraten, Händler, Häuser und Zeit sind gemeinsam (Liste `FAMW` in `logic.js`). Die aktive Familie steht in `S`, die anderen in `S.fams[i]`; `famUse(i)` tauscht (und hängt mit `cashBook(S)` das Kassenbuch wieder an `S.gold`, das ist kein einfaches Feld), `advanceAll` lässt jede Familie einmal am Tag rechnen, die Welt nur einmal (`FAMX`). Der Gastgeber führt Befehle des Gastes in dessen Familie aus (`mpRun`) und schickt jedem seine eigene Sicht (`mpAs`, von den anderen nur Schiffe, Name, Heimat, Kasse). Fremde Familienschiffe stehen mit Farbpunkt und Name auf der Karte. Kommt der Gast mit demselben Namen wieder, bekommt er seine Familie zurück.
- Die andere Familie ist für dich ein Handelshaus wie die NPC-Häuser: ihre Schiffe sehen aus wie fremde Händler (`famShipBox`, ohne Angriff), ihre Kasse siehst du nicht. Stimmung der Häuser, Bündnis und Fehde gelten je Familie (`HREL`, getauscht in `famUse`). Bauplätze der anderen sind belegt (`lotTaken`), Bürgermeister nur einer je Stadt (`otherMayor`), Eldermann nur einer (`S.elder.who`), am Hansetag zählen die Stimmen aller Familien (`famVotes`/`tally`, bei Streit um eine Stadt stimmt sie selbst).
- Kennzeichen: Schiffe anderer Familien sehen aus wie fremde Händler, mit kleinem halb durchsichtigem Punkt in ihrer Farbe (`famMark`); im Hafen links vom Punkt mit Ring in ihrer Farbe (`famHits`).
- Beziehung `S.pact` (`pactOf`, `pactAct`, Befehl `pakt`, Knöpfe im Mehrspieler-Fenster): neutral, Partner (beide müssen zustimmen; dann Name am Schiff, Heimat im Kasten und gestrichelter Ring um ihre Heimat), Krieg (einseitig erklärt; Frieden braucht beide). Überfall `famAttack` (Befehl `famAngriff`): nur im Krieg, unter Piratenflagge, auf See, in Sichtweite; Schnellkampf, Sieger raubt 40 % der Ladung. Meldungen an die andere Familie über `famNote`/`S.fnote`.
- Offen: Überfall als selbst gesteuertes Seegefecht.

## Verbindung seit kz-155 (`js/net.js`)
- Der Gastgeber schickt viermal in der Sekunde nur, was sich geändert hat, bis in die Tiefe (`mpDelta`). Große Felder, die sich dauernd ein wenig ändern (`MPRUHIG`), gehen alle zwei Sekunden mit und sofort nach einem Befehl des Gastes. Dazu geht reihum ein Feld ganz raus, damit sich eine Abweichung von allein ausgleicht.
- Jede Nachricht ist nummeriert, der Gast bestätigt jede vierte (`hab`). Hängt er mehr als 12 zurück, wartet der Gastgeber. Vorher konnte ein langsames Handy minutenlang hinterherlaufen.
- Bricht die Verbindung ab, verbinden beide von allein neu (`mpWeg`, alle 3 Sekunden). Der Gastgeber darf solange allein weiterspielen, der Gast gibt nach 3 Minuten auf. Jedes Mehrspieler-Spiel behält seinen Raum-Code (`g.code`), beim Gast steht der letzte Code schon im Feld.
- Liegt das Fenster des Gastgebers im Hintergrund, läuft die Welt im Takt von `mpPump` weiter (`weltLauf`).
- Karriere der zweiten Familie: Der Gastgeber prüft ihre Aufgaben einmal je Sekunde (`famEach(carStep)`). „Fertig“-Fenster gehen an die Familie, die sie betreffen (Nachricht `fertig`).
- Regel für neue Knöpfe: Der Gast darf `S` nie selbst ändern, auch nicht für „gelesen“ oder „ausgeblendet“ (`gelesen`, `ausblenden` in `befehle.js`). Was beim bloßen Ansehen erst entsteht, holt `beimHost(name, …)` beim Gastgeber.

## Aufgaben für zwei (`js/zwei.js`, seit kz-160)
`S.zwei` gehört der Welt (`FAMW`) und läuft nur beim Gastgeber (`zwDay` aus `tick`). Beteiligte sind bei zwei Familien die Nummer der Familie, im Koop die Nummer des Spielers (`zwWer(pl)`, `CMDPL` ist der Absender eines Befehls). Wer da ist, sagt `NET.da()`: Fehlt einer, rücken Frist und Pause mit.
Drei Arten: `hilf` (zwei Waren, höchstens `ZWTEIL` von einem), `wett` (wer zuerst alles hat), `markt` (Gewinn mit einer Ware, gezählt in `zwEv` aus `ev`). Abgegeben wird mit `cmd("zweiGeben",[Ware,Fass])`. Meldungen gehen über `S.fnote` an beide, `fertig:1` öffnet das Fenster.

## Cloudflare (Spielen übers Internet)
Einstellung in `werkzeug/cloudflare/wrangler.toml` (Name `kenilzia-mp`, Durable Object `Raum` auf SQLite, geht im kostenlosen Plan). Lokal mit `wrangler dev` geprüft: gleiche Nachrichten wie `vermittler.js`, ganzes Spiel zu zweit läuft.
1. Kostenloses Konto auf cloudflare.com anlegen (E-Mail bestätigen).
2. Am PC im Projektordner: `cd werkzeug/cloudflare`, dann `npx wrangler login` (Browser öffnet sich, „Allow“), dann `npx wrangler deploy`.
3. Beim ersten Mal fragt Cloudflare nach einer workers.dev-Unteradresse: einen Namen wählen.
4. Am Ende steht die Adresse da, etwa `https://kenilzia-mp.<name>.workers.dev`. Im Spiel als Vermittler: `wss://kenilzia-mp.<name>.workers.dev/mp` (oder Claude trägt sie fest ein).
5. Eingetragen: `wss://kenilzia-mp.kevin-friebel.workers.dev/mp` steht fest als `MPRELAY` in js/net.js. Im Spiel unter „Technik“ lässt er sich überschreiben.

**Neu veröffentlichen** (nötig nach jeder Änderung an `cloudflare-worker.js`, `konto.mjs` oder `wrangler.toml`, zuletzt mit kz-109 für die Konten): am PC den neuesten Stand holen (`git pull`), dann `cd werkzeug/cloudflare` und `npx wrangler deploy`. Prüfen: `https://kenilzia-mp.kevin-friebel.workers.dev/konto` im Browser öffnen, da steht „Konten bereit“. Raum-Verbindungen brechen dabei kurz ab, Konten und Spielstände bleiben. Die Abschnitte `[[migrations]]` nie ändern oder löschen, nur neue anhängen.

Noch offen: Kurznachrichten und Zeichen auf der Karte, Aufgaben für zwei.

## Entscheidungen (21.12.2026)

- **Vier Spielarten** im Startdialog: Einzelspieler Karriere, Einzelspieler freies Spiel, **Koop** (eine Familie, eine Kasse) und **Mehrspieler** (jeder seine eigene Familie mit eigener Kasse, eigenen Schiffen, Kontoren, Ansehen und Rang; Markt, Wetter, Piraten und Städte gemeinsam). Koop ist eine Möglichkeit, aber **zwei Familien sind dem Spieler wichtiger**.
- **Folge für den Bau:** Jeder Befehl trägt von Anfang an mit, welcher Spieler ihn schickt und für welche Familie er gilt. Koop heißt dann nur: beide Spieler gehören zur selben Familie. So muss die Befehlsliste für zwei Familien nicht noch einmal umgebaut werden. Die Familien-Felder kommen nicht nach `S.fam` (das ist schon Heirat und Kinder), sondern bekommen einen eigenen Namen.
- **Eigenes Repo `kenilzia`** ist angelegt (Klon mit ganzem Verlauf). Der Mehrspieler und die Befehlsliste werden nur hier gebaut. Klappt es, wird künftig nur noch Kenilzia gespielt, auch allein.
- **Server:** Erst ein kleiner Vermittler in Node zum Testen zu Hause (zwei Fenster oder Handy und PC im selben WLAN). Cloudflare kommt später, das Konto legt der Spieler an, wenn es so weit ist.
- **Zwei Spieler**, aber die Verbindung kennt eine Spielerliste statt fest „ich und du“. Drei oder vier wären technisch möglich, werden aber nicht gebaut oder getestet.
- **Tempo:** Der Gastgeber gibt das Tempo am Anfang vor. Danach hat jeder ein Wunschtempo, und es gilt das kleinste. Beim anderen erscheint „Hans möchte ×20“.
  - Schnellreise: Wollen beide eine, läuft sie, bis **beide** angekommen sind. Wer zuerst ankommt, wartet mit „Warte auf …, noch etwa N Tage“ und kann solange handeln.
  - Ereignisse wie Piraten in Sicht, Sturm oder Brief bremsen **beide** auf ×1, mit Hinweis, wer es ausgelöst hat.
  - Wer etwa 15 Sekunden nichts tut, folgt dem Tempo des anderen. Dazu kommt der Schalter „Partner darf mich beschleunigen“.
  - Tempostufe „Bis zum nächsten Ereignis“: einmal zustimmen, dann läuft es schnell, bis irgendwo etwas passiert.
  - Pause darf jeder drücken („Pause von …“, Knopf „Weiter?“). Nach einer Minute darf der andere sie aufheben.
- Korsaren auf Expeditionen selbst bekämpfen: Nur die Flotte dieser Expedition wartet. Im Koop sperrt `c.ask.wer` die Frage für den anderen, bis das Gefecht vorbei ist (`ximKampf`).
- Regatta und Nachtfahrt merken sich in `o.pl`, wer steuert. Nur dessen Fenster räumt eine abgebrochene Fahrt auf (`rennMein`), sonst beendet im Koop der Mitspieler die laufende Fahrt des anderen. Ist der andere weg und der Gastgeber spielt allein weiter, übernimmt er.
- Fragen, die im Koop bei beiden aufgehen, bekommen mit `askGilt(g,fn)` eine Prüfung. Hat der andere geantwortet oder ist die Frist vorbei, schließt `askAlt` das Fenster. Neue Fenster dieser Art bitte auch so bauen.
- Wer ein Schiff losschickt oder mit ihm kämpft, dem gehört es, und er bekommt die Begegnungen. Neue Befehle, die Schiffe losschicken, in `OWNCMD` eintragen (Zahl = wie viele Argumente Schiffe sind).
- **Seegefecht zum Selbststeuern:** Der Kämpfer spielt es bei sich. Für den anderen läuft die Welt mit ×1 weiter. Das Schiff im Gefecht und sein Gegner stehen still, tragen ein Zeichen „im Gefecht“ und lassen sich nicht anfassen. Das Ergebnis geht als ein Befehl an den Gastgeber. Später vielleicht: „Zu Hilfe eilen“.
- **Heimatstädte (bestätigt):** Im Koop eine Kasse und eine Familie, aber jeder Spieler wählt einen eigenen Heimathafen mit Kontor und Startschiff. Bei zwei Familien sowieso eigene Heimat. Was es nur einmal gibt (Informanten am Ecktisch), gibt es in jeder Heimat.
- **Tutorial (bestätigt):** Im Mehrspieler keine Lernaufgaben, die Karriere beginnt bei den fortgeschrittenen Aufgaben. Geschichten, Großvorhaben, Bitten, Jahreszeit-Aufgaben und Meisteraufträge bleiben. Später eigene Aufgaben für zwei.

## Entscheidung (19.12.2026)

- **Erst das Spiel fertig machen** (Kapitel, Features, Story), **dann Mehrspieler**, dann Balancing ganz am Ende.
- Ziel ist **Koop** (gleiche Familie) und danach **zwei Familien**.
- **Zwei PCs in verschiedenen Netzen** (rund 90 km auseinander). Das ist für die Verzögerung egal, wenige Hundertstelsekunden.
- **Über einen kostenlosen Server (Weg B)**: Cloudflare Workers mit Durable Object und WebSocket, Server in Frankfurt. Klappt in jedem Netz, Verzögerung nur ein paar Millisekunden mehr. Der Nutzer legt einmal ein kostenloses Cloudflare-Konto an, Claude schreibt Server-Code und Anleitung, der Nutzer lädt ihn einmal hoch (etwa 10 Minuten).
  - **Stufe 1:** Der Server reicht nur weiter, ein PC ist Gastgeber und rechnet die Welt. Wenig Aufwand.
  - **Stufe 2 (später):** Der Server rechnet die Welt selbst (world.js, logic.js und career.js laufen schon ohne Browser). Dann gibt es Online-Speicher, und jeder kann auch allein weiterspielen, während die Welt gemeinsam bleibt.
  - Keine persönlichen Daten auf dem Server außer Spielstand und selbst gewähltem Spielernamen.
- **Eigenes Repo „kenilzia“** als Klon von Bernsteinkurs. Dort wird der Mehrspieler gebaut, Bernsteinkurs bleibt das stabile Einzelspieler-Spiel. Der Klon braucht eigene Speicher-Namen (localStorage), weil beide Seiten unter derselben github.io-Adresse liegen. Neue Inhalte holt Kenilzia per Git aus Bernsteinkurs nach.
- **Grober Aufwand** (ein Block = etwa ein Kapitelbau): Koop 4 bis 6 Blöcke, zwei Familien noch einmal 6 bis 8.
- **Bis dahin:** Neue Knöpfe so bauen, dass sie später leicht zu Befehlen werden. Jeder Knopf ruft genau eine Logik-Funktion mit einfachen Werten (Schiff, Ware, Menge) auf, ohne Spiellogik im Klick-Handler.

## Kurz gesagt

- **Abwechselnd spielen geht schon heute ohne Server**: Wer gespielt hat, holt in den Einstellungen den Spielstand-Code und schickt ihn dem anderen. Das ist ein „Staffelstab“: Immer nur einer hat den aktuellen Stand.
- **Gleichzeitig spielen** braucht eine Verbindung zwischen den zwei Geräten. Dafür braucht es mindestens einen kleinen Vermittler im Netz.
- **Gleiche Familie** (zusammen ein Handelshaus) ist viel leichter als **zwei Familien** (jeder sein eigenes Haus). Vorschlag: erst die gleiche Familie, dann zwei Familien.

## Die Spielarten

1. **Gleiche Familie, gleichzeitig (Koop):** ein Handelshaus, eine Kasse, gemeinsame Schiffe und Kontore. Beide steuern Schiffe. Jeder Spieler hat eine Farbe, und Schiffe, die er zuletzt gesteuert hat, tragen sie. Aber jeder darf alles.
2. **Zwei Familien, gleichzeitig (Wettstreit oder Bündnis):** Jede Familie hat eigene Kasse, Schiffe, Kontore, Ansehen und Rang. Markt, Wetter, Piraten und Städte teilen sich beide. Wer zuerst verkauft, drückt den Preis für den anderen. Dazu können Bündnisse kommen: gemeinsame Aufträge, Geleitzug zu zweit, Waren tauschen, als Story später eine Heirat der Häuser.
3. **Allein weiterspielen.** Das wird ein Haken beim Anlegen des Partnerspiels:
   - **„Nur gemeinsam spielbar“:** Die Welt läuft nur, wenn beide verbunden sind. Jedes Gerät hat eine Kopie, und beide Kopien bleiben gleich, weil nie einer allein weiterspielt. Das ist sauber und ohne Streit.
   - **„Auch allein spielbar“:** Bei gleicher Familie geht das gut mit dem Staffelstab: Wer allein spielt, hat danach den neueren Stand, und der andere lädt ihn beim nächsten Treffen. Spielen beide getrennt weiter, entstehen zwei Zeitlinien und eine geht verloren. Das Spiel warnt dann: „Dein Partner hat neuer gespielt.“
   - Bei **zwei Familien** und „allein spielbar“ ruht die andere Familie. Ihre Schiffe liegen im Hafen, Kontore und Betriebe arbeiten weiter. Oder der Computer steuert sie vorsichtig, so wie die Handelshäuser.

## Was wir technisch brauchen

### 1. Verbindung zwischen den Geräten

| Weg | Was es braucht | Gut | Schlecht |
|---|---|---|---|
| **A: Direktverbindung (WebRTC) mit Raum-Code** | einen Vermittler fürs erste Händeschütteln, z. B. den kostenlosen PeerJS-Dienst, dazu einen öffentlichen STUN-Dienst | kein eigenes Konto, Daten gehen direkt von Gerät zu Gerät, schnell | fremder Dienst, in manchen Handynetzen klappt die Direktverbindung nicht. Dann braucht es einen TURN-Weiterleiter, und der braucht ein Konto. |
| **B: kleiner eigener Server (WebSocket)** | ein kostenloses Konto, z. B. Cloudflare (Worker mit Durable Object) oder Firebase Realtime Database | zuverlässig in jedem Netz, Login und Online-Speicher gleich mit dabei | Konto anlegen, etwas Einrichtung, Daten liegen bei einem Anbieter |
| **C: Verbindungscode zum Kopieren** | nichts außer STUN: Code hin und zurück schicken, wie beim Spielstand-Code | ganz ohne Vermittler | umständlich, klappt nicht in jedem Netz, nur zum Ausprobieren |

**Empfehlung:** zum Ausprobieren Weg A, wenn es ernst wird Weg B.

### 2. Ein Gerät rechnet, beide sehen (Gastgeber)

- Das Spiel würfelt viel (Preise, Wetter, Piraten). Würden beide Geräte selbst rechnen, liefen die Welten nach Sekunden auseinander.
- Deshalb rechnet nur der **Gastgeber** die Welt. Der **Gast** schickt nur seine Befehle und bekommt den Stand zurück.
- Der Gastgeber schickt etwa zweimal pro Sekunde, was sich geändert hat (Schiffe, Kasse, Markt), und alle paar Sekunden den ganzen Stand. Gepackt sind das 10 bis 20 KB, so wie beim Spielstand-Code.
- Bricht die Verbindung ab, hält das Spiel an, und beide behalten den letzten Stand. Jeder kann beim nächsten Mal Gastgeber sein.

### 3. Befehle statt direkter Aufrufe (der größte Umbau)

- Heute ruft jeder Knopf die Spielregeln direkt auf, an etwa 120 Stellen in `main.js`, `panels.js`, `city.js` und `battle.js`.
- Für Mehrspieler läuft jeder Knopf über eine Befehlsliste, etwa `cmd("kauf",{schiff,ware,menge})`. Allein wird der Befehl sofort ausgeführt. Als Gast geht er an den Gastgeber.
- Das lohnt sich auch ohne Mehrspieler: Rückgängig machen, Wiederholungen ansehen und Tests werden leichter.

### 4. Gemeinsame Zeit

- **Tempo:** Es gilt das kleinere der beiden gewählten Tempi, oder der Gastgeber bestimmt. Pause gilt, wenn einer sie drückt, mit Hinweis beim anderen.
- **Seegefecht zum Selbststeuern:** Die Welt hält für beide an. Der andere schaut zu oder kämpft mit, wenn sein Schiff in der Nähe ist. Oder im Mehrspieler gibt es nur den Schnellkampf.
- Stadt betreten, Markt und Dialoge laufen nebenher und halten nichts an.

### 5. Zwei Familien im Spielstand

- Heute gibt es genau einen Spieler: `S.gold`, `S.ships`, `S.kon`, `S.rep`, `S.rank`, Aufträge, Kapitäne, Karriere.
- Für zwei Familien kommen diese Felder in `S.fam[0]` und `S.fam[1]`, und jede Regel bekommt mit, für welche Familie sie gilt. Markt, Wetter, Piraten und Städte bleiben gemeinsam.
- Bürgermeister, Eldermann und Wahlen: Beide können kandidieren, auch gegeneinander.
- Der Aufwand ist sehr groß, weil fast jede Funktion in `logic.js` betroffen ist. Deshalb kommt das erst nach dem Koop.

### 6. Anmelden

- **Ohne Server** gibt es kein echtes Login. Stattdessen legt einer ein Partnerspiel mit Namen an und bekommt einen Raum-Code. Der andere gibt den Code ein. Beide Geräte merken sich „Partnerspiel mit …“.
- **Mit Server** (Weg B) geht echtes Login, mit Google-Konto oder Link per E-Mail. Dazu kommen Spielstände online und das Einladen eines Partners per Link.

### 7. Oberfläche

- Schiffe des Partners in seiner Farbe, mit Namen über dem Schiff. Anzeige „Partner ist da“ oder „Partner fehlt“.
- Kurznachrichten und Zeichen auf der Karte, etwa „Treffen in Bergen“ oder ein gesetzter Pin.
- Das Logbuch zeigt, wer was getan hat.
- Karriere zu zweit mit gemeinsamen Aufgaben, z. B. „zwei Schiffe zugleich in Kopenhagen“, „Geleitzug zu zweit durch den Sund“ oder „einer kauft, der andere verkauft am selben Tag“.

### 8. Testen

- Im Test laufen zwei Browserfenster gleichzeitig (Playwright kann das). Ein Verbindungsabbruch wird nachgestellt, und am Ende werden beide Stände verglichen.

## Fahrplan (Vorschlag)

1. **Staffelstab** (klein, ohne Server): Ein Spielstand wird zum „Partnerspiel“. Der Code zeigt dann „zuletzt gespielt von …“, und beim Einfügen eines älteren Codes warnt das Spiel.
2. **Befehlsliste** (groß, aber die Grundlage für alles Weitere).
3. **Koop gleichzeitig**, gleiche Familie, über Weg A oder B (groß).
4. **Zwei Familien** gleichzeitig (sehr groß).
5. **Login und Online-Speicher**, falls gewünscht (mittel, mit Weg B).

## Entscheidungen für dich (wenn es so weit ist)

- Weg A ohne eigenes Konto, aber mit fremdem Vermittler, oder Weg B mit eigenem kostenlosem Konto bei Cloudflare oder Firebase?
- Zuerst Koop (gleiche Familie) oder gleich zwei Familien?
- Tempo: bestimmt der Gastgeber oder gilt das kleinere Tempo?
- Seegefecht im Mehrspieler: Hält die Welt an, oder gibt es nur den Schnellkampf?
