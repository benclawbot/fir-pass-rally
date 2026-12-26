'use strict';
/* Independent production collision test. Actual world graph and static asset collision index; no source edits. */
const fs=require('fs'),vm=require('vm'),path=require('path'),zlib=require('zlib'),assert=require('assert/strict'),{performance}=require('perf_hooks'),crypto=require('crypto');
const dist=path.resolve(process.argv[3]||'dist'),base=path.resolve(process.argv[2]);
function boot(file,world=true){
 const s=fs.readFileSync(file,'utf8'),cut=s.indexOf('var Cn=');assert(cut>0);
 const ctx={console,TextDecoder,URLSearchParams,performance,location:{search:'?qa=1&car=works&damage=off'+(world?'&mode=world&x=-13367&z=-239':'')},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},atob:b=>Buffer.from(b,'base64').toString('binary')};
 vm.createContext(ctx);vm.runInContext('let _r=12345;Math.random=()=>((_r=(Math.imul(_r,1664525)+1013904223)>>>0)/4294967296);',ctx);
 vm.runInContext(s.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage,RallyBarriers,RallyWorld,RallyWorldTraffic,RallyRunTape,RallyReplaySession,RallyWorldWeather,RallyWorldAssets,WorldRender,Greenvale};})();',ctx);
 const q={...ctx.qa,D:ctx.RallyDamagePrototype,ctx,sha:crypto.createHash('sha256').update(s).digest('hex')};
 if(world){q.world=q.RallyWorld.get();const m=JSON.parse(fs.readFileSync(path.join(dist,'assets/openworld/world-assets.json'))),packed=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/openworld',m.pack))),asset=q.RallyWorldAssets.parse(new Uint8Array(packed));const gl=new Proxy({createBuffer:()=>({}),createFramebuffer:()=>({}),createTexture:()=>({}),createRenderbuffer:()=>({}),createVertexArray:()=>({})},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});q.renderer=q.WorldRender.create(gl,q.world,{'world.assets':asset},{small:false});}
 return q;
}
const plain=x=>JSON.parse(JSON.stringify(x)),q=boot(base),w=q.world,traffic=q.RallyWorldTraffic.active(w),edge=w.edges[6];assert(edge.length>300&&edge.surface==='tarmac');
const f=(x,y,h)=>[Math.sin(h)*x+Math.cos(h)*y,Math.cos(h)*x-Math.sin(h)*y],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function npcVel(n){return {x:n.vx??f(n.speed,n.side||0,n.heading)[0],z:n.vz??f(n.speed,n.side||0,n.heading)[1],angular:n.omega??n.angular??0};}
function briefImpact(n){const k=n.impact;return k?{age:k.age,remaining:k.remaining,strength:k.strength,correctionOnly:k.correctionOnly,mode:k.mode,coasting:k.coasting,target:k.target?{x:k.target.x,z:k.target.z}:null}:null;}
function snapshot(r,n){
 const p=q.RallyWorld.point(r.c,r.d,r.lat),h=r.c.pose.heading+r.yaw,vel=f(r.vel,r.side,h),st=q.D.state(r);
 return {player:{x:p[0],z:p[1],y:p[2],heading:h,vel:r.vel,side:r.side,vx:vel[0],vz:vel[1],slip:r.slip,d:r.d,lat:r.lat,hits:r.hits,impactSerial:r.impactSerial||0,trafficImpact:plain(r.lastTrafficImpact??null),recoveries:r.recoveries,clock:r.clock,t:r.t,done:r.done,dnf:!!r.damageDNF},npc:n?{id:n.id,kind:n.kind,x:n.x,z:n.z,y:n.y,heading:n.heading,s:n.s,speed:n.speed,velocity:npcVel(n),brake:n.brake,impact:briefImpact(n),lastImpact:plain(n.lastImpact??null)}:null,damage:{mode:st.mode,total:st.total,wrecked:st.wrecked,events:st.events?.length,sequence:st.sequence,lastContact:st.lastContact??null,health:plain(st.health??{})}};
}
function make(spec,mode='off',opts={}){
 q.RallyStage.activateVehicle(q.RallyStage.describeVehicle(spec.player||'works'));q.D.setMode(mode,true);const c=q.RallyWorld.createCourse(),r=new q.Sn(c);r.reset(false);r.running=true;traffic.cars().length=0;
 const n=traffic.add(edge,120,spec.dir??1,spec.npc||'bmw');assert(n);n.speed=spec.B;n.target=spec.B;n.brake=false;
 const h=n.heading,ah=wrap(h+(spec.angle??0)),[dx,dz]=f(spec.depth??-4.40,spec.lat??0,h);c.pose={x:n.x+dx,y:n.z+dz,heading:ah};r.d=0;r.lat=0;r.yaw=0;r.vel=spec.A;r.gear=spec.A<3?1:spec.A>35?5:3;r.rev=spec.A>30?6200:3800;r.side=spec.side??0;r.slip=spec.slip??0;
 if(opts.clear)traffic.cars().length=0;c.weatherElapsed=45;c.weather=q.RallyWorldWeather.sample(45,{x:c.pose.x,z:c.pose.y,world:w});return {r,n};
}
function obbOverlap(a,b,dims){
 const fa=[Math.sin(a.heading),Math.cos(a.heading)],sa=[fa[1],-fa[0]],fb=[Math.sin(b.heading),Math.cos(b.heading)],sb=[fb[1],-fb[0]];
 const ax=a.x+fa[0]*(dims[1]-dims[2])*.5,az=a.z+fa[1]*(dims[1]-dims[2])*.5,hx=dims[0],hy=(dims[1]+dims[2])*.5,bw=q.RallyWorldTraffic.byType[b.kind].width*.5,bl=q.RallyWorldTraffic.byType[b.kind].length*.5,dot=(v,z)=>v[0]*z[0]+v[1]*z[1];let pen=Infinity;
 for(const n of [fa,sa,fb,sb]){const sep=Math.abs((ax-b.x)*n[0]+(az-b.z)*n[1]),p=hx*Math.abs(dot(sa,n))+hy*Math.abs(dot(fa,n))+bw*Math.abs(dot(sb,n))+bl*Math.abs(dot(fb,n))-sep;pen=Math.min(pen,p);}return Math.max(0,pen);
}
const cases=[
 {id:'rear-end-slower',A:30,B:15,depth:-4.4},
 {id:'matched-speed-contact',A:18,B:18,depth:-4.4},
 {id:'separating',A:12,B:18,depth:-4.4},
 {id:'parked-npc',A:20,B:0,depth:-4.4},
 {id:'npc-hits-player',A:0,B:15,depth:4.4},
 {id:'head-on-medium',A:20,B:20,depth:4.4,angle:Math.PI},
 {id:'sideswipe',A:22,B:18,depth:.9,lat:-1.72,side:4},
 {id:'glancing-20deg',A:22,B:14,depth:-3.4,lat:-1.55,angle:.349,side:2},
 {id:'overtake-clean',A:30,B:18,depth:-.8,lat:-2.6},
 {id:'small-impact',A:15,B:13,depth:-4.4},
 {id:'rear-end-ferrari',A:35,B:18,depth:-4.30,player:'ferrari',npc:'bmw'},
 {id:'light-i20-vs-ferrari',A:28,B:12,depth:-4.25,player:'i20',npc:'ferrari'},
 {id:'bmw-vs-ferrari',A:26,B:12,depth:-4.4,player:'bmw',npc:'ferrari'},
 {id:'severe-head-on',A:58,B:22,depth:4.4,angle:Math.PI}
];
const report={sha:q.sha,direct:[],integrated:[],recovers:[],barrier:[],wrc:[],benchmark:[],laneRecovery:[],rate:[],noContact:[]};
for(const s of cases)for(const mode of ['off','surface','full']){
 const {r,n}=make(s,mode),before=snapshot(r,n),t0=performance.now();q.RallyWorld.contact(r,1/120);const ms=performance.now()-t0,after=snapshot(r,n);
 assert([after.player.vel,after.player.side,after.player.slip,after.npc.speed,after.npc.x,after.npc.z].every(Number.isFinite));
 const massA=q.D.profiles[s.player||'works'].mass,massB=q.D.trafficMass[s.npc||'bmw'],delta={a:[after.player.vx-before.player.vx,after.player.vz-before.player.vz],b:[after.npc.velocity.x-before.npc.velocity.x,after.npc.velocity.z-before.npc.velocity.z],heading:wrap(after.player.heading-before.player.heading)};delta.momentum=[massA*delta.a[0]+massB*delta.b[0],massA*delta.a[1]+massB*delta.b[1]];
 const dims=q.D.profiles[s.player||'works'].dims,overlap={before:obbOverlap(before.player,before.npc,dims),after:obbOverlap(after.player,after.npc,dims)};
 report.direct.push({id:s.id,mode,model:s.player||'works',npc:s.npc||'bmw',massA,massB,before,after,overlap,delta,ms});
}
const moving=[{id:'rear-end-moving',A:30,B:15,depth:-9},{id:'parked-moving',A:20,B:0,depth:-9},{id:'head-on-moving',A:20,B:20,depth:9,angle:Math.PI},{id:'side-moving',A:20,B:18,depth:.6,lat:-2.08,side:5},{id:'safe-overtake',A:27,B:18,depth:-7,lat:-2.7},{id:'equal-speed',A:17,B:17,depth:-9},{id:'severe-moving',A:58,B:22,depth:9,angle:Math.PI},{id:'fast-cross',A:97,B:12,depth:.5,lat:-9,angle:Math.PI/2}];
const step=(r,dt=1/120,input={auto:false,gas:0,brake:0,turn:0,slide:0})=>{q.RallyWorldWeather.advance(r,dt);r.tick(dt,input);};
for(const s of moving)for(const mode of ['off','surface','full']){
 const {r,n}=make(s,mode),trace=[],hits=[];let serial=0,first=null,wreckAt=null;
 for(let i=0;i<120;i++){const before=snapshot(r,n);step(r);const after=snapshot(r,n);assert([after.player.vel,after.player.side,after.player.slip,after.npc.speed].every(Number.isFinite));
  trace.push({i,t:r.t,playerX:after.player.x,playerZ:after.player.z,playerHeading:after.player.heading,npcX:after.npc.x,npcZ:after.npc.z,overlap:obbOverlap(after.player,after.npc,q.D.profiles[s.player||'works'].dims),velocity:after.player.vel,side:after.player.side,npcSpeed:after.npc.speed,sep:Math.hypot(after.player.x-after.npc.x,after.player.z-after.npc.z),slip:after.player.slip,npcHeading:after.npc.heading,npcV:after.npc.velocity,hit:after.player.impactSerial,damage:after.damage.total,wrecked:after.damage.wrecked});
  if(after.player.impactSerial!==serial||after.damage.sequence!==before.damage.sequence){hits.push({i,before,after});first??=i;}if(after.damage.wrecked&&wreckAt===null)wreckAt=r.t;serial=after.player.impactSerial;
 }
 report.integrated.push({id:s.id,mode,first,wreckAt,end:snapshot(r,n),hits,trace});
 if(mode==='full'&&wreckAt!==null){const wi=r.c.world,ti=q.RallyWorldTraffic.active(w);let repairedAt=null;for(let k=0;k<960;k++){step(r);if(!q.D.state(r).wrecked){repairedAt=r.t;break;}}report.recovers.push({id:s.id,wreckAt,repairedAt,worldSame:wi===r.c.world,trafficSame:ti===q.RallyWorldTraffic.active(w),end:snapshot(r,n)});}
}
{
 const {r,n}=make(cases.find(x=>x.id==='severe-head-on'),'full');q.RallyWorld.contact(r,1/120);const wrecked=q.D.state(r).wrecked,wreckAt=r.t,wi=r.c.world,ti=q.RallyWorldTraffic.active(w);let repairedAt=null;
 if(wrecked)for(let i=0;i<960;i++){step(r);if(!q.D.state(r).wrecked){repairedAt=r.t;break;}}
 report.recovers.push({id:'direct-severe',wrecked,wreckAt,repairedAt,worldSame:wi===r.c.world,trafficSame:ti===q.RallyWorldTraffic.active(w),end:snapshot(r,n)});
}
for(const id of ['rear-end-slower','sideswipe','matched-speed-contact','separating']){
 const s=cases.find(x=>x.id===id),{r,n}=make(s,'off');q.RallyWorld.contact(r,1/120);const start=snapshot(r,n),trace=[],h=n.heading;
 for(let i=0;i<720;i++){traffic.update(1/120,{x:n.x-Math.sin(h)*80,z:n.z-Math.cos(h)*80,heading:h,speed:0,length:4.7,width:1.85});if(i%12===0||i===719){const road=w.nearestRoad(n.x,n.z,100),p=road?.edge?q.RallyWorldTraffic.locate(road.edge,road.distanceAlong,n.dir):q.RallyWorldTraffic.locate(n.edge,n.s,n.dir);trace.push({t:(i+1)/120,speed:n.speed,x:n.x,z:n.z,heading:n.heading,laneGap:Math.hypot(n.x-p.x,n.z-p.z),headingError:Math.abs(wrap(n.heading-p.heading)),angular:npcVel(n).angular,impact:briefImpact(n),velocity:npcVel(n),brake:n.brake});}}
 report.laneRecovery.push({id,start,trace});
}
for(const hz of [30,60,120]){const {r,n}=make({A:30,B:15,depth:-9},'off');let first=null,last=null;for(let i=0;i<hz;i++){step(r,1/hz);const z=snapshot(r,n);if(z.player.impactSerial&&!first)first={i,z};last=z;}report.rate.push({hz,first,last});}
for(const mode of ['empty','nearby-no-contact','contact']){
 const s={A:mode==='contact'?30:18,B:15,depth:mode==='contact'?-4.4:-18},{r,n}=make(s,'off',{clear:mode==='empty'}),pose={...r.c.pose},npc=Object.fromEntries(Object.entries(n).filter(([k,v])=>typeof v==='number'||typeof v==='boolean'));
 const times=[];for(let i=0;i<2200;i++){r.c.pose=pose;Object.assign(n,npc);r.d=0;r.lat=0;r.yaw=0;r.side=0;r.vel=s.A;r.slip=0;r.cooldown=0;r.impactSerial=0;r.lastTrafficImpact=null;n.impact=null;delete n.vx;delete n.vz;delete n.omega;const t0=performance.now();q.RallyWorld.contact(r,1/120);const dt=performance.now()-t0;if(i>=200)times.push(dt);}times.sort((a,b)=>a-b);report.benchmark.push({mode,count:times.length,p50:times[1000],p95:times[1900],p99:times[1980],mean:times.reduce((a,b)=>a+b,0)/times.length});
}
// Actual no-contact nearby road path + weather, beams and vehicle pose.
{const {r,n}=make({A:15,B:22,depth:-35},'off');for(let i=0;i<240;i++){step(r,1/120,{auto:false,gas:.35,brake:0,turn:0,slide:0});if(i%12===0){const f=r.frame(16/9,'chase');report.noContact.push({r:snapshot(r,n),weather:f.weather,eye:f.eye,vp:f.view,water:f.vehicle?.waterAccel});}}}
let wall;for(const e of w.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];wall=q.WorldRender.colliders(w,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(wall)break;}if(wall)break;}
assert(wall);
for(const s of [20,80,175]){const {r}=make({A:0,B:0},'surface',{clear:true}),h=wall.heading,dx=-Math.sin(h),dz=Math.cos(h);r.c.pose={x:wall.x+dx*2.25,y:wall.z+dz*2.25,heading:Math.atan2(-dx,-dz)};r.vel=s/3.6;r.gear=3;const trace=[];for(let i=0;i<60;i++){step(r);const x=snapshot(r,null);trace.push({p:x.player,total:x.damage.total,events:x.damage.events});}report.barrier.push({s,trace});}
const wr=boot(base,false);wr.RallyStage.activateVehicle(wr.RallyStage.describeVehicle('works'));const desc=wr.RallyStage.find('panzerplatte'),p=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/stage-tour',desc.pack))),course=wr.RallyStage.parse(p.buffer.slice(p.byteOffset,p.byteOffset+p.byteLength),desc)['course.json'];
for(const mode of ['off','surface','full']){wr.D.setMode(mode);const a=new wr.Sn(course);a.reset(false);a.running=true;a.d=400;a.vel=21;a.gear=3;const trace=[];for(let i=0;i<360;i++){a.tick(1/120,{gas:.42,brake:0,turn:0,slide:0,auto:false});const st=wr.D.state(a);trace.push([a.d,a.lat,a.vel,a.side,a.slip,a.yaw,a.rev,a.gear,a.hits,a.done,st.total]);}report.wrc.push({mode,trace});}
console.log(JSON.stringify(report,null,2));
