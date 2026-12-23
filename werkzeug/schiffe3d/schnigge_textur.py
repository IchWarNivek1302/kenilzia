# Texturbogen der 3D-Schnigge aus dem Foto: python3 werkzeug/schiffe3d/schnigge_textur.py
# Schreibt img/schiffe/drei/schnigge.webp, gleiche Aufteilung wie bei der Kogge (FELD in js/schiff3d.js)
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
H=os.path.dirname(os.path.abspath(__file__));W=f"{H}/../../"
foto=np.asarray(Image.open(f"{W}werkzeug/bildbogen/neu/schiff-schnigge-0.png").convert("RGB")).astype(float)
def nimm(X,Y):return np.stack([map_coordinates(foto[...,i],[Y,X],order=1,mode="nearest") for i in range(3)],-1)
def netz(w,h):return np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
def spur(P,u):
  P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];d/=d[-1];return np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])
bogen=np.full((1024,1024,3),255.)
# Rumpf: zwischen Reling und Kiel geradeziehen, von Heck (links) bis Bug (rechts)
u,v=netz(1024,384)
ox,oy=spur([(106,880),(146,935),(200,980),(300,1022),(400,1032),(500,1052),(640,1064),(800,1062),(900,1052),(1000,1030),(1098,1000)],u)
ux,uy=spur([(132,980),(180,1028),(250,1072),(350,1112),(450,1146),(600,1176),(750,1200),(850,1218),(950,1236),(1012,1205)],u)
rumpf=nimm(ox+(ux-ox)*v,oy+(uy-oy)*v)
gruen=rumpf[...,1]>np.maximum(rumpf[...,0],rumpf[...,2])*1.12
rumpf[gruen]=np.median(rumpf[~gruen],0)
# Große Helligkeitsunterschiede des Fotos glätten, das Licht kommt aus dem Modell
grob=gaussian_filter(rumpf,(0,90,0),mode="nearest").mean(1,keepdims=True);laengs=gaussian_filter(rumpf,(40,60,0),mode="nearest")
rumpf=rumpf*(.45+.55*grob/np.maximum(laengs,1));bogen[:384]=rumpf
# Planke: saubere Stücke zwischen den Fugen, gespiegelt aneinandergesetzt
def reihe(st):
  t=[np.asarray(Image.fromarray(np.clip(rumpf[y:y+h,x:x+w],0,255).astype("uint8")).resize((w*2,64),3)).astype(float) for x,y,w,h in st]
  t=[q*(np.array([98,82,66])/q.mean((0,1))*.6+.4) for q in t];z=np.concatenate([k for q in t for k in(q,q[:,::-1])],1)
  while z.shape[1]<1024:z=np.concatenate([z,z],1)
  return z[:,:1024]
bogen[392:456]=reihe([(400,84,130,52),(560,84,80,46)]);bogen[456:520]=reihe([(400,14,120,40),(560,10,90,36)])
# Deck: graue Planken mit Fugen
rng=np.random.default_rng(9);deck=np.zeros((480,480,3));n=15;b=480//n
for i in range(n):
  y=rng.choice([396,420,460,484]);x=rng.integers(0,520);s=bogen[y:y+b,x:x+480][:, ::rng.choice([-1,1])]
  g=s.mean(-1,keepdims=True);s=(s*.4+g*.6)*[1.1,1.04,.96];s=s*(104/s.mean())*rng.uniform(.86,1.12)
  s[0]*=.5;s[1]*=.72;s[-1]*=.8;f=rng.integers(40,440);s[:,f:f+2]*=.55;deck[i*b:(i+1)*b]=s
bogen[528:1008,:480]=deck
# Segel: Kanten des Tuchs verfolgen, zwei Taue im Vordergrund wegrechnen
u,v=netz(480,480)
li=np.interp(v,[0,.12,.33,.55,.8,1],[272,284,314,316,298,278]);re=np.interp(v,[0,.15,.4,.6,.8,1],[918,938,952,938,876,806])
yl=272+598*v;yr=306+526*v;X=li+(re-li)*u;Y=yl+(yr-yl)*u+np.sin(np.pi*u)*(-6+14*v)
tuch=nimm(X,Y)
for a,d in(((634.,255.),(805.,945.)),((630.,135.),(1020.,845.))):
  a=np.array(a);d=np.array(d)-a;d/=np.linalg.norm(d);q=(X-a[0])*d[1]-(Y-a[1])*d[0]
  nah=np.clip(1-(np.abs(q)-10)/5,0,1)[...,None];tuch=tuch*(1-nah)+nah*.5*(nimm(X+d[1]*22,Y-d[0]*22)+nimm(X-d[1]*22,Y+d[0]*22))
gruen=tuch[...,1]>np.maximum(tuch[...,0],tuch[...,2])*1.06;m=np.median(tuch[~gruen],0);tuch[gruen]=m
grob=gaussian_filter(tuch,(45,45,0),mode="nearest");tuch=tuch/grob*(grob*.35+m*.65)
bogen[528:1008,488:968]=tuch
Image.fromarray(np.clip(bogen,0,255).astype("uint8")).save(f"{W}img/schiffe/drei/schnigge.webp",quality=86,method=6)
