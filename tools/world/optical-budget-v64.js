/* V64 optical refresh policy: world-only, preserve actual capture resolution.
   Skip different viewpoints only when the existing projection/error bound permits it. */
globalThis.RallyOpticalBudget=(()=>{
 const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const maxGap=(a,b,n=a.length)=>{let d=0;for(let i=0;i<n;i++)d=Math.max(d,Math.abs(a[i]-b[i]));return d;};
 function hardCut(x,p){
  if(!p||x.replayReset||x.t<p.t)return true;
  const dt=x.t-p.t,v=Math.max(Math.abs(x.vel||0),Math.abs(p.vel||0));
  // Normal 200 km/h travel over a slow frame is not a teleport. Old 6m
  // threshold caused a six-face recapture and worsened the next frame.
  const maxTravel=Math.max(10,4+Math.min(2,dt)*v*1.65);
  return dt>2||gap(x.probeWorldOrigin,p.probeWorldOrigin)>maxTravel;
 }
 function weatherMoved(a,b){
  if(!a||!b)return a!==b;
  for(const [name,limit] of [['sun',.0025],['lightDir',.0025],['key',.018],['ambient',.018],['air',.018]]){
   if(a[name]&&b[name]&&maxGap(a[name],b[name])>limit)return true;
  }
  for(const [name,limit] of [['cover',.032],['wetness',.025],['rain',.025],['snow',.025],['fog',.014],['daylight',.018],['lamps',.025]]){
   if(Math.abs((a[name]||0)-(b[name]||0))>limit)return true;
  }
  for(const name of ['tornado','sandstorm','storm']){
   if(Math.abs((a.extreme?.[name]?.local||0)-(b.extreme?.[name]?.local||0))>.035)return true;
  }
  return false;
 }
 function probeNeeded(x,origin,last){
  if(!last||!!x.chase!==!!last.chase)return true;
  const dt=x.t-last.t,travel=gap(origin,last.probeWorldOrigin),v=Math.abs(x.vel||0);
  return dt<0||travel>Math.min(1.32,.72+v*.034)||weatherMoved(x.weather,last.weather)||
    ((x.weather?.rain||0)>.15||(x.weather?.extreme?.sandstorm?.local||0)>.08||(x.weather?.extreme?.tornado?.local||0)>.08)&&dt>.44;
 }
 function blend(x,last,phase){
  if(last==null)return 1;
  return Math.min(1,Math.max(0,(x.t-last)/.080,phase/6));
 }
 function lakeNeeded(f,m,c,l,small,cut){
  if(!c||c.lake!==l||cut||f.t<c.t)return true;
  const eye=f.eye,dt=f.t-c.t,travel=gap(eye.slice(0,3),c.eye),angle=maxGap(m,c.matrix,12);
  const edge=l.bounds?.minX!==undefined?l.bounds:null;
  const distance=edge?Math.hypot(Math.max(edge.minX-eye[0],0,eye[0]-edge.maxX),Math.max(edge.minZ-eye[1],0,eye[1]-edge.maxZ)):0;
  // The old target is correctly projected at its OWN matrix. A distant
  // shoreline tolerates greater translation; a nearby bank does not.
  const moveLimit=(small?1.65:1.15)+Math.min(1.65,distance*.008);
  const emergency=angle>.032||travel>moveLimit*1.65;
  const moved=travel>moveLimit||angle>.012;
  if(emergency)return true;
  if(dt<(small?.070:.046))return false;
  return moved||weatherMoved(f.weather,c.frame.weather)||
   ((f.weather?.rain||0)>.15&&(dt>.22));
 }
 function sameCaster(cache,x,source,far){
  if(!cache||Math.abs(cache.far-far)>.00001)return false;
  const v=x.vehicle;
  // Geometry cache only: unchanged orientation, articulation and sun
  // within a small fraction of a 9mm desktop shadow texel. Translation
  // is handled by the newly recomputed shadow projection on every frame.
  if(maxGap(cache.body,v.model,12)>.0002||gap(cache.light,source)>.00020)return false;
  return v.tyre.every((a,i)=>maxGap(a,cache.tyre[i])<.0002);
 }
 function casterSnapshot(x,source,far){return {body:Array.from(x.vehicle.model),tyre:x.vehicle.tyre.map(a=>Array.from(a)),light:Array.from(source),far};}
 return {hardCut,weatherMoved,probeNeeded,blend,lakeNeeded,sameCaster,casterSnapshot};
})();
