# 15 Bildaufträge für ChatGPT (Stand 26.12.2026)

Was dem Spiel an Bildern und 3D-Modellen noch fehlt, als fertige Prompts. ChatGPT holt sich diese Liste selbst, arbeitet sie der Reihe nach ab und lädt nach jedem zweiten Auftrag hoch. Eingebaut wird danach von Claude (letzter Abschnitt).

Startprompt zum Einfügen:

```
Arbeite im GitHub-Repo IchWarNivek1302/kenilzia, Branch main. Lies zuerst werkzeug/bildauftraege.md ganz. Dort stehen die Regeln und 15 Aufträge (Bilder und 3D-Modelle) mit fertigen Prompts.
Arbeite sie selbstständig der Reihe nach ab. Fang beim ersten an, dessen Dateien in werkzeug/bildbogen/neu/ noch fehlen. Erstellen, selbst prüfen, unter dem genannten Dateinamen dort speichern.
Nach jedem 2. Auftrag Commit und Push auf main, danach sofort mit dem nächsten weitermachen. Nicht auf mich warten, nichts zurückfragen, keine Testbilder zeigen.
Ändere sonst nichts im Repo, vor allem keinen Spielcode.
Melde dich erst, wenn alle 15 hochgeladen sind, mit einer kurzen Liste. Stoppt dich ein Limit, lade alles Fertige hoch und nenn mir die nächste Nummer. Schreibe ich dann „weiter“, machst du genau dort weiter.
```

## Rules (valid for all 15 orders, read them first)

1. Repository `IchWarNivek1302/kenilzia`, branch `main`. Pull first. You only ADD files: results in `werkzeug/bildbogen/neu/`, your own scripts in `werkzeug/schiffe3d/`. Never change or delete anything else: no game code, no `img/`, no lists, no documentation. Other documents in the repo explain how the game itself is changed (tests, version number, notes). They do not apply to these orders.
2. Where to start: run `python3 werkzeug/bildcheck.py` (needs only numpy and Pillow). It checks all orders and names the next open one ("Weiter mit Auftrag N"). Never redo an order that is already there. If you cannot run scripts, look into the folder and start with the first order whose files are missing.
3. For every order: open the reference pictures named there (they are in the repo), give them to the image generator as reference images, use the prompt exactly as written, one picture at a time. If your tool cannot read WebP, convert the references to PNG outside the repo first. Save the original result as PNG under exactly the given file name: full resolution, not scaled, not cropped, not re-coloured.
4. Check every result before you go on: run the check for this order (`python3 werkzeug/bildcheck.py 3`) and look at the picture yourself. Right number of fields in the right order? Nothing cut off, nothing touching its neighbour? Background flat magenta? No text, no letters? If something is wrong ("PRÜFEN"), make it again with a short correction. At most two new tries per picture, then keep the best one and mention it in the final list.
5. Upload after every second order, that is after 2, 4, 6, 8, 10, 12, 14 and at the end after 15: one commit (message like `Bildaufträge 3 und 4`), `git pull --rebase`, push to `main`. Then start the next order IMMEDIATELY in the same run.
6. Do not stop in between, do not ask anything, do not wait for an answer, do not show pictures for approval. Decide small things yourself.
7. If a push to `main` is refused, push to the branch `bilder` instead, keep using it and say so at the end.
8. If the image limit is used up: go on with the 3D orders 13 to 15 as far as they work without new pictures (paint the textures with your script), upload everything that is finished and tell me the next open number. When I write "weiter", run the check script and continue there.
9. Everything is your own work: no downloaded pictures, textures or models, nothing from other games or films, no real persons, no brand names.
10. Final answer only when all 15 are uploaded: a short list with number, file and "ok" or what is not perfect.

## Bilder

