# Echte Schiffe: fotorealistische Bilder in 5-Grad-Schritten

Die Schiffe sollen überall wie echte Schiffe aussehen, nicht wie gezeichnet. Je Schiff zwei Prompts im selben Chat: erst ein Foto des Schiffs (Bild 0), das den Stil festlegt, dann vier Bögen mit den Drehungen (Bild 1 bis 4). Zuerst nur die Kogge machen und ansehen, dann die anderen.

- Ablage: `werkzeug/bildbogen/neu/schiff-<name>-0.png` (Foto), `-1.png` und `-2.png` (Bug zum Betrachter, 0 bis 85 Grad), `-h1.png` und `-h2.png` (von hinten, -5 bis -90 Grad). Gespiegelt ergibt das die ganze Drehung
- Winkelhilfen: `werkzeug/bildbogen/winkel/<name>-1`, `-2`, `-h1`, `-h2.webp` (graue Umrisse, neu erzeugen mit `node werkzeug/vorlage_schiffe.js`). Hat der Bildmacher keinen Zugriff auf das Repo, die vier Dateien und Bild 0 anhängen
- Einbau danach: `python3 werkzeug/schiffe_drehen.py <name>` ausführen, die ausgegebene Zeile in `DREH` (`js/art.js`) eintragen, `<name> <name>_s` bei `schiffe/dreh` in `sw.js` ergänzen. Hafen, Karte und Seegefecht nehmen das Schiff dann von selbst

## Auftrag für die restlichen sechs Schiffe (ein Schiff nach dem anderen)

Stand 23.12.2026: Kogge, Schnigge, Holk, Kraweel, Karacke und Ewer sind fertig und im Spiel. Die ersten Drehbögen der Hulk sind abgelehnt (glattes Spielzeugmodell, Winkel stimmen), deshalb jetzt erst ein Probebild je Schiff, dann die vier Bögen. Die Fotos (`-0.png`) von Hulk und Orlog sind neu und richtig.

```
The hulk sheets you pushed are rejected. They look like a smooth toy model: plain brown surfaces, a tiled deck, thin simple parts, no weathering. The headings and the grid were right, only the look is wrong. The goal is a real ship, like in the photo.

Also, the photo schiff-hulk-0.png has been replaced: the hulk is now a much bigger ship with two masts. Pull the newest version and forget the old photo and the old model.

Repository IchWarNivek1302/kenilzia, branch main, folder werkzeug/bildbogen/neu/. Open only these two images:
- schiff-hulk-0.png: this is exactly how the ship must look.
- schiff-holk-1.png: your own earlier sheet. This is the quality and style I want.
Do not read other files of the repository.

STEP 1, only one test image. Build the hulk again with the same method as your first six ships (kogge, schnigge, holk, kraweel, karacke, ewer), not with the simplified model of the last hulk. Requirements:
1. Real photo textures. Take the wood, planks, tar, rope and sail cloth directly from schiff-hulk-0.png: project the photo onto the visible side of the model, mirror it for the other side, and fill deck, stern and inside with wood patches cut from the same photo. No plain colours, no procedural brown wood, no tiles.
2. The same shape as in the photo: a gigantic, very broad and deep round belly, two masts with one square sail each, broad low aftercastle, tiny forecastle, short thick bowsprit, stern rudder, long deck planks, big cargo hatches, many barrels and crates, loading boom, rowing boat on deck, shrouds with deadeyes. It is one of the biggest ships of the game, so barrels, doors and ladders are tiny compared to the hull.
3. The same colours as in the photo: weathered grey-brown wood, almost black tar near the waterline, some lighter worn planks. Not orange, not evenly brown.
4. Thick, heavy, creased linen sail with seams, stains and soft folds, irregular lower edge, no regular stripes.
5. Soft overcast light, dark contact shadows between planks and under the rail, fine detail everywhere.
Render one single view at 35 degrees (bow to the lower right, like the photo), 1536 x 1536, camera 30 degrees above the horizon, no perspective, pure green background #00FF00. Put it next to the photo and compare honestly. If it still looks like a toy, a game model or a drawing, improve it before you show it to me. Save it as probe-hulk.png in the same folder, commit, push, show it to me and STOP. Do not make the sheets yet.

STEP 2, only after I write "passt": render the four sheets of the hulk with exactly this model and light and overwrite schiff-hulk-1.png, -2.png, -h1.png, -h2.png. Each 2304 x 2304, 3 x 3 cells, left to right, top to bottom, nothing cut off, same mast position and scale in every cell, no water, no shadow on the ground, no text:
-1.png: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees
-2.png: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees
-h1.png: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees
-h2.png: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees
0 = bow points right, positive = bow turns towards the camera, -90 = seen from behind.
Also save your scripts in werkzeug/schiffe3d/, so that the method is not lost for the next ships. One commit, push, then STOP.

STEP 3, only after I write "weiter": the next ship in the same way, first one test image (probe-<name>.png), then STOP, after "passt" the four sheets. Order: kaperjolle, windlaeufer, orlog, kriegsholk, pirat. Each time the photo schiff-<name>-0.png is the model.

Work economically, but good quality comes first. No long explanations.
```

