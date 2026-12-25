# Berginseln und der Fels für den Leuchtturm: python3 berg.py [berg1 berg1_w …]  (_w = verschneit)
import sys;sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__)))
from hoehe import *
import time
def berg(name,B,T,Hm,seed,gipfel,schnee=False,k=.8,P=3.0,buchten=.30,arten=("fichte","kiefer","tanne_k","fichte"),wald=150,steil=1.0,gras=1.0,rand=80,kuppe=0,form=None,fels=("#7d7566","#b9ad98","#5f5a51")):
    t0=time.time();nx=int((2*B+2*rand)*P);ny=int((2*T+2*rand)*P);y,x=np.mgrid[0:ny,0:nx]/P;x=x-B-rand;y=y-T-rand
    # Grundriss mit Buchten und Nasen
    X=(x+(fbm(x/95+7,y/95,4,seed+50)-.5)*2*buchten*B*.8)/B;Y=(y+(fbm(x/95,y/95+9,4,seed+60)-.5)*2*buchten*T*1.3)/T
    d=(1-np.hypot(X,Y)) if form is None else form(X,Y);d=d+(fbm(x/24,y/24,3,seed+71)-.5)*.10
    g=np.zeros_like(x)
    for gx,gy,gh,gw in gipfel:g=np.maximum(g,gh*np.exp(-(((X-gx)/gw)**2+((Y-gy)/gw)**2)*1.6))
    E=gebirge(x/88+seed,y/88+3,8,seed,.9);G=grat(x/105+1.7,y/105+4.1,5,seed+9)
    huelle=sm(-.02,.62,d)
    H=Hm*huelle*(.16+.95*g)*(.34+.80*E*(1+.0*steil)+.42*G*g)+Hm*.13*steil*sm(.0,.09,d)*(.25+1.1*sm(.36,.62,fbm(x/58,y/58,3,seed+33)))
    if kuppe:H=np.minimum(H,Hm*.52+4*fbm(x/30,y/30,3,seed+2))
    H=np.where(d>0,H+(fbm(x/6,y/6,3,seed+80)-.5)*3.2*sm(0,.05,d),0)*sm(0,.02,d);H=np.maximum(H,0);H=weich(H,.35*P);see=H<=.7
    gy,gx=np.gradient(H,1/P);nz=1/np.sqrt(1+gx*gx+gy*gy);N=np.dstack([-gx*nz,-gy*nz,nz]);L=np.clip(N@LICHT,0,1);S=schatten(H,P)
    ao=1-np.clip((weich(H,12*P/2)-H)/34,0,.5)-np.clip((weich(H,4*P/2)-H)/13,0,.28)
    src,hoch=projiziere(H,P,k);SH=src.shape[0];da=src>=0
    h=lese(H,src);nn=lese(nz,src);li=lese(L,src);sh=lese(S,src);aa=lese(ao,src);land=lese(np.where(see,0.,1.),src);yy=src/P-T-rand;xx=np.broadcast_to(np.arange(nx)/P-B-rand,src.shape)
    F=lambda s:np.broadcast_to(hexf(s),src.shape+(3,))
    f1=fbm(xx/11,(yy+h)/11,4,seed+91);f2=fbm(xx/2.6,(yy+h)/2.6,3,seed+92);sch=fbm(xx/40+h/70,h/9+fbm(xx/36,yy/36,3,seed+5)*2.5,4,seed+90)
    fe=mix(F(fels[0]),F(fels[1]),np.clip(sch*.7+f1*.6-.2,0,1));fe=mix(fe,F(fels[2]),sm(.55,.78,fbm(xx/18+9,h/18,4,seed+93))*.4)*(.86+.28*f2)[...,None]
    gr=mix(F("#5c7331"),F("#93a04c"),np.clip(f1*1.35-.25,0,1))*(.86+.28*f2)[...,None];hr=h/H.max()
    if schnee:
        sn=mix(F("#dce7ef"),F("#ffffff"),f1);farbe=mix(fe*.95,sn,sm(.52,.74,nn+(f1-.5)*.28+hr*.10))
    else:
        g0=sm(.56,.76,nn+(f1-.5)*.26)*(1-sm(.50,.78,hr+(f1-.5)*.22))*gras;farbe=mix(fe,gr,g0)
    nass=np.exp(-h/3.5);farbe=farbe*(1-.30*nass)[...,None]
    li=np.clip(li*1.30,0,1.2)*(1-.88*sh);farbe=farbe*(np.array([.56,.63,.74])*(.62*np.clip(aa,.3,1))[...,None]+np.array([1.10,1.02,.88])*(li*.84*np.clip(aa,.5,1))[...,None])
    dd=np.where(da,src,0)/P;dz=np.zeros(src.shape)
    for a in (0,1):dz=np.maximum(dz,np.abs(np.diff(dd,axis=a,prepend=np.take(dd,[0],axis=a))))
    farbe=farbe*(1-np.clip(weich(np.clip((dz-8)/20,0,1),1)*1.4,0,.5))[...,None]
    # Wasser rundum: Flachwasser, Schaum, Schlagschatten
    lm=np.where(see,0.,1.);n1,n2,n3=[weich(lm,q*P/2) for q in (3,10,24)];fo=np.maximum(sm(.10,.34,n1+(fbm(x/5,y/5,3,seed+7)-.5)*.34),.55*sm(.40,.52,1-np.abs(n2*2.2-.55)*2.2+(fbm(x/8,y/8,3,seed+8)-.5)*.5)*sm(.02,.1,n2))*(1-lm);w1=np.clip(n2*.5+n3*.62,0,.6)*(1-lm);ss=weich(S*see,P)*.40
    a1=ss;c1=hexf("#062433")*np.ones((ny,nx,3));a2=w1;c2=hexf("#74bdb9");a3=fo*.9;c3=hexf("#f2fbfb")
    al=a1;pm=c1*a1[...,None]
    pm=pm*(1-a2)[...,None]+c2*a2[...,None]*(1-.55*(ss>0)*ss/.4)[...,None];al=al*(1-a2)+a2;pm=pm*(1-a3)[...,None]+c3*a3[...,None];al=al*(1-a3)+a3
    W=np.zeros((SH,nx));Wr=np.zeros((SH,nx,3));W[hoch:]=al[:SH-hoch];Wr[hoch:]=(pm/np.maximum(al,1e-3)[...,None])[:SH-hoch]
    A=np.where(da,sm(.35,.65,land),0);x0=(B+rand)*P;y0=(T+rand)*P+hoch
    # Wald auf flacheren, nicht zu hohen Hängen, in Gruppen, nur wo man den Fuß sieht
    rnd=np.random.default_rng(seed);tr=[];wm=fbm(x/38,y/38,3,seed+44)
    for _ in range(9000):
        if len(tr)>=wald:break
        i=int(rnd.integers(0,ny));j=int(rnd.integers(0,nx));hh=H[i,j]
        if hh<5 or nz[i,j]<.60 or hh>H.max()*.55 or wm[i,j]<.50 or any((i-a)**2+(j-b)**2<(8*P)**2 for a,b,_ in tr):continue
        q=int(round(i+hoch-hh*k*P))
        if 0<=q<SH and abs(src[q,j]-i)<P*5:tr.append((i,j,hh))
    ti,tj=np.unravel_index(np.argmax(weich(H,6*P)),H.shape);print('Gipfel',round(tj/P-B-rand,1),round(ti/P-T-rand,1),round(float(H[ti,tj]*k),1),flush=True)
    ablage(name,farbe,A,W,Wr,x0,y0,P,~see,(T+rand)*P,lambda im:baeume(im,[(j/P-B-rand,i/P-T-rand,hh*k) for i,j,hh in tr],P,x0,y0,[("w_" if schnee else "")+a for a in arten],rnd=rnd))
    print(name,len(tr),"Bäume",round(time.time()-t0,1),"s",flush=True)
BERG={"berg1":(215,135,235,11,[(-.10,-.15,1,.62),(.45,.05,.62,.42),(-.58,.12,.5,.38)]),
   "berg2":(160,110,200,27,[(.05,-.12,1,.65),(-.5,.15,.55,.42)]),
   "berg3":(190,120,215,43,[(-.25,-.1,1,.55),(.35,-.05,.8,.5)])}
L={**{n+w:(lambda n=n,w=w:berg(n+w,*BERG[n],schnee=bool(w))) for n in BERG for w in ("","_w")},
   **{"warte"+w:(lambda w=w:berg("warte"+w,112,78,60,61,[(0,-.05,1,.95)],P=3.4,buchten=.22,wald=16,steil=1.35,rand=60,kuppe=1,schnee=bool(w))) for w in ("","_w")}}
if __name__=="__main__":
    for n in sys.argv[1:] or L:L[n]()