### 1. Karte: Städte 1 bis 12
Bild. Datei: `karte-staedte-1.png`. Referenzen: `img/karte/orte/mauerstadt.webp`, `img/karte/orte/flussstadt.webp`, `img/karte/orte/heimat.webp`
```
Create 12 small town pictures for the sea map of my medieval trading game, one town per cell.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 4 columns and 3 rows. Every town in the centre of its cell, all at the same scale, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off.
Each town stands on its own small, irregular patch of coast with soft, natural edges. At the lower edge there is a short wooden quay with one or two tiny boats and a narrow strip of shallow water. Seen from above at an angle, exactly like the attached town pictures.
Most important: every town is recognised by ONE big landmark. Show it large and clear, with only 6 to 10 houses around it, so that the town is still recognisable when the picture is only 90 pixels wide. No two towns look alike.
Row 1, from left to right:
1. Bergen: a row of narrow wooden gabled merchants' houses in ochre, red-brown and white, side by side directly on the quay, with a steep dark green mountain right behind them.
2. Sundsvall: small wooden village at a bay with high stacks of logs and planks, dark fir forest behind, a little wooden church.
3. Stockholm: town on a small island with water on all sides, a castle with one big round tower, two wooden bridges.
4. Oulu: snow-covered village of log houses at a frozen river mouth, rows of dark tar barrels, a wooden church with snow on the roof.
Row 2, from left to right:
5. Helsinki: a few log houses and drying nets on smooth grey rocks with some pines, a small stone church with a very steep roof.
6. Novgorod: red-brown brick fortress wall with pointed wooden tower roofs, behind it a white stone church with five helmet-shaped domes, the middle one golden, a wooden bridge over a river.
7. Tallinn: high grey limestone town wall with many round towers with pointed red roofs, a castle on a rock above it, one very tall and thin church spire.
8. Riga: brick town at a wide river with three tall church spires close together, stepped gables, timber rafts at the quay.
Row 3, from left to right:
9. Memel: square red brick castle with four round corner towers directly at the water, pale sand dunes and a few fishermen's huts next to it.
10. Koenigsberg: huge red brick castle on a hill with one tall slim tower, below it a river island with a brick cathedral.
11. Luebeck: red brick town gate with two thick round towers with pointed dark roofs in front, behind it a brick church with two equal tall green spires.
12. Danzig: huge dark wooden harbour crane between two round brick towers directly at the quay, behind it a massive brick church with one blunt tower.
Style: exactly like the attached pictures from my game: hand-painted miniature of the time around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the towns themselves, no grid lines, no text, no names, no numbers, no flags with emblems, no frame.
```

### 2. Karte: Städte 13 bis 24
Bild. Datei: `karte-staedte-2.png`. Referenzen: `img/karte/orte/mauerstadt.webp`, `img/karte/orte/flussstadt.webp`, dazu dein fertiges `werkzeug/bildbogen/neu/karte-staedte-1.png` (gleicher Maßstab, gleicher Stil)
```
Create 12 more small town pictures for the sea map of my medieval trading game, one town per cell. They belong to the same set as the attached finished sheet: same scale, same style, same camera, same light.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 4 columns and 3 rows. Every town in the centre of its cell, all at the same scale, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off.
Each town stands on its own small, irregular patch of coast with soft, natural edges. At the lower edge there is a short wooden quay with one or two tiny boats and a narrow strip of shallow water.
Most important: every town is recognised by ONE big landmark. Show it large and clear, with only 6 to 10 houses around it, so that the town is still recognisable when the picture is only 90 pixels wide. No two towns look alike, and none looks like a town on the attached sheet.
Row 1, from left to right:
1. Stettin: pale castle with several towers high above a river, below it a steep little town with a brick church, wooden quay with barrels.
2. Rostock: brick town wall with one tall square gate tower with a pointed roof, behind it one extremely high slim church spire, a row of stepped gable warehouses.
3. Copenhagen: round castle wall on its own tiny islet in the harbour, reached by a wooden bridge, white houses with red roofs on the shore behind it.
4. Ribe: small half-timbered town on flat green marshland at a narrow winding river, a cathedral with one heavy square brick tower.
Row 2, from left to right:
5. Aalborg: yellow and red half-timbered houses at a fjord, many herring barrels and drying fish on the quay, a white church with a slim spire.
6. Oslo: grey stone castle on a steep rocky headland above the water, a small wooden town at its foot, fir trees.
7. Visby: complete grey limestone ring wall with many square towers running down a slope to the sea, inside it a church with three dark towers.
8. Hamburg: town between canals with small bridges, five slim green church spires, narrow warehouses with hoists directly at the water.
Row 3, from left to right:
9. Bremen: big town hall with arcades, in front of it a tall stone statue of a knight with sword and shield, behind it a cathedral with two pointed towers.
10. Cologne: big town at a wide river with a half-round town wall, a huge unfinished Gothic cathedral with a wooden crane on its tower stump.
11. London: long stone bridge with many arches and houses built on it, next to it a square white fortress tower with four small corner turrets.
12. Edinburgh: dark grey castle on top of a steep black rock, one long street of tall stone houses running downhill from it.
Style: hand-painted miniature of the time around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the towns themselves, no grid lines, no text, no names, no numbers, no flags with emblems, no frame.
```

