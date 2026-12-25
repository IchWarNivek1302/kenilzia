# Eisberge: python3 eis.py [eis1 …]
import sys;sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__)))
from hoehe import *
import time
def mal(name,H,P,x,y,bx,by,farben,k=.8,kanten=None,unter=None,schaum=1.0,feucht="#5fb9cc",tuer=.5,schat=.40,glanz=None):
    """H Höhenfeld in Einheiten; farben(xx,yy,h,nz,li) gibt Grundfarbe; unter Alpha des türkisen Eises unter Wasser"""
    t0=time.time();ny,nx=H.shape;see=H<=.5;gy,gx=np.gradient(H,1/P);nz=1/np.sqrt(1+gx*gx+gy*gy);N=np.dstack([-gx*nz,-gy*nz,nz]);L=N@LICHT;S=schatten(H,P)
    src,hoch=projiziere(H,P,k);SH=src.shape[0];da=src>=0;h=lese(H,src);nn=lese(nz,src);li=lese(L,src);sh=lese(S,src);land=lese(np.where(see,0.,1.),src);yy=src/P-by;xx=np.broadcast_to(np.arange(nx)/P-bx,src.shape)
    ka=lese(kanten,src) if kanten is not None else np.zeros(src.shape);ao=1-np.clip((weich(H,7*P/2)-H)/22,0,.45);aa=lese(ao,src)
    f=farben(xx,yy,h,nn,li,sh,aa);f=f+(1-f)*(np.clip(ka,0,1)*tuer*(1-.5*sh))[...,None]
    w=np.exp(-h/4.0);f=mix(f,np.broadcast_to(hexf(feucht),f.shape),np.clip(w*.55,0,.55))
    dd=np.where(da,src,0)/P;dz=np.zeros(src.shape)
    for a in (0,1):dz=np.maximum(dz,np.abs(np.diff(dd,axis=a,prepend=np.take(dd,[0],axis=a))))
    k2=np.clip(weich(np.clip((dz-5)/14,0,1),1)*1.5,0,.6);f=mix(f,np.broadcast_to(hexf("#2c6684"),f.shape),k2)
    lm=np.where(see,0.,1.);n1,n2,n3=[weich(lm,q*P/2) for q in (2.6,8,20)];fo=sm(.12,.40,n1+(fbm(x/5,y/5,3,7)-.5)*.30)*(1-lm)*schaum;ss=weich(S*see,P)*schat
    un=unter if unter is not None else np.clip(n2*.5+n3*.5,0,.5)*(1-lm);un=un*(1-lm)*sm(.02,.20,n3)
    al=ss;pm=hexf("#062433")*ss[...,None];
    for a,c in ((un,"#58c4cf"),(fo*.85,"#f2fbfb")):pm=pm*(1-a)[...,None]+hexf(c)*a[...,None]*(1-.4*S)[...,None];al=al*(1-a)+a
    W=np.zeros((SH,nx));Wr=np.zeros((SH,nx,3));W[hoch:]=al[:SH-hoch];Wr[hoch:]=(pm/np.maximum(al,1e-3)[...,None])[:SH-hoch]
    A=np.where(da,sm(.35,.65,land),0);ablage(name,f,A,W,Wr,bx*P,by*P+hoch,P,~see,by*P);print(round(time.time()-t0,1),'s',flush=True)
def eisfarbe(xx,yy,h,nn,li,sh,aa):
    F=lambda s:np.broadcast_to(hexf(s),xx.shape+(3,));t=np.clip(li*1.15,0,1)*(1-.8*sh);n=fbm(xx/14,(yy+h)/14,4,5);n2=fbm(xx/3,(yy+h)/3,3,6)
    f=mix(F("#4f94b8"),F("#a9d4e8"),sm(.0,.42,t));f=mix(f,F("#f7fcff"),sm(.38,.86,t+(n-.5)*.16));f=f*(.95+.10*n2)[...,None]*(.72+.28*aa)[...,None]
    r=sm(.62,.70,fbm(xx/5+h/30,h/26+xx/90,3,9))*.18;return mix(f,F("#6fb4d2"),r*(nn<.8))
def eisberg(name,B,T,spitzen,seed,P=3.0,rand=46):
    """spitzen: (x,y,Höhe,Weite) in Einheiten. Jede Spitze ist ein schräg abgeschlagener Kristall"""
    rnd=np.random.default_rng(seed);nx=int((2*B+2*rand)*P);ny=int((2*T+2*rand)*P);y,x=np.mgrid[0:ny,0:nx]/P;x=x-B-rand;y=y-T-rand
    X=x+(fbm(x/16,y/16,3,seed)-.5)*5;Y=y+(fbm(x/16,y/16,3,seed+3)-.5)*5
    H=np.full(x.shape,-1e9);K=np.zeros(x.shape);U=np.full(x.shape,-1e9)
    for cx,cy,hp,w in spitzen:
        E=[];n=9;o=rnd.random()*6.28
        for j in range(n):
            a=o+j/n*6.283+rnd.normal(0,.16);s=hp/w*(.80+1.05*rnd.random());E.append(hp*(1.0+.42*rnd.random())-s*((X-cx)*np.cos(a)+(Y-cy)*np.sin(a)))
        for j in range(4):
            a=rnd.random()*6.283;s=.25+.55*rnd.random();E.append(hp*(.86+.16*rnd.random())-s*((X-cx)*np.cos(a)+(Y-cy)*np.sin(a)))
        for j in range(5):
            a=o+.4+j/5*6.283;s=hp/w*(.55+.35*rnd.random());E.append(hp*(1.02+.2*rnd.random())-s*((X-cx)*np.cos(a)+(Y-cy)*np.sin(a)))
        E=np.sort(np.stack(E),axis=0);z=E[0];e=np.exp(-((E[1]-E[0])/1.7)**2);K=np.where(z>H,e,K);H=np.maximum(H,z);U=np.maximum(U,z+hp*.50)
    un=np.clip(sm(0,46,U)*.66,0,.66)*(1-.25*sm(.5,.62,fbm(x/12,y/12,3,seed+8)));H=np.maximum(H,0)
    H=np.where(H>0,H+(fbm(x/9,y/9,3,seed+4)-.5)*2.4,0);H=np.maximum(H,0);mal(name,H,P,x,y,B+rand,T+rand,eisfarbe,kanten=K,unter=un)
L={"eis1":lambda:eisberg("eis1",165,105,[(-14,-16,150,74),(56,-2,92,58),(-74,14,74,52),(12,34,44,50)],5),
 "eis2":lambda:eisberg("eis2",125,85,[(6,-10,104,60),(-50,8,62,46),(52,14,44,40)],14),
 "eis3":lambda:eisberg("eis3",88,62,[(-6,-4,56,48),(32,10,36,32)],23),
 "eis4":lambda:eisberg("eis4",52,40,[(0,0,27,31)],31)}
if __name__=="__main__":
    for n in sys.argv[1:] or L:L[n]()
