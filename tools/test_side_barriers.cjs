// Actual release mesh, vehicle update and full stage-pack loader. No fixture version
// of the obstacle maps. Run from the repository root (canonical edit accepted).
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const release=fs.readFileSync('dist/index.html','utf8').match(/src="(rally-[a-f0-9]{16}\.js)"/)[1];
function load(id,file){const src=fs.readFileSync(file||('dist/'+release),'utf8'),ctx={console,TextDecoder,URLSearchParams,location:{search:'?car='+id}};
 vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);return ctx.qa;}
const ids=['works','gr','i20','a3'],qa=ids.map(id=>load(id,process.env.RALLY_TEST_SOURCE));
const q=qa[0],baseline=load('works','dist/rally-fc4c4474d0b12e2d.js');
const courses={};
const raw=f=>{const b=zlib.gunzipSync(fs.readFileSync(f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
for(const s of q.RallyStage.all){
 let a=s.id==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync('dist/assets/course.json')),'earth.raw':raw('dist/assets/earth.raw.gz'),
     'grove.raw':raw('dist/assets/grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync('dist/assets/grove.json'))}:
     q.RallyStage.parse(raw('dist/assets/stage-tour/'+s.pack),s);
 q.RallyStage.prepareBackdrop(a);const c=a['course.json'];assert.ok(c.roadside?.shapes.length>100,s.id+' actual rendered bodies not indexed');courses[s.id]=c;
}
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const world=(c,d,l)=>{const p=q.ie(c,d);return [p[0]+Math.cos(p[3])*l,p[1]-Math.sin(p[3])*l,p[2]+p[4]*l,p[3]];};
const fromXY=(c,x,y,guess)=>{let d=guess;
 for(let i=0;i<6;i++){const p=q.ie(c,d),dx=x-p[0],dy=y-p[1],s=Math.sin(p[3]),co=Math.cos(p[3]);d+=clip(s*dx+co*dy,-2,2);}
 const p=q.ie(c,d);return [d,(x-p[0])*Math.cos(p[3])-(y-p[1])*Math.sin(p[3])];};
const w=(c,d)=>q.ie(c,d)[5];
const targets=[
 ['fir-pass',62,-1,'fir-fence/post',null],
 ['ouninpohja',1199,-1,'bale',-6.12],
 ['fafe',775,-1,'guardrail',null],
 ['monte-lerno',848,1,'wall',null],
 ['turini-entrevaux',95,-1,'guardrail',null],
 ['vargasen',120,1,'trunk',null],
 ['panzerplatte',972.847,1,'block',null],
 ['sweet-lamb',838,-1,'timber',-4.326]
];
const chosen=[];
for(const [id,d,side,kind,offset] of targets){const c=courses[id],wl=w(c,d),p=world(c,d,offset??side*(wl+1.2));let best=null;
 for(const o of c.roadside.shapes){if(o.kind!==kind)continue;const b=o.b,x=(b[0]+b[1])*.5,y=(b[2]+b[3])*.5,dist=Math.hypot(p[0]-x,p[1]-y);if(!best||dist<best.dist)best={o,dist,x,y};}
 assert(best,id+' no '+kind);const [sd,lat]=fromXY(c,best.x,best.y,d);chosen.push([id,sd,lat,kind]);
}
function drive(q,id,d,l,yaw,speed,{sec=.6,hz=30,lat=0,air=0,gas=0,back=0,slide=0}={}){
 const c=courses[id],r=new q.Sn(c);r.reset(false);r.d=d;r.lat=lat;r.yaw=yaw;r.vel=speed/3.6;r.gear=3;
 if(air){r.airborne=true;r.air=r.airWorld=air;r.airWorld+=world(c,d,lat)[2];r.airV=1;r.airTime=.05;}
 const hits=[],frames=[];let min=Infinity,max=-Infinity,sp=0;
 for(let i=0;i<Math.round(sec*hz);i++){r.tick(1/hz,{auto:false,gas,back,slide});min=Math.min(min,r.lat);max=Math.max(max,r.lat);sp=Math.max(sp,Math.hypot(r.vel,r.side));if(r.barrierTouch)hits.push(r.barrierTouch.kind);frames.push([r.d,r.lat,r.vel,r.side,r.slip]);}
 return {r,frames,hits,min,max,sp};
}
const debug=process.argv.includes('--diagnose'),seen=new Set(),rows=[];
for(const [id,d,l,kind] of chosen){
 const sign=Math.sign(l);
 for(const [i,model] of qa.entries()){
  const r=drive(model,id,d,l,sign*Math.PI/2,100,{sec:.5,hz:120});
  const penetration=sign>0?r.max-l:l-r.min;
  rows.push({id,car:ids[i],kind,station:+d.toFixed(2),lat:+l.toFixed(2),maxBeyond:+penetration.toFixed(3),hits:r.r.hits,types:[...new Set(r.hits)].join(','),speed:+(Math.hypot(r.r.vel,r.r.side)*3.6).toFixed(1)});
  r.hits.forEach(x=>seen.add(x));
  if(!debug){assert(r.r.hits>=1,id+' '+ids[i]+' passed unhit');assert(penetration<.08,id+' '+ids[i]+' body centre crossed barrier '+penetration);}
 }
}
console.table(rows);
if(process.argv.includes('--matrix-only'))process.exit(0);
const pd=chosen.find(r=>r[0]==='panzerplatte'),pf=pd[1],pl=pd[2];
const compare=[];
for(const h of [20,30,60,120]){const old=drive(baseline,'panzerplatte',pf,pl,Math.PI/2,200,{hz:h});
 const neo=drive(q,'panzerplatte',pf,pl,Math.PI/2,200,{hz:h});
 compare.push({hz:h,v29Center:old.max,v30Center:neo.max,v29Hits:old.r.hits,v30Hits:neo.r.hits,station:pf,face:pl});}
console.log('German concrete before/after',compare);
const adds=[];
function experiment(q,id,d,l,yaw,speed,options={}){const x=drive(q,id,d,l,yaw,speed,options);return {d:x.r.d,lat:x.r.lat,min:x.min,max:x.max,kmh:Math.hypot(x.r.vel,x.r.side)*3.6,hits:x.r.hits,types:[...new Set(x.hits)],peak:x.sp*3.6};}
for(const [name,args] of [
 ['Open (Fafe after rail ends)',[q,'fafe',818,-5,-Math.PI/2,65,{hz:120,sec:.65}]],
 ['Between blocks 0.96km',[q,'panzerplatte',966,pl,Math.PI/2,85,{hz:120,sec:.45}]],
 ['Fly over concrete',[q,'panzerplatte',pf,pl,Math.PI/2,100,{hz:120,sec:.40,air:4.4}]],
 ['Fly over steel',[q,'fafe',774,-3.8,-Math.PI/2,100,{hz:120,sec:.4,air:4.4}]],
 ['Low flight hits concrete',[q,'panzerplatte',pf,pl,Math.PI/2,100,{hz:120,sec:.4,air:.15}]],
 ['Steel scrape',[q,'fafe',753,-3.9,-.20,170,{hz:120,sec:.65}]],
 ['Dry wall scrape',[q,'monte-lerno',827,4,.22,125,{hz:120,sec:.72}]],
 ['Back into block',[q,'panzerplatte',pf,pl,-Math.PI/2,-33,{hz:120,sec:.8}]],
 ['Angled puncture',[q,'panzerplatte',pf-4,pl,.68,195,{hz:30,sec:.42}]],
 ['Holding gas',[q,'fafe',774,-3.9,-Math.PI/2,100,{hz:120,sec:3,gas:1}]],
 ['Anchored spectator fence',[q,'vargasen',995,-7,-Math.PI/2,80,{hz:120,sec:.6}]],
 ['Open verge no clamp',[q,'fafe',820,-4,-Math.PI/2,100,{hz:120,sec:.74}]],
]){const a=experiment(...args);adds.push({name,d:a.d,lat:a.lat,kmh:a.kmh,hits:a.hits,types:a.types.join(','),peak:a.peak});}
console.table(adds);
const counts=Object.fromEntries(Object.entries(courses).map(([id,c])=>[id,c.roadside.shapes.reduce((m,o)=>{m[o.kind]=(m[o.kind]||0)+1;return m},{})]));
console.log('geometry',counts);
for(const row of compare){
 assert(row.v29Center>row.face+5,'failed to reproduce the pictured V29 pass-through');
 assert(row.v30Center<row.face-2.35,'V30 front bumper crossed the block');
 assert.equal(row.v30Hits,1);
}
for(const [i,k] of [[0,'fir-fence/post'],[1,'bale'],[2,'guardrail'],[3,'wall'],[5,'trunk'],[6,'block'],[7,'timber']]){
 const r=rows[i*4];assert(r.types.split(',').includes(k),r.id+' hit another object instead: '+r.types);
}
assert(Math.max(...compare.map(x=>x.v30Center))-Math.min(...compare.map(x=>x.v30Center))<.05);
for(const i of [0,1,2,3,11])assert.equal(adds[i].hits,0,adds[i].name);
assert(adds[0].lat<-8&&adds[1].lat>9&&adds[2].lat>9&&adds[3].lat<-9);
assert(adds[4].types.includes('block')&&adds[4].lat<3);
assert(adds[5].types.includes('guardrail')&&adds[5].kmh>95&&adds[5].d>773);
assert(adds[6].types.includes('wall')&&adds[6].kmh>78&&adds[6].d>846);
assert(adds[7].types.includes('block')&&adds[7].lat<3.1);
assert(adds[8].hits>=1&&adds[8].lat<3.3);
assert(adds[9].hits===1&&adds[9].lat>-2&&adds[9].kmh<3);
assert(adds[10].types.includes('safety-net')&&adds[10].hits===1);
assert(adds[11].lat<-(w(courses.fafe,820)+12),'old invisible outer road wall still active');
// Actual high-speed one-step sweep: unlike World Tour, V29's original Fir
// Pass does not subdivide its ground update. The endpoints are on opposite
// sides of a five-metre fence; a discrete end-position check misses it.
for(const model of qa){
 const hits=drive(model,'fir-pass',62.5,-5,-Math.PI/2,200,{hz:5,sec:.2});
 const v29=drive(baseline,'fir-pass',62.5,-5,-Math.PI/2,200,{hz:5,sec:.2});
 assert(v29.min<-7,'baseline did not tunnel in long-frame reproduction');
 assert(hits.min>-3.4&&hits.r.hits===1,'swept fence contact failed in 200 ms frame loss: '+hits.min);
}
// Independently find an actual tapered stone on the range, not one of the concrete
// rectangular blocks. Shoot across its centre from the road in both directions.
{
 const c=courses.panzerplatte,origin=world(c,918,5.2);
 const nearest=c.roadside.shapes.filter(o=>o.kind==='stone').map(o=>({o,x:o.b[0]*.5+o.b[1]*.5,y:o.b[2]*.5+o.b[3]*.5})).sort((a,b)=>Math.hypot(a.x-origin[0],a.y-origin[1])-Math.hypot(b.x-origin[0],b.y-origin[1]))[0];
 const [st,lat]=fromXY(c,nearest.x,nearest.y,918),sg=Math.sign(lat);
 for(const model of qa){
  const h=drive(model,'panzerplatte',st,lat,sg*Math.PI/2,105,{sec:.42,hz:120});
  assert(h.hits.includes('stone'),'missed the actual irregular hinkelstein (hit '+h.hits+')');
 }
}
// After sustained contact, releasing and reversing must leave the same wall.
// No rewind, lateral clamp, damage reset or teleport back to the road centre.
{
 const x=drive(q,'fafe',774,-4,-Math.PI/2,68,{hz:120,sec:.55}),r=x.r,before=r.lat;
 r.gear=-1;r.vel=0;
 for(let i=0;i<176;i++)r.tick(1/120,{auto:false,gas:1});
 assert(r.lat>before+2,'cannot back away from a wall');
}
// Release smoke: at representative centreline positions there is no artificial
// wall. Drive through each sampled point using the physical update, all chassis.
let centreChecks=0;
for(const [id,c] of Object.entries(courses))for(const model of qa){
 const r=new model.Sn(c);r.reset(false);
 for(let d=10;d<c.length-12;d+=14){r.d=d;r.lat=0;r.yaw=0;r.side=0;r.slip=0;r.vel=100/3.6;r.heave=0;r.airborne=false;r.airWorld=null;r.hits=0;r.cooldown=0;
  r.tick(1/120,{auto:false});assert.equal(r.hits,0,id+' road centre falsely blocked at '+d);centreChecks++;}
}
console.log('PASS: 4 chassis × 8 stage-specific impacts, known V29 concrete pass-through, 20/30/60/120 Hz, 200 km/h through a lost 200 ms frame, actual hinkelsteins, wall scrapes, pressure/reverse, openings/unfenced verges, high clear / low blocked airborne cases, '+centreChecks+' unobstructed centreline drives.');
