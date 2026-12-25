'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const candidate=fs.readFileSync(process.argv[2]||'./render.js','utf8'),source=fs.readFileSync(process.argv[3]||'../rally-perf-v64/tools/stages/runtime.js','utf8');
const a=candidate.indexOf(' function foliageBox(){'),b=candidate.indexOf(' function foliageTreePackets(',a),c=source.indexOf('function insidePlant('),d=source.indexOf('function plantVisible(',c);
const {foliageBox,foliageAdd,foliageBounds,insidePlant}=vm.runInNewContext(candidate.slice(a,b)+source.slice(c,d)+';({foliageBox,foliageAdd,foliageBounds,insidePlant})');
const capture=JSON.parse(fs.readFileSync(process.argv[4]||'../v64-perf-qa/perf-geo-shader-forest.json')),select=capture.commands.filter(c=>c[0]==='uniformMatrix4fv'&&c[1]?.s==='vp'&&c[3].length===16);
const matrices=select.slice(0,120).map(c=>c[3]);if(!matrices.length)throw Error('No real vp matrices');
function planes(vp){const q=new Float64Array(24),r=q.rallyXY=new Float64Array(6);for(let p=0;p<6;p++){const a=p%3,s=p<3?1:-1,i=p*4;for(let j=0;j<4;j++)q[i+j]=vp[4*j+3]+s*vp[4*j+a];r[p]=Math.hypot(q[i],q[i+1]);q[i+3]+=6*Math.hypot(q[i],q[i+1],q[i+2]);}return q;}
let seed=0x9a1e09;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let count=0,accept=0,reject=0,partial=0,checks=0;
for(const vp of matrices){const q=planes(vp);
 for(let n=0;n<320;n++){const cx=-11246+(rnd()-.5)*3800,cz=-2602+(rnd()-.5)*3800,y=540+(rnd()-.5)*400,b=foliageBox(),rows=[];
  for(let k=0;k<24;k++){const row=[cx+(rnd()-.5)*64,cz+(rnd()-.5)*64,y+(rnd()-.5)*24,.3+rnd()*14,rnd()*2,1+rnd()*39];rows.push(row);foliageAdd(b,...row);}
  const status=foliageBounds(b,q),visible=rows.map(r=>insidePlant(q,...r));
  if(status===0){assert(!visible.some(Boolean));reject++;}
  else if(status===2){assert(visible.every(Boolean));accept++;}
  else partial++;
  checks+=visible.length;count++;
 }
}
console.log(JSON.stringify({result:'PASS',realViewMatrices:matrices.length,packets:count,rootPredicateChecks:checks,acceptedPackets:accept,rejectedPackets:reject,partialPackets:partial}));
