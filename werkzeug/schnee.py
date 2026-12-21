# Schneebilder für alle Stadtbilder ohne eigenes Winterbild: obere Flächen (Dächer) weiß, Kanten bleiben.
# python3 schnee.py  -> img/stadt/schnee/<gruppe>_<name>.webp
import os,numpy as np
from PIL import Image
from scipy import ndimage
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/stadt/')
rng=np.random.default_rng(9)
for grp in ['geb','haus','werk','land','gasse','bau']:
  for f in sorted(os.listdir(R+grp)):
    if not f.endswith('.webp'):continue
    im=np.asarray(Image.open(R+grp+'/'+f).convert('RGBA')).astype(np.float32);a=im[...,3]>100;H,Wd=a.shape
    if not a.any():continue
    # Abstand von der Oberkante je Spalte, relativ zur Höhe des Bildes
    top=np.where(a.any(0),a.argmax(0),H);yy=np.arange(H)[:,None];depth=(yy-top[None,:])/H
    lum=im[...,:3].mean(2)/255
    # Dachflächen: oberer Teil, keine hellen Wände; Schnee deckend, Schatten aus dem Original
    nz=ndimage.gaussian_filter(rng.standard_normal((H,Wd)),2)*.05
    k=.42 if grp in('geb','haus','werk') else .3
    band=np.clip((k+nz-depth)/.05,0,1)
    roof=np.clip((.66-lum)/.12,0,1)
    m=ndimage.binary_opening((band*roof)>.5,iterations=1).astype(np.float32)
    m=ndimage.gaussian_filter(m,.7)*a
    sh=np.clip(.72+.55*lum,0,1.1)[...,None]
    white=np.array([238,243,250])*sh
    out=im.copy();out[...,:3]=im[...,:3]*(1-m[...,None]*.93)+white*m[...,None]*.93
    Image.fromarray(np.clip(out,0,255).astype(np.uint8),'RGBA').save(R+f'schnee/{grp}_{f}',quality=82)
print('ok')
