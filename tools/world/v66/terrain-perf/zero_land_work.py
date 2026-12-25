"""Conservative zero-weight world material work elimination; no WRC edits."""
from pathlib import Path
import argparse,json
def patch(s):
 def swap(a,b):
  nonlocal s
  assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b,1)
 if 'TERRAIN_ZERO_WEIGHT_V67' in s:return s
 swap('vec4 worldScan4(vec2 p,int tile){','// TERRAIN_ZERO_WEIGHT_V67\nvec4 worldScan4Grad(vec2 p,int tile,vec2 gx,vec2 gy){')
 swap('vec2 gx=dFdx(p),gy=dFdy(p);float f=max(length(gx),length(gy)),k=min(1.,.015/max(.001,f));','float f=max(length(gx),length(gy)),k=min(1.,.015/max(.001,f));')
 swap('vec3 worldScan(vec2 p,int tile){return worldScan4(p,tile).rgb;}','vec4 worldScan4(vec2 p,int tile){return worldScan4Grad(p,tile,dFdx(p),dFdy(p));}\nvec3 worldScan(vec2 p,int tile){return worldScan4(p,tile).rgb;}')
 # Never evaluate a filtered noise octave when its exact blend is one.
 swap('float local=worldNoise(landCross*q*.195+warp*1.3-19.6);\n local=mix(local,.5,smoothstep(.64,3.8,footprint));','float localMix=smoothstep(.64,3.8,footprint);\n float local=localMix>=1.?.5:mix(worldNoise(landCross*q*.195+warp*1.3-19.6),.5,localMix);')
 swap('float rip=worldNoise(wind*vec2(.052,.32)+vec2(.64*landPatch,-.37*hummock));\n rip=mix(rip,.5,smoothstep(.48,2.6,span));','float ripMix=smoothstep(.48,2.6,span);\n float rip=ripMix>=1.?.5:mix(worldNoise(wind*vec2(.052,.32)+vec2(.64*landPatch,-.37*hummock)),.5,ripMix);')
 swap('float flute=worldNoise(wind*vec2(.054,.247)+vec2(1.1*landPatch,.72*hummock));\n flute=mix(flute,.5,smoothstep(.64,3.2,span));','float fluteMix=smoothstep(.64,3.2,span);\n float flute=fluteMix>=1.?.5:mix(worldNoise(wind*vec2(.054,.247)+vec2(1.1*landPatch,.72*hummock)),.5,fluteMix);')
 # Gradient inputs remain defined before conditional fetches; leave existing
 # actual mix expressions and their weights untouched.
 swap('if(slope>.40){\n vec3 fineFace=worldScan4(closeFace,16).rgb;', 'vec2 cliffGradX=dFdx(closeFace),cliffGradY=dFdy(closeFace);\nif(slope>.40&&faceConfidence>0.&&cliffNear>0.){\n vec3 fineFace=worldScan4Grad(closeFace,16,cliffGradX,cliffGradY).rgb;')
 swap('vec4 phWallPack=worldScan4(closeFace,17);','vec4 phWallPack=vec4(.5);\n if(barren*phSteep*faceConfidence>0.)phWallPack=worldScan4Grad(closeFace,17,cliffGradX,cliffGradY);')
 swap('vec4 phCliffPack=worldScan4(closeFace,17);\n float cliffCover=clamp(canyonShare*escarp*phSteep*faceConfidence,0.,1.);','float cliffCover=clamp(canyonShare*escarp*phSteep*faceConfidence,0.,1.);\n vec4 phCliffPack=vec4(.5);if(cliffCover>0.)phCliffPack=worldScan4Grad(closeFace,17,cliffGradX,cliffGradY);')
 return s
if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('input');a.add_argument('output');v=a.parse_args()
 p=Path(v.input);s=p.read_text()
 if p.suffix=='.json':
  j=json.loads(s);n=0
  for c in j['commands']:
   if c[0]=='shaderSource' and 'V66_GROUND_SCAN_FACIES' in c[2]:
    c[2]=patch(c[2]);n+=1
  assert n==1
  s=json.dumps(j,separators=(',',':'))
 else:s=patch(s)
 Path(v.output).write_text(s)
