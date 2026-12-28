import {COURSE} from './course.js';

export const inbound = {
 ...COURSE, shrine:true,
 rows: COURSE.rows.map(row=>[...row].reverse().join('')),
 speeds:[1.16,1.44,1.72]
};
export const loads = {
 salt:{name:'Salt', value:36, damage:0},
 silk:{name:'Silk', value:52, damage:9}
};
export const newLedger=()=>({version:1,trips:0,coins:0,stage:'out',bells:0});

export function restore(raw){
 try{
  const {version,trips,coins,stage,bells}=JSON.parse(raw);
  if(version===1 && [coins,trips,bells].every(x=>Number.isSafeInteger(x)&&x>=0)
    && bells<=12 && ['out','market','salt','silk'].includes(stage)
    && (stage!=='out'||bells===0))return {version,trips,coins,stage,bells};
 }catch{}
 return newLedger();
}

export function barter(state,load){
 if(state.stage!=='market'||!Object.hasOwn(loads,load))throw Error('Invalid exchange');
 return {...state,stage:load};
}
export function arrive(state,ride){
 if(ride.state!=='won'||ride.row!==48||state.stage==='market')throw Error('Incomplete leg');
 if(state.stage==='out')return {...state,stage:'market',bells:ride.bells};
 const cargo=loads[state.stage];
 const sale=Math.max(0,cargo.value-cargo.damage*ride.repairs);
 return {...newLedger(),trips:state.trips+1,coins:state.coins+sale+state.bells+ride.bells};
}
