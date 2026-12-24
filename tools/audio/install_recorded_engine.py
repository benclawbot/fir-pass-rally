"""Patch canonical runtime/source and content-address the amended existing AudioWorklet.
No new synthesized sounds: only smooth blend controls on existing layers.
Run import_recordings.py before this installer, and then normal JS hashing.
"""
from pathlib import Path
import hashlib,json,re
root=Path(__file__).resolve().parents[2]
path=root/'dist/rally.js';s=path.read_text()
def once(src,a,b):
    if b in src:return src
    if src.count(a)!=1:raise ValueError('unexpected canonical source anchor: '+a[:90])
    return src.replace(a,b)
# Keep the worklet base unchanged for unrelated gameplay. Ramp replacement of
# existing layers inside its audio thread rather than silencing it abruptly.
wpath=root/'tools/audio_worklet_source.js';w=wpath.read_text()
w=once(w,'  this.debugMuteTurbo=false;', '  this.sampleEngine=this.sampleWhine=this.sampleRelease=this.sampleTurbo=0;\n  this.sampleEngineGoal=this.sampleWhineGoal=this.sampleReleaseGoal=this.sampleTurboGoal=0;\n  this.sampleLP=pole(34);\n  this.debugMuteTurbo=false;')
w=once(w,'  this.rev=bounded(data.rpm,450,9200,1250);','  const a=data.sampleMix||{};this.sampleEngineGoal=bounded(a.engine,0,1,0);this.sampleWhineGoal=bounded(a.whine,0,1,0);this.sampleReleaseGoal=bounded(a.release,0,1,0);this.sampleTurboGoal=bounded(a.turbo,0,1,0);\n  this.rev=bounded(data.rpm,450,9200,1250);')
w=once(w,'   const drive=engine+whine+turbo+release;',
'''   this.sampleEngine+=(this.sampleEngineGoal-this.sampleEngine)*this.sampleLP;
   this.sampleWhine+=(this.sampleWhineGoal-this.sampleWhine)*this.sampleLP;
   this.sampleRelease+=(this.sampleReleaseGoal-this.sampleRelease)*this.sampleLP;
   this.sampleTurbo+=(this.sampleTurboGoal-this.sampleTurbo)*this.sampleLP;
   const drive=engine*(1-this.sampleEngine)+whine*(1-this.sampleWhine)+turbo*(1-this.sampleTurbo)+release*(1-this.sampleRelease);''')
w=once(w,'const side=baseSide+whine*.035+stones*.19+clack*.015;', 'const side=baseSide+whine*(1-this.sampleWhine)*.035+stones*.19+clack*.015;')
w=once(w,'const centre=this.out*.88+this.intakeTap*.095,','const centre=this.out*.88+this.intakeTap*(1-this.sampleEngine)*.095,')
wpath.write_text(w)
whash=hashlib.sha256(w.encode()).hexdigest()[:16];(root/f'dist/assets/rally-audio-{whash}.js').write_text(w)
s=re.sub(r"addModule\('assets/rally-audio-[0-9a-f]{16}\.js'\)",f"addModule('assets/rally-audio-{whash}.js')",s)
# Preserve separate native fallback and stage surface beds.
s=once(s,'  const speed=Math.min(2.2,Math.abs(bounded(d.vel,-200,200,0))*.029),rpm=bounded(d.rpm,450,9200,1250);',
'''  const sm=d.sampleMix||{},sEngine=1-bounded(sm.engine,0,1,0),sWhine=1-bounded(sm.whine,0,1,0),sRelease=1-bounded(sm.release,0,1,0),sTurbo=1-bounded(sm.turbo,0,1,0);
  const speed=Math.min(2.2,Math.abs(bounded(d.vel,-200,200,0))*.029),rpm=bounded(d.rpm,450,9200,1250);''')
s=once(s,'target(this.motorGain.gain,.104+.118*gas+.019*rev01);','target(this.motorGain.gain,(.104+.118*gas+.019*rev01)*sEngine);')
s=once(s,'target(this.intakeGain.gain,rev01*(.009+.094*gas));','target(this.intakeGain.gain,rev01*(.009+.094*gas)*sEngine);')
s=once(s,'target(this.meshGain.gain,Math.min(1,s*1.65)*(.019+.038*gas+.011*rev01));','target(this.meshGain.gain,Math.min(1,s*1.65)*(.019+.038*gas+.011*rev01)*sWhine);')
s=once(s,'target(this.turboGain.gain,.039*pressure);target(this.spoolGain.gain,.36*pressure);','target(this.turboGain.gain,.039*pressure*sTurbo);target(this.spoolGain.gain,.36*pressure*sTurbo);')
s=once(s,'if(gear>0&&this.gear>0&&gear<this.gear&&speed>.16&&rpm>3450){','if(gear>0&&this.gear>0&&gear<this.gear&&speed>.16&&rpm>3450&&sEngine>.025){')
s=once(s,'if(this.armed&&this.prevPedal>=.45&&gas<.45&&now-this.lastRelease>.22){','if(this.armed&&this.prevPedal>=.45&&gas<.45&&now-this.lastRelease>.22&&sRelease>.05){')
# Reinsert/update the data-backed engine module as one block.
start='/* RECORDED_DRIVETRAIN */';end='/* END_RECORDED_DRIVETRAIN */'
if start in s:s=s[:s.index(start)]+s[s.index(end)+len(end):].lstrip('\n')
data=json.loads((root/'tools/audio/recorded-profiles.json').read_text())
module=(root/'tools/audio/recorded_engine.js').read_text().replace('__RECORDINGS__',json.dumps(data,separators=(',',':')))
s=once(s,'var Rn=class{',start+'\n'+module+end+'\nvar Rn=class{')
s=once(s,'const on=this.active()&&this.atLimit;', 'const on=this.active()&&this.atLimit&&!(this.recordedMix?.limiter>.5);')
s=once(s,'const d={...this.data,active:this.active()};if(this.node.port)this.node.port.postMessage(d);else this.node.write(d);',
'''const d={...this.data,active:this.active(),limiting:this.atLimit};d.sampleMix=this.recorded?.update(d);this.recordedMix=d.sampleMix;this.limiterLevel();
  if(this.node.port)this.node.port.postMessage(d);else this.node.write(d);''')
s=once(s,'this.limitGain=null;this.limitOn=false;',
'''this.limitGain=null;this.limitOn=false;this.recorded=null;this.recordedMix=null;
    const id=typeof RallyStage!=='undefined'?RallyStage.sedan?.id:null;
    if(rallyRecordedProfiles[id]&&typeof fetch==='function'&&c.decodeAudioData)
     this.recorded=new RallyRecordedEngine(c,this.gain,id,()=>{if(c===this.ctx){this.send();this.level(true);}});''')
s=once(s,'hitSerial:this.serial,landingSerial:this.landingSerial,landingImpact:this.landingImpact,airborne:!!e.airborne};',
'''hitSerial:this.serial,landingSerial:this.landingSerial,landingImpact:this.landingImpact,airborne:!!e.airborne,launch:Number.isFinite(e.burnSpeed)?e.burnSpeed:0};''')
path.write_text(s)
print('Existing worklet layered sample blend:',whash)
