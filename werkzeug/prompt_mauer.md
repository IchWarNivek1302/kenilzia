# Bilder für Türme, Tore und Mauer (ChatGPT)

Drei Bögen, jeder als eigene Nachricht. Bei Bogen 1 und 2 die Vorlage mit hochladen (`werkzeug/bildbogen/vorlage-tuerme.png`, `vorlage-tore.png`), dazu gern ein Bildschirmfoto der Stadt als Stilvorlage. Form, Winkel und Größe müssen bleiben, sonst laufen Mauer und Turm nicht mehr ineinander. Bogen 3 braucht keine Vorlage: Die Oberflächen legt `werkzeug/mauer.py` auf das Mauermodell, darum gibt es dort keine Nähte.

## Bogen 1: vier Türme (Vorlage vorlage-tuerme.png anhängen)

```
Repaint the attached template as a realistic, historically accurate medieval illustration. Keep the exact silhouette, position, size, proportions and camera angle of all four towers (isometric 2:1 view from above, light from the lower left of the scene, right side in shade). Change only the surfaces and small details.
Subject: towers of a Hanseatic town wall on the Baltic coast around 1380, Brick Gothic like the Burgtor in Lübeck. Weathered hand-made dark red brick with uneven joints and some darker burnt bricks, base of rough grey granite fieldstones, small stains, moss at the foot, slightly crooked old roof tiles, worn edges.
Style: painterly realism like a detailed architectural plate, muted natural colours, fine texture. Not a cartoon, not a toy, not a 3D render, no thick outlines, no glossy surfaces, no fantasy elements.
From left to right: 1. low plain wall tower with battlements. 2. watch tower with a steep conical tiled roof. 3. gun tower with an open fighting platform, small early iron bombards on wooden mounts, small turret. 4. strong bastion tower with two gun levels and an upper turret with a faded pennant.
Plain flat pure green background (#00FF00), no ground, no cast shadow on the background, no text, no frame. Each tower complete, nothing touches the borders. Landscape 3:2.
```

## Bogen 2: drei Stadttore (Vorlage vorlage-tore.png anhängen)

```
Repaint the attached template as a realistic, historically accurate medieval illustration. Keep the exact silhouette, position, size, proportions and camera angle of all three gatehouses and of the short wall stubs beside them (isometric 2:1 view from above). Change only the surfaces and small details.
Subject: gatehouses of a Hanseatic town wall on the Baltic coast around 1380, Brick Gothic. Weathered hand-made dark red brick, fieldstone base, pointed arch with a raised iron portcullis, whitewashed blind niches, steep old tiled roof, worn sandstone walkway on the wall stubs.
Same style, colours and light as the four towers before: painterly realism, muted natural colours, fine texture. Not a cartoon, not a toy, not a 3D render, no thick outlines, no fantasy elements.
Plain flat pure green background (#00FF00), also visible through the open archway where the template is green, no ground, no cast shadow on the background, no text, no frame. Landscape 3:2.
```

## Bogen 3: vier Oberflächen für die Mauer (ohne Vorlage)

```
Four seamless, tileable surface textures in a 2 by 2 grid, each exactly one square quarter of the image, no gaps, no frame, no text. Straight frontal view, completely flat and even light, no shadows, no perspective. Realistic painterly texture, muted natural colours, around 1380 on the Baltic coast.
Top left: old hand-made dark red brick wall, monk bond, uneven lime mortar joints, about 14 brick courses high, some darker burnt bricks, light weathering.
Top right: rough grey and brownish granite fieldstone masonry, split boulders with wide lime joints, about 6 stones high.
Bottom left: old red-brown clay roof tiles (monk and nun tiles), about 10 rows high, slightly irregular, some lichen.
Bottom right: worn pale sandstone slabs of a wall walkway, about 5 slabs high.
Square image.
```

## Danach

Bilder einfach in den Chat hängen. Bogen 1 und 2 werden mit `werkzeug/ausschneiden_raster.py` geschnitten und auf die Kästen in `STEINBOX` (js/city.js) gelegt, Bogen 3 kommt in `farbe()` in `werkzeug/mauer.py`. Winterbilder rechnen wir daraus.
