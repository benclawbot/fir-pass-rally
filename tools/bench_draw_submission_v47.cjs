// Production Hs / Sn CPU submission benchmark. No GPU work or GL call latency;
// compare medians under identical input, not a physical display FPS estimate.
'use strict';
const fs=require('fs'),vm=require('vm'),Module=require('module'),path=require('path');
const stage=process.argv[2]||'fafe',target=process.argv[3]||'dist/rally.js';
const file=path.join(__dirname,'trace_stage.cjs');
let harness=fs.readFileSync(file,'utf8');
harness=harness.slice(0,harness.indexOf('if(process.env.RALLY_RENDER_BENCH)'));
const a=harness.indexOf('const commands='),b=harness.indexOf('let dashDraws=[];');
harness=harness.slice(0,a)+String.raw`
let id=0;const gl=new Proxy(constants,{get(t,k){
 if(k in t)return t[k];
 if(k==='getParameter')return t[k]=(q)=>q===0x9246?'Hardware capability fixture':16384;
 if(k==='getExtension')return t[k]=(q)=>q==='WEBGL_debug_renderer_info'?{UNMASKED_RENDERER_WEBGL:0x9246}:q==='EXT_color_buffer_float'?{}:null;
 if(k==='getProgramParameter')return t[k]=(p,q)=>q===t.ACTIVE_UNIFORMS?p.names.length:true;
 if(k==='shaderSource')return t[k]=(s,src)=>{s.src=src;};
 if(k==='attachShader')return t[k]=(p,s)=>{(p.ss??=[]).push(s);};
 if(k==='linkProgram')return t[k]=p=>{const set=new Set();for(const s of p.ss)for(const m of s.src.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+([\w\s,]+);/g))for(const n of m[1].split(','))set.add(n.trim());p.names=[...set];};
 if(k==='getActiveUniform')return t[k]=(p,i)=>({name:p.names[i]});
 if(k==='getUniformLocation')return t[k]=()=>++id;
 if(k==='checkFramebufferStatus')return t[k]=()=>t.FRAMEBUFFER_COMPLETE;
 if(k==='getShaderParameter')return t[k]=()=>true;
 if(k.startsWith('create'))return t[k]=()=>({id:++id});
 if(/^[A-Z_0-9]+$/.test(k))throw Error('Unknown constant: '+k);
 return t[k]=()=>{};
}});
`+harness.slice(b);
harness+=`
  const n=Number(process.env.RALLY_BENCH_FRAMES||160),start=Number(process.env.RALLY_BENCH_STATION||530);
  const view=process.env.RALLY_SEAT==='chase'?'chase':true;
  game.d=start;game.vel=22;game.gear=3;
  const median=a=>a.toSorted((a,b)=>a-b)[Math.floor(a.length/2)];
  const times=[];
  for(let i=-20;i<n;i++){
   // Adjacent immutable track poses (camera/physics timestamps are production).
   game.d=start+22*(i+20)/60;game.t=1+(i+20)/60;game.rev=5100;
   const f=game.frame(aspect,view),now=process.hrtime.bigint();
   renderer.paint(f);
   const ms=Number(process.hrtime.bigint()-now)/1e6;
   if(i>=0)times.push(ms);
  }
  console.log(JSON.stringify({stage:selected,view,frames:n,medianMs:median(times),p90Ms:times.toSorted((a,b)=>a-b)[Math.floor(.90*n)],meanMs:times.reduce((s,x)=>s+x,0)/n}));
`;
process.argv=[process.argv[0],file,'530','/tmp/unused',target,stage];
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(harness,file);
