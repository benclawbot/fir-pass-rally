/* Test real loaded terrain pages and actual camera matrices, including
   switchbacks/crests and the cinematic rig. No duplicate terrain or mock
   scene. All geometry remains resident; this checks preselected page coverage.
   RALLY_TEST_SOURCE=dist/rally.js node tools/test_landscape_lookahead.cjs */
'use strict';
const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert/strict');
const entry=fs.readFileSync('dist/index.html','utf8').match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1];
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/'+entry,'utf8'),box={console,TextDecoder,URLSearchParams};
vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,ie,RallyStage};})();',box);
const {Sn,RallyStage,ie}=box.qa,base='dist/assets/';
const read=k=>JSON.parse(fs.readFileSync(base+k)),raw=k=>{const b=zlib.gunzipSync(fs.readFileSync(base+k));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const stats=[];
for(const st of RallyStage.all){
 const a=st.id==='fir-pass'?{'course.json':read('course.json'),'earth.raw':raw('earth.raw.gz'),'ranges.json':read('ranges.json'),'grove.raw':raw('grove.raw.gz'),'grove.json':read('grove.json')}:RallyStage.parse(raw('stage-tour/'+st.pack),st);
 const course=a['course.json'];RallyStage.prepareBackdrop(a);
 const p=RallyStage.landscapePages(a['earth.raw'],a['ranges.json']),pages=[...p.road,...p.land];
 for(const compact of [true,false]){
  let visible=0,missingNow=0,future=0,preOld=0,preNew=0,cut=0,frames=0,land=0,road=0;
  const g=new Sn(course);g.reset(false);g.vel=200/3.6;g.gear=6;
  for(const mode of [false,true,'chase','cinematic'])for(let d=0;d+63<course.length;d+=41){
   g.d=d;g.t=d/g.vel;g.yaw=.14*Math.sin(d*.021);g.lat=.52*Math.cos(d*.014);g.replayTime=g.t;
   const f=g.frame(19.5/9,mode),current=RallyStage.landscapePlanes(f.world,new Float64Array(24)),guard=RallyStage.landscapePlanes(f.world,new Float64Array(24),compact?2.4:3.5);
   const pred=RallyStage.preloadFrusta(f.world,f,course,compact),ready=new Set(RallyStage.prepareLandscape(pages,pred));
   g.d=d+g.vel*1.12;g.t+=1.12;g.replayTime=g.t;
   const next=g.frame(19.5/9,mode),futurePlane=RallyStage.landscapePlanes(next.world,new Float64Array(24));
   const sameShot=mode!=='cinematic'||f.cinematicShotId===next.cinematicShotId;
   if(!sameShot)cut++;
   for(const page of pages){
    const now=RallyStage.insideLandscape(page,current),later=RallyStage.insideLandscape(page,futurePlane),quads=(page[1]-page[0])/4;
    if(now){visible+=quads;if(!ready.has(page)||!RallyStage.insideLandscape(page,guard))missingNow+=quads;}
    if(later&&sameShot){future+=quads;if(now)preOld+=quads;if(ready.has(page))preNew+=quads;}
   }
   // Actual current draw invocation covers every visible authored page.
   for(const key of ['road','land']){
    let count=0;const selected=RallyStage.prepareLandscape(p[key],pred);
    RallyStage.drawLandscape(selected,guard,(_,n)=>count+=n/4);
    if(key==='road')road+=count;else land+=count;
   }
   frames++;
  }
  assert(missingNow===0,'currently visible terrain was not prepared '+st.id);
  stats.push({stage:st.id,compact,frames,cut,visible,missingNow,future,oldPrepared:preOld,newPrepared:preNew,oldPercent:100*preOld/future,newPercent:100*preNew/future,road,land});
 }
}
const sum=k=>stats.reduce((n,s)=>n+s[k],0);
console.log(JSON.stringify({frames:sum('frames'),currentQuads:sum('visible'),missingNow:sum('missingNow'),futureQuads:sum('future'),oldPrepared:sum('oldPrepared'),newPrepared:sum('newPrepared'),oldPercent:100*sum('oldPrepared')/sum('future'),newPercent:100*sum('newPrepared')/sum('future'),cinemaCuts:sum('cut'),stats},null,2));
