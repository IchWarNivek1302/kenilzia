# Linux, Python 3, numpy, scipy, Pillow. From werkzeug/schiffe3d, compile as below.
# OPENBLAS_NUM_THREADS=1 python pirat.py ../bildbogen/neu/schiff-pirat-0.png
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
mask=(g>r*1.05)&(g>b*1.05)
tex=tex[tuple(distance_transform_edt(mask,return_distances=False,return_indices=True))]
# Holz weniger orange: Sattheit senken, der Wimpel bleibt rot
tex=tex.astype(float);lum=tex@[.3,.59,.11];tex=lum[...,None]*[1.07,1.01,.92]*.36+tex*.64*[1.04,1.015,.97];tex=np.where((lum<150)[...,None],tex*1.06,tex)
fl=slice(0,int(.14*M));tex[fl]=np.where(mask[fl,:,None],tex[fl],A(src)[fl])
# Remove baked gun ports under the modeled openings.
for X,Y in [(166,525),(197,540),(231,554),(274,570),(322,580),(380,586)]:
 for j in range(-16,14):
  for i in range(-13,14):
   x,y=round((X+i)*M/768),round((Y+j)*M/768)
   w=min(1.,(14-abs(i))*.42,(15-abs(j+1))*.42)
   tex[y,x]=tex[y,x]*(1-w)+w*tex[round((570+j*.86)*M/768),round((352+i*.59)*M/768)]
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
 x=(u-379+s*y)/c
 return A([x,y,(537+.5*(s*x+c*y)-v)/e])
def floor(u,v,z=0):return inv(u,v,2*c*(v-537+z*e)-s*(u-379))
def tube(a,b,r,l=1,n=7,patch=(354,551,30,6),end=1):
 a=A(a);b=A(b);d=b-a
 u=np.cross(d,[0,0,1] if abs(d[0])+abs(d[1])>.001 else [1,0,0]);u=u*r/np.linalg.norm(u);v=np.cross(u,d)/np.linalg.norm(d)
 for i in range(n+1):
  P=u*cos(i*tau/n)+v*sin(i*tau/n)
  if i:quad([a+L,b+end*L,b+end*P,a+P],rect(*patch),l)
  L=P
def line(a,b,r=.48,l=.62):tube(a,b,r if r<.2 else max(.54,r),.72,8,(376,463,5,11))
def box(x,y,z,l,w,h,light=1):
 a=[A([X,Y,z]) for X,Y in rect(x-l/2,y-w/2,l,w)]
 b=[p+[0,0,h] for p in a]
 quad(b,rect(366,534,11,2),.84*light)
 for i in range(4):quad([b[i-1],b[i],a[i],a[i-1]],rect(479,516,13,22),light)
def post(a,h,r=2):
 b=a+[0,0,h];tube(a,b,r,1.08);tube(b,b+[0,0,.4],r,1,7,end=.01);return b
def width(t):return 96*(1-t*t)**.82+max(0,-t)**3*67
def rail(t):return 38+23*t*t+30*max(0,t)**5+54/(1+exp(42*(t+.57)))
def H(t,h,k):
 return A([-36+221*t-43*t**5*h,k*width(t)*cos(h*pi/2)**.71,rail(t)*(1-h)-(122-54*t**4)*sin(h*pi/2)])
