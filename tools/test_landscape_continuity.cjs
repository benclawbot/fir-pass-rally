/* World-geometry continuity regression. Extracts the production plant submission
 * function, instruments the two real model-selection sites and observes the
 * complete route through the production chase/cockpit cameras. No independent
 * reimplementation of the tree-distance rule. Native capture remains separate.
 * From repo root: node tools/test_landscape_continuity.cjs [candidate.js] [V21.js]
 * With two args the same persistent tree IDs are traced on both releases.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib'),crypto=require('node:crypto');
const path=require('node:path'),digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const file=process.argv[2]||'dist/'+fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const old=process.argv[3]||null;
function load(f){
 const src=fs.readFileSync(f,'utf8'),ctx={TextDecoder,URLSearchParams,console};
 const end=src.indexOf(';function Es(r,e,t)');assert.ok(end>0);
 vm.createContext(ctx);vm.runInContext(src.slice(0,end)+';globalThis.qa={Sn,RallyStage};})();',ctx);
 const cut=src.indexOf('function Qs('),endQs=src.indexOf('function zn(',cut);assert.ok(cut>0&&endQs>cut);
 const fixed=src.slice(cut,endQs).includes('const model=stable?');let qs=src.slice(cut,endQs);
 const site=fixed?'if(stable?model===0:':'if(A===19||Gn>Lt*Lt){';assert.equal(qs.split(site).length,2);
 qs=qs.replace(site,'observe(A,K,'+(fixed?'model':'Gn>Lt*Lt?0:(Gn>Pt*Pt?1:2)')+',Gn);'+site);
 // Track the candidate's own once-per-stage bound construction. Do not
 // duplicate the transformed cylinder/page math in this regression harness.
 const bounds=src.match(/const plantBounds=(Je\.map\(\(W,A\)=>\{[\s\S]*?\n\}\));/);
 if(qs.includes('plantBounds['))assert(bounds,'missing production bound builder');
 return {...ctx.qa,qs,fixed,bounds:bounds&&bounds[1]};
}
const candidate=load(file),before=old?load(old):null;assert.ok(candidate.fixed);if(old)assert.ok(!before.fixed);
const dir='dist/assets/',json=f=>JSON.parse(fs.readFileSync(dir+f)),raw=f=>{const bytes=zlib.gunzipSync(fs.readFileSync(dir+f));return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);};
function assets(st){
 if(st.id!=='fir-pass')return candidate.RallyStage.parse(raw('stage-tour/'+st.pack),st);
 return {'course.json':json('course.json'),'earth.raw':raw('earth.raw.gz'),'ranges.json':json('ranges.json'),'grove.raw':raw('grove.raw.gz'),'grove.json':json('grove.json')};
}
function layers(a){
 const flat=new Float32Array(a['grove.raw']);let offset=0;
 return a['grove.json'].slice(0,10).map(n=>{const r=flat.subarray(offset,offset+n*12);offset+=n*12;return r;});
}
const beOriginal=json('plants.json'),Ke=json('forest.json'),plantRaw=raw('plants.raw.gz');
function tracker(build,assets,param){
 const Je=layers(assets),{RallyStage}=build;let seen,verts;
 // The production renderer generates its compact mesh ranges on load;
 // measure the actual current mesh submission, not obsolete original ranges.
 const be=RallyStage.compactTreeMeshes?RallyStage.compactTreeMeshes(plantRaw,beOriginal).meta:beOriginal;
 const no=()=>{},t=new Proxy({TRIANGLES:4,TRIANGLE_STRIP:5,drawArraysInstanced(type,first,count,n){verts+=count*n;}},{get:(a,k)=>a[k]??no});
 const tr=(A,K,model,sq)=>{assert.ok(model>=0&&model<=2);seen.set(A*65536+K/12,[model,sq]);};
 const fixedTrees=build.fixed?RallyStage.treeModels(Je,assets['course.json'],param.soft||param.touch):[],rootPages=build.fixed?Je.map(RallyStage.plantPages):[];
 const context={Je,be,Ke,t,xe:new Float64Array(36),ct:new Uint32Array(60),Pe:new Float32Array(16384*16),Oi:new Uint32Array(16384),we:new Float32Array(16384*12),
  M:no,b:{u:{},p:1},f:{p:2},Ve:0,He:0,Yt:0,qt:0,w:0,RallyStage,fixedTrees,rootPages,terrain:assets['course.json'].stage,
  l:param.soft||param.touch,o:param.touch,s:param.soft,observe:tr};
 if(build.bounds)context.plantBounds=Function('Je','be','Ke','rootPages','return '+build.bounds)(Je,be,Ke,rootPages);
 const run=Function(...Object.keys(context),'return '+build.qs+';')(...Object.values(context));
 return {Je,frame(x){seen=new Map();verts=0;run(x,x.world,0);return {seen,verts};}};
}
function geometry(a){
 const {RallyStage}=candidate,course=a['course.json'],ranges=a['ranges.json'],buf=a['earth.raw'],p=new Float32Array(buf),v0=new Float32Array(p);
 const courseHash=digest(JSON.stringify(course));RallyStage.prepareBackdrop(a);
 assert.equal(digest(JSON.stringify(course)),courseHash,'course, collision and elevations changed');
 const hash=digest(new Uint8Array(buf));RallyStage.prepareBackdrop(a);assert.equal(digest(new Uint8Array(buf)),hash,'second renderer changed world geometry');
 const pages=RallyStage.landscapePages(buf,ranges),all=[...pages.road,...pages.land].sort((a,b)=>a[0]-b[0]);let at=0,groundVerticesAdjusted=0,terrainRoadVertices=0;
 for(const b of all){
  const [start,end]=b;assert.equal(start,at);at=end;
  assert.equal(start%4,0);assert.equal(end%4,0);assert.equal((start*6)%12,0);assert.equal(((end-start)*1.5)%3,0);
  for(let k=start*12;k<end*12;k+=12){
   for(let i=0;i<3;i++)assert.ok(Number.isFinite(p[k+i])&&p[k+i]>=b[2+i]-.001&&p[k+i]<=b[5+i]+.001,'vertex escaped its draw bound');
   if(p[k+2]!==v0[k+2])groundVerticesAdjusted++;
   if(p[k+11]===1||(p[k+11]===2&&p[k+6]<=18)){
    terrainRoadVertices++;assert.equal(p[k],v0[k]);assert.equal(p[k+1],v0[k+1]);assert.equal(p[k+2],v0[k+2],'play surface moved');
   }
  }
 }
 assert.equal(at,p.length/12);assert.ok(terrainRoadVertices>10000);
 if(!course.stage)assert.equal(groundVerticesAdjusted,0,'original Fir geometry must remain identical');
 return {pages,count:all.length,nativeQuads:p.length/48,groundVerticesAdjusted,terrainRoadVertices};
}
function centerInterior(groups,id,M){
 const w=groups[id>>16],i=(id%65536)*12,px=w[i],py=w[i+1],pz=w[i+2]+3;
 const X=px*M[0]+py*M[4]+pz*M[8]+M[12],Y=px*M[1]+py*M[5]+pz*M[9]+M[13],W=px*M[3]+py*M[7]+pz*M[11]+M[15];
 return W>35&&Math.abs(X)<.89*W&&Math.abs(Y)<.83*W;
}
const stats=[];
for(const st of candidate.RallyStage.all){
 const a=assets(st),base=old?assets(st):null,c=a['course.json'],test=geometry(a),all=Object.values(test.pages).flat();
 const checkGame=new candidate.Sn(c);checkGame.reset(false);let boundsChecks=0;
 for(let d=0;d<c.length;d+=67){
  checkGame.d=d;const x=checkGame.frame(16/9,'chase'),planes=candidate.RallyStage.landscapePlanes(x.world,new Float64Array(24));
  for(const list of Object.values(test.pages)){
   let calls=[],count=0;candidate.RallyStage.drawLandscape(list,planes,(start,n)=>{assert.equal(start%4,0);assert.equal(n%4,0);calls.push([start,start+n]);count+=n;});
   assert.equal(count,list.reduce((v,b)=>v+(candidate.RallyStage.insideLandscape(b,planes)?b[1]-b[0]:0),0));
   let k=0;
   for(const b of list){while(k<calls.length&&calls[k][1]<=b[0])k++;if(candidate.RallyStage.insideLandscape(b,planes)){boundsChecks++;assert.ok(k<calls.length&&calls[k][0]<=b[0]&&calls[k][1]>=b[1]);}}
  }
 }
 const profiles=[];
 for(const [label,param] of Object.entries({desktop:{soft:false,touch:false},mobile:{soft:false,touch:true},software:{soft:true,touch:false}})){
  const tr=tracker(candidate,a,param),bt=before?tracker(before,base,param):null,game=new candidate.Sn(c),other=bt?new before.Sn(base['course.json']):null;
  let changes=0,bchanges=0,newLateStarts=0,lateStarts=0,formerlyAbsent=0,frames=0,checks=0,verts=0,oldverts=0,best=null;
  const seenIds=new Set();
  // Each camera has its own preceding frame. Never count the switch *between*
  // modes or a track reset as an approaching tree.
  for(const view of ['chase',false]){
   let prev=null,prevB=null;
   game.reset(false);if(other)other.reset(false);
   for(let d=0;d<=c.length;d+=9){
    game.d=d;game.t=1;game.vel=10;if(other){other.d=d;other.t=1;other.vel=10;}
    const x=game.frame(16/9,view),{seen,verts:v}=tr.frame(x),b=bt?bt.frame(other.frame(16/9,view)):null,bSeen=b?.seen;verts+=v;oldverts+=b?.verts||0;
    for(const [id,[model,dis]] of seen){seenIds.add(id);
     if(prev?.has(id)){checks++;if(prev.get(id)[0]!==model)changes++;}
     if(prev&&!prev.has(id)&&centerInterior(tr.Je,id,prev.world)&&centerInterior(tr.Je,id,x.world))newLateStarts++;
     if(bSeen&&!bSeen.has(id))formerlyAbsent++;
    }
    if(prevB)for(const [id,[model,sq]] of bSeen){
     if(prevB.has(id)&&prevB.get(id)[0]!==model){bchanges++;const was=prevB.get(id)[0];
      if(seen.has(id)&&prev.has(id)&&view==='chase'&&(best===null||was===0&&model>0&&best.priority<2))best={id,category:Math.floor(id/65536),index:id%65536,fromMetres:d-9,toMetres:d,oldModels:[was,model],newModels:[prev.get(id)[0],seen.get(id)[0]],priority:was===0&&model>0?2:1};
     }else if(!prevB.has(id)&&prev?.has(id)&&seen.has(id)){
      // A visible V22 tree was absent last V21 frame; discard new trees at
      // viewport boundaries, near clip or behind the camera. Count only
      // already-interior trunks beyond 35 m in both observations.
      if(centerInterior(tr.Je,id,x.world)&&centerInterior(tr.Je,id,prev.world))lateStarts++;
     }
    }
    prev=seen;prev.world=x.world;prevB=bSeen;frames++;
   }
  }
  assert.ok(checks>100);assert.equal(newLateStarts,0,st.id+' introduced a tree inside an already visible stretch');assert.equal(changes,0,st.id+' changes a visible tree model');
  if(before&&st.id==='fir-pass'){assert.ok(bchanges>10);assert.ok(lateStarts>20);assert.ok(formerlyAbsent>500);}
  profiles.push({label,frames,trackedTrees:seenIds.size,repeatObservations:checks,modelSwaps:changes,lateInteriorStarts:newLateStarts,priorModelSwaps:old?bchanges:null,priorLateInteriorStarts:old?lateStarts:null,nowVisibleAbsentInV21:old?formerlyAbsent:null,
    meanTreeVertices:Math.round(verts/frames),priorMeanTreeVertices:old?Math.round(oldverts/frames):null,example:best});
 }
 stats.push({stage:st.id,quads:test.nativeQuads,alignedPages:test.count,visibleBoundsChecks:boundsChecks,unchangedRoadAndVergeVertices:test.terrainRoadVertices,offCourseHeightsAdjusted:test.groundVerticesAdjusted,profiles});
}
console.log(JSON.stringify({productionEntry:path.basename(file),comparedWith:old?path.basename(old):null,stages:stats},null,2));
