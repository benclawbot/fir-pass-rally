#!/usr/bin/env python3
"""Install shared CC0 stone/plaster and restrained stage terrain detail.
Apply after stage architecture and world/lake/land/lighting/optics installers.
Targets: tools/stages/buildings.glsl tools/stages/materials.js dist/rally.js.
Update the common houseScan manifest separately with --manifest.
"""
import argparse,json
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__);p.add_argument('targets',nargs='+',type=Path);p.add_argument('--manifest',type=Path);a=p.parse_args()
def once(s,old,new):
 if new in s:return s
 if s.count(old)!=1:raise SystemExit('unrecognized/duplicate anchor '+old[:100])
 return s.replace(old,new,1)
stoneAnchor='vec3 tile=houseDetail(q,1);'
stoneNew='''// POLYHAVEN_MASONRY_V63: true aged fieldstone, with mortar/AO,
    // surface pigment still comes from the authored regional building.
    vec4 phMasonry=houseDetail4(q*.82,tag==28?7:8);
    vec3 oldStone=houseDetail(q,1),tile=mix(oldStone,phMasonry.rgb,.73);
    tile.g=clamp(.5+(oldStone.g-.5)*.69+(phMasonry.g-.5)*.94,.04,.96);
    phMaterialRoughness=phMasonry.a;phMaterialWeight=.61;'''
plasterAnchor='vec2 q=uv*.58;vec3 plaster=houseDetail(q,4);'
plasterNew='''// POLYHAVEN_MASONRY_V63: worn plaster and exposed brick in local patches.
  vec2 q=uv*.58;vec4 basePlaster=houseDetail4(q*.91,7),exposedBrick=houseDetail4(q*.78,6);
  float exposedBrickMask=smoothstep(.43,.70,texture(grit,uv*.24+P.xy*.019).g)*(.25+.45*(1.-smoothstep(.3,2.25,uv.y)));
  vec4 phPlaster=mix(basePlaster,exposedBrick,exposedBrickMask);
  vec3 oldPlaster=houseDetail(q,4),plaster=mix(oldPlaster,phPlaster.rgb,.62);
  plaster.g=clamp(.5+(oldPlaster.g-.5)*.80+(phPlaster.g-.5)*1.05,.04,.96);
  phMaterialRoughness=phPlaster.a;phMaterialWeight=.48;'''
