#!/usr/bin/env python3
"""Usage: python install_windscreen_flow.py <candidate-rally.js>.
Keep existing local pane, wiper contacts, crack shader, single instanced drop
atlas and budget. This is render-only water; no chassis or weather physics.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def refine(s):
 # Final transparent slow-runoff and side-window refinement. Recognize the
 # exact earlier staged version so integration can update without a rebuild.
 rules=[
  ('a=.00102+.0031*s*s+.00012*this.rand();','a=(.00102+.0031*s*s+.00012*this.rand())*(t?1.22:1.06);'),
  ('(a.trail?2.1+En(4.5,u*17):0)','(a.trail?3.0+En(4.5,u*17):0)'),
  ('vec3 env=texture(outsideTex,center-vec2(.042,.092)*nn-vec2(.0,.007)).rgb;',
   'float parkedFlow=1.-smoothstep(3.,19.,abs(eye.w));\n  vec3 env=texture(outsideTex,center-vec2(.042,.092)*(1.+.22*parkedFlow)*nn-vec2(.0,.007)).rgb;'),
  ('wet+=vec3(.36,.41,.45)*shine*lip;','wet+=vec3(.36,.41,.45)*shine*lip*(1.+.20*parkedFlow+.17*(side?1.:0.));'),
  ('wet-=vec3(.154)*smoothstep(.173,.61,nn.y);','wet-=vec3(.180)*smoothstep(.173,.61,nn.y);'),
  ('c=mix(c,wet,.90*amount);','c=mix(c,wet,(side?.95:.90)*amount);'),
 ]
 # Scope the rim/water changes to the original Windscreen shader.
 a=s.index('var Bs=`');b=s.index('var zs=',a)
 before,pane,after=s[:a],s[a:b],s[b:]
 for index,(old,new) in enumerate(rules):
  text=s if index<2 else pane
  if text.count(new)==1:continue
  if text.count(old)!=1:raise ValueError('Unexpected slow-runoff refinement anchor: '+old[:80])
  if index<2:
   s=s.replace(old,new,1);a=s.index('var Bs=`');b=s.index('var zs=',a);before,pane,after=s[:a],s[a:b],s[b:]
  else:pane=pane.replace(old,new,1)
 return before+pane+after
if '/* RALLY_GLASS_RUNOFF_V78 */' in s:
 p.write_text(refine(s));print('Windscreen runoff current');sys.exit()
def edit(a,b):
 global s
 n=s.count(a)
 if n!=1:raise ValueError(f'Expected 1 anchor ({n}): {a[:130]}')
 s=s.replace(a,b,1)
# Use body-local signed velocity and yaw rate, not a camera gesture or a
# steering-wheel angle pretending to represent actual direction of motion.
edit('else It.cabinDamage=RallyDamagePrototype.state(this);if(roof)roofCameraFrame(It,this,e);',
'''else {It.cabinDamage=RallyDamagePrototype.state(this);
 It.glassMotion={forward:this.vel,side:this.side,yawRate:this.slip,roll:this.roll,steer:this.steer};
 }if(roof)roofCameraFrame(It,this,e);''')
edit('At.advance(x.t,x.vel,x.drive[2]);','At.advance(x.t,x.vel,x.drive[2],x.glassMotion);')
# Particle field retains original grid and wiper timing, but slightly larger
# initial droplets and longer wet tails give visibility without more beads.
edit('Tn=class{constructor(worldWeather=!1)', 'Tn=/* RALLY_GLASS_RUNOFF_V78 */class{constructor(worldWeather=!1)')
edit('life:s?.24+l*.29:1.71+l*7.6','life:s?.31+l*.43:1.71+l*7.6')
edit('a=69e-5+.002565*s*s+97e-6*this.rand();','a=.00102+.0031*s*s+.00012*this.rand();')
edit('reset(e=0){this.seed=83952,this.beads=[]','reset(e=0,motion=null){this.seed=83952,this.beads=[]')
edit('t<(this.worldWeather?0:6300);t++)this.fall(!0);for(let t=0;t<Math.ceil(rallyWiperPeriod/Ti);t++)this.update(Ti,e,0);','t<(this.worldWeather?Math.round(2700*this.intensity):4700);t++)this.fall(!0);for(let t=0;t<Math.ceil(rallyWiperPeriod/Ti);t++)this.update(Ti,e,0,motion);')
edit('update(e,t,n){this.t+=e;','update(e,t,n,motion=null){this.t+=e;')
edit('let i=nt(this.t),s=this.prev,l=wn(t/36,0,1.56),c=l*l;for(this.credit+=(e*(1074+1637*l)*(.86+.16*Fe(this.t*1.86)+.084*Fe(this.t*5.71)))*this.intensity;',
'''let i=nt(this.t),s=this.prev;
 const forward=Number.isFinite(motion?.forward)?motion.forward:t,side=Number.isFinite(motion?.side)?motion.side:0,
 yawRate=Number.isFinite(motion?.yawRate)?motion.yawRate:0,roll=Number.isFinite(motion?.roll)?motion.roll:0;
 const speed=wn(Math.hypot(forward,side)/36,0,1.70);
 let l=wn(Math.max(0,forward)/36,0,1.56),c=l*l;
 // Actual relative airflow and turning inertia. At rest larger beads run
 // down the glass; forward wind reverses that flow at speed. Reversing
 // does not falsely produce the same forward-wind upward runoff.
 const cross=wn(-side*.043-yawRate*.105-.027*n*speed+.11*Fe(roll),-.62,.62);
 for(this.credit+=(e*(820+1280*speed)*(.86+.16*Fe(this.t*1.86)+.084*Fe(this.t*5.71)))*this.intensity;''')
edit('let _=wn((m.r-m.slip+49e-5*c)*1410,0,1),y=wn(.424*(m.r-.0024)*1e3,0,1);','let _=wn((m.r-m.slip+.00074*c)*1410,0,1),y=wn(.424*(m.r-.0024)*1e3,0,1);')
edit('let b=m.side?-.354*c:(m.x*.163-n*.092)*c,S=.029*Fe(m.age*6+m.key*27+m.y*32)+.013*Fe(m.age*17+m.y*115);',
'''let b=m.side?-.330*c+cross*.30:m.x*.185*c+cross,
 S=.023*Fe(m.age*6+m.key*27+m.y*32)+.010*Fe(m.age*17+m.y*115);''')
edit('_*((m.side?.01:.361)*c-.045-y*.19+.015*St(m.age*4+m.key*25))','_*((m.side?.015:.403)*c-.062-y*.205+.012*St(m.age*4+m.key*25))')
edit('_>.13&&this.rand()<.2+.56*_&&this.add(m.x,m.y,m.r*(.21+.28*this.rand()),m.side,!0,m.dx*.34,m.dy*.34),','_>.22&&this.rand()<.045+.23*_&&this.add(m.x,m.y,m.r*(.34+.24*this.rand()),m.side,!0,m.dx*.48,m.dy*.48),')
edit('m.r-=e*(43e-6+369e-6*_)','m.r-=e*(49e-6+409e-6*_)')
# Film remnants advect slowly, rather than accumulating stationary dots.
edit('m.side&&m.x<.85)continue}if(!m.side){let b=As(m.x*m.x+m.y*m.y),S=Sl(m.x,m.y);if(rallyWiperContacts(b,S,m.r,s,i)){',
'''m.side&&m.x<.85)continue}else{
 m.x+=m.dx*e*.27;m.y+=m.dy*e*.27;
 if(m.y<-.018||m.y>.778||m.x<-.844||!m.side&&m.x>.768||m.side&&m.x<.85)continue;
 }if(!m.side){let b=As(m.x*m.x+m.y*m.y),S=Sl(m.x,m.y);
 // A moving rivulet may touch the existing rubber even if its nucleus
 // is just beyond it; conservative swept water envelope, not blade reach.
 const touchRadius=m.r*(1+Math.min(1.35,Math.abs(m.dy)*2.6+Math.abs(m.dx)*1.1));
 if(rallyWiperContacts(b,S,touchRadius,s,i)){''')
edit('D.r=En(.0054,Math.cbrt(q+$))','D.r=En(.0063,Math.cbrt(q+$))')
edit('advance(e,t,n){for((e<this.t-1e-5||e-this.t>2.2||this.first===void 0)&&(this.reset(t),this.first=!0,e>2.2&&(this.t=e-.8,this.prev=nt(this.t)));this.t+Ti<=e+1e-6;)this.update(Ti,t,n);',
'''advance(e,t,n,motion=null){for((e<this.t-1e-5||e-this.t>2.2||this.first===void 0)&&(this.reset(t,motion),this.first=!0,e>2.2&&(this.t=e-.8,this.prev=nt(this.t)));this.t+Ti<=e+1e-6;)this.update(Ti,t,n,motion);''')
edit('i[s++]=a.r*(.926+.47*l)*(.83+.17*o),i[s++]=1+.21*a.key+En(2.66,u*5)+(a.trail?.58:0),i[s++]=f?c/u:Fe(a.key*12),i[s++]=f?h/u:St(a.key*12),i[s++]=o*(a.trail?.346:.845+.155*a.key),i[s++]=a.key+l*1.4}',
'''i[s++]=a.r*(.958+.32*l)*(.83+.17*o),i[s++]=1+.21*a.key+En(4.8,u*10.8)+(a.trail?2.1+En(4.5,u*17):0),i[s++]=f?c/u:Fe(a.key*12),i[s++]=f?h/u:St(a.key*12),i[s++]=o*(a.trail?.48:.83+.17*a.key),i[s++]=a.trail?-(.11+a.key):a.key+l*1.4}''')
# Existing instanced drop atlas only: negative key identifies residual film,
# tapered toward its upstream end. No new attribute, texture or draw pass.
edit('float f=motion.w*31.;\n q.x+=q.y*(.082*sin(f)+.095*cos(5.1*q.y+f));\n q.x*=1.-.142*q.y;',
'''float f=abs(motion.w)*31.;
 q.x+=q.y*(.082*sin(f)+.095*cos(5.1*q.y+f));
 if(motion.w<0.)q.x/=mix(.38,.84,smoothstep(-.92,.62,q.y));
 q.x*=1.-.142*q.y;''')
# Keep all existing shader injection anchors (dry stages, dynamic weather and
# cracks/wiper masks). Strong refraction with bounded transparent caustics
# instead of high-energy little white circular highlights.
edit('float shine=sat(.687+.462*lighting.x);','float shine=sat(.34+.36*lighting.x+.24*dot(env,vec3(.213,.715,.072)));')
edit('vec3 wet=env*(.522+.26*bead.b)+.123*caustic;\n  wet+=vec3(.86,.884,.906)*shine*lip;\n  wet+=vec3(.273,.28,.281)*max(0.,.21-nn.y);\n  wet-=vec3(.186)*smoothstep(.173,.61,nn.y);\n  c=mix(c,wet,.838*amount);',
'''vec3 wet=env*(.64+.25*bead.b)+.106*caustic;
  wet+=vec3(.36,.41,.45)*shine*lip;
  wet+=vec3(.145,.167,.180)*max(0.,.21-nn.y)*shine;
  wet-=vec3(.154)*smoothstep(.173,.61,nn.y);
  c=mix(c,wet,.90*amount);''')
p.write_text(refine(s)); print('Installed windscreen runoff:',p)
