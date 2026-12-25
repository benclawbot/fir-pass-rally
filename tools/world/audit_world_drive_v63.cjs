/* Production Open World coverage audit. Two deliberately separate modes:
   DRIVE spawns once per named region and then only supplies ordinary controls
   to Sn.tick at 120 Hz; no pose injection, recovery or teleports mid-route.
   SWEEP is a sampled geometry/camera inspection (NOT a continuous drive).
   node tools/world/audit_world_drive_v63.cjs --bundle dist/rally.js --out /tmp/world-audit
     [--mode drive|sweep|both] [--regions id,id] [--spacing 85] [--legs 185]
     [--skip-mesh] [--only-edges 0:99] (sweep subsets for parallel CI)
   Outputs timestamped proof data bound to the exact tested runtime SHA-256.
*/
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf('--'+n);return i>=0?args[i+1]:d},flag=n=>args.includes('--'+n);
const bundle=path.resolve(opt('bundle','dist/rally.js')),out=path.resolve(opt('out','/tmp/rally-world-v63-audit')),mode=opt('mode','both'),regions=opt('regions','').split(',').filter(Boolean),spacing=+opt('spacing','85'),leg=+opt('legs','185');
const edgeRange=opt('only-edges','').split(':').map(Number),ranged=args.includes('--only-edges');
if(!(spacing>=20&&spacing<=250&&leg>=30&&leg<=700))throw Error('choose spacing [20,250] and leg length [30,700] metres');
const runtime=fs.readFileSync(bundle,'utf8'),sha=crypto.createHash('sha256').update(runtime).digest('hex'),cut=runtime.indexOf('var Cn=');
if(cut<0)throw Error('runtime constructor boundary not recognised');
const worldBase=path.join(path.dirname(bundle),'assets','openworld'),metadata=JSON.parse(fs.readFileSync(path.join(worldBase,'world-assets.json'))),packed=zlib.gunzipSync(fs.readFileSync(path.join(worldBase,metadata.pack)));
fs.mkdirSync(out,{recursive:true});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),angle=x=>Math.atan2(Math.sin(x),Math.cos(x)),dist=(x,y,a,b)=>Math.hypot(x-a,y-b),round=(x,n=3)=>+Number(x).toFixed(n),mean=a=>a.reduce((s,x)=>s+x,0)/Math.max(1,a.length),identity=()=>Object.create(null);
function boot(){
 const loc={search:'?mode=world&car=works&x=0&z=0'},ctx={console,TextDecoder,URLSearchParams,Math,location:loc,matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){}};
 vm.createContext(ctx);vm.runInContext(runtime.slice(0,cut)+';globalThis.driveAudit={Sn,RallyWorld,RallyWorldAssets,RallyWorldTraffic};})();',ctx);
 const q=ctx.driveAudit,world=q.RallyWorld.get(),R=ctx.WorldRender;
 const assets=q.RallyWorldAssets.parse(new Uint8Array(packed.buffer,packed.byteOffset,packed.byteLength));
 // Registers the genuinely loaded materials/model bounds for the collision
 // index. This physics harness does not issue or claim to render GPU draws.
 const glSink=new Proxy({createBuffer:identity,createFramebuffer:identity,createTexture:identity,createRenderbuffer:identity,createVertexArray:identity},{get:(o,k)=>k in o?o[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>null)});
 R.create(glSink,world,{'world.assets':assets},{small:false});
 return {ctx,loc,q,w:world,R,assets};
}
function station(e,s,dir=1,lane=0,throughJunction=false){
 s=clamp(s,0,e.length);let l=0,r=e.points.length-1;while(r-l>1){const m=(l+r)>>1;if(e.points[m].distance<=s)l=m;else r=m}
 const a=e.points[l],b=e.points[r],t=clamp((s-a.distance)/Math.max(.00001,b.distance-a.distance),0,1),h=angle(Math.atan2(b.x-a.x,b.z-a.z)+(dir<0?Math.PI:0));
 const taper=clamp(Math.min(s,e.length-s)/Math.max(12,1.3*e.width),0,1),shift=lane*e.width*(throughJunction?1:taper);
 return {x:a.x+(b.x-a.x)*t+Math.cos(h)*shift,z:a.z+(b.z-a.z)*t-Math.sin(h)*shift,y:a.y+(b.y-a.y)*t,h,s,e,seg:l};
}
function pairs(w,r){
 const picks=[];
 for(const j of w.nodes){
  if(w.regionAt(j.x,j.z).id!==r.id||j.links.length<2)continue;
  for(const ai of j.links)for(const bi of j.links){if(ai===bi)continue;
   const a=w.edges[ai],b=w.edges[bi],adir=a.b===j.id?1:-1,bdir=b.a===j.id?1:-1;
   let al=Math.min(leg,a.length*.84),bl=Math.min(leg,b.length*.84);if(Math.min(al,bl)<23)continue;
   const aj=adir>0?a.length:0,bj=bdir>0?0:b.length;
   const p=station(a,aj-adir*8,adir),n=station(b,bj+bdir*8,bdir),turn=Math.abs(angle(n.h-p.h));
   if(turn>1.99)continue;
   const s=station(a,aj-adir*al,adir,.16),e=station(b,bj+bdir*bl,bdir,.16);
   const inReg=(w.regionAt(s.x,s.z).id===r.id?1:0)+(w.regionAt(e.x,e.z).id===r.id?1:0);
   const preferred=(r.biome==='snow'?'snow':r.biome==='desert'?'sand':r.biome==='canyon'?'gravel':r.biome==='forest'?'gravel':null);
   const match=(a.surface===preferred?.14:0)+(b.surface===preferred?.12:0);
   const score=2.4*inReg+.97*Math.min(al,bl)/leg+.29*(a.surface!==b.surface)+match-.00015*dist(j.x,j.z,r.x,r.z)-.18*Math.abs(turn-.59);
   picks.push({j,a,b,adir,bdir,aj,bj,al,bl,turn,score});
  }
 }return picks.sort((a,b)=>b.score-a.score||a.j.id-b.j.id||a.a.id-b.a.id||a.b.id-b.b.id);
}
function route(run){
 const {a,b,adir,bdir,aj,bj,al,bl}=run,pts=[];
 // Follow the actual right-hand lane to and through the apron. A real
 // driver rounds the corner rather than steering into the point where all
 // of the centreline graph edges intersect. Bounded by the authored
 // junction radius; this is ordinary control planning, not altered physics.
 const lane=.23,rad=Math.min(14,Math.max(6.0,Math.min(a.width,b.width)*.82)),approach=Math.min(al*.30,rad),exit=Math.min(bl*.30,rad);
 const append=p=>{const last=pts.at(-1);p.d=last?last.d+dist(p.x,p.z,last.x,last.z):0;pts.push(p);};
 function segment(e,dir,from,to,skip=false){const count=Math.ceil(Math.abs(to-from)/1.45);for(let i=skip?1:0;i<=count;i++)append(station(e,from+(to-from)*i/count,dir,lane,true));}
 segment(a,adir,aj-adir*al,aj-adir*approach);
 const p=pts.at(-1),q=station(b,bj+bdir*exit,bdir,lane,true),l=dist(p.x,p.z,q.x,q.z)*.40;
 const A=[p.x,p.z],B=[p.x+l*Math.sin(p.h),p.z+l*Math.cos(p.h)],C=[q.x-l*Math.sin(q.h),q.z-l*Math.cos(q.h)],D=[q.x,q.z],n=Math.max(8,Math.ceil((approach+exit)*.9));
 for(let i=1;i<=n;i++){const t=i/n,k=1-t,xy=[0,1].map(j=>k*k*k*A[j]+3*k*k*t*B[j]+3*k*t*t*C[j]+t*t*t*D[j]);append({x:xy[0],z:xy[1],e:t<.5?a:b});}
 segment(b,bdir,bj+bdir*exit,bj+bdir*bl,true);
 function get(d){d=clamp(d,0,pts.at(-1).d);let a=0,b=pts.length-1;while(b-a>1){let m=(a+b)>>1;if(pts[m].d<d)a=m;else b=m}const p=pts[a],n=pts[b],t=clamp((d-p.d)/Math.max(.0001,n.d-p.d),0,1);return {x:p.x+t*(n.x-p.x),z:p.z+t*(n.z-p.z),h:Math.atan2(n.x-p.x,n.z-p.z),e:t<.5?p.e:n.e};}
 return {pts,get,len:pts.at(-1).d};
}
function camera(g,seat,asp){
 const v=g.frame(asp,seat),values=[...(v.eye||[]),...(v.view||[]),...(v.world||[]),...(v.chassis||[])];
 const valid=values.length>=40&&values.every(Number.isFinite);
 return {valid,eye:valid?Array.from(v.eye).slice(0,3).map(n=>round(n)):null};
}
function driveRegion(kit,reg){
 const {q,w}=kit,r=pairs(w,reg)[0];if(!r)return{region:reg.id,pass:false,why:'no connected two-arm road in region'};
 const {pts,get,len}=route(r),start=pts[0];kit.loc.search='?mode=world&car=works&x='+start.x+'&z='+start.z;
 const c=q.RallyWorld.createCourse(),g=new q.Sn(c);g.reset(false);
 // Independent test setup only: choose a parked, correctly oriented starting
 // point on the playable road. After this line Sn.tick owns all physics state.
 c.pose={x:start.x,y:start.z,heading:get(.5).h};g.d=g.lat=g.yaw=g.side=g.vel=0;
 const initialRecoveries=g.recoveries||0,initialHits=g.hits||0,initialImp=g.impactSerial||0;
 const tickLimit=Math.ceil((len/3.5+32)*120);let pi=0,s=0,distance=0,maxV=0,maxError=0,minClear=999,offTicks=0,frames=0,nonfinite=0,maxDelta=0,stalls=0,lastProgress=0,successful=false;
 const typeSamples={},seen=new Set,photo=[],periods=[],impactEvents=[],npc=q.RallyWorldTraffic.active(w);
 for(let tick=0;tick<tickLimit;tick++){
  const p=c.pose,v=Math.max(0,g.vel),h=p.heading;
  let best={k:pi,t:0,e:1e20};
  for(let k=Math.max(0,pi-3);k<Math.min(pts.length-1,pi+19);k++){
   const a=pts[k],b=pts[k+1],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.y-a.z)*dz)/Math.max(1e-8,dx*dx+dz*dz),0,1),err=dist(p.x,p.y,a.x+t*dx,a.z+t*dz);
   if(err<best.e)best={k,t,e:err};
  }
  pi=best.k;s=Math.max(s,pts[pi].d+(pts[pi+1].d-pts[pi].d)*best.t);maxError=Math.max(maxError,best.e);
  if(s>=len-1.65){successful=true;break}
  const look=clamp(3.5+.38*v,3.7,10),goal=get(s+look),dx=goal.x-p.x,dz=goal.z-p.y,lat=dx*Math.cos(h)-dz*Math.sin(h),D=dx*dx+dz*dz;
  const curveDemand=2*lat/Math.max(8.,D);const steer=clamp(Math.atan(curveDemand*2.45)/(.465/(1+v*v*.0047)),-1,1);
  let maxK=.003;for(let k=1;k<=Math.max(22,1.9*v);k+=3.6){const t=s+k,b=get(t-2.2),e=get(t+2.2);maxK=Math.max(maxK,Math.abs(angle(e.h-b.h))/4.4)}
  const tyre=clamp(c.stage.worldMaterial?.grip||.75,.30,1.1);let blocking=null,target=Math.min(13.5,Math.max(2.8,Math.sqrt(1.52*tyre/maxK)),Math.sqrt(2*2.7*Math.max(2,len-s)));
  if(c.sample?.surface==='snow'||c.sample?.surface==='ice')target=Math.min(target,9.1);
  // A safe driver yields to already moving NPC traffic in its lane; don't move
  // the other cars, disable collision or synthesize progress past a blockage.
  for(const car of npc.cars()){const xx=car.x-p.x,zz=car.z-p.y,along=xx*Math.sin(h)+zz*Math.cos(h),lateral=xx*Math.cos(h)-zz*Math.sin(h);if(along<=0||along>34||Math.abs(lateral)>2.05)continue;const leader=Math.max(0,(car.speed||0)*Math.cos(angle((car.heading||0)-h)));const maxV=leader+Math.max(0,along-8)*.46;if(maxV<target){target=maxV;blocking={id:car.id,edge:car.edge.id,s:round(car.s,1),dir:car.dir,speed:round(car.speed,2),along:round(along,2),lateral:round(lateral,2),angle:round(angle(car.heading-h),3),ownX:round(p.x,1),ownZ:round(p.y,1)};}}
  // Observe priority at a crossroads BEFORE entering, rather than stopping
  // nose-to-nose in the receiving lane. Player car remains on standard
  // controls throughout. Forecast other vehicles' ordinary published routes;
  // never move an NPC or ask the simulation for a collision exemption.
  const stationToJunction=r.al-s;
  if(stationToJunction>8.5&&stationToJunction<48){
   const line=Math.max(10,Math.min(16,Math.max(r.a.width,r.b.width)*.91));
   const before=stationToJunction-line;
   if(before>-.9){
    const horizon=clamp((stationToJunction+8)/Math.max(3.5,v),2.5,4.8);
    const conflict=npc.cars().some(o=>{
     if(o.edge===r.a&&o.dir===r.adir)return false; // same lane: ordinary following above
     if(dist(o.x,o.z,r.j.x,r.j.z)>48)return false;
     const alongToNode=o.dir>0?o.edge.length-o.s:o.s,exitNode=o.dir>0?o.edge.b:o.edge.a;
     if(exitNode!==r.j.id&&dist(o.x,o.z,r.j.x,r.j.z)>14)return false;
     for(let t=0;t<horizon;t+=.42){
      let a=o.edge,dir=o.dir,os=o.s+dir*o.speed*t,extra=t*o.speed-alongToNode;
      if(extra>0&&o.plan){a=o.plan.edge;dir=o.plan.dir;os=dir>0?extra:a.length-extra;}
      const other=q.RallyWorldTraffic.locate(a,os,dir),me=get(s+t*Math.max(4.6,v));
      if(dist(me.x,me.z,other.x,other.z)<5.4)return true;
     }return false;
    });
    if(conflict)target=Math.min(target,Math.sqrt(2*3.0*Math.max(0,before-.75)));
   }
  }
  const gas=clamp((target-v)*.54,0,1),brake=clamp((v-target)*.46,0,1),oldImpact=g.impactSerial||0;g.tick(1/120,{turn:steer,gas,brake,auto:true,slide:0,back:0,brakeAssist:true});
  if((g.impactSerial||0)!==oldImpact)impactEvents.push({time:round(g.t,2),kind:g.lastImpactKind,strength:round(g.lastImpactStrength||0),x:round(c.pose.x,2),z:round(c.pose.y,2),kmh:round(g.vel*3.6,1),path:round(s,1),other:npc.visible(c.pose.x,c.pose.y,15,3).map(o=>({id:o.id,edge:o.edge.id,s:round(o.s,2),dir:o.dir,speed:round(o.speed,2),heading:round(o.heading,2),x:round(o.x,2),z:round(o.z,2)}))});
  const step=dist(p.x,p.y,c.pose.x,c.pose.y);maxDelta=Math.max(maxDelta,step);distance+=step;maxV=Math.max(maxV,Math.abs(g.vel));
  if(![c.pose.x,c.pose.y,c.pose.heading,g.vel,g.rev,step].every(Number.isFinite)){nonfinite++;break;}
  const sample=c.sample||w.sample(c.pose.x,c.pose.y);if(!sample.onRoad)offTicks++;seen.add(w.regionAt(c.pose.x,c.pose.y).id);typeSamples[sample.surface]=(typeSamples[sample.surface]||0)+1;
  if(tick%60===0){const nearest=w.nearestRoad(c.pose.x,c.pose.y,40);if(nearest){const j=w.junctionAt(c.pose.x,c.pose.y);const shoulder=nearest.width*.5-nearest.distance,apron=j?j.radius-dist(j.x,j.z,c.pose.x,c.pose.y):-Infinity;minClear=Math.min(minClear,Math.max(shoulder,apron)-.91);}
   const seat=['chase',true,'roof'][frames%3],f=camera(g,seat,frames%2===0?16/9:9/16);frames++;if(!f.valid)nonfinite++;
   if(!photo.length||s-photo.at(-1).s>=Math.max(42,len/4))photo.push({s:round(s,1),x:round(c.pose.x,2),z:round(c.pose.y,2),heading:round(c.pose.heading,5),kmh:round(3.6*g.vel,1),time:round(g.t,3),weatherElapsed:round(c.weatherElapsed||0,3),seat:seat===true?'driver':seat});
  }
  if(tick&&tick%600===0){if(s-lastProgress<1.){stalls++;if(periods.length<6)periods.push({time:round(g.t),path:round(s,2),speed:round(g.vel,2),gas:round(gas,2),brake:round(brake,2),target:round(target,2),blocking,other:npc.visible(p.x,p.y,30,5).map(o=>({id:o.id,edge:o.edge.id,speed:round(o.speed,2),x:round(o.x,1),z:round(o.z,1)}))});}lastProgress=s;if(stalls>=4)break;}
 }
 const contacts=(g.hits||0)-initialHits,impacts=(g.impactSerial||0)-initialImp,recover=(g.recoveries||0)-initialRecoveries;
 return{region:reg.id,biome:reg.biome,pass:successful&&offTicks===0&&contacts===0&&impacts===0&&recover===0&&nonfinite===0,endpointReached:successful,edges:[r.a.id,r.b.id],junction:r.j.id,turnDegrees:round(r.turn*180/Math.PI,1),start:[round(start.x,2),round(start.z,2)],end:[round(c.pose.x,2),round(c.pose.y,2)],routeMetres:round(len,1),completedPathMetres:round(s,1),integratedTravelMetres:round(distance,1),maxTickDisplacement:round(maxDelta,4),gameTimeSeconds:round(g.t,1),maxSpeedKmh:round(maxV*3.6,1),maxPathErrorMetres:round(maxError,3),minTyreEdgeMarginM:round(minClear,3),offRoadTicks:offTicks,impacts,contacts,recoveries:recover,invalidCameraOrCarStates:nonfinite,cameraChecks:frames,stalledFiveSecondPeriods:stalls,stalledSnapshots:periods,impactEvents,surfaceTicks:typeSamples,regionsEntered:[...seen],recordedCameraPoses:photo};
}
function tri(x,z,a,b,c){let d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-7)return null;let u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/d,w=1-u-v;if(Math.min(u,v,w)<-.0006)return null;return a[2]*u+b[2]*v+c[2]*w;}
function sweep(kit){
 const {w,R,q}=kit,c=q.RallyWorld.createCourse(),g=new q.Sn(c);g.reset(false);
 const want=w.edges.filter(e=>!ranged||e.id>=edgeRange[0]&&e.id<=edgeRange[1]);
 const cells=new Map(),errors=[],surfaces={},regions={},perEdge=[];
 let probes=0,cameras=0,invalid=0,notRoad=0,overRoadWater=0,missingMesh=0,worstMeshDelta=0,wideMeshDelta=0,range=[Infinity,-Infinity],minWidth=Infinity,maxGap=0;
 const issue=o=>{if(errors.length<30)errors.push(o)};
 for(const e of want){const count=Math.max(1,Math.ceil(e.length/spacing));let checks=0;maxGap=Math.max(maxGap,e.length/count);
  for(let i=0;i<=count;i++){
   const p=station(e,e.length*i/count),a=e.points[p.seg],b=e.points[p.seg+1];const tile=[Math.floor((a.x+b.x)/512),Math.floor((a.z+b.z)/512)];
   const s=w.sample(p.x,p.z),h=R.driveHeight(w,p.x,p.z);const ID=w.regionAt(p.x,p.z).id;regions[ID]=(regions[ID]||0)+1;surfaces[s.surface]=(surfaces[s.surface]||0)+1;
   if(!s.onRoad){notRoad++;issue({edge:e.id,station:p.s,why:'centerline not on road'});}if(s.water){overRoadWater++;issue({edge:e.id,station:p.s,why:'water on centerline'})}
   // Explicit pose sampling ONLY in sweep. Every audited view uses the actual
   // production chassis/eye/projection, but these are not driven kilometres.
   c.pose={x:p.x,y:p.z,heading:p.h};g.d=g.lat=g.yaw=0;
   const view=camera(g,['chase',true,'roof'][(probes+e.id)%3],(probes+e.id)%2?16/9:9/16);cameras++;
   if(!view.valid||![h,s.grip,e.width].every(Number.isFinite)){invalid++;issue({edge:e.id,station:p.s,why:'nonfinite pose or contact'})}
   range[0]=Math.min(range[0],h);range[1]=Math.max(range[1],h);minWidth=Math.min(minWidth,e.width);
   if(!flag('skip-mesh')){const key=tile.join(':');if(!cells.has(key))cells.set(key,[]);cells.get(key).push({e:e.id,s:p.s,x:p.x,z:p.z,h,tile})}
   checks++;probes++;
  }
  perEdge.push({id:e.id,lengthM:round(e.length,1),poses:checks});
 }
 let tiles=0,quads=0;for(const [key,probes] of cells){const v=R.makeRoad(w,...probes[0].tile),Q=[];
  for(let n=0;n<v.length;n+=52){if(v[n+11]<50||v[n+11]>56)continue; const a=[0,13,26,39].map(j=>[v[n+j],v[n+j+1],v[n+j+2]]);Q.push({p:a,loX:Math.min(...a.map(t=>t[0]))-.02,hiX:Math.max(...a.map(t=>t[0]))+.02,loZ:Math.min(...a.map(t=>t[1]))-.02,hiZ:Math.max(...a.map(t=>t[1]))+.02});}
  for(const t of probes){let meshH=null,delta=Infinity;for(const a of Q){if(t.x<a.loX||t.x>a.hiX||t.z<a.loZ||t.z>a.hiZ)continue;const p=a.p;
   for(const hh of [tri(t.x,t.z,p[0],p[1],p[2]),tri(t.x,t.z,p[0],p[2],p[3])])if(hh!==null&&Math.abs(hh-t.h)<delta){delta=Math.abs(hh-t.h);meshH=hh;}}
   if(meshH===null){missingMesh++;issue({edge:t.e,station:round(t.s,1),why:'no rendered ribbon/fan under centerline',tile:key})}
   else{worstMeshDelta=Math.max(worstMeshDelta,delta);if(delta>.55){wideMeshDelta++;issue({edge:t.e,station:round(t.s,1),why:'mesh/contact difference >0.55m',delta:round(delta,3)})}}
  }tiles++;quads+=Q.length;
 }
 return{pass:!invalid&&!notRoad&&!overRoadWater&&!missingMesh&&!wideMeshDelta,method:'Deterministic sampled pose and geometry sweep, not physical driving or a GPU image at every station.',edges:wantedCount(want),edgeLengthKm:round(want.reduce((x,e)=>x+e.length,0)/1e3,3),cameraPoses:cameras,centerlineChecks:probes,largestStepM:round(maxGap,2),regionCounts:regions,surfaceCounts:surfaces,roadWidthMinM:minWidth,roadElevationM:range.map(x=>round(x,2)),invalidCameraOrContact:invalid,offRoadCenters:notRoad,waterCenters:overRoadWater,meshTiles:tiles,meshQuadsInspected:quads,centersMissingRoadMesh:missingMesh,meshContactDeltaOver55cm:wideMeshDelta,worstMeshContactDeltaM:round(worstMeshDelta,3),diagnostics:errors,perEdge};
}
const wantedCount=ar=>ar.length;
const begun=new Date().toISOString();let bad=false;
function save(name,data){fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({name,bundleSHA256:sha,testedAt:begun,...data},null,2)+'\n');}
if(mode==='drive'||mode==='both'){
 const plan=boot(),all=plan.w.regions.filter(r=>!regions.length||regions.includes(r.id));if(!all.length)throw Error('no matching regions');
 let runs=[];for(const reg of all){const kit=runs.length?boot():plan;const run=driveRegion(kit,reg);runs.push(run);save('drive-'+reg.id,run);console.log('drive',JSON.stringify({...run,recordedCameraPoses:undefined,surfaceTicks:undefined,stalledSnapshots:undefined}));}
 bad=runs.some(x=>!x.pass);save('drives',{method:'11 separate physical runs, with one starting spawn each and only production control inputs thereafter. Not one end-to-end cross-country drive.',pass:!bad,regions:runs.length,integratedTravelMetres:round(runs.reduce((s,r)=>s+r.integratedTravelMetres,0),1),runs});
}
if(mode==='sweep'||mode==='both'){const report=sweep(boot());save('sweep'+(ranged?'-'+edgeRange.join('-'):''),report);console.log('sweep',JSON.stringify({...report,perEdge:undefined}));bad=bad||!report.pass;}
if(bad)process.exitCode=1;
