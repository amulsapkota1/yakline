import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {vec,rod,cyl,box,oval,group,batch,ring,PI,sin,cos,abs} from './shape.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import model from '../assets/yak.glb';
const dark=0x282237,boot=0x452029,skin=0xae6043,wood=0x60271a,red=0xc02a15,blue=0x125f64,fur=0xe6bf85,gold=0xffad36;
export async function caravan(scene,soft){
 const gltf=await new GLTFLoader().parseAsync(model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'');
 return [gltf.scene,clone(gltf.scene),clone(gltf.scene)].map((yak,index)=>{
 const root=group(scene);
 root.add(yak);
 yak.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.metalness=0;o.material.roughness=1;o.material.normalScale.set(.67,.67)}});
 const mix=new T.AnimationMixer(yak);
 const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,mix.clipAction(c)]));
 clips.Idle.play();
 const spine=yak.getObjectByName('Spine'),head=yak.getObjectByName('Head');
 const rig=group(spine,0,.256,.02), seat=group(rig),body=group(rig,0,.165,0);
 // Saddle cloth, lashings, panniers and a wrapped bedroll.
 box(seat,wood,0,.025,0,.58,.12,.67);
 oval(seat,dark,0,.08,.005,.32,.08,.30);
 const fabrics=[];
 function blanket(base,edge){
  const g=group(rig);
  for(const s of [-1,1]){
   box(g,base,s*.29,-.124,0,.084,.44,.73).rotation.z=s*.12;
   for(const y of [-.32,-.27,.04])box(g,edge,s*(.34-y*.11),y,0,.014,.018,.73);
   for(let j=-4;j<5;j++){
    box(g,edge,s*.36,-.212,j*.073,.018,.043,.043).rotation.x=PI/4;
    rod(g,j%2?edge:base,vec(s*.335,-.33,j*.08),vec(s*.358,-.408,j*.08),.009,.019);
   }
  }
  box(g,base,0,.033,-.287,.62,.18,.15);
  for(let i=-3;i<=3;i++)box(g,edge,i*.075,.025,-.37,.039,.039,.012).rotation.z=.785;
  batch(g);fabrics.push(g);return g
 }
 blanket(red,gold);blanket(blue,0x74e5d2).visible=false;
 for(const s of [-1,1]){
  const x=.396*s;
  box(seat,wood,x,-.13,-.26,.232,.305,.365);
  for(let j=0;j<6;j++)box(seat,j%2?0xa15526:0x88401c,x,-.258+j*.049,-.26,.243,.04,.37);
  oval(seat,0xc99049,x,.017,-.26,.14,.096,.219);
  for(let k of [-1,1]){
   box(seat,boot,x+k*.068,-.115,-.26,.025,.36,.388);
   box(seat,fur,x+k*.068,.07,-.26,.028,.024,.347);
   box(seat,gold,x+k*.068,-.064,-.46,.033,.044,.009);
  }
  rod(seat,wood,vec(s*.24,.08,-.08),vec(x,-.16,-.45),.017);
  oval(seat,gold,x,-.26,-.46,.033,.03,.026);
  rod(seat,red,vec(x,-.28,-.46),vec(x,-.365,-.465),.012,.026);
 }
 rod(seat,0x27666a,vec(-.32,.166,-.30),vec(.32,.166,-.30),.092,.092,16);
 for(let x of [-.268,-.17,.17,.268])rod(seat,fur,vec(x,.166,-.30),vec(x+.019,.166,-.30),.095);
 // Nima wears a wool travelling coat, scarf, felt hat and cross-body bag.
 const scarf=group(body,-.097,.437,-.098);
 if(!index){
 oval(seat,dark,0,.176,0,.19,.119,.17);
 oval(body,blue,0,.208,.014,.195,.265,.132);
 cyl(body,0x18464c,0,.096,0,.153,.21,.18,16).scale.z=.8;
 cyl(body,red,0,.123,0,.168,.18,.056).scale.z=.82;
 cyl(body,gold,0,.106,0,.18,.18,.012).scale.z=.84;
 for(const s of [-1,1]){
  const hip=vec(s*.113,.19,0),knee=vec(s*.353,.044,.216),ankle=vec(s*.39,-.219,.137);
  rod(seat,dark,hip,knee,.105,.075);oval(seat,dark,...knee.toArray(),.08,.08,.08);
  rod(seat,boot,knee,ankle,.081,.056);rod(seat,red,knee.clone().lerp(ankle,.15),knee.clone().lerp(ankle,.29),.084);
  oval(seat,boot,s*.391,-.221,.185,.062,.064,.113);
  ring(seat,0xc88936,s*.39,-.231,.185,.086,.01);
  const arm=vec(s*.157,.352,.026),el=vec(s*.249,.196,.114),hand=vec(s*.158,.184,.301);
  oval(body,blue,...arm.toArray(),.087,.084,.086);
  rod(body,blue,arm,el,.088,.068);oval(body,blue,...el.toArray(),.068,.072,.072);
  rod(body,blue,el,hand,.073,.05);rod(body,fur,hand.clone().lerp(el,.2),hand,.066);
  oval(body,boot,...hand.toArray(),.054,.052,.066);
  rod(rig,wood,vec(s*.161,.356,.308),vec(s*.173,-.14,.99),.008);
 }
 const strap=box(body,wood,0,.26,-.106,.052,.428,.029);strap.rotation.z=-.69;
 box(body,0x9a4d23,-.122,.136,-.131,.174,.142,.063).rotation.z=-.11;
 box(body,gold,-.122,.156,-.17,.041,.033,.011);
 oval(body,skin,0,.53,.033,.126,.154,.13);
 oval(body,0x241624,0,.547,-.012,.137,.162,.123);
 oval(body,skin,0,.522,.157,.025,.032,.025);
 for(let s of [-1,1]){
  oval(body,0x291925,.053*s,.543,.155,.009,.007,.007);
  oval(body,skin,.121*s,.506,.025,.024,.038,.02);
 }
 cyl(body,boot,0,.636,.014,.208,.226,.028,24);
 cyl(body,0x63321f,0,.699,.014,.124,.158,.116,18);
 cyl(body,red,0,.666,.014,.159,.164,.038,20);
 cyl(body,fur,0,.685,.014,.157,.158,.008,20);
 oval(body,red,0,.427,.016,.168,.066,.16);
 oval(body,0xe34c1c,0,.457,.011,.145,.039,.137);
 oval(body,red,-.098,.433,-.11,.063,.048,.056);
 }else{
  for(const side of [-1,1]){
   oval(body,index===1?0xd5b37d:0x976348,side*.155,.07,.06,.17,.18,.32);
   box(body,wood,side*.155,.22,.06,.31,.034,.04);
  }
 }
 let part=scarf;const stream=[];
 for(let i=0;i<(index?0:9);i++){
  part=group(part,0,0,i?-.079:0);stream.push(part);
  box(part,i===7?gold:i%2?red:0xe23c1a,0,0,-.042,.105-i*.004,.015,.095);
 }
 const harness=group(head);
 for(let s of [-1,1]){
  rod(harness,red,vec(.15*s,.19,-.04),vec(.16*s,-.045,.32),.019);
  for(let i=0;i<5;i++)oval(harness,i%2?gold:0x22a9a0,s*.173,.158-.047*i,.008+.069*i,.02,.021,.022);
 }
 batch(seat);batch(body);batch(harness);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.66,2.99),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,color:0x0c1017,opacity:.82,polygonOffset:true,polygonOffsetFactor:-1}));
 shadow.rotation.x=-PI*.5;shadow.position.y=.023;root.add(shadow);
 let current=clips.Idle;
 return {root,style(moon){fabrics[0].visible=!moon;fabrics[1].visible=moon},
 update(dt,t,riding,speed,lean){
  const next=riding?(speed>4.65?clips.Run:clips.Trot):clips.Idle;
  if(next!==current){current.fadeOut(.225);current=next.reset().fadeIn(.225).play();current.time=index*.29*current.getClip().duration}
  current.timeScale=riding?speed/(current===clips.Run?4.82:3.29):1;
  mix.update(dt);
  const phase=2*PI*current.time/current.getClip().duration;
  body.rotation.z=lean*.35+.024*sin(phase);body.rotation.x=(riding?.155:.039)+.032*cos(phase*2);
  for(let i=0;i<stream.length;i++){
   stream[i].rotation.x=(i===0?(riding?-.22:-.84):0)+.13*sin(t*7-i*.82);
   stream[i].rotation.y=(i===0?.58:0)+.097*sin(t*5-i*.55);
   stream[i].rotation.z=.12*sin(t*4+.6*i);
  }
 }};
 });
}
