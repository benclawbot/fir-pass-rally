"""Install World-only weather in a renderer/drive-installed bundle, no WRC edits.
Run after install_render.py and install_drive.py; pass path to target if desired."""
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
p=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'dist/rally.js'
s=p.read_text()
if 'const RallyWorldWeather=(()=>{' in s: raise SystemExit('weather already installed')
def rep(a,b,optional=False):
 global s
 n=s.count(a)
 if n!=1:
  if optional and not n: print('skip optional',a[:80]);return
  raise RuntimeError(f'anchor count {n}: {a[:160]}')
 s=s.replace(a,b,1)
rep('const RallyWorld=(()=>{',(here/'extreme.js').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldExtreme;","")+'\n'+(here/'weather.js').read_text().replace("if(typeof module!=='undefined')module.exports=RallyWorldWeather;","")+'\nconst RallyWorld=(()=>{')
rep('c.sample=s;c.stage.worldMaterial={...m,grip:s.grip??m.grip};','c.sample=s;c.stage.worldMaterial=RallyWorldWeather.updateMaterial(c,s,m);c.stage.rain=c.weather.rain+c.weather.snow*.25>.018;')
rep('if(Tt=r,!Se&&!T.done&&!V("garage").open){let n=T.hits,','if(Tt=r,!Se&&!T.done&&!V("garage").open){if(T.c.world&&!document.hidden)RallyWorldWeather.advance(T,elapsed);let n=T.hits,')
rep('It.propRun=this._propRun||this.replayTimeline?.propRun;','if(this.c.world){It.weather=this.c.weather;It.ambient=.27+.73*It.weather.daylight*(1-.38*It.weather.cover);}It.propRun=this._propRun||this.replayTimeline?.propRun;')
rep('car._worldInner=true;','RallyWorldExtreme.applyWind(car,dt);car._worldInner=true;')
rep('if(worldMode){E=globalThis.WorldRender.shade(x,E);L=globalThis.WorldRender.vertexShader(L);}','if(worldMode){E=RallyWorldExtreme.shade(x,RallyWorldWeather.shade(x,globalThis.WorldRender.shade(x,E)),false,l);L=globalThis.WorldRender.vertexShader(L);L=RallyWorldWeather.shade(x,L,true);}')
rep('t.useProgram(L);for(let R of["eye","info","drive","plane"])','t.useProgram(L);if(worldMode)RallyWorldWeather.uniforms(t,E,x.weather);for(let R of["eye","info","drive","plane"])')
rep('if(!stage?.rain&&k!=="fir"){','if(!stage?.world&&!stage?.rain&&k!=="fir"){')
rep('Tn=class{constructor(){this.buffer=','Tn=class{constructor(worldWeather=!1){this.worldWeather=worldWeather,this.intensity=worldWeather?0:1,this.buffer=')
rep('for(let t=0;t<6300;t++)this.fall(!0);','for(let t=0;t<(this.worldWeather?0:6300);t++)this.fall(!0);')
rep('this.credit+=e*(1074+1637*l)*(.86+.16*Fe(this.t*1.86)+.084*Fe(this.t*5.71))','this.credit+=(e*(1074+1637*l)*(.86+.16*Fe(this.t*1.86)+.084*Fe(this.t*5.71)))*this.intensity')
rep('let At=e["course.json"]?.stage?.rain===false?RallyStage.dryRain:new Tn;','let At=worldMode?new Tn(true):e["course.json"]?.stage?.rain===false?RallyStage.dryRain:new Tn;')
rep('if(x.replayReset)At.first=undefined;let L=x.chase?null:At.advance(x.t,x.vel,x.drive[2]);','if(x.replayReset)At.first=undefined;if(worldMode)At.intensity=x.weather.rain+x.weather.snow*.20;let L=x.chase?null:At.advance(x.t,x.vel,x.drive[2]);')
rep('const x=[sy/r,-sx/r,0],y=[sz*sx/r,sz*sy/r,-r],z=[-sx,-sy,-sz];','let x=[sy/r,-sx/r,0],y=[sz*sx/r,sz*sy/r,-r],z=[-sx,-sy,-sz];')
rep('let center=null;const shadowScratch=','let center=null,lastSun=null;const shadowScratch=')
rep('const eye=frame.eye;\n  if(center&&Math.hypot(eye[0]-center[0],eye[1]-center[1],eye[2]-center[2])<14)return;\n  center=eye.slice(0,3);','const eye=frame.eye,dir=frame.weather?.lightDir,movedSun=dir&&(!lastSun||dot(dir,lastSun)<.99998629);\n  if(center&&!movedSun&&Math.hypot(eye[0]-center[0],eye[1]-center[1],eye[2]-center[2])<14)return;\n  if(dir){const [a,b,c]=dir,r=Math.max(.00001,Math.hypot(a,b));x=[b/r,-a/r,0];y=[c*a/r,c*b/r,-r];z=[-a,-b,-c];lastSun=dir.slice();}\n  center=eye.slice(0,3);')
rep('const origin=center.clone().add(light.clone().multiplyScalar(7));','const source=x.weather?new C(...x.weather.lightDir):light;const origin=center.clone().add(source.clone().multiplyScalar(7));')
rep('const u=car.u,v=x.vehicle;\n  cast(u,x);','const u=car.u,v=x.vehicle;\n  if(x.weather)RallyWorldWeather.uniforms(gl,u,x.weather);\n  cast(u,x);')
rep('if(sceneSun&&effect.u.vSun!=null)gl.uniformMatrix4fv(effect.u.vSun,false,sceneSun);','if(sceneSun&&effect.u.vSun!=null)gl.uniformMatrix4fv(effect.u.vSun,false,sceneSun);\n  if(x.weather)RallyWorldWeather.uniforms(gl,effect.u,x.weather);')
rep('if(night&&x.chassis&&effect.u.beamOrigin!=null){','if((night||x.weather)&&x.chassis&&effect.u.beamOrigin!=null){')
rep('const output=x.chase?tracking:y,night=terrain?.typ==="alp";','const output=x.chase?tracking:y,night=x.weather?x.weather.daylight<.11:terrain?.typ==="alp";')
rep('t.useProgram(output.p);\n t.uniform4f(output.u.photoOptics,','t.useProgram(output.p);\n if(worldMode)RallyWorldWeather.uniforms(t,output.u,x.weather);\n t.uniform4f(output.u.photoOptics,')
p.write_text(s)
print('Weather and extreme storms installed:',p)
