"""Apply after V63 base lighting. World-only D24 budget and physical direct-light
vehicle shadow. No pixel or material change to the approved WRC stages."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent;p=Path(sys.argv[1]);s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(str(s.count(a))+' '+a[:110])
 s=s.replace(a,b)
if 'const RallyWorldVehicleShadowV63=' in s: raise SystemExit('already installed')
mod=(here/'car_ground_shadow_v63.cjs').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldVehicleShadowV63;","")
rep('const RallyWorldLightingV63=',mod+'\nconst RallyWorldLightingV63=')
rep('src=RallyWorldLightingV63.shade(kind,src,replaceFn);','src=RallyWorldVehicleShadowV63.shade(kind,RallyWorldLightingV63.shade(kind,src,replaceFn));')
rep('axis=climates[k][0],res=small?256:512;','axis=climates[k][0],res=stage?.world?(small?384:768):(small?256:512);')
rep('const clip=new O().makeOrthographic(-3.48,3.48,3.48,-3.48,.1,14);','const clip=new O().makeOrthographic(-3.48,3.48,3.48,-3.48,.1,14);let shadowFar=14;')
rep('const aim=new O().lookAt(origin,center,new C(0,0,1)).setPosition(origin);','if(stage?.world&&x.weather){const far=Math.max(14,Math.min(38,8+2.10/Math.max(.065,source.z)));if(Math.abs(far-shadowFar)>.08){clip.makeOrthographic(-3.48,3.48,3.48,-3.48,.1,far);shadowFar=far;}}\n  const aim=new O().lookAt(origin,center,new C(0,0,1)).setPosition(origin);')
p.write_text(s);print('Physical World vehicle ground shadow installed:',p)
