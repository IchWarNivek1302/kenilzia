# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python kaperjolle.py ../bildbogen/neu/schiff-kaperjolle-0.png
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
fl=slice(0,int(.14*M));tex[fl]=A(src)[fl]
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
def tube(a,b,r,l=1,n=7,patch=(508,606,38,7),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(385,452,3,6))
def beam(t):return 90*(1-abs(t)**2.32)**.85+max(0,-t)**5*7
def rail(t):return 29+71*t**4+12*t*t
def shell(t,h,k):
 return A([330*t-50*t**5*h,beam(t)*k*cos(h*pi/2)**.78,rail(t)-(rail(t)+49-36*t**4)*sin(h*pi/2)])
def plank(a,b,w,d,l=1,patch=(319,513,25,5)):
 a,b=A(a),A(b);v=np.cross(b-a,[0,0,1]);v=v*w/np.linalg.norm(v)/2
 p=[a+v,b+v,b-v,a-v];q=[u-[0,0,d] for u in p]
 quad(p,rect(*patch),l);quad(q,rect(*patch),.65*l)
 for j in range(4):quad([p[j-1],p[j],q[j],q[j-1]],rect(502,608,31,5),.85*l)
def post(p,h,r=2.5):
 a=A(p);b=a+[0,0,h];tube(a,b,r,1.23);tube(b,b+[0,0,.4],r,1.45,8,end=.01);return b
for k in [-1,1]:
 for j in range(9):
  def skin(u,v):
   t=2*u-1;h=asin((j+v)/9)*2/pi
   return shell(t,h,k),(503+113*u,594+3.46*j+v*4.4-8*u**3),1.14-.058*j
  grid(skin,120,2)
  for i in range(80):
   t=i/40-1;h=asin(j/9)*2/pi
   tube(shell(t,h,k),shell(t+.025,h,k),[3.1,.65,.58,.55,1.55,.65,.6,.8,1.6][j],1.45 if not j else .78)
 for t in np.arange(-.9,.94,.11):
  for j in range(10):tube(shell(t,j/10,k),shell(t,(j+1)/10,k),2.65,.94)
 for j in range(32):tube(shell(k,j/32,1),shell(k,(j+1)/32,1),6,1.22)
 post(shell(k,0,1),34,6)
for i in range(13):
 x=-315+i*7
 plank((x,-49,110),(x,49,110),7,4,.8+.07*(i%3),(146+i*3,393,16,6))
for y in [-49,49]:
 for x in [-315,-271,-229]:
  post((x,y,110),35)
  tube((x,y,110),(x,beam(x/330)*.009*y,rail(x/330)-9),3.1,1.22)
 tube((-315,y,107),(-229,y,107),3,1.14)
 plank((-315,y,122),(-271,y,122),3,12,1.17,(110,377,22,12))
 tube((-315,y,145),(-229,y,145),2.4,1.5)
tube((-315,-49,145),(-315,49,145),2.4,1.45)
tube((-315,-49,107),(-315,49,107),3.5,1.2)
post((-315,0,110),53,4)
for j in range(60):
 t=j/30-1
 tube(shell(t,1,1),shell(t+1/30,1,1),3,.83)
for x in [-201,-143,-85,-27,31,89,147,204]:
 w=beam(x/330)*.96
 plank((x,-w,17),(x,w,17),16,5,.92,(331,506,17,5))
 post((x,0,-48),62,3)
for k in [-1,1]:
 for n,x in enumerate([-232,-179,-119,-60,1,62,123,181]):
  t=x/330;p=shell(t,0,k)+[0,k*6,1];v=shell(t+.001,0,k)-shell(t-.001,0,k);v[2]=0;v/=np.linalg.norm(v)
  f=A([-v[1]*k,v[0]*k,0]);z=A([0,0,1])
  X,Y,W,H=[(374,568,19,21),(437,580,21,21),(484,584,21,21)][n%3]
  def disc(u,h):
   a=tau*u
   return p+22*h*(cos(a)*v+sin(a)*z)+f*3*(1-h*h),(X+W*h*cos(a),Y-H*h*sin(a)),1.09
  grid(disc,36,9)
  for j in range(36):tube(disc(j/36,1)[0],disc((j+1)/36,1)[0],1.1,1.12,5,(432,582,6,6))
 for x in [-152,-92,-32,28,88]:
  p=shell(x/330,0,k)+[0,0,5];d=A([-67,k*211,-70])
  tube(p-.33*d,p+.73*d,2.4,1.47,9,(512,603,32,5))
  def blade(u,v):
   return p+(.7+.3*u)*d+(v-.5)*A([4,k*3,15])*min(1,.26+u*2),(47+55*(1-u),573-27*(1-u)+v*8),1.24
  grid(blade,10,3)
  tube(p+.7*d,p+d,1.63,1.33,8,(513,605,27,6))
  for side in [0,1]:
   for j in range(10):tube(blade(j/10,side)[0],blade((j+1)/10,side)[0],.85,1.19)
  for off in [-4,4]:post(p+[off,0,-9],13,1.35)
mast=A([0,0,582]);hub=A([0,0,507])
tube((0,0,-49),mast,6.8,1.29,14,(384,436,7,82),.31)
for h in [4,16,44,432,438,497,502,507]:post((0,0,h),3,5 if h>450 else 7)
def flag(u,v):
 return (u*66,6*sin(8*u),574-u*45-v*29*(1-u)+4*sin(7*u)),(388+59*u,62+36*u+25*v*(1-u)),1.1
grid(flag,32,6)
def sail(u,v):
 X=280+214*u+40*v*(1-u)+11*sin(v*pi)
 Y=(206-33*u)*(1-v)+v*np.interp(u,[0,.24,.5,.68,.85,1],[450,432,420,411,406,402])+1.6*sin(26*u)*v**5
 y=(.5-u)*(144-18*v)+11+sin(pi*v)*sin(pi*u)*(27+1.6*sin(45*u))
 x=(X-384+s*y)/c+(u-.5)*27
 return (x,y,(557+.5*(s*x+c*y)-Y)/e),(X,Y),1.015
grid(sail,115,74)
a,b=[A(sail(i,0)[0]) for i in [0,1]]
tube((a+b)*.5,(0,0,((a+b)*.5)[2]),4,1.15)
tube(a+.08*(a-b),b+.08*(b-a),3.7,1.5,10)
for k in [-1,1]:
 for t in [-.46,-.28,-.10]:
  p=shell(t,0,k);line(p,hub,.75)
  tube(p,p+.085*(hub-p),1.75,1.14)
  post(p+.085*(hub-p),5,2.6)
 for i in [int(k<0)]:
  p=A(sail(i,0)[0]);q=A(sail(i,1)[0])
  line(p,hub,.69);line(.78*p+.22*A(sail(1-i,0)[0]),hub,.52);line(q,shell(.4 if i else -.34,0,k),.55)
 line(hub,(-315,k*49,145),.69)
tip=A([379,0,137])
tube((268,0,84),tip,4.7,1.38,9,end=.74)
line(tip,hub,.86);line(tip,shell(1,.57,1),.8)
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
   sheet.save('schiff-kaperjolle-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