### 3. Sechs fehlende Häuser für die Stadt
Bild. Datei: `haeuser-neu.png`. Referenzen: `img/stadt/werk/schneider.webp`, `img/stadt/werk/kuerschner.webp`, `img/stadt/haus/schmiede.webp`
```
Create 6 buildings for my medieval town, one building per cell.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 3 columns and 2 rows. Every building in the centre of its cell, all at the same scale, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off.
Isometric view from above, exactly the same camera angle and the same orientation of the house as in the attached pictures (2:1 isometric, about 30 degrees). Like there, every building stands on its own small irregular patch of ground with a few things that show what is done here. All six are about as big as the attached houses.
Row 1, from left to right:
1. Hospital of the Holy Spirit: long red brick house with stepped gables, a small bell turret on the ridge, tall pointed windows, an open arcade with a bench, a little herb garden with a low wattle fence, white linen on a line, a simple wooden cross on the gable.
2. Ironworks: stone smelting furnace with a thick smoking chimney and orange glow in its mouth, a wooden water wheel that drives the bellows, a shed roof, heaps of dark ore and charcoal, stacked iron bars.
3. Trapper's lodge: log cabin with a steep shingle roof, furs stretched on round wooden frames along the wall, snowshoes and snares, antlers above the door, a chopping block with firewood.
Row 2, from left to right:
4. Spice merchant's house: narrow half-timbered house with a wide open shop front on the ground floor, open sacks with red, yellow and brown spices, brass scales on the counter, shelves with jars, a hoist beam under the gable with a hanging bale.
5. Sail loft: long and high timber hall with a wide open gate, a huge off-white sail spread out over trestles in front of it, a second one hanging from a beam, rolls of canvas, coils of rope.
6. Sand pit: shallow pit with pale, almost white sand, a wooden ramp, a wheelbarrow, a big slanted sieve on a frame, filled sacks, a small open shed with a plank roof.
Style: exactly like the attached pictures from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
No people, no animals. Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the buildings, no grid lines, no text, no numbers, no frame.
```

### 4. Kleine Inseln fürs Seegefecht, Sommer und Winter
Zwei Bilder. Dateien: `inseln.png`, `inseln-winter.png`. Referenz: `img/gefecht/berg1.webp`

Erstes Bild, `inseln.png`:
```
Create 6 small islands for the sea battles in my game, one island per cell.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 3 columns and 2 rows. Every island in the centre of its cell, all about equally large, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off.
View from high above like a drone photo, camera about 50 degrees above the horizon, no perspective distortion, exactly the look of the attached rock island: realistic, fine detail, muted natural colours, soft daylight from the upper left.
Show only the land above the waterline. Where the beach ends, the background begins with a clean, irregular shoreline. No water, no foam, no shallow water, no reflection, no shadow on the background.
Irregular, natural outlines with small bays and points, never round like a coin. Every island has a different shape.
Row 1, from left to right:
1. Low sandbank with pale sand, dune grass and a few washed-up branches.
2. Skerry of smooth, rounded grey and reddish granite with moss, lichen and two small crooked pines.
3. Densely wooded island with dark spruces and a narrow stony beach with boulders.
Row 2, from left to right:
4. Flat green island with juniper bushes and heather, a sand beach on one side and a low cliff on the other side.
5. Rocky island with the overgrown ruin of a small stone chapel and a few birches.
6. Tropical island with white sand, six to eight coconut palms and low green bushes.
No people, no animals, no boats. Flat pure magenta (#FF00FF) background everywhere, no magenta or pink on the islands, no grid lines, no text, no numbers, no frame.
```
Zweites Bild, `inseln-winter.png` (Referenz ist das fertige `inseln.png`):
```
Show exactly the attached picture once more in deep winter: the same six islands, at the same place, in the same size, with the same outline, the same rocks and trees.
Snow lies on the ground, on the branches and on top of the rocks, the birches are bare, there is a little ice on the stones at the shore. The steep sides of the rocks stay dark. Island 6 with the palms stays exactly as it is, without snow.
Same camera, same light, same layout with 3 columns and 2 rows. Flat pure magenta (#FF00FF) background everywhere, also around the snowy shore, no text, no frame.
```

### 5. Übersee 1: Norden und Atlantik
Bild. Datei: `uebersee-1.png`. Referenzen: `img/quests/q-schiffbruch.webp`, `img/quests/q-messe.webp`
```
Create one landscape image (3:2), highest resolution, divided into 4 equal pictures (2 columns, 2 rows). The pictures are separated by straight, pure magenta (#FF00FF) lines, about 16 pixels wide. Each picture is a complete scene of its own and fills its field right up to the edge. The most important things are in the middle, because the edges get cropped later.
The scenes show what medieval sailors see when they arrive in a distant place around the year 1400.
1. Top left, Iceland: black lava shore with steaming hills, turf-roofed huts, sheep, wooden racks with dried fish, grey sky with one bright gap.
2. Top right, Greenland: deep blue fjord with icebergs, two men in skin kayaks, walruses on an ice floe, small huts of stone and turf, low golden sun.
3. Bottom left, the coast of North America: endless dark forest behind morning mist, a sandy bay with bark canoes and round bark-covered houses, people offer beaver furs and strings of shell beads.
4. Bottom right, an Atlantic island: steep green volcano slopes that fall into the sea, terraces with vines and sugar cane, a dragon tree, a small white chapel, sailors fill water barrels at a waterfall.
In every scene a wooden one-masted cog with one plain off-white square sail lies at anchor in the background. The local people are shown with dignity, as traders, fishers and craftspeople in the everyday clothes of their region, at eye level with the sailors. No violence.
Style: exactly like the attached scenes from my game: detailed digital painting with realistic light, muted natural colours, calm atmosphere, many small details. Not photorealistic, not cartoonish, no bright colours. No text, no numbers, no emblems, no frame around the whole image.
```

