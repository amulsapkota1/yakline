// Offline, orthographic panorama bake. X is azimuth, H is tangent of elevation.
// A ridged, warped mountain range with directional terrain shadows and slope-dependent snow.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <cstdint>
using namespace std;
struct RGB {
 double r,g,b;
 RGB operator*(double k)const{return {r*k,g*k,b*k};}
 RGB operator+(RGB c)const{return {r+c.r,g+c.g,b+c.b};}
};
double sat(double x){return clamp(x,0.,1.);}
double sm(double x){x=sat(x);return x*x*(3-2*x);}
double mix(double a,double b,double t){return a+t*(b-a);}
RGB lerp(RGB a,RGB b,double t){return a*(1-sat(t))+b*sat(t);}
double hash2(int x,int y){
 uint32_t n=x*1720413743u+y*3712839451u;
 n=(n^(n>>16))*0x7feb352du;n=(n^(n>>15))*0x846ca68bu;return (n^(n>>16))/2147483648.-1;
}
double n(double x,double y){
 int a=floor(x),b=floor(y);double u=sm(x-a),v=sm(y-b);
 return mix(mix(hash2(a,b),hash2(a+1,b),u),mix(hash2(a,b+1),hash2(a+1,b+1),u),v);
}
double f(double x,double y,int k=6,bool ridge=false){
 double out=0,a=.55;
 for(int i=0;i<k;i++){
 double t=n(x,y);out+=a*(ridge?.34-abs(t):t);a*=.524;
 double t2=x*1.69+y*1.19+41.21;y=1.69*y-1.19*x+3.7;x=t2;
 }return out;
}
double relief(double x,double z){
 double peaks[][4]={{-1.11,.06,.24,.87},{-.81,-.02,.18,1.3},{-.63,0,.276,.96},{-.49,-.05,.202,.83},{-.375,.02,.16,.82},{-.217,-.05,.169,.86},{-.107,.03,.186,1.21},{.005,0,.252,.86},{.067,-.024,.259,.97},{.184,0,.166,.82},{.265,.05,.174,1.09},{.426,0,.232,.87},{.53,.08,.244,1.08},{.65,0,.153,.93},{.87,.08,.26,1.04},{1.05,.1,.19,.95},{1.23,.02,.22,.76}};
 double u=x+f(x*10,z*10)*.038,v=z+f(x*9+18,z*9)*.03;
 double h=.098-max(0.,abs(z)-.04)*.62+f(u*9,v*7)*.06;
 for(auto &p:peaks){double dx=abs(u-p[0]),dz=abs(v-p[1]);h=max(h,p[2]-(max(dx,dz)+min(dx,dz)*.38)*p[3]);}
 return h+.084*f(u*13+4,v*10+2,8,true)+.012*f(u*77,v*39,5)+.006*f(u*134,v*55,5,true);
}
constexpr int W=6500,H=2500,D=1710;
constexpr double unit=.0004;
RGB pic[W][H];
double ht[W][D];
RGB sky(double x,double h){
 double a=pow(sat((h-.018)*2.0),.68),dist=hypot(x-.325,h-.187);
 RGB c=lerp({255,199,138},{49,130,163},a);
 c=lerp(c,{19,65,106},sm((h-.27)*2.3));
 double cloud=sm((f(x*4+23,h*15+4,7)+.015+f(x*10,h*64,6)*.26)*2.73);
 double trail=sm((f(x*6+1,h*49+f(x*4,h*11,4)*2,6)-.17)*4);
 c=lerp(c,lerp({255,186,129},{255,230,192},.38+f(x*6,h*43,5)),cloud*.66+trail*.55);
 c=lerp(c,{255,208,136},.87*exp(-dist*4.3));
 c=c+RGB{51,59,34}*(exp(-dist*10)+.82*exp(-dist*31));
 return lerp(c,{255,255,233},sm((.022-dist)*980));
}
int main(){
 #pragma omp parallel for schedule(dynamic,20)
 for(int i=0;i<W;i++){
 double x=(i-W/2)*unit;
 for(int j=0;j<H;j++){double h=j*unit-.31;pic[i][j]=h<.02?RGB{240,177,137}:sky(x,h);}
 for(int k=0;k<D;k++)ht[i][k]=relief(x,(k-710)*unit);
 }
 #pragma omp parallel for schedule(dynamic,10)
 for(int i=2;i<W-2;i++){
 double x=(i-W/2)*unit;
 int top=0;
 for(int k=D-3;k>2;k--){
 double h=ht[i][k],z=(k-710)*unit;
 int jtop=int((h+.31)/unit);
 if(jtop<=top)continue;
 double dx=(ht[i+1][k]-ht[i-1][k])/(2*unit),dz=(ht[i][k+1]-ht[i][k-1])/(2*unit);
 double up=1/sqrt(1+dx*dx+dz*dz);
 double shadow=1;
 for(int r=2;r<850&&i+r<W&&k+r*.32<D-1;r+=max(1,r/24)){
 double m=(ht[i+r][k+int(r*.32)]-h)/(unit*r);
 shadow=min(shadow,sm((.57-m)*7));
 }
 double l=sat((.51-dx-dz*.32)*up*.87);
 double tint=f(x*19+2,z*21,6);
 double snow=sm((h-.126+.09*(up-.5)+tint*.071+.017*f(x*118,z*57,4)+.038*sat(dz*.4))*85);
 double ao=sat(.66+.34*up+.32*tint);
 RGB shade=lerp({38,51,80},{145,178,220},snow)*ao;
 RGB light=lerp({149,90,70},{255,219,174},snow)*(.85+.32*l);
 RGB c=lerp(shade,light,shadow*pow(l,.45)*1.17);
 double haze=.12+sm((.184-h)*6)*.56;
 c=lerp(c,{156,171,192},haze);
 c=lerp(c,{255,202,155},.88*sm((.12-h)*7)+.085);
 c=c+RGB{108,71,40}*exp(-hypot(x-.325,h-.187)*10);
 for(int j=top;j<=jtop&&j<H;j++)if(j>=0)pic[i][j]=c;top=jtop;
 }
 }
 printf("P6\n%d %d\n255\n",W-4,H);
 for(int j=H-1;j>=0;j--)for(int i=2;i<W-2;i++){
 RGB c=pic[i][j];double grain=hash2(i,j)*2;
 for(double v:{c.r,c.g,c.b})putchar(int(clamp(v+grain,0.,255.)));
 }
}
