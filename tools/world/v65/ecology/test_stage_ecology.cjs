'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),zlib=require('zlib'),vm=require('vm'),path=require('path'),crypto=require('crypto'),E=require('./world-ecology.js');
const base=path.resolve(__dirname,'../../../..'),dir=base+'/dist/assets/',manifest=JSON.parse(fs.readFileSync(dir+'stage-tour/manifest.json'));
const original=require('child_process').execFileSync('git',['-C',base,'show','a06b51be4d5605feb8efa2b445239b47bdb75b22:tools/stages/groundcover.js'],{encoding:'utf8'}),candidate=fs.readFileSync(base+'/tools/stages/groundcover.js','utf8');
function arr(b){return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
function parse(stage){if(stage.id==='fir-pass'){
 const course=JSON.parse(fs.readFileSync(dir+'course.json')),groups=JSON.parse(fs.readFileSync(dir+'grove.json'));
 return{course,groups,earth:arr(zlib.gunzipSync(fs.readFileSync(dir+'earth.raw.gz'))),grove:arr(zlib.gunzipSync(fs.readFileSync(dir+'grove.raw.gz')))};
}
 const b=zlib.gunzipSync(fs.readFileSync(dir+'stage-tour/'+stage.pack)),ml=b.readUInt32LE(8),el=b.readUInt32LE(12),gl=b.readUInt32LE(16),meta=JSON.parse(b.toString('utf8',20,20+ml));
 return {course:meta.course,groups:meta.groups,earth:arr(b.subarray(20+ml,20+ml+el)),grove:arr(b.subarray(20+ml+el,20+ml+el+gl))};
}
function groupArrays(data){let offset=0;const q=new Float32Array(data.grove);return data.groups.map(n=>{const a=q.slice(offset,offset+n*12);offset+=n*12;return a;});}
const digest=x=>crypto.createHash('sha256').update(Buffer.from(x.buffer,x.byteOffset,x.byteLength)).digest('hex');
const baseFn=vm.runInNewContext(original+'\n;groundCover',{Float32Array,Math});
const stages=[{id:'fir-pass',typ:'fir'},...manifest],report=[];
let total=0,relocatedTotal=0,heldTrees=0,softRootCount=0,origMs=0,nextMs=0;
for(const s of stages){
 const data=parse(s),groups0=groupArrays(data),groups1=groupArrays(data),assets={"course.json":data.course,"earth.raw":data.earth},checks={moves:0,checked:0,maxStation:0};
 const stage=s.typ||data.course.stage?.typ||'fir';
 const wrapper={...E,bank:(assets,k,q)=>{const orig=E.bank(assets,k,q),road=assets["course.json"].road;
  const side=i=>{const p=road[Math.max(0,Math.min(road.length-1,Math.round(q[i+7]+50)))];return (q[i]-p[0])*Math.cos(p[3])-(q[i+1]-p[1])*Math.sin(p[3])>=0?1:-1;};
  const band=i=>q[i+6]<.35?0:q[i+6]<1.4?1:2;
  return(i,a,b)=>{const t=orig(i,a,b);checks.checked++;if(t.i!==i){checks.moves++;const j=t.i,edge=q[j+6],r=q[j+18],station=q[j+7];assert(q[j+11]===2&&r>edge&&r<=5.2&&q[j+31]-station<=1.1);
   assert(side(i)===side(j));assert(band(i)===band(j));assert(Math.floor((q[i+7]+50)/18)===Math.floor((station+50)/18));
   assert(edge+(r-edge)*t.a>=(k==="swe"?.81:k==="sar"||k==="por"?.305:.155)-1e-8);assert(t.a>=0&&t.a<=1&&t.b>=0&&t.b<=1);
   assert(!(k==="wal"&&station>824&&station<854||k==="ger"&&station>330&&station<389&&edge<1.35||k==="por"&&station>730&&station<865&&edge<.35));
   checks.maxStation=Math.max(checks.maxStation,Math.abs(q[i+7]-station));}return t;};}};
 const fn=vm.runInNewContext(candidate+'\n;groundCover',{Float32Array,Math,WorldEcology:wrapper});
 const at=performance.now(),before=baseFn(assets,groups0);origMs+=performance.now()-at;const bt=performance.now(),after=fn(assets,groups1);nextMs+=performance.now()-bt;
 assert(before.length===after.length,'groundcard count changed');assert(before.length%12===0);assert(after.every(Number.isFinite));assert(checks.moves>0);
 for(let i=0;i<Math.min(10,groups0.length);i++){assert.equal(digest(groups0[i]),digest(groups1[i]));heldTrees+=groups1[i].length/12;}
 for(let i=10;i<Math.min(19,groups0.length);i++){
  assert.equal(groups0[i].length,groups1[i].length);for(let j=0;j<groups0[i].length;j+=12){assert(groups0[i][j]===groups1[i][j]&&groups0[i][j+1]===groups1[i][j+1]&&groups0[i][j+2]===groups1[i][j+2]);softRootCount++;}
 }
 const groups2=groupArrays(data);const again=fn(assets,groups2);assert.deepEqual(after,again);total+=after.length/12;relocatedTotal+=checks.moves/2;
 const lo=Date.now();report.push({id:s.id,typ:stage,cardRoots:after.length/12,actualTriangleCandidates:checks.checked/2,relocated:checks.moves/2,maxStationDisplacement:checks.maxStation,trees:groups1.slice(0,10).reduce((n,a)=>n+a.length/12,0)});
}
console.log(JSON.stringify({result:'PASS',stages:report,cardRoots:total,relocatedTotal,unchangedTreeRows:heldTrees,unchangedSoftGroupRoots:softRootCount,baselineStageSetupMs:origMs,newStageSetupMs:nextMs,note:'CPU includes actual shipped pack generation, VM instrumentation and exact tests; not device FPS'},null,2));
