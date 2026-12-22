#!/usr/bin/env python3
"""Rendert Stadtmauer, Tore und Mauertürme (4 Stufen) aus einem 3D-Modell in der Stadt-Perspektive (Raute 2:1).
Alles entsteht aus denselben Steinen, darum passen Mauer, Tor und Turm nahtlos zusammen.
Aufruf: python3 werkzeug/mauer.py [name ...]   -> img/stadt/stein/*.webp (w_ = Winter)
Einheiten: 1 = ein Feld. Achsen: i nach rechts unten, j nach links unten, z nach oben. Bildmitte unten: siehe BOX."""
import sys, os
import numpy as np
from multiprocessing import Pool
from PIL import Image
ZIEL = os.path.join(os.path.dirname(__file__), "..", "img", "stadt", "stein")
PX = 90.5097          # Bildpunkte der Stadt je Feld
SC, SS = 2.5, 2       # Bildschärfe und Überabtastung
V = np.array([.61237, .61237, .5])           # zur Kamera
RI = np.array([.70711, -.70711, 0]); UP = np.array([-.35355, -.35355, .86603])
LI = np.array([.16, .62, .77]); LI = LI / np.linalg.norm(LI)
f32 = np.float32

def h1(a, b=0, c=0):
    n = (np.floor(a).astype(np.int64) * 374761393 + np.floor(b).astype(np.int64) * 668265263 + np.int64(c) * 2147483647) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff).astype(f32) / 65535
def noise(x, y, s=0, per=None):
    xi, yi = np.floor(x), np.floor(y); u, v = x - xi, y - yi; u = u*u*(3-2*u); v = v*v*(3-2*v)
    w = (lambda q: q % per) if per else (lambda q: q)
    return (h1(w(xi), yi, s)*(1-u) + h1(w(xi+1), yi, s)*u)*(1-v) + (h1(w(xi), yi+1, s)*(1-u) + h1(w(xi+1), yi+1, s)*u)*v
def fbm(x, y, s=0): return (noise(x, y, s)*.5 + noise(x*2.1, y*2.1, s+1)*.28 + noise(x*4.3, y*4.3, s+2)*.22)

# ---- Grundkörper: Abstand ----
def box(p, c, b, r=.006):
    q = np.abs(p - np.array(c, f32)) - (np.array(b, f32) - r)
    return np.sqrt((np.maximum(q, 0)**2).sum(-1)) + np.minimum(q.max(-1), 0) - r
def cyl(p, c, r, z0, z1, r1=None):
    d = np.hypot(p[..., 0]-c[0], p[..., 1]-c[1]); t = np.clip((p[..., 2]-z0)/(z1-z0), 0, 1)
    R = r if r1 is None else r + (r1-r)*t
    a = d - R; b = np.abs(p[..., 2]-(z0+z1)/2) - (z1-z0)/2
    return (np.minimum(np.maximum(a, b), 0) + np.hypot(np.maximum(a, 0), np.maximum(b, 0))) * (1 if r1 is None else .8)
def cone(p, c, r, z0, z1): return cyl(p, c, r, z0, z1, .012)
def hip(p, c, bx, by, z0, z1, ridge=0.):
    """Walmdach: Grundfläche bx × by, First entlang i mit halber Länge ridge"""
    x = np.abs(p[..., 0]-c[0]); y = np.abs(p[..., 1]-c[1]); z = p[..., 2]-z0; h = z1-z0
    a = (y*h + z*by - h*by)/np.hypot(h, by); w = bx-ridge; b = ((x-ridge)*h + z*w - h*w)/np.hypot(h, w)
    return np.maximum(np.maximum(a, b), -z)

class Szene:
    """Sammelt Körper mit Material; swap vertauscht i und j (Mauer entlang j), flip spiegelt quer zur Mauer"""
    def __init__(s, swap=False, flip=False): s.o = []; s.swap = swap; s.flip = flip
    def add(s, fn, mat): s.o.append((fn, mat)); return s
    def lok(s, p):
        if s.swap: p = p[..., [1, 0, 2]]
        if s.flip: p = p * np.array([1, -1, 1], f32)
        return p
    dreh = lok
    def d(s, p):
        p = s.lok(p); D = np.full(p.shape[:-1], 9, f32); M = np.zeros(p.shape[:-1], np.int8)
        for fn, m in s.o:
            e = fn(p); k = e < D; D = np.where(k, e, D); M = np.where(k, m, M)
        return D, M