## schnigge

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a snaick (Schnigge), a slim, low, fast clinker-built coastal vessel, about 14 m long, one mast with one square sail, open deck, no castles.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-schnigge-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-schnigge-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/schnigge-1.webp, schnigge-2.webp, schnigge-h1.webp and schnigge-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-schnigge-1.png
werkzeug/bildbogen/neu/schiff-schnigge-2.png
werkzeug/bildbogen/neu/schiff-schnigge-h1.png
werkzeug/bildbogen/neu/schiff-schnigge-h2.png
```

## kogge

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a Hanseatic cog like the Bremen cog of 1380, about 23 m long, one mast with one big square sail, high clinker-built oak hull with straight sloping stem and stern post, protruding cross beams, small wooden aftercastle with battlements, stern rudder.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-kogge-0.png
```

Prompt 2, nur noch die fehlenden Ansichten von hinten (Bild 0 bis 4 sind fertig, 3 und 4 werden nicht gebraucht):

```
The cog sheets schiff-kogge-1.png to schiff-kogge-4.png are excellent. Two sheets are still missing: the ship seen from behind. Make them with exactly the same ship as in werkzeug/bildbogen/neu/schiff-kogge-0.png and schiff-kogge-1.png: same planks, aftercastle, ropes, sail, pennant, colours, light, camera, scale, mast position and waterline height. If you built a 3D model for the first four sheets, reuse exactly that model, camera and light.
For the angles use the grey silhouettes werkzeug/bildbogen/winkel/kogge-h1.webp and kogge-h2.webp, only as a guide for the heading, ignore their look.
Both sheets are a 3 by 3 grid, reading order left to right, top to bottom, 5 degrees from cell to cell. 0 degrees means the bow points to the right. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. It continues seamlessly from the 0 degree picture in the top left cell of schiff-kogge-1.png.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder, the back of the aftercastle and the back of the sail.
No heading twice, no cell mirrored. Flat pure green background (#00FF00), no water, no foam, no shadow, no text, no frame, no grid lines, nothing touches the border of its cell. 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-kogge-h1.png
werkzeug/bildbogen/neu/schiff-kogge-h2.png
```

## holk

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a Hanseatic hulk (Holk), about 28 m long, broad rounded clinker hull, two masts with square sails, aftercastle and small forecastle, three small gun ports per side.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-holk-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-holk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/holk-1.webp, holk-2.webp, holk-h1.webp and holk-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-holk-1.png
werkzeug/bildbogen/neu/schiff-holk-2.png
werkzeug/bildbogen/neu/schiff-holk-h1.png
werkzeug/bildbogen/neu/schiff-holk-h2.png
```

## kraweel

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a carvel-built trader (Kraweel) of about 1460, about 30 m long, smooth planked slender hull, three masts, square sails and a lateen sail at the stern, low aftercastle.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-kraweel-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kraweel-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kraweel-1.webp, kraweel-2.webp, kraweel-h1.webp and kraweel-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-kraweel-1.png
werkzeug/bildbogen/neu/schiff-kraweel-2.png
werkzeug/bildbogen/neu/schiff-kraweel-h1.png
werkzeug/bildbogen/neu/schiff-kraweel-h2.png
```

## karacke

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a large carrack (Karacke) of about 1480, about 38 m long, high round hull with heavy wales, tall aftercastle and forecastle, three masts, square sails and a lateen sail at the stern, gun ports.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-karacke-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-karacke-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/karacke-1.webp, karacke-2.webp, karacke-h1.webp and karacke-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-karacke-1.png
werkzeug/bildbogen/neu/schiff-karacke-2.png
werkzeug/bildbogen/neu/schiff-karacke-h1.png
werkzeug/bildbogen/neu/schiff-karacke-h2.png
```

## ewer

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: an Ewer, a small flat-bottomed river and coastal barge, about 12 m long, one mast with one square sail, oval wooden leeboards on the sides, barrels and crates on the open deck.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-ewer-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-ewer-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/ewer-1.webp, ewer-2.webp, ewer-h1.webp and ewer-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-ewer-1.png
werkzeug/bildbogen/neu/schiff-ewer-2.png
werkzeug/bildbogen/neu/schiff-ewer-h1.png
werkzeug/bildbogen/neu/schiff-ewer-h2.png
```

