# Höhenfeld zu gemaltem Bild (schräg von oben, wie das Gefecht: Grundriss unverzerrt, Höhe nach oben). Gemeinsames Werkzeug für berg.py und eis.py.
# Braucht numpy und Pillow. Die Bilder landen in img/gefecht, die Uferlinien in umriss.json, umriss.py überträgt sie in js/schauplatz.js
import numpy as np, json, os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));IMG=os.path.join(D,"../../img/gefecht")
FEIN=2.0 # Bildpunkte je Einheit im fertigen Bild, der Wasserteil hat halb so viele
def _h(ix,iy,seed):
    n=(ix.astype(np.int64)*374761393+iy.astype(np.int64)*668265263+seed*1442695041)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffffff)/16777215.0
def rausch(x,y,seed=1):
    ix=np.floor(x).astype(np.int64);iy=np.floor(y).astype(np.int64);u=x-ix;v=y-iy
    u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10)
    a=_h(ix,iy,seed);b=_h(ix+1,iy,seed);c=_h(ix,iy+1,seed);d=_h(ix+1,iy+1,seed)
    return (a+(b-a)*u)+((c+(d-c)*u)-(a+(b-a)*u))*v
def fbm(x,y,o=5,seed=1,g=.5):
    s=0;k=1;f=1;w=0
    for i in range(o):
        s=s+k*rausch(x*f+i*13.7,y*f+i*7.3,seed+i);w+=k;k*=g;f*=2.03
    return s/w
def grat(x,y,o=6,seed=1,g=.52):
    s=0;k=1;f=1;w=0;v=1
    for i in range(o):
        n=1-np.abs(2*rausch(x*f+i*9.1,y*f+i*4.7,seed+i)-1);n=n*n;s=s+k*n*v;w+=k;v=np.clip(n*1.5,0,1);k*=g;f*=2.07
    return s/w
def weich(a,r):
    r=max(1,int(round(r)))
    for ax in (0,1):
        for _ in range(3):
            p=np.pad(a,[(r+1,r) if i==ax else (0,0) for i in (0,1)],mode="edge");c=np.cumsum(p,axis=ax)
            n=a.shape[ax];hi=np.take(c,np.arange(2*r+1,2*r+1+n),axis=ax);lo=np.take(c,np.arange(0,n),axis=ax);a=(hi-lo)/(2*r+1)
    return a
def sm(a,b,t):
    t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*t[...,None]
def hexf(s):return np.array([int(s[i:i+2],16) for i in (1,3,5)],float)/255
LICHT=np.array([-.74,.30,.60]);LICHT/=np.linalg.norm(LICHT)
def schatten(H,P,schritte=150,s=2):
    """Schlagschatten, H in Welteinheiten, P Pixel je Einheit"""
    q=H[::s,::s];ny,nx=q.shape;out=np.zeros_like(q);lx,ly,lz=LICHT;hl=np.hypot(lx,ly);dx,dy=lx/hl,ly/hl;st=lz/hl;m=q.max()
    yy,xx=np.mgrid[0:ny,0:nx]
    for i in range(1,schritte):
        d=i*1.6;X=np.rint(xx+dx*d).astype(int);Y=np.rint(yy+dy*d).astype(int);ok=(X>=0)&(X<nx)&(Y>=0)&(Y<ny);steig=d*s/P*st
        if steig>m:break
        z=np.where(ok,q[np.clip(Y,0,ny-1),np.clip(X,0,nx-1)],0);out=np.maximum(out,np.clip((z-q-steig)/3.0,0,1))
    out=weich(out,1.5);return np.array(Image.fromarray((out*255).astype(np.uint8)).resize((H.shape[1],H.shape[0]),Image.BICUBIC))/255
def projiziere(H,P,k):
    """je Bildpunkt die Zeile (Kommazahl) im Höhenfeld, die dort zu sehen ist"""
    ny,nx=H.shape;hoch=int(np.ceil(H.max()*k*P))+4;SH=ny+hoch;src=np.full((SH,nx),-1.0);Y=np.arange(ny)[:,None]+hoch-H*k*P;m=np.full(nx,SH,float);xi=np.arange(nx)
    for y in range(ny-1,-1,-1):
        yn=Y[y];mask=yn<m
        if not mask.any():continue
        top=np.maximum(0,np.ceil(yn)).astype(int);bot=np.minimum(SH,np.ceil(m)).astype(int);n=np.where(mask,bot-top,0);mx=int(n.max())
        prev=Y[y+1] if y+1<ny else yn+1
        for d in range(mx):
            r=top+d;ok=(d<n);rr=r[ok];xx=xi[ok];den=np.maximum(prev[ok]-yn[ok],1e-6);src[rr,xx]=y+np.clip((rr-yn[ok])/den,0,1)
        m=np.where(mask,yn,m)
    return src,hoch
def lese(A,src):
    ny=A.shape[0];y0=np.clip(np.floor(src).astype(int),0,ny-1);y1=np.minimum(y0+1,ny-1);t=np.clip(src-y0,0,1);x=np.broadcast_to(np.arange(A.shape[1]),src.shape)
    a=A[y0,x];b=A[y1,x];return a+(b-a)*(t if A.ndim==2 else t[...,None])
