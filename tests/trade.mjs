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
