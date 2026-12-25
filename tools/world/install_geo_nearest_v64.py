"""Nearest segment: same ordered index traversal, eliminate transient query arrays."""
from pathlib import Path
import sys
for f in sys.argv[1:]:
 p=Path(f);s=p.read_text()
 if '/* GEO_DIRECT_NEAREST_V64 */' in s:continue
 a=s.index('function nearestRoad(x,z,maxDistance=Infinity){')
 b=s.index(' // Continuous star-shaped shoreline polygons.',a)
 assert 'segmentStampsV64' in s and 'tBest' in s[a:b]
 new='''/* GEO_DIRECT_NEAREST_V64 */function nearestRoad(x,z,maxDistance=Infinity){let radius=Math.min(maxDistance,128),best=null,bd=maxDistance*maxDistance,tBest=0,pxBest=0,pzBest=0;while(radius<=65536){const minX=x-radius,minZ=z-radius,maxX=x+radius,maxZ=z+radius;if(++queryStampV64>=4294967295){segmentStampsV64.fill(0);queryStampV64=1;}const stamp=queryStampV64;
 for(let j=Math.floor(minZ/cell);j<=Math.floor(maxZ/cell);j++)for(let i=Math.floor(minX/cell);i<=Math.floor(maxX/cell);i++){const list=grid.get(key(i,j));if(!list)continue;for(const s of list){if(segmentStampsV64[s.id]===stamp)continue;segmentStampsV64[s.id]=stamp;if(!(s.maxX>=minX&&s.minX<=maxX&&s.maxZ>=minZ&&s.minZ<=maxZ))continue;let t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len2,0,1),px=lerp(s.a.x,s.b.x,t),pz=lerp(s.a.z,s.b.z,t),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=s;tBest=t;pxBest=px;pzBest=pz}}}
 if(best&&Math.sqrt(bd)<=radius||radius>=maxDistance)break;radius=Math.min(radius*2,maxDistance)}if(!best)return null;const s=best,t=tBest;return {x:pxBest,z:pzBest,y:lerp(s.a.y,s.b.y,t),distance:Math.sqrt(bd),heading:Math.atan2(s.dx,s.dz),width:s.edge.width,surface:s.edge.surface,edgeId:s.edge.id,edge:s.edge,t,distanceAlong:lerp(s.a.distance,s.b.distance,t),grade:(s.b.y-s.a.y)/Math.sqrt(s.len2)}}\n'''
 s=s[:a]+new+s[b:]
 p.write_text(s);print('direct exact nearest query installed',p)
