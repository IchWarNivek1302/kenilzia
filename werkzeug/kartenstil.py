# Neue Landkarte in vier Stilen, gerechnet aus echten Küsten, Flüssen (Natural Earth 10m) und Höhen (Terrarium Zoom 7).
# python3 kartenstil.py DATEN AUSGABE STIL x0 x1 y0 y1   (Kachelbereich, z. B. 4 8 6 9; ganze Karte 0 10 0 12)
# DATEN enthält ne/{land,lakes,rivers,rivers_eu}.geojson (github nvkelso/natural-earth-vector, geojson/ne_10m_…)
# und dem7/7_X_Y.png (elevation-tiles-prod.s3.amazonaws.com/terrarium/7/X/Y.png, X 60-80, Y 27-45).
# Alles hängt an Weltkoordinaten, Kacheln passen deshalb nahtlos aneinander. Stile: klar, regionen, seekarte, relief
import sys,os,json,math,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as ni
from shapely.geometry import shape,box
from shapely.ops import unary_union
from shapely import affinity
KX,KY,LO0,LA0,Y0,S,TS=68,128,-4.5,66.2,-480,2,512
ST={ # Wasser flach/mittel/tief, Wiese hell/dunkel, Baumdichte, Felder, Heide, Relief, Strandbreite
 'klar':dict(w=[(150,206,203),(84,160,184),(38,96,146)],g=[(166,172,104),(116,140,74)],baum=.30,feld=.0,heide=.25,rel=1.0,strand=5,art='baum'),
 'regionen':dict(w=[(146,199,196),(74,146,172),(32,84,130)],g=[(158,164,92),(106,132,66)],baum=.62,feld=1.,heide=1.,rel=1.0,strand=4,art='baum'),
 'seekarte':dict(w=[(188,208,190),(138,176,174),(88,136,150)],g=[(222,204,156),(204,184,134)],baum=.5,feld=.0,heide=.0,rel=.7,strand=0,art='tinte'),
 'relief':dict(w=[(116,176,186),(52,112,150),(20,58,104)],g=[(142,146,92),(92,112,62)],baum=.0,feld=.45,heide=.7,rel=1.75,strand=3,art='ohne')}
tf=lambda g:affinity.affine_transform(g,[KX,0,0,-KY,-LO0*KX,LA0*KY])
clip=box(-9,44,40,72)
def load(D,n,minA=0):
  return unary_union([g.buffer(0).intersection(clip) for g in (shape(f['geometry']) for f in json.load(open(f'{D}/ne/{n}.geojson'))['features']) if g.intersects(clip) and g.area>minA])
def polys(g):return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and not p.is_empty]
def lines(g):return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='LineString']
def daten(D):
  land=tf(load(D,'land'));lakes=tf(load(D,'lakes',.002))
  # Dünne Nehrungen und Sandhaken weg: Hel, Frische und Kurische Nehrung. Die Haffs werden offene Buchten
  B=box(1535,1290,1765,1545);haff=unary_union([q for q in polys(lakes) if q.intersects(B) and q.area>250]);lakes=lakes.difference(haff.buffer(1));t=land.difference(haff.buffer(.6)).intersection(B);t2=t.buffer(-5).buffer(5.4).intersection(t);land=unary_union([land.difference(B.buffer(.01)),unary_union([p for p in polys(t2) if p.area>60])]).buffer(.05)
  riv=[]
  for n,b in [('rivers',1.),('rivers_eu',.6)]:
    for f in json.load(open(f'{D}/ne/{n}.geojson'))['features']:
      if not f['geometry']:continue
      g=shape(f['geometry'])
      if g.intersects(clip):riv.append((tf(g.intersection(clip)),max(1.2,min(5,(.8+(f['properties'].get('strokeweig') or .3)*3)*b))))
  return land,lakes,riv
rng=np.random.default_rng(11);LAT=rng.random((256,256)).astype(np.float32);LAT=np.pad(LAT,((0,1),(0,1)),mode='wrap')
def noise(x,y):
  xi,yi=np.floor(x),np.floor(y);u=x-xi;v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);i=(xi.astype(np.int32))&255;j=(yi.astype(np.int32))&255
  return (LAT[j,i]*(1-u)+LAT[j,i+1]*u)*(1-v)+(LAT[j+1,i]*(1-u)+LAT[j+1,i+1]*u)*v
