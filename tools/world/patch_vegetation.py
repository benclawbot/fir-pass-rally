#!/usr/bin/env python3
"""Performance-only renderer installer. Preserves exact vegetation rows and LOD."""
from pathlib import Path
import sys,re
def rep(s,a,b):
    if s.count(a)!=1:raise ValueError('expected unique anchor: '+a[:120]+' (found '+str(s.count(a))+')')
    return s.replace(a,b)
def render(s):
 if 'function foliageBounds(' in s:return s
 marker=' // All foliage still uses the original WRC shaders, atlases and botanical meshes.'
 text=""" // CPU-only plant packet cache. All bounds describe the existing insidePlant
 // predicate; conservative reject/accept with a guard to keep edge decisions
 // identical to per-plant culling. No plant size, density or LOD is altered.
 const foliageTreeCache=new WeakMap,foliageRowCache=new WeakMap,foliageVergeCache=new WeakMap;
 const plantPlanes=new Float64Array(24);
 let foliageTiles=null;
 function foliageBox(){return {lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity],r0:Infinity,r1:0,d0:Infinity,d1:0,u0:Infinity,u1:0,status:1};}
 function foliageAdd(b,x,z,y,r,d,u){const a=b.lo,v=b.hi;
  if(x<a[0])a[0]=x;if(x>v[0])v[0]=x;if(z<a[1])a[1]=z;if(z>v[1])v[1]=z;if(y<a[2])a[2]=y;if(y>v[2])v[2]=y;
  if(r<b.r0)b.r0=r;if(r>b.r1)b.r1=r;if(d<b.d0)b.d0=d;if(d>b.d1)b.d1=d;if(u<b.u0)b.u0=u;if(u>b.u1)b.u1=u;}
 function foliageBounds(b,q){if(!q)return 2;if(b.lo[0]===Infinity)return 0;const l=b.lo,h=b.hi,xy=q.rallyXY;let result=2;
  for(let i=0;i<24;i+=4){const a=q[i],d=q[i+1],c=q[i+2],r=xy?xy[i>>2]:Math.hypot(a,d),offset=q[i+3],
   far=a*(a<0?l[0]:h[0])+d*(d<0?l[1]:h[1])+c*(c<0?l[2]:h[2])+offset+b.r1*r+c*(c<0?b.d0:b.u1);
   if(far<-.017)return 0;
   const near=a*(a<0?h[0]:l[0])+d*(d<0?h[1]:l[1])+c*(c<0?h[2]:l[2])+offset+b.r0*r+c*(c<0?b.d1:b.u0);
   if(near<-.013)result=1;
  }return result;}
 function foliageTreePackets(source){let t=foliageTreeCache.get(source);if(t)return t;const bins=new Map,rows=[],all=foliageBox();
  for(const p of source){if(p.kind!=='tree')continue;const key=Math.floor(p.x/64)+':'+Math.floor(p.z/64);let b=bins.get(key);
   if(!b){b=foliageBox();bins.set(key,b);}foliageAdd(b,p.x,p.z,p.y,12,2,35);foliageAdd(all,p.x,p.z,p.y,12,2,35);rows.push({p,b,data:null});}
  t={bins:[...bins.values()],rows,all};foliageTreeCache.set(source,t);return t;}
 function foliageLeaves(bin){let t=foliageRowCache.get(bin);if(t)return t;const b=foliageBox(),meshes=[];let range=0;
  for(const o of bin.rows){foliageAdd(b,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7));if(o.mesh)meshes.push(o);range=Math.max(range,o.maxRange);}
  t={b,meshes,range};foliageRowCache.set(bin,t);return t;}
 function foliageVergePackets(source){let t=foliageVergeCache.get(source);if(t)return t;const bins=new Map,rows=[],all=foliageBox();
  for(let i=0;i<source.length;i+=16){const x=source[i],z=source[i+1],y=source[i+2],key=Math.floor(x/32)+':'+Math.floor(z/32);let b=bins.get(key);
   if(!b){b=foliageBox();bins.set(key,b);}foliageAdd(b,x,z,y,2,0,2);foliageAdd(all,x,z,y,2,0,2);rows.push({i,b});}
  t={bins:[...bins.values()],rows,all};foliageVergeCache.set(source,t);return t;}
 function foliageFrameTiles(){if(foliageTiles)return foliageTiles;foliageTiles=[];
  for(const t of tiles.values()){
   const tx=(t.ix+.5)*TILE,tz=(t.iz+.5)*TILE,td=Math.hypot(tx-cx,tz-cz);
   // Once per frame across all reflection, main and shadow passes.
   if(t.floraPatch&&td>(small?790:1010))t.floraPatch=null;
   if(td<=(small?1680:2070))foliageTiles.push({t,td});
  }return foliageTiles;}
 function foliageVisible(td,pass){return pass===3?td<=380&&td<440:(pass===1||pass===2)?td<1100:true;}
 function foliageEase(v){v=clamp(v,0,1);return v*v*(3.-2.*v);}
"""
 s=rep(s,marker,text+marker)
 s=rep(s,'function prepare(f){frame=f;', 'function prepare(f){foliageTiles=null;frame=f;')
 s=rep(s," const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),6),eco=globalThis.WorldUnderstory;let warmed=0;\n const ease=v=>{v=clamp(v,0,1);return v*v*(3.-2.*v);};", " const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,plantPlanes,6),eco=globalThis.WorldUnderstory;let warmed=0;const ease=foliageEase;")
 start=s.index(' for(const t of tiles.values()){\n  const tx=',s.index(' function drawPlants('))
 end=s.index('  const eligible=',start)
 s=s[:start]+""" for(const {t,td} of foliageFrameTiles()){
  if(!foliageVisible(td,pass))continue;
  const treeLimit=pass===3?190:small?1480:1860;
  if(td<treeLimit+182){
   const packet=foliageTreePackets(t.features),status=foliageBounds(packet.all,planes);
   if(status){for(const b of packet.bins)b.status=status===2?2:foliageBounds(b,planes);
    for(const rec of packet.rows){
     const {p,b}=rec;if(!b.status)continue;
     if(b.status===1&&planes&&!stage.insidePlant(planes,p.x,p.z,p.y,12,2,35))continue;
     // Leave the original exact Math.hypot in the accepted LOD path.
     const dx=p.x-cx,dz=p.z-cz;if(dx*dx+dz*dz>(treeLimit+.001)**2)continue;
     const d=Math.hypot(dx,dz);if(d>treeLimit)continue;
     const base=d<250?p.y+((p.rootTerrain??=lattice(world,p.x,p.z)-.055)-p.y)*ease((250.-d)/68.):p.y;
     let v=rec.data;if(!v){const crown=eco?(p.crown??=eco.canopy(p,p.biome)):null,g=crown?.group??p.group,a=p.heading,s=p.scale,wide=s*(crown?.width??1),high=s*(crown?.height??1),tint=p.tint*(crown?.tint??1);v=rec.data={g,cs:wide*Math.cos(a),sn:wide*Math.sin(a),high,tint};}
     const {g,cs,sn,high,tint}=v,model=pass===3?1:pass===1?0:1-ease((d-(small?71:90))/(small?69:84));
     if(model>.02)groups[g].push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,model);
     if(card&&model<.98){const c=cfg.cardMeta[g];if(c){const cover=(1-model)*(pass===0?ease(((small?1480:1860)-d)/(small?170:200)):1);if(cover>.025)cards.push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,1,c[0],c[1],c[2],g+.25*cover);}}
    }
   }
  }
""" +s[end:]
 s=rep(s,"   for(const o of bin.rows){\n    if(!card&&(!o.mesh||o.kind!==0)||pass===3&&!o.mesh)continue;", """   const leaf=foliageLeaves(bin),status=foliageBounds(leaf.b,planes);
   if(!status)continue;const rowRange=(pass===3?108:pass===1||pass===2?Math.min(200,leaf.range):leaf.range)+23;
   if(bd>rowRange+.001)continue;
   for(const o of (pass===3?leaf.meshes:bin.rows)){
    if(!card&&(!o.mesh||o.kind!==0)||pass===3&&!o.mesh)continue;""")
 s=rep(s,"    if(planes&&!stage.insidePlant(planes,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7)))continue;", "    if(status===1&&planes&&!stage.insidePlant(planes,o.x,o.z,o.y,o.w*(o.kind===1?6:2),o.h*.5,o.h*(o.kind===1?20:o.kind===0?3:1.7)))continue;")
 s=rep(s,"  for(const t of tiles.values()){if(!visible(t,matrix,pass)||Math.hypot((t.ix+.5)*TILE-cx,(t.iz+.5)*TILE-cz)>far+Math.SQRT2*TILE*.5)continue;\n   const source=t.vergeCards??=(globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));\n   for(let i=0;i<source.length;i+=16){const x=source[i],z=source[i+1],y=source[i+2],d=Math.hypot(x-cx,z-cz);\n    if(d>=far||planes&&!stage.insidePlant(planes,x,z,y,2,0,2))continue;", """  for(const {t,td} of foliageFrameTiles()){if(!foliageVisible(td,pass)||td>far+Math.SQRT2*TILE*.5)continue;
   const source=t.vergeCards??=(globalThis.WorldVerge.cards(world,t.ix,t.iz,(w,x,z)=>driveHeight(w,x,z),{small}));
   const packet=foliageVergePackets(source),status=foliageBounds(packet.all,planes);if(!status)continue;
   for(const b of packet.bins)b.status=status===2?2:foliageBounds(b,planes);
   for(const rec of packet.rows){if(!rec.b.status)continue;const i=rec.i,x=source[i],z=source[i+1],y=source[i+2],dx=x-cx,dz=z-cz;
    if(dx*dx+dz*dz>(far+.001)**2)continue;const d=Math.hypot(dx,dz);
    if(d>=far||rec.b.status===1&&planes&&!stage.insidePlant(planes,x,z,y,2,0,2))continue;""")
 return s
