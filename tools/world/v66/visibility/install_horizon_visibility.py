#!/usr/bin/env python3
"""Conservative heightfield occlusion for main-view world tree cards only.

Uses actual loaded fine grid lower bounds, no ray marching, no visual LOD change.
The route from camera to occluder is restricted to a disk wholly contained in
continuous fine solid terrain; lake clip, missing tiles, mixed grid edges limit
the disk. Camera must clear the local terrain. Reflection and shadow passes
remain unchanged. If anything cannot be proved, draw as before.
"""
import sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
rep('function gridTile(i,j,detail,provided=null){const base=provided??makeTerrain(world,i,j,detail,true);return makeMesh(gl,packWorldFaciesV65(world,base,i,j),!mayClipTile(i,j));}',
'''// A 32m block minimum derived from the exact uploaded fine-grid vertices.
 // Terrain z is raw height + smoothstep*coarseDelta; its minimum over all
 // morph positions cannot fall below min(raw, raw+delta). The triangle
 // interpolation is convex. Store only 64 scalar lower bounds per tile.
 function gridTile(i,j,detail,provided=null){const base=provided??makeTerrain(world,i,j,detail,true),clip=mayClipTile(i,j),
   mesh=makeMesh(gl,packWorldFaciesV65(world,base,i,j),!clip);
  if(mesh&&detail===STEP&&!clip&&base.gridN===33){
   const lo=new Float32Array(64);for(let z=0;z<8;z++)for(let x=0;x<8;x++){
    let low=Infinity;for(let b=0;b<=4;b++)for(let a=0;a<=4;a++){const k=((z*4+b)*33+x*4+a)*13,h=Math.fround(base[k+2]),d=Math.fround(base[k+12]);low=Math.min(low,h,h+d);}
    // Quantization, geometry morph arithmetic and vertical guard.
    lo[z*8+x]=low-.15;
   }mesh.horizonMinimum=lo;horizonRevision++;
  }return mesh;
 }
 const HORIZON_ANGLES=256,HORIZON_STEP=64,HORIZON_RINGS=13,HORIZON_K=HORIZON_ANGLES/(Math.PI*2);
 const horizonTable=new Float32Array(HORIZON_ANGLES*HORIZON_RINGS),horizonSafe=new Float32Array(HORIZON_ANGLES),horizonPeak=new Float32Array(HORIZON_RINGS);
 let horizonX=0,horizonZ=0,horizonY=0,horizonRadius=0,horizonReady=false,horizonValid=false,
  horizonRevision=0,horizonCacheRevision=-1,horizonEpoch=0,horizonCacheValid=false;
 function buildFoliageHorizon(eye,matrix){
  horizonRadius=0;if(!eye||!Number.isFinite(eye[2]))return false;
  const x=eye[0],z=eye[1],y=eye[2],ix=Math.floor(x/TILE),iz=Math.floor(z/TILE);
  const own=tiles.get(tileKey(ix,iz));if(!own?.terrain?.horizonMinimum)return false;
  // A camera inside a slope is not a valid heightfield visibility origin.
  // The eye is always within the unmorphed near ring in normal driving.
  if(Math.hypot(x-cx,z-cz)>100)return false;
  // Proof that the complete near clipping plane is above the solid
  // heightfield. This also fails open for non-perspective/replay matrices
  // or a camera pushed into steep terrain.
  const m=matrix;if(!m||m.length!==16)return false;
  const wx=m[3],wz=m[7],wy=m[11],w=Math.hypot(wx,wz,wy),
   ax=Math.hypot(m[0],m[4],m[8]),ay=Math.hypot(m[1],m[5],m[9]),
   nx=m[2]+wx,nz=m[6]+wz,ny=m[10]+wy,n=Math.hypot(nx,nz,ny);
  if(w<.9||w>1.1||ax<.1||ay<.1||n<1||Math.abs(wx*x+wz*z+wy*y+m[15])>.02||
     Math.abs(wx*m[0]+wz*m[4]+wy*m[8])>.001*w*ax||Math.abs(wx*m[1]+wz*m[5]+wy*m[9])>.001*w*ay||
     Math.abs(m[0]*m[1]+m[4]*m[5]+m[8]*m[9])>.001*ax*ay)return false;
  const nearDistance=Math.abs(nx*x+nz*z+ny*y+m[14]+m[15])/n,
   clipRadius=nearDistance*Math.sqrt(1+(w/ax)**2+(w/ay)**2)+.06;
  if(clipRadius>.35||!Number.isFinite(clipRadius))return false;
  let slopeBound=0;
  for(let b=Math.floor((z-clipRadius)/STEP);b<=Math.floor((z+clipRadius)/STEP);b++)for(let a=Math.floor((x-clipRadius)/STEP);a<=Math.floor((x+clipRadius)/STEP);a++){
   const q=landHeight(world,a*STEP,b*STEP),r=landHeight(world,(a+1)*STEP,b*STEP),
    t=landHeight(world,a*STEP,(b+1)*STEP),u=landHeight(world,(a+1)*STEP,(b+1)*STEP);
   slopeBound=Math.max(slopeBound,Math.hypot(Math.max(Math.abs(r-q),Math.abs(u-t)),Math.max(Math.abs(t-q),Math.abs(u-r)))/STEP);
  }
  if(y-lattice(world,x,z)<=Math.max(.75,clipRadius*(1+slopeBound)+.15))return false;
  // The matrix/near-plane proof above is deliberately re-evaluated even
  // when the camera rotates in place. Reuse the table only for identical
  // eye coordinates and the exact same resident fine-geometry revision.
  if(horizonCacheRevision===horizonRevision&&x===horizonX&&z===horizonZ&&y===horizonY){
   stats.horizonReuses=(stats.horizonReuses||0)+1;horizonRadius=horizonCacheValid?700:0;return horizonCacheValid;
  }
  horizonCacheRevision=-1;horizonEpoch++;stats.horizonBuilds=(stats.horizonBuilds||0)+1;

  const safe=700;horizonSafe.fill(safe);
  // Each angle sector has its own fail-open limit; a lake north of the
  // camera must not disable a perfectly solid south-facing ridge.
  for(let b=iz-4;b<=iz+4;b++)for(let a=ix-4;a<=ix+4;a++){
   if(tiles.get(tileKey(a,b))?.terrain?.horizonMinimum)continue;
   const lx=a*TILE-x,rz=b*TILE-z,rx=lx+TILE,tz=rz+TILE,
    dist=Math.hypot(Math.max(lx,0,-rx),Math.max(rz,0,-tz))-1.;
   if(dist>=safe)continue;
   if(dist<=0)return false;
   const mid=Math.atan2(rz+TILE*.5,lx+TILE*.5);let lo=Infinity,hi=-Infinity;
   for(const zz of [rz,tz])for(const xx of [lx,rx]){let angle=Math.atan2(zz,xx)-mid;if(angle<-Math.PI)angle+=Math.PI*2;if(angle>Math.PI)angle-=Math.PI*2;lo=Math.min(lo,angle);hi=Math.max(hi,angle);}
   const first=Math.floor((mid+lo)*HORIZON_K-.001),last=Math.floor((mid+hi)*HORIZON_K+.001);
   for(let k=first;k<=last;k++){const i=k&(HORIZON_ANGLES-1);horizonSafe[i]=Math.min(horizonSafe[i],dist);}
  }
  horizonX=x;horizonZ=z;horizonY=y;horizonRadius=safe;
  horizonTable.fill(-1e10);
  for(let b=iz-3;b<=iz+3;b++)for(let a=ix-3;a<=ix+3;a++){
   const heights=tiles.get(tileKey(a,b))?.terrain?.horizonMinimum;if(!heights)continue;
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const lx=a*TILE+i*32-x,rz=b*TILE+j*32-z,rx=lx+32,tz=rz+32;
    const rFar=Math.hypot(Math.max(Math.abs(lx),Math.abs(rx)),Math.max(Math.abs(rz),Math.abs(tz)))+.1;
    if(rFar>safe)continue;
    const rNear=Math.hypot(Math.max(lx,0,-rx),Math.max(rz,0,-tz))-.1;
    const height=heights[j*8+i]-y;
    if(rNear<24||height<=0)continue; // above-eye occluders only, conservatively
    const mid=Math.atan2(rz+16,lx+16);
    let min=Infinity,max=-Infinity;
    for(const zz of [rz,tz])for(const xx of [lx,rx]){
     let angle=Math.atan2(zz,xx)-mid;if(angle<-Math.PI)angle+=Math.PI*2;if(angle>Math.PI)angle-=Math.PI*2;
     min=Math.min(min,angle);max=Math.max(max,angle);
    }
    // Accept only complete angular bins inside the projected rectangle.
    const first=Math.ceil((mid+min)*HORIZON_K+.0001),last=Math.floor((mid+max)*HORIZON_K-.0001)-1;
    if(last<first)continue;
    const ring=Math.ceil(rFar/HORIZON_STEP),slope=height/rFar-.0003,off=ring*HORIZON_ANGLES;
    for(let k=first;k<=last;k++){const h=off+(k&HORIZON_ANGLES-1);if(rFar<horizonSafe[k&(HORIZON_ANGLES-1)]&&slope>horizonTable[h])horizonTable[h]=slope;}
   }
  }
  for(let r=1;r<HORIZON_RINGS;r++){const start=r*HORIZON_ANGLES;for(let k=0;k<HORIZON_ANGLES;k++)horizonTable[start+k]=Math.max(horizonTable[start+k],horizonTable[start-HORIZON_ANGLES+k]);}
  horizonPeak.fill(-1e10);for(let r=0;r<HORIZON_RINGS;r++){let peak=-1e10;for(let k=0;k<HORIZON_ANGLES;k++)peak=Math.max(peak,horizonTable[r*HORIZON_ANGLES+k]);horizonPeak[r]=peak;}
  horizonCacheRevision=horizonRevision;horizonCacheValid=horizonPeak[HORIZON_RINGS-1]>0;return horizonCacheValid;
 }
 function horizonHidesTree(x,z,y,cs,sn,high,c){
  // A generous cylinder encloses crossed profile cards and every tilted
  // bough and its bounded wind displacement, for all original variants.
  const width=Math.hypot(cs,sn)*c[0],radius=width*1.50+.20,
    top=y+(c[2]+c[1]*.5)*high+width*.36+.25;
  if(high<0||width<0)return false;return horizonHidesBounds(x,z,radius,top);
 }
 function horizonHidesCached(row,x,z,y,cs,sn,high,c){
  // Immutable rooted rows may reuse a result at one exact eye/table.
  // A blended near root can change height, so include that value.
  if(row.horizonEpoch===horizonEpoch&&row.horizonBase===y)return row.horizonHidden;
  row.horizonEpoch=horizonEpoch;row.horizonBase=y;
  return row.horizonHidden=horizonHidesTree(x,z,y,cs,sn,high,c);
 }
 function horizonHidesMesh(m){
  if(m.horizonEpoch===horizonEpoch)return m.horizonHidden;
  const b=m.bounds;if(!b)return false;
  m.horizonEpoch=horizonEpoch;return m.horizonHidden=horizonHidesBounds((b[2]+b[5])*.5,(b[3]+b[6])*.5,Math.hypot((b[5]-b[2])*.5,(b[6]-b[3])*.5)+.25,b[7]+.25);
 }
 function horizonHidesBounds(x,z,radius,top){
  const dx=x-horizonX,dz=z-horizonZ,d=Math.hypot(dx,dz),near=d-radius;
  if(near<120||near>100000||!Number.isFinite(radius+top))return false;
  const ring=Math.min(HORIZON_RINGS-1,Math.floor((near-.25)/HORIZON_STEP));
  const rise=top-horizonY,maxSlope=rise>=0?rise/near:rise/(d+radius);
  if(horizonPeak[ring]<=maxSlope+.0012)return false;
  const a=Math.atan2(dz,dx),half=Math.asin(Math.min(.999,radius/d)),off=ring*HORIZON_ANGLES;
  const first=Math.floor((a-half)*HORIZON_K-.001),last=Math.floor((a+half)*HORIZON_K+.001);
  for(let k=first;k<=last;k++)if(horizonTable[off+(k&HORIZON_ANGLES-1)]<=maxSlope+.0012)return false;
  return true;
 }''')
