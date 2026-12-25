#!/usr/bin/env python3
"""Install bounded geology after global ecology, before WorldProps placement.
Must rerun geometry worker installer after final bundle integration."""
from pathlib import Path
import sys
mod=Path(__file__).with_name('geology-v65.js').read_text()
for f in sys.argv[1:]:
 p=Path(f);s=p.read_text()
 if 'WORLD_GEOLOGY_V65' in s:continue
 # Source render.js and actual bundle both expose exact same feature seam.
 insert='function colliders(world,x,z,radius=8){'
 assert s.count(insert)==1
 # Embed module before WorldRender UMD, not inside its factory, so global
 # runtime and isolated CommonJS tests share the same behavior.
 anchor='(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;root.WorldRender=api;})(globalThis,()=>{'
 assert s.count(anchor)==1
 s=s.replace(anchor,mod+'\n'+anchor,1)
 anchor=' if(!options.far&&globalThis.WorldProps)for(const v of globalThis.WorldProps.candidates'
 assert s.count(anchor)==1
 s=s.replace(anchor,' if(!options.far&&globalThis.WorldGeologyV65)for(const v of globalThis.WorldGeologyV65.candidates(world,ix,iz,assets,out,houses(world).houses,(w,x,z)=>driveHeight(w,x,z)))out.push(v);\n'+anchor,1)
 anchor="else if(el.kind==='house'||el.asset==='desert_sandstone_tower')proxyAsset(o,assets[el.asset],el);"
 assert s.count(anchor)==1
 s=s.replace(anchor,"else if(full&&el.geology&&globalThis.WorldGeologyV65){for(const v of globalThis.WorldGeologyV65.proxy(assets[el.asset],el))o.push(v);}"+anchor,1)
 p.write_text(s);print('installed geology',p)
