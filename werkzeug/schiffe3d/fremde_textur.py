# Texturbögen der sechs fremden Bauweisen: python3 werkzeug/schiffe3d/fremde_textur.py [name ...]
# Segel aus img/schiffe/fremd/<name>.webp entzerrt (mit durchsichtigen Rändern), Rumpf gemalt: Holz aus dem Bogen der Schnigge, Farben und Zierrat nach dem Bild
import os,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
W=os.path.dirname(os.path.abspath(__file__))+"/../../"
alt=np.asarray(Image.open(W+"img/schiffe/drei/schnigge.webp").convert("RGB")).astype(float)
def spur(P,u):
  P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];d/=d[-1];return np.stack([np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])],-1)
# Segel: rah und fuss vom vorderen zum hinteren Ende (bei Rahsegeln von links nach rechts), leech hintere Kante von oben nach unten, vorn vordere Kante. voll: Kanten genau auf den Bildrand legen, sonst bleibt der Umriss und der Rest wird durchsichtig
SEGEL={
 "sturmschwalbe":dict(rah=[(354,312),(333,270),(301,222),(263,174),(222,127),(180,84),(141,52)],fuss=[(354,312),(318,299),(280,292),(240,289),(200,292),(168,297),(145,302)],leech=[(141,52),(158,100),(168,140),(171,180),(167,215),(158,260),(145,302)]),
 "nachtrochen":dict(rah=[(242,205),(241,178),(232,146),(214,110),(187,76),(150,44),(90,18)],fuss=[(242,205),(215,192),(188,184),(160,182),(130,184),(100,191),(76,201)],leech=[(90,18),(105,52),(112,85),(113,118),(107,150),(94,178),(76,201)]),
 "walruecken":dict(voll=1,rah=[(272,84),(255,66),(238,49),(220,34),(203,20),(187,9)],fuss=[(279,184),(255,186),(232,188),(210,190),(188,192),(166,194)],leech=[(187,9),(183,40),(177,80),(170,120),(166,160),(166,194)],vorn=[(272,84),(276,105),(279,130),(280,155),(279,184)],mast=((244,13),(260,190),5.5)),
 "seegurke":dict(rah=[(268,136),(240,118),(215,102),(190,86),(165,72),(138,60)],fuss=[(240,242),(226,250),(200,243),(170,231),(140,219),(112,213)],leech=[(138,60),(144,95),(143,130),(132,165),(118,190),(112,213)],vorn=[(268,136),(266,160),(258,185),(250,210),(240,242)]),
 "eisenkrone":dict(voll=1,rah=[(184,82),(205,80),(230,78),(256,74),(280,71)],fuss=[(169,249),(196,237),(226,223),(256,217),(284,221),(304,238)],leech=[(280,71),(294,100),(304,135),(310,170),(311,205),(304,238)],vorn=[(184,82),(196,110),(202,145),(200,180),(190,215),(169,249)]),
 "sonnenfalke":dict(voll=1,rah=[(170,136),(205,138),(248,141),(290,144),(331,147)],fuss=[(176,286),(200,268),(232,259),(265,257),(300,263),(333,278)],leech=[(331,147),(345,165),(352,190),(353,215),(347,245),(333,278)],vorn=[(170,136),(183,160),(191,190),(192,220),(186,250),(176,286)])}
