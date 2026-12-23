# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python hulk.py ../bildbogen/neu/schiff-hulk-0.png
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
mask=g>np.maximum(r,b)*1.12
tex=tex[tuple(distance_transform_edt(mask,return_distances=False,return_indices=True))]
tex=np.ascontiguousarray(tex)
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
def tube(a,b,r,l=1,n=7,patch=(394,623,30,6),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(453,632,3,2))
# longitudinal stations: centre, beam radius, rail, bilge silhouette, underside centre
stations=A([[112,74,443,542,526],[130,84,451,570,557],[167,96,473,606,588],[214,103,496,626,611],[234,105,501,634,617],[236,105,540,635,618],[269,109,558,646,630],[320,112,577,663,648],[385,112,595,683,666],[447,108,606,698,685],[505,95,613,704,696],[519,89,608,704,697],[528,84,589,704,698],[568,59,581,703,699],[609,32,575,700,699],[638,12,568,658,657],[666,0,558,603,603]])
def station(t):
 i=min(len(stations)-2,int(t));return stations[i]+(stations[i+1]-stations[i])*(t-i)
def hull(t,h,k):
 X,w,V,D,F=station(t);x=(X-360)/c
 R=w*cos(h*pi/2)**.62*(1+.085*sin(pi*h))
 z=(557+s*x*.5+c*w*.5-V)/e
 bottom=(557+s*x*.5-F)/e
 z-=min(22,max(0,z-21))*max(0,1-h*3) if 5<=t<=11 else 0;return A([x+(360-X)*.13*h**3,k*R,z+(bottom-z)*sin(h*pi/2)])
for k in [-1,1]:
 def side(u,h):
  t=u*16;X,w,V,D,F=station(t);p=hull(t,h,k)
  u0=X-s*w+(360-X)*.13*h**3
  if t>=12:
   u0=491+(t-12)*37-24*h**3
   V=np.interp(t,[12,13,14,15,16],[593,590,586,580,573])
   D=np.interp(t,[12,13,14,15,16],[701,700,696,688,620])
  return p,(u0,V+2+(D-V-5)*sin(h*pi/2)),1-.27*h**4
 grid(side,96,36)
 for i in range(96):
  t=i/6;v=t+1/6
  tube(hull(t,0,k),hull(v,0,k),2.1,1.14,8,(398,610,18,4))
  for j in [.18,.43,.65]:
   tube(hull(t,j,k),hull(v,j,k),.83,.74)
  def inner(t,h):
   p=hull(t,0,k);p[1]-=k*2;p[2]=p[2]*(1-h)+h*(62 if t<=4 else (43 if t>=14 else -2))
   return p
  quad([inner(t,0),inner(v,0),inner(v,1),inner(t,1)],rect(453,627,15,12),.85)
 for t in [1,2,3,6,6.6,7.6,8.2,8.8,9.5,12,13,14,15]:
  for j in range(9):tube(hull(t,j/16,k),hull(t,(j+1)/16,k),2.1,.88)
# transom, timber rudder
def trans(u,h):
 p=hull(0,h,1);p[1]*=2*u-1
 return p,(308+u*145,594+u*23+h*68),.8
grid(trans,36,36)
for f in [-.84,-.51,-.22,.22,.51,.84]:
 for j in range(14):
  a,b=[trans(.5+f*.5,h/18)[0] for h in [j,j+1]]
  tube(a,b,1.95,.9)
for h in [.18,.43,.65]:
 p=trans(.5,h)[0]
 tube(p,[-285,0,p[2]],3,.6)