STEIN, GEHWEG, ZIEGEL, HOLZ, DUNKEL, EISEN, DACHZ, SCHIEFER, TUCH, GOLD, BACK, PUTZ = range(1, 13)
# ---- Bauteile. Lokale Achsen: x entlang der Mauer, y quer (außen = -y), z hoch ----
H, HP, DI = .50, .64, .13     # Wehrgang, Oberkante Brüstung, halbe Dicke
def zinnen(p, z=HP, y=-.095, per=.25, w=.078, dy=.04, h=.075):
    q = p.copy(); q[..., 0] = (p[..., 0] + per/2) % per - per/2
    return box(q, (0, y, z+h/2-.004), (w, dy, h/2+.008))
def mauer(sz, x0=-60, x1=60, bogen=True):
    cx, hx = (x0+x1)/2, (x1-x0)/2
    def leib(p):
        a = box(p, (cx, 0, H/2-.1), (hx, DI, H/2+.1))
        if bogen:                                     # Blendbögen an der Stadtseite tragen den Gang
            q = p.copy(); q[..., 0] = (p[..., 0]) % .5 - .25
            n = np.minimum(box(q, (0, DI, .10), (.165, .05, .20)), np.maximum(np.hypot(q[..., 0], q[..., 2]-.30)-.165, np.abs(q[..., 1]-DI)-.05))
            a = np.maximum(a, -n)
        return a
    sz.add(leib, BACK)
    sz.add(lambda p: box(p, (cx, .012, H+.006), (hx, DI+.022, .018)), GEHWEG)
    sz.add(lambda p: box(p, (cx, -.095, (H+HP)/2), (hx, .04, (HP-H)/2+.01)), BACK)
    sz.add(lambda p: np.maximum(zinnen(p), np.abs(p[..., 0]-cx)-hx), BACK)
    sz.add(lambda p: np.maximum(zinnen(p, HP+.066, -.095, .25, .084, .046, .012), np.abs(p[..., 0]-cx)-hx), GEHWEG)
    sz.add(lambda p: box(p, (cx, -.0, .02), (hx, DI+.022, .10)), STEIN)
def rundkranz(p, r, z, n, w=.55, d=.045, h=.085):
    a = np.arctan2(p[..., 1], p[..., 0]); s = 2*np.pi/n; a = (a + s/2) % s - s/2; R = np.hypot(p[..., 0], p[..., 1])
    q = np.stack([R, a*r, p[..., 2]], -1); return box(q, (r, 0, z+h/2), (d, s*r*w/2, h/2+.006))*.9
def scharte(a, z, r):
    c, s = np.cos(a), np.sin(a)
    return lambda p: box(np.stack([p[..., 0]*c+p[..., 1]*s, -p[..., 0]*s+p[..., 1]*c, p[..., 2]], -1), (r, 0, z), (.03, .013, .06), .002)
def kanone(a, z, r, l=.13):
    c, s = np.cos(a), np.sin(a)
    def g(p):
        q = np.stack([p[..., 0]*c+p[..., 1]*s, -p[..., 0]*s+p[..., 1]*c, p[..., 2]-z], -1)
        t = np.clip((q[..., 0]-r)/l, 0, 1); d = np.sqrt((q[..., 0]-r-t*l)**2+q[..., 1]**2+q[..., 2]**2)
        return np.minimum(d-(.028-.008*t), np.maximum(np.hypot(q[..., 1], q[..., 2])-.026, np.abs(q[..., 0]-r-l)-.010))
    return g
def fahne(sz, z, h=.30):
    sz.add(lambda p: cyl(p, (0, 0), .008, z, z+h), HOLZ)
    # Tuch steht quer im Bild: Richtung rechts (i - j)
    def t(p):
        u = (p[..., 0]-p[..., 1])*.7071; v = (p[..., 0]+p[..., 1])*.7071; q = np.stack([u, v+.018*np.sin(u*22), p[..., 2]], -1)
        return box(q, (.11, 0, z+h-.065), (.10, .006, .052), .003)*.7
    sz.add(t, TUCH)
