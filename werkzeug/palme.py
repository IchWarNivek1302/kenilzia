# Palmen für die warmen Küsten der Expeditionen: python3 palme.py  (braucht Pillow, schreibt img/stadt/baum/palme.webp und palme2.webp)
import math, random, os
from PIL import Image, ImageDraw, ImageFilter
Q = 6  # Überabtastung
ZIEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "stadt", "baum")

def misch(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))

def palme(name, w, h, fuss, kopf, bauch, wedel, saat):
    rnd = random.Random(saat)
    im = Image.new("RGBA", (w * Q, h * Q), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    (x0, y0), (x1, y1) = fuss, kopf
    def stamm(t):
        cx, cy = (x0 + x1) / 2 + bauch, (y0 + y1) / 2
        return ((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1)
    # Wedel: Winkel, Länge, vorn (1) oder hinten (0)
    def blatt(w0, l, vorn, hell):
        pts = []
        for i in range(41):
            t = i / 40
            x = x1 + math.cos(w0) * l * t * (1 - .12 * t)
            y = y1 - math.sin(w0) * l * t * 1.12 + l * .82 * t ** 2.1
            pts.append((x, y))
        for i in range(3, 41, 2):
            t = i / 40
            (ax, ay), (bx, by) = pts[i - 1], pts[i]
            r = math.atan2(by - ay, bx - ax)
            lang = l * .25 * (math.sin(math.pi * min(1, t * .86 + .12)) ** .7) * (.88 + rnd.random() * .24)
            for s in (-1, 1):
                a = r + s * (.86 - .38 * t)
                ex, ey = bx + math.cos(a) * lang, by + math.sin(a) * lang * .92 + lang * .42
                licht = hell + (.16 if s * math.cos(r) < 0 else -.10) + (rnd.random() - .5) * .22
                c = misch((44, 60, 30), (148, 160, 84), max(0, min(1, licht)))
                d.line([(bx * Q, by * Q), ((bx * .45 + ex * .55 + .6) * Q, (by * .45 + ey * .55 - 1) * Q), (ex * Q, ey * Q)], fill=c + (255,), width=round(Q * (2.3 - .9 * t)), joint="curve")
        d.line([(x * Q, y * Q) for x, y in pts], fill=misch((92, 100, 52), (176, 170, 104), hell) + (255,), width=round(Q * 1.1), joint="curve")
    for w0, l, vorn, hell in wedel:
        if not vorn: blatt(math.radians(w0), l, 0, hell)
    # Stamm aus schrägen Ringen, links hell, rechts dunkel
    n = 150
    for i in range(n):
        t = i / n
        x, y = stamm(t)
        b = (7.2 - 3.4 * t) + (2.6 * (1 - t) ** 9)
        ring = .5 + .5 * math.sin(t * 105)
        for k in range(12):
            u = k / 11 * 2 - 1
            f = misch((172, 138, 92), (74, 52, 32), max(0, min(1, .5 + u * .46 + (1 - ring) * .16)))
            xx = x + u * b * .92
            d.ellipse([(xx - 1.1) * Q, (y - 1.2) * Q, (xx + 1.1) * Q, (y + 1.6) * Q], fill=f + (255,))
    # Kokosnüsse unter der Krone
    for ox, oy in ((-4.5, 4.5), (4, 5.5), (0, 7.5)):
        r = 3.6
        d.ellipse([(x1 + ox - r) * Q, (y1 + oy - r) * Q, (x1 + ox + r) * Q, (y1 + oy + r) * Q], fill=(84, 56, 30, 255))
        d.ellipse([(x1 + ox - r * .6) * Q, (y1 + oy - r * .7) * Q, (x1 + ox + r * .1) * Q, (y1 + oy - r * .05) * Q], fill=(140, 100, 60, 255))
    for w0, l, vorn, hell in wedel:
        if vorn: blatt(math.radians(w0), l, 1, hell)
    im = im.resize((w * 2, h * 2), Image.LANCZOS)
    # Dunkler weicher Rand wie bei den anderen Bäumen
    a = im.getchannel("A")
    rand = Image.new("RGBA", im.size, (38, 40, 20, 0))
    rand.putalpha(a.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)).point(lambda v: round(v * .8)))
    rand.alpha_composite(im)
    out = rand.resize((w, h), Image.LANCZOS)
    out.save(os.path.join(ZIEL, name + ".webp"), quality=88, method=6)
    return out

W1 = [(84, 58, 0, .16), (118, 60, 0, .12), (52, 62, 0, .18), (150, 62, 0, .14), (20, 60, 0, .24), (170, 60, 1, .36), (6, 62, 1, .44), (136, 64, 1, .50), (40, 66, 1, .58), (104, 60, 1, .60), (70, 60, 1, .70), (196, 46, 1, .30), (-14, 48, 1, .38)]
W2 = [(94, 52, 0, .16), (60, 56, 0, .18), (128, 54, 0, .12), (24, 56, 0, .22), (158, 56, 0, .16), (176, 54, 1, .36), (2, 56, 1, .46), (144, 58, 1, .50), (36, 60, 1, .58), (110, 54, 1, .62), (74, 54, 1, .70), (200, 42, 1, .30), (-20, 44, 1, .38)]
if __name__ == "__main__":
    palme("palme", 150, 215, (60, 210), (78, 66), -14, W1, 3)
    palme("palme2", 140, 175, (80, 170), (64, 60), 12, W2, 8)
