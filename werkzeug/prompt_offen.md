# Weitere Prompts für später (Stand 26.12.2026)

**Zuerst dran ist `werkzeug/bildauftraege.md`**, die 15 wichtigsten Bilder und Modelle. Dort stecken schon die Fischerhütten (hier A1) und die kleinen Boote (hier A2 und A4, dort als 3D-Modelle). Übrig für die nächste Runde: A3, C und D.

Zum Kopieren für ChatGPT (oder Gemini). Reihenfolge = Wichtigkeit, jeder Block ist für sich vollständig. **Immer die genannten Bilder anhängen**, sonst passt der Stil nicht. Alle liegen im Repo, einfach herunterladen und in den Chat ziehen.

Fertige Bilder in den Chat mit Claude schicken oder unter dem genannten Namen nach `werkzeug/bildbogen/neu/` legen. Freistellen, Zuschneiden und Einbauen macht Claude. Alles selbst erfinden lassen, nichts aus anderen Spielen übernehmen.

| Teil | Was | Bilder | Wofür |
|---|---|---|---|
| A | Fischerei am Ufer | 1 | Fischer bei der Arbeit (A3), der Rest steht in `bildauftraege.md` |
| B | Sechs Schiffe fremder Bauweise | 12 | freiwillig: Seit kz-165 sind alle sechs in 3D, die Texturen kommen aus den vorhandenen Bildern. Nur wer sie echter haben will, braucht diesen Teil |
| C | Handwerker bei der Arbeit | 6 | Leben vor den Betrieben |
| D | Neue Leute in der Stadt | 8 | mehr Abwechslung auf den Straßen |

Schon fertig und **nicht** nötig: alle zwölf normalen Schiffe, die neun laufenden Figuren (Bauer, Dame, Fischer, Händler, Junge, Magd, Marktfrau, Matrose, Zimmermann) und die Hafenleute.

## A. Fischerei am Ufer

**Seit kz-166 hat jede Stadt ihre Blickrichtung.** Die Bilder unten gelten für Wasser vorn. Wasser rechts macht das Spiel durch Spiegeln. Für Städte mit dem Wasser hinten (Hamburg, Lübeck, Danzig) braucht es dieselben Hütten noch einmal, im selben Chat bestellt mit: `Now the same three huts seen from the land side: the water is behind them on the upper right, the jetty leads away from the viewer.`

### A1. Fischerhütte mit Steg, drei Ausbaustufen
Anhängen: `img/stadt/haus/fischer.webp`, `img/stadt/geb/kran.webp`. Speichern als `fischerei-haus.png`
```
Create three upgrade levels of a medieval fishery that stands directly at the water's edge, side by side in one wide image.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). The shore runs from the upper left to the lower right. The land is on the upper right side, the water is on the lower left side. Each hut stands on the land edge and its wooden jetty on stilts reaches out to the lower left over the water.
Level 1: small dark timber hut with thatched roof, short jetty, one drying rack with nets.
Level 2: larger hut with an open work area, longer jetty with a small wooden hand crane, two drying racks, barrels and fish baskets.
Level 3: two joined buildings with a shingle roof and a smoking chimney, wide jetty with a covered landing place, crane, many racks with nets and hanging fish, stacked barrels.
Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Leave out the water completely: only hut, jetty, stilts and equipment. No boats, no people. Same scale for all three, wide gap between them. Flat pure magenta (#FF00FF) background everywhere, also between the stilts and through the nets. No shadow on the background, no text, no frame.
```