### 6. Übersee 2: Karibik und Afrika
Bild. Datei: `uebersee-2.png`. Referenzen: `img/quests/q-messe.webp`, dazu dein fertiges `werkzeug/bildbogen/neu/uebersee-1.png` (gleicher Stil)
```
Create one landscape image (3:2), highest resolution, divided into 4 equal pictures (2 columns, 2 rows). The pictures are separated by straight, pure magenta (#FF00FF) lines, about 16 pixels wide. Each picture is a complete scene of its own and fills its field right up to the edge. The most important things are in the middle, because the edges get cropped later.
The scenes show what medieval sailors see when they arrive in a distant place around the year 1400. Same style and light as the attached finished sheet.
1. Top left, the Caribbean: white beach and clear turquoise water, palms, huts with palm-leaf roofs, hammocks, two parrots, and on a cliff in the background a stepped stone temple at the edge of the jungle.
2. Top right, the Guinea coast: wide beach with surf, long painted fishing canoes, a town with clay walls and palm-leaf roofs, a busy market with small gold scales, pepper grains and bronze work, warm haze.
3. Bottom left, the southern cape: flat-topped mountain with a blanket of clouds, stormy bay, seals and penguins on the rocks, sailors fill water barrels at a stream.
4. Bottom right, East Africa: town of white coral stone houses with carved wooden doors, sailing dhows lying on the sand at low tide, stacked mangrove poles, merchants with scales in the shade.
In every scene a wooden one-masted cog with one plain off-white square sail lies at anchor in the background. The local people are shown with dignity, as traders, fishers and craftspeople in the everyday clothes of their region, at eye level with the sailors. No violence, no prisoners.
Style: detailed digital painting with realistic light, muted natural colours, calm atmosphere, many small details. Not photorealistic, not cartoonish, no bright colours. No text, no numbers, no emblems, no frame around the whole image.
```

### 7. Übersee 3: Orient und Süden
Bild. Datei: `uebersee-3.png`. Referenzen: `img/quests/q-messe.webp`, dazu dein fertiges `werkzeug/bildbogen/neu/uebersee-1.png` (gleicher Stil)
```
Create one landscape image (3:2), highest resolution, divided into 4 equal pictures (2 columns, 2 rows). The pictures are separated by straight, pure magenta (#FF00FF) lines, about 16 pixels wide. Each picture is a complete scene of its own and fills its field right up to the edge. The most important things are in the middle, because the edges get cropped later.
The scenes show what medieval sailors see when they arrive in a distant place around the year 1400. Same style and light as the attached finished sheet.
1. Top left, North Africa: white town with high walls and a square minaret above a harbour, slim galleys at the quay, a market with red leather, carpets, coral and camels.
2. Top right, Arabia: harbour in the crater of an old volcano, bare dark rocks, white flat-roofed houses, dhows, camels carrying sacks of incense, a smoking incense bowl in the foreground.
3. Bottom left, India: river mouth with palms, pepper market with heaps of colourful spices under cloth roofs, an elephant carries timber, a carved temple tower in the background, ships from many countries.
4. Bottom right, a great harbour of the Mediterranean: marble palaces and stone quays, galleys with many oars, merchants with silk and glass, warm evening light on the water.
In every scene a wooden one-masted cog with one plain off-white square sail lies at anchor in the background. The local people are shown with dignity, as traders, fishers and craftspeople in the everyday clothes of their region, at eye level with the sailors. No violence, no prisoners.
Style: detailed digital painting with realistic light, muted natural colours, calm atmosphere, many small details. Not photorealistic, not cartoonish, no bright colours. No text, no numbers, no emblems, no frame around the whole image.
```

### 8. Ereignisbilder für die Fenster
Zwei Bilder. Dateien: `ereignisse-1.png`, `ereignisse-2.png`. Referenzen: `img/quests/q-hansetag.webp`, `img/quests/q-pest.webp`

