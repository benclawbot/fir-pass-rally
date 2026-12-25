#!/usr/bin/env python3
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(old,new):
 global s
 assert s.count(old)==1,(old[:90],s.count(old));s=s.replace(old,new,1)
assert 'const RallyFPSIndicator=' not in s
one('const RallyPerfV64=(()=>{',(Path(__file__).with_name('fps_indicator.js').read_text()+'\nconst RallyPerfV64=(()=>{'))
# In active gameplay update only after Et.paint really drew. Calls in menus hide
# but don't count a frame, and paused replays also hide the indicator.
one('if(rallyReplay){\n  Tt=r;stopRoad();','if(rallyReplay){\n  if(!rallyReplay.playing)RallyFPSIndicator.hide();Tt=r;stopRoad();')
one('Et.paint(frame);Xt=false;ee.update(replay.state,!replay.playing);','Et.paint(frame);RallyFPSIndicator.tick(r,replay.playing);Xt=false;ee.update(replay.state,!replay.playing);')
one('pollChaseCamera(Oe,t,r);T.chaseSettings=cameraTunings.chase;T.interiorSettings=cameraTunings;if(Tt=r,','if(Se||T.done||T.demo||V("garage").open)RallyFPSIndicator.hide();pollChaseCamera(Oe,t,r);T.chaseSettings=cameraTunings.chase;T.interiorSettings=cameraTunings;if(Tt=r,')
one('Et.paint(n),Xt=!1,ee.update(T,Se||T.done||T.demo),','Et.paint(n),RallyFPSIndicator.tick(r,!Se&&!T.done&&!T.demo&&!V("garage").open),Xt=!1,ee.update(T,Se||T.done||T.demo),')
p.write_text(s)
