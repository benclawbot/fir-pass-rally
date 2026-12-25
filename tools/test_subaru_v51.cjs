'use strict';
const fs=require('fs'),zlib=require('zlib'),crypto=require('crypto'),assert=require('assert/strict'),vm=require('vm');
const src=fs.readFileSync('dist/rally.js','utf8'),m=require('./car/subaru22b-current.json'),ledger=require('./car/subaru22b-conversion.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),file=n=>fs.readFileSync('dist/assets/'+n),buf=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
for(const [n,h] of [[m.file,m.sha256],[m.paint,m.paintSha],[m.sourceCabin.file,m.sourceCabin.sha256]])assert.equal(sha(file(n)),h);
assert.equal(ledger.source.title,'1998 Subaru Impreza 22B STi');assert(ledger.source.license.includes('CC-BY-NC-SA'));
const b=zlib.gunzipSync(file(m.file));assert.equal(b.toString('ascii',0,8),'FIRCAR01');assert.equal(b.readUInt32LE(8),m.vertices);assert.equal(b.readUInt32LE(12),m.triangles*3);assert.equal(b.readUInt32LE(20),32);assert(m.triangles<80000);
let wheels=new Map();for(let i=0;i<m.vertices;i++){const at=24+i*32,tag=b[at+23];if(tag%32!==4)continue;let group=Math.floor(tag/32),p=[0,4,8].map(j=>b.readFloatLE(at+j));if(!wheels.has(group))wheels.set(group,[]);wheels.get(group).push(p);}
assert.equal(wheels.size,4);
for(const [group,points] of wheels){const mid=[0,1,2].map(k=>(Math.max(...points.map(p=>p[k]))+Math.min(...points.map(p=>p[k])))/2);assert(Math.abs(Math.abs(mid[0])-.785)<.01&&Math.abs(Math.abs(mid[1])-1.275)<.01&&Math.abs(mid[2]-.339)<.01,'wheel centers '+group+' '+mid)}
const c={TextDecoder,URLSearchParams,console,location:{search:'?car=works'}};vm.runInNewContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={RallyStage,Sn,C,O,cabinView,parseCockpitPack,parseCockpitVariant,cockpitVariants,inspectCabinMount};})();',c);
const q=c.qa;assert.equal(q.RallyStage.sedan.file,m.file);
const base=q.parseCockpitPack(buf(zlib.gunzipSync(file('cockpit-e31025d5f51b9448.bin.gz')))),variant=q.parseCockpitVariant(buf(zlib.gunzipSync(file(m.sourceCabin.file))),'works');
const cab=q.cabinView({...base,'cabin.variant':variant});
assert.deepEqual(Array.from(cab.groups.slice(2)),Array.from(base['cabin.json'].slice(2)),'driver groups unchanged');
const tags=new Set(Array.from(variant.indices,i=>variant.vertices[i*16+11]));for(const k of [34,35,36,37,38,39])assert(tags.has(k),'source cabin tag '+k);
const wheel=Array.from(new Set(variant.indices.slice(variant.counts[0]))),axis=new q.C(0,Math.cos(.237),-Math.sin(.237)),pivot=new q.C(-.518,1,-.315);
const radii=wheel.map(i=>{let p=new q.C(...variant.vertices.slice(i*16,i*16+3)).sub(pivot);return p.addScaledVector(axis,-p.dot(axis)).length()});
assert(Math.max(...radii)>.179&&Math.max(...radii)<.195);
const g=new q.Sn(JSON.parse(fs.readFileSync('dist/assets/course.json')));g.d=440;g.vel=12;g.gear=2;g.t=1;
for(let i=0;i<=60;i++){g.steer=-1.43+2.86*i/60;const f=g.frame(16/9,true),mat=new q.O().fromArray(f.parts[1]),center=pivot.clone().applyMatrix4(mat);assert(Math.abs(center.x-.310)<1e-9&&Math.abs(center.y-1)<1e-9&&Math.abs(center.z+.315)<1e-9);assert(f.local[0]>.29&&f.local[0]<.33);assert(f.parts.every(x=>x.every(Number.isFinite)));}
assert(src.includes('Subaru Impreza 22B STi')&&src.includes('sourceGauges.x/8000.')&&src.includes('sourceGauges.y/240.'));
q.cabinView(base);const fallback=g.frame(16/9,true);assert(fallback.local[0]<-.49,'fallback returns left-hand cockpit');
console.log('PASS 22B exact GLB-derived geometry, atlas and cockpit hashes; four neutral wheel joints; 61 RHD steering poses; retained animated groups; source texture/mirror/gauge materials and original fallback.');
