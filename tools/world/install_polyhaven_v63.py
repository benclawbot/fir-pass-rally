#!/usr/bin/env python3
"""Idempotent surgical integration of four original Poly Haven terrain scans.
Run on tools/world/render.js and dist/rally.js after V63 land installer.
It retains the existing shader's road/material/weather/lighting branches and
reuses roadScan. For full runtime, only the open-world roadScan asset changes.
"""
import argparse,json,re
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__);p.add_argument('targets',nargs='+',type=Path);a=p.parse_args();root=Path(__file__).resolve().parents[2]
meta=json.loads((root/'dist/assets/openworld/world-surfaces-cc0-v63.json').read_text())
oldMeans=['.500,.501,.501','.500,.502,.500','.505,.502,.498','.503,.502,.498','.588,.502,.600','.615,.607,.586','.446,.382,.142','.449,.344,.189','.583,.453,.307','.425,.419,.340','.469,.502,.469','.501,.502,.499','.451,.421,.360','.362,.522,.519','.495,.496,.351','.507,.485,.540']
means=['vec4('+m+',1.)' for m in oldMeans]+['vec4('+','.join(f'{x:.6f}' for x in m)+')' for m in meta['averages'][16:]]
lookup='''// POLYHAVEN_LAND_V63: single 6x4 atlas, original 16 cells retained exactly.
vec4 worldScan4(vec2 p,int tile){
 vec2 cell=vec2(float(tile%6),float(tile/6)),atlas=vec2(3072.,2048.);
 vec2 span=vec2(496.)/atlas,q=(cell*512.+8.+fract(p)*496.)/atlas;
 vec2 gx=dFdx(p),gy=dFdy(p);float f=max(length(gx),length(gy)),k=min(1.,.015/max(.001,f));
 const vec4 averages[24]=vec4[24]('''+','.join(means)+''');
 return mix(textureGrad(roadScan,q,gx*span*k,gy*span*k),averages[tile],smoothstep(.025,.17,f));
}
vec3 worldScan(vec2 p,int tile){return worldScan4(p,tile).rgb;}
'''
def sub_once(s,old,new):
 if new in s:return s
 if s.count(old)!=1:raise SystemExit('unrecognized/duplicate anchor: '+old[:130])
 return s.replace(old,new,1)
