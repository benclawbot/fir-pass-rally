/* Compare real generated mesh vertices: season appears only in material channels.
   node test_winter_banks_v63.cjs production-before production-after QA-report.json */
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm'),{performance}=require('node:perf_hooks'),crypto=require('node:crypto');
function env(p){let s=fs.readFileSync(p,'utf8'),i=s.indexOf('var Cn='),ctx={console,Math,TextDecoder,URLSearchParams,location:{search:'?mode=world'},matchMedia:()=>({matches:false}),innerWidth:640,innerHeight:360,devicePixelRatio:1,addEventListener(){}};vm.createContext(ctx);vm.runInContext(s.slice(0,i)+';globalThis.wqa=RallyWorld.get();})();',ctx);return {r:ctx.WorldRender,w:ctx.wqa,sha:crypto.createHash('sha256').update(s).digest('hex')};}
let A=env(process.argv[2]),B=env(process.argv[3]),snap=[];
for(const [id,x,z] of [['pinehaven',-10227,-3881],['glacier',-8150,-5573],['ridge',3094,-5324],['forest',-11246,-2602],['greenvale',-3800,240],['canyon',12100,5450],['dunes',7100,5200]]){
 const [ix,iz]=[Math.floor(x/256),Math.floor(z/256)];let geo=0,banks=0,road=0,outer=0,inner=0,roadMismatch=0,channels=0,peak=0,haloOutside=0,ms=[];const roadQuery=p=>A.w.nearestRoad(p[0],p[1],45);
 for(const step of [8,32]){let t=performance.now(),a=A.r.makeTerrain(A.w,ix,iz,step),ta=performance.now()-t;t=performance.now();let b=B.r.makeTerrain(B.w,ix,iz,step),tb=performance.now()-t;ms.push({step,before:+ta.toFixed(1),after:+tb.toFixed(1)});assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i+=13){if(a[i+11]!==2)continue;geo++;
   for(let k=0;k<13;k++)if(k!==7&&Math.abs(a[i+k]-b[i+k])>1e-8)channels++;
   if(Math.abs(a[i+7]-b[i+7])>1e-8){banks++;peak=Math.max(peak,-b[i+7]);const near=roadQuery(a.slice(i,i+3));if(!near||near.distance-near.width*.5>31)haloOutside++;}
  }
 }
 const roadA=A.r.makeRoad(A.w,ix,iz),roadB=B.r.makeRoad(B.w,ix,iz);assert.equal(roadA.length,roadB.length);assert.deepEqual(Array.from(roadA.transition),Array.from(roadB.transition));
 for(let i=0;i<roadA.length;i+=13){road++;for(let k=0;k<13;k++)if(roadA[i+k]!==roadB[i+k]){if(k!==10||(roadA[i+11]!==57&&roadA[i+11]!==58))roadMismatch++;else if(Math.abs(roadA[i+6])>1.03)outer++;else inner++;}}
 assert.equal(channels,0);assert.equal(haloOutside,0);assert.equal(roadMismatch,0);
 snap.push({id,landVertices:geo,bankVertices:banks,peak,roadVertices:road,shoulderColorChanges:inner+outer,changedNonmaterialChannels:channels+roadMismatch,leaks:haloOutside,ms});
}
assert(snap.find(x=>x.id==='pinehaven').bankVertices>0);assert(snap.find(x=>x.id==='pinehaven').shoulderColorChanges>0);for(const r of snap.filter(x=>['dunes','canyon','greenvale'].includes(x.id)))assert.equal(r.bankVertices,0);
const d={beforeSHA:A.sha,afterSHA:B.sha,pass:true,notes:'No changed geometry, positions, normals, road/fan/marking weights or tire contact. Cold-region-only per-vertex mask, no extra texture units or vertex bytes.',snap};fs.writeFileSync(process.argv[4],JSON.stringify(d,null,2));console.log(JSON.stringify(d));
