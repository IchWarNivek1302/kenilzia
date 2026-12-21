import math,json,re,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage
src=open('/home/user/src/bernsteinkurs/js/world.js').read()
SH=json.loads(re.search(r'const SHAPES=(\[.*?\]\]\]),LAKES=',src,re.S).group(1))
LK=json.loads(re.search(r',LAKES=(\[.*?\]\]\]);',src,re.S).group(1))
W,H=2560,2060;KX,KY,LO0,LA0=68,128,-4.5,66.2
SC=.75;Y0=-480;OW,OH=int(W*SC),int((H+960)*SC)
# Höhenmodell
z=6;n=2**z;x0,x1,y0,y1=30,39,13,22
mos=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
for x in range(x0,x1+1):
  for y in range(y0,y1+1):
    a=np.asarray(Image.open(f'dem/{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
    mos[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
px=(np.arange(OW)/SC)[None,:].repeat(OH,0);py=(np.arange(OH)/SC+Y0)[:,None].repeat(OW,1)
lon=px/KX+LO0;lat=LA0-py/KY
mx=((lon+180)/360*n-x0)*256
r=np.radians(np.clip(lat,-85,85));my=((1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*n-y0)*256
E=ndimage.map_coordinates(mos,[my,mx],order=1,mode='nearest')
# Land aus den Spiel-Küsten
m=Image.new('L',(OW,OH),0);d=ImageDraw.Draw(m)
tr=lambda p:[((x)*SC,(y-Y0)*SC) for x,y in p]
for p in SH:d.polygon(tr(p),fill=255)
lk=Image.new('L',(OW,OH),0);dl=ImageDraw.Draw(lk)
for p in LK:dl.polygon(tr(p),fill=255)
land=(np.asarray(m)>0)&~(np.asarray(lk)>0);lake=np.asarray(lk)>0
rng=np.random.default_rng(7)
def noise(s,sig):return ndimage.gaussian_filter(rng.standard_normal((OH,OW)).astype(np.float32),sig)*s
n1=noise(1,18);n1/=n1.std();n2=noise(1,4);n2/=n2.std();n3=noise(1,60);n3/=n3.std()
El=np.where(land,np.maximum(E,0),0)
# Schattierung
gy,gx=np.gradient(ndimage.gaussian_filter(El,1.2))
sh=np.clip(1+(-gx-gy)*0.012,0.55,1.45)
def ramp(v,stops):
  out=np.zeros(v.shape+(3,),np.float32)
  for i in range(len(stops)-1):
    a,ca=stops[i];b,cb=stops[i+1];t=np.clip((v-a)/(b-a),0,1)[...,None];msk=((v>=a)&(v<b))[...,None] if i<len(stops)-2 else (v>=a)[...,None]
    out=np.where(msk,np.array(ca)*(1-t)+np.array(cb)*t,out)
  return out
h=np.maximum(El+n2*25,0)
lowG=ramp(h,[(0,(112,140,72)),(150,(128,146,80)),(400,(140,132,88)),(800,(128,112,86)),(1300,(150,142,132)),(1800,(232,234,236)),(9000,(240,240,244))])
dry=np.clip(n3*0.5+0.15+(lat<56)*0.25-(lat>61)*0.4,0,1)[...,None]*np.clip(1-El/400,0,1)[...,None]
col=lowG*(1-dry*.55)+np.array((186,170,112))*dry*.55
col=col*(1+n1[...,None]*.04)*sh[...,None]
# Wasser nach Tiefe
dep=np.where(E<0,-E,8)
dist=ndimage.distance_transform_edt(~land)/SC
wc=ramp(np.log1p(dep),[(0,(118,176,182)),(np.log1p(40),(84,148,170)),(np.log1p(150),(52,104,146)),(np.log1p(800),(34,70,116)),(20,(26,52,92))])
shore=np.clip(1-dist/26,0,1)[...,None]
wc=wc*(1-shore*.45)+np.array((150,200,196))*shore*.45
wc=wc*(1+n2[...,None]*.025)
wc=np.where(lake[...,None],np.array((104,160,186))*(1+n2[...,None]*.02),wc)
img=np.where(land[...,None],col,wc)
# Küstenlinie
edge=ndimage.binary_dilation(land,iterations=1)&~land
img=np.where(edge[...,None],img*.7,img)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8))
im.save('/home/user/src/bernsteinkurs/img/map.webp' ,quality=78,method=6)
im.resize((OW//3,OH//3)).save('terr_small.png')
print(OW,OH)
