"""Renderer-only: join two-link ribbon endpoints; keep crossing verges below the live road.
Run after rebuilding land/lake/weather: python tools/world/install_road_seams_v63.py tools/world/render.js dist/rally.js
Does not change the graph, authored widths, lane textures, driving/contact physics, WRC or tile residency."""
import sys
from pathlib import Path
A=" const fade=p=>{let f=1;for(const j of junctions)"
B=""" // ROAD_SEAMS_V63: preserve original authored terminal cross-sections.
 // Only a shoulder covered by an actual nearby *different* drivable arm loses
 // depth priority. A tile-local spatial bin avoids world queries per vertex.
 const known=world.querySegments(x0-40,z0-40,x0+TILE+40,z0+TILE+40),priorityBins=new Map,bankCache=new Map;
 const bin=(u,v)=>u+','+v;
 for(const s of known){const d=(s.edge.width||7)*.5+.32,
  a=Math.floor((Math.min(s.a.x,s.b.x)-d)/24),b=Math.floor((Math.max(s.a.x,s.b.x)+d)/24),
  c=Math.floor((Math.min(s.a.z,s.b.z)-d)/24),e=Math.floor((Math.max(s.a.z,s.b.z)+d)/24);
  for(let i=a;i<=b;i++)for(let j=c;j<=e;j++){const k=bin(i,j),list=priorityBins.get(k);if(list)list.push(s);else priorityBins.set(k,[s]);}}
 const underDrive=(x,z,edge,p)=>{if(!junctions.some(j=>(j.arms?.length||0)>=3&&Math.hypot(x-j.x,z-j.z)<j.radius+9))return 0;const nearby=priorityBins.get(bin(Math.floor(x/24),Math.floor(z/24)));if(!nearby)return 0;
  const key=edge.id+';'+Math.round(x*100)+';'+Math.round(z*100),cached=bankCache.get(key);if(cached!==undefined)return cached;
  let inside=-1;for(const s of nearby){if(s.edge.id===edge.id)continue;const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l=dx*dx+dz*dz;if(l<.0001)continue;
   const t=((x-s.a.x)*dx+(z-s.a.z)*dz)/l;if(t<0||t>1)continue;const h=lerp(s.a.y,s.b.y,t);
   if(Math.abs(h-p.y)>2.2)continue;const d=(s.edge.width||7)*.5-Math.hypot(x-s.a.x-t*dx,z-s.a.z-t*dz);
   if(d>inside)inside=d;}
  let cover=clamp((inside+.12)/.54,0,1);cover=cover*cover*(3-2*cover);
  // The relief lies under a confirming road; driving and single free roadside
  // transitions keep their exact original contact and visible heights.
  const drop=.48*cover;bankCache.set(key,drop);return drop;};
 const fade=p=>{let f=1;for(const j of junctions)"""
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError('unknown source '+a[:70]+' '+str(s.count(a)))
 return s.replace(a,b,1)
for name in sys.argv[1:]:
 p=Path(name);s=p.read_text();s=swap(s,A,B)
 s=swap(s,'for(const seg of world.querySegments(x0-40,z0-40,x0+TILE+40,z0+TILE+40)){','for(const seg of known){')
 s=swap(s,'const pos=(p,n,d)=>{const x=p.x+n[0]*d,z=p.z+n[1]*d,t=clamp((Math.abs(d)-width)/edgeWidth,0,1);return [x,z,driveHeight(world,x,z)+lerp(.020,.014,t)];}', 'const pos=(p,n,d,verge=false)=>{const x=p.x+n[0]*d,z=p.z+n[1]*d,t=clamp((Math.abs(d)-width)/edgeWidth,0,1);return [x,z,driveHeight(world,x,z)+lerp(.020,.014,t)-(verge?underDrive(x,z,edge,p):0)];}')
 s=swap(s,'const pts=[pos(p,s0,l),pos(q,s1,l),pos(q,s1,r),pos(p,s0,r)];const colours=t===shoulder?', 'const verge=t===shoulder,pts=[pos(p,s0,l,verge),pos(q,s1,l,verge),pos(q,s1,r,verge),pos(p,s0,r,verge)];const colours=t===shoulder?')
 cache='''const seamNodesByTileV63=new WeakMap;
function seamNodeTilesV63(world){let map=seamNodesByTileV63.get(world);if(map)return map;map=new Map;const aprons=new Set((world.junctions||[]).map(j=>j.id));for(const n of world.nodes||[]){if(n.links?.length!==2||aprons.has(n.id))continue;const key=tileKey(Math.floor(n.x/TILE),Math.floor(n.z/TILE));if(!map.has(key))map.set(key,[]);map.get(key).push(n);}seamNodesByTileV63.set(world,map);return map;}
'''
 s=swap(s,'function makeRoad(world,ix,iz){',cache+'function makeRoad(world,ix,iz){')
 end=' return out;}\nfunction makeMesh(gl,data)'
 component=Path(__file__).resolve().parent/'shaders'/'road-terminal-v63.js'
 s=swap(s,end,component.read_text()+end)
 p.write_text(s);print(p)