def segel(name,hell=.77):
  s=SEGEL[name];im=Image.open(W+f"img/schiffe/fremd/{name}.webp").convert("RGBA");Z=4;g=np.asarray(im.resize((im.width*Z,im.height*Z),Image.LANCZOS)).astype(float)
  u,v=np.meshgrid(np.linspace(0,1,480),np.linspace(0,1,480));R=spur(s["rah"],u);F=spur(s["fuss"],u);V=v[...,None];U=u[...,None];P=R*(1-V)+F*V
  if s.get("voll"):P=P+(1-U)*spur(s["vorn"],v)+U*spur(s["leech"],v)-((1-U)*(1-V)*R[:,:1]+U*(1-V)*R[:,-1:]+(1-U)*V*F[:,:1]+U*V*F[:,-1:])
  nimm=lambda P,k:map_coordinates(g[...,k],[P[...,1]*Z,P[...,0]*Z],order=1,mode="nearest")
  A=nimm(P,3)/255;C=np.stack([nimm(P,k) for k in range(3)],-1)
  if "mast" in s:
    a,d,k=s["mast"];a=np.array(a,float);d=np.array(d,float)-a;d/=np.linalg.norm(d);q=(P[...,0]-a[0])*d[1]-(P[...,1]-a[1])*d[0];nah=np.clip(1-(np.abs(q)-k)/2,0,1)[...,None];w=k*2+4;o=np.array([d[1],-d[0]])*w
    C=C*(1-nah)+nah*np.stack([.5*(nimm(P+o,k)+nimm(P-o,k)) for k in range(3)],-1)
  # Umriss: was außerhalb liegt, wird durchsichtig
  M=Image.new("L",(im.width*Z,im.height*Z),0);L=[tuple(p) for p in s["rah"]]+[tuple(p) for p in s["leech"][1:]]+[tuple(p) for p in s["fuss"][::-1][1:]]+[tuple(p) for p in s.get("vorn",[])[::-1][1:]]
  ImageDraw.Draw(M).polygon([(x*Z,y*Z) for x,y in L],fill=255);m=map_coordinates(np.asarray(M).astype(float)/255,[P[...,1]*Z,P[...,0]*Z],order=1);A=A*m if not s.get("voll") else A
  da=A>.6;i=distance_transform_edt(~da,return_distances=False,return_indices=True);C=C[tuple(i)]  # Farbe über den Rand hinausziehen
  C=C+(C-gaussian_filter(C,(3,3,0)))*.7
  if name=="walruecken":C=gaussian_filter(C,(0,0,0))
  return np.dstack([np.clip(C*hell,0,255),np.clip((A-.5)*3+.5,0,1)*255])
# Holz: Planken der Schnigge, gespiegelt gekachelt, als Helligkeit um 1
deck=alt[530:1006,2:478].mean(2);holz=np.vstack([np.hstack([deck,deck[:,::-1],deck]),np.hstack([deck[::-1],deck[::-1,::-1],deck[::-1]])])[:384,:1024];holz=holz/gaussian_filter(holz,60)
class Malen:
  # Zierrat dreifach größer malen und verkleinern. Punkte in Bogenmaß: x 0 bis 1024, y 0 bis 384
  def __init__(s):s.i=Image.new("RGBA",(3072,1152),(0,0,0,0));s.d=ImageDraw.Draw(s.i)
  def linie(s,P,f,w=3):s.d.line([(x*3,y*3) for x,y in P],fill=f,width=int(w*3),joint="curve")
  def punkt(s,x,y,r,f):s.d.ellipse([(x-r)*3,(y-r)*3,(x+r)*3,(y+r)*3],fill=f)
  def poly(s,P,f):s.d.polygon([(x*3,y*3) for x,y in P],fill=f)
  def ranke(s,x0,x1,y,h,f,w=2.4,n=4):
    # Wellenranke mit Schnecken
    s.linie([(x,y+math.sin((x-x0)/(x1-x0)*n*2*math.pi)*h*.5) for x in np.linspace(x0,x1,160)],f,w)
    for i in range(n*2):
      cx=x0+(x1-x0)*(i+.5)/(n*2);o=1 if i%2 else -1;cy=y-o*h*.12;s.linie([(cx+math.cos(a)*(h*.34-a*h*.035),cy+o*math.sin(a)*(h*.34-a*h*.035)) for a in np.linspace(0,7.5,44)],f,w*.8)
  def sonne(s,x,y,r,f,k=(255,240,170,255)):
    s.poly([(x+math.cos(i*math.pi/16)*(r if i%4==0 else r*.72 if i%2==0 else r*.34),y+math.sin(i*math.pi/16)*(r if i%4==0 else r*.72 if i%2==0 else r*.34)*1.15) for i in range(32)],f);s.punkt(x,y,r*.32,k)
  def bild(s):return np.asarray(s.i.resize((1024,384),Image.LANCZOS)).astype(float)
