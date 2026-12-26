// Real production geometry and transforms for WRC and Open World selected bodies.
// Usage (from checkout): node /path/to/roof.cjs /path/to/patched/rally.js
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert'),{performance}=require('perf_hooks');
let s=fs.readFileSync(process.argv[2],'utf8');const p=s.indexOf('var Cn=');assert(p>=0);
s=s.slice(0,p).replace('function makeVehicle(gl,mesh,stage,small,bind,compile){',
 'globalThis.proof={roofCullRanges,loadBodyBoundsV75,unpackSedan,fleet,streetFleet};function makeVehicle(gl,mesh,stage,small,bind,compile){');
const ctx={console,URLSearchParams,TextDecoder,location:{search:''},matchMedia:()=>({matches:false}),performance};vm.createContext(ctx);
vm.runInContext(s+';globalThis.qa={Sn,O,RallyStage};})();',ctx);
const {roofCullRanges:make,unpackSedan:unpack,loadBodyBoundsV75:baked,fleet,streetFleet}=ctx.proof;
const read=(p)=>{let b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+p));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const qa=[];
const localFrom=(v,m)=>new ctx.qa.O().fromArray(v).multiply(new ctx.qa.O().fromArray(m)).elements;
for(const [id,spec] of Object.entries({...fleet,...streetFleet})){
 const obj=unpack(read(spec.file),spec),n=spec.vertices,xy=new DataView(obj.vertices.buffer,obj.vertices.byteOffset,obj.vertices.byteLength),stride=obj.stride;
 const meds=(f)=>{const v=[];for(let t=0;t<7;t++){const t0=performance.now();f();if(t)v.push(performance.now()-t0);}return v.sort((a,b)=>a-b)[3];};
 const bakeMs=meds(()=>make(obj,spec)),scanMs=meds(()=>make(obj,null));
 const a=make(obj,spec),b=make(obj,null),tables=baked(obj,spec);assert(tables);
 // Confirm every stored float extremum equals the original source value, for every page and axle.
 let comparisons=0;
 for(const pages of tables)for(const g of pages){const by=Array(5);for(let j=g.first;j<g.last;j++){const k=obj.index[j]*stride,l=xy.getUint8(k+23)>>5,ax=l<5?l:0;
 const bounds=by[ax]||=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
 for(let m=0;m<3;m++){const v=xy.getFloat32(k+4*m,true);bounds[m]=Math.min(v,bounds[m]);bounds[3+m]=Math.max(v,bounds[3+m]);}}
 for(const [i,p] of g.active){assert.deepEqual(Array.from(p),by[i]);comparisons+=6;by[i]=null;}assert(!by.some(Boolean));}
 const stages=['fir-pass','ouninpohja','vargasen','panzerplatte','tour-de-corse','fafe','monte-lerno','sweet-lamb','turini-entrevaux'];
 const course=JSON.parse(fs.readFileSync('dist/assets/course.json'));
 let poses=0,omitted=0,checked=0,min=1,max=0,ranges=0,anchor=id==='works'?{}:null;
 for(const name of stages){let c=course;
  if(name!=='fir-pass'){const d=ctx.qa.RallyStage.find(name);if(d?.id!==name)continue;c=ctx.qa.RallyStage.parse(read('stage-tour/'+d.pack),d)['course.json'];}
  const game=new ctx.qa.Sn(c);game.reset(false);
  for(let j=0;j<2;j++){
   game.d=190+j*411;game.yaw=(j?.19:-.13);game.steer=(j?-.59:.43);game.vel=17+j*12;game.t=1+j*.25;game.roll=j?-.053:.037;game.pitch=j?.048:-.024;game.gear=3;
   const f=game.frame(16/9,'roof');assert(f.roof&&f.vehicle,'production roof camera');const vp=localFrom(f.world,f.vehicle.model),vv=f.vehicle.tyre;let kept=0;
   const m=[vp,...vv.map(w=>localFrom(vp,w))],bits=new Uint8Array(n);
   for(let k=0;k<n;k++){const off=k*stride,ax=xy.getUint8(off+23)>>5,t=m[ax>4?0:ax],x=xy.getFloat32(off,true),y=xy.getFloat32(off+4,true),z=xy.getFloat32(off+8,true);
    const X=t[0]*x+t[4]*y+t[8]*z+t[12],Y=t[1]*x+t[5]*y+t[9]*z+t[13],Z=t[2]*x+t[6]*y+t[10]*z+t[14],W=t[3]*x+t[7]*y+t[11]*z+t[15];
    bits[k]=(X<-W?1:0)|(X>W?2:0)|(Y<-W?4:0)|(Y>W?8:0)|(Z<-W?16:0)|(Z>W?32:0);}
   for(let which=0;which<2;which++){const out=a.frame(vp,vv,which);assert.deepEqual(out,b.frame(vp,vv,which));let q=which?obj.solid:0,end=which?obj.index.length:obj.solid;
    const prove=(hi)=>{for(;q<hi;q+=3){assert(bits[obj.index[q]]&bits[obj.index[q+1]]&bits[obj.index[q+2]],'visible triangle elided');checked++;}};
    for(const [lo,hi] of out){prove(lo);kept+=(hi-lo)/3;q=hi;ranges++;}prove(end);}
   poses++;const ratio=1-kept/spec.triangles;omitted+=spec.triangles-kept;min=Math.min(min,ratio);max=Math.max(max,ratio);}
 }
 assert(omitted===checked&&omitted>0);
 qa.push({id,sourceTris:spec.triangles,poses,sourceTrisTested:poses*spec.triangles,provenInvisibleTriangles:omitted,savedPercentRange:[min*100,max*100],meanPlayerDraws:ranges/poses,exactBoundComparisons:comparisons,buildAtRuntimeMs:scanMs,bakedDecodeMs:bakeMs});
}
console.log(JSON.stringify(qa,null,2));
