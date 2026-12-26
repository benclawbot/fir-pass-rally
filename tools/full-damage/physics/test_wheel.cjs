'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib'),path=require('node:path');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../../dist/rally.js'),'utf8');
const dist=path.resolve(process.argv[3]||path.join(__dirname,'../../../dist'));
const ctx={console,TextDecoder,URLSearchParams,location:{search:'?car=works'}};
vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';this.q={Sn,ie,RallyStage};})();',ctx);
const q=ctx.q,D=ctx.RallyDamagePrototype;
const st=q.RallyStage.find('fafe'),raw=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/stage-tour',st.pack))),a=q.RallyStage.parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),st);q.RallyStage.prepareBackdrop(a);const c=a['course.json'];
function locate(x,y){let nearest=Infinity,d=0;for(let i=-15;i<c.length+2;i+=2){const [a,b]=c.road[i+50],el=(a-x)**2+(b-y)**2;if(el<nearest){nearest=el;d=i}}
 for(let i=0;i<8;i++){const [a,b,z,h]=q.ie(c,d);d+=Math.max(-3,Math.min(3,(x-a)*Math.sin(h)+(y-b)*Math.cos(h)));}
 const [a,b,z,h,,w]=q.ie(c,d);return {d,l:(x-a)*Math.cos(h)-(y-b)*Math.sin(h),w};}
const p=c.roadside.shapes.filter(o=>o.kind==='stone'&&o.p&&o.b[5]-o.b[4]>.12&&o.b[5]-o.b[4]<.65).map(g=>({g,...locate((g.b[0]+g.b[1])*.5,(g.b[2]+g.b[3])*.5)})).filter(o=>Math.abs(o.l)<10).sort((a,b)=>Math.abs(a.d-261.70)+Math.abs(a.l+5.788)-Math.abs(b.d-261.70)-Math.abs(b.l+5.788))[0];assert(p);console.error('actual closest packed low stone face',p.d,p.l,p.g.b);
function run(m,d,lat,v,side,yaw,sec=.42){
 D.setMode(m);const r=new q.Sn(c);r.reset(false);r.d=d;r.lat=lat;r.vel=v;r.side=side;r.yaw=yaw;r.gear=3;r.skid={wheel:v,frontWheel:v,accel:0,settle:0};
 const t=[];for(let j=0;j<120*sec&&!r.done;j++){r.tick(1/120,{auto:false});t.push([r.d,r.lat,r.vel,r.side,r.yaw,r.slip,r.hits,r.clock,r.done]);}
 return {r,s:D.state(r),t};
}
// Real side slide toward the actual packed low-stone. The low sample is
// known to be rideable, not a tall wall. Search initial pose, never alter
// existing collision geometry or velocities after the first tick.
let fixture;
search:for(const offset of [1.27,1.1,1.45,-1.27,-1.1,-1.45,.9,-.9])for(const side of [-18,-24,-30,-12])for(const dx of [1.30,1.5,1.72,2.0])for(const v of [0,2,6]){
 const args=[p.d-offset,p.l+dx,v,side,0];
 const g=run('surface',...args),e=g.s.events.find(e=>e.wheelEvidence);
 if(e){fixture={args,e,g};break search;}
}
assert(fixture,'No genuine wheel-local low stone collision reproduced');
const {args,e,g}=fixture,off=run('off',...args),surface=run('surface',...args);
assert.deepEqual(off.t,surface.t);assert(e.wheelEvidence.top>0&&e.wheelEvidence.top<.758&&e.wheelEvidence.distance2<=1);
assert(['fl','fr','rl','rr'].includes(e.zone));assert(surface.s[e.zone]>0);
assert.equal(surface.s.events.filter(z=>z.bodyB===e.bodyB).length,1);
assert.equal(surface.s.total,surface.s.events.reduce((n,e)=>n+e.delta,0));
console.log(JSON.stringify({fixture:args,stone:p.g.b,damage:e,wheel:surface.s[e.zone],physicalParity:true},null,2));
// Controlled repeat fixture. Reposition only BETWEEN discrete collision trials
// and move to genuinely separated road geometry for 0.3 s; no injected damage.
D.setMode('full');const repeated=new q.Sn(c);repeated.reset(false);
const repeats=[];
for(let j=0;j<5&&!repeated.done&&!(D.state(repeated).health.punctureMask&1);j++){
 Object.assign(repeated,{d:args[0],lat:args[1],vel:args[2],side:args[3],yaw:args[4],slip:0,gear:3,shift:0,
  steer:0,roadWheelAngle:null,airWorld:null,air:0,airV:0,airborne:false,bump:0,bumpV:0,heave:0,grade:0,off:1,
  skid:{wheel:args[2],frontWheel:args[2],accel:0,settle:0}});
 const old=D.state(repeated).sequence;
 for(let t=0;t<50&&!repeated.done&&D.state(repeated).sequence===old;t++)repeated.tick(1/120,{auto:false});
 const newEvent=D.state(repeated).events.at(-1);
 assert(D.state(repeated).sequence>old&&newEvent.wheelEvidence&&newEvent.zone==='fl');
 repeats.push({episode:newEvent.episode,delta:newEvent.delta,fl:D.state(repeated).fl,total:D.state(repeated).total});
 if(D.state(repeated).health.punctureMask&1)break;
 // Verify actual clearance before recontact; elapsed time alone never resets.
 Object.assign(repeated,{d:args[0]+15,lat:0,yaw:0,vel:0,side:0,slip:0,skid:null,airWorld:null,air:0,airborne:false});
 for(let t=0;t<36;t++)repeated.tick(1/120,{auto:false});
}
const rs=D.state(repeated);assert(rs.health.punctureMask&1,'four real wheel strikes did not puncture');assert(!rs.wrecked&&rs.total<1,'wheel puncture must occur before structural wreck');assert(new Set(repeats.map(r=>r.episode)).size===repeats.length);assert.equal(rs.health.punctureMask,1);assert(rs.health.rollingResistance>0&&rs.health.steeringPull<0);
console.log(JSON.stringify({repeatedRealContacts:repeats,punctureMask:rs.health.punctureMask,pullDegrees:rs.health.steeringPull*180/Math.PI,rollingResistance:rs.health.rollingResistance,wrecked:rs.wrecked},null,2));
