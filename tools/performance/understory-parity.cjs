'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),zlib=require('zlib'),assert=require('assert/strict'),crypto=require('crypto');
const file=path.resolve(process.argv[2]||'dist/rally.js'),s=fs.readFileSync(file,'utf8'),name=s.match(/new root.URL\('(world-geometry-worker-[a-f0-9]{16}\.js)',base\)/)[1];
const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),snapshot=x=>JSON.parse(JSON.stringify(x));const functions={Float64Array,Float32Array,Uint16Array,Uint32Array,URL,TextDecoder,URLSearchParams,console,performance,setTimeout,clearTimeout};
for(const event of [false,true]){
 const dom={location:{search:'?mode=world'+(event?'&event=greenvale':'')},document:{createElement:()=>({getContext:()=>({})})},matchMedia:()=>({matches:false}),navigator:{},addEventListener(){}};
 const context=vm.createContext({...functions,...dom});vm.runInContext(s.slice(0,s.indexOf('var Cn='))+';globalThis.qa={WorldRender,WorldGeography,RallyWorldAssets,WorldUnderstory,WorldVerge};})();',context);
 const {WorldRender:r,WorldGeography:geo,RallyWorldAssets:A,WorldUnderstory:eco,WorldVerge:verge}=context.qa;
 const meta=JSON.parse(fs.readFileSync('dist/assets/openworld/world-assets.json')),assets=A.parse(new Uint8Array(zlib.gunzipSync(fs.readFileSync('dist/assets/openworld/'+meta.pack)))),w=geo.create(61);
 let out;const worker=vm.createContext({...functions,postMessage(v){out=v}});vm.runInContext(fs.readFileSync(path.join(path.dirname(file),name),'utf8'),worker);worker.onmessage({data:{type:'init',event,seed:61,assets}});assert.equal(out.type,'ready');
 for(const [ix,iz] of event?[[-3,-2]]:[[-3,-2],[17,-11],[-23,3],[12,6]]){
  const near=r.features(w,ix,iz,assets,{far:false}),height=(world,x,z,ed)=>ed<r.SHOULDER?r.driveHeight(world,x,z):r.lattice(world,x,z),original=eco.build(w,ix,iz,height,{small:false,obstacles:near}),originalCards=verge.cards(w,ix,iz,(world,x,z)=>r.driveHeight(world,x,z),{small:false});
  worker.onmessage({data:{type:'tile',id:0,ix,iz,detail:8,opts:{small:false,needTerrain:false,needRoad:false,flora:true,full:false,fine:false,decor:true,decorOnly:true}}});assert.equal(out.type,'result',out.message);
  const it=r.pcDecodeDecor(out.decor);let n;do{n=it.next()}while(!n.done);
  const received=n.value;let match=0;assert.deepEqual(snapshot(original.counts),snapshot(received.patch.counts));assert.equal(original.bins.length,received.patch.bins.length);
  for(let i=0;i<original.bins.length;i++){const a=original.bins[i],b=received.patch.bins[i];for(const k of ['x','z','lo','hi'])assert.equal(a[k],b[k]);const fields=['x','z','y','kind','g','w','h','a','cs','sn','r','v','b','phase','mesh','maxRange'];assert.equal(a.rows.length,b.pcN??b.rows.length);for(let j=0;j<a.rows.length;j++){const x=a.rows[j],y=b.pcRows?Object.fromEntries(fields.map((k,n)=>[k,k==='mesh'?!!b.pcRows[(b.pcStart+j)*16+n]:b.pcRows[(b.pcStart+j)*16+n]])):b.rows[j];for(const k of Object.keys(x)){assert.equal(x[k],y[k],ix+'/'+iz+' row '+j+' field '+k);}match++;}}
  assert.equal(hash(Buffer.from(Float64Array.from(originalCards).buffer)),hash(Buffer.from(received.verge.buffer)));assert.equal(out.terrain.length,0);assert.equal(out.road.length,0);assert.equal(out.objectPack.vertices,0);assert.equal(out.features.length,0);
  console.log(JSON.stringify({event,ix,iz,bins:original.bins.length,rows:match,vergeScalars:originalCards.length,vergeSHA256:hash(Buffer.from(received.verge.buffer)),exact:true}));
 }
}
