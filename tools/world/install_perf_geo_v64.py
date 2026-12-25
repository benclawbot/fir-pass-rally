"""Exact-value geographic acceleration; no approximations or visual/physics changes."""
from pathlib import Path
import sys
for name in sys.argv[1:]:
 p=Path(name);s=p.read_text()
 if '/* WORLD_EXACT_GEO_V64 */' in s:continue
 def rep(a,b):
  global s
  assert s.count(a)==1,(a[:100],s.count(a))
  s=s.replace(a,b,1)
 # Cache coordinates exactly; cap each independent map, reset only cache state.
 anchor='function biomeMix(x,z){const v='
 rep(anchor,'''/* WORLD_EXACT_GEO_V64 */function exact2(fn,limit){let outer=new Map,count=0,lx,lz,last;return function(x,z){if(x===lx&&z===lz)return last;let row=outer.get(x),r=row?.get(z);if(r===undefined){r=fn(x,z);if(count>=limit){outer.clear();count=0;row=undefined;}if(!row){row=new Map;outer.set(x,row);}row.set(z,r);count++;}lx=x;lz=z;last=r;return r;};}
 const memoBiome=exact2(biomeMixRaw,24576);function biomeMix(x,z){return memoBiome(x,z);}
 function biomeMixRaw(x,z){const v=''')
 # Shoreline geometry is immutable only after shoreReady. Never memoize during generation.
 rep('function lakeAt(x,z){if(!shoreReady)return legacyLakeAt(x,z);let best=null,bd=Infinity;', '''const memoLakeV64=exact2(lakeAtRawV64,24576);
 function lakeAt(x,z){return !shoreReady?legacyLakeAt(x,z):memoLakeV64(x,z);}
 function lakeAtRawV64(x,z){let best=null,bd=Infinity;''')
 # Replace Set allocation during spatial-index queries with generation marks.
 a=s.index('function querySegments(minX,minZ,maxX,maxZ){')
 b=s.index(' // Continuous star-shaped shoreline polygons.',a)
 old=s[a:b]
 assert 'function nearestRoad' in old
 new='''const segmentStampsV64=new Uint32Array(segs.length);let queryStampV64=0;
 for(const s of segs){s.minX=Math.min(s.a.x,s.b.x);s.maxX=Math.max(s.a.x,s.b.x);s.minZ=Math.min(s.a.z,s.b.z);s.maxZ=Math.max(s.a.z,s.b.z);}
 function querySegments(minX,minZ,maxX,maxZ){let arr=[];if(++queryStampV64>=4294967295){segmentStampsV64.fill(0);queryStampV64=1;}const stamp=queryStampV64;for(let j=Math.floor(minZ/cell);j<=Math.floor(maxZ/cell);j++)for(let i=Math.floor(minX/cell);i<=Math.floor(maxX/cell);i++){const list=grid.get(key(i,j));if(!list)continue;for(const s of list){if(segmentStampsV64[s.id]===stamp)continue;segmentStampsV64[s.id]=stamp;if(s.maxX>=minX&&s.minX<=maxX&&s.maxZ>=minZ&&s.minZ<=maxZ)arr.push(s)}}return arr}
 function nearestRoad(x,z,maxDistance=Infinity){let radius=Math.min(maxDistance,128),best=null,bd=maxDistance*maxDistance,tBest=0,pxBest=0,pzBest=0;while(radius<=65536){for(const s of querySegments(x-radius,z-radius,x+radius,z+radius)){let t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len2,0,1),px=lerp(s.a.x,s.b.x,t),pz=lerp(s.a.z,s.b.z,t),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=s;tBest=t;pxBest=px;pzBest=pz}}if(best&&Math.sqrt(bd)<=radius||radius>=maxDistance)break;radius=Math.min(radius*2,maxDistance)}if(!best)return null;const s=best,t=tBest;return {x:pxBest,z:pzBest,y:lerp(s.a.y,s.b.y,t),distance:Math.sqrt(bd),heading:Math.atan2(s.dx,s.dz),width:s.edge.width,surface:s.edge.surface,edgeId:s.edge.id,edge:s.edge,t,distanceAlong:lerp(s.a.distance,s.b.distance,t),grade:(s.b.y-s.a.y)/Math.sqrt(s.len2)}}\n'''
 s=s[:a]+new+s[b:]
 p.write_text(s);print('exact geographic cache installed',p)
