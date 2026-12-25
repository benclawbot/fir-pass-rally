'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),crypto=require('crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),baseline=path.resolve(process.argv[2]||'.'),s=fs.readFileSync(path.join(baseline,'dist/rally-61ff0ddbf5ec3ae4.js'),'utf8');
const ctx={console,URLSearchParams,TextDecoder,location:{search:'?mode=world'}};
vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={RallyStage};})();',ctx);
const raw=zlib.gunzipSync(fs.readFileSync(path.join(baseline,'dist/assets/plants.raw.gz'))),origMeta=require(path.join(baseline,'dist/assets/plants.json')),old=ctx.qa.RallyStage.compactTreeMeshes(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),origMeta),oldVA=new Float32Array(old.data);
const moduleData=fs.readFileSync(path.join(root,'tools/world/v65/trees/natural-trees-data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'tools/world/v65/trees/natural-trees.js'),'utf8');
vm.runInNewContext(moduleData+'\nglobalThis.api={RallyNaturalTrees,NATURAL_TREE_META,NATURAL_TREE_DATA};',ctx);
const {RallyNaturalTrees:api,NATURAL_TREE_META:m,NATURAL_TREE_DATA:b64}=ctx.api,compressed=Buffer.from(b64,'base64');
assert.equal(compressed.length,m.vertices*24);assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),m.sha256);assert.equal(m.models.length,17);
const all=api.decode();
for(const q of m.models){
 assert.ok(q.compact>500&&q.compact<=3600&&q.compact%3===0&&q.count>q.compact&&q.count%3===0);
 const a=all.subarray(q.first*12,(q.first+q.count)*12);let leaf=0,bark=0,snow=0;
 for(let i=0;i<a.length;i+=12){assert.ok(Array.from(a.subarray(i,i+12)).every(Number.isFinite));assert.ok(Math.abs(Math.hypot(a[i+3],a[i+4],a[i+5])-1)<2e-6);assert.ok(a[i+2]>=-.75&&a[i+2]<=17.001);assert.ok([3,4,20,44,45,48].includes(a[i+11]));if(a[i+11]===3||a[i+11]===48){leaf++;assert.ok(a[i+6]>=0&&a[i+6]<=1&&a[i+7]>=0&&a[i+7]<=1)}if(a[i+11]===20)snow++;else if(a[i+11]!==3&&a[i+11]!==48)bark++}
 assert.ok(leaf>500&&bark>200);assert.equal(!!snow,q.name.startsWith('snow_'));console.log(q.name,q.compact,'compact +',q.count-q.compact,'fine',leaf,'leaf vertices',snow,'snow vertices');
}
const stages=['fin','por','sar','alp','swe','ger','wal','fir'];
for(const stage of stages){
 const a=api.build(old,stage,false),again=api.build(old,stage,false);assert.equal(a.meta.length,19);assert.deepEqual(a.meta,again.meta);assert.ok(Buffer.from(a.data).equals(Buffer.from(again.data)));
 const v=new Float32Array(a.data);let pt=0;
 for(let g=0;g<19;g++){
  const row=a.meta[g],before=old.meta[g];assert.equal(row[0],pt);assert.equal(row[3],before[3]);assert.equal(row[4],before[4]);
  if(g>=10){assert.equal(row[1],before[1]);assert.equal(row[2],before[2]);assert.ok(Buffer.from(a.data).subarray(row[0]*48,(row[0]+row[1]+row[2])*48).equals(Buffer.from(old.data).subarray(before[0]*48,(before[0]+before[1]+before[2])*48)));assert.equal(api.cardGroup(stage,g),g)}
  else {assert.ok(row[1]>0&&row[2]>0);assert.equal(row[5],row[1]);let H=0,R=0;for(let k=row[0]*12;k<(row[0]+row[1]+row[2])*12;k+=12){H=Math.max(H,v[k+2]);R=Math.max(R,Math.hypot(v[k],v[k+1]));}assert.ok(H<=row[3]+.001&&R<=row[4]+.001);if(stage==='swe'||stage==='alp'){assert.ok(api.variant(stage,g)===7||api.variant(stage,g)===8);assert.ok(api.cardGroup(stage,g)<5)}if(stage==='por'||stage==='sar')assert.ok(api.variant(stage,g)>=9&&api.variant(stage,g)<=13);}
  pt+=row[1]+row[2];
 }
 assert.equal(pt*12,v.length);console.log(stage,'vertices',pt,'non-tree bytes/group heights/radii preserved');
}
const w=api.build(old,'fin',true);assert.equal(w.meta.length,26);for(let g=0;g<=9;g++){
 assert.equal(api.nearGroup(g,'meadow'),g);assert.equal(api.nearGroup(g,'forest'),g);assert.equal(api.nearGroup(g,'alpine'),g);
 assert.ok([19,20].includes(api.nearGroup(g,'snow')));assert.ok(api.nearGroup(g,'desert')>=21);assert.ok(api.nearGroup(g,'canyon')>=21);
}
const off={URLSearchParams,location:{search:'?legacyNaturalTrees=1'}};vm.runInNewContext(moduleData+'\nglobalThis.qa=RallyNaturalTrees;',off);assert.equal(off.qa.build(old,'swe',false),old);assert.equal(off.qa.cardGroup('swe',8),8);
if(process.env.NATURAL_TREE_DUMP){const dest=path.resolve(process.env.NATURAL_TREE_DUMP);fs.mkdirSync(dest,{recursive:true});const merged=new Float32Array(oldVA.length+all.length);merged.set(oldVA);merged.set(all,oldVA.length);const rows=old.meta.map(q=>q.slice());for(const q of m.models){const H=q.bounds[1][2],R=Math.max(Math.abs(q.bounds[0][0]),Math.abs(q.bounds[1][0]),Math.abs(q.bounds[0][1]),Math.abs(q.bounds[1][1]));rows.push([oldVA.length/12+q.first,q.compact,q.count-q.compact,H,R,q.compact]);}fs.writeFileSync(path.join(dest,'merged.raw'),Buffer.from(merged.buffer));fs.writeFileSync(path.join(dest,'merged.json'),JSON.stringify(rows));fs.writeFileSync(path.join(dest,'family-meta.json'),JSON.stringify(m.models,null,2));}
console.log('PASS: 17 families, all 8 stages/regional maps, sealed non-tree bytes, old group IDs/envelopes, fixed compact/full counts, deterministic output and legacy fallback.');