GOLD=(214,164,66,255);GDUN=(150,104,36,255)
st=lambda x,w:np.clip(x/w+.5,0,1)**2*(3-2*np.clip(x/w+.5,0,1))
# Reling und Kiel wie in RUMPF (js/schiff3d.js), damit die Wasserlinie im Bogen stimmt
FORM={
 "sturmschwalbe":(lambda u:.098+.05*st(.25-u,.07)+.012*np.maximum(0,1-u/.25)+.085*np.maximum(0,(u-.55)/.45)**1.8,.066),
 "eisenkrone":(lambda u:.168+.07*st(.3-u,.05)+.01*np.maximum(0,1-u/.3)+.05*st(u-.74,.06)+.03*np.maximum(0,(u-.6)/.4)**1.6,.096),
 "sonnenfalke":(lambda u:.135+.085*st(.3-u,.06)+.012*np.maximum(0,1-u/.3)+.07*np.maximum(0,(u-.6)/.4)**1.7,.086),
 "walruecken":(lambda u:.17+.06*np.maximum(0,1-2*u)**2.2+.085*np.maximum(0,2*u-1)**2.2,.096),
 "seegurke":(lambda u:.2+.05*np.abs(2*u-1)**2.4,.086),
 "nachtrochen":(lambda u:.082+.035*np.maximum(0,1-2.6*u)**1.6+.085*np.maximum(0,(u-.62)/.38)**2,.05)}
U,V=np.meshgrid(np.linspace(0,1,1024),np.linspace(0,1,384));zR=lambda n:FORM[n][0](U);hoch=lambda n:zR(n)-V*(zR(n)+FORM[n][1])
yBei=lambda n,x,z:float((FORM[n][0](np.array(x/1024.))-z)/(FORM[n][0](np.array(x/1024.))+FORM[n][1])*384)  # Zeile im Bogen für Höhe z
def rumpf(n):
  z=hoch(n);d=zR(n)-z;m=Malen();far=lambda c:np.ones((384,1024,3))*np.array(c,float);X=np.linspace(0,1024,200)
  gurt=lambda t,f=GOLD,w=3.5:m.linie([(x,yBei(n,x,FORM[n][0](np.array(x/1024.))-t)) for x in X],f,w)
  if n=="sturmschwalbe":
    c=far((70,68,70));c[d<.03]=(38,46,48);c[z<.013]=(104,42,34);gurt(.004);gurt(.032);m.ranke(20,1000,yBei(n,512,.098-.018),17,GOLD,2.2,13);gurt(.052,GDUN,2)
  elif n=="eisenkrone":
    c=far((56,50,48));c[z<.018]=(112,40,34);gurt(.006,GOLD,5);gurt(.03,GDUN,2.5);gurt(.082,GOLD,3);gurt(.134,GOLD,3);m.ranke(800,1010,yBei(n,900,.12),46,GOLD,3,2);m.ranke(20,280,yBei(n,150,.2),26,GOLD,2.6,4)
  elif n=="sonnenfalke":
    c=far((42,52,118));c[z<.014]=(112,42,36);c[d<.014]=(120,88,40);gurt(.014,GOLD,3);gurt(.1,GOLD,3)
    for a,b in((40,190),(270,430),(520,680),(770,930)):m.ranke(a,b,yBei(n,(a+b)/2,FORM[n][0](np.array((a+b)/2048.))-.056),40,GOLD,2.8,2)
    for x in(230,475,725,965):m.sonne(x,yBei(n,x,FORM[n][0](np.array(x/1024.))-.056),44,GOLD)
  elif n=="walruecken":
    c=far((100,80,64));c[d<.018]=(176,88,38);c[z<.01]=(74,62,54);gurt(.022,(60,44,34,255),4)
    for x in range(60,1024,118):m.linie([(x,14),(x,384)],(64,58,56,255),13);[m.punkt(x,y,3,(150,140,130,255)) for y in range(30,384,30)]
    for t in(.075,.13):gurt(t,(70,54,42,255),7)
  elif n=="seegurke":
    R=np.random.RandomState(5);c=far((120,96,72));h=384/9
    for r in range(9):
      x=0
      while x<1024:
        b=R.randint(90,260);f=np.array([(126,100,74),(104,82,62),(140,112,80),(98,108,112),(146,136,116),(112,90,68)][R.randint(6)])*R.uniform(.85,1.12);c[int(r*h):int((r+1)*h)-2,x:min(1024,x+b)-3]=f;c[int((r+1)*h)-2:int((r+1)*h),x:x+b]*=.35;c[int(r*h):int((r+1)*h),max(0,min(1023,x+b)-3):min(1024,x+b)]*=.35
        for q in(x+7,x+b-10):m.punkt(q,(r+.3)*h,2.4,(54,50,48,255));m.punkt(q,(r+.7)*h,2.4,(54,50,48,255))
        x+=b
    for x,y,b,k in((180,60,80,60),(430,120,96,70),(700,40,74,66),(860,150,90,56)):m.poly([(x,y),(x+b,y+6),(x+b-5,y+k),(x+4,y+k-6)],(154,142,120,255));m.linie([(x,y),(x+b,y+6),(x+b-5,y+k),(x+4,y+k-6),(x,y)],(60,50,42,255),2);[m.punkt(x+8+i*(b-16)/3,y+8+i*1.4,2.6,(50,48,46,255)) for i in range(4)]
    m.punkt(560,yBei(n,560,.075),17,(22,20,20,255));rau=gaussian_filter(R.rand(384,1024),(5,8));rau=(rau-rau.mean())/rau.std();moos=np.clip((.05-z)/.05+rau*.35,0,1)[...,None];c=c*(1-moos*.8)+np.array((70,92,38))*moos*.8
  else:
    c=far((86,66,52));c[z<.004]=(62,50,42);K=(222,208,178,255);gurt(.004,K,4);gurt(.05,K,3)
    for i in range(26):
      x=30+i*37;y=yBei(n,x,FORM[n][0](np.array(x/1024.))-.027);m.linie([(x+math.cos(a)*(15-a*1.7)*.95,y+math.sin(a)*(15-a*1.7)*(1 if i%2 else -1)*2.2) for a in np.linspace(0,7.6,40)],K,3);m.linie([(x+15,y-26),(x+22,y),(x+15,y+26)],K,2.4)
    m.poly([(1024,0),(940,0),(985,90),(945,190),(1024,330)],K);m.punkt(990,120,12,(40,32,30,255))
  z_=m.bild();a=z_[...,3:]/255;c=c*(holz[...,None]**(1.15 if n!="sonnenfalke" else .8));c=c*(1-a)+z_[...,:3]*a*(.86+.14*holz[...,None]);R=np.random.RandomState(1);c*=1+.05*gaussian_filter(R.randn(384,1024),(1.2,3))[...,None]*3
  return c
