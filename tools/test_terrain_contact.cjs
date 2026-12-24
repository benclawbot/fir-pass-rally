// Sample both verges through the recovery boundary. Columns are stage, contacts and mesh gaps.
'use strict';const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8');
assert.equal(entry,'rally-'+crypto.createHash('sha256').update(src).digest('hex').slice(0,16)+'.js');
const cut=src.indexOf(';function Es(r,e,t)');assert.ok(cut>0);
const ctx={console,TextDecoder,URLSearchParams};vm.createContext(ctx);vm.runInContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);
const {Sn,ie,RallyStage}=ctx.qa,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
assert.equal(RallyStage.all.length,8);assert.equal(RallyStage.find('missing').id,'fir-pass');
const results=[];
for(const st of RallyStage.all){
 let course,earth,groups,assets;
 if(st.id==='fir-pass'){course=JSON.parse(fs.readFileSync('dist/assets/course.json'))}
 else{
  const zip=fs.readFileSync('dist/assets/stage-tour/'+st.pack);assert.equal(crypto.createHash('sha256').update(zip).digest('hex'),st.sha);const raw=zlib.gunzipSync(zip),buf=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),data=RallyStage.parse(buf,st);assets=data;course=data['course.json'];earth=new Float32Array(data['earth.raw']);groups=data['grove.json'];
  assert.ok(earth.every(Number.isFinite));assert.ok(course.road.every(r=>r.length===6&&r.every(Number.isFinite)&&r[5]>2));assert.ok(course.lights.every(Number.isFinite));assert.ok(course.solid.every(r=>r.every(Number.isFinite)));assert.throws(()=>RallyStage.parse(buf,RallyStage.find('nope')));
  const rs=data['ranges.json'];assert.equal(rs.reduce((n,row)=>n+row[3],0),earth.length/12);assert.ok(rs.every(r=>r[2]>0&&r[3]>=r[2]));assert.ok(groups.every(q=>Number.isInteger(q)&&q>=0));
 }

 if(!assets){
  const raw=zlib.gunzipSync(fs.readFileSync('dist/assets/earth.raw.gz'));
  assets={'course.json':course,'earth.raw':raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)};
 }
 RallyStage.prepareBackdrop(assets);
 const car=new Sn(course);car.reset(false);
 let checked=0,missing=0;
 for(let d=20;d<course.road.length-110;d+=13){
  const [x,y,z,h,b,w]=ie(course,d);
  for(const side of [-1,1])for(const extra of [.5,3,6,8,10.6]){
   car.d=d;car.lat=side*(w+extra);car.heave=-3;
   const ground=course.heightAt(x+Math.cos(h)*car.lat,y-Math.sin(h)*car.lat);
   if(ground==null){missing++;continue}
   RallyStage.suspension(car,1/120);
   assert.ok(z+b*car.lat+car.heave>=ground-1e-5);
   checked++;
  }
 }
 console.log(st.id,checked,missing);assert.ok(checked>100);
}
