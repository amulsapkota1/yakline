import {COURSE} from './course.js';
// Gameplay runs on fractional rows. Never infer a hit from a rendered transform.
export class Ride {
 constructor(course=COURSE){this.course=course;this.reset();this.state='ready'}
 reset(){this.state='run';this.lane=1;this.row=0;this.distance=0;this.bells=0;this.repairs=0}
 steer(dir){if(this.state==='run')this.lane=Math.max(0,Math.min(2,this.lane+dir))}
 get speed(){return this.course.speeds[Math.min(2,Math.floor(this.row/16))]}
 advance(dt,notify=()=>{}){
  while(dt>1e-9 && this.state==='run'){
   const until=(this.row+1-this.distance)/this.speed;
   if(dt<until){this.distance+=this.speed*dt;break}
   dt-=until; this.distance=++this.row;
   const tile=this.course.rows[this.row-1][this.lane];
   if(tile==='B')this.bells++;
   if(tile==='X'){
    if(!this.bells)this.state='lost';
    else{this.bells--;this.repairs++}
   }
   if(this.row===this.course.rows.length && this.state!=='lost')this.state='won';
   notify(tile);
  }
 }
}
