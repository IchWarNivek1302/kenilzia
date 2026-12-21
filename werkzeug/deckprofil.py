# Rumpflinie der Deckbilder für das Spiel: schreibt js/deckprof.js.
# Je Bild: Seitenverhältnis a, nutzbarer Bereich xa..xb (Prozent der Breite, wo der Rumpf fast voll breit ist),
# Oberkante t und Unterkante b (Prozent der Höhe) an 51 Stellen (alle 2 % der Breite). Graue Kanonen zählen nicht zum Rumpf.
# Aufruf: python3 werkzeug/deckprofil.py   (nach neuen Deckbildern erneut ausführen)
import os,glob,json,numpy as np
from PIL import Image
from scipy import ndimage
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');out={}
for p in sorted(glob.glob(D+'/img/schiffe/deck/*.webp')):
  n=os.path.basename(p)[:-5]
  if n.startswith('w') or n=='leer':continue
  im=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32);r,g,b,a=[im[...,i] for i in range(4)];H,W=a.shape
  grey=(r-b<38)&(a>40)&((r+g+b)/3>50);solid=(a>40)&~ndimage.binary_dilation(grey,iterations=2)
  lab,k=ndimage.label(solid);body=lab==(1+np.argmax(ndimage.sum(solid,lab,range(1,k+1))))
  cols=np.where(body.any(0))[0];x0,x1=cols.min(),cols.max();top=np.zeros(W);bot=np.zeros(W)
  for x in range(x0,x1+1):ys=np.where(body[:,x])[0];top[x],bot[x]=ys.min(),ys.max()
  for x in range(W):
    if x<x0:top[x],bot[x]=top[x0],bot[x0]
    if x>x1:top[x],bot[x]=top[x1],bot[x1]
  top=ndimage.grey_opening(top,size=15);bot=ndimage.grey_closing(bot,size=15)
  wd=bot-top;ok=np.where(wd>=.9*wd.max())[0]
  S=lambda v:[round(100*v[min(W-1,int(W*i/50))]/H,1) for i in range(51)]
  out[n]=dict(a=round(W/H,3),xa=round(100*ok.min()/W,1),xb=round(100*ok.max()/W,1),t=S(top),b=S(bot))
open(D+'/js/deckprof.js','w').write('// Erzeugt von werkzeug/deckprofil.py, nicht von Hand ändern.\nconst DECKPROF='+json.dumps(out,separators=(',',':'))+';\n')
print({k:(v['xa'],v['xb']) for k,v in out.items()})
