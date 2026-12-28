// Sample by distance, so pauses and changes in pace cannot close the spacing.
export class Formation {
 constructor(){this.reset()}
 reset(){this.track=[{d:0,x:0}]}
 follow(distance,x){
  const track=this.track;
  if(distance<track.at(-1).d)this.reset();
  const points=this.track;
  if(distance>points.at(-1).d)points.push({d:distance,x});
  while(points.length>2 && points[1].d<distance-6.4)points.shift();
  return [3.2,6.4].map(gap=>{
   const d=distance-gap;
   if(d<=0)return {d,x:0};
   const i=points.findIndex(p=>p.d>=d);
   const a=points[i-1],b=points[i];
   return {d,x:a.x+(b.x-a.x)*(d-a.d)/(b.d-a.d)};
  });
 }
}
