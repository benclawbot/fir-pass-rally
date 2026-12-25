/* Validate the compact generator against the original 13-channel quad stream,
   reconstructing every submitted triangle and all vertex fields. */
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
function runtime(p){let s=fs.readFileSync(p,'utf8'),ctx={console,Math,TextDecoder,URLSearchParams,location:{search:'?mode=world'},matchMedia:()=>({matches:false}),innerWidth:640,innerHeight:360,devicePixelRatio:1,addEventListener(){}};vm.createContext(ctx);vm.runInContext(s.slice(0,s.indexOf('var Cn='))+';globalThis.W=RallyWorld.get();})();',ctx);return {r:ctx.WorldRender,w:ctx.W};}
const a=runtime(process.argv[2]),b=runtime(process.argv[3]),poses=[[-8150,-5573],[3094,-5324],[-10227,-3881],[-11246,-2602],[-4300,-4200],[-3800,240],[8917,776],[-11527,3074],[7100,5200],[12100,5450],[10450,2600]];
let totals={tiles:0,triangles:0,oldVertexRows:0,newVertexRows:0,fields:0,errors:0,oldBytes:0,newBytes:0,beforeMs:0,afterMs:0};
for(const [x,z] of poses)for(const step of [8,32]){const ix=Math.floor(x/256),iz=Math.floor(z/256);let t=performance.now(),o=a.r.makeTerrain(a.w,ix,iz,step);totals.beforeMs+=performance.now()-t;t=performance.now();const n=b.r.makeTerrain(b.w,ix,iz,step,true);totals.afterMs+=performance.now()-t;
 const N=256/step+1,gq=(N-1)**2,G=N*N;assert.equal(n.gridN,N);assert.equal(o.length/13-gq*4,n.length/13-G);let rows=[];for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){let d=j*N+i;rows.push(d,d+1,d+N+1,d+N);}for(let i=G;i<n.length/13;i++)rows.push(i);
 assert.equal(rows.length*13,o.length);for(let k=0;k<rows.length;k++)for(let j=0;j<13;j++)if(!Object.is(Math.fround(o[k*13+j]),Math.fround(n[rows[k]*13+j])))totals.errors++;
 totals.tiles++;totals.triangles+=o.length/26;totals.oldVertexRows+=o.length/13;totals.newVertexRows+=n.length/13;totals.fields+=o.length;totals.oldBytes+=o.length*4+o.length/52*6*4;totals.newBytes+=n.length*4+o.length/52*6*2;}
totals.pass=totals.errors===0;fs.writeFileSync(process.argv[4],JSON.stringify(totals,null,2));console.log(totals);assert(totals.pass);
