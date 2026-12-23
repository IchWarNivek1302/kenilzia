# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python windlaeufer.py ../bildbogen/neu/schiff-windlaeufer-0.png
# Outputs four sheets and overview.png in the working directory.
# Run from this directory after compiling raster.cpp with g++ -shared -fPIC -O3 raster.cpp -o raster.so
import numpy as np,ctypes as ct,sys,random
from scipy.ndimage import distance_transform_edt
from PIL import Image,ImageFilter
from math import *
random.seed(14)
A=np.array
src=Image.open(sys.argv[1]).convert('RGB')
tex=A(src);M=len(tex)
r,g,b=tex.astype(float).transpose(2,0,1)
mask=g>r*1.01
tex=tex[tuple(distance_transform_edt(mask,return_distances=False,return_indices=True))]
# Holz weniger orange: Sattheit senken, der Wimpel bleibt rot
tex=tex.astype(float);lum=tex@[.3,.59,.11];tex=lum[...,None]*[1.04,1.,.95]*.36+tex*.64*[1.03,1.01,1.];tex=np.where((lum<150)[...,None],tex*1.14,tex)
fl=slice(0,int(.14*M));tex[fl]=np.where(mask[fl,:,None],tex[fl],A(src)[fl])
# Repair photographed spars on the cloth before assigning UVs.
for top,bottom,x1,x2,w in [(293,459,344,349,8),(349,493,537,523,8),(328,425,186,194,6)]:
 for j in range(round(top*M/768),round(bottom*M/768)):
  x=round((x1+(x2-x1)*(j*768/M-top)/(bottom-top))*M/768)
  d=round(w*M/768)
  for i in range(-d,d):
   f=(i+d)/(2*d)
   tex[j,x+i]=(1-f)*tex[j,x+i-2*d]+f*tex[j,x+i+2*d]
tex=np.ascontiguousarray(np.clip(tex,0,255).astype("uint8"))
T=[];U=[];B=[]
def quad(p,uv,l=1):
 for ids in ((0,1,2),(0,2,3)):
  T.append([p[i] for i in ids]);U.append([uv[i] for i in ids]);B.append(l)
def rect(x,y,w,h):return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
def grid(f,n,m):
 a=[[f(i/n,j/m) for j in range(m+1)] for i in range(n+1)]
 for i in range(n):
  for j in range(m):
   p,uv,l=zip(a[i][j],a[i+1][j],a[i+1][j+1],a[i][j+1]);quad(p,uv,sum(l)/4)
s=sin(radians(26));c=cos(radians(26));e=sqrt(.75)
def inv(u,v,y): 
 x=(u-360+s*y)/c
 return A([x,y,(557+.5*(s*x+c*y)-v)/e])
def floor(u,v,z=0):return inv(u,v,2*c*(v-557+z*e)-s*(u-360))
def tube(a,b,r,l=1,n=7,patch=(449,605,33,6),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(451,605,3,4))
def box(x,y,z,l,w,h,light=1):
 a=[A([X,Y,z]) for X,Y in rect(x-l/2,y-w/2,l,w)]
 b=[p+[0,0,h] for p in a]
 quad(b,rect(378,564,29,6),.82*light)
 for i in range(4):quad([b[i-1],b[i],a[i],a[i-1]],rect(453,601,30,11),light)
def post(a,h,r=2):
 b=a+[0,0,h];tube(a,b,r,1.08);tube(b,b+[0,0,.4],r,1,7,end=.01);return b
def width(t):return 80*(1-t*t)**.86+max(0,-t)**3*53
def rail(t):return 18+14*t*t+27*max(0,t)**8+52/(1+exp(45*(t+.56)))
def H(t,h,k):
 x=29+278*t
 return A([x-37*t**5*h,k*width(t)*cos(h*pi/2)**.73,rail(t)*(1-h)-sin(h*pi/2)*(53-22*t**4)])
