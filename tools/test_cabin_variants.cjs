/* Test exact hashed entry, actual variant packs and the same production skin matrices.
   Standard entry harness instruments DOM/GL but uses genuine fetch bytes, SHA and gzip. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
const dist=path.resolve(__dirname,'../dist'),html=fs.readFileSync(path.join(dist,'index.html'),'utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],source=fs.readFileSync(path.join(dist,entry),'utf8'),manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'car/cabin-variants.json'))),assets=path.join(dist,'assets');
const base=source.match(/cockpit-[a-f0-9]{16}\.bin\.gz/)[0];
const args={console,TextDecoder,URLSearchParams,location:{search:''},matchMedia:()=>({matches:false})};
const context=vm.createContext(args),cut=source.indexOf('var Cn=');
vm.runInContext(source.slice(0,cut)+';globalThis.qa={Sn,O,gs,cabinView,parseCockpitPack,parseCockpitVariant,cockpitVariants,activate:id=>activeCockpitVariant=id};})();',context);
const qa=context.qa,buffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),raw=zlib.gunzipSync(fs.readFileSync(path.join(assets,base))),baseData=qa.parseCockpitPack(buffer(raw)),baseI=new Uint32Array(baseData['indices.raw']);
const original=qa.cabinView(baseData),origGroups=original.groups;
const course=JSON.parse(fs.readFileSync(path.join(assets,'course.json'))),game=new qa.Sn(course);game.reset(false);game.vel=18;game.d=400;game.t=3;game.gear=3;
const states=[];
for(let i=0;i<=80;i++){const angle=1.43*(i/40-1);states.push({angle,side:0,press:0});}
for(const angle of [-1.43,-.715,0,.715,1.43])for(const side of [-1,1])for(const press of [.5,1])states.push({angle,side,press});
const pose=(q,seat)=>{game.steer=q.angle;game.dir=q.side;game.shift=Math.asin(q.press)*.182/Math.PI;return game.frame(16/9,seat);};
const baseline=states.map(q=>[pose(q,false),pose(q,true)]);
const maxdiff=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
for(const [id,m] of Object.entries(manifest)){
 const compressed=fs.readFileSync(path.join(assets,m.file));assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),m.sha256);assert.ok(compressed.length<400_000);
 const bytes=zlib.gunzipSync(compressed),d=qa.parseCockpitVariant(buffer(bytes),id);
 assert.equal(d.vertices.length,m.vertices*16);assert.equal(d.indices.length,m.triangles*3);
 const tamper=Buffer.from(bytes);tamper.writeUInt32LE(0xffffffff,24+m.vertices*64);
 assert.throws(()=>qa.parseCockpitVariant(buffer(tamper),id),/index/);
 assert.throws(()=>qa.parseCockpitVariant(buffer(bytes.subarray(0,bytes.length-1)),id),/size/);
 const result=qa.cabinView({...baseData,'cabin.variant':d});
 assert.equal(result.vertices.length,baseData['cabin.raw'].byteLength/4+d.vertices.length+96*16);
 assert.deepEqual(Array.from(result.groups.slice(2)),Array.from(origGroups.slice(2)));
 let fromOrig=0,fromNew=0;
 for(let j=0;j<origGroups.length;j++){
  assert.deepEqual(result.indices.subarray(fromNew,fromNew+origGroups[j]),original.indices.subarray(fromOrig,fromOrig+origGroups[j]));
  fromNew+=result.groups[j];fromOrig+=origGroups[j];
 }
 // No modify base bytes: only the new draw buffer receives original dash/marker treatment.
 assert.deepEqual(Buffer.from(baseData['cabin.raw']),raw.subarray(72,72+baseData['cabin.raw'].byteLength));
 let worst=0;
 for(let k=0;k<states.length;k++)for(let seat=0;seat<2;seat++){
   const f=pose(states[k],!!seat),b=baseline[k][seat],G=new qa.O().fromArray(f.parts[1]).multiply(new qa.O().fromArray(b.parts[1]).invert());
   assert.ok(Math.abs(G.determinant()-1)<1e-10);
   for(let j=0;j<12;j++){
    const want=[1,2,4,5,6,7,8,9,10].includes(j)?G.clone().multiply(new qa.O().fromArray(b.parts[j])).elements:b.parts[j];
    worst=Math.max(worst,maxdiff(f.parts[j],want));assert.ok(maxdiff(f.parts[j],want)<1e-10,id+' group '+j+' pose '+k);
   }
   assert.ok(maxdiff(f.view,b.view)<1e-10);assert.ok(maxdiff(f.world,b.world)<1e-10);
 }
 console.log(id,m.vertices,'new vertices',m.triangles,'new triangles;',states.length*2,'seat/rig poses, max matrix error',worst);
 qa.activate(null);
}
// Exercise actual boot through the existing standard instrumented entry harness, with a car query and optional corrupted addendum.
const harness=fs.readFileSync(path.join(__dirname,'test_stage_entry.cjs'),'utf8');
let pre=harness.slice(harness.indexOf("'use strict';"),harness.indexOf('(async()=>{for(const slug'));
assert.ok(pre.includes('function context(slug,settings={})'));
pre=pre.replace('function context(slug,settings={})','function context(slug,car,corrupt,settings={})').replace("new URL('http://localhost/?qa=1'+(slug?'&stage='+slug:''))","new URL('http://localhost/?qa=1&car='+car+(slug?'&stage='+slug:''))").replace("return new Response(fs.readFileSync(path.join('dist',f)))","const data=fs.readFileSync(path.join('dist',f));if(corrupt&&f.includes('cabin-variant-')){data[42]^=255;}return new Response(data)");
const factory=new Function('require','process',pre+';return context;')(require,process);
(async()=>{
 for(const [car,slug,corrupt] of [['works','',''],['i20','',''],['gr','fafe',''],['a3','panzerplatte',''],['i20','fafe',true]]){
  const t=factory(slug,car,corrupt);
  for(let k=0;k<200&&!t.c.stageTest&&!t.log.some(x=>x.startsWith('ERROR'));k++)await new Promise(r=>setTimeout(r,15));
  assert.ok(t.c.stageTest,'boot failed '+car+' '+t.log.filter(x=>x.startsWith('ERROR')));
  assert.equal(t.log.filter(f=>f.includes('assets/cabin-variant-')).length,car==='works'?0:1);
  assert.equal(t.log.filter(f=>f.includes('assets/cockpit-')).length,1);
  if(car!=='works')assert.ok(t.log.includes('assets/'+manifest[car].file));
  assert.equal(t.c.stageTest.game.error(),0);
  if(corrupt){const actual=t.c.stageTest.run,f=actual.frame(16/9,false);qa.activate(null);game.steer=actual.steer;const expected=game.frame(16/9,false);assert.ok(maxdiff(f.parts[1],expected.parts[1])<1e-10,'Corrupted variant must restore exact original wheel pose');}
  console.log('Entry',car,slug||'fir-pass',corrupt?'corrupted addendum fallback':'selected cabin loaded',t.log.filter(x=>x.startsWith('assets/')).length,'resources');
  // Confirm actual garage choice preserves the selected stage and yields the
  // correct car query on reload. The active-card path simply closes the menu.
  if(!corrupt){
   t.c.cancelAnimationFrame=()=>{};const canvas=t.node('#showroom');canvas.clientWidth=640;canvas.clientHeight=330;canvas.setPointerCapture=()=>{};
   t.node('#garage-open').click();assert(t.node('#garage').open);
   const cards=t.node('#cars').children,target={works:'i20',i20:'gr',gr:'a3',a3:'works'}[car],chosen=cards.find(b=>b.dataset.car===target);assert.ok(chosen);
   chosen.click();assert.equal(chosen.getAttribute('aria-pressed'),'true');t.node('#accept-car').click();
   const url=new URL(t.nav);assert.equal(url.searchParams.get('car'),target);assert.equal(url.searchParams.get('stage'),slug||null);assert.equal(url.searchParams.get('view'),'chase');
   console.log('Garage',car,'→',target,'preserved stage',slug||'fir-pass');
  }

 }
})().catch(e=>{console.error(e);process.exitCode=1});
