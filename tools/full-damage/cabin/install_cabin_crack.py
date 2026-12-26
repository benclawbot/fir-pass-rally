#!/usr/bin/env python3
"""Usage: python install_cabin_crack.py /path/to/candidate-rally.js
This is cosmetic stress fracture from severe region damage, NOT proof of
direct windshield contact. The original windshield ray/plane and the
existing opaque cockpit geometry depth writes remain the visibility contract.
"""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
p=Path(sys.argv[1]);s=p.read_text()
if '/* RALLY_GENUINE_PANE_CRACK_V3:' in s:
 # Support the exact privately staged first-generation GLSL without
 # re-patching frame data or duplicating an already installed uniform.
 for filename in ('glass-fragment','glass-application'):
  new=(here/(filename+'.glsl')).read_text()
  if s.count(new)==1:continue
  prior=list(dict.fromkeys((here/(filename+'-'+v+'.glsl')).read_text() for v in ('v1','v2','v3')))
  matches=[old for old in prior if s.count(old)==1]
  if len(matches)!=1:raise ValueError('Unexpected existing cabin crack shader: '+filename)
  s=s.replace(matches[0],new,1)
 p.write_text(s)
 print('Cabin crack shader current');sys.exit()
def edit(a,b):
 global s
 if s.count(a)!=1: raise ValueError(f'Unexpected anchor ({s.count(a)}): {a[:120]}')
 s=s.replace(a,b,1)
# Attach actual per-car/replay state to the interior frame, without changing
# any chassis fields, chase/roof logic, geometry, camera or existing occlusion.
edit('if(chase)RallyStage.chaseFrame(It,this,e,feedback);if(roof)roofCameraFrame(It,this,e);',
     'if(chase)RallyStage.chaseFrame(It,this,e,feedback);else It.cabinDamage=RallyDamagePrototype.state(this);if(roof)roofCameraFrame(It,this,e);')
edit('var Bs=`#version 300 es', (here/'glass-damage.js').read_text()+'\nvar Bs=`#version 300 es')
edit('uniform vec4 info,eye,localEye,drive,lighting;', 'uniform vec4 info,eye,localEye,drive,lighting,rwGlassCrack;')
edit('vec3 windRadiance(sampler2D source,vec2 p){return texture(source,p).rgb;}',
     'vec3 windRadiance(sampler2D source,vec2 p){return texture(source,p).rgb;}\n'+(here/'glass-fragment.glsl').read_text())
edit(' // Shutter integration of the moving 3D wiper and telescoping link.',
     (here/'glass-application.glsl').read_text()+' // Shutter integration of the moving 3D wiper and telescoping link.')
edit('t.useProgram(_.p);M(_.u.vp,x.view);','t.useProgram(_.p);if(_.u.rwGlassCrack)t.uniform4fv(_.u.rwGlassCrack,RallyCabinGlassDamage.uniforms(x.vehicle?.damage??x.cabinDamage));M(_.u.vp,x.view);')
# Only write after every expected anchor was verified.
p.write_text(s)
print('Installed cabin windshield damage on',p)
