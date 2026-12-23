# Texturbogen der 3D-Kogge aus dem Foto: python3 werkzeug/schiffe3d/kogge_textur.py
# Schreibt img/schiffe/drei/kogge.webp (1024 x 1024). Felder, siehe FELD in js/schiff3d.js:
# Rumpf 0,0 1024x384 · Planke 0,392 1024x128 · Deck 0,528 480x480 · Segel 488,528 480x480 · weiß 976,528 48x480
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
H=os.path.dirname(os.path.abspath(__file__));W=f"{H}/../../"
foto=np.asarray(Image.open(f"{W}werkzeug/bildbogen/neu/schiff-kogge-0.png").convert("RGB")).astype(float)
def nimm(X,Y):return np.stack([map_coordinates(foto[...,i],[Y,X],order=1,mode="nearest") for i in range(3)],-1)
def netz(w,h):return np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
bogen=np.full((1024,1024,3),255.)
# Rumpf: zwischen Reling und Kiel geradeziehen
u,v=netz(1024,384)
ox=250+u*805;oy=np.interp(ox,[250,400,600,800,950,1055],[976,990,1006,1004,990,974])
ux=236+u*690;uy=np.interp(ux,[236,330,560,800,926],[1108,1148,1196,1222,1228])
rumpf=nimm(ox+(ux-ox)*v,oy+(uy-oy)*v)
gruen=rumpf[...,1]>np.maximum(rumpf[...,0],rumpf[...,2])*1.12
rumpf[gruen]=np.median(rumpf[~gruen],0);bogen[:384]=rumpf
# Planke: saubere Stücke zwischen den Fugen des Rumpfs, gespiegelt aneinandergesetzt
def reihe(st):
  t=[np.asarray(Image.fromarray(rumpf[y:y+h,x:x+w].astype("uint8")).resize((w*2,64),3)).astype(float) for x,y,w,h in st]
  t=[q*(np.array([98,82,66])/q.mean((0,1))*.6+.4) for q in t];z=np.concatenate([k for q in t for k in(q,q[:,::-1])],1)
  while z.shape[1]<1024:z=np.concatenate([z,z],1)
  return z[:,:1024]
bogen[392:456]=reihe([(462,42,120,46),(335,44,108,46)]);bogen[456:520]=reihe([(180,212,130,34),(604,48,80,38)])
# Deck: Planken mit Fugen, grauer und heller als der Rumpf
rng=np.random.default_rng(4);deck=np.zeros((480,480,3));n=15;b=480//n
for i in range(n):
  y=rng.choice([396,420,460,484]);x=rng.integers(0,520);s=bogen[y:y+b,x:x+480][:, ::rng.choice([-1,1])]
  g=s.mean(-1,keepdims=True);s=(s*.45+g*.55)*[1.12,1.04,.94];s=s*(100/s.mean())*rng.uniform(.88,1.1)
  s[0]*=.5;s[1]*=.72;s[-1]*=.8;f=rng.integers(40,440);s[:,f:f+2]*=.55;deck[i*b:(i+1)*b]=s
bogen[528:1008,:480]=deck
# Segel: Kanten des Tuchs verfolgen, Tau im Vordergrund wegrechnen
u,v=netz(480,480)
li=np.interp(v,[0,1],[350,440]);re=np.interp(v,[0,.35,.65,.85,1],[930,926,922,899,860])
X=li+(re-li)*u;Y=(332+(326-332)*u)+((806-332)+(-22+6)*u)*v
a=np.array([735.,300.]);d=np.array([950.,655.])-a;d/=np.linalg.norm(d);q=(X-a[0])*d[1]-(Y-a[1])*d[0]
tuch=nimm(X,Y);nah=np.clip(1-(np.abs(q)-4)/3,0,1)[...,None]
tuch=tuch*(1-nah)+nah*.5*(nimm(X+d[1]*11,Y-d[0]*11)+nimm(X-d[1]*11,Y+d[0]*11))
gruen=tuch[...,1]>np.maximum(tuch[...,0],tuch[...,2])*1.06;m=np.median(tuch[~gruen],0);tuch[gruen]=m
# Grobe Schatten des Fotos dämpfen, das Licht kommt jetzt aus dem Modell
grob=gaussian_filter(tuch,(45,45,0),mode="nearest");tuch=tuch/grob*(grob*.35+m*.65)
bogen[528:1008,488:968]=tuch
os.makedirs(f"{W}img/schiffe/drei",exist_ok=True)
Image.fromarray(np.clip(bogen,0,255).astype("uint8")).save(f"{W}img/schiffe/drei/kogge.webp",quality=86,method=6)
