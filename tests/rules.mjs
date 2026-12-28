import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Ride} from '../src/rules.js';
import {COURSE} from '../src/course.js';
const hash=createHash('sha256').update(JSON.stringify(COURSE)).digest('hex');
assert.equal(hash,'539048d7484ebaec8d277740928e06f9ca3b71e1f7411059c65b51a0f817ec34');
assert.equal(COURSE.rows.length,48);assert.equal(COURSE.heights.length,96);
assert.deepEqual(COURSE.speeds,[1.05,1.32,1.6]);
assert(COURSE.rows.every(row=>/^[.BX]{3}$/.test(row)));
const path='333232123232322322123232322212123232321222323221';
const cases=[
 ['1'.repeat(48),4,'lost',0,0],['2'.repeat(48),13,'lost',0,0],['3'.repeat(48),7,'lost',0,1],
 ['222'+path.slice(3),48,'won',11,0],[path,48,'won',12,0]];
let n=0;
for(const fps of [4,12,24,30,60,90,120,144]){
 for(const [route,row,state,bells,repairs] of cases){
  const r=new Ride();r.reset();let seconds=0;
  for(let i=0;i<60*fps&&r.state==='run';i++){
   const lane=+route[r.row]-1;
   if(lane!==r.lane)r.steer(Math.sign(lane-r.lane));
   r.advance(1/fps);seconds+=1/fps;
  }
  assert.deepEqual([r.row,r.state,r.bells,r.repairs],[row,state,bells,repairs]);
  if(state==='won')assert(Math.abs(seconds-COURSE.speeds.reduce((t,v)=>t+16/v,0))<1/fps+0.00001);
  n++;
 }
}
const r=new Ride();r.reset();r.steer(1);r.steer(1);assert.equal(r.lane,2);
r.advance(3/1.05+1e-6);assert.equal(r.bells,1);r.advance(3/1.05);assert.equal(r.bells,0);assert.equal(r.repairs,1);
r.state='pause';const d=r.distance;r.steer(-1);r.advance(12);assert.equal(r.distance,d);assert.equal(r.lane,2);
console.log('PASS',n,'replays, exact course hash, timing, repair, lane bounds, pause');
