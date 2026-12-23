# Drehbögen (werkzeug/bildbogen/neu/schiff-<name>-1/-2/-h1/-h2.png) zu Sammelbildern fürs Spiel:
#   img/schiffe/dreh/<name>.webp    6 x 6 Ansichten von -90 bis 85 Grad (0 = Bug rechts, + = Bug zum Betrachter)
#   img/schiffe/dreh/<name>_s.webp  nur das Segeltuch, hell gerechnet, zum Einfärben in der Spielerfarbe
# und die Fotos (-0.png) zu img/schiffe/seite/<name>.webp (Werft, Flotte) und img/karte/schiffe/<name>.webp (kleine Zeichen).
# Gibt am Ende die Zeilen für DREH in js/art.js aus: Drehpunkt x, y und Schiffslänge, alles als Anteil der Ansicht.
# Aufruf: python3 werkzeug/schiffe_drehen.py kogge schnigge ...   (braucht numpy, pillow, opencv-python-headless)
import sys,os,cv2,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
N="werkzeug/bildbogen/neu/schiff-%s-%s.png";F=256
def frei(im):
  """Grün weg: RGB ohne grünen Rand und Deckkraft 0 bis 1"""
  r,g,b=[im[...,i].astype(np.float32) for i in range(3)];d=g-np.maximum(r,b)
  return np.dstack([r,np.minimum(g,np.maximum(r,b)+8),b]),np.clip(1-(d-25)/55,0,1)
def segel(rgb,al,q=1.):
  """Maske des Segeltuchs: große, helle, wenig satte Flächen (Median gegen Körnung und Taue)"""
  k=max(3,int(9*q)|1);u=rgb.clip(0,255).astype(np.uint8);u[al<.5]=0;m=cv2.medianBlur(u,k).astype(np.float32)
  mx=m.max(2);s=(mx-m.min(2))/np.maximum(mx,1);M=((mx>112)&(s<.27)&(al>.5)).astype(np.uint8)
  o=max(3,int(13*q)|1);E=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(o,o));M=cv2.morphologyEx(M,cv2.MORPH_OPEN,E)
  c,L,st,_=cv2.connectedComponentsWithStats(M);M=np.isin(L,[i for i in range(1,c) if st[i,4]>700*q*q]).astype(np.uint8)
  # schmale Zipfel nachwachsen lassen, aber nur auf hellem, wenig sattem Grund und nicht weiter als eine Tuchspitze reicht
  L2=cv2.morphologyEx(((mx>125)&(s<.24)&(al>.5)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));K=np.ones((3,3),np.uint8)
  for _ in range(int(45*q)):M=np.maximum(M,cv2.dilate(M,K)*L2)
  M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,E)
  # Löcher (Flecken im Tuch) schließen
  c,L,st,_=cv2.connectedComponentsWithStats(1-M,connectivity=4);M=np.maximum(M,np.isin(L,[i for i in range(1,c) if st[i,4]<900*q*q]).astype(np.uint8)*(al>.8))
  # Rand wieder bis an die Tuchkante, dort zählt nur noch die Farbe des Punktes
  D=cv2.dilate(M,np.ones((5,5),np.uint8));hell=u.astype(np.float32).max(2);M=np.maximum(M,D*np.clip((hell-95)/40,0,1))
  return cv2.GaussianBlur(M.astype(np.float32),(0,0),.8)*al
def glatt(rgb,M):
  d=cv2.fastNlMeansDenoisingColored(rgb.clip(0,255).astype(np.uint8),None,14,10,5,11).astype(np.float32);return rgb*(1-M[...,None])+d*M[...,None]
def tuchbild(rgb,M,ref):
  g=np.clip((rgb.mean(2)/ref)**1.9*222,0,255);return np.dstack([g,g,g,M*255])
def klein(rgb,al,w,h):
  """verkleinern mit vormultiplizierter Deckkraft, sonst gibt es dunkle Säume"""
  p=np.dstack([rgb*al[...,None],al*255]);p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA);a=p[...,3:]/255
  return np.dstack([p[...,:3]/np.maximum(a,1e-3),p[...,3]]).clip(0,255)
# Helligkeit und Wärme je Bauart, damit alle Schiffe nebeneinander zusammenpassen (Rot, Grün, Blau)
TON={"hulk":(1.27,1.18,1.04)}
# Nur ein Segel: allein die größte Tuchfläche zählt, sonst färbt helles Holz mit
EINSEGEL={"kaperjolle","orlog"}
def groesstes(M):
  c,L,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((M>.3).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)))
  return M*cv2.dilate((L==1+st[1:,4].argmax()).astype(np.uint8),np.ones((3,3),np.uint8)) if c>1 else M