rep('function drop(m){if(!m)return;gl.deleteBuffer(m.vbo);','function drop(m){if(!m)return;if(m.horizonMinimum)horizonRevision++;gl.deleteBuffer(m.vbo);')
rep('function prepare(f,bootSlice=false,generatedV64=null){foliageTiles=null;frame=f;', 'function prepare(f,bootSlice=false,generatedV64=null){foliageTiles=null;horizonReady=false;horizonValid=false;frame=f;')
rep('function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;', 'function draw(program,matrix,pass){bind(program,matrix,pass);stats.draws=0;if(pass===0){horizonReady=true;horizonValid=buildFoliageHorizon(frame?.eye,matrix);stats.horizonTerrainHidden=0;}')
rep('if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}', 'if(m&&(!planes||stage.insideLandscape(m.bounds,planes))){if(pass===0&&horizonValid&&horizonHidesMesh(m)){stats.horizonTerrainHidden++;continue;}gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType,0);stats.draws++;}')
rep('let warmed=0;const ease=foliageEase;','let warmed=0;const ease=foliageEase,occlusion=pass===0&&(horizonReady?horizonValid:buildFoliageHorizon(f.eye,matrix));let hidden=0;')
rep('if(cover>.025)cards.push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,globalThis.RallyFoliageV66.profile(g,p.biome,null),c[0],c[1],c[2],g+.25*cover);',
'''if(cover>.025){if(occlusion&&horizonHidesCached(v,p.x,p.z,base,cs,sn,high,c)){hidden++;}else cards.push(p.x,p.z,base,0,cs,sn,high,1,tint,tint,tint,globalThis.RallyFoliageV66.profile(g,p.biome,null),c[0],c[1],c[2],g+.25*cover);}''')
rep('if(card&&c&&1-model>.025)(o.kind===1?cards:shrubs).push(o.x,o.z,o.y,0,o.cs,o.sn,o.h,o.phase,o.r,o.v,o.b,1,c[0],c[1],c[2],g+.25*cov*(1-model));',
'''if(card&&c&&1-model>.025){if(occlusion&&o.kind===1&&g<10&&horizonHidesCached(o,o.x,o.z,o.y,o.cs,o.sn,o.h,c)){hidden++;}else(o.kind===1?cards:shrubs).push(o.x,o.z,o.y,0,o.cs,o.sn,o.h,o.phase,o.r,o.v,o.b,1,c[0],c[1],c[2],g+.25*cov*(1-model));}''')
rep('streamBytes:floatCount*4};','streamBytes:floatCount*4,horizonHidden:hidden,horizonRadius:occlusion?horizonRadius:0};')
p.write_text(s)
