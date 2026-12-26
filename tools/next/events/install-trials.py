#!/usr/bin/env python3
"""Opt-in, independent regional trial patch. Apply only to a later approved Rally World build."""
from pathlib import Path
import sys,os
base=Path(__file__).resolve().parent;target=Path(sys.argv[1]);s=target.read_text()
if '/* RALLY_REGIONAL_TRIALS_V1 */' in s:raise SystemExit('Regional events already present')
def sub(a,b):
 global s
 n=s.count(a)
 if n!=1:raise ValueError(f'{n} matches: {a[:133]}')
 s=s.replace(a,b,1)
anchor='const RallyWorld=(()=>{'
sub(anchor,(base/'trial-core.js').read_text()+'\n'+(base/'trial-ui.js').read_text()+'\n'+anchor)
sub('function reset(car,initial=true){if(Greenvale.active&&initial)Greenvale.reset();','function reset(car,initial=true){if(initial)RegionalTrialsUI.reset();if(Greenvale.active&&initial)Greenvale.reset();')
sub('function recover(car){const c=car.c,p=c.pose,road=c.world.nearestRoad','function recover(car){RegionalTrialsUI.recover();const c=car.c,p=c.pose,road=c.world.nearestRoad')
sub('if(Greenvale.active)Greenvale.tick(car,old,nx,ny,dt);','if(Greenvale.active)Greenvale.tick(car,old,nx,ny,dt);else if(RegionalTrialsUI.active())RegionalTrialsUI.physics(car,old,nx,ny,dt);')
# Navigate to the event on the existing GPS. The original route is restored on explicit cancel.
sub('function follow(r){route=r;rIndex=0;done=false;prevTick=-1}','''function follow(r){route=r;rIndex=0;done=false;prevTick=-1}
 let trialReturn=null;
 function followTrialApproach(trial){if(!trialReturn)trialReturn={route,rIndex,done};follow(rallyRoute(world,pos(),trial.approach));}
 function followTrialCourse(trial){follow(trial.route);}
 function finishTrialCourse(){done=true;prevTick=-1;}
 function restoreTrialRoute(){if(trialReturn){({route,rIndex,done}=trialReturn);trialReturn=null;prevTick=-1;lastRoute=-2000;}}
''')
sub('now-lastRoute>1200&&!Greenvale.active','now-lastRoute>1200&&!Greenvale.active&&!RegionalTrialsUI.active()')
sub('return {setup,begin,edit,pick,apply,overlay,tick,save};','return {setup,begin,edit,pick,apply,overlay,tick,save,followTrialApproach,followTrialCourse,finishTrialCourse,restoreTrialRoute};')
sub('if(routeEdited&&!Greenvale.active){follow(plan);','if(routeEdited&&!Greenvale.active&&!RegionalTrialsUI.active()){follow(plan);')
# A fresh deep link starts in the staging lane and faces the correct gate even
# if this trial traverses a road in its reverse direction.
sub('function locationSpawn(){if(Greenvale.active)return Greenvale.spawn(get());','''function locationSpawn(){if(Greenvale.active)return Greenvale.spawn(get());
 const trialId=new URLSearchParams(location.search).get("trial");
 if(trialId){const trial=RallyRegionalTrials.get(get(),trialId);if(trial)return {...get().spawn(trial.approach.x,trial.approach.z),heading:Math.atan2(trial.start.x-trial.approach.x,trial.start.z-trial.approach.z)};}
''')
# Intro from WRC uses the normal world entry; current Open World trial never reloads.
sub('function spawn(pos,event=false,destination=null){const u=new URL(location.href);','function spawn(pos,event=false,destination=null,trial=null){const u=new URL(location.href);if(trial)u.searchParams.set("trial",trial);else u.searchParams.delete("trial");')
sub('RallyNav.overlay(canvas,viewport());V("world-map-zoom-level")','RallyNav.overlay(canvas,viewport());RegionalTrialsUI.render(canvas,viewport());V("world-map-zoom-level")')
sub('RallyNav.setup(w);RallyNav.begin(cursor,draw);','RallyNav.setup(w);RegionalTrialsUI.setup(w);RegionalTrialsUI.openMap();RallyNav.begin(cursor,draw);')
sub('V("gv-start"),V("world-map-spawn")].filter(b=>!b.disabled)','V("gv-start"),...RegionalTrialsUI.focus(),V("world-map-spawn")].filter(b=>!b.disabled)')
sub('function pad(o,pressed,edges){if(edges[4]){cycleWorldCar','function pad(o,pressed,edges){if(RegionalTrialsUI.pad(edges,draw))return;if(edges[4]){cycleWorldCar')
sub('V("world-map-back").onclick=close;V("gv-start").onclick=','RegionalTrialsUI.markup(draw,spawn,close);if(T.c.world)RegionalTrialsUI.setup(RallyWorld.get());V("world-map-back").onclick=close;V("gv-start").onclick=')
sub('el.addEventListener("click",e=>{if(!opened)return;const b=el.getBoundingClientRect();','el.addEventListener("click",e=>{if(!opened)return;if(RegionalTrialsUI.pick(el,e)){draw();return}const b=el.getBoundingClientRect();')
sub('if(Greenvale.active)Greenvale.hud(car);const w=car.c.weather;','if(Greenvale.active)Greenvale.hud(car);else RegionalTrialsUI.hud(car);const w=car.c.weather;')
sub('location.search.includes("qa=1")&&(window.stageTest=', '(T.c.world&&RegionalTrialsUI.beginDeepLink()),location.search.includes("qa=1")&&(window.stageTest=')
temp=target.with_suffix('.trials.tmp');temp.write_text(s);os.replace(temp,target);print("Installed regional trials in "+str(target))
