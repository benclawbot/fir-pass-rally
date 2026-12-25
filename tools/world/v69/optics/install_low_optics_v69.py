"""Private V69 Low renderer optical budgets. Invoke on V68-derived dist/rally.js.
This does NOT set a profile, resolution, geometry/LOD, camera, or UI. It only
reads the parent's fixed GraphicsSettings.level()===0. Other profiles stay
on original complete V68 optics. Rebuild hashed entrypoint in release pipeline.
"""
import argparse, pathlib
p=argparse.ArgumentParser();p.add_argument('target',type=pathlib.Path);p.add_argument('--shaders-only',action='store_true');a=p.parse_args()
target=a.target/'dist/rally.js' if a.target.is_dir() else a.target;s=target.read_text()
assert 'const RallyLowOpticsV69=' not in s,'Low optics installed already'
def replace(old,new):
 global s
 assert s.count(old)==1,(old[:130],s.count(old))
 s=s.replace(old,new,1)
module=(pathlib.Path(__file__).parent/'low_optics_v69.cjs').read_text()
module=module.replace("if(typeof module!=='undefined'&&module.exports)module.exports=RallyLowOpticsV69;","")
replace('function Hs(r,e){',module+'\nfunction Hs(r,e){const lowOptics=globalThis.GraphicsSettings?.level?.()===0;')
replace('E=rallyLensAA(x,rallyHdrShader(x,E,hdr));','E=rallyLensAA(x,rallyHdrShader(x,E,hdr));if(lowOptics)E=RallyLowOpticsV69.shade(x,E);')
if not a.shaders_only:
 # Reduce expensive secondary capture resolutions (not main scene geometry,
 # profile resolution, or source textures); a real complete reflection remains.
 replace('We=s?96:o?128:192,wing=Math.min(We,160);','We=lowOptics?96:s?96:o?128:192,wing=Math.min(We,160);')
 replace('Nn=Ge("frameTex",!0,!0)','Nn=Ge("frameTex",!0,!lowOptics)')
 replace('function ht(){resolve();$e(x),t.generateMipmap(U)}','function ht(){resolve();if(lowOptics&&x==="frameTex")return;$e(x),t.generateMipmap(U)}')
 replace('const full=s?1830:o?2448:3360,rainW=Math.min(full,Math.max(1280,Math.ceil(ot*2.15/16)*16));',
         'const full=lowOptics?960:s?1830:o?2448:3360,rainW=Math.min(full,Math.max(lowOptics?640:1280,Math.ceil(ot*(lowOptics?1.:2.15)/16)*16));')
 replace('const rw=Math.max(256,Math.min(l?640:1024,Math.floor(renderW*(l?.48:.62))));Qe.resize(rw,Math.max(144,Math.round(rw*renderH/renderW)));',
         'const rw=lowOptics?Math.max(192,Math.min(384,Math.floor(renderW*.35))):Math.max(256,Math.min(l?640:1024,Math.floor(renderW*(l?.48:.62))));Qe.resize(rw,Math.max(lowOptics?96:144,Math.round(rw*renderH/renderW)));')
 replace('if(cachedCabinEye&&Math.hypot(...eye.map((v,i)=>v-cachedCabinEye[i]))<.045)return;',
         'if(cachedCabinEye&&Math.hypot(...eye.map((v,i)=>v-cachedCabinEye[i]))<(lowOptics?.090:.045))return;')
 # Keep real stationary solar and car-only shadow maps with lower target
 # pixel budgets. Receiver PCF remains hardware-bilinear.
 replace("const k=stage?.typ||'fir',axis=climates[k][0],size=small?1024:2048;",
         "const k=stage?.typ||'fir',axis=climates[k][0],low=globalThis.GraphicsSettings?.level?.()===0,size=low?(small?768:1024):small?1024:2048;")
 replace('dot(dir,lastSun)<.99998629','dot(dir,lastSun)<(low?.99995000:.99998629)')
 replace('eye[2]-center[2])<14)return;','eye[2]-center[2])<(low?20:14))return;')
 # Keep original car-only caster resolution: lower map introduced hood
 # shadow speckling in the roof-view comparison.
 # Keep coherent six-face probes (one face/frame when active), just less
 # frequent Low-origin and weather refresh. Camera cuts remain immediate.
 replace('return dt<0||travel>Math.min(1.32,.72+v*.034)||weatherMoved(x.weather,last.weather)||',
         'const low=globalThis.GraphicsSettings?.level?.()===0;return dt<0||travel>(low?Math.min(2.64,1.25+v*.065):Math.min(1.32,.72+v*.034))||(!low||dt>.22)&&weatherMoved(x.weather,last.weather)||')
 replace('&&dt>.44;', '&&dt>(low?.85:.44);')
 replace('const moveLimit=(small?1.65:1.15)+Math.min(1.65,distance*.008);','const low=globalThis.GraphicsSettings?.level?.()===0;const moveLimit=((small?1.65:1.15)+Math.min(1.65,distance*.008))*(low?1.35:1);')
 replace('const emergency=angle>.032||travel>moveLimit*1.65;','const emergency=angle>(low?.044:.032)||travel>moveLimit*1.65;')
 replace('const moved=travel>moveLimit||angle>.012;','const moved=travel>moveLimit||angle>(low?.020:.012);')
 replace('if(dt<(small?.070:.046))return false;','if(dt<(low?.120:small?.070:.046))return false;')
 replace('moved||weatherMoved(f.weather,c.frame.weather)||','moved||(!low||dt>.16)&&weatherMoved(f.weather,c.frame.weather)||')
 replace('((f.weather?.rain||0)>.15&&(dt>.22));','((f.weather?.rain||0)>.15&&(dt>(low?.40:.22)));')
target.write_text(s)
print('Private Low optics installed:',target,'shaders-only' if a.shaders_only else 'shaders + optical target sizes/cadence')