for k in [-1,1]:
 def side(u,h):
  t=2*u-1
  X=np.interp(t,[-1,-.58,-.45,0,.55,.85,1],[110,191,247,345,483,568,613])
  V=np.interp(t,[-1,-.58,-.45,0,.55,.85,1],[474,518,560,577,594,584,573])
  D=np.interp(t,[-1,-.58,-.45,0,.55,.85,1],[532,584,599,630,651,651,606])
  if -.64<t<-.43: X=285+(t+.64)*246;V=570+(t+.64)*46;D=614+(t+.64)*51
  return H(t,h,k),(X-30*t**5*h,V+3+(D-V-7)*sin(h*pi/2)),1-.17*h
 grid(side,144,36)
 for i in range(96):
  t=i/48-1;v=(i+1)/48-1
  for h,r in [(0,2.4),(.28,1.2),(.56,1.4)]:tube(H(t,h,k),H(v,h,k),r,1.08 if not h else .78)
  p,q=H(t,0,k),H(v,0,k)

 for t in np.arange(-.46,.94,.085):
  p=H(t,0,k);tube(p,p*[.985,.92,0],1.85,.94)
 for t in [-.32,-.265,-.21,-.155,.414]:
  for i in range(8):tube(H(t,i/14,k),H(t,(i+1)/14,k),1.85,.82)
 for t in [-.4,-.08,.24]:
  p=H(t,.115,k)
  quad([p+[x,3*k,z] for x,z in rect(-8,-7,16,14)],rect(322,588,10,9),.61)
  tube(p,p+[0,18*k,2],3.7,.87,10,(324,592,6,4),.84)
  tube(p+[0,18*k,2],p+[0,19*k,2],3.2,.36,10,end=.01)
for j in range(2):
 for k in [-1,1]:
  def lining(u,v):
   t=(-1+.43*u) if j==0 else (-.57+1.57*u)
   p=H(t,0,k);p[1]*=.985-.05*v;p[0]-=v*18*t**5;p[2]+=(max(0,66 if not j else 0)-p[2])*v
   return p,(448+u*52,601+v*13),.79
  grid(lining,72,3)
def stern(u,h):
 p=H(-1,h,1);p[1]*=2*u-1
 return p,(120+u*77,488+u*33+h*53),.97
grid(stern,24,36)
for h in [0,.28,.56]:tube(H(-1,h,1),H(-1,h,-1),2,.95)
for i in range(24):tube(H(1,i/24,1),H(1,(i+1)/24,1),4.6)
post(H(1,0,1),27,6)
for start,end,z in [(-.61,.95,0),(-1,-.57,66)]:
 for j in range(31):
  def deck(u,v):
   t=start+(end-start)*u
   return (29+t*278,width(t)*((j+.995*v)/15.5-1)*(.99 if z else .946),z),(373+u*33,562+u*5+v*4),shade
  shade=random.uniform(.7,.82)
  grid(deck,64,1)
box(-135,0,0,6,121,66,.69)
box(-130,0,0,4,27,42,.35)
for k in [-1,1]:
 for j in range(10):box(-125+j*4,50*k,61-6.75*j,5,21,3)
 for y in [39,61]:
  tube((-130,k*y,69),(-86,k*y,1),2)
  tube((-130,k*y,85),(-86,k*y,17),1.35)
 for j in range(5):
  t=-1+.43*j/4;p=H(t,0,k);p[2]=67
  post(p,33,2)
  if j:
   for h in [15,33]:tube(old+[0,0,h],p+[0,0,h],1.8)
  old=p
for x,w in [(-249,53),(-130,64)]:
 for y in np.linspace(-w,w,7):post(A([x,y,69]),33)
 for h in [84,102]:tube((x,-w,h),(x,w,h),1.8)
for x,y,z in [(57,0,0),(-212,0,66),(-63,0,0)]:
 box(x,y,z,52,39,6)
 for i in range(8):box(x-22+i*6.2,y,z+6,5.9,37,1.2,.98)
 for k in [-1,1]:box(x,y+19*k,z+5,53,2,3)
for x,y,z in [(-28,18,0),(-35,-12,0),(128,-37,0),(146,-33,0),(-222,27,66)]:
 for j in range(10):
  r=8+1.65*sin(pi*j/10)
  tube((x,y,z+j*2.6),(x,y,z+(j+1)*2.6),r,.55 if j in [1,3,8] else 1,15,(316,551,6,12))
 tube((x,y,z+26),(x,y,z+26.2),8,1,15,end=.01)
