# Schiffe mit Gemini (ohne Zugriff auf das Repo)

Je Schiff: Prompt 1 gibt das Foto (Bild 0). Danach viermal Prompt 2, jedes Mal in einem neuen Chat mit zwei Bildern: zuerst das Foto, dann eine graue Winkelhilfe (`werkzeug/bildbogen/winkel/<name>-1`, `-2`, `-h1`, `-h2`). Ergebnis nach `werkzeug/bildbogen/neu/schiff-<name>-0/-1/-2/-h1/-h2.png`.

Reihenfolge: Hulk zuerst als Probe (ein Mast, am einfachsten), dann Kaperjolle, Windläufer, Orlog, Kriegsholk, Pirat.

## hulk, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a gigantic, heavy, slow cargo hulk of about 1450, about 45 m long, the biggest freighter of its time. Enormous, very broad and very deep round belly with bulging clinker sides, many rows of thick planks, sitting heavy in the water like a floating warehouse. Two thick masts, each with one big square sail, the mainmast in the middle much taller, the second mast near the stern. Broad low aftercastle with a plain cabin, tiny low forecastle, short thick bowsprit, big stern rudder. The wide deck is packed with cargo: dozens of barrels, stacked crates, sacks under canvas, large open cargo hatches, a wooden loading boom with ropes and blocks, and a small rowing boat lashed on deck.
The huge size must be clearly visible: barrels, ladders, doors and the rowing boat look tiny compared to the hull. No guns, no gun ports, no shields, no battlements, no crow's nest.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## kaperjolle, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a small fast privateer boat of about 1420, about 12 m long, slim low open clinker hull, one mast with one square sail, five long oars on each side reaching out and down, small aftercastle, round wooden shields along the rail, short bowsprit.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## windlaeufer, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a sleek fast caravel of about 1480, about 28 m long, long low slim hull, three masts, each with one large triangular lateen sail, the middle one the tallest, small aftercastle, short bowsprit, three small gun ports per side.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## orlog, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a Hanseatic war cog (Orlogkogge) of about 1400, about 24 m long, compact, sturdy and high-sided. Only one mast with one big square sail and a fighting top (round wooden crow's nest) at the mast. Straight sloping stem and stern post, clinker hull, stern rudder. A high wooden fighting castle with battlements at the stern and a smaller one with battlements at the bow, a row of wooden shields along the rail, faded red painted rail, three small gun ports per side, short bowsprit.
It must clearly be a small one-masted cog: no second or third mast, no topsail, no gallery at the stern, no long row of cannons.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## kriegsholk, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a heavy medieval war hulk of about 1430, about 34 m long, like a floating wooden fortress. Very short, fat, round, banana-shaped clinker hull with thick overlapping planks and heavy iron bands, almost black with tar. Two very high, bulky, box-shaped fighting castles of rough dark timber with a pointed wooden palisade, the one at the stern as tall as a house, the one at the bow nearly as high. A closed row of large round wooden shields with iron bosses, plain dark grey, ochre and brown, hangs along the whole rail. Only three small gun ports per side. Three masts: mainmast with a big square sail and a small square topsail, foremast with one square sail, small mizzen mast at the stern with a triangular lateen sail. Bowsprit.
It must clearly differ from an elegant later warship: no red paint, no painted wood, no gallery at the stern, no long row of cannons, no battlements like a stone castle.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: plain undyed off-white linen, no cross, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## pirat, Prompt 1

```
Create a photorealistic picture of a real, seaworthy historical ship, as if photographed from a drone in soft overcast daylight. Square image, 1:1, highest resolution.
Ship: a feared pirate ship of about 1470, about 30 m long: a captured old merchant ship, lean, long and low, made for speed. Tarred black hull, battered and scarred, with patches of newer bright planks nailed over old holes, green algae and rust stains near the waterline. The bulwark is low and splintered, with grappling hooks and coiled ropes hanging over it. Low open aftercastle with a broken railing, a small low forecastle, seven gun ports per side with black iron cannons. Three masts from bow to stern: foremast with one square sail, tall mainmast in the middle with a big square sail and a small square topsail, small mizzen mast at the stern with a triangular lateen sail. Long bowsprit without a sail.
It must clearly differ from a war hulk: no shields at all, no palisade, no high box-shaped castles, no towers.
It must look like a real full-size ship: real oak planks with grain, tar, salt stains, wear and iron nails, real hemp ropes, real heavy linen cloth with creases and seams, natural muted colours, correct proportions, believable rigging. A photograph, not an illustration. No painting, no drawing, no cartoon, no toy or model ship, no game art, no outlines, no bright saturated colours, no glossy 3D render look.
View: the whole ship from the front right, bow pointing to the lower right, camera about 30 degrees above the horizon, long telephoto lens, almost no perspective.
Sails set and gently filled: dirty dark grey linen, torn and frayed at the lower edges, with many big sewn-on patches in brown and grey, no skull, no emblem, no stripes. One small plain red pennant at the top of the mainmast. No people.
The ship is cut out completely: flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no shadow, no reflection, no text, no frame. The hull is visible down to the waterline. Small margin on all sides, nothing cut off.
```

## Prompt 2, für alle Schiffe gleich

```
You get two images. Image 1 is the photo of a real ship. Image 2 is a 3 by 3 grid with nine grey placeholder ships on green, each turned a little further than the one before.
Edit image 2: replace every grey placeholder with the real ship from image 1. Keep the grid exactly as it is.
In every cell keep exactly from the placeholder: the heading of the ship, its position, its size, the place of the mast tops and the height of the waterline. Do not turn, move, mirror or resize anything. All nine headings stay different, exactly as in image 2. Where the placeholder shows the stern, show the stern and the rudder of the real ship, and the back of its sails.
In every cell take exactly from image 1: the same ship with the same hull, planks, castles, ropes, sails, pennant, colours and light. It must be the same ship nine times, photographed from nine directions.
Ignore the simple shapes and the grey colour of the placeholders. The result looks like nine real photographs: real wood, real rope, smooth heavy linen cloth without grain or noise. No drawing, no outlines, no toy, no game art, no glossy 3D look.
Flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no shadow, no text, no numbers, no grid lines, no frame. Nothing touches the border of its cell. Square image, 1:1, highest resolution.
```

## Körnige Segel glätten (Kraweel, Karacke)

Jeden der acht Bögen einzeln anhängen. Nur nötig, wenn das Glätten beim Einbau nicht reicht.

```
Edit this image. It is a 3 by 3 grid with nine views of the same ship on a green background.
Change only one thing: the sails are grainy and noisy. Make them smooth, heavy, off-white linen cloth with soft creases and fine seams, like in a real photograph.
Keep everything else exactly as it is: every ship in the same cell, same heading, same position, same size, same outline of hull, masts, ropes and sails, same pennant, same colours and light. Do not turn, move, mirror, crop or resize anything. Do not add or remove anything.
The background stays flat pure green (#00FF00). No text, no grid lines, no frame. Square image, 1:1, highest resolution.
```

Glätten ohne Bild-KI (geprüft an Karacke und Kraweel): Segelmaske aus dem Median (7 px) mit Sättigung < 62 und Helligkeit > 120, öffnen 9 px, Rand 1 px weg, darin OpenCV `fastNlMeansDenoisingColored(22, 12, 5, 17)`. Holz und freie Taue bleiben unberührt.
