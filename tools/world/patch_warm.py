#!/usr/bin/env python3
"""Time-sliced, previsible plant preparation. Never defer a visible row."""
from pathlib import Path
import sys
def rep(s,a,b):
 if s.count(a)!=1:raise ValueError('Anchor '+a[:115]+' count '+str(s.count(a)))
 return s.replace(a,b)
def understory(s):
 if 'function* buildSteps(' in s:return s
 s=rep(s,'function build(world,ix,iz,height,opts={}){', '''function build(world,ix,iz,height,opts={}){
 const task=buildSteps(world,ix,iz,height,opts);let next;do{next=task.next();}while(!next.done);return next.value;
}
function* buildSteps(world,ix,iz,height,opts={}){''')
 s=rep(s,'  const U=k=>hash(i,j,k),xx=', '  yield;\n  const U=k=>hash(i,j,k),xx=')
 s=rep(s,'  for(let n=Math.ceil((station-phase)/interval);n*interval+phase<b.distance-1.e-8;n++){','  for(let n=Math.ceil((station-phase)/interval);n*interval+phase<b.distance-1.e-8;n++){\n   if((n&3)===0)yield;')
 s=rep(s,'  for(let k=Math.ceil((a.distance-phase)/step);k*step+phase<b.distance-1e-8;k++){','  for(let k=Math.ceil((a.distance-phase)/step);k*step+phase<b.distance-1e-8;k++){\n   if((k&3)===0)yield;')
 s=rep(s,'return {build,canopy,shoreClear,roadsideField,profiles,meshVertex,meshFragment};','return {build,buildSteps,canopy,shoreClear,roadsideField,profiles,meshVertex,meshFragment};')
 return s
def render(s):
 if 'function foliageWarm(' in s:return s
 s=rep(s,'   if(t.floraPatch&&td>(small?790:1010))t.floraPatch=null;', '   if(td>(small?790:1010)){if(t.floraPatch)t.floraPatch=null;if(t.floraTask)t.floraTask=null;}')
 s=rep(s,' function foliageEase(v){v=clamp(v,0,1);return v*v*(3.-2.*v);}', ''' function foliageEase(v){v=clamp(v,0,1);return v*v*(3.-2.*v);}
 const foliageClock=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();
 function foliageTask(t){const eco=globalThis.WorldUnderstory;
  return t.floraTask??=eco.buildSteps(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});}
 function foliageFinish(t){if(t.floraPatch)return t.floraPatch;const eco=globalThis.WorldUnderstory;
  if(!eco.buildSteps)return t.floraPatch=eco.build(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});
  const task=foliageTask(t),begin=foliageClock();let next;do{next=task.next();}while(!next.done);
  (stats.floraWarm??={completed:0,required:0}).required++;stats.floraWarm.requiredMs=foliageClock()-begin;
  t.floraTask=null;return t.floraPatch=next.value;
 }
 function foliageWarm(){const eco=globalThis.WorldUnderstory;if(!eco?.buildSteps)return;
  // A 32m-bin row's longest range is 400m compact, 560m desktop. A
  // tile's center to any root is <=181.02m. Outside that union the
  // original pass could not emit a row. Warm the nearest future tile
  // in short slices; when one is required, finish before drawing.
  const visibleRadius=(small?405:565)+.708*TILE,prewarm=small?170:218;
  const pending=foliageFrameTiles().filter(({t,td})=>!t.floraPatch&&td>visibleRadius&&td<=visibleRadius+prewarm).sort((a,b)=>a.td-b.td);
  if(!pending.length)return;const clock=foliageClock(),deadline=clock+(small?1.4:2.4);let n=0,done=0;
  for(const {t} of pending){const task=foliageTask(t);let next;
   do{next=task.next();n++;if(next.done){t.floraPatch=next.value;t.floraTask=null;done++;break;}}while(n<40&&foliageClock()<deadline);
   if(n>=40||foliageClock()>=deadline)break;
  }
  (stats.floraWarm??={completed:0,required:0}).completed+=done;stats.floraWarm.sliceMs=foliageClock()-clock;
 }''')
 s=rep(s,'  if(!eco||td>eligible+(pass===0?78:0))continue;\n  // At 200 km/h the extra 78m is ~1.4 s of range. Warm one not-yet-\n  // visible cell per pass instead of stalling to fill the full outer ring.\n  if(td>eligible&&!t.floraPatch&&warmed++>0)continue;\n  const p=t.floraPatch??=eco.build(world,t.ix,t.iz,(w,x,z,ed)=>ed<SHOULDER?driveHeight(w,x,z):lattice(w,x,z),{small,obstacles:t.features});',
 '''  if(!eco||td>eligible)continue;
  const p=foliageFinish(t);''')
 s=rep(s,' // Aggregate visible instance rows into one VBO upload per render pass.', ' if(pass===0)foliageWarm();\n // Aggregate visible instance rows into one VBO upload per render pass.')
 return s
if __name__=='__main__':
 for v in sys.argv[1:]:
  p=Path(v);s=p.read_text();n=render(s) if p.name=='render.js' else understory(s) if p.name=='understory.js' else render(understory(s))
  if n!=s:p.write_text(n);print('Updated',p)