def eins(n):
  A={}
  for b,a0,s in(("1",0,1),("2",9,1),("h1",1,-1),("h2",10,-1)):
    im=np.asarray(Image.open(N%(n,b)).convert("RGB"));c=im.shape[0]//3
    for q in range(9):A[s*(a0+q)*5]=frei(im[q//3*c:q//3*c+c,q%3*c:q%3*c+c])
  if n in TON:
    # Segel nur neutral aufhellen, sonst passt die Tuchmaske nicht mehr
    for a,(q,al) in A.items():
      h=(q*1.12).clip(0,250);M=segel(h,al)[...,None];A[a]=((q*np.array(TON[n],np.float32)).clip(0,250)*(1-M)+h*M,al)
  B={a:np.where(A[a][1]>.4) for a in A};x0=min(v[1].min() for v in B.values());x1=max(v[1].max() for v in B.values());y0=min(v[0].min() for v in B.values());y1=max(v[0].max() for v in B.values())
  C=int(max(x1-x0,y1-y0)*1.04)+6;ox=(x0+x1-C)//2;oy=(y0+y1-C)//2
  unten=lambda a:(lambda ys,xs:(xs[ys>ys.max()-8].mean(),ys.max()))(*B[a])
  (xa,ya),(xb,yb)=unten(85),unten(-90)
  # Drehpunkt: Mitte zwischen Bug (von vorn) und Heck (von hinten), Länge aus der Seitenansicht
  ys,xs=B[0];u=ys>ys.max()-(ys.max()-ys.min())*.17;lang=xs[u].max()-xs[u].min();px=(xa+xb)/2;py=(ya+yb)/2-lang/4
  G=np.zeros((F*6,F*6,4),np.uint8);T=G.copy();probe=[]
  ms={a:segel(*A[a]) for a in A}
  if n in EINSEGEL:ms={a:groesstes(M) for a,M in ms.items()}
  ref=np.median(np.concatenate([A[a][0].mean(2)[ms[a]>.9] for a in A]))
  for i,a in enumerate(sorted(A)):
    rgb,al=A[a];M=ms[a];rgb=glatt(rgb,M);v=lambda z:z[oy:oy+C,ox:ox+C];g=klein(v(rgb),v(al),F,F);t=tuchbild(rgb,M,ref);t=klein(v(t[...,:3]),v(t[...,3]/255),F,F)
    y,x=i//6*F,i%6*F;G[y:y+F,x:x+F]=g;T[y:y+F,x:x+F]=t
  os.makedirs("img/schiffe/dreh",exist_ok=True)
  Image.fromarray(G,"RGBA").save(f"img/schiffe/dreh/{n}.webp",quality=80,method=6);Image.fromarray(T,"RGBA").save(f"img/schiffe/dreh/{n}_s.webp",quality=50,alpha_quality=60,method=6)
  sx=xs.max()-xs.min();print(n,'Ausschnitt',ox,oy,C,flush=True);return f' {n}:[{(px-ox)/C:.3f},{(py-oy)/C:.3f},{sx/C:.3f}],'
# Bauarten, die im Hafen noch als Foto liegen, brauchen eine Tuchmaske (seite/<name>_s.webp)
FOTOTUCH={"orlog"}
def freifoto(im):
  """wie frei, aber mit weichem Rand: dünne Taue bleiben stehen, lose Krümel fliegen raus"""
  f=im.astype(np.float32);d=f[...,1]-np.maximum(f[...,0],f[...,2]);al=np.clip(1-(d-20)/165,0,1);a=np.maximum(al,.15)[...,None]
  # Grünanteil herausrechnen, Rest ohne Grünstich
  c=((f-(1-al[...,None])*np.array([0,250,0],np.float32))/a).clip(0,255);c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])+4)
  # Taue und Kanten: kein Lilastich, dunkler Hanfton
  z=np.clip((.97-al)*4,0,1)[...,None];hell=c.mean(2);c=c*(1-z)+np.dstack([hell*.98,hell*.82,hell*.64]).clip(0,150)*z
  k,L,st,_=cv2.connectedComponentsWithStats((al>.12).astype(np.uint8));al=al*np.isin(L,[i for i in range(1,k) if st[i,4]>1500]);return c,al
def foto(n):
  im=np.asarray(Image.open(N%(n,"0")).convert("RGB"));rgb,al=freifoto(im);ys,xs=np.where(al>.4);z=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1));rgb,al=rgb[z],al[z];h,w=al.shape
  for p,b,q in(("schiffe/seite",360,82),("karte/schiffe",150,80)):
    k=b/max(w,h);Image.fromarray(klein(rgb,al,round(w*k),round(h*k)).astype(np.uint8),"RGBA").save(f"img/{p}/{n}.webp",quality=q,method=6)
    if p=="schiffe/seite" and n in FOTOTUCH:
      M=segel(rgb,al,min(h,w)/768);c,L,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((M>.3).astype(np.uint8),cv2.MORPH_OPEN,np.ones((37,37),np.uint8)));gr=st[1:,4].max();M=M*cv2.dilate(np.isin(L,[i for i in range(1,c) if st[i,4]>gr*.1]).astype(np.uint8),np.ones((13,13),np.uint8))  # nur Segel, kein helles Holz
      M=cv2.resize(M.astype(np.float32),(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA).clip(0,1);Image.fromarray(np.dstack([np.full(M.shape+(3,),255,np.uint8),(M*255).astype(np.uint8)]),"RGBA").save(f"img/{p}/{n}_s.webp",lossless=True)
if __name__=="__main__":
  L=sys.argv[1:];D=[n for n in L if os.path.exists(N%(n,"h2"))]
  with ProcessPoolExecutor() as ex:
    f=[ex.submit(foto,n) for n in L];r=list(ex.map(eins,D));[x.result() for x in f]
  print("\n".join(r))
