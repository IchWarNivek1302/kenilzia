# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python orlog.py ../bildbogen/neu/schiff-orlog-0.png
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
def tube(a,b,r,l=1,n=7,patch=(411,635,35,7),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(369,490,4,7))
def box(x,y,z,l,w,h,light=1):
 a=[A([X,Y,z]) for X,Y in rect(x-l/2,y-w/2,l,w)]
 b=[p+[0,0,h] for p in a]
 quad(b,rect(401,570,23,6),.82*light)
 for i in range(4):quad([b[i-1],b[i],a[i],a[i-1]],rect(348,141,16,21),light)
def post(a,h,r=2):
 b=a+[0,0,h];tube(a,b,r,1.08);tube(b,b+[0,0,.4],r,1,7,end=.01);return b
def width(t):return 117*(1-t*t)**.86+max(0,-t)**3*85
def rail(t):return 26+22*t*t+62*max(0,t)**6+49/(1+exp(55*(t+.51)))
def H(t,h,k):
 x=19+291*t
 return A([x-59*t**5*h,k*width(t)*cos(h*pi/2)**.68*(1+.04*sin(pi*h)),rail(t)*(1-h)-(132-54*t**4)*sin(h*pi/2)])
for k in [-1,1]:
 def skin(u,v):
  t=u*2-1;h=v**1.25
  x=np.interp(t,[-1,-.55,-.4,0,.5,.84,1],[68,185,225,344,465,578,621])
  y=np.interp(t,[-1,-.55,-.4,0,.5,.84,1],[451,496,554,582,594,579,560])
  d=np.interp(t,[-1,-.55,-.4,0,.5,.84,1],[590,639,651,693,703,713,625])
  if t<-.32:
   x=99+96*(t+1)/.68
   y=512+.4*(x-99)
   d=y+76
  elif t>.45:
   x=447+152*(t-.45)/.55
   y=596-.0008*(x-447)**2
   d=y+97
  return H(t,h,k),(x-15*t**5*h,y+2+(d-y-6)*sin(h*pi/2)),1.035
 for lo,hi in [(0,.34),(.34,.725),(.725,1)]:
  grid(lambda u,v:skin(lo+u*(hi-lo),v),48,42)
 for i in range(120):
  t=i/60-1;v=(i+1)/60-1
  for h,r in [(0,2.7),(.114,1.85),(.25,1.2),(.42,1.5),(.56,2)]:tube(H(t,h,k),H(v,h,k),r,1.24 if h==0 else .8)
  a,b=H(t,0,k),H(v,0,k)
  quad([a,b,H(v,.108,k),H(t,.108,k)],rect(425+i%4*5,599,8,15),1.02)
 for t in np.arange(-.91,.94,.085):
  p=H(t,0,k);tube(p,p*[.97,.94,0],2.2,.95)
 for t in [-.48,-.4,-.32,-.24,.05,.27,.68]:
  for j in range(7):tube(H(t,j/24,k),H(t,(j+1)/24,k),2.35,.96)
 for t in [-.12,.105]:
  p=H(t,.058,k)
  quad([p+[x,3*k,z] for x,z in rect(-7,-6,14,12)],rect(295,590,7,5),.69)
  tube(p,p+[0,k*16,2],3.7,.58,10,end=.76)
 for j,t in enumerate(np.linspace(-.95,-.61,5)):
  p=H(t,0,k)+[0,k*6,-15]
  X,Y=[(91,471),(109,479),(128,486),(147,495),(168,502)][j]
  def disc(u,h):
   a=tau*u
   return p+[12*h*cos(a),k*3*(1-h*h),16*h*sin(a)],(X+9*h*cos(a),Y-14*h*sin(a)),1.02
  grid(disc,32,8)
  for i in range(32):tube(disc(i/32,1)[0],disc((i+1)/32,1)[0],.92,1.25,5)
  tube(p,p+[0,k*6,0],3.6,.7,9,end=.35)
def trans(u,h):
 p=H(-1,h,1);p[1]*=2*u-1
 return p,(110+u*84,525+u*34+76*h),.98
grid(trans,36,36)
for h in [0,.12,.28,.45]:tube(H(-1,h,1),H(-1,h,-1),2.2)
for j in range(8):tube((-243-j*3,0,-69),(-268-j*3,0,57-j*5),3.7,.8)
for h in [.14,.39,.66]:
 p=trans(.5,h)[0];tube(p,[-288+27*h,0,p[2]],3.5,.6)
for i in range(24):tube(H(1,i/24,1),H(1,(i+1)/24,1),4.8)
for j in range(37):
 light=random.uniform(.7,.82)
 def deck(u,v):
  t=1.73*u-.82
  return ((19+291*t)*.983,width(t)*(.972-.21*t**4)*((j+.97*v)/18.5-1),0),(397+u*28,570+u*6+v*5),light
 grid(deck,64,1)
for j in range(28):
 x=-259+j*4.06
 box(x,0,49,4.06,2*width((x-19)/291)-9,7,.89)
box(-151,0,0,6,167,54,.78)
for k in [-1,1]:
 for j in range(10):box(-149+4*j,72*k,54-j*6,6,26,3)
 for y in [59,85]:tube((-151,y*k,60),(-111,y*k,0),2)
 for x in [-262,-155]:
  p=A([x,91*k,54]);post(p,88,4.4)
  tube(p,p+[(-1 if x==-155 else 1)*95,0,86],3.1)
  tube(p,p+[0,-k*82,86],3)
 tube((224,k*64,41),(284,k*63,110),4)
 tube((271,k*37,35),(235,k*62,110),4)
