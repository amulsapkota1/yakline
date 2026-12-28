import {GAP,point,pine,lodge} from './valley.js';

export function district(row){
 return row<14?'Fields':row<29?'Gorge':row<42?'Pines':'Bazaar';
}

// All banks meet the exact edge of the playable surface. Build the hillside
// in the same batch as the road so that distant segments get culled with it.
export function banks(p,r,random,returning){
 const start=(r-.5)*GAP, end=start+GAP;
 const uphill=(r<14?-1:1)*(returning?-1:1);
 for(const side of [-1,1]){
  const high=side===uphill;
  const market=r>=42;
  const step=market?0:high?.66:-.91;
  let x=2.28,y=0;
  function strip(next,h,color){
   p.quad(point(start,x*side,y),point(end,x*side,y),
          point(end,next*side,h),point(start,next*side,h),color);
   x=next;y=h;
  }
  strip(3.1,-.04,0x978059);
  for(let j=0;j<5;j++){
   strip(x+.18,step*(j+1),0x705344);
   strip(x+2.45,y,(r<14?[0xa49e48,0x889548]:[0x637642,0x53623a])[j%2]);
   if(!market && r<14){
    for(let i=0;i<10;i++){
     const pos=point(start+random()*GAP,side*(x-random()*2.35),y);
     p.beam(pos,pos.clone().addScalar(.11),.035,0xebc875);
    }
   }
  }
  strip(x+3,-32,0x584441);
  const a=point(r*GAP,side*3,0);
  if(r%2===0){
   p.cube(a.x,a.y+.22,a.z,.44,.5,.46,0x7c7162);
   p.cube(a.x,a.y+.5,a.z,.49,.09,.51,0xdcd0af);
  }
  if(market && r%3===0){
   const b=point(r*GAP,side*7);
   lodge(p,b.x,b.y,b.z,3.6,random,1);
   const c=point(r*GAP,side*3.9);
   const dye=side>0?0x9a3822:0x206567;
   for(const dz of [-1,1])p.cube(c.x,c.y+1,c.z+dz,.08,2,.08,0x573626);
   p.cube(c.x,c.y+2,c.z,2.65,.13,2.6,dye);
   p.cube(c.x,c.y+.4,c.z,1,.8,2,0x794b30);
   for(let j=-3;j<=3;j++)p.cube(c.x,c.y+.88,c.z+j*.28,.78,.17,.25,j%2?dye:0xd7a44e);
  }else if(!market && (r>=29||r%4===0)){
   const b=point(r*GAP,side*(4+random()),step);
   pine(p,b.x,b.y,b.z,2.5+random()*3,random);
  }
 }
}
