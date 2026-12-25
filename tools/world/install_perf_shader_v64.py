"""Skip work which contributes exactly zero in V63's existing material fades.
No changes to shader detail, numerical thresholds, normal/roughness, sky, or resolution.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
if '/* PERF_ZERO_WEIGHT_V64 */' in s:raise SystemExit('already installed')
def rep(old,new):
 global s
 assert s.count(old)==1,(old[:100],s.count(old))
 s=s.replace(old,new,1)
# Explicit gradients are calculated before branches. Fully faded texels already
# return the same constant; skip the expensive anisotropic texture sample.
rep('return mix(textureGrad(roadScan,q,gx*span*k,gy*span*k),averages[tile],smoothstep(.025,.17,f));','/* PERF_ZERO_WEIGHT_V64 */ if(f>=.17)return averages[tile];return mix(textureGrad(roadScan,q,gx*span*k,gy*span*k),averages[tile],smoothstep(.025,.17,f));')
# Keep the already-good timed WRC shaders byte-identical. House fetch skip only on World.
anchor='if(worldMode)E=RallyWorldOptics.shade(x,E);'
old='return mix(textureGrad(houseScan,coord,gx*span,gy*span),vec4(.5,.5,.5,tile<6?1.:.84),farFade);'
new='if(farFade>=1.)return vec4(.5,.5,.5,tile<6?1.:.84);'+old
rep(anchor, 'if(worldMode&&E.includes('+repr(old)+'))E=E.replace('+repr(old)+','+repr(new)+');'+anchor)
# Retain operations and accumulation order of every nonzero spectral term.
rep('const mat2 r=mat2(.832,.555,-.555,.832),s=mat2(.321,.947,-.947,.321);','if(footprint>=4.5)return vec2(0.);const mat2 r=mat2(.832,.555,-.555,.832),s=mat2(.321,.947,-.947,.321);')
for old,new in [
('vec2 b=lakeGrad(v*vec2(.233,.397)+vec2(-t*.062,t*.041))*vec2(.233,.397);','vec2 b=vec2(0.);if(footprint<1.05)b=lakeGrad(v*vec2(.233,.397)+vec2(-t*.062,t*.041))*vec2(.233,.397);'),
('vec2 c=lakeGrad(p*vec2(.92,1.67)+vec2(t*.113,t*.071))*vec2(.92,1.67);','vec2 c=vec2(0.);if(footprint<.29)c=lakeGrad(p*vec2(.92,1.67)+vec2(t*.113,t*.071))*vec2(.92,1.67);'),
('vec2 d=lakeGrad(v*vec2(3.1,5.4)+vec2(-t*.21,t*.15))*vec2(3.1,5.4);','vec2 d=vec2(0.);if(footprint<.082)d=lakeGrad(v*vec2(3.1,5.4)+vec2(-t*.21,t*.15))*vec2(3.1,5.4);'),
('vec2 e=lakeGrad((r+s*.23)*q*vec2(9.1,12.3)+vec2(t*.31,-t*.24))*vec2(9.1,12.3);','vec2 e=vec2(0.);if(footprint<.027)e=lakeGrad((r+s*.23)*q*vec2(9.1,12.3)+vec2(t*.31,-t*.24))*vec2(9.1,12.3);')]:rep(old,new)
p.write_text(s);print('mathematical zero-weight shader optimization applied',p)
