/* Actual runtime modules, no mocked terrain or renderer, verify physical geometry and mesh interfaces. */
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
function extract(s,token,ret){let j=s.indexOf(token),a=s.lastIndexOf('(function(root,factory)',j),b=s.indexOf(ret,j)+ret.length,e=s.indexOf('\n});',b)+4;assert.ok(a>=0&&e>b);return s.slice(a,e)}
function load(p){let s=fs.readFileSync(p,'utf8'),ctx={console};vm.createContext(ctx);for(const [token,ret] of [
['else root.WorldGeography=api;','return {create,drawMap,loadMapTerrain,terrainColor,SURFACES};'],
['root.WorldLake=a;','return {build,create,shade,reflectedMatrix,landVertex,contact,convexHull,visibleHull};'],
['root.WorldRender=api;','return {create,shade,vertexShader,driveHeight,colliders,layout:houses,makeTerrain,makeRoad,features,lattice,roadSupport,worldFaciesSampleV65,packWorldFaciesV65,SHOULDER};']])
 vm.runInContext(extract(s,token,ret),ctx);
 return {w:ctx.WorldGeography.create(61),R:ctx.WorldRender,L:ctx.WorldLake}}
const a=load(process.argv[2]),b=load(process.argv[3]);
function exact(x,y,msg){assert.equal(x,y,msg)}
exact(JSON.stringify(a.w.nodes),JSON.stringify(b.w.nodes),'road nodes differ');
exact(JSON.stringify(a.w.edges),JSON.stringify(b.w.edges),'road edges differ');
exact(JSON.stringify(a.w.junctions),JSON.stringify(b.w.junctions),'junctions differ');
for(let k=0;k<a.w.lakes.length;k++) {
 let l=a.w.lakes[k],m=b.w.lakes[k];
 for(const key of ['level','maxDepth','shoreline','radii','bounds'])exact(JSON.stringify(l[key]),JSON.stringify(m[key]),'lake '+k+' '+key);
}
let road=0,bank=0,maxDriveDelta=0,nearRoad=0,maxShoulderDelta=0;
for(const e of a.w.edges)for(let k=0;k<e.points.length-1;k+=13){
 const p=e.points[k],q=e.points[k+1],dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz)||1;
 for(const d of [-e.width*.25,0,e.width*.25]){const x=p.x-dz/L*d,z=p.z+dx/L*d;
 let r=a.R.roadSupport(a.w,x,z);if(r.d>0)continue;
 let ah=a.R.driveHeight(a.w,x,z),bh=b.R.driveHeight(b.w,x,z);maxDriveDelta=Math.max(maxDriveDelta,Math.abs(ah-bh));exact(ah,bh,'pavement contact changed');road++;
 }
 for(const d of [-e.width/2-2,e.width/2+2]){const x=p.x-dz/L*d,z=p.z+dx/L*d,ah=a.R.driveHeight(a.w,x,z),bh=b.R.driveHeight(b.w,x,z);maxShoulderDelta=Math.max(maxShoulderDelta,Math.abs(ah-bh));nearRoad++;}
}
for(let l of a.w.lakes)for(let j=0;j<64;j++){let p=a.w.lakeBoundary(l,j/64);for(let d of [-15,-2,0,2,10,45]){
 let x=p.x+p.nx*d,z=p.z+p.nz*d;
 exact(a.w.rawHeight(x,z),b.w.rawHeight(x,z),'shore contact changed');
 exact(a.w.terrainHeight(x,z),b.w.terrainHeight(x,z),'actual shore contact changed');
 exact(JSON.stringify(a.w.lakeAt(x,z)),JSON.stringify(b.w.lakeAt(x,z)),'lake metrics changed');bank++;}}
const out={road,nearRoad,maxDriveDelta,maxShoulderDelta,bank,regions:{}};
let timing=performance.now(),n=0;
for(let x=-15800;x<16000;x+=170)for(let z=-8800;z<9000;z+=170){
 const biome=b.w.biomeAt(x,z),q=out.regions[biome]??={count:0,old:0,next:0,deltaMin:Infinity,deltaMax:-Infinity,steepOld:0,steepNext:0,maxSlope:0};
 let h=a.w.terrainHeight(x,z),j=b.w.terrainHeight(x,z);assert.ok(Number.isFinite(h+j));
 const old=Math.hypot(a.w.terrainHeight(x+32,z)-h,a.w.terrainHeight(x,z+32)-h)/32,now=Math.hypot(b.w.terrainHeight(x+32,z)-j,b.w.terrainHeight(x,z+32)-j)/32;
 q.count++;q.old+=old;q.next+=now;q.steepOld+=old>.45;q.steepNext+=now>.45;q.maxSlope=Math.max(q.maxSlope,now);q.deltaMin=Math.min(q.deltaMin,j-h);q.deltaMax=Math.max(q.deltaMax,j-h);n++;
}
for(let q of Object.values(out.regions)){q.old/=q.count;q.next/=q.count}
out.gridPoints=n;out.gridMs=performance.now()-timing;
let lod=0,meshContact=0;
for(const [ix,iz] of [[36,13],[-24,18],[16,19],[2,-22],[-16,1]]){
 let fine=b.R.makeTerrain(b.w,ix,iz,8,true),coarse=b.R.makeTerrain(b.w,ix,iz,32,true),far=b.R.makeTerrain(b.w,ix,iz,64,true);
 assert.equal(fine.gridN,33);assert.equal(coarse.gridN,9);assert.equal(far.gridN,5);
 for(let z=0;z<=256;z+=32)for(let x=0;x<=256;x+=32){
  const i=(z/8*33+x/8)*13,j=(z/32*9+x/32)*13;
  exact(fine[i+0],coarse[j+0],'lod x');exact(fine[i+1],coarse[j+1],'lod z');
  exact(fine[i+2],coarse[j+2],'lod shared position');lod++;
  let p=fine[i],q=fine[i+1];
  if(b.R.roadSupport(b.w,p,q).d>=b.R.SHOULDER&&!b.w.lakeAt(p,q).water){
   assert.ok(Math.abs((fine[i+2]+.065)-b.R.driveHeight(b.w,p,q))<1e-6,'physical height differs from actual grid');meshContact++;}
 }
 const old=a.R.makeTerrain(a.w,ix,iz,8,true);assert.equal(fine.length,old.length,'mesh vertex budget changed');
}
out.lodVertices=lod;out.meshContact=meshContact;console.log(JSON.stringify(out,null,2))