for k in [-1,1]:
 def skin(u,v):
  t=2*u-1;h=v**1.25
  x=np.interp(t,[-1,-.58,-.35,0,.5,.88,1],[118,183,224,292,395,489,534])
  y=np.interp(t,[-1,-.58,-.35,0,.5,.88,1],[428,462,511,528,531,519,535])
  d=np.interp(t,[-1,-.58,-.35,0,.5,.88,1],[536,581,603,629,652,661,575])
  return H(t,h,k),(x-34*t**5*h,y+3+(d-y-6)*sin(h*pi/2)),1
 grid(skin,144,42)
 for i in range(96):
  t=i/48-1;v=(i+1)/48-1
  for h,r in [(0,2.4),(.126,1.9),(.33,1.85),(.44,1.5),(.58,2)]:tube(H(t,h,k),H(v,h,k),r,1.25 if not h else .84)
  tube(H(t,0,k)+[0,0,15],H(v,0,k)+[0,0,15],1.7,1.56)
  if i%4==0:post(H(t,0,k),15,1.65)
 for t in [-.82,-.6,-.38,-.146,.089,.323,.63]:
  for j in range(8):tube(H(t,j/17,k),H(t,(j+1)/17,k),1.85,.89)
 for t in [-.7,-.48,-.26,-.04,.18,.4]:
  p=H(t,.225,k)
  quad([p+[x,5*k,z] for x,z in [(-10,10),(10,10),(10,-10),(-10,-10)]],rect(371,579,14,14),.27)
  tube(p,p+[0,17*k,0],4.2,.88,10,(374,592,7,3),.82)
  tube(p+[0,17*k,0],p+[0,17.4*k,0],2.65,.18,12,end=.01)
  quad([p+[x,k*y,z] for x,y,z in [(-10,4,10),(10,4,10),(10,20,19),(-10,20,19)]],rect(369,570,15,5),1.12)
 for t in np.arange(-.94,.97,.1):
  p=H(t,0,k);tube(p,p*[.97,.94,0]+[0,0,18],1.9)
 # Drooping rope and knotted nets
 for start,end,drop in [(-.93,-.7,39),(.49,.62,34),(.65,.82,27)]:
  def net(u,v):
   return H(start+(end-start)*u,0,k)+[0,k*(5+4*sin(pi*u)),12-(drop*v+13)*sin(pi*u)-v*14]
  for j in range(10):
   for i in range(16):tube(net(i/16,j/9),net((i+1)/16,j/9),.48,1.18,5,(437,525,6,9))
  for j in range(14):tube(net(j/13,0),net(j/13,1),.43,1.14,5,(437,525,6,9))
def trans(u,h):
 p=H(-1,h,1);p[1]*=2*u-1
 return p,(321+u*134,543-u*5+99*h),.99
grid(trans,32,36)
for h in [0,.126,.33,.44]:tube(H(-1,h,1),H(-1,h,-1),2.3)
for f in [.17,.39,.63,.85]:
 p=trans(.5,f)[0];tube(p,[-278+32*f,0,p[2]],3.8,.74)
for j in range(7):tube((-228-j*3,0,-74),(-255-j*3,0,58),3.7,.8)
for i in range(24):tube(H(1,i/24,1),H(1,(i+1)/24,1),4.4)
for start,end,z in [(-.62,.92,18),(-1,-.59,78)]:
 for j in range(32):
  light=random.uniform(.81,.94)
  def deck(u,v):
   t=start+(end-start)*u
   return (-36+221*t,width(t)*.98*((j+v)/16-1),z),(326+u*19,527+u*3+v*2),light
  grid(deck,48,1)
box(-171,0,18,6,151,60,.83);box(-166,0,18,4,23,42,.49)
for k in [-1,1]:
 for j in range(10):box(-166+4*j,58*k,73-j*6,5,20,3)
 for y in [48,68]:tube((-169,k*y,85),(-127,k*y,23),2)
 for z in [87,111]:tube((-257,-67,z),(-257,67,z),2.1,1.28)
 for x in [-252,-175]:post(A([x,63*k,78]),34)
 for x in range(158,254,12):post(A([x,(264-x)*.49*k,65]),14,1.7)
 for z in [65,79]:tube((154,k*54,z),(257,k*5,z),2.3)
 for i in range(9):box(158+11*i,0,60,11,(264-158-11*i)*.98,5)
 for j in range(2):
  def loose(u):return H(.72,0,k)*(1-u)+A([235,18*k,70])*u+[0,k*11*sin(pi*u),-sin(pi*u)*(33+7*j)]
  for i in range(30):line(loose(i/30),loose((i+1)/30),.8)
for x in [-74,41]:
 box(x,0,18,45,38,5)
 for j in range(8):box(x-19+j*5.5,0,23,5.5,37,2)
for x,y,z in [(-66,29,18),(-84,28,18),(-219,-35,78),(-233,-18,78),(103,-24,18),(121,-24,18)]:
 for j in range(10):tube((x,y,z+j*2.4),(x,y,z+2.4+j*2.4),8+1.4*sin(j*pi/10),.54 if j in [1,3,8] else 1,14,(417,546,9,10))
 tube((x,y,z+24),(x,y,z+24.2),8,1,14,end=.01)
