const assert=require('node:assert/strict');const {plan}=require('./close-budget.cjs');
const near={name:'near',tri:47806,vert:29006},far={name:'far',tri:7487,vert:4714},close={name:'close',tri:84208,vert:47239};
const car=(id,d,moving=true,base=near)=>({id,distance:d,base,close,far,moving});
let p=plan([car(1,7),car(2,56)],null,{now:0});assert.equal(p.focus,1);assert.deepEqual(p.donors,[2]);assert.ok(p.total[0]<=p.base[0]);assert.ok(p.total[1]<=p.base[1]);
let a=plan([car(1,12,false),car(2,42,false)],p,{now:1});assert.equal(a.focus,1);assert.deepEqual(a.donors,[2]);let b=plan([car(1,15),car(2,42)],a,{now:2});assert.equal(b.focus,null);
b=plan([car(1,7)],null,{now:0});assert.equal(b.focus,null);
b=plan([car(1,7),car(2,56)],null,{now:0,small:true});assert.equal(b.focus,null);
let stationary=plan([car(1,15,false),car(2,56,false)],null,{now:0});b=plan([car(1,7,false),car(2,56,false)],stationary,{now:1});assert.equal(b.focus,null);
let seed=12345,rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),prev=null,checks=0;
for(let f=0;f<12000;f++){let cs=Array.from({length:Math.floor(rand()*12)},(_,i)=>car(i,rand()*80,rand()>.2,rand()>.2?near:far));prev=plan(cs,prev,{now:f*.05,small:rand()<.1});assert.ok(prev.total[0]<=prev.base[0]&&prev.total[1]<=prev.base[1]);assert.ok(prev.items.filter(x=>x.model==='close').length<=1);checks++}
console.log('12,000 deterministic frame budgets: invariant triangle and vertex counts; no parked visible upgrade, stable hysteresis and mobile disabled. Selection policy only, actual moving visual transition untested.');
