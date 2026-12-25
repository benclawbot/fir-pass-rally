"""Exact lake-skip marker on the base terrain's reserved fractional surface tag.
No uniform changes per draw; integer material tag, vertex geometry and all
existing shoreline values stay exactly the same. Applies after grid installer.
"""
from pathlib import Path
import sys
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError("Unknown anchor "+a[:70]+" count="+str(s.count(a)))
 return s.replace(a,b,1)
CLIP='if(tag==2&&worldRoadA.w>.5&&lakeInside(P.xy))discard;'
CLIP2='if(tag==2&&worldRoadA.w>.5&&worldRoadA.w<1.5&&lakeInside(P.xy))discard;'
CREATE='let frame=null,cx=0,cz=0,tick=0;'
CREATE2=CREATE+'''
 // WORLD_VISIBILITY_MARKER_V64: derive an exact conservative circular bound
 // from the shader's normalized-radius broadphase (including ellipse aspect
 // and 42m skirt). Use the reserved surface quarter-bit only to avoid that
 // provably irrelevant branch; integer land tag and all PBR fields stay 2.
 const clipCircles=(world.lakes||[]).map(l=>[l.x,l.z,Math.max(l.rx,l.rz)*(1.37*(l.shapeScale||1)+42/Math.max(.01,Math.min(l.rx,l.rz)))+3]);
 const mayClipTile=(i,j)=>clipCircles.some(([x,z,r])=>{const dx=Math.max(i*TILE-x,0,x-(i+1)*TILE),dz=Math.max(j*TILE-z,0,z-(j+1)*TILE);return dx*dx+dz*dz<=r*r;});
 function gridTile(i,j,detail){return makeMesh(gl,makeTerrain(world,i,j,detail,true),!mayClipTile(i,j));}
 const drawBuckets=[[],[],[]],drawPlanes=new Float64Array(24);let bucketX=NaN,bucketZ=NaN;
 function updateDrawBuckets(){for(const b of drawBuckets)b.length=0;
  for(const t of tiles.values()){const dist=Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz);if(dist<farRadius+TILE)drawBuckets[0].push(t);if(dist<1100)drawBuckets[1].push(t);if(dist<440)drawBuckets[2].push(t);}bucketX=cx;bucketZ=cz;
 }
'''
DRAW='function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;const stage=typeof RallyStage!==\'undefined\'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),5);for(const t of tiles.values()){if(!visible(t,matrix,pass))continue;for(const m of [t.terrain,t.road,t.objects])if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}}}'
DRAW2='''function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,drawPlanes,5),bucket=drawBuckets[pass===3?2:pass===1||pass===2?1:0];for(const t of bucket){for(const m of [t.terrain,t.road,t.objects])if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}}}'''
PREPEND='if(changed||uploads){stats.tiles=tiles.size;'
PREPEND2='if(changed||uploads||cx!==bucketX||cz!==bucketZ)updateDrawBuckets();\n '+PREPEND
for arg in sys.argv[1:]:
 p=Path(arg);s=p.read_text();n=0
 if CLIP in s or CLIP2 in s:s=swap(s,CLIP,CLIP2);n+=1
 if CREATE in s:
  s=swap(s,CREATE,CREATE2);s=swap(s,'function makeMesh(gl,data){','function makeMesh(gl,data,skipAnalyticLake=false){')
  s=swap(s,'else verts.set(data);\n let k=0;','''else verts.set(data);
 // 2.25 remains material tag 2 under the original nearest-integer decode.
 if(skipAnalyticLake&&N&&!weighted)for(let i=0;i<G;i++)if(verts[i*13+11]===2)verts[i*13+11]=2.25;
 let k=0;''')
  s=s.replace('makeMesh(gl,makeTerrain(world,ix,iz,detail,true))','gridTile(ix,iz,detail)')
  s=swap(s,'worldRoadA=roadA;worldRoadB=roadB;','worldRoadA=roadA;if(surface==2.25)worldRoadA.w=2.;worldRoadB=roadB;')
  s=swap(s,PREPEND,PREPEND2);s=swap(s,DRAW,DRAW2);n+=1
 if not n:raise ValueError('Not a recognised visibility target')
 p.write_text(s);print(p)
