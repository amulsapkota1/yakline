import * as T from 'three';
import {COURSE} from './course.js';
import {vec,group,PI,tau,sin,cos,abs,sqrt,min,max,rng} from './shape.js';
import panorama from '../assets/dawn.webp';
export const GAP=3.12, LANE=1.52, END=48*GAP;
export const road=x=>.052*x-1.55*sin(x*.048)-.66*sin(x*.121);
export const height=d=>.037*d-1.14*sin(.052*d)-.29*sin(d*.087);
export const pitch=d=>Math.atan((height(d+.2)-height(d-.2))/.4);
export const point=(d,x=0,h=0)=>vec(road(d)+x,height(d)+h,-d);
const palette=new Map();
const color=c=>{if(!palette.has(c))palette.set(c,new T.Color(c));return palette.get(c)};
const per=[1,.69,.53,.79,.61,.43];
// World-space pigment and height haze. A small, periodic noise tile breaks up the cliff faces.
let grain;
function painted(kind){
 if(!grain){
  const R=rng(254), noise=new Uint8Array(256*256);
  for(let j=0;j<noise.length;j++)noise[j]=R()*255;
  grain=new T.DataTexture(noise,256,256,T.RedFormat);
  grain.magFilter=grain.minFilter=T.LinearFilter;grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.needsUpdate=true
 }
 return new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{noise:{value:grain}},defines:{[kind]:1},
 vertexShader:`varying vec3 ink,world;
 void main(){
 vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;
 ink=color;
 gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`uniform sampler2D noise;
 varying vec3 world,ink;
 void main(){
 vec3 c=ink;
 float d=distance(cameraPosition,world);
 float above=world.y-cameraPosition.y;
 #ifdef VALLEY
 vec2 uv=vec2(world.x*.9+world.z*.64-world.y*.25,world.y+world.x*.31-world.z*.04);
 float f=texture2D(noise,uv*.0021).r*.52+texture2D(noise,uv*.0067).r*.29+texture2D(noise,uv*.029).r*.19;
 float sun=smoothstep(.34,.82,f+above*.012);
 c*=mix(vec3(.34,.56,.71),vec3(1.52,1.28,.99),sun)*(.44+1.07*f);
 float fog=1.-exp(-d*d*.000113-d*.0018+min(above+5.,0.)*.036);
 vec3 mist=mix(vec3(.077,.185,.22),vec3(.52,.52,.54),smoothstep(-29.,5.,above));
 float sunny=exp(-abs(world.x-cameraPosition.x-d*.35)*.052);
 c=mix(c,mist+vec3(.22,.092,.013)*sunny,fog);
 #else
 float f=texture2D(noise,world.xz*vec2(.009,.107)).r;
 float light=texture2D(noise,world.xz*.0013).r;
 c*=mix(vec3(.48,.61,.81),vec3(1.25,1.19,1.03),smoothstep(.15,.74,light))*(.82+.38*f);
 c=mix(c,vec3(.51,.44,.35),1.-exp(-d*d*.000205));
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
}
export const terrainInk=painted('VALLEY'),woodInk=painted('BRIDGE');
export class Paint {
 constructor(){this.p=[];this.c=[];this.i=[]}
 pt(v,c,k){
  const l=color(c);
  this.p.push(v.x,v.y,v.z);this.c.push(l.r*k,l.g*k,l.b*k);
 }
 tri(a,b,c,t,k=1){
  const i=this.p.length/3;this.pt(a,t,k);this.pt(b,t,k);this.pt(c,t,k);this.i.push(i,i+1,i+2)
 }
 quad(a,b,c,d,t,k=1){
  const i=this.p.length/3;this.pt(a,t,k);this.pt(b,t,k);this.pt(c,t,k);this.pt(d,t,k);this.i.push(i,i+1,i+2,i,i+2,i+3)
 }
 cube(x,y,z,w,h,d,c,m=1){
  const v=[];for(let i=0;i<8;i++)v.push(vec(x+(i&1?w:-w)*.5,y+(i&2?h:-h)*.5,z+(i&4?d:-d)*.5));
  let f=0;for(const [a,b,c0,d0] of [[2,3,7,6],[0,1,3,2],[4,6,7,5],[1,5,7,3],[0,4,6,2],[0,1,5,4]])this.quad(v[a],v[b],v[c0],v[d0],c,m*per[f++])
 }
 beam(a,b,w,c,k=1){
  const u=b.clone().sub(a).normalize(),n=vec().crossVectors(u,abs(u.y)>.93?vec(0,0,1):vec(0,1,0)).normalize();
  const m=vec().crossVectors(u,n);n.multiplyScalar(w);m.multiplyScalar(w);
  const v=[n,m,n.clone().negate(),m.clone().negate()];
  for(let i=0;i<4;i++){const r=v[i],s=v[(i+1)%4];this.quad(a.clone().add(r),b.clone().add(r),b.clone().add(s),a.clone().add(s),c,k*(.75+(.16/w)*(r.y+s.y)))}
 }
 finish(parent,material){
  const g=new T.BufferGeometry();g.setIndex(this.i);g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
  const m=new T.Mesh(g,material||new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));parent.add(m);return m
 }
}
function sky(parent){
 const tex=new T.TextureLoader().load(panorama);tex.colorSpace=T.SRGBColorSpace;
 const dom=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{pan:{value:tex}},depthWrite:false,depthTest:false,
 vertexShader:`varying vec3 ray;void main(){
 ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
 gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:`uniform sampler2D pan;varying vec3 ray;
 void main(){vec3 r=normalize(ray);float x=atan(r.x,-r.z);float y=r.y/length(r.xz);
 gl_FragColor=texture2D(pan,vec2(.5+(x*.84+.025)/2.6,.31+(y+.017)*.94));
 #include <colorspace_fragment>
 }`}));
 dom.frustumCulled=false;dom.renderOrder=-100;parent.add(dom)
}
export function pine(p,x,y,z,h,R,far=false){
 let tone=[0x204445,0x183838,0x34504a,0x365247,0x2c5150][Math.floor(R()*5)];
 if(!far){
  const random=rng(Math.floor((x+z)*542+100)),tint=[0x183634,0x234539,0x486140,0x8f8540];
  for(let i=0;i<56;i++){
   const a=i/56,u=i*2.4,r=h*(.18-.13*a)*(.85+random()*.41),y0=y+h*(.2+a*.73),b=x+h*.03*a;
   const tip=vec(b+cos(u)*r,y0-r*.32,z+sin(u)*r),spine=vec(b,y0+r*.6,z);
   p.tri(spine,tip,vec(b+cos(u+.44)*r*.62,y0-r*.17,z+sin(u+.44)*r*.62),tint[(cos(u)>.4?2:0)+(random()>.78?1:0)],.57+.66*random())
  }
 }
 if(!far)p.beam(vec(x,y-.2,z),vec(x+.03*h,y+.84*h,z),h*.023,0x553122);
 const cnt=far?3:7;
 for(let l=0;l<cnt;l++){
  const a=l/cnt,r=h*(.174-a*.118)*(.7+.48*R()),b=y+h*(.17+a*.73),t=vec(x+.03*a*h,min(y+h,b+h*(far?.52:.34)),z);
  let last;const seg=far?4:9;
  for(let j=0;j<=seg;j++){
   const ang=(j+l*.354)/seg*tau,rr=r*(.75+.41*R());
   const q=vec(x+.027*a*h+cos(ang)*rr,b+R()*r*.54,z+sin(ang)*rr);
   if(last)p.tri(last,q,t,tone,(.6+.38*a)*(.58+max(0,cos(ang-.33))*1.56+R()*.28));
   last=q
  }
 }
}
export function lodge(p,x,y,z,h,R,style=0){
 const w=h*(.91+R()*.64),d=.86*h;
 p.cube(x,y+h*.42,z,w,1.2*h,d,style?0xe8c38c:0xce9768);
 p.cube(x,y+h*.86,z,w*1.05,h*.14,d*1.04,0x743a24);
 for(let l of [.25,.676])for(let k=-1;k<=1;k++)p.cube(x+w*k*.304,y+l*h,z+d*.508,w*.143,.24*h,.054,0x382636);
 for(let k=-1;k<=1;k++){
  const xx=x+k*w*.304;
  for(const l of [.25,.676]){
   p.cube(xx,y+l*h,z+d*.526,.012*w,.24*h,.03,0x96502b);
   for(const l2 of [-1,1])p.cube(xx,y+(l+.119*l2)*h,z+d*.536,.196*w,.025*h,.12,0x783f29)
  }
 }
 for(const s of [-1,1])p.cube(x+w*.47*s,y+.42*h,z+d*.51,.035*w,.86*h,.09,0x9b492a);
 p.cube(x,y+h*.473,z+d*.512,w,.052*h,.126,0x713528);
 p.cube(x,y+h*.935,z,w*1.18,.03*h,d*1.16,0xe19656);
 for(let k of [-1,1])p.cube(x+k*w*.505,y+.672*h,z,.07,h*.21,d*.45,0x552b21);
 for(let l=0;l<=(style?1:0);l++){
  const v=y+h*(.97+l*.39),a=w*(.64-l*.25),b=d*(.67-l*.25);
  if(l)p.cube(x,v-.15*h,z,a*1.55,.36*h,b*1.36,0xb46132);
  const f=vec(x-a,v,z+b),g=vec(x+a,v,z+b),j=vec(x-a,v,z-b),k=vec(x+a,v,z-b),m=vec(x-a*.55,v+.26*h,z),n=vec(x+a*.55,v+.26*h,z);
  p.quad(f,m,n,g,0x613739);p.quad(j,m,n,k,0x794341);p.tri(f,j,m,0x352838);p.tri(g,k,n,0x924338);p.beam(m,n,.041*h,0xc47b47)
 }
 if(style)p.beam(vec(x,y+1.62*h,z),vec(x,y+1.92*h,z),.04*h,0xf8ac3d)
}
export function valley(scene){
 sky(scene);
 const R=rng(4219),layers=[];
 // High ridgelines move at only a fraction of bridge speed.
 for(let l=0;l<4;l++){
  const p=new Paint(),c=[0xa59193,0x72758b,0x495e74,0x375563][l],z=-262+l*32;
  let prev;
  for(let i=-365;i<=365;i++){
   const t=i/9,drift=sin(t*.51+l)*4.2+sin(t*1.35+l*4)*1.4;
   const y=11-6*l+min(23,abs(t)*1.15)+drift+(COURSE.heights[(i+384+l*8)%96]-23)*.18+R()*.65;
   const a=vec(i,y,z+17*sin(i*.076+l)),b=vec(i+6,-17-l*5,z-6),e=vec(i,-165,z);
   if(prev){
    const lum=.86+R()*.075+.16*cos(i*.076+l);
    p.quad(prev[0],a,b,prev[1],c,lum);p.quad(prev[1],b,e,prev[2],c,.85);
   }
   prev=[a,b,e]
  }
  const m=p.finish(scene);m.material.fog=false;layers.push(m)
 }
 // Gorge walls, farm terraces and pine forests.
 for(const sign of [-1,1])for(let section=-1;section<6;section++){
  const p=new Paint();
  function cliff(d,i){
   const ledge=16+7*cos(.068*d+sign)+4*sin(.14*d+sign*5)+6*cos(.051*d);
   let x=road(d)+sign*(ledge+4+i*(4.5+.66*sin(.024*d+sign)));
   let y=height(d)-21+12*min(i,2)+i*1.25+8*sin(d*.072+sign*2+i*.21)+4*sin(d*.042+sign+i*.51);
   if(i>2)y-=6;
   if(i===-1)y=-43;
   const j=Math.sin(d*41.9+i*177+sign*19.2)*2;
   x+=j*1.5; y+=Math.cos(d*123.5+i*3.141)*1.7;
   const open=d>18&&d<109;
   if(open)x+=sign*(sin((d-18)/91*PI)*22);
   if(d>128&&sign===1)y-=6;
   return vec(x,y,-d)
  }
  for(let j=0;j<16;j++){
   const d=section*48+j*3;
   for(let i=-1;i<12;i++){
    let a=cliff(d,i),b=cliff(d+3,i),c=cliff(d+3,i+1),e=cliff(d,i+1);
    const terr=i>=2&&i<8&&(d<17||d>126);
    const shade=(sign<0?1.15:.76)*(.72+.26*R()+sin(d*.41+i*.1)*.11);
    let tint=i<2?[0x43515a,0x625f5f,0x84786a][i+1]:terr?[0xaa9048,0xb7a65a,0x91743f][i%3]:i<5?0x43594a:0x39504a;
    if(i<2&&i>=0){
     const v=a.clone().lerp(c,.5).add(vec(sign*(-1.5-.6*sin(d*9)),2.3,0));
     p.tri(a,b,v,tint,shade*1.4);p.tri(b,c,v,tint,shade);p.tri(c,e,v,tint,shade*.65);p.tri(e,a,v,tint,shade*.85);
    }else if(terr){
     const m=vec(c.x,b.y+.05,b.z),n=vec(e.x,a.y+.05,e.z);
     p.quad(a,b,m,n,tint,shade*1.34);p.quad(m,n,e,c,0x75503c,shade);
    }else{
     p.tri(a,b,c,tint,shade);p.tri(a,c,e,tint,shade*(.8+.4*R()))
    }
    if(i>=2&&i<=6&&R()<(terr?.16:.64)){
     const h=2.1+R()*6.3;
     pine(p,a.x,a.y-1.05,a.z,h,R,true)
    }
    if(i===2&&d>0&&d<162&&(d%24===0||d%24===3))lodge(p,a.x,a.y-.32,a.z,2.4+R()*1.57,R,d%48===0);
   }
  }
  p.finish(scene,terrainInk)
 }
 const banks=new Paint();
 // Trailhead and destination form the two solid abutments.
 for(const start of [true,false]){
  const d0=start?0:END,way=start?-1:1;
  for(let k=0;k<28;k++){
   let d=d0+way*k*.95;
   const p=point(d);
   const w=4.8+min(k,14)*.79;
   banks.cube(p.x,p.y-5.27,p.z,w*2,10.4,1.01,0x7f6452,.94+R()*.17);
   for(const s of [-1,1]){
    const xx=p.x+s*(3+R()*(w-3));
    if(k>1 && k%3===0)pine(banks,xx,p.y-.35,p.z,2.55+R()*5.86,R);
    if((k===5||k===14||k===22)&&!start)lodge(banks,p.x+s*(k===5?5.68:8.5),p.y,p.z,3.27+R(),R,1)
   }
  }
 }
 for(let j=0;j<12;j++){
  const a=j/12*tau;
  if(cos(a)<-.3)lodge(banks,road(END)+14*sin(a),height(END)+1,-END-12+12*cos(a),5+R()*3,R,1)
 }
 for(const d of [5,36,71,99,130,147])for(const s of [-1,1]){
  if((s===-1&&d===36)||(s===1&&d===99)||(d===5&&s===1))continue;
  const c=point(d,s*(d===5?5.5:9+R()*4));
  for(let j=0;j<7;j++){
   const x=c.x+s*(R()*5-1),z=c.z+R()*9-4,y=c.y+R()*4-4;
   const r=1.5+R()*2;
   for(let i=0;i<7;i++){
    const a=i*tau/7, b=(i+1)*tau/7;
    const v=t=>vec(x+cos(t)*r,y+sin(t*2)*1.1,z+sin(t)*r);
    const q=t=>vec(x+cos(t)*r*2.1,-38,z+sin(t)*r*2.1);
    const fract=R()*.73;
    const a2=v(a).lerp(q(a),.34),b2=v(b).lerp(q(b),.34);
    const splinter=a2.clone().lerp(b2,.45).add(vec(cos(a+.4)*1.54,1.51,sin(a+.4)*1.54));
    banks.tri(v(a),v(b),splinter,0x606464,.6+fract);
    banks.tri(v(a),splinter,a2,0x615d5a,.24+fract);banks.tri(v(b),splinter,b2,0x614939,1.2-fract);
    banks.tri(a2,b2,splinter,0x635e5a,.26);
    banks.quad(a2,b2,q(b),q(a),0x514f50,.27+fract);
    banks.tri(v(a),v(b),vec(x,y+.5,z),0x666337);
   }
   pine(banks,x,y-.73,z,3.8+R()*6.4,R)
  }
 }
 banks.finish(scene,terrainInk);
 const river=new Paint();
 for(let j=-42;j<218;j++) {
  const c=10*sin(j*.085),w=6+R()*2;
  river.cube(c,-21+.016*j,-j,w*2,.15,1.08,0x2d969a,.85+.21*R());
  for(let k=0;k<4;k++)river.cube(c+(R()-.5)*w*2,-20.89+.016*j,-j,.075+R()*.25,.06,.52+R()*1.15,0x95c9bb);
  for(const s of [-1,1])river.cube(c+s*(w+31),-21+.016*j,-j,62,.17,1.1,0x44584d);
 }
 river.finish(scene,terrainInk);
 const birds=[];
 for(let i=0;i<7;i++){
  const b=group(scene),p=new Paint();
  for(const s of [-1,1]){
   p.tri(vec(0,0,0),vec(.47*s,.18,.18),vec(.55*s,.18,-.14),0x263544);
   p.tri(vec(.47*s,.18,.18),vec(.55*s,.18,-.14),vec(.96*s,.1,.25),0x263544)
  }
  p.finish(b);birds.push(b)
 }
 return (cam,time)=>{
  layers.forEach((m,i)=>{m.position.z=cam.position.z*(.989-i*.027);m.position.y=cam.position.y*(.87-i*.12);m.position.x=cam.position.x*.65});
  birds.forEach((b,i)=>{b.position.set(cam.position.x+21*sin(.071*time+.42)+i*2.5,cam.position.y+11+1.8*sin(i*7.1+time*.6),cam.position.z-81+4*cos(i*8));b.scale.setScalar(.53+i*.04);b.scale.y*=.57+1.3*sin(time*3+i)})
 }
}
