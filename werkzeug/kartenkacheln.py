# Scharfe Weltkarte als Kacheln: python3 kartenkacheln.py gemaltes_bild.jpg
# Farben aus dem gemalten Bild (weich), dazu scharf: Küste und Seen (Natural Earth 10m), Flüsse,
# Relief aus Höhendaten (Terrarium Zoom 7) und feine Bodenstruktur aus img/karte/boden.
# Ausgabe: img/karte/k/X_Y.webp (512 px = 256 Weltpixel, 2 px je Weltpixel) und img/map.webp (Übersicht, 0,75).
# Pfade NE (land, lakes, rivers, rivers_eu als geojson) und DEM (7_X_Y.png) unten anpassen.
import sys,os,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely import affinity
NE=sys.argv[2] if len(sys.argv)>2 else '/tmp/claude-0/s/220105059749/scratchpad/ne/'
DEM=sys.argv[3] if len(sys.argv)>3 else '/tmp/claude-0/s/220105059749/scratchpad/dem7/'
REPO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
W,H=2560,2060;KX,KY,LO0,LA0=68,128,-4.5,66.2
Y0=-480;S=2;OW,OH=W*S,(H+960)*S;TS=512
tf=lambda g:affinity.affine_transform(g,[KX,0,0,-KY,-LO0*KX,LA0*KY])
clip=box(-9,44,40,72)
def load(n,minA=0):
  fs=[shape(f['geometry']) for f in json.load(open(NE+n))['features']]
  return unary_union([g.intersection(clip) for g in fs if g.intersects(clip) and g.area>minA])
print('lade Küsten');LAND=tf(load('land.geojson'));LAKES=tf(load('lakes.geojson',0.002))
RIV=[]
for n,base in [('rivers.geojson',1.0),('rivers_eu.geojson',0.6)]:
  for f in json.load(open(NE+n))['features']:
    g=shape(f['geometry'])
    if not g.intersects(clip):continue
    w=f['properties'].get('strokeweig') or .3
    RIV.append((tf(g.intersection(clip)),max(1.4,min(5.5,(.9+w*3.2)*base))))
