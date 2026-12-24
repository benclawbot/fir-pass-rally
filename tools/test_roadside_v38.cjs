// Load the shipped entry and packed stage meshes, not a separate collision implementation.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const release=process.env.RALLY_TEST_SOURCE||('dist/'+entry);
function load(file,id='works'){const s=fs.readFileSync(file,'utf8'),c={console,TextDecoder,URLSearchParams,location:{search:'?car='+id}};
 vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage,RallyBarriers,RallyRunTape,RallyReplaySession};})();',c);return c.qa;}
const raw=f=>{const b=zlib.gunzipSync(fs.readFileSync(f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const q=load(release),v37=load('dist/rally-579311c24dc5bbd4.js'),qa=['works','i20','gr','a3'].map(id=>load(release,id));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function assets(Q,s){const a=s.id==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync('dist/assets/course.json')),'earth.raw':raw('dist/assets/earth.raw.gz'),'grove.raw':raw('dist/assets/grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync('dist/assets/grove.json'))}:Q.RallyStage.parse(raw('dist/assets/stage-tour/'+s.pack),s);Q.RallyStage.prepareBackdrop(a);return a;}
function locate(c,x,y){let nearest=Infinity,d=0;for(let i=-15;i<c.length+2;i+=2){const [a,b]=c.road[i+50],el=(a-x)**2+(b-y)**2;if(el<nearest){nearest=el;d=i}}
 for(let i=0;i<8;i++){const [a,b,z,h]=q.ie(c,d);d+=clamp((x-a)*Math.sin(h)+(y-b)*Math.cos(h),-3,3);}
 const [a,b,z,h,,w]=q.ie(c,d);return {d,l:(x-a)*Math.cos(h)-(y-b)*Math.sin(h),w};}
const shapes={},ranges={};
for(const s of q.RallyStage.all){const a=assets(q,s),c=a['course.json'];shapes[s.id]={c,a};const props=c.roadside.props;
 const counts={};for(const g of props){g.stagePos=locate(c,g.x,g.y);counts[g.kind]=(counts[g.kind]||0)+1;}ranges[s.id]=counts;
}
const oldCourses={};for(const s of v37.RallyStage.all.filter(s=>['fir-pass','monte-lerno','fafe'].includes(s.id)))oldCourses[s.id]=assets(v37,s)['course.json'];
function blank(c){const x=Object.create(c);Object.defineProperty(x,'roadside',{value:{cells:new Map(),shapes:[]}});return x;}
function setup(Q,c,d,lat,speed,angle){const r=new Q.Sn(c);r.reset(false);r.d=d;r.lat=lat;r.yaw=angle;r.vel=speed/3.6;r.gear=3;return r;}
function roadrun(Q,c,P,{offset=0,speed=70,sec=.65,hz=120,snap=false,angle=0,dir=1,startAfter=false,air=0}={}){
 const {d,l}=P;let r=setup(Q,c,d+(startAfter?4:-5),l+offset,speed*dir,angle);
 if(air){const [x,y,z,h,b]=q.ie(c,r.d);r.airborne=true;r.airWorld=z+b*r.lat+air;r.air=air;r.airTime=.09;r.airV=.1;}
 const hits=[],first={},start={d:r.d,l:r.lat};let peak=0,tape=snap?new Q.RallyRunTape(r):null;
 for(let i=0;i<Math.round(sec*hz);i++){
  const old=r.impactSerial||0;r.tick(1/hz,{gas:0,auto:false,turn:0,slide:0});if(tape)tape.capture(r);
  peak=Math.max(peak,r.bump||0);
  if(r.barrierTouch){const k=r.barrierTouch.kind;if(!first[k])first[k]={i,p:r.d,lat:r.lat,speed:Math.hypot(r.vel,r.side)*3.6,w:r.slip,vy:r.side,ax:r.vel,str:r.lastImpactStrength||0,n:[...r.barrierTouch.normal],jn:r.barrierTouch.impulse||0};}
  if(r.impactSerial>old)hits.push({kind:r.lastImpactKind,j:r.impactSerial-old,t:r.t});
 }
 return {r,tape,first,hits,peak,kmh:Math.hypot(r.vel,r.side)*3.6,start,progress:r.d-start.d};
}
// Fixed regression sites. Don't select only props where the driving test succeeds.
const fixtures=[
 ['fir-pass','marker',437,-2.388],['ouninpohja','marker',1700,-3.028],['fafe','marker',1803,-3.383],
 ['fafe','low-stone',261.70,-5.788],['monte-lerno','marker',833.99,-3.105],['monte-lerno','low-stone',1366.80,-3.946],
 ['turini-entrevaux','marker',492,4.370],['vargasen','marker',1390,3.990],['panzerplatte','marker',644,-4.143],['sweet-lamb','marker',848,3.357],
];
const rows=[];let n=0,flexChecks=0,maxFlexLoss=0;
for(const [id,kind,d,l] of fixtures){
 const c=shapes[id].c,g=c.roadside.props.find(g=>g.kind===kind&&Math.abs(g.stagePos.d-d)<.07&&Math.abs(g.stagePos.l-l)<.05);
 assert(g,id+' lost expected geometry');const P=g.stagePos;
 // Every chassis has a slightly different bumper and inertia.
 for(const car of qa){const a=roadrun(car,c,P),e=a.first[kind],sp=Math.max(Math.hypot(a.r.vel,a.r.side),.1);
  assert(e&&e.jn>.02&&e.str>0&&e.str<.55,id+' missing/light impact');assert(a.kmh>27&&a.progress>6,id+' prop is still a wall '+a.kmh);
  assert.equal(a.hits.filter(ev=>ev.kind===kind).length,1,id+' repeated hit on sections of the same prop');
  if(g.spring){const noPost=roadrun(car,blank(c),P,{sec:(e.i+1)/120});const loss=noPost.kmh-e.speed;
   assert(loss>0&&loss<2,id+' pole cost '+loss+' km/h against matched no-post trajectory');
   maxFlexLoss=Math.max(loss,maxFlexLoss);flexChecks++;}
  n++;
 }
 const a=roadrun(q,c,P),b=oldCourses[id]?roadrun(v37,oldCourses[id],P):null;
 if(id==='fir-pass'||kind==='low-stone'){assert(b.kmh<5&&b.progress<3,'V37 rigid blocker did not reproduce');
  assert(a.progress>b.progress+5); }
 if(kind==='low-stone'){
  assert(c.heightAt(g.x,g.y)>oldCourses[id].heightAt(g.x,g.y)+.09,'visual rock missing from wheel support');
  assert(a.peak>.005,'missing suspension compression');
 }
 rows.push({stage:id,kind,marker:+P.d.toFixed(2),kg:+g.mass.toFixed(1),impactKmh:+a.first[kind].speed.toFixed(2),v37End:b?+b.kmh.toFixed(2):null,newEnd:+a.kmh.toFixed(2),strength:+a.first[kind].str.toFixed(3)});
}
const C=shapes['fir-pass'].c,G=C.roadside.props.find(g=>Math.abs(g.stagePos.d-437)<.05),P=G.stagePos;
const neg=roadrun(q,C,P,{offset:-.6}),pos=roadrun(q,C,P,{offset:.6});
assert(neg.first.marker.w*pos.first.marker.w<0,'left/right bumper hit should give opposite yaw');
for(const hz of [20,30,60,120]){const x=roadrun(q,C,P,{hz,speed:100,sec:.60});
 assert(x.progress>10&&x.kmh>64&&x.r._propRun.events.length===1,'draw rate changed contact to hard wall '+hz);}
const lifted=roadrun(q,C,P,{air:4.2,sec:.35});
assert.equal(lifted.r._propRun.events.length,0,'airborne wheels above a marker still strike it');
const reverse=roadrun(q,C,P,{dir:-1,startAfter:true,sec:.75,speed:33});
assert(reverse.hits.some(x=>x.kind==='marker')&&reverse.progress< -2.9,'reversing into marker hit an infinite wall');
const a=roadrun(q,C,P,{snap:true}),r=a.r,log=r._propRun,E=log.events[0];assert(E&&Number.isFinite(E.up)&&E.up>E.t&&!log.down.has(G),'marker must release when car clears');
while(r.t<E.up+.76){r.vel=0;r.side=0;r.slip=0;r.tick(1/120,{gas:0,auto:false});a.tape.capture(r);}
r.d=C.length-.03;r.lat=0;r.yaw=0;r.vel=16;r.running=true;r.tick(1/120,{gas:.3,auto:false});assert(r.done);a.tape.seal(r);assert(a.tape.playable);
const play=new q.RallyReplaySession(a.tape),rawEarth=new Float32Array(shapes['fir-pass'].a['earth.raw']);
const expected=rawEarth.slice(G.first,G.first+G.length);
let last=null,calls=0;const slots={ARRAY_BUFFER:0x8892,bindBuffer(target,buffer){assert.equal(target,0x8892);assert.equal(buffer,13)},
 bufferSubData(target,at,data){assert.equal(at,G.first*4,'wrote outside hit mesh');assert.equal(data.length,expected.length);last=new Float32Array(data);calls++}};
const sync=q.RallyBarriers.propRenderer(slots,13,shapes['fir-pass'].a['earth.raw']);
const bytes=e=>Buffer.from(e.buffer,e.byteOffset,e.byteLength);
function seek(t){play.seek(t);sync(play.frame(1.778,{}));}
seek(0);assert.equal(calls,0,'replay before hit already folded');
seek(E.t-a.tape.origin+.036);const mid=last.slice();assert.notDeepEqual(bytes(mid),bytes(expected));
seek(E.t-a.tape.origin+.13);const folded=last.slice();assert.notDeepEqual(bytes(mid),bytes(folded));
seek(0);assert.deepEqual(bytes(last),bytes(expected),'seek back did not restore the upright exact published mesh');
seek(E.t-a.tape.origin+.13);assert.deepEqual(bytes(last),bytes(folded),'seek forward produced a different fold');
const z=arr=>Math.max(...Array.from({length:arr.length/12},(_,k)=>arr[k*12+2]));
assert(z(folded)<z(expected)-.48,'marker still rendered upright');
for(let k=0;k<expected.length;k+=12){for(let j=6;j<12;j++)assert.equal(folded[k+j],expected[k+j],'UV/colour/material changed');}
const second=setup(q,C,P.d-5,P.l,70,0);assert.equal(second._propRun.down.size,0,'one car globally changed the stage geometry');
sync(second.frame(1.778,'chase'));assert.deepEqual(bytes(last),bytes(expected),'fresh car did not restore upright prop');
seek(E.up-a.tape.origin+.10);assert.notDeepEqual(bytes(last),bytes(folded),'no elastic rebound after car clears');
seek(E.up-a.tape.origin+.70);assert.deepEqual(bytes(last),bytes(expected),'spring never returned exactly upright');
r.done=false;assert(r.recover());assert.strictEqual(r._propRun,log,'road recovery created a new run');assert(log.events.includes(E),'recovery dropped the spring timeline');
r.reset(false);assert.notStrictEqual(r._propRun,log);assert.equal(r._propRun.down.size,0);
for(let i=0;i<3;i++){seek(E.t-a.tape.origin+.13);assert.deepEqual(bytes(last),bytes(folded));sync(r.frame(1.778,'chase'));assert.deepEqual(bytes(last),bytes(expected));}
// Heavier than the marker: park on it for 1.5s; it must neither throw
// the car nor spring upright underneath it. Move away, then come back.
const held=setup(q,C,P.d-5,P.l,70,0);for(let i=0;i<120&&!held._propRun.events.length;i++)held.tick(1/120,{auto:false});
const holdE=held._propRun.events[0];assert(holdE);
for(let i=0;i<180;i++){held.vel=0;held.side=0;held.slip=0;held.tick(1/120,{auto:false});}
assert(!Number.isFinite(holdE.up)&&held._propRun.events.length===1&&held._propRun.down.has(G));
held.vel=18;for(let i=0;i<140&&!Number.isFinite(holdE.up);i++)held.tick(1/120,{auto:false});assert(Number.isFinite(holdE.up));
held.d=P.d-5;held.lat=P.l;held.yaw=0;held.side=0;held.slip=0;held.vel=70/3.6;
for(let i=0;i<90&&held._propRun.events.length<2;i++)held.tick(1/120,{auto:false});
assert.equal(held._propRun.events[1].g,G,'cannot brush a recovered marker again');
console.table(rows);
console.log('Complete yielding-object inventory:',ranges);
console.log('PASS',n,'real packed contacts across eight stages and four chassis; symmetric bumper yaw:',neg.first.marker.w.toFixed(3),pos.first.marker.w.toFixed(3),
 'rad/s; forward/reverse, airborne and 20/30/60/120 Hz; actual authored heights, once-per-object impact. Rewound/restored/folded vertex range',
 expected.byteLength,'bytes;',calls,'verified VBO writes;',flexChecks,'matched no-pole speed comparisons, maximum extra loss',maxFlexLoss.toFixed(3),'km/h at 70 km/h entry; independent replay, recovery, rematch and second car.');
