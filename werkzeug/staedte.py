# Namen und Reihenfolge wie im Spiel, für die Kartenwerkzeuge nur Koordinaten ergänzen.
import json
from pathlib import Path
_world = (Path(__file__).resolve().parents[1] / "js/world.js").read_text(encoding="utf-8")
_towns = json.loads(_world.split("const T=", 1)[1].split(";", 1)[0])
_coords = [(5.32, 60.39), (17.3, 62.39), (18.07, 59.33), (25.47, 65.01), (24.94, 60.17), (31.27, 58.52), (24.75, 59.44), (24.1, 56.95), (21.13, 55.7), (20.45, 54.72), (10.69, 53.87), (18.65, 54.35), (14.3, 53.9), (12.25, 54.12), (12.57, 55.68), (8.76, 55.33), (10.3, 57.3), (10.75, 59.91), (18.3, 57.64), (9.99, 53.55), (8.8, 53.08), (6.96, 50.94), (-0.1, 51.5), (-3.19, 55.95)]
assert len(_towns) == len(_coords)
TW = [(town[0], lo, la) for town, (lo, la) in zip(_towns, _coords)]
KX,KY,LO0,LA0=68,128,-4.5,66.2
P=lambda lo,la:(round((lo-LO0)*KX),round((LA0-la)*KY))