Erstes Bild, `ereignisse-1.png`:
```
Create one landscape image (3:2), highest resolution, divided into 4 equal pictures (2 columns, 2 rows). The pictures are separated by straight, pure magenta (#FF00FF) lines, about 16 pixels wide. Each picture is a complete scene of its own and fills its field right up to the edge. The most important things are in the middle, because the edges get cropped later.
Scenes from the life of a Hanseatic merchant on the Baltic Sea around the year 1400:
1. Top left, election of the mayor: vaulted Gothic council hall, councillors in fur-trimmed robes step up one after another and drop a token into a wooden chest, tense faces, candlelight.
2. Top right, regatta: three small one-masted sailing ships race side by side around a wooden beacon, leaning in the wind, spray, a cheering crowd with plain coloured cloths on the harbour wall.
3. Bottom left, duel at sea: two single warships face each other at dawn on a calm, misty sea, the crews stand silently at the rail, no shot has been fired yet.
4. Bottom right, price war: two rival merchants try to outbid each other at the market, each in front of his own high pile of sacks and barrels, laughing townspeople all around.
Style: exactly like the attached scenes from my game: detailed digital painting with realistic light, muted natural colours, dense atmosphere, many small details. Not photorealistic, not cartoonish, no bright colours. No text, no letters on signs, no numbers, no emblems, no frame around the whole image.
```
Zweites Bild, `ereignisse-2.png` (Referenz zusätzlich das fertige `ereignisse-1.png`):
```
Create one landscape image (3:2), highest resolution, divided into 4 equal pictures (2 columns, 2 rows). The pictures are separated by straight, pure magenta (#FF00FF) lines, about 16 pixels wide. Each picture is a complete scene of its own and fills its field right up to the edge. The most important things are in the middle, because the edges get cropped later. Same style and light as the attached finished sheet.
Scenes from the life of a Hanseatic merchant around the year 1400:
1. Top left, search for a stolen ship: harbour tavern at night, an old sailor bends over a sea chart and secretly shows a captain a place with his finger, one candle, a few coins, rain on the window.
2. Top right, defence of the town: harbour tower and town wall fire at an approaching pirate fleet with dark, patched sails, townspeople carry stones and buckets, smoke drifts over the water.
3. Bottom left, corsairs: two slim galleys with many oars and triangular sails come out from behind a rocky cape and chase a cog, southern sea, harsh light.
4. Bottom right, return of the expedition: weather-beaten ship with patched sails at the home quay, sailors carry a parrot in a cage, tusks, spice sacks and chests ashore, amazed townspeople, a woman hugs a sailor.
Style: detailed digital painting with realistic light, muted natural colours, dense atmosphere, many small details. Not photorealistic, not cartoonish, no bright colours. No blood, no dead people, no text, no numbers, no emblems, no frame around the whole image.
```

### 9. Raritäten 1
Bild. Datei: `raritaeten-1.png`. Referenzen: `img/waren/13.webp`, `img/waren/19.webp`, `img/waren/28.webp`, `img/waren/36.webp`
```
Create 24 icons of rare goods for my medieval trading game, one per cell.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 6 columns and 4 rows. Every icon in the centre of its cell and about equally large, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off. All 24 cells are filled.
Every icon is one clear, compact object that is still recognisable at 40 pixels.
Row 1: 1. hunting falcon with a leather hood on a small perch, 2. bulging linen sack with white eider down and a few feathers, 3. two walrus tusks tied together with a cord, 4. one long spiral narwhal tusk, 5. small clay jar with white whale wax, 6. bundle of dark, long baleen plates.
Row 2: 7. stack of shiny brown beaver furs tied with a cord, 8. broad moose antlers, 9. strings of white and dark blue shell beads, 10. bundle of large, dried brown tobacco leaves, 11. rolled-up striped hammock with rope ends, 12. red and blue parrot on a branch.
Row 3: 13. cut-open cocoa pod with beans, 14. carved green jade pendant on a cord, 15. two logs with bark and glowing red heartwood, 16. rolls of cork bark, 17. small bowl with red saffron threads, 18. rolled red goat leather.
Row 4: 19. white cone of sugar with a piece of sugar cane, 20. dark red lumps of resin in a small bowl, 21. basket with grey lichen and a skein of dark blue-violet wool, 22. grey, waxy lump of ambergris in an open wooden box, 23. small sack with reddish brown pepper-like grains, 24. leather pouch from which gold dust runs.
Style: exactly like the attached icons from my game: painted game icon with rich but natural colours, soft highlights, thin dark outline, seen slightly from above, light from the upper left.
Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the objects, no grid lines, no text, no numbers, no frame.
```

### 10. Raritäten 2
Bild. Datei: `raritaeten-2.png`. Referenzen: `img/waren/13.webp`, `img/waren/28.webp`, dazu dein fertiges `werkzeug/bildbogen/neu/raritaeten-1.png` (gleicher Stil, gleiche Größe)
```
Create 24 more icons of rare goods for my medieval trading game, one per cell. They belong to the same set as the attached finished sheet: same style, same size, same light.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 6 columns and 4 rows. Every icon in the centre of its cell and about equally large, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off. All 24 cells are filled.
Every icon is one clear, compact object that is still recognisable at 40 pixels.
Row 1: 1. two smooth ivory tusks, 2. bronze head of a king with a high collar of beads, 3. folded raffia cloth with a woven geometric pattern, 4. three raw gold nuggets, 5. bundle of straight reddish wooden poles tied with rope, 6. small bowl with pale yellow grains of incense and a thin wisp of smoke.
Row 2: 7. clay jar with red-brown lumps of myrrh, 8. open oyster with white pearls, 9. two folded bolts of shiny silk in dark red and gold, 10. three clear, sparkling diamonds, 11. ginger root, 12. three dark blue blocks of indigo dye.
Row 3: 13. bundle of cinnamon sticks tied with a cord, 14. three blue sapphires, 15. two nutmegs, one cut open with red mace around it, 16. small wooden scoop with cloves, 17. white porcelain vase with blue painting, 18. branch of red coral.
Row 4: 19. hand mirror with a carved golden frame, 20. water barrel with a wooden ladle, 21. open sack with round ship's biscuits, 22. small open medicine chest with bottles and herbs, 23. half unrolled sea chart with a pair of brass dividers, 24. strings of colourful glass beads.
Style: painted game icon with rich but natural colours, soft highlights, thin dark outline, seen slightly from above, light from the upper left.
Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the objects, no grid lines, no text, no letters on the chart, no numbers, no frame.
```

