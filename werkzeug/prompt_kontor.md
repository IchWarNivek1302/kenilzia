# Füllstand des Kontors (ChatGPT)

Bisher zeigt auch das Kontor den Schiffsrumpf (`img/dinge/rumpf.webp`, 640 × 126). Vorlage für Stil und Maße: `werkzeug/bildbogen/vorlage-fuellung.png` anhängen.

```
The attached image is the cargo gauge of a ship in my medieval trading game: a hull cut open lengthwise with an empty dark hold that the game fills with colour from left to right. Paint a matching gauge for a merchant's warehouse of about 1400 in a Baltic harbour town.
Subject: a long, low brick warehouse cut open along its whole length, seen exactly from the front, flat side view without perspective. Low red brick base with a fieldstone foundation, a thick oak beam above it as the floor, stout oak posts dividing the inside into ten equal storage bays, a thick oak beam on top, a very flat strip of red clay roof tiles above that. At the far left a small stepped brick gable with a loading hoist, at the far right a small stepped brick gable with a closed oak door.
The inside of all bays is completely empty: only dark brown plank walls in shade, evenly dark from left to right. No goods, no barrels, no sacks, no people, no lamps, no windows.
Format: one single object, about five times as wide as high, exactly the same overall width, height and position as the ship in the attached image. The dark interior takes up at least half of the height and runs in one straight band from the left gable to the right gable.
Style: same as the attached image: detailed hand-painted game art, warm oak and brick colours, crisp edges, iron nails and fittings, still readable when shown very small.
Plain flat pure green background (#00FF00), no ground, no shadow, no text, no frame. Landscape 3:2, highest resolution.
```

Danach: als `kontor-fuellung.png` nach `werkzeug/bildbogen/neu/`, Grün freistellen, auf 640 × 126 bringen als `img/dinge/speicher.webp`. In `fass(x)` (panels.js) bei `y.kon` die Klasse `speicher` setzen, in `style.css` den Innenraum (`.rin`) für das neue Bild ausmessen.
