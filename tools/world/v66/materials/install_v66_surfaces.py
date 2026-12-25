"""V66 data-driven micro/macro ground material update.
Prerequisite: existing V63 Poly Haven world terrain transform already present
in the target renderer (run its idempotent installer first if source still base).
Keep V65 road/house atlas cells EXACT; apply after raw geometry/facies rebake.
"""
from pathlib import Path
import json,argparse,re
arg=argparse.ArgumentParser();arg.add_argument('--world-atlas-json',default=str(Path(__file__).resolve().parent/'dist/assets/openworld/world-surfaces-cc0-v66.json'));arg.add_argument('--manifest',type=Path);arg.add_argument('paths',nargs='+',type=Path);a=arg.parse_args()
meta=json.loads(Path(a.world_atlas_json).read_text());assert len(meta['averages'])==30
def replace(s,o,n):
 if n in s:return s
 if s.count(o)!=1:raise ValueError('Unknown exact anchor: '+o[:100]+' count='+str(s.count(o)))
 return s.replace(o,n,1)
def append(s,o,n):return replace(s,o,o+'\n'+n)
oldMeans=['.500,.501,.501,1.','.500,.502,.500,1.','.505,.502,.498,1.','.503,.502,.498,1.','.588,.502,.600,1.','.615,.607,.586,1.','.446,.382,.142,1.','.449,.344,.189,1.','.583,.453,.307,1.','.425,.419,.340,1.','.469,.502,.469,1.','.501,.502,.499,1.','.451,.421,.360,1.','.362,.522,.519,1.','.495,.496,.351,1.','.507,.485,.540,1.']
allMeans=['vec4('+m+')' for m in oldMeans]+['vec4('+','.join(f'{v:.6f}' for v in row)+')' for row in meta['averages'][16:]]
# Explicit scalar cases avoid GLSL array-constructor precision failures on
# some real Android WebGL2 drivers. Preserve V65 old means exactly.
cases='\n'.join(f'  case {i}: return {v};' for i,v in enumerate(allMeans))
lookup="""// POLYHAVEN_LAND_V63 / V66: scalar-safe atlas means; original cells exact.
vec4 worldScanMeanV66(int tile){
 switch(tile){
__CASES__
  default:return vec4(.5,.5,.5,1.);
 }
}
vec4 worldScan4(vec2 p,int tile){
 vec2 cell=vec2(float(tile%6),float(tile/6)),atlas=vec2(3072.,2560.);
 vec2 span=vec2(496.)/atlas,q=(cell*512.+8.+fract(p)*496.)/atlas;
 vec2 gx=dFdx(p),gy=dFdy(p);float f=max(length(gx),length(gy)),k=min(1.,.015/max(.001,f));
 vec4 av=worldScanMeanV66(tile);
 if(f>=.17)return av;
 return mix(textureGrad(roadScan,q,gx*span*k,gy*span*k),av,smoothstep(.025,.17,f));
}
vec3 worldScan(vec2 p,int tile){return worldScan4(p,tile).rgb;}
""".replace('__CASES__',cases)
# The near scanned substrate uses a single pair, replacing the existing
# aerial-rock pair. The original macro soil/forest masks remain the baseline.
selector=''' // V66_GROUND_SCAN_FACIES. Real grass, forest duff, sparse rooted soil and
 // original rock samples. Dominant layers fade into the original macro
 // material at ties, so no abrupt material edges. Physical periods ~2m/3m.
 float remain=1.-barren;
 vec4 cover=vec4(remain*(1.-.88*duff)*(1.-.79*soil)*(1.-.26*thin),
                 remain*(duff*(.48+.52*forest)+.15*wet*forest),
                 remain*max(soil,.53*thin)*(1.-.47*duff),barren);
 cover/=max(.001,dot(cover,vec4(1.)));
 int chosen=0;float top=cover.x,second=0.;
 if(cover.y>top){second=top;top=cover.y;chosen=1;}else second=max(second,cover.y);
 if(cover.z>top){second=top;top=cover.z;chosen=2;}else second=max(second,cover.z);
 if(cover.w>top){second=top;top=cover.w;chosen=3;}else second=max(second,cover.w);
 float confidence=smoothstep(.018,.20,top-second);
 float photoScale=chosen==1?.333:chosen==3?.185:.50;
 int photoTile=chosen==0?24:chosen==1?26:chosen==2?28:18;
 vec2 photoUV=landCross*q*photoScale+phase*.46;
 vec4 photo=worldScan4(photoUV,photoTile);
 vec4 photoPacked=worldScan4(photoUV,photoTile+1);
 // Source calibrated to the approved regional light response. Original RGB
 // leaf/grit differences remain; the high-res scans carry the actual texture.
 vec3 photoTint=chosen==0?vec3(.675,.773,.577):chosen==1?vec3(.572,.568,.596):chosen==2?vec3(1.072,1.152,1.434):vec3(.98,1.02,.96);
 vec3 actualPhoto=photo.rgb*photoTint*(.86+.14*photo.a);
 float nearPhoto=1.-smoothstep(.22,1.65,span);
 float photoWeight=confidence*(.23+.48*nearPhoto)*(1.-.25*phSteep);
 // Preserve macro facies at distance: source texture fades smoothly to
 // the real scan mean through the existing derivative-aware atlas lookup.
 turf=mix(turf,actualPhoto,photoWeight);
 float hMid=chosen==0?.369844:chosen==1?.423178:.494316;
 if(chosen<3)height+=temperate*confidence*nearPhoto*(photoPacked.a-hMid)*(.018+.010*duff);
'''
# Real near face normals: choose a stable dominant geometric wall projection,
# and fade back into the original broad face at diagonal orientations.
cliffExtra='''// V66_MAPPED_ACTUAL_CLIFF: real steep faces retain the physically layered broad
// sedimentary color and a second near-scale scan only where previously an
// alternate cliff sample was fetched. Dominant planar projection is stable.
float faceDiff=abs(n.x)-abs(n.y);
float faceConfidence=smoothstep(.018,.18,abs(faceDiff));
vec2 closeFace=(faceDiff>0.?vec2(q.y,P.z):vec2(q.x,P.z))*vec2(.42,.52)+phase*.36;
float cliffNear=1.-smoothstep(.24,2.35,span);
'''
# Existing WRC shared packed scanner remains wholly unchanged for house
# pixels: same cells, physical derivative scaling. Only selected off-road
# temperate stage pixels use the appended grass/duff/earth normal detail.
wrcDetail='''  // V66_WRC_GROUND_RELIEF. Use the actual measured packed normal, diffuse/AO
  // and roughness on the stable dominant ground facies at its physical scale.
  ${k==="fir"||k==="fin"||k==="por"||k==="wal"||k==="ger"?`
   float photoCover=faciesBank*(1.-steep*.76)*(1.-smoothstep(65.,110.,d));
   if(photoCover>.005){
    float coverF=clamp(duff*(.50+.50*fw),0.,1.),coverS=clamp(.46*drySite+.29*exposedSite+.25*thinGrass,0.,1.);
    // For Portugal thinGrass is not defined in its dry-material branch;
    // the stable existing soil exposure remains the material driver.
    vec3 pbrMask=vec3((1.-coverF)*(1.-coverS),coverF,(1.-coverF)*coverS);
    int texTile=0;float best=pbrMask.x,other=0.;
    if(pbrMask.y>best){other=best;best=pbrMask.y;texTile=1;}else other=max(other,pbrMask.y);
    if(pbrMask.z>best){other=best;best=pbrMask.z;texTile=2;}else other=max(other,pbrMask.z);
    float cert=smoothstep(.02,.22,best-other);
    if(cert>.002){
     vec2 scanUV=diagonal*(texTile==1?.333:.5)+.13*gr.rb;
     vec4 surfacePhoto=houseDetail4(scanUV,12+texTile);
     float w=photoCover*cert;
     c*=1.+(surfacePhoto.g-.5)*w*(texTile==1?.80:.65);
     if(passKind==0&&d<90.)n=houseRelief(n,P,scanUV,surfacePhoto.rgb,.36*w);
     phMaterialRoughness=mix(phMaterialRoughness,surfacePhoto.a,.42*w);
     phMaterialWeight=max(phMaterialWeight,.24*w);
    }
   }
  `:""}
'''
# Use only variables common to all stage climates to retain source
# compatibility, including dry Fafe.
wrcDetail=wrcDetail.replace('.25*thinGrass','.25*exposed').replace('    // For Portugal thinGrass is not defined in its dry-material branch;\n    // the stable existing soil exposure remains the material driver.\n','')
for path in a.paths:
 s=path.read_text();n=0
 if 'vec4 worldScan4(vec2 p,int tile)' in s:
  if not 'V66_GROUND_SCAN_FACIES' in s:
   start=s.index('// POLYHAVEN_LAND_V63')
   end=s.index('vec3 worldTri(',start)
   s=s[:start]+lookup+s[end:]
   # Re-use existing global macro cliff/rock atlas reads. Remove the old
   # near temperate aerial-rock pair and use the new physical pair instead.
   s=replace(s,'vec2 phGroundUV=landCross*q*.062+phase*.41;\nvec4 phGround=worldScan4(phGroundUV,18);','// V66 chooses real paired near-ground scans inside the temperate facies.')
   s=replace(s,'float phSteep=smoothstep(.31,.83,slope),phGeo=clamp(.20+.62*phSteep+.16*stony,0.,.96);','float phSteep=smoothstep(.27,.72,slope),phGeo=clamp(.20+.62*phSteep+.16*stony,0.,.96);\n'+cliffExtra)
   s=replace(s,'vec2 face=vec2(dot(q,vec2(.859,.512)),P.z);\n vec3 faceStone=worldScan(face*vec2(.17,.22)+phase,9);\n stone=mix(stone,faceStone,smoothstep(.40,.94,slope)*.19);',
    '''vec3 fineFace=worldScan4(closeFace,16).rgb;
 vec3 fineTint=mix(vec3(landLuma(fineFace))*vec3(.985,1.,1.025),fineFace,clamp(canyon/max(.01,arid),0.,1.));
 stone=mix(stone,fineTint,smoothstep(.31,.76,slope)*faceConfidence*cliffNear*.55);''')
   s=replace(s,'''// True aerial rocky terrain colours and AO separate tiny exposed mineral
 // patches from moss/fescue at a larger, non-repeating terrain scale.
 float grassField=clamp(.30+.27*landPatch+.20*stony-.32*forest,.12,.68);
 vec3 fieldScan=phGround.rgb*vec3(.98,1.02,.96);
 turf=mix(turf,fieldScan,grassField*(.74+.26*phGround.a));''','''// Original macro grass/soil/duff and V65 elevation-derived facies remain
 // the base. Real close-scale layer selection below supplies substrate.''')
   s=append(s,'turf=mix(turf,mix(stone*vec3(.98,1.00,1.07),shingle,.26),barren*.89);',selector)
   s=replace(s,'''vec4 phLandPack=worldScan4(phGroundUV,19);
 vec4 phWallPack=worldScan4(phFace,17);
 vec2 detailSl=mix(landTangentSlope(phLandPack.rgb)*.61,landTangentSlope(phWallPack.rgb)*.79,barren*phSteep);
 microSlope+=temperate*detailSl*(.22+.42*barren);
 float landScanRough=mix(phLandPack.g,phWallPack.g,barren*phSteep);
 rough+=temperate*clamp(mix(.908-.075*barren-.094*wet*duff-.041*cavityG,landScanRough,.46),.66,.96);''',
 '''vec4 phWallPack=worldScan4(closeFace,17);
 vec2 detailSl=mix(transpose(landCross)*landTangentSlope(photoPacked.rgb)*.68*confidence,landTangentSlope(phWallPack.rgb)*.79*faceConfidence,barren*phSteep);
 microSlope+=temperate*detailSl*(.17+.43*barren+.32*nearPhoto);
 float landScanRough=mix(photoPacked.g,phWallPack.g,barren*phSteep*faceConfidence);
 rough+=temperate*clamp(mix(.908-.075*barren-.094*wet*duff-.041*cavityG,landScanRough,.42+.16*confidence),.55,.97);''')
   s=replace(s,'mix(.88+.12*phGround.a,.82+.18*phCliff.a,barren*phSteep);','mix(1.-photoWeight*(1.-photo.a)*.22,.82+.18*phCliff.a,barren*phSteep);')
   s=replace(s,'vec2 phSandUV=landCross*q*.27+phase*.38;','vec2 phSandUV=landCross*q*.58+phase*.38;')
   s=replace(s,'vec3 erodedBed=phCliff.rgb*vec3(1.12,.96,.82)*(.83+.17*phCliff.a);','vec3 erodedBed=mix(phCliff.rgb,stone,phSteep*faceConfidence*cliffNear*.54)*vec3(1.12,.96,.82)*(.83+.17*phCliff.a);')
   s=replace(s,'vec4 phCliffPack=worldScan4(phFace,17);','vec4 phCliffPack=worldScan4(closeFace,17);')
   s=replace(s,'float cliffCover=clamp(canyonShare*escarp*phSteep,0.,1.);','float cliffCover=clamp(canyonShare*escarp*phSteep*faceConfidence,0.,1.);')
   s=replace(s,'vec2 phSnowUV=landTurn*q*.23+phase*.41;','vec2 phSnowUV=landTurn*q*.51+phase*.41;')
  n+=1
 if 'function terrainMaterial(k)' in s:
  if not 'V66_WRC_GROUND_RELIEF' in s:
   # Stage authoring shader calls are generated with the exact stage type.
   # World uses its original smaller house atlas (real terrain details use
   # expanded roadScan). Preserve all original house indices and gains.
   s=replace(s,'vec2 cell=vec2(float(tile%3),float(tile/3)),atlas=vec2(3.,4.);','vec2 cell=vec2(float(tile%3),float(tile/3)),atlas=vec2(3.,${stage?.world?"4.":"5."});')
   a2='// Facies alter physical roughness and scan relief on off-road tag2 only.'
   s=replace(s,a2,wrcDetail+'\n  '+a2)
  n+=1
 if 'const textureSets=' in s:
  s=replace(s,'"houseScan":"scenery/architecture-detail-cc0-v63.webp"','"houseScan":"scenery/architecture-detail-ground-v66.webp"')
  s=replace(s,'{roadScan:"openworld/world-surfaces-cc0-v63.webp"}','{roadScan:"openworld/world-surfaces-cc0-v66.webp",houseScan:"scenery/architecture-detail-cc0-v63.webp"}')
  n+=1
 if not n:raise ValueError('No recognized V65 material template in '+str(path))
 path.write_text(s);print(path)
if a.manifest:
 obj=json.loads(a.manifest.read_text());assert obj['common']['houseScan'] in ['scenery/architecture-detail-cc0-v63.webp','scenery/architecture-detail-ground-v66.webp'];obj['common']['houseScan']='scenery/architecture-detail-ground-v66.webp';a.manifest.write_text(json.dumps(obj,separators=(',',':'))+'\n')
