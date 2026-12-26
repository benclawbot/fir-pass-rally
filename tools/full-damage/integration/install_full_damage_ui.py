#!/usr/bin/env python3
"""Full/Surface/Off preference and state-aware HUD, apply to separate V76+ candidate."""
from pathlib import Path
import sys,hashlib,re
if len(sys.argv)!=5:raise SystemExit("usage: install_full_damage_ui.py source.js index.html output.js output.html")
src,html,out,hout=map(Path,sys.argv[1:])
if src.resolve()==out.resolve() or html.resolve()==hout.resolve():raise SystemExit("Use isolated outputs")
s=src.read_text();h=html.read_text()
a=s.index('/* V76 Surface damage setting (run-locked on WRC). */')
b=s.index('function installGraphicsUI(){',a)
s=s[:a]+r'''
/* V77 Full damage setting (run-locked on WRC). */
const damageModeNames={off:'Off',surface:'Surface',full:'Full'};
const damageModes=['off','surface','full'];
const damageModeDescription={off:'No persistent damage.',surface:'Cosmetic body damage only; driving is unchanged.',full:'Damage affects power, steering and grip. A wreck ends the stage or triggers recovery in Open World.'};
let damageMeterState=null,damageMeterSequence=-1;
function updateDamageMeter(){
 const el=V('body-damage'),s=globalThis.RallyDamagePrototype?.state?.('player');
 if(!el||!s)return;
 if(damageMeterState===s&&damageMeterSequence===s.sequence)return;
 damageMeterState=s;damageMeterSequence=s.sequence;
 const full=s.mode==='full',damaged=s.total>0,wreck=!!(s.wrecked||s.catastrophic||s.total>=1);
 el.hidden=s.mode==='off'||!damaged;
 if(!el.hidden){
  el.textContent=full&&wreck?'WRECKED':(full?'DAMAGE ':'BODY ')+Math.round(100*s.total)+'%';
  el.style.color=full&&wreck?'#ff6b55':full&&s.total>=.4?'#ff9e54':'var(--gold)';
 }
}
function syncDamageUI(){
 const d=globalThis.RallyDamagePrototype;if(!d)return;
 updateDamageMeter();
 const requested=d.getMode(),current=d.activeMode('player'),world=!!T?.c?.world&&!d.eventTimed(T),preview=!!T?.demo;
 for(const id of ['damage-main','damage-pause']){
  const b=V(id);if(!b)continue;
  const queued=id==='damage-pause'&&!world&&!preview&&current!==requested;
  b.textContent='Damage: '+(damageModeNames[requested]||'Surface')+(queued?' (next run)':'');
  b.removeAttribute('aria-pressed');
  b.setAttribute('aria-label',b.textContent+'. '+damageModeDescription[requested]+' Select to cycle.');
  b.title=damageModeDescription[requested]+(world?' Switching repairs the current car, retaining the world.':' Timed-event changes take effect on the next run.');
  if(queued)b.title+=' Current run: '+damageModeNames[current]+'.';
 }
}
const damageModeKey='rallyWorld.damage.v1';
function loadDamagePreference(){
 let pref='surface';
 try{const saved=localStorage.getItem(damageModeKey);if(damageModes.includes(saved))pref=saved;
 const q=new URLSearchParams(location.search).get('damage');if(damageModes.includes(q))pref=q;}catch{}
 return pref;
}
function installDamageUI(){
 const d=globalThis.RallyDamagePrototype;if(!d)return;
 d.setMode(loadDamagePreference(),!!T?.c?.world&&!d.eventTimed(T));
 for(const id of ['damage-main','damage-pause'])V(id).onclick=()=>{
  const next=damageModes[(damageModes.indexOf(d.getMode())+1)%damageModes.length],world=!!T?.c?.world&&!d.eventTimed(T);
  d.setMode(next,world);
  try{localStorage.setItem(damageModeKey,next)}catch{}
  syncDamageUI();
 };
 syncDamageUI();
}

'''+s[b:]
boot='T=new Sn(r["course.json"]);Et=Hs(V("road"),r);'
if s.count(boot)!=1:raise RuntimeError('Expected one game boot anchor')
s=s.replace(boot,'RallyDamagePrototype.setMode(loadDamagePreference());'+boot,1)
# HUD remains hidden in clean or Off; no new DOM on every simulation step.
h=h.replace('aria-label="Cosmetic damage"','aria-label="Vehicle damage"').replace('id="damage-main" type="button" aria-pressed="true"','id="damage-main" type="button"').replace('id="damage-pause" type="button" aria-pressed="true"','id="damage-pause" type="button"')
out.write_text(s);sha=hashlib.sha256(s.encode()).hexdigest()
h,n=re.subn(r'rally-[0-9a-f]{16}\.js','rally-'+sha[:16]+'.js',h)
assert n>=1;hout.write_text(h)
print('Full damage UI integrated',sha)
