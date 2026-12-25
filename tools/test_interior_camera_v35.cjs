/* Real cockpit mesh and production camera/IK: bound actual eye locations
 * against visible triangles and verify all pose/view matrices. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8');
const v34=fs.readFileSync('dist/rally-4a7ec2305c17c4cc.js','utf8');
const ids=['works','i20','gr','a3'],aspects=[16/9,19.5/9,9/16,4/3];
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const readRaw=name=>{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+name));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
function load(id,code=src){
 const env={TextDecoder,URLSearchParams,console,location:{search:'?car='+id},document:{createElement(){return{getContext(){return{}}}}},matchMedia:()=>({matches:false}),innerWidth:1000,innerHeight:600,devicePixelRatio:1,addEventListener(){}};
 const end=code.indexOf('var Cn=');
 vm.runInNewContext(code.slice(0,end)+';globalThis.qa={Sn,RallyStage,cabinView,parseCockpitVariant,cockpitVariants,normalizeInteriorCamera:typeof normalizeInteriorCamera==="function"?normalizeInteriorCamera:null,adjustInteriorCamera:typeof adjustInteriorCamera==="function"?adjustInteriorCamera:null,interiorCameraLimits:typeof interiorCameraLimits==="object"?interiorCameraLimits:null};})();',env);
 const q=env.qa,assets={'cabin.raw':readRaw('cabin.raw.gz'),'indices.raw':readRaw('indices.raw.gz'),'cabin.json':JSON.parse(fs.readFileSync('dist/assets/cabin.json'))};
 if(q.cockpitVariants[id])assets['cabin.variant']=q.parseCockpitVariant(readRaw(q.cockpitVariants[id].file),id);
 const cab=q.cabinView(assets);
 cab.vertices??=new Float32Array(assets['cabin.raw']);
 return {q,cab};
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>Math.sqrt(dot(a,a));
function mul(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]}
const mix=(a,b,t)=>add(a,sub(b,a),t);
function point(cab,idx,g,parts){
 const at=idx*16,v=cab.vertices,p=[v[at],v[at+1],v[at+2]];
 if(g>=6&&g<=9){
  const a=mul(parts[g<8?1:g],p),b=mul(parts[g===8||g===9?g-2:g],p);
  let e=mix(a,b,v[at+12]);if(g<8)e=mix(e,mul(parts[4+(g&1)],p),v[at+13]);return e;
 }
 return mul(parts[g],p);
}
// Closest point to an actual triangle (including edges), not only vertices.
function triangleDistance(p,a,b,c){
 const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);
 if(d1<=0&&d2<=0)return norm(ap);
 const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return norm(bp);
 const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return norm(sub(p,add(a,ab,d1/(d1-d3||1))));
 const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return norm(cp);
 const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return norm(sub(p,add(a,ac,d2/(d2-d6||1))));
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const k=(d4-d3)/(d4-d3+d5-d6||1);return norm(sub(p,add(b,sub(c,b),k)))}
 const d=va+vb+vc;if(Math.abs(d)<1e-14)return Math.min(norm(ap),norm(bp),norm(cp));return norm(sub(p,add(add(a,ab,vb/d),ac,vc/d)));
}
function nearbyTriangles(cab,frame,eyes,driver){
 const lo=[0,1,2].map(k=>Math.min(...eyes.map(e=>e[k]))-.18),hi=[0,1,2].map(k=>Math.max(...eyes.map(e=>e[k]))+.18),out=[];
 let start=0;
 for(let g=0;g<cab.groups.length;g++){
  const n=cab.groups[g],end=start+n;
  if(driver&&(g===2||g===10)){start=end;continue} // exactly Bi's first-person exclusions
  const cache=new Map,get=i=>{if(!cache.has(i))cache.set(i,point(cab,i,g,frame.parts));return cache.get(i)};
  for(let i=start;i<end;i+=3){
   const a=get(cab.indices[i]),b=get(cab.indices[i+1]),c=get(cab.indices[i+2]);
   if([0,1,2].every(k=>Math.max(a[k],b[k],c[k])>=lo[k]&&Math.min(a[k],b[k],c[k])<=hi[k]))out.push({g,a,b,c});
  }
  start=end;
 }
 return out;
}
function nearest(p,triangles){let closest={dist:Infinity};for(const t of triangles){const d=triangleDistance(p,t.a,t.b,t.c);if(d<closest.dist)closest={dist:d,g:t.g};}return closest;}
const poses=[
 {steer:0,vel:0,slip:0,yaw:0,pitch:0,air:0,shift:0,dir:0,t:1},
 {steer:1.43,vel:13,slip:.55,yaw:.4,pitch:-.021,air:0,shift:.085,dir:1,t:1.13},
 {steer:-1.43,vel:25,slip:-.65,yaw:-.7,pitch:.034,air:0,shift:.11,dir:-1,t:1.7,crash:.3,landingShake:.55},
 {steer:.5,vel:27,slip:.08,yaw:.2,air:2.1,airborne:true,airTrim:-.13,t:2.1},
];
let total=0,minClearance={dist:Infinity},worst=[],perCar=[];
for(const id of ids){
 const {q,cab}=load(id),old=load(id,v34),g=new q.Sn(JSON.parse(fs.readFileSync('dist/assets/course.json'))),prior=new old.q.Sn(g.c);let min=Infinity;
 for(const view of ['driver','behind']){
  const driver=view==='driver',mode=driver?true:false,limits=q.interiorCameraLimits[view],base=q.normalizeInteriorCamera(view);
  same(base,{yaw:0,pitch:0,distance:1,offset:0});
  same(q.adjustInteriorCamera(view,base,.09,-.12,.03,"angle"),base);
  let look=base,pos=base;for(let i=0;i<100;i++){look=q.adjustInteriorCamera(view,look,1,-1,1/60,"angle");pos=q.adjustInteriorCamera(view,pos,-1,1,1/60,"position");}
  assert.equal(look.yaw,limits.yaw[1]);assert.equal(look.pitch,limits.pitch[1]);assert.equal(look.distance,1);assert.equal(look.offset,0);
  assert.equal(pos.offset,limits.offset[0]);assert.equal(pos.distance,limits.distance[1]);assert.equal(pos.yaw,0);
  const extremes=[];for(const yaw of limits.yaw)for(const pitch of limits.pitch)for(const distance of limits.distance)for(const offset of limits.offset)extremes.push({yaw,pitch,distance,offset});
  for(const pose of poses){
   g.reset(false);Object.assign(g,{d:220},pose);g.interiorSettings=undefined;prior.reset(false);Object.assign(prior,{d:220},pose);
   const original=g.frame(aspects[0],mode),oldEye=original.local.slice(0,3);
   const eyeRows=[];
   for(const aspect of aspects){
    g.interiorSettings=undefined;const baseline=g.frame(aspect,mode),oldFrame=prior.frame(aspect,mode);
    // V44 intentionally changed the road motion, not the camera optics. Compare
    // the old/new neutral cameras under identical legacy road motion; leave the
    // REAL V44 frame in 'baseline' for ALL geometry, lens, extremes and clearance checks below.
    const roadFeel=q.RallyStage.roadFeelProfile;
    let sameMotion=baseline;
    if(roadFeel&&pose.vel){
     try{q.RallyStage.roadFeelProfile=()=>({visual:1,lift:0});sameMotion=g.frame(aspect,mode);}
     finally{q.RallyStage.roadFeelProfile=roadFeel;}
    }
    if(driver&&id==="works"){assert(Math.abs(sameMotion.local[0]-oldFrame.local[0]-(driver?.828:0))<1e-7);same(sameMotion.local.slice(1,3),oldFrame.local.slice(1,3));}else if(driver){same(sameMotion.cam,oldFrame.cam);same(sameMotion.world,oldFrame.world);same(sameMotion.view,oldFrame.view);}
    g.interiorSettings={[view]:base};const neutral=g.frame(aspect,mode);
    same(neutral.view,baseline.view);same(neutral.world,baseline.world);same(neutral.parts,baseline.parts);
    for(const tune of extremes){
     g.interiorSettings={[view]:tune};const f=g.frame(aspect,mode);total++;
     same(f.parts,baseline.parts);same(f.chassis,baseline.chassis);
     assert(f.view.every(Number.isFinite)&&f.world.every(Number.isFinite)&&f.cam.every(Number.isFinite));
     assert.notDeepEqual(Array.from(f.view),Array.from(baseline.view));
     assert(Math.abs(f.local[0]-oldEye[0])<=.105&&Math.abs(f.local[1]-oldEye[1])<=.105&&Math.abs(f.local[2]-oldEye[2])<=.035);
     if(aspect===aspects[0])eyeRows.push({eye:f.local.slice(0,3),tune,pose});
     // Camera matrix respects the desired local look and translation, not
     // the chassis rotation or zoom; lens FoV and near plane remain unchanged.
     same(f.cam.slice(12,15),f.local.slice(0,3));
    }
   }
   const triangles=nearbyTriangles(cab,original,[oldEye,...eyeRows.map(x=>x.eye)],driver);
   for(const row of [...eyeRows,{eye:oldEye,tune:base,pose}]){
    const closest=nearest(row.eye,triangles),record={id,view,...row,...closest};
    min=Math.min(min,closest.dist);if(closest.dist<minClearance.dist)minClearance=record;
    if(closest.dist<.055&&worst.length<20)worst.push(record);
   }
  }
 }
 perCar.push({id,minEyeClearanceM:min});
}
console.log(JSON.stringify({matrixChecks:total,minClearance,perCar,worst},null,2));
assert.equal(worst.length,0,'camera eye comes within the near plane of a visible cockpit triangle');
console.log('PASS all four real cabin meshes, authored driver/behind views, extreme controls, wheel/driver pose independence, four screen ratios, and near-plane clearance.');
