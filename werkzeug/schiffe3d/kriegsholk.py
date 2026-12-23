# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python kriegsholk.py ../bildbogen/neu/schiff-kriegsholk-0.png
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
tex=tex.astype(float);lum=tex@[.3,.59,.11];tex=lum[...,None]*[1.07,1.01,.92]*.36+tex*.64*[1.04,1.015,.97];tex=np.where((lum<150)[...,None],tex*1.14,tex)
fl=slice(0,int(.14*M));tex[fl]=np.where(mask[fl,:,None],tex[fl],A(src)[fl])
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
def tube(a,b,r,l=1,n=7,patch=(409,626,27,5),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(324,464,5,7))
def box(x,y,z,l,w,h,light=1):
 a=[A([X,Y,z]) for X,Y in rect(x-l/2,y-w/2,l,w)]
 b=[p+[0,0,h] for p in a]
 quad(b,rect(366,534,11,2),.84*light)
 for i in range(4):quad([b[i-1],b[i],a[i],a[i-1]],rect(479,516,13,22),light)
def post(a,h,r=2):
 b=a+[0,0,h];tube(a,b,r,1.08);tube(b,b+[0,0,.4],r,1,7,end=.01);return b
def width(t):return 113*(1-t*t)**.86+max(0,-t)**3*83
def rail(t):return 51+26*t*t+30*max(0,t)**4+32/(1+exp(55*(t+.55)))
def H(t,h,k):
 return A([28+270*t-58*t**5*h,k*width(t)*cos(h*pi/2)**.71,rail(t)*(1-h)-(132-54*t**4)*sin(h*pi/2)])
def shield(p,k,r,i):
 X,Y=[(292,547),(313,551),(334,555),(357,558),(379,561),(404,563),(429,565)][i%7]
 def disc(u,h):
  a=tau*u
  return p+[r*h*cos(a),k*3*(1-h*h),r*h*sin(a)],(X+10*h*cos(a),Y-14*h*sin(a)),1.07
 grid(disc,28,5)
 for j in range(28):tube(disc(j/28,1)[0],disc((j+1)/28,1)[0],.88,1.3,5)
 tube(p,p+[0,k*6,0],3.2,.82,8,end=.38)
for k in [-1,1]:
 def skin(u,v):
  t=2*u-1;h=v**1.25
  x=np.interp(t,[-1,-.5,0,.5,1],[89,185,305,460,586])
  y=np.interp(t,[-1,-.5,0,.5,1],[476,528,562,581,571])
  d=np.interp(t,[-1,-.5,0,.5,1],[562,641,680,704,650])
  return H(t,h,k),(x-34*t**5*h,y+(d-y)*sin(h*pi/2)),1.07
 grid(skin,144,36)
 for i in range(96):
  t=i/48-1;v=(i+1)/48-1
  for h,r in [(0,2.7),(.126,1.5),(.276,1.65),(.44,1.5),(.58,2)]:tube(H(t,h,k),H(v,h,k),r,1.22 if not h else .78)
 for t in [-.82,-.6,-.38,-.146,.089,.323,.63]:
  for j in range(10):tube(H(t,j/19,k),H(t,(j+1)/19,k),2.65,.91)
 for i,t in enumerate(np.linspace(-.54,.92,18)):shield(H(t,0,k)+[0,k*5,-3],k,15.2,i)
 for j,t in enumerate([-.264,-.028,.208]):
  p=H(t,.20,k)
  quad([p+[x,5*k,z] for x,z in [(-9,9),(9,9),(9,-9),(-9,-9)]],rect(346,605,12,13),.71)
  tube(p,p+[0,12*k,0],3,.57,9,end=.78)
  quad([p+[x,k*y,z] for x,y,z in [(-10,4,9),(10,4,9),(10,20,19),(-10,20,19)]],rect(344,597,13,6),1.2)
 for t in np.arange(-.54,.94,.085):
  p=H(t,0,k);tube(p,p*[.976,.93,0]+[0,0,23],1.9)
def trans(u,h):
 p=H(-1,h,1);p[1]*=2*u-1
 return p,(389+u*155,587-u*3+87*h),1
grid(trans,32,36)
for h in [0,.126,.276,.44]:tube(H(-1,h,1),H(-1,h,-1),2.4)
for f in [.17,.39,.63,.85]:
 p=trans(.5,f)[0];tube(p,[-254+32*f,0,p[2]],3.8,.74)
for j in range(7):tube((-207-j*3,0,-79),(-239-j*3,0,58),3.7,.8)
for i in range(26):tube(H(1,i/26,1),H(1,(i+1)/26,1),5)
for j in range(34):
 light=random.uniform(.75,.86)
 def deck(u,v):
  t=1.68*u-.79
  return (28+270*t,width(t)*.98*((j+1.001*v)/17-1),24),(349+u*37,531+u*7+v*5),light
 grid(deck,64,1)
def fort(x,z,L,W,n):
 for i in range(24):box(x,(i-11.5)*W/24,z-6,L,W/24+.01,6,.96)
 for k in [-1,1]:
  for axis in [0,1]:
   length,span=(L,W) if not axis else (W,L)
   def block(t,h,d,w,b,light):
    X,Y,l,r=(t,k*span/2,w,b) if not axis else (k*span/2,t,b,w)
    box(x+X,Y,z+h,l,r,d,light)
   block(0,0,4,length+5,8,1.08);block(0,22,3,length+3,6,.88)
   for j in range(19):
    t=(j-9)*length/19
    h=random.uniform(31,35)
    block(t,0,h,length/19,5,random.uniform(.9,1.14))
    p=A([x+t,k*span/2,z+h]) if not axis else A([x+k*span/2,t,z+h])
    tube(p,p+[0,0,7],length/38,1.13,6,end=.05)
  for i,t in enumerate(np.linspace(-L/2+14,L/2-14,n)):shield(A([x+t,k*(W/2+6),z+16]),k,15,i+2)
