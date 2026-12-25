'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict'),crypto=require('crypto');
const code=fs.readFileSync('dist/rally.js','utf8'),old=fs.readFileSync('dist/rally-1b5ae15ad999a857.js','utf8');
function boot(s,id){const c={console,TextDecoder,URLSearchParams,location:{search:'?car='+id}};vm.runInNewContext(s.slice(0,s.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage,RallyRunTape,rallyPreviewInput'+(s.includes('function rallyDirtTick')?',rallyDirtTick,rallyDirtRead,rallyDirtSource':'')+'};})();',c);return c.qa;}
const bytes=f=>{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
function course(q,id){const st=q.RallyStage.find(id),a=id==='fir-pass'?{'course.json':JSON.parse(fs.readFileSync('dist/assets/course.json')),'earth.raw':bytes('earth.raw.gz'),'grove.raw':bytes('grove.raw.gz'),'grove.json':JSON.parse(fs.readFileSync('dist/assets/grove.json'))}:q.RallyStage.parse(bytes('stage-tour/'+st.pack),st);q.RallyStage.prepareBackdrop(a);return a['course.json'];}
const rows=[];
for(const id of ['works','a3','gr','i20']){
 const q=boot(code,id),prior=boot(old,id);
 for(const st of q.RallyStage.all){
  const c=course(q,st.id),a=new q.Sn(c),b=new prior.Sn(c);a.reset(false);b.reset(false);
  const tape=new q.RallyRunTape(a),fields=['d','lat','yaw','vel','side','steer','roadWheelAngle','frontSpin','rearSpin','gear','rev','shift','air','airborne','landingCount','hits','recoveries','brake','gas','clock','t'];
  for(let i=0;i<1200;i++){
   const input=q.rallyPreviewInput(a);a.tick(1/120,input);b.tick(1/120,input);tape.capture(a);
   for(const k of fields)assert.equal(a[k],b[k],id+' '+st.id+' '+k+' '+i);
  }
  assert(a.dirtFront>=0&&a.dirtRear>=0&&a.dirtWake>=0);assert(a.dirtRear>0);
  const painted=a.frame(16/9,'chase').vehicle.soilState;assert(painted.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.equal(painted[3],st.typ==='swe'?1:st.typ==='alp'?q.rallyDirtSource(a).snow:0);
  const last=tape.sample(tape.duration);for(const k of ['dirtFront','dirtRear','dirtWake'])assert(Math.abs(last[k]-a[k])<1e-6);
  // Park and jump: contamination does not evaporate or accumulate in air.
  const d0=[a.dirtFront,a.dirtRear,a.dirtWake];Object.assign(a,{vel:0,side:0,burnSpeed:0,skid:null,airborne:false});q.rallyDirtTick(a,1);assert.deepEqual([a.dirtFront,a.dirtRear,a.dirtWake],d0);
  Object.assign(a,{airborne:true,vel:40,burnSpeed:50});q.rallyDirtTick(a,1);assert.deepEqual([a.dirtFront,a.dirtRear,a.dirtWake],d0);
  Object.assign(a,{airborne:false,vel:0,burnSpeed:24,side:0});q.rallyDirtTick(a,1);assert(a.dirtRear>d0[1]&&a.dirtFront===d0[0]);
  rows.push({car:id,stage:st.id,distance:a.d,front:d0[0],rear:d0[1],wake:d0[2],snow:painted[3]});
 }
}
const q=boot(code,'works');const make=typ=>({c:{stage:{typ,grip:.85}},d:700,vel:20,burnSpeed:0,side:0,airborne:false});
const dry=make('sar'),snow=make('swe'),tarmac=make('ger');for(let i=0;i<2400;i++)for(const a of [dry,snow,tarmac])q.rallyDirtTick(a,1/120);
assert(dry.dirtRear>tarmac.dirtRear*2&&snow.dirtRear>tarmac.dirtRear*2);
assert(q.rallyDirtRead(snow)[3]===1&&q.rallyDirtRead(tarmac)[3]===0);
const m=require('./car/subaru22b-v52-detail.json'),newMesh=bytes(m.model.file),oldMesh=bytes(m.previous.file);const n=m.previous.vertices;const a=new Uint8Array(oldMesh),b=new Uint8Array(newMesh);
let tagChange=0;for(let i=0;i<n;i++){let off=24+32*i;for(let j=0;j<32;j++)if(a[off+j]!==b[off+j]){assert.equal(j,23);assert.equal(a[off+j],17);assert.equal(b[off+j],19);tagChange++}}
assert.equal(tagChange,m.originalRearLightVertices);
const dv=new DataView(newMesh);assert.equal(dv.getUint32(12,true),m.model.triangles*3);let plate=0;
for(let i=n;i<m.model.vertices;i++){const off=24+32*i;if(b[off+23]===20){let p=[0,4,8].map(x=>dv.getFloat32(off+x,true));assert(Math.abs(p[0])<=.251&&p[1]<-2.17&&p[2]>.36&&p[2]<.49);plate++;}}
assert.equal(plate,4);assert.equal(m.model.sourceCabin.sha256,m.previous.sourceCabin.sha256);
assert(code.includes('textureGrad(livery,grainCoord')&&code.includes('float budget=max(.080')&&code.includes('float prism=mix(.65'));
assert(code.includes(fs.readFileSync('tools/car/finish.js','utf8').trim()));
console.log(JSON.stringify(rows,null,2));console.log('PASS 38,400 paired production physics ticks unchanged across 32 car/stage combinations; recorded wheel-dependent contamination, parked and airborne retention, burnout deposition, stage differentiation, original mesh geometry, plate fit and cabin asset unchanged.');
