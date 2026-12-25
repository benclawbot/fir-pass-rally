// Exercise the actual game frame/tick and release vehicle/traffic/render path twice, not a painted mock.
// Test parameters control the initial weather, velocity and camera only. This driver never
// changes scene shaders, draw commands, exposure, car paint, geometry, textures or game logic.
const fs=require('fs'),path=require('path'),Module=require('module');
const p=path.join(__dirname,'trace_world_v62.cjs');
let s=fs.readFileSync(p,'utf8');
const replaceOnce=(a,b)=>{if(s.split(a).length!==2)throw Error('Original fixture changed: '+a);s=s.replace(a,b);};
replaceOnce('const game=new ctx.qa.Sn(assets[\'course.json\']);game.reset(false);','const game=new ctx.qa.Sn(assets[\'course.json\']);game.reset(false);game.c.weatherElapsed=Number(process.env.WORLD_SECONDS||0);game.c.weather=null;ctx.qa.RallyWorld.updateMaterial?.(game);if(!game.c.weather){game.tick(1/120,{auto:false});}');
replaceOnce('}else renderer.paint(frame);',` }else {
const seat=process.env.RALLY_SEAT==="roof"?"roof":process.env.RALLY_SEAT==="chase"?"chase":process.env.RALLY_SEAT==="driver"?true:false;
renderer.paint(frame);
const from=game.c.pose;
if(Math.abs(game.vel)>0.05){game.gear=5;game.rev=7000;for(let i=0;i<2;i++)game.tick(1/120,{gas:.67,steer:Number(process.env.RALLY_STEER||.08),auto:false});}
else {game.t+=1/60;}
const moved=game.frame(aspect,seat);renderer.paint(moved);
console.log('Physical QA pose',JSON.stringify({movement:Math.hypot(game.c.pose.x-from.x,game.c.pose.y-from.y),speed:game.vel,weather:moved.weather?.condition,wetness:moved.weather?.wetness,eye:moved.eye,seconds:moved.weather?.elapsed}));
}
`);
const m=new Module(p,module);m.filename=p;m.paths=module.paths;m._compile(s,p);
