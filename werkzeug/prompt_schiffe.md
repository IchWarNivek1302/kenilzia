# Echte Schiffe: fotorealistische Bilder in 5-Grad-Schritten

Die Schiffe sollen überall wie echte Schiffe aussehen, nicht wie gezeichnet. Je Schiff zwei Prompts im selben Chat: erst ein Foto des Schiffs (Bild 0), das den Stil festlegt, dann vier Bögen mit den Drehungen (Bild 1 bis 4). Zuerst nur die Kogge machen und ansehen, dann die anderen.

- Ablage: `werkzeug/bildbogen/neu/schiff-<name>-0.png` bis `-4.png`
- Winkelhilfen: `werkzeug/bildbogen/winkel/<name>-1.webp` bis `-4.webp` (graue Umrisse, neu erzeugen mit `node werkzeug/vorlage_schiffe.js`). Hat der Bildmacher keinen Zugriff auf das Repo, die vier Dateien und Bild 0 anhängen
- Einbau danach: `ausschneiden_raster.py` (3 × 3), `shipView`/`SVIEW` in `js/art.js` und Richtungswahl in `mal(c)` (`js/hafen.js`) auf 72 Richtungen, dazu Werft, Flotte, Karte und Seegefecht aus denselben Bildern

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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-schnigge-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/schnigge-1.webp for sheet 1, schnigge-2.webp for sheet 2, schnigge-3.webp for sheet 3, schnigge-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-schnigge-1.png
werkzeug/bildbogen/neu/schiff-schnigge-2.png
werkzeug/bildbogen/neu/schiff-schnigge-3.png
werkzeug/bildbogen/neu/schiff-schnigge-4.png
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

Prompt 2, die Drehungen:

```
Now make four turning sheets of exactly this ship. Create them one after another, four separate square images.
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kogge-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kogge-1.webp for sheet 1, kogge-2.webp for sheet 2, kogge-3.webp for sheet 3, kogge-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-kogge-1.png
werkzeug/bildbogen/neu/schiff-kogge-2.png
werkzeug/bildbogen/neu/schiff-kogge-3.png
werkzeug/bildbogen/neu/schiff-kogge-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-holk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/holk-1.webp for sheet 1, holk-2.webp for sheet 2, holk-3.webp for sheet 3, holk-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-holk-1.png
werkzeug/bildbogen/neu/schiff-holk-2.png
werkzeug/bildbogen/neu/schiff-holk-3.png
werkzeug/bildbogen/neu/schiff-holk-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kraweel-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kraweel-1.webp for sheet 1, kraweel-2.webp for sheet 2, kraweel-3.webp for sheet 3, kraweel-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-kraweel-1.png
werkzeug/bildbogen/neu/schiff-kraweel-2.png
werkzeug/bildbogen/neu/schiff-kraweel-3.png
werkzeug/bildbogen/neu/schiff-kraweel-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-karacke-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/karacke-1.webp for sheet 1, karacke-2.webp for sheet 2, karacke-3.webp for sheet 3, karacke-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-karacke-1.png
werkzeug/bildbogen/neu/schiff-karacke-2.png
werkzeug/bildbogen/neu/schiff-karacke-3.png
werkzeug/bildbogen/neu/schiff-karacke-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-ewer-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/ewer-1.webp for sheet 1, ewer-2.webp for sheet 2, ewer-3.webp for sheet 3, ewer-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-ewer-1.png
werkzeug/bildbogen/neu/schiff-ewer-2.png
werkzeug/bildbogen/neu/schiff-ewer-3.png
werkzeug/bildbogen/neu/schiff-ewer-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kaperjolle-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kaperjolle-1.webp for sheet 1, kaperjolle-2.webp for sheet 2, kaperjolle-3.webp for sheet 3, kaperjolle-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-kaperjolle-1.png
werkzeug/bildbogen/neu/schiff-kaperjolle-2.png
werkzeug/bildbogen/neu/schiff-kaperjolle-3.png
werkzeug/bildbogen/neu/schiff-kaperjolle-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-hulk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/hulk-1.webp for sheet 1, hulk-2.webp for sheet 2, hulk-3.webp for sheet 3, hulk-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-hulk-1.png
werkzeug/bildbogen/neu/schiff-hulk-2.png
werkzeug/bildbogen/neu/schiff-hulk-3.png
werkzeug/bildbogen/neu/schiff-hulk-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-orlog-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/orlog-1.webp for sheet 1, orlog-2.webp for sheet 2, orlog-3.webp for sheet 3, orlog-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-orlog-1.png
werkzeug/bildbogen/neu/schiff-orlog-2.png
werkzeug/bildbogen/neu/schiff-orlog-3.png
werkzeug/bildbogen/neu/schiff-orlog-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-windlaeufer-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/windlaeufer-1.webp for sheet 1, windlaeufer-2.webp for sheet 2, windlaeufer-3.webp for sheet 3, windlaeufer-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-windlaeufer-1.png
werkzeug/bildbogen/neu/schiff-windlaeufer-2.png
werkzeug/bildbogen/neu/schiff-windlaeufer-3.png
werkzeug/bildbogen/neu/schiff-windlaeufer-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-kriegsholk-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/kriegsholk-1.webp for sheet 1, kriegsholk-2.webp for sheet 2, kriegsholk-3.webp for sheet 3, kriegsholk-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-kriegsholk-1.png
werkzeug/bildbogen/neu/schiff-kriegsholk-2.png
werkzeug/bildbogen/neu/schiff-kriegsholk-3.png
werkzeug/bildbogen/neu/schiff-kriegsholk-4.png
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
For the ship itself use only the finished photo werkzeug/bildbogen/neu/schiff-pirat-0.png: same real ship, same planks, castles, ropes, sails, pennant, colours, light and photographic look in every picture.
For the angles use the grey silhouettes as a guide: werkzeug/bildbogen/winkel/pirat-1.webp for sheet 1, pirat-2.webp for sheet 2, pirat-3.webp for sheet 3, pirat-4.webp for sheet 4. They show only heading, size, position and where masts and sails are. Ignore their look completely, do not copy their simple shapes or their style.
Each sheet is a 3 by 3 grid with nine headings, reading order left to right, top to bottom. From cell to cell the ship turns by only 5 degrees: sheet 1 from 0 to 40 degrees, sheet 2 from 45 to 85, sheet 3 from 90 to 130, sheet 4 from 135 to 175. 0 degrees means the bow points to the right, 90 degrees means the bow points towards the camera, 175 degrees means the bow points almost to the left. The cells are frames of one smooth turn: same scale, same waterline height, same light in all of them, no heading twice, no cell mirrored.
Camera about 30 degrees above the horizon, no perspective. Photograph look, not an illustration, no outlines, no game art.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no text, no frame, no grid lines. Nothing touches the border of its cell. Highest resolution.
Save the images as:
werkzeug/bildbogen/neu/schiff-pirat-1.png
werkzeug/bildbogen/neu/schiff-pirat-2.png
werkzeug/bildbogen/neu/schiff-pirat-3.png
werkzeug/bildbogen/neu/schiff-pirat-4.png
```
