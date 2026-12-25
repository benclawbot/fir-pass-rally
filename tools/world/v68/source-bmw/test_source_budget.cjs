const assert=require('node:assert/strict'),{planSourceBudget:plan,CAP}=require('./source-budget-policy.cjs');
const defs={bmw:{near:{name:'near',tri:48785,vert:25788},far:{name:'far',tri:18957,vert:8425},close:{name:'close',tri:241730,vert:162232}},ferrari:{near:{name:'near',tri:47806,vert:29006},far:{name:'far',tri:7487,vert:4714},close:{name:'close',tri:84208,vert:47239}}};
const car=(id,d,k='bmw',moving=true,onScreen=true)=>({id,distance:d,moving,onScreen,base:d>68?defs[k].far:defs[k].near,far:defs[k].far,close:defs[k].close});
const run=(cs,p,now,h=true,small=false)=>plan(cs,p,{now,headroom:h,small});
let p=null;for(const [i,d] of [85,70,63,55,9,55,70,79].entries()){p=run([car(1,d),car(2,64,'ferrari')],p,i*1.0);assert(p.total.every((v,j)=>v<=CAP[j]));assert(p.items.filter(x=>x.model==='close').length<=1);console.log('moving',d,p.focus,p.items.map(x=>x.model));}
let a=run([car(1,70)],null,0);a=run([car(1,63)],a,1);assert.equal(a.focus,1);a=run([car(1,10)],a,2,false);assert.equal(a.focus,1,'temporary load must not pop visible close');a=run([car(1,50)],a,3,false);assert.equal(a.focus,null);
let b=run([car(1,10)],null,0,false);b=run([car(1,9)],b,1,true);assert.equal(b.focus,null,'late upgrade blocked');b=run([car(1,50)],b,2,true);assert.equal(b.focus,1);
assert.equal(run([car(1,10)],null,0,true,true).focus,null);assert.equal(run([car(1,10)],null,0,true).focus,1);
let seed=12345,rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),prev=null;
for(let i=0;i<20000;i++){const cs=Array.from({length:Math.floor(rand()*13)},(_,j)=>car(j,rand()*110,rand()<.5?'bmw':'ferrari',rand()>.2,rand()>.25));prev=run(cs,prev,i*.05,rand()>.2,rand()<.1);assert(prev.total.every((v,j)=>v<=CAP[j]));assert(prev.items.filter(x=>x.model==='close').length<=1)}
console.log('PASS 20000 mixed BMW/Ferrari frames, hard fixed cap, one focus, headroom and stable early-switch rules');
