'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/fps_indicator.js','utf8');
function run(search=''){
 let box=null,creates=0,doc={hidden:false,body:{appendChild(x){box=x}},createElement(){creates++;return {style:{},setAttribute(){}}}};
 const ctx={URLSearchParams,location:{search},document:doc};vm.createContext(ctx);vm.runInContext(code+';globalThis.f=RallyFPSIndicator',ctx);
 return {f:ctx.f,doc,get box(){return box},get creates(){return creates}};
}
const a=run();a.f.tick(0,true);for(let i=1;i<=15;i++)a.f.tick(i*1000/15,true);
assert.equal(a.box.textContent,'15.0 FPS · 66.7 ms');assert.equal(a.creates,1);
a.f.tick(1001,false);assert(a.box.hidden);
a.f.tick(5000,true);a.f.tick(6000,true);assert.equal(a.box.textContent,'1.0 FPS · 1000.0 ms');
a.doc.hidden=true;a.f.tick(6001,true);assert(a.box.hidden);
a.doc.hidden=false;a.f.tick(9000,true);for(let i=1;i<=60;i++)a.f.tick(9000+i*1000/60,true);
assert.equal(a.box.textContent,'60.0 FPS · 16.7 ms');assert.equal(a.creates,1);
for(const q of ['?perf=0','?perf=1']){let x=run(q);x.f.tick(0,true);x.f.tick(1000,true);assert.equal(x.creates,0)}
console.log('PASS actual elapsed-frame 1/15/60 FPS, background/pause exclusion, resume resets, no duplicate overlay or repeated DOM creation.');
