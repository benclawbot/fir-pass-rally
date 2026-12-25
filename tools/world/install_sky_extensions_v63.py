"""Optional world-only sunset/blue-hour and night extension. Run after installing
lighting_v63.py, before publishing a bundle, and ship the generated five-page atlas.
Reuses the existing sampler. Unchanged WRC presets and daytime code path.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def rep(a,b,n=1):
 global s
 if s.count(a)!=n:raise ValueError('unexpected sky extension anchor '+str(s.count(a))+': '+a[:85])
 s=s.replace(a,b,n)
if '/* QWANTANI_SKIES_V63 */' in s:raise SystemExit('already installed')
rep("const atlas='openworld/world-skylight-three-v63.png';","/* QWANTANI_SKIES_V63 */ const atlas='openworld/world-skylight-five-v63.png';")
rep('(w.elapsed*.00000308)%1,0,0);','(w.elapsed*.00000308)%1,(w.elapsed/3600)%1,0);')
rep('v/3.','v/5.')
rep('(v+1.)/3.','(v+1.)/5.',2)
rep('(v+2.)/3.','(v+2.)/5.')
rep('   vec3 L=night;', '''   // Qwantani pure-sky long exposure, absolutely re-exposed for the eye in a
   // moving car. Log decoding retains the actual Milky Way instead of hash stars.
   if(up && d<.93){
     vec3 nc=textureLod(skyMap,vec2(az+.18+worldSkyDrift.z,(v+4.)/5.),0.).rgb;
     vec3 rawNight=(exp2(nc*8.)-1.)*.25;
     float weatherOcclusion=1.-smoothstep(.24,.93,worldWeather.x);
     vec3 darkSky=rawNight*vec3(.00314,.00365,.00468);
     night=mix(night*.76,darkSky,weatherOcclusion*(1.-smoothstep(.55,.93,d)));
   }
   vec3 L=night;''')
rep('     // Same moving directional source for the sky, the car and the shadow', '''     // Night and sunset are photographs of the sky only, never pasted terrain.
     // Rotate the sunset's warm lobe to the actual simulated sun. The offline
     // plate has no second solar disk; the single analytical disk below remains.
     float amber=tw*(1.-.86*cover);
     if(amber>.001){
       float sunAz=atan(worldSun.y,worldSun.x)*.159154943;
       float align=.110-asin(clamp(worldSun.z,-.8,.8));
       float ee=clamp(elev+clamp(align,-.12,.16)*pow(1.-h,2.)*pow(mu,3.),.001,1.566);
       float av=clamp(1.-ee*.636619772,.00196,.99804);
       vec3 ph=textureLod(skyMap,vec2(az-sunAz+.6001,(av+3.)/5.),0.).rgb;
       vec3 warm=ph*ph*6.*(1.-storm);
       dayL=mix(dayL,warm,amber*.88);
     }
     // Same moving directional source for the sky, the car and the shadow''')
rep('     float star=pow(rwHash(floor(r*770.)),120.);\n','')
rep('     L+=vec3(.046,.055,.073)*star*show;\n','')
p.write_text(s);print('Pure-sky twilight / night installed:',p)
