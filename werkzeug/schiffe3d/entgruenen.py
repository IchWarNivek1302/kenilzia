# Nimmt den Grünstich aus fertigen Schiffsbildern (kam von der grünen Freistellfläche und dem Licht im Foto):
# python3 werkzeug/schiffe3d/entgruenen.py kogge [weitere Namen]. Nach jedem Neuerzeugen mit <name>_textur.py oder schiffe_drehen.py einmal laufen lassen.
# Mehrfach laufen schadet nicht: Was nicht mehr grün ist, bleibt unverändert.
import sys, os
import numpy as np
from PIL import Image
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../img/schiffe/")
def entgruen(a):
    r,g,b=a[...,0],a[...,1],a[...,2];hell=np.clip((a[...,:3].sum(-1)-240)/200,0,1)
    grenze=-2.5+3.5*hell                                  # Holz etwas unter neutral, Leinen fast neutral
    zu=np.clip(g-((r+b)/2+grenze),0,None);a[...,1]=g-zu*.72;a[...,0]=r+zu*.34;a[...,2]=b+zu*.2
    return a
for n in sys.argv[1:]:
    for d in("drei","dreh"):
        p=f"{W}{d}/{n}.webp";a=np.asarray(Image.open(p)).astype(float).copy()
        if np.clip(a[...,1]-(a[...,0]+a[...,2])/2-4,0,None).mean()<.05:print(n,d,"schon gut");continue
        Image.fromarray(np.clip(entgruen(a),0,255).astype("uint8")).save(p,quality=90,method=6);print(n,d,os.path.getsize(p)//1024,"KB")
