'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const src=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8'),raw=src.slice(src.indexOf('(function(root){',src.indexOf('/* WORLD_GEOMETRY_WORKERS_V64')),src.indexOf('/* END_WORLD_GEOMETRY_WORKERS_V64'));
let passes=[];
function poolFixture(){
 const workers=[],ctx={Float32Array,Float64Array,Uint16Array,Uint32Array,ArrayBuffer,setTimeout,clearTimeout,document:{baseURI:'http://localhost/'},navigator:{hardwareConcurrency:8,deviceMemory:8},URL,Worker:class Mock{
  constructor(url){this.received=[];this.ended=false;workers.push(this)}
  postMessage(j){if(this.ended)throw Error('terminated');if(j.type==='init')return;this.received.push(j)}
  terminate(){this.ended=true}
 }};
 vm.createContext(ctx);vm.runInContext(raw,ctx);
 const req=Array.from({length:12},(_,i)=>[200,i,5,32]),pool=ctx.WorldGeometryWorkersV64.start(req,{seed:61,small:false});
 assert.equal(workers.length,3);
 const complete=(w,q,{incorrect=false}={})=>{let N=256/q.detail+1,opts=q.opts,road=new Float64Array(opts.needRoad?52:0);
 w.onmessage({data:{type:'result',id:q.id,terrain:new Float64Array(opts.needTerrain?N*N*13:0),road,transition:new Float64Array(road.length/13*7),gridN:N,facies:new Float32Array(opts.needTerrain?N*N*7:0),features:[{ix:q.ix,iz:q.iz}],objectPack:{vertices:incorrect?2:4,n:1,verts:new Float32Array(52),indices:new Uint16Array(6)}}})};
 return {ctx,pool,workers,req,complete,ready(){for(const w of workers)w.onmessage({data:{type:'ready',fingerprint:ctx.WorldGeometryWorkersV64.fingerprint}})},on(id){for(const w of workers){const i=w.received.findIndex(t=>t.id===id);if(i>=0)return [w,w.received.splice(i,1)[0]]}throw Error('no submitted job '+id)}};
}
(async()=>{
 const f=poolFixture();f.ready();assert.equal(f.pool.count,3);
 // Boot consumes in request order; deliberately produce results out of order and hold job zero to fill capacity.
 for(const id of [1,2,3,4,5,6]) f.complete(...f.on(id));
 assert.equal(f.pool.queued,7);assert.throws(()=>f.on(7));
 f.complete(...f.on(0));
 for(let i=0;i<12;i++){const [d,a,b,det]=f.req[i],out=f.pool.get(a,b,det);if(i>=7)f.complete(...f.on(i));const job=await out;assert.equal(job.features[0].ix,i);}
 assert.equal(f.pool.queued,0);assert.equal(f.pool.retain(),true);assert.equal(f.workers.filter(w=>!w.ended).length,2);
 const opt={small:false,full:true,fine:false,flora:true,needTerrain:false,needRoad:false};
 for(let j=0;j<50;j++){
  const pa=f.pool.generate(3*j,1,32,opt),pb=f.pool.generate(3*j+1,1,32,opt);let n=f.on(1);f.complete(...n);assert.equal((await pb).features[0].ix,3*j+1);
  const pc=f.pool.generate(3*j+2,1,32,opt);f.complete(...f.on(2));assert.equal((await pc).features[0].ix,3*j+2);
  f.complete(...f.on(0));const res=await pa;assert.equal(res.features[0].ix,3*j);assert.equal(res.terrain,null);assert.equal(res.road,null);
 }
 passes.push('12 reordered boot results, bounded lookahead=7; retained two workers; 150 reordered live results across 50 queue resets with exact coordinates/flags');
 const live=f.pool.generate(4,2,32,opt);f.complete(...f.on(0),{incorrect:true});assert.equal(await live,null);assert.equal(f.pool.failed,true);assert(f.workers.every(w=>w.ended));
 assert.equal(await f.pool.generate(0,0,32,opt),null);passes.push('malformed object pack releases failed request, stops workers, future requests resolve null for fallback');
 const g=poolFixture(),waiting=g.pool.get(0,5,32);g.workers[0].onmessage({data:{type:'ready',fingerprint:'incorrect'}});assert.equal(await waiting,null);assert(g.pool.failed);assert(g.workers.every(w=>w.ended));passes.push('stale fingerprint aborts entire boot pool and unblocks waiting client');
 const h=poolFixture();h.ready();const wait=h.pool.get(0,5,32);h.pool.close();assert.equal(await wait,null);assert(h.workers.every(w=>w.ended));passes.push('explicit close terminates all workers and resolves pending promises');
 console.log(JSON.stringify({passed:passes},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
