const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto');const G=require(process.env.RALLY_TRAFFIC_GEOGRAPHY||'./geography');require('./traffic');const R=globalThis.RallyWorldTraffic;
const world=G.create(61),root='dist/assets/';
for(const id of Object.keys(R.byType)){
 const meta=JSON.parse(fs.readFileSync(root+'world-traffic/'+id+'.json'));for(const m of [meta,...(meta.npc?[meta.npc]:[]),...(meta.npcFar?[meta.npcFar]:[])]){
  const compressed=fs.readFileSync(root+m.file);assert.equal(crypto.createHash('sha256').update(compressed).digest('hex'),m.sha256);
  const b=zlib.gunzipSync(compressed),v=b.readUInt32LE(8),n=b.readUInt32LE(12),solid=b.readUInt32LE(16),stride=b.readUInt32LE(20);
  assert.equal(b.toString('ascii',0,8),'FIRCAR01');assert.equal(v,m.vertices);assert.equal(n,m.triangles*3);assert.equal(stride,24);assert(solid>0&&solid<n&&solid%3===0);assert.equal(b.length,24+v*stride+n*4);
  for(let i=0;i<n;i++){const ix=b.readUInt32LE(24+v*24+i*4);assert(ix<v);assert.equal(b[24+ix*24+23]%32===2,i>=solid);for(let j=0;j<3;j++)assert(Number.isFinite(b.readFloatLE(24+ix*24+j*4)));}
 }
}
const near=world.edges.find(e=>e.length>180&&e.major),mid=R.locate(near,near.length*.5,1),player={x:mid.x,z:mid.z,heading:mid.heading,speed:0};
let t=R.create(world,{max:16,radius:700});t.spawn(player);assert(t.cars().length>0);assert.deepEqual(Object.keys(R.byType).sort(),['bmw','ferrari']);assert.equal(t.add(near,12,1,'hatch'),null);assert.equal(t.add(near,12,1,'bus'),null);assert.equal(t.add(near,12,1,'sport'),null);
let minDist=Infinity,steps=0,skins=new Set();
for(let i=0;i<2400;i++){
 t.update(.05,player);const cars=t.cars();
 assert(cars.length<=16);for(const c of cars){assert(['bmw','ferrari'].includes(c.kind));assert.deepEqual(c.tint,R.paintFor(c.kind,c.id));assert(c.tint.every(n=>n>=0&&n<=1));skins.add(c.kind+':'+c.tint.join(','));assert(Number.isFinite(c.x+c.z+c.y+c.heading+c.speed));assert(c.s>=0&&c.s<=c.edge.length);const road=world.nearestRoad(c.x,c.z,15);assert(road);assert(road.distance<=road.width*.5+.25);steps++;}
 for(const a of cars)for(const b of cars){if(a.id===b.id)continue;let d=Math.hypot(a.x-b.x,a.z-b.z);if(a.edge===b.edge&&a.dir===b.dir)minDist=Math.min(minDist,d);}
}
assert(skins.size>=6);assert(t.stats().transitions>0);assert(t.stats().spawns>0);assert(t.visible(player.x,player.z,300,4).length<=4);
const solo=R.create(world,{max:0});let lead=solo.add(near,70,1,'ferrari'),follow=solo.add(near,25,1,'bmw');assert(lead&&follow);
for(let i=0;i<180;i++){const p=R.locate(near,80,1);solo.update(.05,{x:p.x,z:p.z,heading:p.heading,speed:0,length:4.6,width:1.8});}
assert(lead.speed<4);assert(follow.s<lead.s-(follow.length+lead.length)*.5);assert(Math.hypot(lead.x-follow.x,lead.z-follow.z)>(follow.length+lead.length)*.5);assert(solo.contacts(lead.x,lead.z,lead.y).length);
console.log('Traffic mesh integrity and route/lead collision checks passed.',{...t.stats(),steps,minDist});
// Exercise the production loader using actual local compressed mesh responses;
// no removed vehicle may be requested, even via a legacy types override.
(async()=>{
 const requests=[];
 if(!globalThis.crypto)globalThis.crypto=require('node:crypto').webcrypto;
 globalThis.fetch=async url=>{requests.push(url);return new Response(fs.readFileSync('dist/'+url))};
 require('./traffic-render');
 const packs=await globalThis.RallyWorldTrafficRender.load();
 assert.deepEqual(Object.keys(packs).sort(),['bmw','ferrari']);
 assert.equal(requests.length,6);assert(requests.every(path=>/world-traffic\/(bmw|ferrari)(?:-|\.)/.test(path)));
 for(const m of Object.values(packs))assert(m.bytes.byteLength>0&&m.far.byteLength>0);
 const legacy=R.create(world,{types:['bus','hatch','sport'],max:8});legacy.spawn(player);assert(legacy.cars().every(c=>['bmw','ferrari'].includes(c.kind)));
 console.log('Active traffic loads only the two high-detail licensed mesh families, six verified requests.');
})().catch(e=>{console.error(e);process.exitCode=1;});