for i in range(16):tube(hull(16,i/16,1),hull(16,(i+1)/16,1),3.1,.84)
for h in [0,.16,.38,.55]:tube(hull(0,h,-1),hull(0,h,1),2.4)
tube((-281,0,-36),(-281,0,64),4)
for i in range(5):tube((-281-i*4,0,-52),(-281-i*4,0,17-i*7),3,.58)
# Continuous plank runs, photographed deck grain
for start,stop,z in [(0,4,62),(4,14,0),(14,16,43)]:
 for j in range(40):
  f=j/20-1
  offset=random.uniform(0,12);light=random.uniform(1.14,1.36)
  def board(u,v):
   X,w,*_=station(start+(stop-start)*u)
   return ((X-360)/c,(f+.05*v)*(max(0,w-1)),z),(449+offset+u*19,627+u*(-1)+v*6),light*(1-.35*abs(f)**6)
  grid(board,(stop-start)*2,1)
  for i in range(start,stop):
   line(board((i-start)/(stop-start),0)[0],board((i+1-start)/(stop-start),0)[0],.13,1.04)
def box(a,L,W,H,top=(270,559,23,6),face=(376,531,11,14),l=1):
 x,y,z=a
 p=[A([X,Y,z]) for X,Y in rect(x-L/2,y-W/2,L,W)]
 q=[v+[0,0,H] for v in p]
 quad(p,rect(*top),.4)
 quad(q,rect(*top),l)
 for i in range(4):quad([q[i-1],q[i],p[i],p[i-1]],rect(*face),l*.91)
def hatch(a):
 x,y,z=a
 box(a,56,39,2,(399,578,22,6))
 for k in [-1,1]:
  box((x+27*k,y,z),3,41,9,face=(391,626,28,5))
  box((x,y+19*k,z),56,3,9,face=(391,626,28,5))
for u,v in [(303,551),(415,583)]:hatch(floor(u,v))
def relief(a,L,W,H,front,side,top,l=1):
 p=[a+[x,y,0] for x,y in rect(-L/2,-W/2,L,W)]
 q=[v+[0,0,H] for v in p]
 quad(q,top,l)
 for i in range(4):
  quad([q[i-1],q[i],p[i],p[i-1]],(side if i%2==0 else front)[::1] if i!=3 else [front[j] for j in [1,0,3,2]],l)
def shadow(a,rx,ry):
 for i in range(24):
  arc=[a+[rx*cos(j*tau/24),ry*sin(j*tau/24),.32] for j in [i,i+1]]
  quad(arc+[a+[0,0,.32]]*2,rect(369,578,5,2),.73)
def crate(a):
 shadow(a,12,10)
 relief(a,15,14,15,[(364,565),(375,568),(375,581),(364,578)],[(375,568),(387,563),(387,575),(375,581)],[(375,560),(386,563),(375,568),(364,565)])
for u,v in [(375,579),(389,570),(345,535),(376,542),(388,545),(232,479),(247,482),(492,569),(504,573)]:
 crate(floor(u,v,62 if u<260 else 0))
def barrel(a):
 shadow(a,10,9)
 def stave(u,v):
  t=(u-.5)*pi
  r=6.6+1.15*sin(v*pi)
  return a+[r*sin(t+.48),r*cos(t+.48),v*20],(327+6.6*sin(t),576-17*v-2*(1-cos(t))),1.05
 grid(stave,28,12)
 for j in range(28):
  p=[];uv=[]
  for t in [j*tau/28,(j+1)*tau/28]:
   p.append(a+[6.6*cos(t),6.6*sin(t),20]);uv.append((327+6*cos(t),557+2.7*sin(t)))
  quad(p+[a+[0,0,20]]*2,uv+[(327,557)]*2,1.12)
 for h in [2,6,15,19]:
  for j in range(20):
   t=j*pi/10;r=6.8+1.15*sin(h*pi/20)
   line(a+[r*cos(t),r*sin(t),h],a+[r*cos(t+pi/10),r*sin(t+pi/10),h],.59,.48)
for u,v in [(314,572),(328,578),(343,581),(326,565),(342,566),(317,529),(330,533),(405,549),(262,538),(275,530),(210,491),(221,486),(305,522),(414,605),(428,608),(292,577)]:
 barrel(floor(u,v,62 if u<240 else 0))