def fbm(x,y,l,o=4,k=0):
  s=0;a=1;t=0
  for q in range(o):s=s+a*noise(x/l+k*7.3+q*13.7,y/l+k*3.1+q*5.9);t+=a;a*=.5;l/=2.03
  return s/t
sm=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*t[...,None]
C=lambda *c:np.array(c,np.float32)
def dem(D):
  n=[(x,y) for x in range(60,81) for y in range(27,46)];M=np.zeros((19*256,21*256),np.float32)
  for x,y in n:
    a=np.asarray(Image.open(f'{D}/dem7/7_{x}_{y}.png').convert('RGB')).astype(np.float32);M[(y-27)*256:(y-26)*256,(x-60)*256:(x-59)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
  return M
# Bäumchen: vierfach groß gemalt und verkleinert. t: Tanne, Laubbaum, Birke
def baum(t,v,tinte=False):
  q=8;w,h=14*q,18*q;im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im);r=np.random.default_rng(v*10+t);cx=w/2;b=h-2*q
  if tinte:
    ink=(88,70,38,225);fu=(158,158,94,255) if t else (130,146,98,255)
    if t==0:
      d.polygon([(cx,2*q),(cx-3.6*q,b-2*q),(cx+3.6*q,b-2*q)],fill=fu,outline=ink,width=q)
      d.line([(cx+.6*q,4*q),(cx+2.4*q,b-3*q)],fill=ink,width=q//2)
    else:
      [d.ellipse([cx+a*q-r_*q,b-(y_+r_)*q,cx+a*q+r_*q,b-(y_-r_)*q],fill=fu,outline=ink,width=int(.8*q)) for a,y_,r_ in ((-2.1,5,2.6),(2.2,5,2.7),(0,7.6,3))];d.ellipse([cx-2.6*q,b-8*q,cx+2.6*q,b-3.4*q],fill=fu)
    d.line([(cx,b-2*q),(cx,b)],fill=ink,width=q);return im.resize((w//q,h//q),Image.LANCZOS)
  d.ellipse([cx-2.6*q,b-1.8*q,cx+6*q,b+1.2*q],fill=(20,28,14,85))
  if t==0:
    c=np.array([[48,78,46],[62,92,52],[40,70,52]][v%3]);d.line([(cx,b-3*q),(cx,b)],fill=(62,46,30,255),width=q)
    for k in range(4):
      y=(2+k*3)*q;ww=(1.5+k*.95)*q;hh=4.6*q;d.polygon([(cx,y),(cx-ww,y+hh),(cx+ww,y+hh)],fill=tuple((c*.72).astype(int))+(255,));d.polygon([(cx,y),(cx-ww,y+hh),(cx+ww*.1,y+hh*.9)],fill=tuple((c*(1.12+.05*k)).astype(int))+(255,))
  else:
    c=np.array([[88,112,50],[104,122,54],[76,104,52]][v%3]) if t==1 else np.array([[112,132,66],[124,138,70],[106,128,68]][v%3])
    d.line([(cx,b-4*q),(cx,b)],fill=(66,50,34,255) if t==1 else (206,200,184,255),width=q)
    R=(3.9 if t==1 else 2.9)*q;Yc=b-3.4*q-R*(1 if t==1 else 1.25)
    for k in range(26):
      a=r.random()*6.28;ra=R*math.sqrt(r.random())*.8;x=cx+math.cos(a)*ra;y=Yc+math.sin(a)*ra*(1 if t==1 else 1.5);s=R*(.34+r.random()*.16);l=np.clip(1-(x-cx)/R*.24-(y-Yc)/R*.34+(r.random()-.5)*.16,.55,1.45);d.ellipse([x-s,y-s,x+s,y+s],fill=tuple(np.clip(c*l,0,255).astype(int))+(255,))
  return im.resize((w//q,h//q),Image.LANCZOS)
def render(G,M,st,tx0,ty0,tx1,ty1):
  P=ST[st];LAND,LAKES,RIV=G;pad=480;px0,py0=tx0*TS-pad,ty0*TS-pad;w,h=(tx1-tx0)*TS+2*pad,(ty1-ty0)*TS+2*pad
  X=(np.arange(w,dtype=np.float32)+px0)[None,:].repeat(h,0);Y=(np.arange(h,dtype=np.float32)+py0)[:,None].repeat(w,1);wx,wy=X/S,Y/S+Y0
  bx=box(px0/S-20,py0/S+Y0-20,(px0+w)/S+20,(py0+h)/S+Y0+20)
  def mask(g):
    ss=2;m=Image.new('L',(w*ss,h*ss),0);d=ImageDraw.Draw(m);f=lambda c:[((x*S-px0)*ss,((y-Y0)*S-py0)*ss) for x,y in c]
    for p in polys(g.intersection(bx)):
      d.polygon(f(p.exterior.coords),fill=255)
      for q in p.interiors:d.polygon(f(q.coords),fill=0)
    return np.asarray(m.resize((w,h),Image.BOX)).astype(np.float32)/255
  sdf=lambda m:(ni.distance_transform_edt(m>.5)-ni.distance_transform_edt(m<=.5)).astype(np.float32)
  # Küste: Abstand weichzeichnen und mit feinem Rauschen ausfransen, so wirkt sie weder glatt noch eckig
  roh=mask(LAND);sd=ni.gaussian_filter(sdf(roh),1.6)-1.3+((fbm(X,Y,70,3,1)-.5)*13+(fbm(X,Y,17,3,2)-.5)*6)
  sl=ni.gaussian_filter(sdf(mask(LAKES)),1.2)+(fbm(X,Y,22,3,3)-.5)*4
  land=sm(-.9,.9,sd);lake=sm(-.8,.8,sl)*land;dl=sdf(land);inn=np.maximum(dl,0);out=np.maximum(-dl,0)
  rv=Image.new('L',(w*2,h*2),0);d=ImageDraw.Draw(rv)
  for g,b in RIV:
    if not g.intersects(bx):continue
    for ln in lines(g.intersection(bx)):
      c=np.array(ln.coords);n=max(2,int(ln.length/2.5));c=np.array([ln.interpolate(k/n,normalized=True).coords[0] for k in range(n+1)]);ox=(fbm(c[:,0]*2,c[:,1]*2,26,2,4)-.5)*5;oy=(fbm(c[:,0]*2,c[:,1]*2,26,2,5)-.5)*5
      d.line([((x*S-px0)*2+a*2,((y-Y0)*S-py0)*2+e*2) for (x,y),a,e in zip(c,ox,oy)],fill=255,width=max(3,int(b*3)),joint='curve')
  riv=np.asarray(rv.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
  # Schmale Mündungen (Elbe, Weser, Themse, Fjorde), die der weiche Küstensaum zuschüttet, bleiben als Fluss offen
  rinne=ni.gaussian_filter(ni.binary_dilation((roh<.5)&(land>.5)&(ni.distance_transform_edt(roh<.5)<9),iterations=1).astype(np.float32),.8);riv=np.maximum(riv,np.clip(rinne*1.4,0,1))*land*(1-lake)
  # Höhen und Relief
  lon=wx/KX+LO0;lat=LA0-wy/KY;n=128;mx=((lon+180)/360*n-60)*256;rr=np.radians(lat);my=((1-np.log(np.tan(rr)+1/np.cos(rr))/np.pi)/2*n-27)*256
  E=np.maximum(ni.map_coordinates(M,[my,mx],order=1,mode='nearest'),0)*(land>.4);Es=ni.gaussian_filter(E,2.2);gy,gx=np.gradient(Es)
  lo=ni.gaussian_filter(E,9);gy2,gx2=np.gradient(lo);boost=np.clip(1.6-lo/500,.7,1.6)
  hill=np.clip((-(gx*.8+gy)*.011-(gx2*.8+gy2)*.045*boost)*P['rel'],-.42,.42);slope=np.hypot(gx,gy)
  a,b,c=[C(*q) for q in P['w']];o=np.zeros((h,w,3),np.float32)
  # Wasser: Tiefe nach Abstand zur Küste, dazu ruhige Dünung
  fl=.65+.9*fbm(X,Y,190,3,11);dep=np.clip(1-np.exp(-out/(72*fl))+(fbm(X,Y,520,3,6)-.5)*.5*sm(20,150,out),0,1)
  W=mix(mix(np.broadcast_to(a,o.shape),b,sm(-.06,.40,dep)),c,sm(.4,1,dep))
  wl=fbm(X+Y*.35,Y*2.3-X*.3,54,4,7);W=W*(1+((wl-.5)*.13+(fbm(X,Y*2.6,16,2,8)-.5)*.07)[...,None])
  if st=='seekarte':
    for k in (7,14,22,31):W=mix(W,C(96,112,104),np.exp(-((out-k-(fbm(X,Y,40,2,9)-.5)*3)/.85)**2)*(.5-.012*k)*(out>1))
  else:
    foam=np.exp(-((out-3.4-(fbm(X,Y,26,2,9)-.5)*5)/1.5)**2)*sm(.35,.6,fbm(X,Y,34,2,10));W=mix(W,C(236,244,236),foam*.5)
    W=mix(W,C(206,214,176),np.exp(-out/3.2)*(.34 if P['strand'] else .2))
  # Land
  n1=fbm(X,Y,150,4,20);n2=fbm(X,Y,46,3,21);g=mix(np.broadcast_to(C(*P['g'][0]),o.shape),C(*P['g'][1]),sm(.3,.7,n1*.65+n2*.35))
  nord=sm(55.4,59.4,lat+(n1-.5)*2.4);sued=1-sm(54.5,57.5,lat+(n1-.5)*2);trock=sm(.5,.72,fbm(X,Y,210,3,22))
  if st!='seekarte':
    g=mix(g,C(112,128,82),nord*.45);g=mix(g,C(178,170,104),sued*trock*.5)
    fell=sm(430,900,E+(n2-.5)*260);rock=sm(850,1500,E+(n2-.5)*420);schnee=sm(1350,1750,E+(n2-.5)*420-slope*4)
    g=mix(g,C(140,132,94),fell*.8);g=mix(g,C(142,136,126),np.maximum(rock,sm(26,60,slope)*fell)*.85)
    # Heide in Jütland und Norddeutschland, Moor im Baltikum und in Finnland
    hd=sm(.56,.66,fbm(X,Y,95,4,23))*P['heide']*(1-fell);west=1-sm(10.5,13.5,lon);g=mix(g,C(142,104,110),hd*west*(lat>51)*(lat<58)*.7);ost=sm(20,23.5,lon);g=mix(g,C(120,112,72),hd*np.maximum(ost,nord*.5)*.7)
    g=g*(1+((fbm(X,Y,7,2,24)-.5)*.17+(fbm(X,Y,22,2,25)-.5)*.13))[...,None]
  else:
    fell=sm(500,900,E);rock=schnee=hd=np.zeros_like(E);g=g*(1+((fbm(X,Y,9,3,24)-.5)*.10+(fbm(X,Y,300,3,25)-.5)*.16))[...,None];g=mix(g,C(178,164,112),nord*.3)
    g=mix(g,C(168,136,84),np.exp(-inn/16)*.45);g=g*(1+(fbm(X,Y*9,40,2,26)-.5)*.05)[...,None]
  # Felder: unregelmäßige Streifen und Flicken, vor allem im Süden und in Dänemark
  fz=np.zeros_like(E)
  if P['feld']:
    # Gewanne: Blöcke mit eigener Richtung, darin lange schmale Streifen
    q=64.;U=X+(fbm(X,Y,90,2,30)-.5)*46;V=Y+(fbm(X,Y,90,2,31)-.5)*46;ci,cj=np.floor(U/q),np.floor(V/q);d1=np.full(E.shape,1e9,np.float32);d2=d1.copy();ix=np.zeros(E.shape,np.int32);iy=ix.copy()
    for a_ in (-1,0,1):
      for b_ in (-1,0,1):
        k,l=(ci+a_).astype(np.int32),(cj+b_).astype(np.int32);sx=(k+.2+.6*LAT[l&255,k&255])*q;sy=(l+.2+.6*LAT[(l+91)&255,(k+37)&255])*q;dd=np.maximum(np.abs(U-sx),np.abs(V-sy))+.35*np.hypot(U-sx,V-sy);m=dd<d1;d2=np.where(m,d1,np.minimum(d2,dd));d1=np.where(m,dd,d1);ix=np.where(m,k,ix);iy=np.where(m,l,iy)
    an=(LAT[(iy+3)&255,(ix+9)&255]-.5)*1.2+(LAT[(iy+8)&255,(ix+2)&255]>.5)*1.57;co,si=np.cos(an),np.sin(an);s1=(X*co+Y*si)/7.5;s2=(-X*si+Y*co)/(26+16*LAT[(iy+41)&255,(ix+7)&255]);i1=np.floor(s1);i2=np.floor(s2+LAT[(iy)&255,(i1.astype(np.int32)+ix*7)&255]*.6)
    rnd=LAT[(i1.astype(np.int32)*3+iy*5)&255,(i2.astype(np.int32)*11+ix*3)&255];pal=np.array([[186,172,102],[168,164,92],[136,148,78],[156,140,94],[122,140,72],[176,170,112]],np.float32);F=pal[np.minimum(5,(rnd*6).astype(int))]
    fu=np.minimum(s1-i1,1-(s1-i1));F=F*(1-(1-sm(.02,.16,fu))*.10+(rnd*9%1-.5)*.10)[...,None];hedge=1-sm(1.2,4.2,d2-d1);F=mix(F,C(104,122,64),hedge*.85)
    kern=fbm(X,Y,130,3,32)+sued*.1-nord*.3+(1-sm(8,13,lon))*sued*.05;fz=sm(.545,.60,kern)*(1-fell)*(1-sm(6,16,slope))*sm(5,11,inn)*(1-hd)*P['feld'];g=mix(g,F,fz*.72)
  # Wald: Boden dunkler, Bäume darauf
  dich=fbm(X,Y,120,4,40)+nord*.03-sued*.02+(fbm(X,Y,30,2,42)-.5)*.2;misch=fbm(X,Y,85,3,43);wald=sm(.60-P['baum']*.18,.66-P['baum']*.18,dich)*(1-sm(700,1000,E))*(1-fz)*sm(4,9,inn)*(1-lake) if P['baum'] else sm(.5,.62,dich)*(1-fell)*(1-fz)*.8
  if st=='seekarte':g=mix(g,mix(np.broadcast_to(C(176,174,112),o.shape),C(148,160,116),nord),wald*.75)
  elif P['baum']:g=mix(g,mix(np.broadcast_to(C(84,104,52),o.shape),C(66,88,54),nord*sm(.36,.5,misch)),wald*.8)
  else:g=mix(g,mix(np.broadcast_to(C(74,94,50),o.shape),C(52,74,52),nord)*(1+(fbm(X,Y,5,2,41)-.5)*.5)[...,None],wald*.85)
  g=g*(1+hill)[...,None];
  if st!='seekarte':g=mix(g,C(238,240,240)*np.clip(1+hill*.6,.7,1.05)[...,None],schnee*.9)
  # Strand, Uferkante
  if P['strand']:
    br=P['strand']*(.45+1.3*fbm(X,Y,60,2,50));g=mix(g,C(226,208,160),(1-sm(br*.55,br*1.25,inn))*(1-sm(40,140,E))*.92)
  rc=mix(np.broadcast_to(a,o.shape),b,np.full(E.shape,.62,np.float32))*(1.0 if st!='seekarte' else .95)
  ufer=np.clip(ni.gaussian_filter(np.maximum(riv,lake),1.8)*1.5,0,1);g=g*(1-ufer*.22)[...,None];g=mix(g,rc,riv*.92);g=mix(g,rc*(1+(wl-.5)*.1)[...,None],lake)
  img=mix(W,g,land);
  kante=np.exp(-((dl+.2)/(1.05 if st!='seekarte' else 1.3))**2);img=mix(img,C(70,58,36) if st!='seekarte' else C(84,58,32),kante*(.42 if st!='seekarte' else .85));lk=np.exp(-((sdf(lake)+.2)/1.)**2)*(land>.5)*(lake.max()>0);img=mix(img,C(70,70,44),lk*.35)
  # leichter Schatten der Küste aufs Wasser unten rechts
  if st!='seekarte':sh=np.roll(np.roll(land,3,0),2,1)*(1-land);img=img*(1-ni.gaussian_filter(sh,1.2)*.2)[...,None]
  im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).convert('RGB')
  # Bäume und Bergzeichen: Raster in Weltkoordinaten, leicht verschoben, von oben nach unten gemalt
  ti=P['art']=='tinte'
  if P['art']!='ohne':
    q=7.6 if not ti else 11.;B={(t,v):baum(t,v,ti) for t in range(3) for v in range(3)};L=[]
    for j in range(int(py0//q),int((py0+h)//q)+1):
      for i in range(int(px0//q),int((px0+w)//q)+1):
        r1,r2,r3=LAT[j&255,i&255],LAT[(j+77)&255,(i+31)&255],LAT[(j+13)&255,(i+111)&255];x=(i+.1+.8*r1)*q;y=(j+.1+.8*r2)*q;u,v=int(x-px0),int(y-py0)
        if not(10<u<w-10 and 16<v<h-4):continue
        if inn[v,u]<9 or riv[max(0,v-6):v+3,u-4:u+5].max()>.15 or lake[max(0,v-10):v+3,u-6:u+7].max()>.1:continue
        dd=wald[v,u];einzel=r3<.018*(1-fz[v,u])*(1-fell[v,u]) or (fz[v,u]>.4 and r3<.02)
        if dd<.35+r3*.6 and not einzel:continue
        N=nord[v,u]+(E[v,u]>420)*.6+(r2-.5)*.7+(misch[v,u]-.5)*2.8*(E[v,u]<700);os_=sm(20.5,24,np.float32(lon[v,u]));t=0 if N>.45 else 2 if r1<.16+os_*.45+nord[v,u]*.3 else 1
        L.append((y,x,B[(t,int(r3*997)%3)],.82+.36*r1))
    L.sort(key=lambda e:e[0])
    for y,x,b_,k in L:
      z=b_ if abs(k-1)<.06 else b_.resize((max(3,int(b_.width*k)),max(4,int(b_.height*k))),Image.LANCZOS);im.paste(z,(int(x-px0-z.width/2),int(y-py0-z.height+2)),z)
    if ti:
      d=ImageDraw.Draw(im,'RGBA');q=25.
      for j in range(int(py0//q),int((py0+h)//q)+1):
        for i in range(int(px0//q),int((px0+w)//q)+1):
          r1,r2=LAT[(j+5)&255,(i+9)&255],LAT[(j+177)&255,(i+131)&255];x=(i+.15+.7*r1)*q-px0;y=(j+.15+.7*r2)*q-py0;u,v=int(x),int(y)
          if not(20<u<w-20 and 26<v<h-6) or inn[v,u]<16:continue
          e=E[v,u];rel=lo[v,u]
          if e<260 or wald[v,u]>.5 and e<500:continue
          H=9+min(15,e/85);B_=H*.95;d.polygon([(x-B_,y),(x-B_*.1,y-H),(x+B_,y)],fill=(214,192,142,235));d.polygon([(x-B_*.1,y-H),(x+B_,y),(x+B_*.15,y)],fill=(150,120,78,130));d.line([(x-B_,y),(x-B_*.45,y-H*.62),(x-B_*.1,y-H),(x+B_*.4,y-H*.5),(x+B_,y)],fill=(88,62,36,235),width=2)
  return im.crop((pad,pad,w-pad,h-pad))
if __name__=='__main__':
  D,A,st=sys.argv[1:4];x0,x1,y0,y1=map(int,sys.argv[4:8]);G=daten(D);M=dem(D);os.makedirs(A,exist_ok=True)
  im=render(G,M,st,x0,y0,x1,y1);im.save(f'{A}/{st}.png')
  for x in range(x0,x1):
    for y in range(y0,y1):im.crop(((x-x0)*TS,(y-y0)*TS,(x-x0+1)*TS,(y-y0+1)*TS)).save(f'{A}/{st}_{x}_{y}.webp',quality=80,method=4)