# Gemaltes Bild: Landfarbe und Wasserfarbe getrennt, jeweils in die andere Fläche hinein verlängert
P=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((1280,1510),Image.LANCZOS)).astype(np.float32)
ps=1280/W   # Pixel des gemalten Bildes je Weltpixel
def maskLow(g,sx,sy,w,h,ox=0,oy=0,ss=2):
  m=Image.new('L',(w*ss,h*ss),0);d=ImageDraw.Draw(m)
  for p in (g.geoms if hasattr(g,'geoms') else [g]):
    if p.is_empty or p.geom_type!='Polygon':continue
    d.polygon([((x-ox)*sx*ss,(y-oy)*sy*ss) for x,y in p.exterior.coords],fill=255)
    for hh in p.interiors:d.polygon([((x-ox)*sx*ss,(y-oy)*sy*ss) for x,y in hh.coords],fill=0)
  return np.asarray(m.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
Lm=maskLow(LAND,ps,ps,1280,1510,0,Y0)-maskLow(LAKES,ps,ps,1280,1510,0,Y0)
L=Lm>.5
r,g,b=P[...,0],P[...,1],P[...,2]
pw=(b>g+4)&(b>r+16)
def fill(img,ok):
  idx=ndimage.distance_transform_edt(~ok,return_distances=False,return_indices=True);return img[idx[0],idx[1]]
LC=fill(P,L&~ndimage.binary_dilation(pw,iterations=2)&(ndimage.distance_transform_edt(L)>2))  # ohne gemalte Flüsse und Küstensaum
WC=fill(P,~L&pw&(ndimage.distance_transform_edt(~L)>2))
LC=ndimage.gaussian_filter(LC,(1.2,1.2,0));WC=ndimage.gaussian_filter(WC,(2,2,0));WC=np.clip((WC-WC.mean(2,keepdims=True))*1.25+WC.mean(2,keepdims=True)*.93,0,255)
lum=LC.mean(2);forestLow=np.clip((118-lum)/40,0,1)*np.clip((LC[...,1]-LC[...,0]+5)/20,0,1)
forestLow=ndimage.gaussian_filter(forestLow,1)
# Höhendaten
print('lade Höhen')
fl=[f for f in os.listdir(DEM) if f.startswith('7_')];xs=sorted({int(f.split('_')[1]) for f in fl});ys=sorted({int(f.split('_')[2][:-4]) for f in fl})
x0,y0=xs[0],ys[0];mos=np.zeros(((ys[-1]-y0+1)*256,(xs[-1]-x0+1)*256),np.float32)
for f in fl:
  x,y=int(f.split('_')[1]),int(f.split('_')[2][:-4]);a=np.asarray(Image.open(DEM+f).convert('RGB')).astype(np.float32)
  mos[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
# Bodenstruktur: Hochpass der Leuchtdichte, kachelbar
def tex(n):
  t=np.asarray(Image.open(f'{REPO}/img/karte/boden/{n}.webp').convert('L')).astype(np.float32)/255
  hp=t-ndimage.gaussian_filter(t,12,mode='wrap');return hp/(hp.std()+1e-6)
TX={k:tex(k) for k in ['wiese','wald','fels','see','schnee','grasland','tief']}
def tiled(t,X,Y,k=1.0,rot=False):
  if rot:X,Y=Y*.8+X*.6,X*.8-Y*.6
  return t[(np.floor(Y/k).astype(int))%t.shape[0],(np.floor(X/k).astype(int))%t.shape[1]]
rng=np.random.default_rng(3)
os.makedirs(f'{REPO}/img/karte/k',exist_ok=True)
over=Image.new('RGB',(int(W*.75),int((H+960)*.75)))
for ty in range(math.ceil(OH/TS)):
  py0=ty*TS;hh=min(TS,OH-py0);print('Streifen',ty,flush=True)
  X=np.arange(OW,dtype=np.float32)[None,:].repeat(hh,0);Yp=(np.arange(hh,dtype=np.float32)+py0)[:,None].repeat(OW,1)
  wx=X/S;wy=Yp/S+Y0
  # scharfe Masken
  def strip(g):
    sb=box(-20,py0/S+Y0-20,W+20,(py0+hh)/S+Y0+20);gg=g.intersection(sb);return maskLow(gg,S,S,OW,hh,0,py0/S+Y0,ss=3)
  land=np.clip(strip(LAND)-strip(LAKES),0,1)
  rv=Image.new('L',(OW*2,hh*2),0);d=ImageDraw.Draw(rv);sb=box(-20,py0/S+Y0-20,W+20,(py0+hh)/S+Y0+20)
  for gg,w in RIV:
    if not gg.intersects(sb):continue
    for ln in (gg.geoms if hasattr(gg,'geoms') else [gg]):
      if ln.geom_type!='LineString':continue
      d.line([((x)*S*2,(y-Y0)*S*2-py0*2) for x,y in ln.coords],fill=255,width=max(2,int(w*2*S*.7)),joint='curve')
  riv=np.asarray(rv.resize((OW,hh),Image.LANCZOS)).astype(np.float32)/255*land
  # weiche Farben
  cy,cx=(wy-Y0)*ps,wx*ps
  lc=np.dstack([ndimage.map_coordinates(LC[...,c],[cy,cx],order=1,mode='nearest') for c in range(3)])
  wc=np.dstack([ndimage.map_coordinates(WC[...,c],[cy,cx],order=1,mode='nearest') for c in range(3)])
  fo=ndimage.map_coordinates(forestLow,[cy,cx],order=1,mode='nearest')
  # Höhe und Relief
  lon=wx/KX+LO0;lat=LA0-wy/KY;n=128
  mx=((lon+180)/360*n-x0)*256;rr=np.radians(np.clip(lat,-85,85));my=((1-np.log(np.tan(rr)+1/np.cos(rr))/np.pi)/2*n-y0)*256
  E=ndimage.map_coordinates(mos,[my,mx],order=1,mode='nearest');El=np.maximum(E,0)*(land>.5)
  gy,gx=np.gradient(ndimage.gaussian_filter(El,1.0))
  shade=np.clip(1+(-gx*.8-gy)*0.016,0.62,1.38)
  # Bodenstruktur je Art
  mtn=np.clip((El-450)/700,0,1);snow=np.clip((El-1500)/500,0,1);grass=np.clip(1-fo-mtn,0,1)
  det=(grass*(tiled(TX['wiese'],X,Yp)*.10+tiled(TX['grasland'],X,Yp,1.3,True)*.06)+fo*(1-mtn)*tiled(TX['wald'],X,Yp,.85)*.24
       +mtn*(1-snow)*tiled(TX['fels'],X,Yp,1.1,True)*.16+snow*tiled(TX['schnee'],X,Yp)*.06)
  col=lc*(1+det[...,None])*shade[...,None]
  col=col*(1-snow[...,None]*.5)+np.array([238,242,246])*snow[...,None]*.5
  # Wasser: Wellen, heller Saum an der Küste
  dco=ndimage.distance_transform_edt(land<.5)/S
  wd=tiled(TX['see'],X,Yp,1.2)*.035+tiled(TX['tief'],X,Yp,1.7,True)*.03
  wcol=wc*(1+wd[...,None])
  foam=np.clip(1-dco/2.5,0,1);shal=np.clip(1-dco/14,0,1)
  wcol=wcol*(1-shal[...,None]*.18)+np.array([120,185,195])*shal[...,None]*.12
  wcol=wcol*(1-foam[...,None]*.35)+np.array([235,246,242])*foam[...,None]*.25
  a=land[...,None]
  img=col*a+wcol*(1-a)
  edge=np.clip(1-np.abs(land-.5)*2,0,1)[...,None];img=img*(1-edge*.45)
  rc=np.array([70,128,168]);img=img*(1-riv[...,None]*.9)+rc*riv[...,None]*.9
  im=Image.fromarray(np.clip(img,0,255).astype(np.uint8))
  for tx in range(math.ceil(OW/TS)):
    im.crop((tx*TS,0,tx*TS+TS,hh)).save(f'{REPO}/img/karte/k/{tx}_{ty}.webp',quality=74,method=5)
  sm=im.resize((int(OW*.375),max(1,round(hh*.375))),Image.LANCZOS);over.paste(sm,(0,int(py0*.375)))
over.save(f'{REPO}/img/map.webp',quality=80,method=6)
print('fertig',math.ceil(OW/TS),math.ceil(OH/TS))