### A2. Fischerboot, vier Richtungen, rudernd und beim Netzeinholen
Anhängen: `img/stadt/gasse/ruderboot.webp`, `img/stadt/lauf/fischer_0_0.webp`. Speichern als `fischerei-boot.png`
```
Create an animation sheet of one small medieval fishing boat with two fishermen, for my game.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees).
The boat is about 5 m long, open, clinker-built, with a short mast without sail, nets and a fish basket inside. The two men look like the attached fisherman. Boat, men and clothes are exactly the same in every cell.
Row 1: the boat faces the lower right. Row 2: lower left. Row 3: upper right. Row 4: upper left.
Column 1 and 2: rowing, oars forward, then oars back. Column 3 and 4: one man leans over the side and pulls in a net full of silver fish, two stages of the same movement.
Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. The waterline of the boat stays at the same height in every cell. No water, no waves. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### A3. Fischer bei der Arbeit am Ufer
Anhängen: `img/stadt/arbeit/fisch.webp`, `img/stadt/arbeit/netz.webp`. Speichern als `fischerei-leute.png`
```
Create an animation sheet of medieval fishery workers for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a man mends a net that hangs on a wooden rack.
Row 2: a woman guts fish at a small table and throws them into a barrel.
Row 3: a man hauls a rope with a net, leaning back.
Row 4: a man carries a full fish basket on his shoulder and sets it down.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes and tools are identical, only the movement changes.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### A4. Kleine Boote für den Hafen
Anhängen: `img/stadt/gasse/ruderboot.webp`. Speichern als `hafen-boote.png`
```
Create a sheet of four different small medieval harbour boats, each from four directions, for my game.
Row 1: rowing boat with one rower and two barrels. Row 2: flat barge with a man with a long pole and sacks. Row 3: pilot boat with a small brown sail and a man at the rudder. Row 4: empty old rowing boat with oars laid inside.
Column 1: facing the lower right. Column 2: lower left. Column 3: upper right. Column 4: upper left.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Each boat is exactly the same object in all four directions.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. No water, no waves. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

## B. Schiffe fremder Bauweise

**Achtung, verrät etwas:** Hier steht, wie die Schiffe aussehen, die man im Spiel erst finden muss. Wer sich überraschen lassen will, kopiert nur und liest nicht mit.

Je Schiff zwei Bilder im selben Chat: erst das Foto (Bild 0), dann die Ansichten für das 3D-Modell. Mehr braucht es nicht, die Drehungen rechnet das Spiel selbst. Die Hintergrundfarbe wechselt mit Absicht, damit sie nicht auf die Segel abfärbt (bei der Kogge gab das einen Grünstich).

### Fremd 1, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-1.webp`. Speichern als `schiff-fremd-1-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a sleek, very fast two-masted lateen coaster, about 18 m long, low flat hull with fine lines, two very large triangular lateen sails, the front mast much taller. The sails are off-white linen with wide faded teal borders and one simple dark swallow painted on each. Long thin teal pennants. A few small swivel guns, coiled ropes and barrels on the open deck.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 1, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-1-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 2, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-2.webp`. Speichern als `schiff-fremd-2-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a huge royal warship of about 1520, about 50 m long, heavy dark hull with iron bands, two full gun decks with bronze cannons in open ports, three masts with crow's nests, deep red square sails, a simple golden crown painted on the big mainsail, a very high richly carved and armoured stern castle with windows, a carved lion as figurehead.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure green (#00FF00) background everywhere, also between ropes and sails, and no green tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 2, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-2-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure green (#00FF00) background everywhere, also between ropes and sails, and no green tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 3, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-3.webp`. Speichern als `schiff-fremd-3-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a fast, well armed long-distance trader of about 1500, about 38 m long, slim hull with a dark blue painted band and small golden suns, carved golden falcon as figurehead, tall mainmast with a big square sail and a small topsail, a lateen sail at the stern. Off-white sails, on the mainsail a faded golden falcon in front of a sun. Dark blue pennants.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure green (#00FF00) background everywhere, also between ropes and sails, and no green tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 3, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-3-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure green (#00FF00) background everywhere, also between ropes and sails, and no green tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 4, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-4.webp`. Speichern als `schiff-fremd-4-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a gigantic, round-bellied far eastern cargo junk, about 55 m long, very broad and high wooden hull like a whale's back, three masts with ribbed orange-brown junk sails with bamboo battens, at the stern a three-storey wooden pagoda tower with green tiled roofs and small lanterns, the open deck piled high with bales, crates and sacks under nets. No guns.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure blue (#0000FF) background everywhere, also between ropes and sails, and no blue tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 4, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-4-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure blue (#0000FF) background everywhere, also between ropes and sails, and no blue tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 5, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-5.webp`. Speichern als `schiff-fremd-5-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a tiny, funny, badly repaired tub, about 6 m long, round leaking hull of mismatched planks with moss at the waterline, one crooked mast with a single patched and torn sail, an old green rag as pennant, a crooked little cabin with a few red roof tiles, wooden buckets on ropes, one short oar, a hand pump with water running out, one live brown hen sitting on the rail.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 5, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-5-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 6, Bild 0: das Foto
Anhängen: `werkzeug/bildbogen/vorlage/fremd-6.webp`. Speichern als `schiff-fremd-6-0.png`
```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution. The attached drawing shows my own design: keep its shape, masts, sails, colours and special features, but make it a real ship.
Ship: a big double-hulled voyaging canoe from the southern seas, about 24 m long, two long slim carved hulls joined by a wide platform with a small thatched hut, two masts with curved claw-shaped sails of dark midnight blue cloth with faded woven borders, one sail with a pale crescent moon, the other with small stars, tall carved stern posts, turquoise rope lashings, water gourds and dried plants on the platform.
It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective. Sails set and gently filled.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