for path in a.targets:
 s=path.read_text()
 if 'POLYHAVEN_LAND_V63' in s:print('already installed',path);continue
 start=s.index('vec3 worldScan(vec2 p,int tile){')
 end=s.index('vec3 worldTri(',start)
 if 'averages[16]' not in s[start:end]:raise SystemExit('unknown atlas layout')
 s=s[:start]+lookup+s[end:]
 # Aerial rock/grass macro and real eroded vertical cliff mapped in metres;
 # now steep slopes use the photographed vertical texture, not a stretched
 # overhead ground tile or a uniformly grey color.
 s=sub_once(s,'vec3 stone=worldScan(landCross*q*.185+phase,9);','''vec3 stone=worldScan(landCross*q*.185+phase,9);
vec2 phGroundUV=landCross*q*.062+phase*.41;
vec4 phGround=worldScan4(phGroundUV,18);
vec2 phFace=vec2(dot(q,vec2(.859,.512)),P.z)*vec2(.040,.056)+phase*.34;
vec4 phCliff=worldScan4(phFace,16);
float phSteep=smoothstep(.31,.83,slope),phGeo=clamp(.20+.62*phSteep+.16*stony,0.,.96);
vec3 cliffNeutral=vec3(landLuma(phCliff.rgb))*vec3(.99,1.015,1.035);
vec3 cliffColour=mix(cliffNeutral,phCliff.rgb,clamp(canyon/max(.01,arid),0.,1.));
cliffColour*=.95+.12*(phCliff.a-.60);
stone=mix(stone,cliffColour,phGeo*.82);''')
 # Existing face scan only remains a restrained fine detail, not replacement.
 s=sub_once(s,'stone=mix(stone,faceStone,smoothstep(.40,.94,slope));','stone=mix(stone,faceStone,smoothstep(.40,.94,slope)*.19);')
 s=sub_once(s,'vec3 turf=mix(grass,humus,duff*(.38+.54*forest));','''vec3 turf=mix(grass,humus,duff*(.38+.54*forest));
 // True aerial rocky terrain colours and AO separate tiny exposed mineral
 // patches from moss/fescue at a larger, non-repeating terrain scale.
 float grassField=clamp(.30+.27*landPatch+.20*stony-.32*forest,.12,.68);
 vec3 fieldScan=phGround.rgb*vec3(.98,1.02,.96);
 turf=mix(turf,fieldScan,grassField*(.74+.26*phGround.a));''')
 s=sub_once(s,'rough+=temperate*clamp(.908-.075*barren-.094*wet*duff-.041*cavityG,.66,.95);','''vec4 phLandPack=worldScan4(phGroundUV,19);
 vec4 phWallPack=worldScan4(phFace,17);
 vec2 detailSl=mix(landTangentSlope(phLandPack.rgb)*.61,landTangentSlope(phWallPack.rgb)*.79,barren*phSteep);
 microSlope+=temperate*detailSl*(.22+.42*barren);
 float landScanRough=mix(phLandPack.g,phWallPack.g,barren*phSteep);
 rough+=temperate*clamp(mix(.908-.075*barren-.094*wet*duff-.041*cavityG,landScanRough,.46),.66,.96);''')
 s=sub_once(s,'cavity+=temperate*(.91+.09*organicG.g);','cavity+=temperate*(.91+.09*organicG.g)*mix(.88+.12*phGround.a,.82+.18*phCliff.a,barren*phSteep);')
 # Sand scan kept at ground scale (3.7m), but procedural dunes still dominate
 # broad relief and retain regional warm hue.
 s=sub_once(s,'vec3 earth=mix(ochre,reg*vec3(1.11,1.01,.91),.56);','''vec2 phSandUV=landCross*q*.27+phase*.38;
 vec4 phSand=worldScan4(phSandUV,20);
 vec4 phSandPack=worldScan4(phSandUV,21);
 sand=mix(sand,phSand.rgb*vec3(1.09,.96,.81),.63);
 sand*=.88+.12*phSand.a;
 vec3 earth=mix(ochre,reg*vec3(1.11,1.01,.91),.56);''')
 s=sub_once(s,'earth=mix(earth,beds,canyonShare*(.16+.83*escarp));','''vec3 erodedBed=phCliff.rgb*vec3(1.12,.96,.82)*(.83+.17*phCliff.a);
 beds=mix(beds,erodedBed,.68*phSteep+.20);
 earth=mix(earth,beds,canyonShare*(.16+.83*escarp));''')
 s=sub_once(s,'rough+=arid*clamp(.869+.058*dune-.125*hardSurface-.12*(rockG.g-.50),.66,.96);','''vec4 phCliffPack=worldScan4(phFace,17);
 float cliffCover=clamp(canyonShare*escarp*phSteep,0.,1.);
 microSlope+=arid*mix(landTangentSlope(phSandPack.rgb)*.65,landTangentSlope(phCliffPack.rgb)*.85,cliffCover)*(.28+.40*dune+.44*cliffCover);
 float aridScanRough=mix(phSandPack.g,phCliffPack.g,cliffCover);
 rough+=arid*clamp(mix(.869+.058*dune-.125*hardSurface-.12*(rockG.g-.50),aridScanRough,.55),.66,.98);''')
 s=sub_once(s,'cavity+=arid*(.89+.16*mix(sandG,rockG.g,hardSurface));','cavity+=arid*(.89+.16*mix(sandG,rockG.g,hardSurface))*mix(.91+.09*phSand.a,.82+.18*phCliff.a,cliffCover);')
 # Clean undisturbed photo snow replaces tire/path-like macro dark flecks,
 # preserving high wind-swept blue ice and exposed grey rock masks.
 s=sub_once(s,'vec3 powder=mix(vec3(.682,.757,.829),vec3(.926,.956,.985),clamp(.42+.64*(snowL-.61)+.49*settle+.13*(flute-.5),0.,1.));','''vec2 phSnowUV=landTurn*q*.23+phase*.41;
 vec4 phSnow=worldScan4(phSnowUV,22);
 vec4 phSnowPack=worldScan4(phSnowUV,23);
 vec3 powder=mix(vec3(.682,.757,.829),vec3(.926,.956,.985),clamp(.42+.64*(snowL-.61)+.49*settle+.13*(flute-.5),0.,1.));
 float photoSnow=landLuma(phSnow.rgb);
 powder*=clamp(.95+.60*(photoSnow-.64),.76,1.07);''')
 s=sub_once(s,'rough+=snow*clamp(.886-.16*windward-.37*hard-.065*rock,.32,.93);','''microSlope+=snow*landTangentSlope(phSnowPack.rgb)*(.25+.26*settle)*(1.-.66*rock);
 rough+=snow*clamp(mix(.886-.16*windward-.37*hard-.065*rock,phSnowPack.g,.40*(1.-hard)),.32,.96);''')
 s=sub_once(s,'cavity+=snow*(.94+.085*snowPack.g);','cavity+=snow*(.94+.085*snowPack.g)*(.91+.09*phSnow.a);')
 s=s.replace('openworld/world-surfaces-v62.webp','openworld/world-surfaces-cc0-v63.webp')
 path.write_text(s);print('installed original Poly Haven terrain scans',path)
