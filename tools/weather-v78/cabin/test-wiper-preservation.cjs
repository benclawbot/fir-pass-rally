// Actual old/new 180-degree motor, blade contacts and rain particles, plus
// production Sn frames. No replacement wiper physics.
'use strict';const vm=require('node:vm'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),assert=require('node:assert/strict');
const here=__dirname,assets=path.resolve(here,'../../../dist/assets');
function qa(file){
 const src=fs.readFileSync(file,'utf8'),env={TextDecoder,URLSearchParams,console,location:{search:'?car=works'},matchMedia:()=>({matches:false}),innerWidth:1000,innerHeight:600,devicePixelRatio:1,document:{createElement(){return{getContext(){return{}}}}}};
 vm.runInNewContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={Tn,Sn,RallyStage,nt,rallyWiperRest,rallyWiperPeriod,rallyWiperContacts,rallyWiperExtension};})();',env);return env.qa;
}
const base=qa(path.resolve(here,'../../../dist/rally-571cf4e9646fdaf6.js')),cur=qa(process.argv[2]||path.resolve(here,'../../../dist/rally.js'));
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
let motorChecks=0,poseChecks=0;
for(let i=0;i<=1800;i++){same(base.nt(i*base.rallyWiperPeriod/1800),cur.nt(i*cur.rallyWiperPeriod/1800));motorChecks++}
const arc=(cur.nt(cur.rallyWiperPeriod*.5).angle-cur.nt(0).angle)*180/Math.PI;
assert(arc>177&&arc<182);
function course(q,id){const d=q.RallyStage.find(id),b=zlib.gunzipSync(fs.readFileSync(path.join(assets,'stage-tour',d.pack)));return q.RallyStage.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),d)['course.json']}
for(const id of ['sweet-lamb','ouninpohja']){
 const a=new base.Sn(course(base,id)),b=new cur.Sn(course(cur,id));
 for(const g of [a,b]){g.reset(false);g.d=350;g.vel=35;g.side=6;g.slip=.5;g.steer=.18;g.roll=.05;}
 for(let i=0;i<=16;i++)for(const v of [true,false]){a.t=b.t=i*cur.rallyWiperPeriod/16;const x=a.frame(16/9,v),y=b.frame(16/9,v);for(const k of ['world','view','inv','local','press','rate','extension','parts'])same(x[k],y[k]);assert(y.glassMotion.forward===35&&y.glassMotion.side===6&&y.glassMotion.yawRate===.5);poseChecks++;}
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)};
function pane(x,y){const flare=(.14*clamp(y/.72,0,1.12)-.025)*smooth(.02,.13,y),base=(x+.058)/(1+flare),arch=.728-.112*Math.pow(clamp(Math.abs(base/.78),0,1),2.1);return Math.abs(base)<.733*(1-.15*y)&&y<=arch&&y>.025}
function coverage(q){
 const beads=[];for(let y=.03;y<.76;y+=.012)for(let x=-.86;x<.86;x+=.012)if(pane(x,y))beads.push({x,y,r:.00045,side:false,trail:true,key:0,life:8,age:0,dx:0,dy:0,slip:.004});
 for(let i=0;i<100;i++)beads.push({x:1.1,y:.3+i*.001,r:.00045,side:true,trail:true,key:0,life:8,age:0,dx:0,dy:0,slip:.004});
 const r=new q.Tn();r.beads=beads.slice();r.t=0;r.prev=q.nt(0);r.credit=0;r.fall=()=>{};
 for(let i=0;i<Math.ceil(q.rallyWiperPeriod*.5*120);i++)r.update(1/120,0,0);
 const remaining=new Set(r.beads);
 return {removed:beads.filter(b=>!b.side&&!remaining.has(b)).length,sideRemain:beads.filter(b=>b.side&&remaining.has(b)).length,total:beads.length-100,fingerprint:beads.map(b=>Number(remaining.has(b))).join('')};
}
const old=coverage(base),next=coverage(cur);same(old,next);assert.equal(next.sideRemain,100);
const result={motorChecks,poseChecks,arcDegrees:arc,staticBeadCoverage:next.removed/next.total,removed:next.removed,tested:next.total,sideSentinels:next.sideRemain,exactStaticBeadSet:true};
console.log(JSON.stringify(result,null,2));
fs.writeFileSync(path.join(here,'wiper-preservation.json'),JSON.stringify(result,null,2));
