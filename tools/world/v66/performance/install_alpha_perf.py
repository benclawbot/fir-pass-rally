#!/usr/bin/env python3
"""Exact invisible-coverage foliage culling, preserving sampler/UVs/LOD."""
from pathlib import Path
import sys,json
def rep(s,a,b):
 if s.count(a)!=1:raise ValueError('Expected unique anchor '+a[:120]+' count '+str(s.count(a)))
 return s.replace(a,b)
def vertex(s):
 if 'coverAlpha<=.03125' in s:return s
 if 'flat out int tuft;' not in s:return s
 s=rep(s," coverAlpha=4.*fract(bounds.w);",""" coverAlpha=4.*fract(bounds.w);
 // Every ordered 4x4 threshold is >=1/32. This instance has no covered
 // fragment at all, so do not rasterize its otherwise full rectangle.
 if(coverAlpha<=.03125){P=placement.xyz;C=vec3(0.);uv=vec2(0.);leafNormal=vec3(0.,0.,1.);tuft=0;crownRepeat=1.;profileFade=0.;gl_Position=vec4(2.,2.,2.,1.);return;}""")
 s=rep(s,"   profileFade=(1.-.73*smoothstep(.54,.99,elevated))*smoothstep(.045,.30,facing);","""   profileFade=(1.-.73*smoothstep(.54,.99,elevated))*smoothstep(.045,.30,facing);
   // All vertices on this profile compute the same facing. Its alpha
   // can never reach the original .32 cutoff, even with opaque texels.
   if(profileFade<.3199){P=placement.xyz;C=vec3(0.);uv=vec2(0.);gl_Position=vec4(2.,2.,2.,1.);return;}""")
 return s
def fragment(s):
 if 'edge*facing<.2449' in s:return s
 if 'flat in int tuft;' not in s:return s
 if 'if(m.a<(tuft==1?.217:tuft==2?.245:.32))discard;' not in s:raise ValueError('Forest edge alpha cutoffs changed; re-audit clipping thresholds')
 a='''   local=shape*crownRepeat;
  vec2 tile=floor(local),f=fract(local);'''
 b='''   local=shape*crownRepeat;
  // Evaluate original unwrapped gradients before the per-fragment
  // rejection. A normalized texture's maximum alpha is 1; an ellipse
  // envelope below .245 cannot survive the original alpha test.
  vec2 gx=dFdx(local)*.238,gy=dFdy(local)*.238;
  float edge=1.-smoothstep(.68,.99,length(shape*2.-1.));
  float facing=smoothstep(.055,.30,abs(dot(normalize(leafNormal),normalize(-ray))));
  if(edge*facing<.2449)discard;
  vec2 tile=floor(local),f=fract(local);'''
 s=rep(s,a,b)
 s=rep(s,'''  vec2 gx=dFdx(local)*.238,gy=dFdy(local)*.238;
  if(hash<.50)''','''  if(hash<.50)''')
 s=rep(s,'''  float edge=1.-smoothstep(.68,.99,length(shape*2.-1.));
  float facing=smoothstep(.055,.30,abs(dot(normalize(leafNormal),normalize(-ray))));
  m.a*=edge*facing;''','''  m.a*=edge*facing;''')
 return s
def trace(s):
 j=json.loads(s);n=0
 for c in j['commands']:
  if c[0]!='shaderSource':continue
  a=c[2];b=fragment(vertex(a))
  if b!=a:c[2]=b;n+=1
 assert n==2,n
 return json.dumps(j,separators=(',',':'))
for p in map(Path,sys.argv[1:]):
 s=p.read_text();n=trace(s) if p.suffix=='.json' else fragment(vertex(s))
 if n!=s:p.write_text(n);print('Updated',p)