fort(-194,175,137,182,5)
fort(187,151,131,153,4)
for x,L,W,b,h in [(-185,119,164,88,83),(185,121,124,62,85)]:
 box(x,0,b,L,W,h,.92)
 for k in [-1,1]:
  for j in range(6):
   X=x+L*(j/5-.5)
   post(A([X,k*W/2,b]),h,2.7)
   if x<0 and j<5:box(X+11,k*(W/2+1),b+h-31,7,3,11,.33)
  for i in range(3):box(x,k*(W/2+1),b+i*h/3,L,4,3,.84)
  for j in range(16):
   X=x+(-1 if x>0 else 1)*(L/2+3*j)
   box(X,k*54,b+h-5-j*(b+h-24)/16,4,22,3)
 box(x-np.sign(x)*L/2,0,b+4,4,23,47,.46)
 for j in range(6):post(A([x+np.sign(x)*L/2,(j/5-.5)*W,b]),h,2.4)
box(280,0,89,72,76,6)
for k in [-1,1]:
 for j in range(4):post(A([252+j*20,k*37,92]),27,3)
 tube((249,k*37,112),(315,k*37,112),3)
for x in [-88,44]:
 box(x,0,24,49,42,6)
 for j in range(8):box(x-21+j*6,0,30,5.8,40,2)
for x,y in [(-66,29),(-84,28),(-76,-34)]:
 for j in range(10):tube((x,y,24+j*2.4),(x,y,26.4+j*2.4),8+1.4*sin(j*pi/10),.54 if j in [1,3,8] else 1,14,(292,525,9,10))
 tube((x,y,48),(x,y,48.2),8,1,14,end=.01)
# Main, fore and mizzen
tops=[]
for n,(x,z,top,first) in enumerate([(-203,175,370,-.93),(-42,24,594,-.54),(191,151,477,.34)]):
 base=A([x,0,z]);peak=A([x,0,top]);hub=peak-[0,0,[38,207,54][n]];tops.append(hub)
 tube(base,peak,7.4 if n==1 else 5.2,1.15,14,(323,468,6,36),.34)
 for h in [z+7,z+20,hub[2]-5,hub[2]+2]:post(A([x,0,h]),3,7 if n==1 else 5)
 for k in [-1,1]:
  for j in range(5):
   t=first+j*.059
   p=H(t,0,k) if n==1 else A([x-59+24*j,k*(93 if n==0 else 79),z+32])
   q=p+(hub-p)*.1
   tube(p,q,1.4,1.2);post(q,4,2.3);line(q,hub,.63)
   if j==0:start=q
  for f in np.arange(.04,.76,.045):tube(start*(1-f)+hub*f,q*(1-f)+hub*f,.4,.87,5,(324,464,4,6))
for z in [383,390,398]:tube((-42,0,z),(-42,0,z+7),17+(z-383)*.32,.93,24,end=1.1)
def flag(u,v):
 return (-39+72*u,6*sin(8*u),586-u*42-v*29*(1-u*.85)+sin(8*u)*4),(321+54*u,42+25*u+21*v*(1-u)),1.04
grid(flag,32,7)
for n in range(4):
 def sail(u,v):
  if n==0:
   X=110+v*(5+117*u)+5*sin(pi*v)
   Y=198+v*(146+25*u-7*sin(pi*u))
   y=12+(X-170)*.14+sin(pi*u)*v*19
  else:
   x,w,y0,dy,l,r,b,d,depth=[(223,201,265,-16,244,414,465,433,148),(263,118,123,3,240,412,232,224,86),(467,132,292,-14,471,591,438,411,106)][n-1]
   X=(x+w*u)*(1-v)+(l+(r-l)*u)*v+sin(v*pi)*(12 if n!=2 else -3)
   Y=(y0+dy*u)*(1-v)+v*(b+(d-b)*u-[9,22,9][n-1]*sin(pi*u))+1.6*v**5*sin(25*u)
   y=10+(.5-u)*depth+sin(pi*u)*sin(v*pi)*(24+1.2*sin(39*u))
  return inv(X,Y,y),(X,Y),1.01
 grid(sail,86,58)
 a=sail(0,0)[0];b=sail(1,1 if n==0 else 0)[0]
 hub=tops[[0,1,1,2][n]] if n!=2 else A([-42,0,537])
 tube(a+.06*(a-b),b+.06*(b-a),3.5 if n==1 else 2.7,1.21,10)
 for j in range(11):
  p=a+(b-a)*j/10
  tube(p,p+.011*(b-a),3.8 if n==1 else 3,.83)
  if j%5==0:line(p,hub,.61)
 p=(a+b)/2;tube(p,[hub[0],0,p[2]],2.8)
 for i,k in enumerate([1,-1]):
  q=sail(i,1)[0]
  dest=[(-240,k*89,210),(73,k*106,54),(-42,k*16,392),(225,k*76,180)][n]
  line(q,dest,.57)
  if n==1:line(sail(i,0)[0],(-172,k*88,204),.61)
tip=A([371,0,209])
tube((257,0,99),tip,6,1.27,12,end=.61)
line(tip,tops[2],.81);line(tip,H(1,.17,1),.7)
for p in [tops[0],tops[2]]:line(p,(-42,0,537),.64)
T=A(T)*.96;U=(A(U)+.5)*M/768-.5;B=A(B)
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
   sheet.save('schiff-kriegsholk-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