def rausch_d(x,y,seed=1):
    """Rauschen mit Ableitung"""
    ix=np.floor(x).astype(np.int64);iy=np.floor(y).astype(np.int64);u=x-ix;v=y-iy
    U=u*u*u*(u*(u*6-15)+10);V=v*v*v*(v*(v*6-15)+10);dU=30*u*u*(u*(u-2)+1);dV=30*v*v*(v*(v-2)+1)
    a=_h(ix,iy,seed);b=_h(ix+1,iy,seed);c=_h(ix,iy+1,seed);d=_h(ix+1,iy+1,seed);k=a-b-c+d
    return a+(b-a)*U+(c-a)*V+k*U*V,dU*(b-a+k*V),dV*(c-a+k*U)
def gebirge(x,y,o=7,seed=1,daempf=1.0):
    """Verwittertes Gebirge: steile Stellen bekommen weniger Kleinkram, so entstehen Grate und glatte Täler"""
    s=np.zeros_like(x);b=1.0;dx=np.zeros_like(x);dy=np.zeros_like(x);w=0
    for i in range(o):
        n,p,q=rausch_d(x+i*19.3,y+i*7.9,seed+i);dx+=p*b;dy+=q*b;s+=b*n/(1+daempf*(dx*dx+dy*dy));w+=b;b*=.5;x,y=(1.6*x-1.2*y)*1.01,(1.2*x+1.6*y)*1.01
    return s/w
def baeume(im,ba,P,x0,y0,arten,b=27,rnd=None):
    """Bäume aus dem Spiel auf den Hang setzen, hinten zuerst. ba: x, y, Höhe im Bild"""
    rnd=rnd or np.random.default_rng(3);B={n:Image.open(os.path.join(D,f"../../img/stadt/baum/{n}.webp")).convert("RGBA") for n in set(arten)};C={}
    for x,y,h in sorted(ba,key=lambda q:q[1]):
        n=arten[rnd.integers(0,len(arten))];w=int(b*P*(.8+.4*rnd.random()));w-=w%4
        if (n,w) not in C:t=B[n];C[n,w]=t.resize((w,round(w*t.height/t.width)),Image.LANCZOS)
        t=C[n,w];im.alpha_composite(t,(max(0,round(x0+x*P-t.width/2)),max(0,round(y0+(y-h)*P-t.height*.93))))
    return im

def klein(im,w,h):
    """Verkleinern mit vormultipliziertem Alpha, sonst bekommen die Ränder dunkle Säume"""
    a=np.asarray(im.convert("RGBA")).astype(np.float32)/255;a[...,:3]*=a[...,3:];k=[Image.fromarray(a[...,i]).resize((w,h),Image.LANCZOS) for i in range(4)];q=np.dstack([np.asarray(c) for c in k]);al=np.clip(q[...,3:],0,1)
    q=np.dstack([np.clip(q[...,:3]/np.maximum(al,1e-3),0,1),al]);return Image.fromarray((q*255+.5).astype(np.uint8),"RGBA")
def umriss(land,P,x0,y0,n=24):
    """Uferlinie um den Fußpunkt: größter Abstand mit Land je Richtung, n Richtungen ab Osten im Uhrzeigersinn (wie isleR in battle.js)"""
    ny,nx=land.shape;out=[];m=int(np.hypot(nx,ny));r=np.arange(m)
    for i in range(n):
        b=[]
        for f in (-.12,-.04,.04,.12):
            a=(i/n)*2*np.pi+f;X=np.rint(x0+np.cos(a)*r).astype(int);Y=np.rint(y0+np.sin(a)*r).astype(int);ok=(X>=0)&(X<nx)&(Y>=0)&(Y<ny);l=np.zeros(m,bool);l[ok]=land[Y[ok],X[ok]];b.append(r[l].max() if l.any() else 0)
        out.append(round(float(np.mean(b))/P,1))
    return out
def ablage(name,farbe,A,W,Wr,x0,y0,P,land=None,y0b=None,nachher=None,guete=82):
    """Land nach name.webp, Wasser (Schatten, Schaum, Flachwasser) nach name_u.webp. x0, y0: Fußpunkt im Bild, y0b: Fußpunkt im Grundriss land"""
    os.makedirs(IMG,exist_ok=True);B=lambda rgb,al:Image.fromarray((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8),"RGBA")
    im=B(farbe,A);im=nachher(im) if nachher else im;w,h=im.width/P,im.height/P
    klein(im,round(w*FEIN),round(h*FEIN)).save(f"{IMG}/{name}.webp",quality=guete,method=6,alpha_quality=90)
    # Der Wasserteil sieht im Winter gleich aus, darum gibt es ihn nur einmal
    if not name.endswith("_w"):klein(B(Wr,W),round(w*FEIN/2),round(h*FEIN/2)).save(f"{IMG}/{name}_u.webp",quality=guete,method=6,alpha_quality=85)
    p=f"{D}/umriss.json"
    import fcntl
    with open(p+".sperre","w") as sp: # mehrere Bilder dürfen nebeneinander rechnen
        fcntl.flock(sp,fcntl.LOCK_EX);M=json.load(open(p)) if os.path.exists(p) else {}
        M[name]={"w":round(w,1),"h":round(h,1),"fx":round(x0/im.width,4),"fy":round(y0/im.height,4),"sh":umriss(land,P,x0,y0b) if land is not None else []};json.dump(M,open(p,"w"),indent=0)
    os.path.exists(p+".sperre") and os.remove(p+".sperre")
    print(name,im.size,os.path.getsize(f"{IMG}/{name}.webp")//1024,"KB",flush=True)
