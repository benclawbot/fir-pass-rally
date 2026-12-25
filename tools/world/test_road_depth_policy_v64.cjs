'use strict';const assert=require('node:assert/strict'),create=require('./road_depth_policy_v64.cjs');
let qtime=0;const fake=()=>{
 let current=null;const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,disjoint:false,getExtension:()=>({GPU_DISJOINT_EXT:3,TIME_ELAPSED_EXT:4}),getParameter(){return this.disjoint;},createQuery:()=>({ready:false}),beginQuery(_,q){assert(!current);current=q;},endQuery(){assert(current);current.ready=true;current=null;},getQueryParameter(q,p){return p===1?q.ready:q.gpu;},deleteQuery(){}};return gl;
};
assert.equal(create(fake(),false,'?roadDepth=on'),null);assert.equal(create(fake(),true,'?roadDepth=off'),null);assert.equal(create({...fake(),getExtension:()=>null},true,''),null);assert(create(fake(),true,'?roadDepth=on').begin().enabled);assert.equal(create({...fake(),getExtension(){throw Error('HUD timer must not be accessed');}},true,'?perf=1'),null);assert(create({...fake(),getExtension(){throw Error('forced mode must not access timer');}},true,'?perf=1&roadDepth=on').begin().enabled);
function settle(ctrl,off,on,cpu0,cpu1){for(let i=0;i<20;i++){const token=ctrl.begin();if(token.q){token.q.gpu=(token.enabled?on:off)*1e6;qtime+=token.enabled?cpu1:cpu0;}ctrl.end(token);}return ctrl.enabled;}
let gl=fake(),ctrl=create(gl,true,'',()=>qtime);assert(settle(ctrl,8,5,1,1.2));assert.equal(ctrl.status,'enabled');
gl=fake();ctrl=create(gl,true,'',()=>qtime);assert(!settle(ctrl,5,7,1,1.2));assert.equal(ctrl.status,'disabled');
gl=fake();ctrl=create(gl,true,'',()=>qtime);assert(!settle(ctrl,8,5,1,3));assert.equal(ctrl.status,'disabled');
gl=fake();ctrl=create(gl,true,'',()=>qtime);gl.disjoint=true;assert(!ctrl.begin().enabled);assert.equal(ctrl.status,'unsupported-after-disjoint');
console.log('Desktop road depth policy: GPU win enabled; GPU loss, CPU-bound, no extension, disjoint, touch and explicit-off disabled; forced desktop override works.');
