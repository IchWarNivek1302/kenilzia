# Schiffsbilder für Hafen und Seekarte (ChatGPT)

Ein Bogen je Schiffstyp, je eine Nachricht. Vorlage `werkzeug/bildbogen/vorlage-schiff-<name>.png` anhängen (neu erzeugen: `node werkzeug/vorlage_schiffe.js`). Neun Ansichten von 0 bis 180 Grad, der Rest wird gespiegelt, das ergibt 16 Richtungen. Zuerst nur die Kogge als Probe. Gefällt sie, bei allen weiteren Schiffen zusätzlich das fertige Koggenbild anhängen und den Zusatz unten dranhängen, dann bleibt der Stil gleich.

## Prompt (letzten Absatz „Ship“ je Typ austauschen)

```
Repaint the attached template as realistic, historically accurate ship illustrations. The template is a 3 by 3 grid showing the SAME ship nine times, turned step by step from facing right (top left) over facing the viewer (centre) to facing left (bottom right). Keep the grid, and in every cell keep the exact position, size, heading, camera angle (seen from above at about 30 degrees) and the position of masts and sails. Replace the simple hull with a believable wooden hull of the same length and width. All nine pictures must show exactly the same ship with the same details, colours and scale.
Style: painterly realism like a detailed plate in a maritime history book, muted natural colours, fine wood grain, individual planks, thin ropes, worn weathered timber, soft daylight from the upper left in all nine cells. Not a cartoon, not a toy, not a 3D render, no dark outlines, no glossy surfaces, no fantasy elements.
Sails: plain undyed off-white linen with visible seams, softly filled by the wind, no cross, no emblem, no colour. One small plain red pennant at the top of the mainmast.
Plain flat pure green background (#00FF00) everywhere, also between ropes and sails. No water, no foam, no waves, no shadow on the background, no people, no text, no frame, no grid lines. The hull is visible down to the waterline. Nothing touches the border of its cell. Square image, highest resolution.
Ship: a Hanseatic cog of about 1380, one mast with one big square sail, high clinker-built hull with straight stem and stern post, small wooden aftercastle with battlements, stern rudder.
```

Zusatz ab dem zweiten Schiff: `The second attached image is a finished sheet of another ship. Match its painting style, light, wood colour and level of detail exactly, but paint the ship from the template.`

## Absatz „Ship“ je Typ

- schnigge: `Ship: a snaick (Schnigge), a slim, low, fast clinker-built coastal vessel of about 1380, one mast with one square sail, open deck, no castles.`
- kogge: siehe oben
- holk: `Ship: a Hanseatic hulk (Holk) of about 1420, broad round banana-shaped hull, two masts with square sails, aftercastle and small forecastle, a few small gun ports.`
- kraweel: `Ship: a carvel-built trader (Kraweel) of about 1460, smooth planked slender hull, three masts, square sails and a lateen sail at the stern.`
- karacke: `Ship: a large carrack (Karacke) of about 1480, high round hull, tall aftercastle and forecastle, three masts, square sails and a lateen sail at the stern, gun ports.`
- ewer: `Ship: an Ewer, a small flat-bottomed river and coastal barge, one mast with one square sail, leeboards on the sides, barrels and crates on the open deck.`
- kaperjolle: `Ship: a small fast privateer boat of about 1400, one mast with one square sail, long oars on both sides, small aftercastle, shields along the rail.`
- hulk: `Ship: a heavy, wide-bellied cargo hulk of about 1400, one mast with one big square sail, very broad deep hull, crates and barrels on deck.`
- orlog: `Ship: a Hanseatic warship (Orlogschiff) of about 1480, three masts, castles fore and aft with battlements, a row of gun ports, red painted rail.`
- windlaeufer: `Ship: a sleek fast three-masted carvel of about 1480, long low hull, large sails, few guns.`
- kriegsholk: `Ship: a heavy war hulk of about 1450, three masts, massive hull, high fighting castles, wooden shields along the rail, gun ports.`
- pirat: `Ship: a weathered dark pirate ship of about 1400, three masts, patched plain sails, battered dark hull, fighting castles, gun ports.`

## Danach

Bild als `schiff-<name>.png` nach `werkzeug/bildbogen/neu/` legen. Ausschneiden mit `ausschneiden_raster.py` (3 × 3), Zielbreite mindestens 420 Punkte je Ansicht. Danach müssen `shipView` und `SVIEW` in `js/art.js` und `hLage` in `js/hafen.js` auf 16 Richtungen umgestellt werden. Die Segel müssen einfarbig hell sein, sonst greifen Segelfarbe und Wehen nicht.
