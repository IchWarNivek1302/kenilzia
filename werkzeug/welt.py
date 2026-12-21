"""Erzeugt js/welt.js: echte Küsten für die Überseekarte der Expeditionen.
Quelle: Natural Earth (gemeinfrei), ne_50m_land.
Aufruf: python3 werkzeug/welt.py <ordner mit den geojson-dateien>
Braucht shapely und numpy (pip install shapely numpy)."""
import json, sys, base64, math
import numpy as np
from shapely.geometry import shape, box, Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely import contains_xy

SRC = sys.argv[1]
W0, W1, S0, N0 = -100, 125, -45, 75     # Ausschnitt in Grad
TILE = 15                                # Kacheln, damit nur Aufgedecktes gezeichnet wird
CELL = .5                                # Wasserraster in Grad
A = ''.join(chr(c) for c in range(35, 127) if chr(c) not in '\\~')  # 90 Zeichen ohne " \ ~
assert len(A) == 90

def load(name):
    g = json.load(open(f"{SRC}/{name}.geojson"))
    return unary_union([shape(f["geometry"]) for f in g["features"]]).intersection(box(W0 - 1, S0 - 1, W1 + 1, N0 + 1))

def polys(g):
    if g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, MultiPolygon): return list(g.geoms)
    return [p for x in getattr(g, "geoms", []) for p in polys(x)]

def enc(ring):
    out, px, py = [], 0, 0
    for x, y in ring:
        qx, qy = round(x * 10), round(y * 10)
        for d in (qx - px, qy - py):
            if -44 <= d <= 45: out.append(A[d + 44])
            else:
                v = d + 364500; out.append('~' + A[v // 8100] + A[v // 90 % 90] + A[v % 90])
        px, py = qx, qy
    return ''.join(out)

def tiles(geom, tol, minarea):
    res = {}
    for tx in range(W0, W1, TILE):
        for ty in range(S0, N0, TILE):
            b = box(tx, ty, tx + TILE, ty + TILE)
            part = geom.intersection(b)
            out = []
            for p in polys(part):
                if p.area < minarea: continue
                p = p.simplify(tol, preserve_topology=True)
                if p.is_empty: continue
                for q in polys(p):
                    rings = [list(q.exterior.coords)[:-1]] + [list(r.coords)[:-1] for r in q.interiors if Polygon(r).area > minarea * 4]
                    rings = [r for r in rings if len(r) >= 3]
                    if rings: out.append([enc(r) for r in rings])
            if out: res[f"{(tx - W0) // TILE},{(ty - S0) // TILE}"] = out
    return res

fine = load("ne_50m_land")
F = tiles(fine, .035, .01)

# Wasserraster: Zellmitte nicht an Land und vom Ärmelkanal aus erreichbar
nx, ny = int((W1 - W0) / CELL), int((N0 - S0) / CELL)
xs = W0 + (np.arange(nx) + .5) * CELL
ys = S0 + (np.arange(ny) + .5) * CELL
X, Y = np.meshgrid(xs, ys)
land = contains_xy(fine, X, Y)
# Engen von Hand offen halten (Länge, Breite)
for lon, lat in [(-5.75, 35.95), (-5.25, 35.95), (-6.25, 35.95), (1.25, 50.95), (1.75, 51.05), (43.25, 12.75), (43.4, 12.6), (56.25, 26.5), (56.6, 26.4),
                 (100.75, 2.75), (101.25, 2.25), (103.75, 1.25), (12.75, 55.75), (12.75, 55.25), (10.75, 55.25), (10.75, 54.75), (-5.25, 50.0)]:
    land[int((lat - S0) / CELL), int((lon - W0) / CELL)] = False
water = ~land
seen = np.zeros_like(water)
start = (int((51 - S0) / CELL), int((1.5 - W0) / CELL))
assert water[start], "Start liegt an Land"
todo = [start]; seen[start] = True
while todo:
    j, i = todo.pop()
    for dj in (-1, 0, 1):
        for di in (-1, 0, 1):
            a, b = j + dj, i + di
            if 0 <= a < ny and 0 <= b < nx and water[a, b] and not seen[a, b]:
                seen[a, b] = True; todo.append((a, b))
bits = np.packbits(seen.flatten()).tobytes()
out = {"box": [W0, W1, S0, N0], "tile": TILE, "cell": CELL, "nx": nx, "ny": ny,
       "water": base64.b64encode(bits).decode(), "fine": F}
js = ("/* Echte Küsten für die Expeditionen, aus Natural Earth (gemeinfrei), erzeugt von werkzeug/welt.py. Nicht von Hand ändern.\n"
      "   fine: Kacheln je " + str(TILE) + " Grad, Ringe als Zeichenketten (Zehntelgrad, Differenzen), water: Raster je " + str(CELL) + " Grad als Bits. */\n"
      "const WELT=" + json.dumps(out, separators=(",", ":"), ensure_ascii=True) + ";\n")
open("js/welt.js", "w").write(js)
print("Größe", len(js), "fein", sum(len(json.dumps(v)) for v in F.values()), "Wasser", seen.sum(), "von", nx * ny)