def understory(s):
 if 'mesh,maxRange,ed)' in s:return s
 s=rep(s,'function put(x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange){','function put(x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed){')
 s=rep(s,'const edgeAt=edge(x,z),native=phase>(edgeAt<26?.92:.77);','const edgeAt=ed,native=phase>(edgeAt<26?.92:.77);')
 s=rep(s,'const y=height(world,x,z,edge(x,z))','const y=height(world,x,z,ed)')
 # All callers already computed exact roadsideField result, pass through.
 a=s.index("function put(x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed){")
 b=s.index("return {bins:[...buckets.values()],counts,small,cap};",a)
 fragment=s[a:b]
 changed=[]
 for ln in fragment.splitlines(keepends=True):
  if "put(" in ln and ");" in ln and not ln.lstrip().startswith("function put("):
   left,_,right=ln.partition("put(");args,sep,tail=right.partition(");")
   if not sep:raise ValueError("Malformed ecology call: "+ln)
   ln=left+"put("+args+",ed);"+tail
  changed.append(ln)
 s=s[:a]+"".join(changed)+s[b:]
 s=rep(s,"U(9),false,small?94:145,ed)","U(9),false,small?94:145,d)")
 return s
def verge(s):
 if 'worldVergeSamples=' in s:return s
 s=rep(s,'function samplePositions(world,ix,iz,{small=false}={}){','''const worldVergeSamples=new WeakMap;
function samplePositions(world,ix,iz,{small=false}={}){
 let cache=worldVergeSamples.get(world);if(!cache){cache=new Map;worldVergeSamples.set(world,cache);}
 const key=ix+':'+iz+':'+Number(small),old=cache.get(key);if(old){cache.delete(key);cache.set(key,old);return old;}
 const result=samplePositionsUncached(world,ix,iz,{small});cache.set(key,result);if(cache.size>96)cache.delete(cache.keys().next().value);return result;
}
function samplePositionsUncached(world,ix,iz,{small=false}={}){''')
 return s
if __name__=='__main__':
 for v in sys.argv[1:]:
  p=Path(v);s=p.read_text();n=render(s) if p.name=='render.js' else understory(s) if p.name=='understory.js' else verge(s) if p.name=='verge.js' else verge(understory(render(s)))
  if n!=s:p.write_text(n);print('Updated',p)
