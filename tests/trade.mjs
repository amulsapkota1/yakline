import assert from 'node:assert/strict';
import {Ride} from '../src/rules.js';
import {restore,arrive,barter,newLedger,inbound} from '../src/trade.js';

const fresh=newLedger();
for(const raw of ['{','null','[]',...[
 {stage:'constructor'}, {version:0}, {coins:-1}, {trips:1.2}, {bells:13}, {bells:1}
].map(change=>JSON.stringify({...fresh,...change}))])assert.deepEqual(restore(raw),fresh);
const win={row:48,state:'won',bells:12,repairs:0};
assert.throws(()=>arrive(fresh,{...win,state:'lost'}));
assert.throws(()=>barter(fresh,'salt'));
const market=arrive(fresh,win);
assert.throws(()=>arrive(market,win));
assert.throws(()=>barter(market,'wool'));
const salt=barter(market,'salt'),silk=barter(market,'silk');
for(const state of [market,salt,silk])assert.deepEqual(restore(JSON.stringify(state)),state);
for(const repairs of [0,1,2,7,12]){
 const ride={...win,repairs,bells:12-repairs};
 for(const [cargo,price] of [[salt,36],[silk,Math.max(0,52-9*repairs)]]){
  const end=arrive(cargo,ride);
  assert.deepEqual(end,{...fresh,trips:1,coins:price+24-repairs});
  assert.equal(arrive(barter(arrive(end,win),'salt'),win).coins,end.coins+60);
 }
}
for(const fps of [4,24,60,120]){
 const ride=new Ride(inbound);
 ride.reset();
 for(let i=0;i<fps*50&&ride.state==='run';i++){
  const lane=3-'333232123232322322123232322212123232321222323221'[ride.row];
  ride.steer(Math.sign(lane-ride.lane));
  ride.advance(1/fps);
 }
 assert.equal(arrive(silk,ride).coins,76);
}
console.log('PASS mirrored return, both cargoes, damage floor, cumulative trips and save validation');

import {Formation} from '../src/formation.js';
const team=new Formation();
assert.deepEqual(team.follow(0,0),[{d:-3.2,x:0},{d:-6.4,x:0}]);
for(let d=1;d<=100;d++){
 const followers=team.follow(d,d/100);
 for(const p of followers)assert.ok(Math.abs(p.x-Math.max(p.d,0)/100)<1e-8);
}
assert.ok(team.track.length<10);
assert.equal(team.follow(0,0)[1].x,0);
const returnRide=new Ride(inbound);
returnRide.reset();
assert.equal(returnRide.rest(),false);
returnRide.advance(8/inbound.speeds[0]+.001);
assert.equal(returnRide.rest(),true);
const before=returnRide.distance;
returnRide.advance(5);
assert.equal(returnRide.distance,before);
returnRide.state='run';
assert.equal(returnRide.rest(),false);
for(const row of [12,13,16,28,29]){
 returnRide.row=row;
 assert.equal(returnRide.speed,inbound.speeds[Math.floor(row/16)]*(row>=13&&row<29?.8:1));
}
returnRide.reset();
assert.equal(returnRide.rested,false);
console.log('PASS pack spacing, path interpolation, bounded history, rest window and pace recovery');
