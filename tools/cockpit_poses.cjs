/* Exercise the real shipped sim/IK for the offline cockpit geometry regression.
   This slices off the DOM bootstrap only, never reimplements the joint solver. */
'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.resolve(__dirname,'..'), dir=path.join(root,'dist');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const js=html.match(/src=["'](?:\.\/)?(rally(?:[.\-_][\w-]+)*\.js)(?:\?[^"']*)?["']/);
const source=fs.readFileSync(path.join(dir,js?.[1] || 'rally.js'),'utf8');
const cut=source.indexOf(';function Es(r,e,t)');
if(cut<0)throw new Error('Cannot locate game frame/DOM boundary.');
const context=vm.createContext({console});
vm.runInContext(source.slice(0,cut)+';globalThis.rig={Sn,bi,gs,O};})();',context);
const {Sn,bi,gs,O}=context.rig;
const game=new Sn(JSON.parse(fs.readFileSync(path.join(dir,'assets/course.json'))));
const camAspect=2047/738, demoAngles=[];
for(let i=0;i<600;i++)demoAngles.push(bi(i/30).wheel);
game.reset(false);
let poses=[];
function push(angle,side=0,press=0) {
  game.steer=angle;game.dir=side;game.shift=Math.asin(press)*.182/Math.PI;
  const chase=game.frame(camAspect,false),driver=game.frame(camAspect,true);
  const w=new O().fromArray(chase.parts[1]);
  const joints=[-1,1].map(s=>{const {shoulder,elbow,wrist}=gs(s,w,s===side?press:0);return[shoulder,elbow,wrist].map(p=>p.toArray());});
  poses.push({angle,side,press,parts:chase.parts,views:[chase.view,driver.view],joints});
}
const stops=80;
for(let i=0;i<=stops;i++)push(1.43*(i*2/stops-1));
for(const angle of [-1.43,-.715,0,.715,1.43]){
  for(const side of [-1,1])for(const press of [.5,1])push(angle,side,press);
}
for(const ang of [Math.min(...demoAngles),Math.max(...demoAngles)])push(ang);
game.reset(true);
for(let i=0;i<600;i+=25){ game.t=(i===599?598:i)/30;game.tick(0,{});const a=game.frame(camAspect,false),b=game.frame(camAspect,true);
  poses.push({angle:game.steer,side:a.dir,press:a.press,parts:a.parts,views:[a.view,b.view],demo:true}); }
process.stdout.write(JSON.stringify({poses,demoRange:[Math.min(...demoAngles),Math.max(...demoAngles)],stops,aspect:camAspect}));
