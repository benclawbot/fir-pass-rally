"""Production Open World facies, clean V64. Only main-upload land metadata and
land material mixing. Same worker-produced geom, roads, grip, weather, and optics."""
from pathlib import Path
import json,sys,argparse
p=argparse.ArgumentParser();p.add_argument('--world',default=str(Path(__file__).with_name('world-facies.json')));p.add_argument('paths',nargs='+');args=p.parse_args();data=json.load(open(args.world))
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError("Unknown anchor "+a[:100]+" count="+str(s.count(a)))
 return s.replace(a,b,1)
runtime='''// WORLD_PRODUCTION_FACIES_V65. Visual-only macro watershed from original
// seeded map. Four normalized fields packed at 4 bits each per 64m node,
// blended at actual terrain vertices. Source mesh and worker stay identical.
const worldFaciesOriginV65=__ORIGIN__,worldFaciesNXV65=__NX__,worldFaciesNZV65=__NZ__,worldFaciesStepV65=64,worldFaciesEncodedV65="__DATA__";
let worldFaciesBytesV65=null;
function decodeWorldFaciesV65(){
 if(worldFaciesBytesV65)return worldFaciesBytesV65;
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",table=new Int16Array(128).fill(-1);for(let i=0;i<64;i++)table[chars.charCodeAt(i)]=i;
 const b=new Uint8Array(worldFaciesNXV65*worldFaciesNZV65*2);let bits=0,val=0,k=0;
 for(let i=0;i<worldFaciesEncodedV65.length;i++){const q=table[worldFaciesEncodedV65.charCodeAt(i)];if(q<0)continue;val=(val<<6)|q;bits+=6;if(bits>=8){bits-=8;b[k++]=(val>>bits)&255;}}
 if(k!==b.length)throw Error("world facies byte count changed");return worldFaciesBytesV65=b;
}
function worldFaciesSampleV65(x,z){
 const b=decodeWorldFaciesV65(),u=clamp((x-worldFaciesOriginV65[0])/64,0,worldFaciesNXV65-1.000001),v=clamp((z-worldFaciesOriginV65[1])/64,0,worldFaciesNZV65-1.000001),
 i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,k=(j*worldFaciesNXV65+i)*2,span=worldFaciesNXV65*2;
 const mix4=(off,hi)=>{const nib=q=>hi?q>>4:q&15;return lerp(lerp(nib(b[k+off]),nib(b[k+off+2]),s),lerp(nib(b[k+off+span]),nib(b[k+off+span+2]),s),t)/15;};
 return [mix4(0,true),mix4(0,false),mix4(1,true),mix4(1,false)];
}
const faciesCanopyCacheV65=new WeakMap;
function faciesCanopyV65(world,x,z,mix){
 const eco=globalThis.WorldEcology;if(!eco?.cover)return -1;
 let cache=faciesCanopyCacheV65.get(world);if(!cache){cache=new Map;faciesCanopyCacheV65.set(world,cache);}
 const key=(x/8+4096)*8192+z/8+4096;if(cache.has(key))return cache.get(key);
 const value=eco.cover(x,z,mix,world),safe=Number.isFinite(value)?clamp(value,0,1):-1;
 if(cache.size>=160000)cache.delete(cache.keys().next().value);cache.set(key,safe);return safe;
}
function faciesRoadMaskV65(world,ix,iz){
 const x0=ix*TILE,z0=iz*TILE,bs=32,bins=new Map,key=(x,z)=>x+":"+z;
 const segs=world.querySegments(x0-30,z0-30,x0+TILE+30,z0+TILE+30);
 const junctions=(world.junctions||[]).filter(j=>j.x>=x0-35&&j.x<=x0+TILE+35&&j.z>=z0-35&&j.z<=z0+TILE+35);
 if(!segs.length&&!junctions.length)return ()=>1;
 for(const s of segs){const r=(s.edge.width||7)*.5+18,xmin=Math.floor((Math.min(s.a.x,s.b.x)-r)/bs),xmax=Math.floor((Math.max(s.a.x,s.b.x)+r)/bs),zmin=Math.floor((Math.min(s.a.z,s.b.z)-r)/bs),zmax=Math.floor((Math.max(s.a.z,s.b.z)+r)/bs);
  for(let x=xmin;x<=xmax;x++)for(let z=zmin;z<=zmax;z++){const k=key(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s);}}
 return (x,z)=>{let dist=Infinity;for(const s of bins.get(key(Math.floor(x/bs),Math.floor(z/bs)))||[]){const a=s.a,b=s.b,dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1);dist=Math.min(dist,Math.hypot(x-a.x-t*dx,z-a.z-t*dz)-s.edge.width*.5);}
 for(const j of junctions)dist=Math.min(dist,Math.hypot(x-j.x,z-j.z)-j.radius);
 const u=clamp((dist-4.2)/12,0,1);return u*u*(3-2*u);};
}
function packWorldFaciesV65(world,data,ix,iz){
 if(!data.gridN)return data;const count=data.length/13,G=data.gridN*data.gridN,meta=new Float32Array(count*7),road=faciesRoadMaskV65(world,ix,iz);
 for(let i=0;i<count;i++){
  const k=i*13,o=i*7;meta[o+3]=1;
  if(i>=G||data[k+11]!==2)continue;
  const x=data[k],z=data[k+1],m=worldFaciesSampleV65(x,z),snow=data[k+8],arid=data[k+9],forest=data[k+10],alp=data[k+6],canyon=Math.max(0,data[k+7]),
  biome={snow,alpine:alp,forest,meadow:Math.max(0,1-snow-arid-forest-alp),desert:Math.max(0,arid-canyon),canyon},
  c=faciesCanopyV65(world,x,z,biome);meta[o]=m[0];meta[o+1]=m[1];meta[o+2]=m[2];meta[o+4]=m[3];meta[o+5]=c;meta[o+6]=2+road(x,z);
 }
 data.transition=meta;data.worldFaciesV65=true;return data;
}
'''.replace('__ORIGIN__',json.dumps(data['origin'])).replace('__NX__',str(data['NX'])).replace('__NZ__',str(data['NZ'])).replace('__DATA__',data['data'])
worldFields='''// FUZZY FACIES V65: coherent macro catchment and exposure are baked
// into vertices. Existing actual slope/atlas masks supply finer islands and
// preserve wet/dry response, terrain shape and the original road margins.
float facies=worldRoadB.z>1.5?clamp(worldRoadB.z-2.,0.,1.):0.;
float pWet=worldRoadA.x,pFlow=worldRoadA.y,pRock=worldRoadA.z,pDepos=worldRoadB.x,pCover=worldRoadB.y;
float moisture=clamp(.51*pWet+.25*pDepos+.24*(1.-steep)+.15*(hummock-.5)-.14*lightSide,0.,1.);
float dryRidge=clamp(.52*(1.-pWet)+.38*pRock+.22*steep+.14*(mass-.5),0.,1.);
float runnel=smoothstep(.44,.79,pFlow+.12*(landPatch-.5))*(.34+.66*smoothstep(.06,.30,slope));
float ecoMeadow=smoothstep(.39,.71,.46*(1.-moisture)+.34*hummock+.20*mass);
float faciesRock=smoothstep(.28,.64,.70*pRock+.18*steep+.12*(landPatch-.5));
'''
temps='''if(facies>.00001){
  // A meadow is never a smooth painted green carpet. Dark clover patches,
  // straw fescue islands, real leaf duff and eroded ground occupy correlated
  // terrain areas. Retain a portion of the original finer morphology.
  float canopy=pCover>=0.?pCover:clamp(forest+.29*(hummock-.5),0.,1.);
  forest=mix(forest,clamp(.08+.90*canopy,0.,1.),facies*.72);
 }
'''
thin='''if(facies>.00001){
  float straw=smoothstep(.35,.77,.62*dryRidge+.22*ecoMeadow+.17*landPatch);
  thin=mix(thin,max(thin*.39,straw),facies*.70);
  wet=mix(wet,smoothstep(.32,.77,moisture+.12*(landPatch-.5)),facies*.63);
 }
'''
soil='''if(facies>.00001){
  float duffIsland=smoothstep(.38,.69,.52*forest+.22*moisture+.20*hummock+.14*landPatch-.08*steep);
  float worn=smoothstep(.42,.74,.54*dryRidge+.21*pRock+.29*runnel+.24*(landPatch-.5));
  float channel=runnel*smoothstep(.43,.67,pFlow+.18*(mass-.5))*(.68-.30*forest);
  duff=mix(duff,max(duff*.52,duffIsland),facies*.73);
  soil=mix(soil,clamp(max(soil*.54,.68*worn+.83*channel),0.,.93),facies*.74);
 }
'''
barren='''if(facies>.00001){
  float outcrop=faciesRock*(.75-.27*wet)+.28*steep;
  barren=mix(barren,max(barren*.56,clamp(outcrop,0.,.94)),facies*.76);
 }
'''
organic='''if(facies>.00001){
  // Actual grass scan contrast plus macro wet/dry response. Hold pale mineral
  // flecks to exposed patches, brown/copper leaf fragments to forest beds.
  float meadowPatch=smoothstep(.42,.69,.58*ecoMeadow+.21*hummock+.21*landPatch);
  float damp=smoothstep(.35,.75,moisture)*(.27+.38*duff+.35*wet);
  vec3 dried=mix(vec3(.94,1.015,.86),vec3(1.15,1.065,.84),meadowPatch);
  vec3 richer=vec3(.87,.958,.842);
  turf*=mix(vec3(1.),mix(dried,richer,damp),facies*(.38+.36*thin)*(1.-.64*barren));
  float scar=runnel*soil*(.38+.42*duff+.20*steep);
  turf=mix(turf,earth*vec3(.80,.83,.82),facies*.30*scar);
  height+=temperate*facies*((pebble-.425)*.085*scar+(litter-.35)*.033*duff);
  microSlope+=temperate*facies*transpose(landTurn)*landTangentSlope(organicG)*(.12*scar+.085*duff)*nearDetail;
 }
'''
aridWash='''if(facies>.00001){
  wash=mix(wash,max(wash*.52,runnel*(.51+.38*pDepos)),facies*.68);
  dune=mix(dune,clamp(dune*(1.-.57*faciesRock)+.23*pDepos*(1.-steep),0.,1.),facies*.73);
 }
'''
aridPeb='''if(facies>.00001)pebbly=mix(pebbly,max(pebbly*.51,clamp(.76*faciesRock+.39*wash+.16*dryRidge,0.,.93)),facies*.77);'''
aridColor='''if(facies>.00001){
  float fanSite=smoothstep(.38,.75,.59*pDepos+.25*pFlow+.18*landPatch)*(1.-dune*.74);
  vec3 alluvium=mix(reg*vec3(.91,.87,.80),fan,.51)*(.84+.28*regL);
  earth=mix(earth,alluvium,facies*.40*fanSite);
  earth=mix(earth,lag,facies*.22*faciesRock*(1.-dune));
 }
'''
snow='''if(facies>.00001){
  // Wind-exposed ridges remain crusted/rocky, hollows hold powder; on
  // thawed ground the existing PBR snow/ice scans reveal tracks naturally.
  settle=mix(settle,clamp(.50*settle+.32*pDepos+.24*moisture-.19*faciesRock,0.,1.),facies*.74);
  exposed=mix(exposed,max(exposed*.60,faciesRock*(.72-.34*settle)),facies*.73);
  windward=mix(windward,clamp(.66*windward+.29*dryRidge-.12*settle,0.,1.),facies*.65);
 }
'''
def add(s,a,b):return swap(s,a,a+'\n'+b)
for name in args.paths:
 path=Path(name);s=path.read_text()
 if 'WORLD_PRODUCTION_FACIES_V65' in s:print('already installed',path);continue
 s=swap(s,"const surfaceOrder=['tarmac','wet','gravel','dirt','sand','snow','ice'];",runtime+"const surfaceOrder=['tarmac','wet','gravel','dirt','sand','snow','ice'];")
 s=swap(s,'function gridTile(i,j,detail,provided=null){return makeMesh(gl,provided??makeTerrain(world,i,j,detail,true),!mayClipTile(i,j));}','function gridTile(i,j,detail,provided=null){const base=provided??makeTerrain(world,i,j,detail,true);return makeMesh(gl,packWorldFaciesV65(world,base,i,j),!mayClipTile(i,j));}')
 s=swap(s,'if(skipAnalyticLake&&N&&!weighted)for(let i=0;i<G;i++)if(verts[i*13+11]===2)verts[i*13+11]=2.25;','if(skipAnalyticLake&&N&&(!weighted||data.worldFaciesV65))for(let i=0;i<G;i++)if(verts[i*stride+11]===2)verts[i*stride+11]=2.25;')
 s=add(s,'float lightSide=clamp(dot(n.xy,vec2(.48,.88)),-1.,1.);',worldFields)
 s=add(s,'float forest=clamp(wood/temperate,0.,1.),high=clamp(alpine/temperate,0.,1.);',temps)
 s=add(s,'float wet=landCover(.44*(1.-mass)+.32*hummock+.24*landPatch-.19*lightSide,.49,.71,aa);',thin)
 s=add(s,'float soil=landCover(.38*(1.-mass)+.32*landPatch+.15*tuft+.15*stony+.35*steep,.61,.78,aa);',soil)
 s=add(s,'float barren=landCover(.42*steep+.21*stony+.14*landPatch+.14*tuft+.22*high+.10*lightSide,.49,.70,aa);',barren)
 s=add(s,'float cavityG=clamp((organicG.g-.5)*1.8,-.33,.30);',organic)
 s=add(s,'float dune=landCover(.38*mass+.36*braid+.26*landPatch-.27*steep-.22*facing,.46,.69,aa);',aridWash)
 s=add(s,'float pebbly=landCover(.36*(1.-mass)+.23*(1.-hummock)+.23*landPatch+.18*tuft+.20*wash+.24*(pebble-.425),.47,.70,aa);',aridPeb)
 s=add(s,'earth*=.93+.095*mass+.065*landPatch;',aridColor)
 s=add(s,'float settle=landCover(.51*lee+.28*hummock+.21*landPatch-.23*facing-.15*steep,.42,.68,aa);',snow)
 s=swap(s,'makeTerrain,makeRoad,features,lattice,roadSupport,SHOULDER};','makeTerrain,makeRoad,features,lattice,roadSupport,worldFaciesSampleV65,packWorldFaciesV65,SHOULDER};')
 path.write_text(s);print(path)
