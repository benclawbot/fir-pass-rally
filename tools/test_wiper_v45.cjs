/* Actual production cockpit meshes, poses, rain beads and matching shader.
 * Defaults to the exact player entry; RALLY_TEST_SOURCE selects a staged bundle. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {loadQA,course,car}=require(process.cwd()+'/tools/test_handbrake_rotation.cjs');
const entry='dist/'+fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const filename=process.env.RALLY_TEST_SOURCE||entry,src=fs.readFileSync(filename,'utf8');
const archived='dist/rally-c386468ee3565643.js';
function load(f,vehicle='works'){
 const code=fs.readFileSync(f,'utf8'),box={TextDecoder,URLSearchParams,console,location:{search:'?car='+vehicle}};
 const cut=code.indexOf('var bl=["cabin"');assert(cut>0);
 vm.runInNewContext(code.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage,Tn,nt,rest:typeof rallyWiperRest==="function"?rallyWiperRest:null,contact:typeof rallyWiperContacts==="function"?rallyWiperContacts:null,ext:typeof rallyWiperExtension==="function"?rallyWiperExtension:null,period:typeof rallyWiperPeriod==="number"?rallyWiperPeriod:1.64};})();',box);
 box.qa.cache=new Map();return box.qa;
}
const q=load(filename),prior=load(archived),period=q.period;
const P=[-.072,1.546,-.329],V=[0,-.57,.822],N=[0,.822,.57];
const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),dot=(a,b)=>a.reduce((x,y,i)=>x+y*b[i],0);
const read=(name)=>{const b=zlib.gunzipSync(fs.readFileSync('dist/assets/'+name+'.gz'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const v=new Float32Array(read('cabin.raw')),ind=new Uint32Array(read('indices.raw')),sizes=JSON.parse(fs.readFileSync('dist/assets/cabin.json'));
function group(id,tag=null){const k=sizes.slice(0,id).reduce((a,b)=>a+b,0);return [...new Set(ind.slice(k,k+sizes[id]))].filter(i=>tag===null||v[i*16+11]===tag).map(i=>Array.from(v.slice(i*16,i*16+3)));}
const rubber=group(11,12),hardware=group(11),arm=group(3),upper=Math.max(...rubber.map(p=>dot(add(p,P,-1),V))),lower=Math.min(...rubber.map(p=>dot(add(p,P,-1),V)));
assert(Math.abs(upper-.619)<.001&&Math.abs(lower-.106)<.001,'rubber strip contact radius is inconsistent with real mesh');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)};
function pane(x,y){const flare=(.14*clamp(y/.72,0,1.12)-.025)*smooth(.02,.13,y),base=(x+.058)/(1+flare),
 arch=.728-.112*Math.pow(clamp(Math.abs(base/.78),0,1),2.1);
 return Math.abs(base)<.733*(1-.15*y)&&y<=arch&&y>.025;
}
function trans(m,p){return p.map((x,i)=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);}
function onGlass(eye,p){
 const ray=add(p,eye,-1),hit=add(add(eye,P,-1),ray,dot(N,add(P,eye,-1))/dot(N,ray));
 return {x:hit[0],y:dot(hit,V)};
}
// Real weather and camera selection; the dry stage cannot activate its wiper.
// Different steering pods/cabins still mount the same physical wiper shaft.
let poseChecks=0,parkSky=0,oldSky=0;
for(const name of ['works','i20','gr','a3']){
 const a=load(filename,name),dry=car(a,course(a,'turini-entrevaux'),90,40),wet=car(a,course(a,'sweet-lamb'),90,40),old=car(prior,course(prior,'turini-entrevaux'),90,40);
 for(const view of [true,false])for(const aspect of [16/9,9/16,2.25]){
  for(const time of [0,.22,.445,.89,1.12,1.78,4.33]){
   wet.t=dry.t=old.t=time;const f=dry.frame(aspect,view),o=old.frame(aspect,view),w=wet.frame(aspect,view),s=a.nt(time);
   assert.equal(f.rate,0);assert.equal(f.local[3],a.rest().angle);assert.equal(w.local[3],s.angle);
   assert.equal(w.rate,s.rate);assert.equal(w.extension,s.extension);assert(Math.abs(f.local[3]+Math.PI/2)<.035);
   assert(w.parts[3].every(Number.isFinite)&&w.parts[11].every(Number.isFinite));
   // Pivot does not move. Rubber strip remains straight, bolted to its
   // common pantograph, and reaches the exact radial contact band.
   assert(Math.hypot(...add(trans(w.parts[3],P),P,-1))<1e-6);
   const ys=rubber.map(p=>{const p2=add(trans(w.parts[11],p),P,-1),ang=Math.atan2(p2[0],dot(p2,V));assert(Math.abs(ang-s.angle)<.1);return Math.hypot(p2[0],dot(p2,V));});
   assert(Math.abs(Math.min(...ys)-(.106+s.extension))<.003);
   assert(Math.abs(Math.max(...ys)-(.619+s.extension))<.003);
   const overlap=.2972-(.102+s.extension);assert(overlap>.016,'extension detached from its solid sleeve');
   for(const [frame,isPrior] of [[f,false],[o,true]]){
    let highest=0;
    for(const [verts,index] of [[rubber,11],[arm,3]])for(const p of verts){
     const plane=onGlass(frame.local.slice(0,3),trans(frame.parts[index],p));
     if(pane(plane.x,plane.y))highest=Math.max(highest,plane.y);
    }
    if(isPrior)oldSky=Math.max(oldSky,highest);else parkSky=Math.max(parkSky,highest);
   }
   poseChecks++;
  }
 }
}
assert(parkSky<.070&&parkSky<oldSky*.3,'parked blade is still cutting into the transparent pane');
// The oscillatory motor is continuous: stops reversing rather than
// teleporting, both arms stay physically on the pane through 720 samples.
let activeArc=0,maxRate=0;for(let i=0;i<=720;i++){
 const s=q.nt(period*i/720);maxRate=Math.max(maxRate,Math.abs(s.rate));assert(s.extension>=0&&s.extension<.18);
 if(i<360)assert(s.rate>=-1e-9);if(i>360)assert(s.rate<=1e-9);
 const end=.626+s.extension,dx=end*Math.sin(s.angle),dy=end*Math.cos(s.angle);
 if(dy>.025)assert(pane(dx,dy),'extending blade clips through roof/pillar');
}
activeArc=(q.nt(period*.5).angle-q.nt(0).angle)*180/Math.PI;
assert(activeArc>177&&activeArc<182);assert(Math.abs(q.nt(0).rate)<1e-8&&Math.abs(q.nt(period*.5).rate)<1e-8);
assert(Math.abs(q.nt(period).angle-q.nt(0).angle)<1e-8);
// Actual Tn rain particles, not a replica: a dense grid of stationary small
// beads, including a side-window sentinel; no precipitation/lens/merging.
const beads=[];let expected=0,central=0,side=0;
for(let y=.03;y<.76;y+=.012)for(let x=-.86;x<.86;x+=.012)if(pane(x,y)){
 const a=Math.atan2(x,y),d=Math.hypot(x,y),e=q.ext(a),w=d>=.106+e-.00045&&d<=.619+e+.00045&&a>=q.rest().angle&&a<=q.nt(period*.5).angle;
 beads.push({x,y,r:.00045,side:false,trail:true,key:0,life:8,age:0,dx:0,dy:0,slip:.004,cleared:w});if(w)expected++;
}
for(let i=0;i<100;i++)beads.push({x:1.1,y:.3+i*.001,r:.00045,side:true,trail:true,key:0,life:8,age:0,dx:0,dy:0,slip:.004});
const rainfall=new q.Tn();rainfall.beads=beads.slice();rainfall.t=0;rainfall.prev=q.nt(0);rainfall.credit=0;rainfall.fall=()=>{};
for(let i=0;i<Math.ceil(period*.5*120);i++)rainfall.update(1/120,0,0);
const after=new Set(rainfall.beads);let removed=0,missed=0,extra=0;for(const b of beads){if(b.side){assert(after.has(b));side++;continue;}
 if(b.cleared&&after.has(b))missed++;if(!b.cleared&&!after.has(b))extra++;if(!after.has(b))removed++;
}
assert(missed===0&&extra<15,'CPU drops do not match blade: '+[missed,extra]);
const percentage=100*removed/(beads.length-side);
// Earlier shipping particle solver, run through one entire oscillation.
const oldRain=new prior.Tn();oldRain.beads=beads.map(b=>({...b,age:0}));const oldGrid=oldRain.beads.slice();oldRain.t=0;oldRain.prev=prior.nt(0);oldRain.credit=0;oldRain.fall=()=>{};
for(let i=0;i<Math.ceil(prior.period*120);i++)oldRain.update(1/120,0,0);
const oldAfter=new Set(oldRain.beads);let oldRemoved=0,focusN=0,focusRemoved=0,oldFocusRemoved=0;
for(let i=0;i<beads.length;i++){
 const b=beads[i];if(b.side)continue;
 if(!oldAfter.has(oldGrid[i]))oldRemoved++;
 if(b.y>.16&&Math.abs(b.x)<.60){focusN++;if(!after.has(b))focusRemoved++;if(!oldAfter.has(oldGrid[i]))oldFocusRemoved++;}
}
const oldPercentage=100*oldRemoved/(beads.length-side);
assert(percentage>oldPercentage+12,'active sweep has not improved in the real glass');
assert(percentage>75&&percentage<83,'cleared glass fraction');
// Shader constants, contact boundaries and period are the same as the
// needle-independent analytic wetness model; EGL tests compile the shader.
const shader=src.split('var Bs=`')[1].split('`;var zs')[0];
assert(shader.includes('wiperExtension(a)')&&shader.includes('phase=t/1.78')&&shader.includes('fract(phase-v),fract(phase+v)'));
assert(shader.includes('smoothstep(.619,.626,len-extra)')&&shader.includes('smoothstep(.100,.109,len-extra)')&&shader.includes('if(side)inside=0.'));
console.log(JSON.stringify({poseChecks,actualArcDegrees:+activeArc.toFixed(2),peakAngularSpeed:+maxRate.toFixed(2),newParkMaxVisibleHeightMetres:+parkSky.toFixed(3),oldParkMaxVisibleHeightMetres:+oldSky.toFixed(3),testedDrops:beads.length-side,removed,expected,unwipedExpected:missed,clearedAreaPct:+percentage.toFixed(2),oldClearedAreaPct:+oldPercentage.toFixed(2),centralDrivingGlassPct:+(100*focusRemoved/focusN).toFixed(2),oldCentralDrivingGlassPct:+(100*oldFocusRemoved/focusN).toFixed(2),untouchedSidePaneBeads:side},null,2));
