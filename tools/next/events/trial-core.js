/* Regional trials: immutable routes on the actual authored WorldGeography road graph.
 * No world mutations, renderer, traffic, asset loads, timers or physics state.
 * Distances are metres measured along seeded/immutable authored edge polylines.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RallyRegionalTrials=api;})(globalThis,()=>{
'use strict';
const CATALOG=Object.freeze([
 {id:'white-ridge-frost',name:'White Ridge Frost Run',region:'White Ridge',edge:346,from:2630,to:140,type:'Time trial'},
 {id:'highland-hairpins',name:'Highland Hairpins',region:'Highland Pass',edge:81,from:3400,to:1000,type:'Time trial'},
 {id:'pinehaven-forest',name:'Pinehaven Forest Sprint',region:'Pinehaven',edge:508,from:120,to:2780,type:'Time trial'},
 {id:'lake-shore',name:'Lake District Lakeside Sprint',region:'Lake District',edge:103,from:135,to:1850,type:'Time trial'},
 {id:'copper-ascent',name:'Copper Creek Ascent',region:'Copper Creek',edge:494,from:120,to:2220,type:'Hill climb'},
 {id:'dunes-sprint',name:'Saffron Dunes Sprint',region:'Saffron Dunes',edge:237,from:120,to:1800,type:'Time trial'},
 {id:'redstone-canyon',name:'Redstone Canyon Sprint',region:'Redstone Canyon',edge:290,from:150,to:3240,type:'Time trial'},
 {id:'mesa-sunset',name:'Sunset Mesa Ridge Run',region:'Sunset Mesa',edge:84,from:800,to:3450,type:'Time trial'}
].map(Object.freeze));
const cache=new WeakMap(),VERSION='61-v1';
const lerp=(a,b,t)=>a+(b-a)*t;
function atEdge(edge,d){
 if(d<0||d>edge.length)throw Error('Trial outside road edge');
 const p=edge.points;let lo=0,hi=p.length-1;
 while(hi-lo>1){const i=(hi+lo)>>1;if(p[i].distance<d)lo=i;else hi=i;}
 const a=p[lo],b=p[hi],span=b.distance-a.distance,k=span>0?(d-a.distance)/span:0;
 return {x:lerp(a.x,b.x,k),z:lerp(a.z,b.z,k),y:lerp(a.y,b.y,k),d};
}
function build(world,spec){
 const edge=world.edges[spec.edge],sign=Math.sign(spec.to-spec.from),length=Math.abs(spec.to-spec.from);
 if(!edge||!sign||length<500||Math.min(spec.from,spec.to)<40||Math.max(spec.from,spec.to)>edge.length-40)throw Error('Invalid trial '+spec.id);
 function at(m){return atEdge(edge,spec.from+sign*m)}
 function gate(m){
  const p=at(m),a=at(m-2),b=at(m+2),l=Math.hypot(b.x-a.x,b.z-a.z);
  return {...p,m,fx:(b.x-a.x)/l,fz:(b.z-a.z)/l,width:edge.width*.5+2.0};
 }
 const count=Math.ceil(length/46),gates=Array.from({length:count+1},(_,i)=>Object.freeze(gate(i*length/count)));
 // The exact source polyline, not a shortcut produced by Dijkstra.
 const pts=edge.points.filter(p=>p.distance>Math.min(spec.from,spec.to)&&p.distance<Math.max(spec.from,spec.to));
 if(sign<0)pts.reverse();
 const points=[at(0),...pts,at(length)].map(p=>Object.freeze({x:p.x,z:p.z,m:Math.abs((p.d??p.distance)-spec.from)}));
 const cues=[];
 for(let i=5;i<points.length-5;i+=5){
  const a=points[i-5],b=points[i],c=points[i+5],u=Math.atan2(b.x-a.x,b.z-a.z),v=Math.atan2(c.x-b.x,c.z-b.z),d=Math.atan2(Math.sin(v-u),Math.cos(v-u));
  if(Math.abs(d)>.50&&(!cues.length||b.m-cues.at(-1).m>65))cues.push({m:b.m,text:d>0?'Right':'Left'});
 }
 const approach=Object.freeze(at(-32)),start=gates[0],finish=gates.at(-1);
 const route=Object.freeze({points:Object.freeze(points),cues:Object.freeze(cues),length,time:length/20,start,finish});
 return Object.freeze({...spec,surface:edge.surface,elevation:finish.y-start.y,length,start,finish,approach,gates:Object.freeze(gates),route});
}
function routes(world){let r=cache.get(world);if(!r){r=Object.freeze(CATALOG.map(spec=>build(world,spec)));cache.set(world,r)}return r;}
function get(world,id){return routes(world).find(r=>r.id===id)||null;}
function crossing(g,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,velocity=dx*g.fx+dz*g.fz;
 if(velocity<=1e-6)return null;
 const behind=(a.x-g.x)*g.fx+(a.z-g.z)*g.fz;
 if(behind>0||behind+velocity<0)return null;
 const f=-behind/velocity,lateral=(a.x+dx*f-g.x)*g.fz-(a.z+dz*f-g.z)*g.fx;
 return Math.abs(lateral)<=g.width?f:null;
}
function storageKey(trial,car){return 'rallyWorld.trial.'+VERSION+'.'+trial.id+'.'+car;}
function createSession(store){
 let event=null;
 function arm(trial){event={trial,phase:'armed',next:0,elapsed:0,splits:[],car:null,valid:true,reason:null,best:null,record:false};return event;}
 function read(trial,car){try{const n=Number(store?.getItem(storageKey(trial,car)));return n>0&&Number.isFinite(n)?n:null}catch{return null}}
 function invalidate(reason){if(event?.phase==='running'&&event.valid){event.valid=false;event.reason=reason;}}
 function tick(a,b,dt,car){
  if(!event||event.phase==='finished'||!(Number.isFinite(dt)&&dt>0&&dt<=.2))return;
  if(!Number.isFinite(a.x)||!Number.isFinite(a.z)||!Number.isFinite(b.x)||!Number.isFinite(b.z))return;
  const dist=Math.hypot(b.x-a.x,b.z-a.z);
  if(dist>dt*95+2){invalidate('Discontinuous movement');return;} // < game speed cap + generous margin.
  const e=event;
  if(e.phase==='running'&&e.car!==car)invalidate('Changed car during time trial');
  // The game uses fixed 120 Hz physics. At those speeds, crossing two gates in
  // one step is impossible. At most one crossing test and one timer update.
  const f=crossing(e.trial.gates[e.next],a,b);
  if(e.phase==='armed'){
   if(f===null)return;
   e.phase='running';e.car=car;e.best=read(e.trial,car);e.next=1;e.elapsed=dt*(1-f);e.splits=[0];return 'started';
  }
  if(f===null){e.elapsed+=dt;return;}
  const split=e.elapsed+dt*f;e.splits.push(split);e.next++;
  if(e.next===e.trial.gates.length){
   e.elapsed=split;e.phase='finished';
   // Dense directed gates ensure the event cannot be completed backward or
   // with skipped checkpoints. Recovery/car swaps invalidate a ranked time.
   if(e.valid&&e.elapsed>e.trial.length/95&&(!e.best||e.elapsed<e.best)){
    e.best=e.elapsed;e.record=true;
    try{store?.setItem(storageKey(e.trial,e.car),String(e.elapsed))}catch{}
   }
   return 'finished';
  }
  e.elapsed+=dt;return 'split';
 }
 return {arm,tick,invalidate,cancel(){event=null},read,get active(){return event!==null&&event.phase!=='finished'},get state(){return event}};
}
return {catalog:CATALOG,atEdge,build,routes,get,crossing,storageKey,createSession};
});