### 11. Fischerei am Ufer, drei Ausbaustufen, von beiden Seiten
Zwei Bilder. Dateien: `fischerei-haus.png`, `fischerei-haus-land.png`. Referenzen: `img/stadt/haus/fischer.webp`, `img/stadt/geb/kran.webp`

Erstes Bild, `fischerei-haus.png`:
```
Create three upgrade levels of a medieval fishery that stands directly at the water's edge, side by side in one wide landscape image, highest resolution.
Isometric view from above, exactly the same camera angle as in the attached pictures (2:1 isometric, about 30 degrees). The shore runs from the upper left to the lower right. The land is on the upper right side, the water is on the lower left side. Each hut stands on the land edge and its wooden jetty on stilts reaches out to the lower left over the water.
Left, level 1: small dark timber hut with a thatched roof, short jetty, one drying rack with nets.
Middle, level 2: larger hut with an open work area, longer jetty with a small wooden hand crane, two drying racks, barrels and fish baskets.
Right, level 3: two joined buildings with a shingle roof and a smoking chimney, wide jetty with a covered landing place, a crane, many racks with nets and hanging fish, stacked barrels.
Style: exactly like the attached pictures from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Leave out the water completely: only hut, jetty, stilts and equipment. No boats, no people. Same scale for all three, wide empty gap between them, nothing touches its neighbour, nothing is cut off. Flat pure magenta (#FF00FF) background everywhere, also between the stilts and through the nets. No shadow on the background, no text, no frame.
```
Zweites Bild, `fischerei-haus-land.png` (Referenz ist das fertige `fischerei-haus.png`):
```
Show the same three huts from the attached picture once more, now seen from the land side: the water is behind them on the upper right, the jetty leads away from the viewer to the upper right, the back of the huts faces the viewer. Same buildings, same equipment, same scale, same order from left to right, same camera height, same light, same painted style.
Leave out the water completely. No boats, no people. Wide empty gap between them, nothing touches its neighbour, nothing is cut off. Flat pure magenta (#FF00FF) background everywhere, also between the stilts and through the nets. No shadow on the background, no text, no frame.
```

### 12. Zwölf Bittsteller fürs Pfandhaus
Bild. Datei: `bittsteller.png`. Referenzen: `img/karriere/f1.webp`, `img/karriere/f8.webp`, `img/karriere/f14.webp`, `img/karriere/f20.webp`
```
Create 12 portraits of ordinary townspeople around the year 1400 who come to the pawnbroker to borrow money, one portrait per cell.
Layout: one landscape image (3:2), highest resolution, as a clean invisible grid of 4 columns and 3 rows. Every portrait in the centre of its cell, all heads equally large, wide empty space between the cells, nothing touches or overlaps the next cell, nothing is cut off at the top or at the sides.
Exactly like the attached portraits: head and shoulders down to the chest, slightly turned to one side, serious, honest faces, cleanly cut out, the lower edge ends in a straight line.
Row 1, from left to right:
1. shoemaker, about 45, thin, leather apron, short brown beard. 2. widow, about 50, black veil, tired eyes. 3. fisherman, about 60, weather-beaten, wool cap, grey beard. 4. cooper, about 35, broad shoulders, rolled-up sleeves.
Row 2, from left to right:
5. shopkeeper woman, about 40, white headscarf, bunch of keys on a cord. 6. blacksmith, about 50, bald, soot on the face, heavy leather apron. 7. baker, about 30, round face, flour on cap and shoulders. 8. ropemaker, about 25, lean, a coil of hemp rope over the shoulder.
Row 3, from left to right:
9. dyer, about 55, blue stains on hands and sleeves, long face. 10. tanner woman, about 35, strong, brown headscarf, leather apron. 11. carpenter, about 40, felt hat, wooden set square under the arm. 12. brewer, about 60, stout, red cheeks, grey moustache.
All persons are invented and do not resemble any real person.
Style: exactly like the attached portraits from my game: painted, semi-realistic, muted natural colours, soft light from the upper left. Not a photo, not cartoonish.
Flat pure magenta (#FF00FF) background everywhere, no shadow on the background, no magenta or pink on the persons, no grid lines, no text, no numbers, no frame.
```

## 3D models