relief(A([-198,0,62]),59,92,36,[(106,446),(150,459),(150,484),(106,464)],[(151,458),(198,440),(198,467),(151,487)],[(149,426),(196,440),(150,458),(105,445)])
for y in [-46,46]:
 tube((-228,y,98),(-168,y,98),1.6)
for x in [-228,-168]:
 tube((x,-46,98),(x,46,98),1.5)
box((-140,0,0),5,205,62,face=(152,462,22,18))
for k in [-1,1]:
 for j in range(10):box((-140+4*j,68*k,59-j*6),6,23,3)
 for y in [57,79]:tube((-140,y*k,63),(-99,y*k,1),2)
# tender
a=floor(460,561)+[0,9,3]
shadow(a-[0,0,3],48,17)
for k in [-1,1]:
 def boat(u,h):
  return a+[(u-.5)*95,k*(4+12*sin(pi*u))*(.76+.24*h),h*(17+5*cos(tau*u))],(425+u*81,554+u*16-h*15-4*cos(tau*u)),1
 grid(boat,32,5)
 for i in range(32):tube(boat(i/32,1)[0],boat((i+1)/32,1)[0],1.2,1.3)
for u in [0,1]:
 quad([a+[(u-.5)*95,y,z] for y,z in [(-4,0),(4,0),(4,22),(-4,22)]],rect(477,554,10,9))
box(a-[0,0,3],79,14,6)
for j in range(-2,3):box(a+[j*15,0,9],5,22-3*abs(j),2)
box((277,0,0),4,63,43,face=(450,625,32,31))
for k in [-1,1]:
 for i in [13,14,15]:
  p=hull(i,0,k);tube(p-[0,0,10],p+[0,0,10],4,1.12)
 for x in [136,154,172]:
  for y in [34,52]:
   p=A([x,y*k,0])
   if k<0 and x<170: continue
   shadow(p,13,12)
   relief(p,17,17,13,[(440,585),(463,590),(463,604),(440,598)],[(463,590),(477,581),(477,594),(463,604)],[(455,577),(476,581),(463,591),(440,585)])
   for off in [-5,5]:
    tube(p+[off,-9,13],p+[off,9,13],.65,.66)
    tube(p+[off,9,13],p+[off,9,0],.65,.66)
for x in [-42,-30,73,86,99]:
 p=A([x,79,0]);box(p,12,16,12,(373,593,10,5),(370,598,9,6))
for x in [-4,6]:
 for y in [-7,7]:tube((x,y,1),(x,y,26),2.6)
for i in [3,8,13,22,30]:tube((0,0,i),(0,0,i+2),8,.78)
for k in [-1,1]:
 for x in [-139,-99]:tube((x,79*k,63 if x==-139 else 0),(x,79*k,82 if x==-139 else 20),1.6)
 tube((-139,79*k,82),(-99,79*k,20),1.4)
 for t in [5,7,9,11,13,14]:
  p=hull(t,0,k);tube(p-[0,k*3,0],(p[0],p[1]-k*3,0),2)
for k in [-1,1]:
 for x in range(-126,220,17):
  y=k*(99-.00053*x*x)
  tube((x,y,0),(x,y,22),1.7,.91)
 for x in [-221,-177]:
  barrel(A([x,k*68,62]))
 for x in [-51,-26,100]:
  p=A([x,k*78,0]);tube(p,p+[0,0,10],4,.8)