def spitze(sz, z): sz.add(lambda p: cyl(p, (0, 0), .007, z, z+.09), EISEN); sz.add(lambda p: np.sqrt(p[..., 0]**2+p[..., 1]**2+(p[..., 2]-z-.05)**2)-.013, EISEN)
def turm(sz, st):
    r, hz = [(.225, .80), (.245, 1.05), (.275, 1.14), (.315, 1.22)][st]
    m = BACK
    sz.add(lambda p: cyl(p, (0, 0), r*1.10, -.1, hz*.34, r), STEIN)
    sz.add(lambda p: cyl(p, (0, 0), r, 0, hz), m)
    sz.add(lambda p: cyl(p, (0, 0), r*1.13, -.1, .05), STEIN)
    sz.add(lambda p: cyl(p, (0, 0), r+.016, hz*.50, hz*.50+.028), GEHWEG)
    # Auskragung auf Konsolen
    n = 16 if st < 3 else 20; R = r+.045
    sz.add(lambda p: rundkranz(p, r+.018, hz-.085, n, .5, .032, .085), BACK)
    if st in (0, 2, 3):
        def krone(p):
            a = cyl(p, (0, 0), R, hz, hz+.10); return np.maximum(a, -cyl(p, (0, 0), R-.05, hz+.03, hz+.4))
        sz.add(krone, m); sz.add(lambda p: rundkranz(p, R-.025, hz+.095, n//2+1, .56, .027, .075), m)
    if st == 1:
        sz.add(lambda p: cyl(p, (0, 0), R, hz, hz+.15), BACK)
        for k in range(10): sz.add(scharte(k*np.pi/5+.31, hz+.085, R), DUNKEL)
        sz.add(lambda p: cone(p, (0, 0), R+.035, hz+.145, hz+.70), DACHZ); spitze(sz, hz+.68)
    if st == 2:
        for a in (.2, np.pi/4+.02, 1.38, np.pi, -np.pi/2): sz.add(kanone(a, hz+.115, R-.07), EISEN)
        sz.add(lambda p: cyl(p, (0, 0), .10, hz, hz+.20), BACK); sz.add(lambda p: cone(p, (0, 0), .145, hz+.19, hz+.40), DACHZ); spitze(sz, hz+.38)
    if st == 3:
        for a in (.12, np.pi/4+.02, 1.45, np.pi, -np.pi/2): sz.add(kanone(a, hz+.115, R-.07), EISEN)
        for a in (.02, .80, 1.55): sz.add(kanone(a, hz*.66, r-.04, .10), EISEN)
        sz.add(lambda p: cyl(p, (0, 0), .175, hz, hz+.40), BACK)
        sz.add(lambda p: rundkranz(p, .18, hz+.33, 12, .5, .03, .07), GEHWEG); sz.add(lambda p: cyl(p, (0, 0), .205, hz+.40, hz+.45), BACK)
        sz.add(lambda p: rundkranz(p, .185, hz+.445, 9, .56, .022, .065), BACK)
        for a in (.1, .8, 1.5): sz.add(scharte(a, hz+.24, .175), DUNKEL)
        fahne(sz, hz+.43, .30)
    for a, z in ((.35, .42), (1.2, .42), (.8, .74), (1.62, .72), (-.05, .72)):
        if st < 3 or z < .5: sz.add(scharte(a, hz*z, r), DUNKEL)
def tor(sz):
    """Torhaus: Durchfahrt quer zur Mauer (entlang y), zwei Rundtürme davor und dahinter gemauerter Block, Ziegeldach"""
    b, t, h = .34, .27, .98
    def spitz(p, y0, r, z, tief):   # Spitzbogen
        x = np.abs(p[..., 0]); u = np.maximum(np.hypot(x+r*.55, np.maximum(p[..., 2]-z, 0))-r*1.55, -p[..., 2]-.5); return np.maximum(u, np.abs(p[..., 1]-y0)-tief)
    def leib(p):
        a = box(p, (0, 0, h/2-.05), (b, t, h/2+.05)); return np.maximum(a, -spitz(p, 0, .15, .26, 1))
    sz.add(leib, BACK)
    # Gewände: heller Bogenrahmen, beide Seiten
    for s in (-1, 1):
        sz.add(lambda p, s=s: np.maximum(spitz(p, s*t, .19, .265, .022), -spitz(p, 0, .15, .26, 1)), GEHWEG)
        for x in (-.24, -.12, 0, .12, .24): sz.add(lambda p, s=s, x=x: np.maximum(np.hypot(np.abs(p[..., 0]-x)+.035, np.maximum(p[..., 2]-.72, 0))-.075, np.maximum(np.abs(p[..., 1]-s*t)-.004, .60-p[..., 2])), DUNKEL if x in (-.12, .12) else PUTZ)
    for y in (-.13, .13): sz.add(lambda p, y=y: box(p, (b, y, .62), (.012, .015, .062), .002), DUNKEL); sz.add(lambda p, y=y: box(p, (-b, y, .62), (.012, .015, .062), .002), DUNKEL)
    # Fallgitter, halb hochgezogen
    def gitter(p):
        q = p.copy(); q[..., 0] = (p[..., 0]+.025) % .05-.025; q[..., 2] = (p[..., 2]+.0275) % .055-.0275
        g = np.minimum(np.hypot(q[..., 0], p[..., 1]), np.hypot(q[..., 2], p[..., 1]))-.008; return np.maximum(np.maximum(np.maximum(g, .26-p[..., 2]), p[..., 2]-.56), np.abs(p[..., 0])-.155)
    sz.add(gitter, EISEN)
    sz.add(lambda p: np.maximum(box(p, (0, 0, .0), (b+.025, t+.025, .12)), -spitz(p, 0, .16, .26, 1)), STEIN)
    sz.add(lambda p: box(p, (0, 0, h+.0), (b+.035, t+.035, .028)), GEHWEG)
    # Kragsteine
    def krag(p, ax):
        o = 1-ax; q = p.copy(); q[..., ax] = (p[..., ax]+.05) % .1-.05; e = (b, t)[o]; q[..., o] = np.abs(p[..., o])
        c = [0, 0, h-.055]; c[o] = e+.012; s = [0, 0, .035]; s[ax] = .02; s[o] = .02; return np.maximum(box(q, c, s), np.abs(p[..., ax])-(b, t)[ax])
    sz.add(lambda p: krag(p, 0), BACK); sz.add(lambda p: krag(p, 1), BACK)
    # Zinnenkranz und Dach
    def kranz(p):
        a = np.maximum(box(p, (0, 0, h+.06), (b+.03, t+.03, .05)), -box(p, (0, 0, h+.1), (b-.025, t-.025, .2)))
        q = p.copy(); q[..., 0] = (p[..., 0]+.0925) % .185-.0925; q[..., 1] = (p[..., 1]+.0925) % .185-.0925
        z1 = np.maximum(box(np.stack([q[..., 0], np.abs(p[..., 1]), p[..., 2]], -1), (0, t+.002, h+.14), (.055, .028, .05)), np.abs(p[..., 0])-b-.03)
        z2 = np.maximum(box(np.stack([np.abs(p[..., 0]), q[..., 1], p[..., 2]], -1), (b+.002, 0, h+.14), (.028, .055, .05)), np.abs(p[..., 1])-t-.03)
        return np.minimum(a, np.minimum(z1, z2))
    sz.add(kranz, BACK)
    sz.add(lambda p: box(p, (0, 0, h+.10), (b-.07, t-.07, .10)), BACK)
    sz.add(lambda p: hip(p, (0, 0), b-.02, t-.02, h+.19, h+.60, .14), DACHZ)
    for x in (-.14, .14): sz.add(lambda p, x=x: cyl(p, (x, 0), .008, h+.56, h+.66), EISEN)

# ---- Oberfläche ----
def steine(u, z, bh=.062, bw=.15, s=0, per=0):
    """Mauerwerk: Farbe-Faktor, Fuge (0..1), Höhe. u entlang, periodisch mit per (in Feldern), damit Kacheln anschließen"""
    row = np.floor(z/bh); nb = max(1, round(1/bw)); off = h1(row, row*0, s+3)*.8
    U = u*nb + off; c = np.floor(U); w = (h1(c % (nb*per) if per else c, row, s+5)-.5)*.5
    fu = U-c; e = np.minimum(fu-0, 1-fu)/nb; ez = np.minimum(z-row*bh, (row+1)*bh-z)
    k = c % (nb*per) if per else c
    f = h1(k, row, s+7); g = np.clip(np.minimum(e, ez)/.008, 0, 1)
    return f, g, w
PAL = {STEIN: ((92, 88, 80), (142, 135, 120)), GEHWEG: ((122, 112, 98), (158, 148, 130)), BACK: ((116, 70, 55), (170, 108, 86)), PUTZ: ((150, 140, 122), (186, 176, 156)),
       HOLZ: ((92, 64, 40), (120, 86, 54)), DUNKEL: ((26, 22, 20), (30, 26, 24)), EISEN: ((48, 46, 46), (72, 70, 68)),
       DACHZ: ((104, 58, 46), (150, 90, 68)), TUCH: ((112, 34, 32), (136, 44, 38)), GOLD: ((206, 160, 62), (226, 184, 86))}
# ---- Gemalte Bilder (werkzeug/bildbogen/neu): Oberflächen für die Mauer, Türme und Tore ----
NEU = os.path.join(os.path.dirname(__file__), "bildbogen", "neu")
_tex = {}
def textur(k):
    """Viertel von oberflaechen.png als lineares Feld, auf die Mittelfarbe der Türme abgestimmt"""
    if k not in _tex:
        a = np.asarray(Image.open(os.path.join(NEU, "oberflaechen.png")).convert("RGB")).astype(f32); h = a.shape[0]//2
        i, j = {BACK: (0, 0), STEIN: (0, 1), GEHWEG: (1, 1)}[k]; a = a[i*h:(i+1)*h, j*h:(j+1)*h]
        ziel = np.array({BACK: (163, 107, 82), STEIN: (150, 140, 116), GEHWEG: (164, 150, 122)}[k], f32)
        _tex[k] = a*(ziel/a.mean((0, 1)))
    return _tex[k]
def lies(k, u, z, fein):
    """Oberfläche weich gemittelt lesen; fein = Kacheln je Feld"""
    a = textur(k); h = a.shape[0]; e = h*fein/PX/SC/SS*.7; c = 0
    for dx, dy in ((-.3, -.3), (.3, -.3), (-.3, .3), (.3, .3)):
        c = c+a[np.floor((-z*fein*h+dy*e)).astype(np.int64) % h, np.floor(u*fein*h+dx*e).astype(np.int64) % h]
    return c/4
def gemalt(b, hit):
    """Gemaltes Bild deckungsgleich zum Modell: Mitte je Bild fest, unten bündig, Grün am Rand aufgefüllt"""
    from scipy import ndimage
    turm_ = b[0] == "t" and b[1:].isdigit(); n, mitte = ("tuerme", 192+384*int(b[1:])) if turm_ else ("tore", 256+512*"nwo".index(b[3]))
    a = np.asarray(Image.open(os.path.join(NEU, n+".png")).convert("RGB")).astype(f32); g = (a[..., 1]-np.maximum(a[..., 0], a[..., 2])) > 14
    g = ndimage.binary_dilation(g, iterations=1); a = a[tuple(ndimage.distance_transform_edt(g, return_distances=False, return_indices=True))]
    a = a+(a.mean(-1, keepdims=True)-a)*.12            # etwas gedeckter, passend zu den Häusern
    x0 = BOX["turm" if turm_ else "tor"][0]; unten = np.flatnonzero(hit.any(1))[-1]; H_, W_ = hit.shape
    Y, X = np.mgrid[0:H_, 0:W_]; return a[np.clip(Y-unten+971, 0, a.shape[0]-1), np.clip(X+round(x0*SC*SS)+mitte, 0, a.shape[1]-1)]
def farbe(p, n, m, per):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; ax = np.abs(n[..., 0]) > np.abs(n[..., 1]); top = n[..., 2] > .75
    rund = per == 0
    u = np.where(ax, y, x)
    if rund: R = np.maximum(np.hypot(x, y), .03); u = np.arctan2(y, x)*.24/1.0*1.35
    u = np.where(top, x, u); w = np.where(top, y, z)
    C = np.zeros(p.shape, f32); hell = np.ones(x.shape, f32)
    for k, (a, b) in PAL.items():
        s = m == k
        if not s.any(): continue
        a = np.array(a, f32); b = np.array(b, f32); U, W = u[s], w[s]
        if k in (STEIN, BACK, GEHWEG):
            c = lies(k, U, W, {STEIN: 2, BACK: 2, GEHWEG: 2}[k])
            c = c*(.86+.28*fbm(U*2.3, W*2.3, 22)[..., None])
            nass = np.clip(1-z[s]/.22, 0, 1)*fbm(U*5, z[s]*5, 12)   # Fuß: Moos und Schmutz
            c = c*(1-.42*nass[..., None])+np.array([64, 76, 40], f32)*(.34*nass[..., None])
        elif k == DACHZ:
            v = z[s]/.036; r0 = np.floor(v); fu = u[s]/.040+(r0 % 2)*.5; t = h1(np.floor(fu), r0, 8); c = a+(b-a)*t[..., None]
            sh = (.62+.38*np.clip((v-r0)*2.4, 0, 1))*(.80+.20*np.sin(np.clip((fu-np.floor(fu)), 0, 1)*np.pi)); c = c*sh[..., None]*(.88+.24*fbm(U*12, W*12, 3))[..., None]
        else: c = a+(b-a)*fbm(U*20, W*20, k)[..., None]
        C[s] = c
    return C

def render(sz, x0, x1, y0, y1, clip=None, per=0, boden=True, bild=None, wand=None):
    """Bild von Bildschirm-x0..x1 (rechts) und y0..y1 (nach oben) in Stadtpunkten um den Mittelpunkt des Feldes"""
    k = SC*SS; w, h = int(round((x1-x0)*k)), int(round((y1-y0)*k))
    X, Y = np.meshgrid((np.arange(w)+.5)/k+x0, y1-(np.arange(h)+.5)/k)
    o = (X/PX)[..., None]*RI + (Y/PX)[..., None]*UP + V*4; o = o.astype(f32); v = (-V).astype(f32)
    t = np.zeros((h, w), f32); act = np.ones((h, w), bool); hit = np.zeros((h, w), bool)
    for _ in range(110):
        idx = np.nonzero(act)
        if not len(idx[0]): break
        p = o[idx]+v*t[idx][:, None]; d, _m = sz.d(p); 
        t[idx] += np.clip(d, .0006, .5)*.92; hh = d < .0012; hit[idx] |= hh; act[idx] = ~hh & (t[idx] < 8.5) & (p[:, 2] > -.02)
    p = o+v*t[..., None]; hit &= p[..., 2] > -.004
    # Boden
    tb = o[..., 2]/V[2]; pb = o+v*tb[..., None]
    def clipm(q):
        if clip is None: return np.ones(q.shape[:-1], bool)
        l = sz.lok(q)[..., 0]; return clip(l)
    out = np.zeros((h, w, 4), f32); win = out.copy(); s = hit & clipm(p); q = p[s]
    if len(q):
        e = .0016; n = np.stack([sz.d(q+np.array(a, f32)*e)[0]-sz.d(q-np.array(a, f32)*e)[0] for a in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)+1e-9
        m = sz.d(q)[1]; nl = sz.dreh(n); C = farbe(sz.lok(q), nl, m, per)
        ao = np.ones(len(q), f32)
        for a in (.02, .05, .11, .2): ao -= np.clip(a-sz.d(q+n*a)[0], 0, a)*(.55/a)*.5
        ao = np.clip(ao, .25, 1); sh = schatten(sz, q+n*.004); lam = np.clip((n*LI).sum(-1), 0, 1)
        E = (.46+.16*n[:, 2:3])*ao[:, None]*np.array([.86, .93, 1.08], f32)+(1.02*lam*sh)[:, None]*np.array([1.06, 1.00, .90], f32)
        C = C*E
        if bild:                                      # gemaltes Bild; Mauerstümpfe am Tor bleiben wie die Mauer daneben
            G = gemalt(bild, s)[s]; k = np.ones(len(q), bool) if wand is None else ~((np.abs(sz.lok(q)[:, 0]) > .345) & (wand.d(q)[0] < .003))
            C[k] = G[k]
        out[s, :3] = np.clip(C, 0, 255); out[s, 3] = 255
        f = np.clip((n[:, 2]-.42+.25*(fbm(q[:, 0]*14, q[:, 1]*14, 5)-.5))*5, 0, 1); f = np.where((m == EISEN) | (m == TUCH), f*.4, f); W = np.array([238, 243, 250], f32)*np.clip(.62+.42*lam*sh+.10*ao, 0, 1.03)[:, None]; C = C*(1-f[:, None])+W*f[:, None]
        win[s, :3] = np.clip(C, 0, 255); win[s, 3] = 255
    g = ~hit & (clipm(pb) if boden else True); q = pb[g]
    if len(q):
        q = q.copy(); q[:, 2] = .002; a = 1-schatten(sz, q); d = sz.d(q)[0]; k0 = np.clip(1-d/.10, 0, 1)**2
        al = np.clip(.40*a+.42*k0, 0, .62); al *= np.clip((x1-X[g])/45, 0, 1) if bild and wand is None else 1; al[al < .02] = 0   # Schatten läuft am Bildrand weich aus
        for o_, c_ in ((out, (30, 26, 18)), (win, (44, 54, 78))): o_[g, :3] = c_; o_[g, 3] = al*255
    return fertig(out, h, w), fertig(win, h, w)
def fertig(out, h, w):
    a = out[..., 3:4]/255; out[..., :3] *= a; o2 = out.reshape(h//SS, SS, w//SS, SS, 4).mean((1, 3)); a = o2[..., 3:4]/255; o2[..., :3] = np.where(a > 0, o2[..., :3]/np.maximum(a, 1e-4), 0)
    return Image.fromarray(np.clip(o2, 0, 255).astype(np.uint8), "RGBA")
def schatten(sz, q):
    r = np.ones(len(q), f32); t = np.full(len(q), .012, f32); L = LI.astype(f32)
    for _ in range(34):
        d = sz.d(q+L*t[:, None])[0]; r = np.minimum(r, np.clip(d*11/t, 0, 1)); t += np.clip(d, .008, .12)
    return np.clip(r, 0, 1)

# Kästen in Stadtpunkten um die Feldmitte: x0, x1, unten, oben (city.js WALLBOX)
BOX = {"mauer": (-50, 50, -34, 78), "tor": (-60, 112, -44, 152), "turm": (-40, 88, -32, 184)}
class Versatz:
    """Dieselbe Szene, um v Felder entlang der Mauer verschoben, damit die Steine über die Kacheln weiterlaufen"""
    def __init__(s, sz, v): s.sz = sz; s.a = np.array([0, v, 0] if sz.swap else [v, 0, 0], f32)
    def d(s, p): return s.sz.d(p+s.a)
    def lok(s, p): return s.sz.lok(p+s.a)
    def dreh(s, n): return s.sz.lok(n)
def bau(b):
    art = b.rstrip("0123456789")
    if art in ("n", "w", "o"):          # Mauer Norden (entlang i), Westen, Osten (entlang j), Kachel 0 oder 1; 2 und 3: halbe Stücke bis in den Turm
        sz = Szene(swap=art != "n", flip=art == "o"); mauer(sz); v = int(b[1:]); eps = .012; lo, hi = (v-.5, v+.5) if v < 2 else (0, .5) if v == 2 else (-.5, 0)
        im = render(Versatz(sz, v if v < 2 else 0), *BOX["mauer"], lambda l: (l > lo-eps) & (l < hi+eps), 2)
    elif art.startswith("tor"):
        r = b[3:]; sz = Szene(swap=r != "n", flip=r == "o"); mauer(sz, -.52, -.30); mauer(sz, .30, .52); wand = Szene(swap=r != "n", flip=r == "o"); wand.o = sz.o[:]; tor(sz)
        im = render(sz, *BOX["tor"], lambda l: np.abs(l) < .512, 2, False, b, wand)
    else: sz = Szene(); turm(sz, int(b[1:])); im = render(sz, *BOX["turm"], None, 0, True, b)
    for v, q in zip(("", "w_"), im): q.save(os.path.join(ZIEL, v+b+".webp"), quality=84, method=6, alpha_quality=88)
    return b, im[0].size
ALLE = ["n0", "n1", "w0", "w1", "o0", "o1", "n2", "n3", "w2", "w3", "o2", "o3", "torn", "torw", "toro", "t0", "t1", "t2", "t3"]
if __name__ == "__main__":
    L = sys.argv[1:] or ALLE
    with Pool(min(4, len(L))) as P:
        for r in P.imap_unordered(bau, L): print(*r, flush=True)