Rules for the three 3D orders:
- Build the models with your own Python script (numpy and Pillow, like your `werkzeug/schiffe3d/hulk.py` with `raster.cpp`). If you have a 3D generator tool of your own, you may use it, as long as the limits below are kept. Save scripts as `werkzeug/schiffe3d/<name>.py`.
- The result is one `.glb` file (glTF 2.0 binary) per order. Every part is its own node with its own mesh and exactly the given name. Metres, +Y up, front or bow towards +X. Origin where the order says. Mesh coordinates are local to the part, the nodes may be moved side by side.
- Triangles with POSITION, NORMAL and TEXCOORD_0, base colour texture embedded in the file as PNG or JPG, one texture for all parts of an order, at most 2048 x 2048. No extensions (no Draco, no Meshopt, no KTX2), no skeleton, no animation, no lights, no cameras. If no library is there, write the file yourself with `struct` and `json`.
- Closed, clean meshes without holes and without inside-out faces, smooth normals on round parts, no stretched textures. It must look good from all sides.
- Light in the texture is soft and even, no hard shadows, because my game adds its own light.
- The preview PNG shows every part in 4 views (columns = parts, rows = front right, front left, back left, back right), camera 30 degrees above the horizon, light from the upper left, transparent or magenta background.
- Work like this: first render one view for yourself, compare it with your photo sheet, improve shape and texture until it looks right, then write the final files. At most about 45 minutes per order, then upload the best state and go on.

### 13. Mannschaft fürs Deck
3D. Dateien: `mannschaft.glb`, `mannschaft.png` (Vorschau). Mit dem Bildgenerator zuerst als Vorlage für Formen und Farben: `mannschaft-foto.png`. Referenzen: `img/stadt/lauf/matrose_0_0.webp`, `img/stadt/arbeit/wache.webp`
```
Reference sheet: eight medieval sailors around the year 1400, full body, standing side by side in one row in one wide landscape image, highest resolution, realistic, even soft light, muted natural colours, plain light grey background, no text: sailor with a wool cap and one hand on his hip; sailor shading his eyes with one hand; sailor leaning back and pulling a rope; older helmsman with both hands forward; captain with a long dark red coat, feathered hat and one arm pointing ahead; crossbowman with a padded jacket and an iron kettle hat, aiming; fighter with a raised short sword and a small round shield; rower sitting with both arms pulled in. All persons are invented.
```
Then build the models:
```
Build 8 low-poly figures for the decks of my ships. In the game they are only 10 to 40 pixels tall, so clear silhouettes and strong poses matter more than fine details. Every figure is one separate mesh in its fixed pose.
Node names and poses:
- matrose_steht: sailor with a wool cap, one hand on his hip
- matrose_ausguck: sailor shades his eyes with one hand and looks ahead
- matrose_tau: sailor pulls with both hands, the body leans back (without the rope)
- steuermann: older sailor, both hands forward at belt height as if holding a tiller (without the tiller)
- kapitaen: long dark red coat, hat with a feather, one arm points ahead
- schuetze: padded jacket, iron kettle hat, aims a crossbow
- enterer: fighter in mid-stride, raised short sword, small round shield
- ruderer: sits and pulls with both arms (without bench and oar)
1.75 m tall, natural proportions, but head, hands and feet about 15 percent larger so that they stay readable when small. At most 900 triangles each. Faces only hinted at. One shared texture of 1024 x 1024 for all eight: skin, hair, linen, wool, leather, iron, muted natural colours, painted folds.
Origin on the ground between the feet, for the ruderer under the seat. All look towards +X.
```

### 14. Kleine Boote
3D. Dateien: `boote.glb`, `boote.png` (Vorschau). Mit dem Bildgenerator zuerst als Vorlage für Formen und Texturen: `boote-foto.png`. Referenzen: `img/stadt/gasse/ruderboot.webp`, `werkzeug/bildbogen/neu/schiff-kogge-0.png`
```
Reference sheet: four small medieval boats around the year 1400 in one landscape image, highest resolution, 2 columns and 2 rows, wide space between them, photographed from the front right, camera about 30 degrees above the horizon, no perspective distortion, soft even light without strong shadows, so that the surfaces can be used as textures. Real wood with grain, tar, wear and iron nails, real hemp rope and linen, natural muted colours. Photographs, not illustrations, no toy look. Top left: open clinker-built rowing boat, 5 m, with two pairs of oars lying inside. Top right: open clinker-built fishing boat, 8 m, short mast with a rolled-up brown sail, nets over the side, baskets with silver fish. Bottom left: flat, wide cargo barge, 12 m, loaded with barrels, sacks and crates, one long steering oar at the stern. Bottom right: raft, 4 m, of lashed beams, planks and two barrels, with a torn cloth on a pole. Cut out completely on a flat pure magenta (#FF00FF) background, no water, no people, no text, no frame. Hulls visible down to the keel.
```
Then build the models:
```
Build 4 boats after your photo sheet, with textures taken from the photos.
Node names:
- ruderboot: open rowing boat, 5 m long, three benches, two pairs of oars lying inside
- fischerboot: open fishing boat, 8 m long, short mast with a rolled-up brown sail, nets over the side, baskets with fish
- prahm: flat, wide cargo barge, 12 m long, barrels, sacks and crates on it, one long steering oar at the stern
- floss: raft, 4 m long, lashed beams, planks and two barrels, a torn cloth on a pole
At most 3000 triangles each. The inside of the open boats is modelled too, with ribs, benches and floor boards. The hull also exists below the waterline.
Origin in the middle of the boat at the height of the waterline, bow towards +X. No people, no water.
```

