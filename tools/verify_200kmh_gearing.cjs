'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('node:assert/strict');
const src=fs.readFileSync('dist/rally.js','utf8'),v13=fs.readFileSync('dist/rally-49a00bb5b4dfb285.js','utf8');
function load(text){const ctx={TextDecoder,URLSearchParams,console};vm.createContext(ctx);vm.runInContext(text.slice(0,text.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage,Mt};})();',ctx);return ctx.qa;}
const Q=load(src),old=load(v13),course=JSON.parse(fs.readFileSync('dist/assets/course.json','utf8'));
function flat(q,v=25/3.6,gear=1,stage=null){const t=new q.Sn({...course,stage,length:9000,road:Array.from({length:9300},(_,i)=>[0,i-50,0,0,0,9]),solid:[]});t.reset(false);t.d=60;t.vel=v;t.gear=gear;t.rev=q.Mt(v,gear);return t}
function run(q,hz,stage=null){const t=flat(q,25/3.6,1,stage),up=[],down=[];let peak=0,time200=null,maxrpm=0;
for(let i=0;i<42*hz;i++){const sec=i/hz,g=t.gear,v=t.vel,brake=sec>=36?.9:0;t.tick(1/hz,{gas:brake?0:1,brake,auto:true});const speed=t.vel*3.6;peak=Math.max(peak,speed);maxrpm=Math.max(maxrpm,t.rev);if(speed>=199.95&&time200===null)time200=sec;
 if(t.gear!==g){const ev={sec,from:g,to:t.gear,speed,rpm:t.rev,target:q.Mt(v,t.gear),window:t.shift};(t.gear>g?up:down).push(ev)}assert.ok(Number.isFinite(speed));assert.ok(t.hits===0);}
 return {peak,time200,maxrpm,up,down};}
const report=[];for(const hz of [60,120,200]){
 const v=run(Q,hz),o=run(old,hz);
 assert.equal(v.up.length,5);assert.deepEqual(v.up.map(e=>e.to),[2,3,4,5,6]);assert.ok(v.up[4].sec<6.2,'sixth should arrive sooner than V9');
 assert.ok(v.up[2].speed<75,'keep lower gearing short');assert.ok(v.peak>=199.95&&v.peak<=200.0001,'200 cap');assert.ok(v.time200<36,'attain cap at full throttle');assert.ok(v.maxrpm<=8900&&v.maxrpm>8500);
 assert.deepEqual(v.down.slice(0,5).map(x=>[x.from,x.to]),[[6,5],[5,4],[4,3],[3,2],[2,1]]);assert.ok(v.down.slice(0,3).every(e=>e.target>8000&&e.target<8350));assert.ok([...v.up,...v.down].filter(e=>e.to>0).every(e=>e.window===.164));assert.ok(o.peak<140);
 report.push({hz,v13Peak:o.peak,peak:v.peak,time200:v.time200,up:v.up,down:v.down,maxrpm:v.maxrpm});}
let t=flat(Q,150/3.6,6);assert.equal(t.change(-1,true),false);assert.equal(t.gear,6);
t=flat(Q,110/3.6,6);assert.ok(t.change(-1,true));assert.equal(t.shift,.164);assert.equal(t.change(-1,true),false);
for(let i=0;i<15;i++)t.tick(.01,{auto:false});assert.equal(t.change(1,true),false);for(let i=0;i<3;i++)t.tick(.01,{auto:false});assert.equal(t.change(1,true),true);
t=flat(Q,0,1);for(let i=0;i<65;i++)t.tick(.01,{brake:1,auto:true});assert.equal(t.gear,-1);assert.ok(t.vel<0);for(let i=0;i<240;i++)t.tick(.01,{gas:1,auto:true});assert.ok(t.gear>0&&t.vel>0);
for(const gas of [.2,.5,.8,1]){t=flat(Q);let gs=1;for(let i=0;i<5000;i++){t.tick(.005,{gas,auto:true});assert.ok(t.gear>=gs,'constant throttle hunting');assert.ok(t.rev<=8900&&t.vel*3.6<=200.0001);gs=t.gear;}}
const surfacePeaks={};for(const id of ['panzerplatte','turini-entrevaux','fafe','ouninpohja','vargasen']){
 const st=Q.RallyStage.all.find(x=>x.id===id),raw=zlib.gunzipSync(fs.readFileSync('dist/assets/stage-tour/'+st.pack)),c=Q.RallyStage.parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),st)['course.json'];
 let sim=new Q.Sn({...c,length:9000,road:Array.from({length:9300},(_,i)=>[0,i-50,0,0,0,9]),solid:[]});sim.reset(false);sim.d=60;sim.vel=25/3.6;sim.gear=1;sim.rev=Q.Mt(sim.vel,1);
 let peak=0;for(let k=0;k<7200;k++){sim.tick(1/120,{gas:1,auto:true});peak=Math.max(peak,sim.vel*3.6)}assert.equal(sim.hits,0);assert.ok(peak<=200.0001);surfacePeaks[id]=peak;
}assert.ok(surfacePeaks.panzerplatte>199.95&&surfacePeaks['turini-entrevaux']>199.95);assert.ok(surfacePeaks.vargasen<surfacePeaks.ouninpohja&&surfacePeaks.ouninpohja<surfacePeaks.panzerplatte);
console.log(JSON.stringify(report,null,2));console.log('Flat-course real surface profiles:',JSON.stringify(surfacePeaks));console.log('Actual production long straight: 200 km/h cap, short lower gears, high-rev downshifts, manual overrev/lock/reverse/no hunting passed.');