box(-217,0,57,58,98,72,.72)
box(-186,0,57,4,23,46,.42)
# Raised fighting platforms with planked parapets
def castle(x,z,L,W,n):
 for i in range(21):box(x,(i-10)*W/21,z-7,L,W/21-.16,7,.96)
 for k in [-1,1]:
  for axis in [0,1]:
   length,span=(L,W) if axis==0 else (W,L)
   def block(t,h,d,w,b,light):
    X,Y,l,r=(t,k*span/2,w,b) if axis==0 else (k*span/2,t,b,w)
    box(x+X,Y,z+h,l,r,d,light)
   for j in range(n*6):
    block(length*((j+.5)/(n*6)-.5),0,26,length/(n*6)+.02,5,random.uniform(.9,1.19))
   block(0,0,4,length+5,8,.95);block(0,25,2.6,length+5,7,1.16)
   for j in range(n):
    t=(j/(n-1)-.5)*(length-15)
    block(t,26,16,16,6,1.02);block(t,42,2,18,8,1.1);block(t,0,41,2,7,.85)
castle(-224,142,146,181,5)
castle(254,112,123,136,4)
for x,y in [(-59,0),(65,0),(-202,28)]:
 z=142 if x<-150 else 0
 box(x,y,z,53,42,6)
 for j in range(9):box(x-24+j*6,y,z+6,5.75,41,2)
for k in [-1,1]:
 for t in [.42,.59,.72]:
  p=H(t,0,k);post(p,15,3.8)
  line(p+[0,0,13],(209,k*63,117),.9)
 p=H(.68,.08,k)
 for j in range(24):
  def rope(f):return (1-f)*p+f*H(.92,.10,k)+A([0,8*k*sin(pi*f),-21*sin(pi*f)])
  tube(rope(j/24),rope((j+1)/24),1.53,1.3)
 for t in [-.42,-.19,.18,.4]:
  p=H(t,0,k);tube(p,p+[0,-k*31,-p[2]],2)
for x,y in [(-31,20),(-37,-6),(-92,-48)]:
 for j in range(10):tube((x,y,j*2.7),(x,y,(j+1)*2.7),9+1.6*sin(j*pi/10),.57 if j in [1,3,8] else 1,16,(315,548,11,14))
 tube((x,y,27),(x,y,27.2),9,1.1,14,end=.01)
# Mainmast, fighting top and square course
tube((0,0,0),(0,0,602),7.8,1.11,14,(366,466,7,69),.34)
for z in [8,17,45,387,395,428,436,540]:post(A([0,0,z]),3,8 if z<440 else 4)
for j in range(28):
 def basket(u,v):
  a=tau*(j+u)/28
  return ((26+4*v)*cos(a),(26+4*v)*sin(a),447+v*29),(337+(j%8)*5+4*u,165-v*23),1.03
 grid(basket,2,2)
 if j%2==0:post(A(basket(.5,1)[0]),10,1.9)
 for v in [0,.95]:tube(basket(0,v)[0],basket(1,v)[0],1.8,.85)
tube((0,0,446),(0,0,447),26,.87,24,end=.01)
def flag(u,v):
 return (4+65*u,5*sin(7*u),595-u*32-v*(29-17*u)*(1-.9*u**6)+3*sin(8*u)),(366+45*u,46+21*u+20*v*(1-u)),1.05
grid(flag,32,6)
def sail(u,v):
 X=251+223*u+(45-30*u)*v+17*sin(v*pi)
 Y=(229-12*u)*(1-v)+v*np.interp(u,[0,.2,.55,.81,1],[482,469,451,441,437])+1.5*sin(25*u)*v**4
 y=(.5-u)*(149-19*v)+10+sin(pi*v)*sin(pi*u)*(29+1.6*sin(37*u))
 return inv(X,Y,y),(X,Y),.995
grid(sail,115,74)
a,b=[sail(i,0)[0] for i in [0,1]]
tube(a+.062*(a-b),b+.062*(b-a),3.8,1.16,12,(330,217,27,6))
hub=A([0,0,436])
for i in range(13):
 p=a+(b-a)*i/12
 tube(p,p+.009*(b-a),4.6,.84)
 if i%3==0:line(p,hub,.65)
for k in [-1,1]:
 for j in range(4):
  p=H(-.48+j*.08,0,k);q=p+(hub-p)*.107
  tube(p,q,1.96,1.15);post(q,5,2.6);line(q,hub,.71)
  if not j:first=q
 for f in np.arange(.04,.79,.039):tube(first*(1-f)+hub*f,q*(1-f)+hub*f,.46,.88,6,(369,490,4,7))
 u=int(k<0)
 line(sail(u,0)[0],(-151,k*91,180),.63)
 line(sail(u,1)[0],H(.61 if u else -.41,0,k),.62)
 line((0,0,547),(-238,k*85,176),.6)
 for x in [-15,15]:post(A([x,14*k,0]),42,3)
tip=A([383,0,222])
tube((222,0,110),tip,6.6,1.21,12,end=.65)
line(tip,(0,0,547),.77);line(tip,H(1,.25,1),.85)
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
   sheet.save('schiff-orlog-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
