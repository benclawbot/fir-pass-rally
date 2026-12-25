// Actual production renderer, controlled camera poses only. Use from game cwd.
'use strict';
const fs=require('fs'),path=require('path'),Module=require('module');
const file=path.resolve(process.env.AO_WORLD==='1'?'tools/world/trace_world_v62.cjs':'tools/trace_stage.cjs');
let src=fs.readFileSync(file,'utf8');
const anchor='}else renderer.paint(frame);';
if(src.split(anchor).length!==2)throw Error('trace anchor changed');
src=src.replace(anchor,`}else {
 const shots=[
  ['rear','chase',{yaw:0,pitch:-.025,distance:.88,offset:0}],
  ['quarter','chase',{yaw:.46,pitch:-.08,distance:.90,offset:0}],
  ['roof','roof',{}],
  ['rear-shade','chase',{yaw:-.38,pitch:.08,distance:.96,offset:0}]
 ];
 for(let i=0;i<shots.length;i++){
   const [label,seat,tune]=shots[i];game.t=1+i*.0666667;game.chaseSettings=tune;
   const actual=game.frame(aspect,seat);
   commands.push(['qaPerfStart',i]);renderer.paint(actual);commands.push(['qaPerfEnd',i]);commands.push(['qaLakeFrame',i,label]);
 }
 if(process.env.AO_WORLD==='1'){
   game.c.weatherElapsed=315;game.c.weather=ctx.qa.RallyWorldWeather.sample(315,{x:game.c.pose.x,z:game.c.pose.y,world:game.c.world});game.t=5;
   game.chaseSettings={yaw:.34,pitch:0,distance:.9,offset:0};
   const actual=game.frame(aspect,'chase');
   renderer.paint(actual);commands.push(['qaLakeFrame',4,'weather']);
   console.log('AO weather fixture',game.c.weather.condition,game.c.weather.rain,game.c.weather.wetness);
 }
}`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(src,file);