### 15. Treibgut
3D. Dateien: `treibgut.glb`, `treibgut.png` (Vorschau). Texturen aus deinem `boote-foto.png` oder mit dem Skript gemalt, kein neues Bild nötig
```
Build 6 things that float in the water after a sea battle.
Node names:
- fass: wooden barrel with iron hoops, lying on its side, 0.9 m
- kiste: broken cargo crate with a loose lid, 1 m
- planken: three broken ship's planks lying across each other, 3 m
- mast: broken mast with a yard, ropes and a torn piece of off-white sail lying on the water, 7 m
- beiboot: capsized small rowing boat, keel up, 4.5 m
- ballen: bale of cloth tied up with rope, 0.9 m
At most 800 triangles each. Wet, dark wood, muted natural colours. The parts below the waterline are modelled too.
Origin in the middle at the height of the waterline, so that each part floats about half submerged. No water, no people.
```

## Danach (macht Claude)

Vorher `git pull`, Bögen mit `python3 werkzeug/bildcheck.py` ansehen. `ausschneiden_raster.py` kennt bisher nur Grün und braucht dafür noch Magenta. Spielcode, `sw.js`, `VERSION` und Doku wie immer.

- 1, 2: Reihenfolge wie `T` (0 bis 23), nach `img/karte/orte/s00…s23.webp`, 220 px breit, Winter mit `schnee.py`. `townImg` in `art.js`, in `mapview.js` deutlich größer zeichnen und den Punkt darunter setzen. Eigene Städte behalten ihre Stufenbilder.
- 3: Spital (`building(t,"f",3)`, heute `geb/schule` in `city.js`), Eisenhütte 5, Pelzjägerhaus 14, Gewürzkontor 19, Segelmacherei 32, Sandgrube 35 in `BIZIMG`. Fußpunkte in `city.js`, Winterbild, `W3`.
- 4: nach `img/gefecht`, `umriss.py` rechnet die Uferlinien für `SPBILD`, ersetzt die flachen Inseln aus `isleBild`. Nummer 6 nur, wo `foe.baum` eine Palme ist. Flachwasser und Schaum rechnet das Spiel dazu.
- 5 bis 7: zwölf Bilder 768 x 512 nach `img/uebersee`, Zuordnung zu `XPL`: Island 0. Grönland 1, 2. Nordamerika 3 bis 5. Atlantikinsel 12 bis 15. Karibik 6 bis 8. Guinea 16 bis 19. Kap 20. Ostafrika 21, 22. Nordafrika 11, 31, 32. Arabien 23, 24. Indien 25 bis 28. Mittelmeer 9, 10, 29, 30. Zeigen bei der Ankunft und unter „Bekannte Orte“.
- 8: Kopfbild in den Fenstern Wahl, Regatta, Duell, Preiskampf, Suchkreis, Stadtverteidigung, Korsaren, Heimkehr der Expedition.
- 9, 10: 128 px nach `img/raritaet`. Reihenfolge: Jagdfalke, Eiderdaunen, Walrosszahn, Narwalhorn, Walrat, Fischbein, Biberfelle, Elchgeweih, Muschelperlen, Tabak, Hängematten, Papageien, Kakao, Jade, Rotholz, Kork, Safran, Saffian, Rohrzucker, Drachenblut, Färberflechte, Graue Ambra, Paradieskörner, Goldstaub. Dann Elfenbein, Bronzekopf, Raphiatuch, Rohgold, Mangrovenholz, Weihrauch, Myrrhe, Perlen, Seide, Diamanten, Ingwer, Indigo, Zimt, Saphire, Muskat, Nelken, Porzellan, Korallen, Spiegelglas, dazu Wasserfass, Zwieback, Arzneikasten, Seekarte, Glasperlen für das Expeditionsfenster.
- 11: `fischerei()` in `city.js`, die zweite Ansicht für Städte mit dem Wasser hinten.
- 12: 160 px, Reihenfolge wie `BORROW` in `logic.js`, ins Pfandhaus.
- 13 bis 15: GLB in das Format von `schiff3d.js` umrechnen. Mannschaft auf die Decks (Höhen aus `RUMPF`), im Enterkampf in Bewegung. Boote für Hafen, Fischerei und Piratenverstecke, Treibgut statt der Rechtecke in `paintTreib`.
