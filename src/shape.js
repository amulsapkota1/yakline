import * as T from 'three';
export const PI=Math.PI, tau=PI*2, {sin,cos,abs,max,min,pow,sqrt}=Math;
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function group(parent,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
}
export function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const materials=new Map(), shapes=new Map();
function geo(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
export function mat(color,lit=true){
 if(color.isMaterial)return color;
 const key=color+'-'+lit;
 if(!materials.has(key))materials.set(key,lit?new T.MeshStandardMaterial({color,roughness:.84,flatShading:true}):new T.MeshBasicMaterial({color}));
 return materials.get(key);
}
export function obj(parent,geometry,color,x,y,z,w=1,h=1,d=1){
 const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
export const box=(p,c,x,y,z,w,h,d)=>obj(p,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
export const oval=(p,c,x,y,z,w,h,d)=>obj(p,geo('s',()=>new T.SphereGeometry(1,16,12)),c,x,y,z,w,h,d);
export function cyl(p,c,x,y,z,rt,rb,h,k=12){
 return obj(p,geo('c'+[rt,rb,h,k],()=>new T.CylinderGeometry(rt,rb,h,k)),c,x,y,z)
}
export function rod(p,c,a,b,rad,end=rad,k=9){
 const v=b.clone().sub(a), o=cyl(p,c,0,0,0,end,rad,1,k);
 o.scale.y=v.length();o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return o
}
export function ring(p,c,x,y,z,r,th){return obj(p,geo('r'+[r,th],()=>new T.TorusGeometry(r,th,6,24)),c,x,y,z)}
// Combine non-moving geometry into a single vertex-coloured mesh per parent.
export function batch(g){
 const pos=[],color=[],normal=[],id=[],v=vec(),nm=new T.Matrix3();
 for(const m of [...g.children]){
  if(!m.isMesh||m.material.map||m.material.isMeshBasicMaterial)continue;
  const {position:a,normal:b}=m.geometry.attributes, idx=m.geometry.index,off=pos.length/3;
  m.updateMatrix();nm.getNormalMatrix(m.matrix);
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m.matrix);pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(b,i).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z);
   const c=m.material.color;color.push(c.r,c.g,c.b);
  }
  for(let i=0;i<(idx?idx.count:a.count);i++)id.push(off+(idx?idx.getX(i):i));
  g.remove(m);
 }
 if(!pos.length)return;
 const geo=new T.BufferGeometry();
 for(const [key,arr] of Object.entries({position:pos,normal,color}))geo.setAttribute(key,new T.Float32BufferAttribute(arr,3));
 geo.setIndex(id);const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.87}));
 g.add(m);return m
}
export function radial(){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [u,a] of [[0,1],[.24,.83],[.55,.43],[.83,.11],[1,0]])r.addColorStop(u,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=r;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
