# Bilder für Handelskrieg und Familie (ChatGPT)

Zwei Bögen, jeder als eigene Nachricht. Danach schneiden:

```
python3 werkzeug/ausschneiden_raster.py bogen1.png 4 1 img/dinge kriegsbrief,kriegsflagge,hochzeit,wiege 96
python3 werkzeug/ausschneiden_raster.py bogen2.png 2 1 img/dinge krieg_szene,hochzeit_szene 384
```

Die Sachen aus Bogen 1 sind Symbole wie die anderen in `img/dinge/` (Urkunde, Banner, Truhe), 96 px. Bogen 2 sind Kopfbilder für die Karten „Handelskrieg“ und „Familie“ im Kontorbuch, 384 px breit.

---

## Bogen 1: vier Symbole

```
Sprite sheet of 4 item icons for a medieval Hanseatic trading game (northern Europe, around 1400).
Hand-painted digital art, rich but soft colours, crisp clean outlines, high detail, sharp, no blur, no noise.
Objects shown slightly from above (three-quarter view), light from the upper left, soft shadow under each object.
Every object complete, centered in its own grid cell, empty space around it, nothing touches the borders, nothing overlaps, same scale.
Plain flat pure green background (#00FF00) everywhere, no ground plane, no text, no letters, no labels, no grid lines, no frame.
Grid of 4 columns and 1 row:
1. Declaration of war: a folded parchment letter, slightly crumpled, closed with a large black wax seal with a broken anchor, a red ribbon, one corner singed.
2. War banner of a merchant house: a dark red swallow-tailed pennant on a short wooden pole, with two crossed sabres embroidered in gold, frayed edge.
3. Wedding: two gold rings tied together with a green ribbon on a small myrtle wreath, two different coloured wax seals of two merchant houses beside them.
4. Children: a small carved wooden cradle with a woollen blanket, a little toy wooden ship lying in front of it.
```

## Bogen 2: zwei Kopfbilder

```
Sprite sheet of 2 wide illustrations for a medieval Hanseatic trading game (northern Europe, around 1400).
Hand-painted digital art, warm and readable, rich but soft colours, crisp clean outlines, high detail, sharp, no blur, no noise.
Each illustration is a wide scene in a landscape frame with ratio 2:1, softly vignetted edges that fade into the background.
Every scene centered in its own grid cell, empty space around it, nothing touches the borders, nothing overlaps.
Plain flat pure green background (#00FF00) around the scenes, no text, no letters, no labels, no grid lines, no frame.
Grid of 2 columns and 1 row:
1. Trade war: a harbour at dusk, two merchant cogs with different coloured sails facing each other, one flies a dark red war pennant, smoke from a cannon shot, a burning warehouse on the quay in the distance. Dramatic but not dark: still clear colours and good contrast.
2. Wedding of two merchant houses: in front of a brick Gothic church with a stepped gable, a bride and groom in rich 1400s clothes, guests with banners of two houses, garlands, petals in the air, a cog with flags in the harbour behind. Bright, warm, festive.
```

## Regeln
- Kein Text und keine Buchstaben im Bild.
- Nicht zu dunkel, die Bilder stehen auf hellem Pergament.
- Danach: Dateien in `sw.js` unter `PIC` eintragen und `VERSION` erhöhen. Einbau in `warBox` und `famBox` (`js/panels.js`) macht Claude, sobald die Bilder im Repo sind.