### Fremd 6, Ansichten für das 3D-Modell
Im selben Chat danach, dazu Bild 0 noch einmal anhängen. Speichern als `schiff-fremd-6-seiten.png`
```
Now show exactly the same ship as in the finished photo in one square image with four separate views, two columns and two rows, all at the same scale, orthographic, without any perspective.
Top left: straight from the right side, bow to the right, camera at deck height, sails turned flat to the camera so that the whole cloth can be seen.
Top right: straight from behind, showing the whole stern.
Bottom left: straight from above, sails taken down, showing the whole deck, bow to the right.
Bottom right: from the back left, camera about 30 degrees above the horizon.
Same wood, same cloth, same colours, same number and position of masts as in the photo. Even, soft light without strong shadows, so that the surfaces can be used as textures. It must look like a real full-size ship: real wood with grain, wear, tar and salt stains, real hemp ropes, real heavy cloth with creases and seams, natural colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no glossy 3D render look.
The ship is cut out completely: flat pure magenta (#FF00FF) background everywhere, also between ropes and sails, and no magenta tint or reflection on the ship itself. No water, no foam, no shadow, no reflection, no people, no text, no frame. The hull is visible down to the keel. Small margin on all sides, nothing cut off.
```

## C. Handwerker bei der Arbeit

Jeder Bogen zeigt vier Gewerke mit je vier Bewegungsbildern. Anhängen: `img/stadt/arbeit/kiste.webp` und `img/stadt/arbeit/fisch.webp`.

### Bogen C1
Speichern als `gewerke-1.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a blacksmith hammers glowing iron on an anvil.
Row 2: a cooper drives an iron hoop onto a barrel with a mallet.
Row 3: a carpenter saws a beam on a trestle.
Row 4: a ropemaker walks backwards and twists a rope at a wooden wheel.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### Bogen C2
Speichern als `gewerke-2.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a baker woman kneads dough at a wooden table.
Row 2: a brewer stirs a big steaming mash tub with a long paddle.
Row 3: a butcher chops meat at a block.
Row 4: a cheese maker presses a cheese in a wooden press.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### Bogen C3
Speichern als `gewerke-3.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a woman weaves at an upright loom.
Row 2: a woman spins wool at a spinning wheel.
Row 3: a tailor sews a red cloak on his lap.
Row 4: a tanner scrapes a hide on a slanted beam.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### Bogen C4
Speichern als `gewerke-4.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a brickmaker presses clay into a wooden mould.
Row 2: a salt boiler rakes salt out of a flat steaming iron pan.
Row 3: a pitch maker stirs a black boiling cauldron.
Row 4: a miner pushes a small cart with ore.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### Bogen C5
Speichern als `gewerke-5.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a glassblower turns and blows a glowing glass bubble.
Row 2: a goldsmith taps a small golden cup with a tiny hammer.
Row 3: an amber cutter grinds a piece of amber on a small wheel.
Row 4: a candle maker dips a row of candles into hot wax.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### Bogen C6
Speichern als `gewerke-6.png`
```
Create an animation sheet of medieval craftspeople at work for my game. Each row is one person in four stages of one smooth, looping movement (stage 4 leads back to stage 1).
Row 1: a farmer mows grain with a scythe.
Row 2: a woodcutter splits a log with an axe.
Row 3: a beekeeper with a woven face cover lifts a honeycomb from a basket hive.
Row 4: a wine grower cuts grapes into a basket on his back.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Within a row, person, clothes, tools and furniture are identical and stay at the same place, only the movement changes. Clothes of ordinary working people around 1400.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

