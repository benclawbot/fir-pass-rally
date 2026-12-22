// Test the shipped stage-loading entrypoint, decompression and SHA checks for each route.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../dist'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),script=html.match(/<script src="(rally-[a-f0-9]+\.js)"/)[1],src=fs.readFileSync(path.join(root,script),'utf8');
const mod=src.slice(src.indexOf('/* TOUR_MODULE */'),src.indexOf('/* END_TOUR_MODULE */')),files=src.slice(src.indexOf('var bl='),src.indexOf('var Rs='));
const loader=src.slice(src.indexOf('async function ks('),src.indexOf('function Hs('));
async function run(id){
 const calls=[],progress=[];
 const fakeFetch=async url=>{const name=url.split('?')[0];assert(name.startsWith('assets/'));calls.push(name);return new Response(fs.readFileSync(path.join(root,name)))};
 const ctx=vm.createContext({console,TextDecoder,URLSearchParams,crypto:crypto.webcrypto,Blob,Response,DecompressionStream,fetch:fakeFetch,createImageBitmap:async()=>({close(){}}),location:{search:id==='fir-pass'?'':'?stage='+id}});
 vm.runInContext(mod+files+loader+';globalThis.qa={Vs,RallyStage}',ctx);
 const st=ctx.qa.RallyStage.active(),assets=await ctx.qa.Vs(p=>progress.push(p));
 assert.equal(st.id,id);assert.equal(assets['course.json'].length,st.length);
 assert.ok(assets['cabin.raw'].byteLength>1e6);assert.equal(progress.at(-1),1);
 const custom=calls.filter(x=>x.startsWith('assets/stage-tour/'));
 assert.equal(custom.length,id==='fir-pass'?0:1);
 if(id!=='fir-pass'){
  assert.equal(custom[0],'assets/stage-tour/'+st.pack);
  assert.equal(assets['course.json'].stage.id,id);
  for(const item of ['earth.raw.gz','grove.raw.gz','course.json','ranges.json','grove.json'])assert.ok(!calls.includes('assets/'+item),item+' unexpectedly loaded');
 }else assert.ok(calls.includes('assets/earth.raw.gz'));
 assert.equal(calls.filter(x=>x.startsWith('assets/cockpit-')).length,1);
 assert.ok(calls.some(x=>x.includes('boughs-dea4e9154d3b3abd.webp')));
 console.log(id,'loaded',calls.length,'resources; one cockpit, one selected route only');
}
(async()=>{for(const id of ['fir-pass','ouninpohja','fafe','monte-lerno','turini-entrevaux','vargasen','panzerplatte','sweet-lamb'])await run(id)})().catch(e=>{console.error(e);process.exitCode=1});