## kaperjolle

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a small fast privateer boat, about 12 m long, one mast with one square sail, long oars on both sides, small aftercastle, round shields along the rail.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-kaperjolle-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kaperjolle-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kaperjolle-1.webp, kaperjolle-2.webp, kaperjolle-h1.webp and kaperjolle-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-kaperjolle-1.png
werkzeug/bildbogen/neu/schiff-kaperjolle-2.png
werkzeug/bildbogen/neu/schiff-kaperjolle-h1.png
werkzeug/bildbogen/neu/schiff-kaperjolle-h2.png
```

## hulk

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a heavy wide-bellied cargo hulk, about 30 m long, one mast with one big square sail, very broad deep round hull, crates and barrels on deck.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-hulk-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-hulk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/hulk-1.webp, hulk-2.webp, hulk-h1.webp and hulk-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-hulk-1.png
werkzeug/bildbogen/neu/schiff-hulk-2.png
werkzeug/bildbogen/neu/schiff-hulk-h1.png
werkzeug/bildbogen/neu/schiff-hulk-h2.png
```

## orlog

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a Hanseatic warship (Orlogschiff) of about 1480, about 36 m long, three masts, castles fore and aft with battlements, a row of open gun ports, faded red painted rail.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-orlog-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-orlog-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/orlog-1.webp, orlog-2.webp, orlog-h1.webp and orlog-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-orlog-1.png
werkzeug/bildbogen/neu/schiff-orlog-2.png
werkzeug/bildbogen/neu/schiff-orlog-h1.png
werkzeug/bildbogen/neu/schiff-orlog-h2.png
```

## windlaeufer

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a sleek fast three-masted caravel of about 1480, about 28 m long, long low hull, large sails, very few guns.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-windlaeufer-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-windlaeufer-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/windlaeufer-1.webp, windlaeufer-2.webp, windlaeufer-h1.webp and windlaeufer-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-windlaeufer-1.png
werkzeug/bildbogen/neu/schiff-windlaeufer-2.png
werkzeug/bildbogen/neu/schiff-windlaeufer-h1.png
werkzeug/bildbogen/neu/schiff-windlaeufer-h2.png
```

## kriegsholk

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a heavy war hulk of about 1450, about 34 m long, three masts, massive hull, high fighting castles, wooden shields along the rail, gun ports.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-kriegsholk-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kriegsholk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kriegsholk-1.webp, kriegsholk-2.webp, kriegsholk-h1.webp and kriegsholk-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-kriegsholk-1.png
werkzeug/bildbogen/neu/schiff-kriegsholk-2.png
werkzeug/bildbogen/neu/schiff-kriegsholk-h1.png
werkzeug/bildbogen/neu/schiff-kriegsholk-h2.png
```

## pirat

Prompt 1, das Schiff:

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight.
Ship: a weathered dark pirate ship of about 1400, about 30 m long, three masts, patched plain sails, tarred battered hull, fighting castles, gun ports.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging, fine detail at real scale. Photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no oversized parts, no bright saturated colours, no plastic or glossy 3D render look.
View: whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens so that there is almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No crew.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. Hull visible down to the waterline. Square image, highest resolution, small margin on all sides.
Save the image as: werkzeug/bildbogen/neu/schiff-pirat-0.png
```

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-pirat-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture. Match the finished cog sheets werkzeug/bildbogen/neu/schiff-kogge-1.png and schiff-kogge-h1.png in camera, light and quality. If you build a 3D model for this, use the same model, camera and light for all four sheets.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/pirat-1.webp, pirat-2.webp, pirat-h1.webp and pirat-h2.webp. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees.
0 degrees: the bow points to the right. Positive angles: the bow turns towards the camera, at 90 degrees we look at the bow from the front. Negative angles: the bow turns away from the camera, at -90 degrees we look at the stern from behind.
Sheet 1: 0, 5, 10, 15, 20, 25, 30, 35, 40 degrees.
Sheet 2: 45, 50, 55, 60, 65, 70, 75, 80, 85 degrees.
Sheet h1: -5, -10, -15, -20, -25, -30, -35, -40, -45 degrees. Stern and rudder come into view.
Sheet h2: -50, -55, -60, -65, -70, -75, -80, -85, -90 degrees. We see the stern, the rudder and the back of the sails.
The cells are frames of one smooth turn: same scale, same mast position, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution, at least 2304 by 2304.
Save the images as:
werkzeug/bildbogen/neu/schiff-pirat-1.png
werkzeug/bildbogen/neu/schiff-pirat-2.png
werkzeug/bildbogen/neu/schiff-pirat-h1.png
werkzeug/bildbogen/neu/schiff-pirat-h2.png
```
