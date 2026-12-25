'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),Module=require('module'),crypto=require('crypto'),path=require('path'),base=path.resolve('../rally-v65-release/tools'),G=require(base+'/world/geography.js');
require(base+'/world/v65/ecology/world-ecology.js');require(base+'/world/understory.js');require(base+'/world/verge.js');require(base+'/world/v65/trees/natural-trees.js');
const stage=fs.readFileSync(base+'/stages/runtime.js','utf8'),a=stage.indexOf('function landscapePlanes('),b=stage.indexOf('// All stage geometry',a),c=stage.indexOf('function insidePlant('),d=stage.indexOf('// Preselect all pages',c);
global.RallyStage=vm.runInNewContext(stage.slice(a,b)+stage.slice(c,d)+';({landscapePlanes,insidePlant,insideLandscape})');
function load(filename){const code=fs.readFileSync(filename,'utf8').replace('farRadius=4100','farRadius=350');const m=new Module(path.resolve(filename+'.qa'),module);m.filename=path.resolve(filename+'.qa');m._compile(code,m.filename);return m.exports;}
const B=load(base+'/world/render.js'),N=load('./render.js'),capture=JSON.parse(fs.readFileSync('../global-v65-qa/after/greenvale-perf.json'));
const ids={};const matrices=[];let cur=null;for(let i=0;i<capture.commands.length;i++){
 const a=capture.commands[i];if(a[0]==='uniformMatrix4fv'&&a[1]?.s==='vp'&&a[3].length===16){cur={vp:a[3],p:a[1].loc};}
 else if(a[0]==='uniform1i'&&a[1]?.s==='passKind'&&cur&&a[1].loc===cur.p&&[0,1,3,4].includes(a[2])&&(cur.p===31||cur.p===4||cur.p===89)){matrices.push({vp:cur.vp,pass:a[2]});cur=null;}
}
const poses=matrices.filter((v,i)=>i%2===0).slice(0,24);assert(poses.length>10);
const worldPose=[-4088.509017720605,-629.6897307545034,390.8],cfg0={cardMeta:Array.from({length:19},(_,i)=>i<10?[3.7,15.5,8]:[1.2,1.7,.8]),plantMeta:Array.from({length:26},(_,i)=>[i*60,60])};
function factory(R,small){let id=0,enabled=false,hashes=false,cmd=[],n=0,draws=0;
 const gl=new Proxy({ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,STATIC_DRAW:35044,DYNAMIC_DRAW:35048,FLOAT:5126,UNSIGNED_INT:5125,TRIANGLES:4,TRIANGLE_STRIP:5},{get(t,k){if(k in t)return t[k];return (...a)=>{if(k.startsWith('create'))return ++id;if(!enabled)return;n++;
 if(k==='drawArraysInstanced'){draws++;if(hashes)cmd.push([k,...a]);}
 else if(hashes&&k==='bufferSubData'){const v=a[2].subarray(a[3]||0,(a[3]||0)+(a[4]||a[2].length));cmd.push([k,v.length,crypto.createHash('sha256').update(Buffer.from(v.buffer,v.byteOffset,v.byteLength)).digest('hex')]);}
 };}});
 const w=G.create(61),r=R.create(gl,w,{'world.assets':{}},{small}),cfg={...cfg0,plantVAO:1,cardVAO:2},mesh={p:3,u:{vp:1,passKind:2,worldOrigin:3}},card={p:4,u:{vp:1,passKind:2,worldOrigin:3}},
 f={eye:[...worldPose,14],probeWorldOrigin:worldPose};r.prepare(f);
 function run(hash=false){enabled=true;hashes=hash;cmd=[];n=draws=0;const begin=performance.now();
 for(const {vp,pass}of poses)r.drawPlants(mesh,pass===3?null:card,vp,pass,f,cfg);
 const ms=performance.now()-begin;enabled=false;return{ms,n,draws,cmd};}
 // Warm both JIT and existing plant packet caches without timing.
 for(let i=0;i<5;i++)run();
 return{run,tiles:r.stats.tiles};}
const res=[];for(const small of [false,true]){
 const a=factory(B,small),b=factory(N,small),x=a.run(true),y=b.run(true);assert.deepEqual(x.cmd,y.cmd);assert.equal(x.draws,y.draws);
 const mt=[];for(let i=0;i<15;i++){let aa,bb;if(i%2){bb=b.run();aa=a.run();}else{aa=a.run();bb=b.run();}mt.push([aa.ms,bb.ms]);}
 const med=v=>v.slice().sort((a,b)=>a-b)[v.length>>1];
 res.push({small,tiles:a.tiles,matrices:poses.length,draws:x.draws,baseGLCommands:x.n,newGLCommands:y.n,bytesExact:true,baseMsMedian:med(mt.map(x=>x[0])),candidateMsMedian:med(mt.map(x=>x[1])),samples:mt});
}
console.log(JSON.stringify({result:'PASS',results:res,note:'Actual V65 drawPlants engine, actual captured scene VP matrices, exact upload SHA/draw parity, fake GL command recording CPU only. No physical FPS claim.'},null,2));