# Two square-rigged masts, rear lateen and flying jib
tops=[]
for n,(x,z,top,first) in enumerate([(-163,18,311,-.65),(0,18,541,-.22),(101,18,341,.35)]):
 base=A([x,0,z]);peak=A([x,0,top]);hub=peak-[0,0,[24,197,36][n]];tops.append(hub)
 tube(base,peak,7.3 if n==1 else 5.2,1.15,14,(377,459,5,38),.39)
 for h in [z+7,z+20,hub[2]-5,hub[2]+2]:post(A([x,0,h]),3,7 if n==1 else 5)
 for k in [-1,1]:
  for j in range(4):
   t=first+j*.077
   p=H(t,0,k);q=p+(hub-p)*.12
   tube(p,q,1.6,1.22);post(q,4,2.3);line(q,hub,.63)
   if j==0:start=q
  for f in np.arange(.04,.76,.048):tube(start*(1-f)+hub*f,q*(1-f)+hub*f,.4,.89,5,(324,464,4,6))
for z in [342,352,362]:tube((0,0,z),(0,0,z+2),16+(z-342)*.33,.95,24,end=1.04)
for j in range(12):
 u=j*pi/6;tube((16*cos(u),16*sin(u),343),(23*cos(u),23*sin(u),365),1.5)
def flag(u,v):
 return (4+68*u-24*(1-abs(2*v-1))*u**5,5*sin(7*u),534-u*20-v*17),(386+42*u,74+12*u+11*v),1.04
grid(flag,32,8)
# Sample original cutouts for torn cloth; holes remain open from either side.
def torn(p,uv,l=1):
 x,y=np.mean(uv,axis=0)*M/768
 if not mask[int(y),int(x)]:solid(p,uv,l)
solid=quad
for n in range(5):
 def sail(u,v):
  if n==0:
   X=128+v*(-8+171*u)+9*sin(pi*v)
   Y=193+v*(185+85*u-14*sin(pi*u))
   y=-25+(X-190)*.17+sin(pi*u)*v*18
  elif n==4:
   X=467+v*(46+149*u)+8*sin(pi*v)*(1-u)
   Y=281+v*(179+10*u-7*sin(pi*u))
   y=sin(pi*u)*v*19+5
  else:
   x,w,y0,dy,l,r,b,d,depth=[(160,139,309,-5,176,278,425,441,106),(301,166,306,-4,324,456,474,434,133),(327,111,135,17,312,455,266,260,94)][n-1]
   X=(x+w*u)*(1-v)+(l+(r-l)*u)*v+sin(v*pi)*(12 if n!=3 else 3)
   Y=(y0+dy*u)*(1-v)+v*(b+(d-b)*u-[18,10,16][n-1]*sin(pi*u))+v**5*(2.5*sin(29*u)+1.4*sin(51*u))
   y=12+(.5-u)*depth+sin(pi*u)*sin(v*pi)*(23+1.2*sin(39*u))
  return inv(X,Y,y),(X,Y),1.035
 quad=torn
 grid(sail,124,104)
 quad=solid
 a=sail(0,0)[0];b=sail(1,1 if n in [0,4] else 0)[0]
 hub=[tops[0],tops[0],tops[1],A([0,0,489]),tops[2]][n]
 if n==4:
  line(a,b,.8);line(a,hub,.7);line(sail(0,1)[0],H(.86,0,1),.8);line(b,(377,0,165),.7)
  continue
 tube(a+.05*(a-b),b+.05*(b-a),3.1,1.2,10)
 for j in range(11):
  p=a+(b-a)*j/10
  tube(p,p+.011*(b-a),3.8,.84)
  if j%5==0:line(p,hub,.61)
 p=(a+b)/2;tube(p,[hub[0],0,p[2]],2.6)
 for i,k in enumerate([1,-1]):
  q=sail(i,1)[0]
  dest=[(-240,k*67,111),(-106,k*84,60),(71,k*88,54),(0,k*16,357)][n]
  line(q,dest,.58)
  if n==2:line(sail(i,0)[0],(-172,k*72,111),.57)
tip=A([377,0,165])
tube((135,0,54),tip,5.8,1.22,12,end=.56)
line(tip,tops[2],.72);line(tip,H(1,.17,1),.73)
for p in [tops[0],tops[2]]:line(p,(0,0,489),.64)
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
   sheet.save('schiff-pirat-'+name+'.png')
   overview.paste(sheet.resize((540,540)),((j%2)*540,(j//2)*540))
  overview.save('overview.png')
