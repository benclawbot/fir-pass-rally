/* Profile exact production renderer with controlled frame times and real world positions.
 * Node GL recorder CPU timings include instrumentation; replay executes native GLES.
 * Use identical resolution/camera/poses for A/B. No physical-device FPS claim. */
'use strict'
const fs=require('fs'),path=require('path'),Module=require('module'),file=path.join(__dirname,'trace_world_v62.cjs')
let src=fs.readFileSync(file,'utf8')
const begin='if(process.env.RALLY_RENDER_BENCH){'
const end='}else if(process.env.RALLY_WIPER_TRACE){'
const block=`if(process.env.RALLY_RENDER_BENCH){
 const count=Number(process.env.RALLY_RENDER_BENCH),dt=Number(process.env.WORLD_BENCH_DT||1/60),speed=Number(process.env.RALLY_SPEED||14),moving=process.env.WORLD_BENCH_MOVE!=='0';
 const seat=process.env.RALLY_SEAT==='chase'?'chase':process.env.RALLY_SEAT==='roof'?'roof':process.env.RALLY_SEAT==='driver'?true:false;
 const orig={...game.c.pose},hd=orig.heading,report=[];
 for(let i=0;i<count;i++){
  const step=i*dt*speed*(moving?1:0);
  game.c.pose={x:orig.x+Math.sin(hd)*step,y:orig.y+Math.cos(hd)*step,heading:hd};game.vel=speed;game.gear=3;game.t=1+i*dt;game.rev=5100;
  const from=commands.length,p=performance.now();
  commands.push(['qaPerfStart',i]);renderer.paint(game.frame(aspect,seat));commands.push(['qaPerfEnd',i]);
  const duration=performance.now()-p,draws=commands.slice(from).filter(a=>/^draw(Arrays|Elements)/.test(a[0])).length;
  report.push({frame:i,recordMs:duration,draws,commands:commands.length-from,stats:JSON.parse(JSON.stringify(renderer.stats))});
 }
 fs.writeFileSync(out+'-cpu.json',JSON.stringify(report,null,2)); 
`
if(!src.includes(begin)||!src.includes(end))throw Error('trace fixture changed');
src=src.slice(0,src.indexOf(begin))+block+src.slice(src.indexOf(end));
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(src,file);