for main in [True,False]:
 x=360 if main else 166;top=54 if main else 239;peak=inv(x-8,top,0);base=inv(x,557+(x-360)*.244,0)
 tube(base,peak,6 if main else 4,1,14,(356,477,6,62),.29)
 for v in ([104,170,197,240,502,544] if main else [278,317,446]):
  p=inv(x-8*(557-v)/(557-top),v,0);tube(p,p+[0,0,4],7 if main else 5,.85)
 if main:
  def flag(u,v):return inv(355+34*u,63+15*u+v*(17-10*u)+sin(u*8),3*sin(7*u)),(356+31*u,67+11*u+v*9),1
  grid(flag,22,4)
  tube(inv(360,503,0),inv(553,535,0),3.7,1.1,9,(394,623,30,6),.61)
  line(inv(353,103,0),inv(553,535,0))
  line(inv(553,535,0),floor(520,589),1)
  tube(inv(553,535,0),inv(553,535,0)-[0,0,9],3,.68)
  for off in [-6,6]:
   p=floor(520,589)+[0,off,0];tube(p,p+[0,0,31],3);line(p+[0,0,30],inv(553,535,0))
  for j in range(5):tube(inv(360,503,0)+[j*2,0,0],inv(360,503,0)+[j*2+1,0,0],5,.76)
 bottom=[480,468,457,447,441,436,437] if main else [430,424,417,411,408,405,404]
 def sail(u,v):
  X=(243+220*u+27*v-27*u*v+6*sin(pi*v)) if main else (114+129*u+12*v*(1-u)+3*sin(pi*v))
  Y=(254-17*u if main else 327-19*u)*(1-v)+v*np.interp(6*u,range(7),bottom)+v**6*(1.15*sin(32*u)+.8*cos(17*u))
  depth=(.5-u)*(169 if main else 102)+9+sin(pi*v)*sin(pi*u)*(24+1.6*sin(37*u))
  return inv(X+(6 if main else -19)+(u-.5)*(-6 if main else -10),Y-18*(u-.5),depth),(X,Y),1
 grid(sail,108,66)
 left,right=[sail(i,0)[0] for i in [0,1]]
 tube(left+.07*(left-right),right+.07*(right-left),3.3 if main else 2.3,1.05,10,(324,245,30,4))
 hub=inv(x-6,197 if main else 278,0)
 for i,k in [(0,1),(1,-1)]:
  corner=sail(i,1)[0]
  line(hub,sail(i,0)[0],.72)
  line(corner,hull(12 if main else 5,0,k),.61)
  line(sail(i,0)[0],hull(1,0,k))
  for j in range(6):
   t=(5.9+j*.21 if main else 1.65+j*.24)
   a=hull(t,.125,k);a[1]+=k*4
   b=a+(hub-a)*.105
   tube(a,b,1.5,1.08,7,(248,562,6,17))
   tube(b,b+[0,0,5],2.65,.58)
   line(b,hub,.73)
   if j in [0,5]:
    if not j:first=b
    else:
     for f in np.arange(.025,.85,.032):line(first*(1-f)+hub*f,b*(1-f)+hub*f,.37)
 for u in np.linspace(.03,.97,9):
  p=sail(u,0)[0]
  line(hub,p,.34,1.14)
  tube(p,p+.092*(hub-p),1.28,.97)
 for h in [0,5,9]:
  tube(hub+[0,0,h],hub+[0,0,h+2],8-h*.33,.78)
 for k in [-1,1]:
  line(hub+[0,0,8],hull(13 if main else 3,0,k),.39,1)
  for j in range(5):
   p=hull(5.9+j*.21 if main else 1.65+j*.24,.125,k)
   p[1]+=k*4
   q=p+.105*(hub-p)
   for dx in [-1.6,1.6]:line(p+[dx,k*1.6,0],q+[dx,k*1.6,0],.54,1.22)
   tube(q+[0,0,5],q+[0,0,7],2.2,1.26)

tip=inv(709,537,0)
tube(inv(606,580,0),tip,6,1.15,12,(394,623,30,6),.61)
for p in [inv(353,103,0),inv(355,198,0),hull(16,.49,1)]:line(p,tip,.69)
line(inv(353,103,0),inv(158,278,0),.64)
line(inv(158,278,0),hull(0,0,1))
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
   sheet.save('schiff-hulk-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
