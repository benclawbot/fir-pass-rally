'use strict'; const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
// Run with `node tools/verify_sprint_gears.cjs [checkout] [path/to/prior/V12/rally.js]`.
// The optional genuine baseline is compared when available. Goldens below are the measured V12 60/120/200 Hz results.
const dir=path.resolve(process.argv[2]||path.join(__dirname,'..')),oldFile=process.argv[3]||path.join(dir,'dist/rally-c20beddfcb19bcac.js');
function boot(src){const context={TextDecoder,URLSearchParams,console};vm.createContext(context);vm.runInContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage,Mt};})();',context);return context.qa;}
// Historical V13 sprint bench; V15 current runtime is verified by verify_200kmh_gearing.cjs.
const baseline=fs.existsSync(oldFile)?boot(fs.readFileSync(oldFile,'utf8')):null,candidate=boot(fs.readFileSync(path.join(dir,'dist/rally-49a00bb5b4dfb285.js'),'utf8'));
function course(Q){const st=Q.RallyStage.all.find(x=>x.id==='fafe');const bytes=zlib.gunzipSync(fs.readFileSync(dir+'/dist/assets/stage-tour/'+st.pack));return Q.RallyStage.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),st)['course.json'];}
const c=course(candidate);
function flat(Q,vel=25/3.6,gear=1,stage=null){const t=new Q.Sn({...c,stage,length:2300,road:Array.from({length:2540},(_,i)=>[0,i-50,0,0,0,9]),solid:[]});t.reset(false);t.d=60;t.vel=vel;t.gear=gear;t.rev=Q.Mt(vel,gear);return t;}
function run(Q,hz){let t=flat(Q),events=[],samples=[],maxRpm=0;for(let i=0;i<12.6*hz;i++){const s=i/hz,g=t.gear,v=t.vel,r=t.rev; const gas=s<8.65?1:s<10.75?0:.72,brake=s>=8.65&&s<10.75?.82:0;t.tick(1/hz,{gas,brake,auto:true});if(t.gear!==g)events.push({s,from:g,to:t.gear,kmh:t.vel*3.6,before:r,target:Q.Mt(v,t.gear),window:t.shift});assert.ok(Math.abs(v-t.vel)<.3);assert.equal(t.hits,0);maxRpm=Math.max(maxRpm,t.rev);samples.push({t:s,rpm:t.rev,gas:t.gas,vel:t.vel,gear:t.gear,shift:t.shift});}
return {sixth:events.find(e=>e.to===6),events,maxRpm,samples}; }
let report=[];
for(const hz of [60,120,200]){
 const a=baseline?run(baseline,hz):null,b=run(candidate,hz),down=b.events.filter(e=>e.from>e.to);
 assert.equal(b.sixth.from,5);assert.ok(b.sixth.s>=3.69&&b.sixth.s<3.86);assert.ok(b.sixth.kmh>103&&b.sixth.kmh<106);
 assert.ok(b.maxRpm>8600&&b.maxRpm<=8900);assert.deepEqual(down.map(e=>[e.from,e.to]),[[6,5],[5,4],[4,3],[3,2],[2,1]]);
 assert.ok(down.slice(0,3).every(e=>e.target>8050&&e.target<8350));assert.ok(b.events.every(e=>e.window===.164));
 const measuredPeaks=down.slice(0,3).map(e=>Math.max(...b.samples.filter(x=>x.t>=e.s&&x.t<e.s+.164).map(x=>x.rpm)));
 assert.ok(measuredPeaks.every(v=>v>7600&&v<8800));assert.equal(b.events.length,12);
 if(a){assert.ok(a.sixth.s>6&&a.sixth.s<6.4&&a.sixth.kmh>141&&a.sixth.kmh<145);assert.ok(a.sixth.s-b.sixth.s>2.30);}
 report.push({hz,oldSixth:a?.sixth||'known V12 rolling comparison: 6.18–6.24 s, 142.68–142.73 km/h',sixth:b.sixth,maxRpm:b.maxRpm,downshiftPeaks:measuredPeaks,events:b.events.length});
}
let t=flat(candidate,110/3.6,6);assert.equal(t.change(-1,true),false);assert.equal(t.gear,6);assert.equal(t.deny,.35);
t=flat(candidate,90/3.6,6);assert.equal(t.change(-1,true),true);assert.equal(t.gear,5);assert.equal(t.shift,.164);assert.equal(t.change(-1,true),false);
for(let i=0;i<15;i++)t.tick(.01,{auto:false});assert.equal(t.change(1,true),false);for(let i=0;i<3;i++)t.tick(.01,{auto:false});assert.equal(t.change(1,true),true);
t=flat(candidate,0,1);for(let i=0;i<65;i++)t.tick(.01,{brake:1,auto:true});assert.equal(t.gear,-1);assert.ok(t.vel<0);for(let i=0;i<240;i++)t.tick(.01,{gas:1,auto:true});assert.ok(t.gear>0);assert.ok(t.vel>0);
t=flat(candidate,45/3.6,1);t.airborne=true;t.air=.3;t.tick(.005,{gas:1,auto:true});assert.equal(t.gear,1);
t=flat(candidate,42/3.6,1);t.tick(.005,{gas:1,auto:false});assert.equal(t.gear,1);
for(const gas of [.2,.5,.8,1]){t=flat(candidate);let gs=1;for(let i=0;i<2000;i++){t.tick(.005,{gas,auto:true});assert.ok(t.gear>=gs,'constant throttle hunting');assert.ok(t.rev<=8900);gs=t.gear;}}
console.log(JSON.stringify(report,null,2));
console.log('Production-game sprint gearbox, rolling acceleration, manual/reverse/air, high-rev downshifts, and shift-lock checks passed.');