TON={"sturmschwalbe":(1.12,1.02,.9),"eisenkrone":(1.02,.92,.82),"sonnenfalke":(1.12,1.02,.92),"walruecken":(1,.9,.8),"seegurke":(1.02,.98,.92),"nachtrochen":(1.16,1.02,.84)}
GLATT={"eisenkrone":(112,30,30),"sonnenfalke":(196,180,152)}
def bogen(n):
  b=np.full((1024,1024,4),255.);b[:384,:,:3]=rumpf(n);b[392:1008,:480,:3]=alt[392:1008,:480]*TON[n];b[392:520,:,:3]=alt[392:520]*TON[n];q=segel(n)
  if n in GLATT:
    # Oben das Segel mit Wappen, unten ein Streifen glattes Tuch für die übrigen Segel (GL in ART)
    g=np.asarray(Image.fromarray(q.astype("uint8"),"RGBA").resize((480,394),Image.LANCZOS)).astype(float);t=np.asarray(Image.open(W+"img/schiffe/drei/karacke.webp").convert("RGB").crop((492,560,964,1000)).resize((480,86),Image.LANCZOS)).astype(float).mean(2);t=t/t.mean()
    q=np.full((480,480,4),255.);q[:394]=g;q[394:,:,:3]=np.array(GLATT[n],float)*(t[...,None]**1.3)
    if n=="eisenkrone":
      for x in range(24,480,72):q[394:,x:x+2,:3]=(168,112,40)
      for y in(420,446,470):q[y:y+1,:,:3]=q[y:y+1,:,:3]*.4+np.array((168,112,40))*.6
  b[528:1008,488:968]=q
  Image.fromarray(np.clip(b,0,255).astype("uint8"),"RGBA").save(W+f"img/schiffe/drei/{n}.webp",quality=84,method=6,exact=True)
if __name__=="__main__":
  for n in sys.argv[1:] or FORM:bogen(n);print(n,os.path.getsize(W+f"img/schiffe/drei/{n}.webp"))
