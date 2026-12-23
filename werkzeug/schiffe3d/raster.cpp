#include <algorithm>
#include <cmath>
using namespace std;
extern "C" void draw(double *p,int n,unsigned char *im,float *z,int N,unsigned char *tex,int M){
for(;n--;p+=16){
auto a=p,b=p+5,c=p+10;
double u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1],D=u*t-v*s;
if(abs(D)<1e-8)continue;
for(int y=max(0,(int)min({a[1],b[1],c[1]}));y<=min(N-1.,max({a[1],b[1],c[1]}));y++)
for(int x=max(0,(int)min({*a,*b,*c}));x<=min(N-1.,max({*a,*b,*c}));x++){
double i=((x-*a)*t-(y-a[1])*s)/D,j=((y-a[1])*u-(x-*a)*v)/D,h=1-i-j;
if(h< -1e-7||i< -1e-7||j< -1e-7)continue;
int k=y*N+x;double d=h*a[2]+i*b[2]+j*c[2];
if(d<=z[k])continue;
z[k]=d;
double X=clamp(h*a[3]+i*b[3]+j*c[3],0.,M-1.001),Y=clamp(h*a[4]+i*b[4]+j*c[4],0.,M-1.001);
int l=X,m=Y; X-=l;Y-=m;
auto q=tex+3*(m*M+l);
for(int r=0;r<3;r++,q++)im[k*3+r]=clamp(p[15]*((1-Y)*((1-X)*q[0]+X*q[3])+Y*((1-X)*q[3*M]+X*q[3*M+3])),0.,255.);
}}}
