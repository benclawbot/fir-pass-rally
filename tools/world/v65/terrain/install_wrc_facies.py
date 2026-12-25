"""WRC production material-only stage facies. Retains immutable original pack,
positions, normals, UVs, C.r, all road/physical values, and existing illumination.
Enrich only the copied GPU upload's unused tag==2 C.g/b material channels."""
from pathlib import Path
import json,sys,argparse
p=argparse.ArgumentParser();p.add_argument('--stages',default=str(Path(__file__).with_name('stage-facies.json')));p.add_argument('paths',nargs='+');args=p.parse_args()
full=json.load(open(args.stages));compact={k:{x:v[x] for x in ['origin','step','NX','NZ','data']} for k,v in full.items()}
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError('Anchor not found exactly: '+a[:94]+' count='+str(s.count(a)))
 return s.replace(a,b,1)
runtime='''// WRC_TERRAIN_FACIES_V65. Baked from the original visible terrain meshes;
// channel 1 uses actual catchment/slope/curvature wetness proxy; channel 2
// actual exposed slope/ridge geology. Keep original stage packs immutable.
const wrcFaciesV65=__DATA__,wrcFaciesDecodedV65=new Map;
function decodeWrcFaciesV65(k){
 if(wrcFaciesDecodedV65.has(k))return wrcFaciesDecodedV65.get(k);
 const spec=wrcFaciesV65[k];if(!spec)return null;
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",table=new Int16Array(128).fill(-1);for(let i=0;i<64;i++)table[chars.charCodeAt(i)]=i;
 const data=new Uint8Array(spec.NX*spec.NZ*2);let bits=0,val=0,o=0;for(let i=0;i<spec.data.length;i++){
  const q=table[spec.data.charCodeAt(i)];if(q<0)continue;val=(val<<6)|q;bits+=6;if(bits>=8){bits-=8;data[o++]=(val>>bits)&255;}
 }
 if(o!==data.length)throw Error("WRC terrain facies size mismatch");const map={...spec,decoded:data};wrcFaciesDecodedV65.set(k,map);return map;
}
function wrcSurfaceBufferV65(raw,stage){
 const k=stage?.typ||"fir",m=decodeWrcFaciesV65(k);if(!m||!raw?.byteLength)return raw;
 // Only the immutable geometry GPU upload receives this copied colour stream.
 // All CPU consumers, including roadside collisions and authored terrain,
 // retain the original buffer. No vertex/index/UV/tangent changes.
 const copy=raw.slice(0),v=new Float32Array(copy),eco=globalThis.WorldEcology;
 const d=m.decoded,N=m.NX,H=m.NZ,S=m.step,at=(k,s,t)=>{const n=N*2,a=d[k],b=d[k+2],c=d[k+n],e=d[k+n+2];return (a+(b-a)*s)*(1-t)+(c+(e-c)*s)*t;};
 for(let i=0;i<v.length;i+=12){if(v[i+11]!==2)continue;
  const sx=Math.max(0,Math.min(N-1.000001,(v[i]-m.origin[0])/S)),sz=Math.max(0,Math.min(H-1.000001,(v[i+1]-m.origin[1])/S)),x=Math.floor(sx),z=Math.floor(sz),u=sx-x,t=sz-z,o=(z*N+x)*2;
  v[i+9]=2+at(o,u,t)/255;v[i+10]=2+at(o+1,u,t)/255;
 }
 return copy;
}
globalThis.RallyWrcSurfaceBufferV65=wrcSurfaceBufferV65;
'''.replace('__DATA__',json.dumps(compact,separators=(',',':')))
# Keep all original stage C.r, and the original road/path material zone.
# The two encoded facies interpolate normally as float color metadata.
init='''// WRC stage surface facies derived from original terrain heightfield.
  // C.g/b are only populated in the GPU terrain copy; starter/raw shader
  // tests gracefully use the original normal and filtered scans.
  float fw=0.,fr=0.;
  if(C.g>1.5&&C.b>1.5){fw=clamp(C.g-2.,0.,1.);fr=clamp(C.b-2.,0.,1.);}
  else{fw=clamp(.36+.24*(gr.g-.5)+.25*(1.-steep),0.,1.);fr=clamp(.24+.58*steep+.21*(gr.r-.5),0.,1.);}
  float faciesBank=smoothstep(1.25,7.75,abs(uv.x));
  float facPatch=smoothstep(.32,.72,.43*gr.r+.31*gr.g+.26*coarse);
  float drySite=clamp(.66*(1.-fw)+.25*fr+.23*(facPatch-.5)+.12*steep,0.,1.);
  float dampSite=clamp(.65*fw+.21*(1.-steep)+.14*(gr.g-.5),0.,1.);
  float exposedSite=smoothstep(.25,.72,.70*fr+.22*steep+.12*(gr.b-.5));
  float microIsland=smoothstep(.38,.74,.43*ground+.28*gr.b+.29*facPatch);
  float washSite=smoothstep(.53,.84,fw+.07*(gr.b-.5))*(.30+.70*steep);
'''
# TerrainMaterial(k) returns GLSL with per-stage JS interpolation. Distinct
# climate weighting uses original scanned colours and never overrides the lane.
detail='''// FACES_BY_STAGE_V65. Distinct mineral/organic facies retain the real
  // scan detail and stage climate, with local soil islands and coherent
  // drainage/deposition. No extra texture sampler or texture fetch.
  ${k==="swe"?`
   float packedSite=smoothstep(.42,.78,.56*drySite+.28*fr+.16*facPatch);
   float driftSite=smoothstep(.38,.78,.54*dampSite+.22*(1.-steep)+.24*microIsland);
   vec3 powdered=vec3(.865,.923,.971)*(.86+.25*coarse+.12*(detailLum-.5));
   vec3 crust=vec3(.66,.763,.837)*(.88+.25*detailLum);
   c=mix(c,mix(crust,powdered,driftSite),faciesBank*.31);
   float scoured=exposedSite*packedSite*smoothstep(.22,.55,steep)*(1.-driftSite*.72);
   vec3 scree=mix(earth,clods*vec3(.82,.88,.98),.40);
   c=mix(c,scree,faciesBank*.40*scoured);
   c*=1.+faciesBank*.09*(facPatch-.5)*packedSite;
  `:k==="alp"?`
   float ridgeSite=smoothstep(.28,.69,.69*drySite+.18*steep+.13*facPatch);
   float altitude=clamp((P.z-40.55)/98.68,0.,1.);
   float frostSite=smoothstep(.40,.76,.44*dampSite+.26*altitude+.30*microIsland-.22*steep);
   vec3 talus=mix(clods*vec3(.92,.90,.87),earth,.43)*(.85+.27*detailLum);
   c=mix(c,talus,faciesBank*.38*exposedSite*ridgeSite);
   vec3 pockets=vec3(.74,.814,.879)*(.83+.25*coarse);
   c=mix(c,pockets,faciesBank*.31*frostSite);
  `:k==="sar"||k==="por"?`
   float stonySite=smoothstep(.29,.69,.67*fr+.17*drySite+.16*microIsland);
   float settled=smoothstep(.38,.71,.57*dampSite+.23*(1.-steep)+.20*microIsland)*(1.-stonySite*.68);
   vec3 gravelSite=mix(earth,clods*vec3(1.03,.985,.887),.56)*(.93+.18*detailLum);
   vec3 alluvium=mix(soilDetail*vec3(1.04,.96,.86),earth,.55)*(.81+.31*soilLum);
   c=mix(c,gravelSite,faciesBank*.44*stonySite);
   c=mix(c,alluvium,faciesBank*.34*settled);
   c*=mix(vec3(1.),vec3(1.07,1.045,.91),faciesBank*.21*drySite*microIsland);
  `:`
   float forestBias=${k==="fir"?".78":k==="fin"?".64":k==="wal"?".39":".47"};
   float leafBed=smoothstep(.40,.70,.43*forestBias+.22*dampSite+.23*microIsland+.12*soilLum);
   float thinGrass=smoothstep(.40,.76,.51*drySite+.20*exposedSite+.29*microIsland);
   float wetSoil=smoothstep(.50,.84,.62*dampSite+.22*washSite+.16*microIsland);
   vec3 soilIsland=mix(earth,soilDetail*vec3(.96,.90,.79),.46)*(.82+.34*soilLum);
   vec3 duffIsland=mix(vec3(.145,.10,.061),mix(landSample,soilDetail,.63)*vec3(.87,.83,.73),.62)*(.80+.43*detailLum);
   c=mix(c,soilIsland,faciesBank*.37*thinGrass);
   c=mix(c,duffIsland,faciesBank*leafBed*(.29+.25*forestBias));
   c=mix(c,soilIsland*vec3(.71,.75,.69),faciesBank*.24*wetSoil*washSite);
   c*=mix(vec3(1.),mix(vec3(1.06,1.037,.88),vec3(.91,.98,.88),dampSite),faciesBank*.28*microIsland);
  `}
'''
for name in args.paths:
 path=Path(name);s=path.read_text()
 if 'WRC_TERRAIN_FACIES_V65' not in s:
  if 'function terrainMaterial(k){' not in s:raise ValueError("No stage materials in "+str(path))
  s=swap(s,'function terrainMaterial(k){',runtime+'\nfunction terrainMaterial(k){')
  s=swap(s,'float path=uv.x+(grain.g-.49)*.32+(gr.g-.47)*.81;','float path=uv.x+(grain.g-.49)*.32+(gr.g-.47)*.81;\n  '+init)
  # Remove periodic sine stripes. Original scan fields and actual baked masks
  # now supply the same broad material range in actual world space.
  s=swap(s,'float broad=.51+.19*sin(P.x*.113+P.y*.177)+.20*sin(P.x*.031-P.y*.051+1.7);','float broad=clamp(.24+.27*fw+.21*gr.r+.18*gr.g+.10*facPatch,0.,1.);')
  s=swap(s,'// POLYHAVEN_STAGE_TERRAIN_V63: additional measured detail only on',detail+'\n  // POLYHAVEN_STAGE_TERRAIN_V63: additional measured detail only on')
  reliefMarker='if(passKind==0&&d<70.){'
  reliefReplacement="""// Facies alter physical roughness and scan relief on off-road tag2 only.
  // Retain measured Poly Haven roughness when its exposed layer already
  // dominates; damp soil/compact snow change just a restrained response.
  float materialSite=faciesBank*clamp(.45*exposedSite+.36*dampSite+.19*microIsland,0.,1.);
  float localRough=mix(.92,.70,dampSite);
  phMaterialRoughness=mix(localRough,phMaterialRoughness,clamp(phMaterialWeight*2.7,0.,1.));
  phMaterialWeight=max(phMaterialWeight,.12*materialSite);
  if(passKind==0&&d<70.){"""
  s=swap(s,reliefMarker,reliefReplacement)
  s=swap(s,'+(soilLum-.5)*.025+(grain.r-.5)*.013;','+(soilLum-.5)*.025+(grain.r-.5)*.013+faciesBank*(.014*(soilLum-.5)*washSite+.019*(mineral-.42)*exposedSite);')
 if 'function Hs(r,e){const worldMode' in s:
  old='x===e["earth.raw"]?(earthVBO=J(x)):J(x)'
  new='x===e["earth.raw"]?(earthVBO=J(worldMode?x:globalThis.RallyWrcSurfaceBufferV65(x,e["course.json"].stage))):J(x)'
  s=swap(s,old,new)
 path.write_text(s);print(path)
