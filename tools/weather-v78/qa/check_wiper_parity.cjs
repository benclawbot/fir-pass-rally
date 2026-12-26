'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto');
function load(file){const code=fs.readFileSync(file,'utf8'),split=code.indexOf('var Cn=');assert(split>0);const ctx={console,URLSearchParams,TextDecoder,location:{search:'?car=works'},matchMedia:()=>({matches:false}),innerWidth:960,innerHeight:540,devicePixelRatio:1,addEventListener(){}};
 vm.runInNewContext(code.slice(0,split)+';globalThis.qa={nt,rallyWiperRest,rallyWiperExtension,rallyWiperContacts,rallyWiperPeriod,Tn,Sn,ie,RallyStage,RallyCabinGlassDamage};})();',ctx);return ctx.qa;}
const a=load(process.argv[2]),b=load(process.argv[3]),plain=x=>JSON.parse(JSON.stringify(x));
let angles=0,contacts=0,cracks=0;
assert.equal(a.rallyWiperPeriod,b.rallyWiperPeriod);
for(let i=-360;i<360;i++){
 const t=i/73,q=a.nt(t),r=b.nt(t);assert.deepEqual(plain(q),plain(r));angles++;
 for(const d of [.03,.10,.16,.25,.40,.58,.65,.8])for(const th of [-1.57,-1.25,-.7,-.25,0,.35,.8,1.4]){
  for(const rad of [.003,.009]){assert.equal(a.rallyWiperContacts(d,th,rad,a.nt(t-.013),q),b.rallyWiperContacts(d,th,rad,b.nt(t-.013),r));contacts++;}
 }
}
assert.deepEqual(plain(a.rallyWiperRest()),plain(b.rallyWiperRest()));
for(const mode of ['off','surface','full'])for(const zone of ['front','left','right','rear','fl','fr'])for(const value of [0,.2,.43,.65,1]){
 const st={mode,total:value,[zone]:value,front:0,left:0,right:0,rear:0,catastrophicZone:zone,catastrophicSeverity:value,wrecked:value===1};st[zone]=value;
 assert.deepEqual(plain(a.RallyCabinGlassDamage.uniforms(st)),plain(b.RallyCabinGlassDamage.uniforms(st)));cracks++;
}
console.log(JSON.stringify({sourceA:crypto.createHash('sha256').update(fs.readFileSync(process.argv[2])).digest('hex'),sourceB:crypto.createHash('sha256').update(fs.readFileSync(process.argv[3])).digest('hex'),angles,contacts,cracks,exact:true},null,2))