## D. Neue Leute, die durch die Stadt laufen

Je Figur ein Bild. Anhängen: `img/stadt/lauf/bauer_0_0.webp`, `bauer_1_0.webp`, `bauer_2_0.webp`, `bauer_3_0.webp` (so sehen die vier Richtungen aus).

### D1. Nachtwächter
Speichern als `lauf-waechter.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a night watchman with a long dark cloak, hat, halberd and a lit lantern.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D2. Ratsherr
Speichern als `lauf-ratsherr.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a wealthy town councillor with a long fur-trimmed dark red robe, flat cap and golden chain.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D3. Mönch
Speichern als `lauf-moench.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a monk in a brown hooded habit with a rope belt, carrying a book.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D4. Mädchen
Speichern als `lauf-maedchen.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a little girl of about eight years with braids, a simple blue dress and a small basket.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D5. Müller
Speichern als `lauf-mueller.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a miller, dusty with flour, light apron, carrying a full sack on his shoulder.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D6. Spielmann
Speichern als `lauf-spielmann.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a travelling musician with colourful patched clothes, feathered cap and a lute on his back.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D7. Pilger
Speichern als `lauf-pilger.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: a pilgrim with a wide hat with a shell, a grey cloak, a walking staff and a bag.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

### D8. Bettler
Speichern als `lauf-bettler.png`
```
Create a walk cycle sheet of one medieval townsperson for my game: an old beggar with a ragged brown cloak, a crutch and a small wooden bowl.
Row 1: walking to the lower right. Row 2: walking to the lower left. Row 3: walking to the upper right, seen from behind. Row 4: walking to the upper left, seen from behind.
The four columns are the four stages of one looping walk: right foot forward, passing, left foot forward, passing.
Isometric view from above, exactly the same camera angle as in the attached picture (2:1 isometric, about 30 degrees). Style: exactly like the attached picture from my game: hand-painted medieval Hanseatic town around 1400, fine dark brown contour lines, soft watercolour shading, muted natural colours, light from the upper left, same level of detail. Not photorealistic, not cartoonish, no thick outlines, no bright colours.
Exactly the same person, size, clothes and objects in all 16 cells.
One square image, highest resolution, as a clean invisible grid of 4 columns and 4 rows. Every figure in the centre of its cell, all at exactly the same scale, feet on the same line in each row, wide empty space between the cells, nothing touches or overlaps the next cell. Flat pure magenta (#FF00FF) background everywhere, no ground, no shadow, no grid lines, no text, no numbers, no frame.
```

## Danach (macht Claude)

- **A:** Fischerei als Bauplatz an der Kaimauer statt mitten in der Stadt, bestehende Fischereien ziehen beim Laden ans Ufer um. Boote legen morgens ab, holen draußen das Netz ein und kommen zurück, solange der Betrieb läuft. Stillgelegt (Auslastung 0): Boote bleiben am Steg
- **B:** Texturen mit `werkzeug/schiffe3d/`, danach `entgruenen.py`, Eintrag in `ART`/`RUMPF`/`bau`/`DREIS` (`js/schiff3d.js`)
- **C, D:** ausschneiden mit `werkzeug/ausschneiden_raster.py`, einbauen in `js/leute.js`, Namen in `sw.js`
