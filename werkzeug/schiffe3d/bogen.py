# Gemeinsames Werkzeug: Texturbogen eines 3D-Schiffs aus dem Foto (Aufteilung wie FELD in js/schiff3d.js)
import os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
W=os.path.dirname(os.path.abspath(__file__))+"/../../"
def netz(w,h):return np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
def spur(P,u):
  P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];d/=d[-1];return np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])
def baue(name,oben,unten,links,rechts,yo,yu,taue,flick=(),bauchu=0,ton=(1,1,1),leih={}):
  """oben, unten: Linien an Reling und Kiel vom Heck zum Bug. links, rechts: Segelkanten [(v,x)...].
  yo, yu: Höhe der Ober- und Unterkante links und rechts. taue: ((x,y),(x,y),halbe Dicke) zum Wegrechnen. flick: (x,y,b,h,dx,dy) im Rumpfbild überdecken. ton: Farbe von Planken und Deck.
  leih: {"rumpf" oder "segel": (Schiff, Farbe)} nimmt dieses Feld aus einem fertigen Bogen"""
  foto=np.asarray(Image.open(f"{W}werkzeug/bildbogen/neu/schiff-{name}-0.png").convert("RGB")).astype(float)
  nimm=lambda X,Y:np.stack([map_coordinates(foto[...,i],[Y,X],order=1,mode="nearest") for i in range(3)],-1)
  bogen=np.full((1024,1024,3),255.);u,v=netz(1024,384);ox,oy=spur(oben,u);ux,uy=spur(unten,u);r=nimm(ox+(ux-ox)*v,oy+(uy-oy)*v)
  g=(r[...,1]>np.maximum(r[...,0],r[...,2])*1.12)&(r[...,1]-np.maximum(r[...,0],r[...,2])>30);r[g]=np.median(r[~g],0)
  for x,y,b,h,dx,dy in flick:
    m=np.zeros((384,1024));m[y:y+h,x:x+b]=1;m=np.clip(gaussian_filter(m,3)*1.6,0,1)[...,None];r=r*(1-m)+np.roll(r,(-dy,-dx),(0,1))*m
  grob=gaussian_filter(r,(0,90,0),mode="nearest").mean(1,keepdims=True);r=r*(.5+.5*grob/np.maximum(gaussian_filter(r,(40,60,0),mode="nearest"),1));bogen[:384]=r
  # Planken und Deck wie bei der Schnigge
  alt=np.asarray(Image.open(f"{W}img/schiffe/drei/schnigge.webp").convert("RGB")).astype(float);bogen[392:1008,:480]=alt[392:1008,:480]*ton;bogen[392:520]=alt[392:520]*ton
  u,v=netz(480,480);li=np.interp(v,*zip(*links));re=np.interp(v,*zip(*rechts));yl=yo[0]+(yu[0]-yo[0])*v;yr=yo[1]+(yu[1]-yo[1])*v;X=li+(re-li)*u;Y=yl+(yr-yl)*u+np.sin(np.pi*u)*bauchu*v;tuch=nimm(X,Y)
  for a,d,k in taue:
    a=np.array(a,float);d=np.array(d,float)-a;d/=np.linalg.norm(d);q=(X-a[0])*d[1]-(Y-a[1])*d[0];nah=np.clip(1-(np.abs(q)-k)/3,0,1)[...,None];w=k*2+6
    tuch=tuch*(1-nah)+nah*.5*(nimm(X+d[1]*w,Y-d[0]*w)+nimm(X-d[1]*w,Y+d[0]*w))
  g=tuch[...,1]>np.maximum(tuch[...,0],tuch[...,2])*1.06;m=np.median(tuch[~g],0);tuch[g]=m
  grob=gaussian_filter(tuch,(45,45,0),mode="nearest");bogen[528:1008,488:968]=tuch/grob*(grob*.35+m*.65)
  for f,(n,c) in leih.items():
    q=np.asarray(Image.open(f"{W}img/schiffe/drei/{n}.webp").convert("RGB")).astype(float);j=np.s_[:384] if f=="rumpf" else np.s_[528:1008,488:968];bogen[j]=q[j]*c
  Image.fromarray(np.clip(bogen,0,255).astype("uint8")).save(f"{W}img/schiffe/drei/{name}.webp",quality=86,method=6)