for x in [91,109,127]:box(x,-45,0,17,17,15)
# Lateen yards and cloth. Each row gives the three corners in the source photograph.
for n,(foot,top,peak,tack,clew) in enumerate([
 ((198,470),(178,249),(100,214),(240,439),(106,417)),
 ((350,556),(343,102),(204,111),(478,498),(226,461)),
 ((516,575),(548,254),(430,195),(646,522),(431,496))]):
 base=inv(*foot,0);base[2]=[66,0,0][n]
 tip=inv(*top,0);hub=.85*tip+.15*base
 tube(base,tip,6.3,1.13,14,(453,603,4,12),.34)
 for t in [.015,.056,.84,.852,.87]:post(base+(tip-base)*t,3,7 if t<.1 else 5)
 def sail(u,v):
  X,Y=(1-v)*A(peak)+v*((1-u)*A(clew)+u*A(tack))
  X+=sin(pi*v)*(6 if n!=1 else 9)*(1-u)
  Y-=sin(u*pi)*v*(8 if n!=1 else 13)
  if n==0:X=min(X,226)
  y=18+(X-foot[0])*.13+sin(pi*u)*sin(v*pi*.88)*30
  return inv(X,Y,y),(X,Y),1.01
 grid(sail,76,88)
 a=sail(0,0)[0];b=sail(1,1)[0];d=sail(0,1)[0]
 tube(a+.05*(a-b),b+.05*(b-a),3,1.18,10,(446,602,27,7))
 for t in np.arange(.08,.99,.094):
  p=a+(b-a)*t;tube(p,p+.008*(b-a),3.7,.78)
 cross=a+(b-a)*((base[0]-a[0])/(b[0]-a[0]))
 tube(cross,[base[0],0,cross[2]],3.2)
 line(hub,a+.24*(b-a),.62);line(hub,cross,.75)
 for k in [-1,1]:
  for j in range(4):
   t=[-.93,-.33,.24][n]+j*.052
   p=H(t,0,k);q=p+(hub-p)*.1
   tube(p,q,1.35,1.08);post(q,4,2.2);line(q,hub,.57)
   if j==0:first=q
  for f in np.arange(.035,.76,.045):tube(first*(1-f)+hub*f,q*(1-f)+hub*f,.31,.8,5,(451,605,3,4))
  line(d,H([-.97,-.59,.08][n],0,k),.55)
  line(b,H([-.42,.51,1][n],0,k),.57)
 if n==1:
  post(tip,6,1.8)
  def flag(u,v):
   return tip+[65*u,4*sin(8*u),-7-43*u-v*29*(1-u)+sin(9*u)*3],(348+47*u,112+26*u+19*v*(1-u)),1.02
  grid(flag,32,8)
 if n:line(last,hub,.6)
 last=hub
nose=A([385,0,112])
tube((260,0,41),nose,5,1.1,10,end=.64)
line(nose,last,.8);line(nose,H(1,.54,1),.7)
T=A(T);U=(A(U)+.5)*M/768-.5;B=A(B)
norm=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);norm/=np.maximum(1e-10,np.linalg.norm(norm,axis=1)[:,None])
lib=ct.CDLL('./raster.so')
def render(angle,size):
 N=size*3
 a=radians(angle);c=cos(a);s=sin(a)
 R=A([[c,s*.5,s*e],[-s,c*.5,c*e],[0,-e,.5]])
 P=(T-[0,0,200])@R;P[:,:,:2]=(P[:,:,:2]*.94+384)*(N/768)
 assert P[:,:,:2].min()>10 and P[:,:,:2].max()<N-10
 L=norm@R;L*=np.where(L[:,2:]<0,-1,1)
 data=np.ascontiguousarray(np.column_stack((np.concatenate((P,U),axis=2).reshape(-1,15),B*(.92+.20*np.maximum(0,L@[-.43,-.69,.58])))))
 im=np.zeros((N,N,3),np.uint8);im[:,:,1]=255;z=np.full((N,N),-999,np.float32)
 lib.draw(ct.c_void_p(data.ctypes.data),len(T),ct.c_void_p(im.ctypes.data),ct.c_void_p(z.ctypes.data),N,ct.c_void_p(tex.ctypes.data),M)
 # screen-space contact occlusion
 ao=np.zeros_like(z)
 for dy,dx in [(0,1),(1,0),(-1,0),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)]:
  for radius in [1,3,6]:
   d=np.roll(z,(dy*radius*N//768,dx*radius*N//768),(0,1))-z
   ao+=((d>1.3*radius)&(d<48))*.025
 im=(im*(1-ao[:,:,None])).astype('uint8')
 return Image.fromarray(im).resize((size,size),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.26)).filter(ImageFilter.UnsharpMask(1.1,26,3))
if __name__=='__main__':
 from multiprocessing import Pool
 def frame(a):return render(a,768)
 with Pool(3) as pool:
  overview=Image.new('RGB',(1080,1080))
  for j,(name,start,step) in enumerate([('1',0,5),('2',45,5),('h1',-5,-5),('h2',-50,-5)]):
   sheet=Image.new('RGB',(2304,2304))
   for i,im in enumerate(pool.map(frame,[start+i*step for i in range(9)])):
    sheet.paste(im,(768*(i%3),768*(i//3)))
   sheet.save('schiff-windlaeufer-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
