'use strict';
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),path=require('path'),assert=require('node:assert/strict');
const [baseline,candidate,assets,manifest]=process.argv.slice(2),m=JSON.parse(fs.readFileSync(manifest,'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function select(file,car,world){
 const src=fs.readFileSync(file,'utf8'),cut=src.indexOf('var Cn=');
 const ctx={TextDecoder,URLSearchParams,console,location:{search:(world?'?mode=world&car=':'?car=')+car},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>({})})}};
 vm.runInNewContext(src.slice(0,cut)+';globalThis.selection=RallyStage.sedan;})();',ctx);
 const o=JSON.parse(JSON.stringify(ctx.selection));assert.equal(o.id,car);return o;
}
for(const id of ['works','a3','gr','i20','bmw','ferrari']){
 const w=['bmw','ferrari'].includes(id),a=select(baseline,id,w),b=select(candidate,id,w),r=m.models.find(x=>x.id===id);
 if(r){a.file=r.outputPath;a.sha256=r.outputSha256;if(id==='works')a.bytes=r.outputBytes;}
 assert.deepEqual(b,a);assert.equal(sha(fs.readFileSync(path.join(assets,b.file))),b.sha256);
 if(w||r)console.log(id,b.file,b.vertices,b.triangles,'active exact selected mesh verified');
}
console.log('All six active car selections and dynamics metadata preserved.');
