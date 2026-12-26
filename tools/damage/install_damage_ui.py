#!/usr/bin/env python3
"""Add V76 surface damage UI; apply only to isolated integrated source and HTML."""
import pathlib,sys,hashlib
if len(sys.argv)!=5: raise SystemExit("usage: install_damage_ui.py source.js index.html output.js output.html")
src,html,out,hout=map(pathlib.Path,sys.argv[1:])
if src.resolve()==out.resolve() or html.resolve()==hout.resolve(): raise SystemExit("use separate outputs")
s=src.read_text();h=html.read_text()
def edit(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'JS anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b,1)
def html_edit(a,b):
 global h
 if h.count(a)!=1: raise RuntimeError(f'HTML anchor {h.count(a)}: {a[:100]}')
 h=h.replace(a,b,1)
ui=r'''
/* V76 Surface damage setting (run-locked on WRC). */
let damageMeterState=null,damageMeterSequence=-1;
function updateDamageMeter(){
 const el=V('body-damage'),s=globalThis.RallyDamagePrototype?.state?.('player');
 if(!el||!s)return;
 if(damageMeterState===s&&damageMeterSequence===s.sequence)return;
 damageMeterState=s;damageMeterSequence=s.sequence;
 el.hidden=s.mode!=='surface'||s.total<=0;
 if(!el.hidden)el.textContent='BODY '+Math.round(s.total*100)+'%';
}
function syncDamageUI(){
 const d=globalThis.RallyDamagePrototype;if(!d)return;
 updateDamageMeter();
 const requested=d.getMode(),current=d.activeMode('player'),world=!!T?.c?.world,preview=!!T?.demo;
 const label=m=>m==='surface'?'Surface':'Off';
 for(const id of ['damage-main','damage-pause']){
  const b=V(id);if(!b)continue;
  const queued=id==='damage-pause'&&!world&&!preview&&current!==requested;
  b.textContent='Damage: '+label(requested)+(queued?' (next run)':'');
  b.setAttribute('aria-pressed',String(requested==='surface'));
  b.title=world?'Visual body damage only; changing mode repairs the current car without reloading the world.':'Visual body damage only; change takes effect on the next stage run.';
  if(id==='damage-pause'&&queued)b.title+=' Current run: '+label(current)+'.';
 }
}
function installDamageUI(){
 const d=globalThis.RallyDamagePrototype;if(!d)return;
 const key='rallyWorld.damage.v1';
 let pref='surface';
 try{const saved=localStorage.getItem(key);if(saved==='off'||saved==='surface')pref=saved;
 const q=new URLSearchParams(location.search).get('damage');if(q==='off'||q==='surface')pref=q;}catch{}
 d.setMode(pref,!!T?.c?.world);
 for(const id of ['damage-main','damage-pause'])V(id).onclick=()=>{
  const next=d.getMode()==='surface'?'off':'surface',world=!!T?.c?.world;
  d.setMode(next,world);
  try{localStorage.setItem(key,next)}catch{}
  syncDamageUI();
 };
 syncDamageUI();
}
'''
edit('V("clock").textContent=Di(T.clock),V("distance")','V("clock").textContent=Di(T.clock),updateDamageMeter(),V("distance")')
edit('function installGraphicsUI(){',ui+'\nfunction installGraphicsUI(){')
edit('installGraphicsUI();V("menu-music-enable")','installGraphicsUI();installDamageUI();V("menu-music-enable")')
edit('function Ce(){let r=T.demo,replaying=!!rallyReplay;syncCameraPanel();','function Ce(){let r=T.demo,replaying=!!rallyReplay;syncCameraPanel();syncDamageUI();')
edit('"graphics-main","install-app"','"graphics-main","damage-main","install-app"')
edit('"graphics-pause","steering-sensitivity"','"graphics-pause","damage-pause","steering-sensitivity"')
html_edit('<button class="secondary" id="graphics-main" type="button">Graphics: Auto</button>','<button class="secondary" id="graphics-main" type="button">Graphics: Auto</button><button class="secondary" id="damage-main" type="button" aria-pressed="true">Damage: Surface</button>')
html_edit('<button class="secondary" id="graphics-pause" type="button">Graphics: Auto</button>','<button class="secondary" id="graphics-pause" type="button">Graphics: Auto</button><button class="secondary" id="damage-pause" type="button" aria-pressed="true">Damage: Surface</button>')
html_edit('<span id="clock">00:00.00</span><span id="distance" class="mono"></span>', '<span id="clock">00:00.00</span><span id="distance" class="mono"></span><span id="body-damage" class="mono" hidden aria-label="Cosmetic damage" style="color:var(--gold);white-space:nowrap"></span>')
# Existing layout retained; new readout appears only when a contact changes damage.
out.write_text(s)
import re
h,n=re.subn(r'rally-[0-9a-f]{16}\.js','rally-'+hashlib.sha256(s.encode()).hexdigest()[:16]+'.js',h)
assert n>=1
hout.write_text(h)
print('UI integrated; SHA256',hashlib.sha256(s.encode()).hexdigest())
