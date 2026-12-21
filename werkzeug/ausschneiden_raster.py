# Bogen mit grünem Hintergrund nach festem Raster schneiden (Spalten x Reihen), freistellen, auf Inhalt zuschneiden.
# Aufruf: python3 werkzeug/ausschneiden_raster.py <bild> <spalten> <reihen> <zielordner> <name,name,...> <breite> [quadrat]
# "quadrat" legt alle Teile auf gleich große quadratische Fläche (unten bündig), sonst gleiche Fläche wie das größte Teil.
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage
src,cols,rows,out,names,width=sys.argv[1:7];cols,rows,width=int(cols),int(rows),int(width);names=names.split(',');sq=len(sys.argv)>7
os.makedirs(out,exist_ok=True)
im=np.asarray(Image.open(src).convert('RGB'));r,g,b=[im[...,i].astype(np.float32) for i in range(3)]
d=g-np.maximum(r,b);al=np.clip(1-(d-25)/55,0,1);k=np.dstack([r,np.minimum(g,np.maximum(r,b)+8),b,al*255])
H,W=al.shape;cut=[]
for n in range(len(names)):
  i,j=n//cols,n%cols;y0,y1,x0,x1=i*H//rows,(i+1)*H//rows,j*W//cols,(j+1)*W//cols
  m=ndimage.binary_opening(al[y0:y1,x0:x1]>.15,iterations=1);lab,c=ndimage.label(m)
  if c:  # nur Teile, die nennenswert groß sind
    sz=ndimage.sum(m,lab,range(1,c+1));keep=np.isin(lab,[q+1 for q,v in enumerate(sz) if v>sz.max()*.02]);m=ndimage.binary_dilation(keep,iterations=1)
  ys,xs=np.where(m);t=k[y0:y1,x0:x1][ys.min():ys.max()+1,xs.min():xs.max()+1].copy();t[...,3]*=m[ys.min():ys.max()+1,xs.min():xs.max()+1];cut.append(t)
MH=max(t.shape[0] for t in cut);MW=max(t.shape[1] for t in cut)
if sq:MH=MW=max(MH,MW)
for name,t in zip(names,cut):
  if name=='-':continue
  c=np.zeros((MH,MW,4),np.float32);h,w=t.shape[:2];c[MH-h:,(MW-w)//2:(MW-w)//2+w]=t
  Image.fromarray(np.clip(c,0,255).astype(np.uint8),'RGBA').resize((width,round(MH*width/MW)),Image.LANCZOS).save(os.path.join(out,name+'.webp'),quality=86,method=6)
print(len(cut),'Teile nach',out)
