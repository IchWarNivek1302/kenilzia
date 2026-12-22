#!/usr/bin/env python3
"""Nimmt die gemalten Tiere aus den Weiden heraus (img/stadt/land/*_leer.webp), damit dort laufende Tiere stehen können.
Aufruf: python3 werkzeug/weide_leer.py   (braucht numpy, pillow, opencv)"""
import os, numpy as np, cv2
from PIL import Image
D = os.path.join(os.path.dirname(__file__), "..", "img", "stadt")
TIERE = {"schafe": [(61, 40, 98, 74), (121, 42, 159, 77), (95, 64, 131, 99)], "kuehe": [(55, 42, 102, 80), (87, 62, 141, 106)]}
for win in ("", "w/"):
    for n, rs in TIERE.items():
        a = np.array(Image.open(f"{D}/{win}land/{n}.webp").convert("RGBA")); h, w = a.shape[:2]; m = np.zeros((h, w), np.uint8)
        for x0, y0, x1, y1 in rs: cv2.ellipse(m, ((x0+x1)//2, (y0+y1)//2), ((x1-x0)//2+2, (y1-y0)//2+2), 0, 0, 360, 255, -1)
        # Boden als glatte Farbfläche aus der freien Weide schätzen, dann Halme darüber
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); inn = (np.abs(xx-108)/88+np.abs(yy-73)/40 < 1) & (m == 0); c = a[..., :3].astype(np.float32)
        med = np.median(c[62:73, 42:60].reshape(-1, 3), 0); inn &= np.abs(c-med).max(-1) < 26; A = np.stack([xx[inn], yy[inn], np.ones(inn.sum())], 1)
        b2 = np.stack([(np.stack([xx, yy, np.ones_like(xx)], -1) @ np.linalg.lstsq(A, c[inn][:, k], rcond=None)[0]) for k in range(3)], -1)
        rg = np.random.default_rng(7); t = np.zeros((h, w), np.float32)
        for _ in range(900): x, y = rg.integers(0, w-2), rg.integers(3, h); l = rg.integers(1, 4); t[y-l:y, x] += rg.choice([-26, -16, 14, 24])
        t = (cv2.GaussianBlur(t, (0, 0), .6)+cv2.GaussianBlur(rg.normal(0, 60, (h, w)).astype(np.float32), (0, 0), 3))[..., None]*(np.array([1, .95, .6]) if not win else np.array([.6, .7, .8]))
        k = np.clip(cv2.GaussianBlur(m.astype(np.float32)/255, (0, 0), 3)*2.1, 0, 1)[..., None]
        a[..., :3] = np.clip(a[..., :3]*(1-k)+(b2+t)*k, 0, 255); Image.fromarray(a).save(f"{D}/{win}land/{n}_leer.webp", quality=88, method=6)
