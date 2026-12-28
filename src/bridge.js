import * as T from 'three';
import {banks,district,shrine} from './trail.js';
import {vec,group,sin,cos,PI,tau,rng,oval,ring,cyl,batch} from './shape.js';
import {GAP,LANE,END,point,pitch,Paint,woodInk} from './valley.js';
const rope=0x6b4329, iron=0x352e33, ochre=0xdf953a;
const colors=[0x285eb0,0xf6ebd3,0xcc3425,0x228f6b,0xf9b624];
export function bridge(scene,soft,course,returning){
 const R=rng(8735),bells=[],patches=[],flags=new Paint(),wave=[],panels=[];
 const woods=[0xb58059,0xb07953,0xc89362,0xb97e53,0xb07a58,0xb78a63,0xb58a68];
 const cell=(r,k)=>course.rows[r-1]?.[k];
 function plank(p,d0,d1,x,w,top,deep,col){
  const a=point(d0,x-w*.5,top),b=point(d0,x+w*.5,top),c=point(d1,x+w*.5,top),e=point(d1,x-w*.5,top);
  p.quad(a,b,c,e,col);if(!deep)return;
  const down=v=>v.clone().add(vec(0,-deep,0));
  p.quad(a,b,down(b),down(a),col,.39);p.quad(b,c,down(c),down(b),col,.25);p.quad(e,a,down(a),down(e),col,.44);
 }
 const rails=2.365;
 const paint=new Paint();
 function garland(start,end,n,drop,size,phase=0){
  const u=t=>start.clone().lerp(end,t).add(vec(0,-drop*4*t*(1-t),0));
  for(let i=0;i<n;i++){
   let a=u(i/n),b=u((i+1)/n);
   paint.beam(a,b,.014,iron);
   const angle=-Math.atan2(b.z-a.z,b.x-a.x);
   const w=a.distanceTo(b)*.84,h=size*(.76+R()*.35);
   const m=new Paint(),pa=vec(.01,0,0),pb=vec(w,b.y-a.y,0),pc=vec(w,h*-.89,.018),pd=vec(.02,-h,0);
   m.quad(pa,pb,pc,pd,colors[(i+phase)%5],1.12);
   for(let k=1;k<4;k++){let y=-h*(.19+k*.163);m.quad(vec(.2*w,y,.015),vec(w*.78,y,.015),vec(w*.78,y-.011,.015),vec(.2*w,y-.011,.015),0xffe492,.76)}
   const off=flags.p.length/3;
   for(let n=0;n<m.p.length;n+=3){
    const xx=m.p[n],yy=m.p[n+1],zz=m.p[n+2];
    flags.p.push(a.x+cos(angle)*xx+sin(angle)*zz,a.y+yy,a.z-sin(angle)*xx+cos(angle)*zz);
    wave.push(i*.67+phase,yy,sin(angle),cos(angle))
   }
   flags.c.push(...m.c);flags.i.push(...m.i.map(j=>j+off))
  }
 }
 for(let r=-4;r<=53;r++){
  const mid=r*GAP,d0=mid-.5*GAP,d1=mid+.5*GAP;
  if((r+4)%5===0)panels.push({p:new Paint(),mid:mid+2*GAP});
  const p=panels.at(-1).p;
  const land=district(r)!=='Gorge';
  if(land)banks(p,r,R,returning);
  for(let k=0;k<3;k++){
   const x=(k-1)*LANE, tile=cell(r,k);
   if(tile==='X'){
    const q=new Paint();
    for(let j=0;j<7;j++)plank(q,d0+j*GAP/7,d0+(j+1)*GAP/7-.01,x,LANE-.04,.012,.12,j%2?0x319c84:0x398c74);
    const m=q.finish(scene);m.visible=false;patches.push({m,k,r});
    for(const s of [-1,1]){
     p.beam(point(d0,x+s*.69,-.1),point(d1,x+s*.69,-.37),.026,rope);
     if(cell(r-1,k)!=='X'){
      p.beam(point(d0-.105,x+s*.61,.32),point(d0-.105,x+s*.61,-.15),.061,iron);
      p.beam(point(d0-.105,x+s*.61,.34),point(d0-.105,x+s*.61,.22),.067,0xff5a28);
     }
    }
    for(let side of [-1,1]){
     plank(p,d0,d1,x+side*.706,.045,.01,0,0xc94b20);
     for(let n=0;n<3;n++)plank(p,d0+n*1.04,d0+n*1.04+.33,x+side*.705,.052,.014,0,0xffc267)
    }
    p.quad(point(d0,x-.74,-.14),point(d0,x+.74,-.14),point(d1,x+.74,-.14),point(d1,x-.74,-.14),0x111f27,.88);
   }else{
    if(land){
     for(let j=0;j<5;j++){
      const a=d0+j*GAP/5;
      const tone=r>=42?0x998679:r<14?0xbd8957:0x997557;
      plank(p,a,a+GAP/5,x,LANE,.002,.22,tone);
      for(let i=0;i<9;i++){
       const z=a+R()*.55;
       plank(p,z,z+.02+R()*.05,x+(R()-.5)*1.23,.04+R()*.18,.009,0,i%2?0x80583e:0xd4ad7c);
      }
     }
    }else for(let j=0;j<9;j++){
     const a=d0+j*GAP/9,b=a+GAP/9-.011, bro=cell(r+1,k)==='X'&&j===8;
     plank(p,a,b,x,LANE-.033,.002,.138,bro?0xe0461b:woods[Math.floor(R()*woods.length)]);
     for(let n=0;n<2;n++){
      const w=R()*.86+.11;
      const z=a+.034+R()*.232;
      plank(p,z,z+.006+R()*.009,x+(R()-.5)*(1.34-w),w,.005,0,bro?0x962c16:0x936141);
     }
     if(bro)for(let t=-2;t<=2;t++){
      const v=x+.25*t;
      p.quad(point(a,v-.09,.012),point(a,v+.023,.012),point(b,v+.103,.012),point(b,v,.012),0xffb446)
     }
     if(j===2){
      const q=a+.07;
      p.quad(point(q,x-.742,.012),point(q+.100,x-.742,.012),point(q-.048,x+.742,.012),point(q-.132,x+.742,.012),0x754537,.75)
     }
     if(j%2===0)for(const s of [-1,1])plank(p,a+.133,a+.193,x+s*.617,.052,.011,0,iron)
    }
    if(tile==='B'){
     const g=group(scene);g.position.copy(point(mid,x,.95));
     const body=group(g);
     cyl(body,0xffbc19,0,-.01,0,.123,.229,.29,18);
     oval(body,0xffbd12,0,.116,0,.13,.113,.13);
     cyl(body,0xff9a05,0,-.148,0,.223,.259,.076,20);
     cyl(body,0xffe675,0,-.184,0,.261,.261,.033,20);
     cyl(body,0x9d4100,0,-.106,0,.209,.217,.029,18);
     oval(body,0xffb415,0,-.209,0,.078,.086,.078);
     ring(body,0xffcd21,0,.214,0,.073,.024);
     let m=batch(body);m.material.metalness=.18;m.material.roughness=.36;m.material.emissive.set(0x884500);
     const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffac12,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false}));
     glow.scale.setScalar(1.48);g.add(glow);
     const halo=new T.Mesh(new T.TorusGeometry(.387,.009,5,42),new T.MeshBasicMaterial({color:0xffdc64}));g.add(halo);
     const shade=new T.Mesh(new T.PlaneGeometry(1.1,1.43),new T.MeshBasicMaterial({color:0xffb922,transparent:true,map:soft,opacity:.87,depthWrite:false,blending:T.AdditiveBlending}));
     shade.position.copy(point(mid,x,.019));shade.rotation.x=-PI/2+pitch(mid);scene.add(shade);
     bells.push({g,body,halo,shade,r,base:g.position.y})
    }
   }
  }
  if(land)continue;
  for(const s of [-1,1]){
   for(const x of [s*LANE*.5,s*LANE*1.498]){
    p.beam(point(d0,x,-.073),point(d1,x,-.073),.098,0x543929);
    p.beam(point(d0,x,.011),point(d1,x,.011),.028,0xf0b969)
   }
   if(r<0||r>48)continue;
   const x=rails*s;
   for(let j=0;j<2;j++){
    const a=d0+j*.5*GAP,b=a+.5*GAP;
    const h=j===0?1.03:.92;
    const post=point(a,x);
    p.cube(post.x,post.y+.345,post.z,.128,1.54,.144,0x633d27);
    for(const y of [.19,.25,.89,.948,1.018])p.cube(post.x,post.y+y,post.z,.155,.041,.164,y===1.018?ochre:0xb88855);
    for(const z of [.0,.6]){
     p.beam(point(a,x,h-z),point((a+b)/2,x,.91-z),.036,rope);
     p.beam(point((a+b)/2,x,.91-z),point(b,x,1.95-h-z),.036,rope)
    }
    if(!j)p.beam(point(a,x,.77),point(b,x,.29),.019,0xa57b4a)
   }
  }
 }
 for(let r of [-.87,1.36,12.3,25.5,39.5,48.91]){
  const d=r*GAP,tall=r===1.36||r===48.91||r<0;
  for(const s of [-1,1]){
   const x=s*rails,top=tall?4.81:4.19;
   const a=point(d,x);
   paint.cube(a.x,a.y+top/2-.37,a.z,.242,top+.82,.233,rope);
   for(let y of [1.1,1.24,1.32,top-.26,top-.14,top])paint.cube(a.x,a.y+y,a.z,.275,.066,.267,y>3?ochre:0x9b301c);
   if(tall){paint.cube(a.x,a.y+top+.05,a.z,.42,.093,.393,iron);paint.cube(a.x,a.y+top+.17,a.z,.179,.21,.18,ochre)}
   if(r===1.36||r===25.5||r===39.5)garland(point(d,x,top-.28),point(d+7.4,x,1.16),18,.74,.47,2)
  }
  if(tall){
   const v=point(d);paint.cube(v.x,v.y+4.39,v.z,5.48,.242,.235,0x8e3022);
   paint.cube(v.x,v.y+4.553,v.z,5.78,.092,.37,iron);
   for(const s of [-1,1])paint.beam(point(d,s*2.36,3.61),point(d,s*1.55,4.38),.083,rope)
  }
  garland(point(d,-rails,tall?4.29:4.11),point(d,rails,tall?4.29:4.11),14,.65,.427,Math.floor(d+100)%5)
 }
 for(const s of [-1,1])garland(point(-.87*GAP,s*rails,4.28),point(1.36*GAP,s*rails,4.41),16,1.32,.52);
 const shrinePos=shrine(paint,returning);
 const lamp=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffae42,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 lamp.position.copy(shrinePos).add(vec(returning?-.96:.96,.76,0));
 scene.add(lamp);
 const time={value:0};
 const cloth=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 cloth.onBeforeCompile=shader=>{
  shader.uniforms.clock=time;
  shader.vertexShader='attribute vec4 sway; uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   float tilt=.32+.24*sin(clock*3.+sway.x)+.08*cos(clock*5.61+sway.x);
   vec3 transformed=position+vec3(sway.z*sin(tilt),cos(tilt)-1.,sway.w*sin(tilt))*sway.y;`)
 }
 const flying=flags.finish(scene,cloth);flying.geometry.setAttribute('sway',new T.Float32BufferAttribute(wave,4));
 paint.finish(scene,woodInk);
 for(const j of panels)j.m=j.p.finish(scene,woodInk);
 return {reset(){patches.forEach(({m})=>m.visible=false)},
 repair(r,k){const patch=patches.find(q=>q.r===r&&q.k===k);if(patch)patch.m.visible=true},
 update(t,dist,row){
  for(const j of panels)j.m.visible=j.mid-dist<68&&j.mid-dist>-20;
  for(const {g,r,base,body,shade,halo} of bells){
   g.visible=shade.visible=r>row&&r*GAP-dist<61;
   if(g.visible){g.position.y=base+sin(t*3.7+r)*.083;body.rotation.y=sin(t*2)*.7;body.rotation.z=.14*sin(t*3+r);halo.scale.setScalar(1+sin(t*3.7+r)*.046)}
  }
  lamp.visible=Math.abs(dist-12.65*GAP)<32;
  lamp.scale.setScalar(1.8+.09*sin(11*t)+.08*sin(17*t));
  time.value=t;
 }};
}
