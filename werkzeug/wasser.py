# Wasserraster und Flusswege aus der gemalten Karte (img/karte/k): python3 werkzeug/wasser.py
# Schreibt js/wasser.js. Wasser = blaue Pixel. Eine Zelle (20 Weltpixel) ist Meer, wenn genug Wasser drin ist.
# Liegt eine Stadt nicht direkt am Meer (Fluss, Haff), sucht das Skript den Weg über die gemalten Wasserpixel
# zum Meer; die Schiffe folgen dann genau diesem Fluss.
import json,re,os
from collections import deque
import numpy as np
from PIL import Image
ROOT=os.path.join(os.path.dirname(__file__),'..')
W,H,C,OY=2560,2060,20,480
NX,NY=W//C,H//C
big=Image.new('RGB',(2560,3072))
for y in range(12):
  for x in range(10):
    big.paste(Image.open(f'{ROOT}/img/karte/k/{x}_{y}.webp').convert('RGB').resize((256,256),Image.LANCZOS),(x*256,y*256))
a=np.asarray(big).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
water=(b>r+25)&(b>=g-10)
wm=water[OY:OY+H,:W]                      # Weltkoordinaten
frac=wm.reshape(NY,C,NX,C).mean(axis=(1,3))
cell=frac>=0.6
# Schmale Durchfahrten, die schmaler als eine Zelle gemalt sind (Weltkoordinaten): Zellen entlang der Linie freigeben
KANAL=[[(1442,1120),(1430,1180),(1421,1230),(1406,1275),(1400,1300)],   # Kalmarsund
  [(1150,1270),(1150,1290),(1170,1290),(1170,1270)]]   # Öresund bei Helsingör, nördlich von Kopenhagen
for k in KANAL:
  for (ax,ay),(bx,by) in zip(k,k[1:]):
    for t in np.linspace(0,1,40):cell[int((ay+(by-ay)*t)//C),int((ax+(bx-ax)*t)//C)]=True
# Meer: von der offenen See aus erreichbar (wie in world.js, Diagonale nur wenn beide Nachbarn frei)
start=62*NX+81;assert cell.flat[start],'Startzelle ist kein Wasser'
seen=np.zeros(NX*NY,bool);seen[start]=1;q=[start]
D=[(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]
while q:
  c=q.pop();x,y=c%NX,c//NX
  for i,j in D:
    u,v=x+i,y+j
    if 0<=u<NX and 0<=v<NY and cell[v,u] and not seen[v*NX+u] and (not i or not j or cell[y,u] and cell[v,x]):seen[v*NX+u]=1;q.append(v*NX+u)
sea=seen.reshape(NY,NX)
# Städte aus world.js
src=open(f'{ROOT}/js/world.js',encoding='utf8').read()
m=re.search(r'const T=(\[\[.*?\]\]);',src,re.S);T=json.loads(m.group(1))
seapix=np.repeat(np.repeat(sea,C,0),C,1)
# Fluss leicht verbreitern, damit kleine Lücken im Bild nicht stören
# Flüsse sind blasser gemalt: lockerere Farbprüfung, dazu 4 Pixel verbreitert
loose=((b>r+6)&(b>g-22)&(g<200))[OY:OY+H,:W]|wm
wd=loose.copy()
for _ in range(4):
  w0=wd.copy()
  for dy,dx in [(1,0),(-1,0),(0,1),(0,-1)]:wd|=np.roll(np.roll(w0,dy,0),dx,1)
def nearest_cell(x,y):
  ys,xs=np.nonzero(sea);d=(xs*C+10-x)**2+(ys*C+10-y)**2;k=d.argmin();return int(ys[k]*NX+xs[k])
def landshare(p,q):
  n=max(2,int(np.hypot(q[0]-p[0],q[1]-p[1])/2));hit=0
  for k in range(n+1):
    x=int(p[0]+(q[0]-p[0])*k/n);y=int(p[1]+(q[1]-p[1])*k/n)
    if 0<=x<W and 0<=y<H and not wd[y,x]:hit+=1
  return hit/(n+1)
def rdp(pts,eps):
  if len(pts)<3:return pts
  a,b=np.array(pts[0]),np.array(pts[-1]);ab=b-a;L=np.hypot(*ab) or 1
  d=[abs(ab[0]*(p[1]-a[1])-ab[1]*(p[0]-a[0]))/L for p in pts[1:-1]];i=int(np.argmax(d))+1
  if d[i-1]>eps:return rdp(pts[:i+1],eps)[:-1]+rdp(pts[i:],eps)
  return [pts[0],pts[-1]]
riv={};port={}
for t,(name,tx,ty,*_) in enumerate(T):
  pc=nearest_cell(tx,ty);px,py=pc%NX*C+10,pc//NX*C+10
  if np.hypot(px-tx,py-ty)<34 and landshare((tx,ty),(px,py))<.15:continue
  # Startpixel: nächstes Wasserpixel an der Stadt
  ys,xs=np.nonzero(wd[max(0,ty-45):ty+45,max(0,tx-45):tx+45]);
  if not len(xs):print('kein Wasser bei',name);continue
  k=((xs+max(0,tx-45)-tx)**2+(ys+max(0,ty-45)-ty)**2).argmin();sx,sy=int(xs[k]+max(0,tx-45)),int(ys[k]+max(0,ty-45))
  par={(sx,sy):None};dq=deque([(sx,sy)]);end=None
  while dq:
    x,y=dq.popleft()
    if seapix[y,x] and frac[y//C,x//C]>=0.6:end=(x,y);break
    for i,j in D:
      u,v=x+i,y+j
      if 0<=u<W and 0<=v<H and wd[v,u] and (u,v) not in par:par[(u,v)]=(x,y);dq.append((u,v))
  if not end:print('kein Weg zum Meer für',name);continue
  path=[];c=end
  while c:path.append(c);c=par[c]
  cellk=(end[1]//C)*NX+end[0]//C;cx,cy=cellk%NX*C+10,cellk//NX*C+10
  pts=rdp([(cx,cy)]+path,1.2)
  pts=[[int(x),int(y)] for x,y in pts]
  riv[t]=pts;port[t]=cellk
  print(f'{name}: Fluss {len(path)} Pixel, {len(pts)} Punkte')
# Raster als Lauflängen (abwechselnd Land, Wasser), Basis 36
flat=sea.flatten().astype(int);runs=[];cur=0;n=0
for v in flat:
  if v==cur:n+=1
  else:runs.append(n);cur=v;n=1
runs.append(n)
out=('// Erzeugt von werkzeug/wasser.py aus der gemalten Karte. Nicht von Hand ändern.\n'
 'const WASSER={free:"'+','.join(np.base_repr(x,36).lower() for x in runs)+'",\n port:'+json.dumps({str(k):v for k,v in port.items()})+',\n riv:'+json.dumps({str(k):v for k,v in riv.items()},separators=(',',':'))+'};\n')
open(f'{ROOT}/js/wasser.js','w',encoding='utf8').write(out)
print('Meerzellen',int(sea.sum()),'Datei',len(out),'Zeichen')