lookup='''// POLYHAVEN_SHARED_ATLAS_V63: preserve six existing cells; new stone,
 // plaster and three terrain scans use R/B normal, G diffuse/AO, A roughness.
float phMaterialRoughness=1.,phMaterialWeight=0.;
vec4 houseDetail4(vec2 q,int tile){
 vec2 cell=vec2(float(tile%3),float(tile/3)),atlas=vec2(3.,4.);
 vec2 coord=(cell+(vec2(16.)+fract(q)*480.)/512.)/atlas;
 vec2 span=vec2(480./512.)/atlas;
 vec2 gx=dFdx(q),gy=dFdy(q);float farFade=smoothstep(.09,.25,max(length(gx),length(gy)));
 return mix(textureGrad(houseScan,coord,gx*span,gy*span),vec4(.5,.5,.5,tile<6?1.:.84),farFade);
}
vec3 houseDetail(vec2 q,int tile){return houseDetail4(q,tile).rgb;}
vec3 phMaterialResponse(vec3 encoded,vec3 n,vec3 v,float visibility){
 if(phMaterialWeight<.001)return encoded;
 float rough=clamp(phMaterialRoughness,.48,.98),a=rough*rough,a2=a*a;
 float nv=max(.02,dot(n,v)),nl=max(0.,dot(n,sunlight));vec3 h=normalize(v+sunlight+vec3(1e-6));
 float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h)),den=nh*nh*(a2-1.)+1.;
 float D=a2/(3.141593*den*den),G=.5/max(.02,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float F=.035+.965*pow(1.-vh,5.);
 vec3 spec=min(vec3(.048),keyLight*(D*G*F*nl*visibility*phMaterialWeight));
 return sqrt(max(vec3(0.),encoded*encoded+spec));
}
'''
stageAnchor='c*=1.+bankCoverage*actualEdge*${k==="swe"?".29":k==="fir"?".91":k==="alp"?".54":".72"};'
stageNew=stageAnchor+'''
  // POLYHAVEN_STAGE_TERRAIN_V63: additional measured detail only on
  // off-road ground, never the stage-specific roadway material. Existing
  // stage colors, snowline, erosion masks and sun remain authoritative.
  float phRockCover=smoothstep(.10,.73,steep)*smoothstep(.35,1.65,abs(path));
  if(phRockCover>.004){
   vec2 phFace=vec2(dot(P.xy,vec2(.859,.512)),P.z)*vec2(.095,.115)+.19*gr.rb;
   vec4 phRock=houseDetail4(phFace,9);
   c*=1.+(phRock.g-.5)*phRockCover*.61;
   if(passKind==0&&d<100.)n=houseRelief(n,P,phFace,phRock.rgb,.28*phRockCover);
   phMaterialRoughness=phRock.a;phMaterialWeight=phRockCover*.43;
  }
  ${k==="sar"||k==="por"?`
   float phSandCover=clamp(exposed*(1.-steep)*smoothstep(.40,2.10,abs(path)),0.,1.);
   vec2 phSandUV=diagonal*.28+.12*gr.rb;
   vec4 phSand=houseDetail4(phSandUV,10);
   c*=1.+(phSand.g-.5)*phSandCover*.43;
   if(passKind==0&&d<90.)n=houseRelief(n,P,phSandUV,phSand.rgb,.22*phSandCover);
   phMaterialRoughness=mix(phMaterialRoughness,phSand.a,phSandCover);
   phMaterialWeight=max(phMaterialWeight,phSandCover*.35);
  `:k==="swe"?`
   float phSnowCover=(1.-steep)*smoothstep(.35,2.00,abs(path));
   vec2 phSnowUV=diagonal*.32+.10*gr.rb;
   vec4 phSnow=houseDetail4(phSnowUV,11);
   c*=1.+(phSnow.g-.5)*phSnowCover*.27;
   if(passKind==0&&d<90.)n=houseRelief(n,P,phSnowUV,phSnow.rgb,.18*phSnowCover);
   phMaterialRoughness=mix(phMaterialRoughness,phSnow.a,phSnowCover);
   phMaterialWeight=max(phMaterialWeight,phSnowCover*.32);
  `:""}
'''
for path in a.targets:
 s=path.read_text()
 if path.suffix=='.glsl' or path.name.startswith('rally'):
  if stoneAnchor in s:s=once(s,stoneAnchor,stoneNew)
  elif 'POLYHAVEN_MASONRY_V63' not in s:raise SystemExit('missing stone branch')
 if path.suffix=='.js':
  if 'POLYHAVEN_SHARED_ATLAS_V63' not in s:
   start=s.index('vec3 houseDetail(vec2 q,int tile){');end=s.index('vec3 houseRelief(',start)
   if 'vec2(3.,2.)' not in s[start:end]:raise SystemExit('unknown prior architecture layout')
   s=s[:start]+lookup+s[end:]
  if 'POLYHAVEN_STAGE_TERRAIN_V63' not in s:s=once(s,stageAnchor,stageNew)
  if plasterAnchor in s:s=once(s,plasterAnchor,plasterNew)
  # Apply measured matte response only to tagged surfaces that assigned it.
  # The exact scenery direct and ambient lights are not replaced.
  old='c=sceneryDiffuse(c,flux);\n ${night?'
  new='c=sceneryDiffuse(c,flux);\n c=phMaterialResponse(c,normal,-normalize(ray),direct);\n ${night?'
  s=once(s,old,new)
  s=s.replace('scenery/architecture-detail-401ef568b4f063.webp','scenery/architecture-detail-cc0-v63.webp')
 # Contrast refinement is safe to apply to already-installed sources.
 s=s.replace('vec3 tile=mix(houseDetail(q,1),phMasonry.rgb,.73);','vec3 oldStone=houseDetail(q,1),tile=mix(oldStone,phMasonry.rgb,.73);\n    tile.g=clamp(.5+(oldStone.g-.5)*.69+(phMasonry.g-.5)*.94,.04,.96);')
 s=s.replace('vec3 plaster=mix(houseDetail(q,4),phPlaster.rgb,.62);','vec3 oldPlaster=houseDetail(q,4),plaster=mix(oldPlaster,phPlaster.rgb,.62);\n  plaster.g=clamp(.5+(oldPlaster.g-.5)*.80+(phPlaster.g-.5)*1.05,.04,.96);')
 s=s.replace('n=houseRelief(n,P,q,plaster,.28);','n=houseRelief(n,P,q,plaster,.35);')
 path.write_text(s);print('installed Poly Haven masonry/stage detail',path)
if a.manifest:
 m=json.loads(a.manifest.read_text());assert m['common']['houseScan'] in ['scenery/architecture-detail-401ef568b4f063.webp','scenery/architecture-detail-cc0-v63.webp']
 m['common']['houseScan']='scenery/architecture-detail-cc0-v63.webp';a.manifest.write_text(json.dumps(m,separators=(',',':'))+'\n')
