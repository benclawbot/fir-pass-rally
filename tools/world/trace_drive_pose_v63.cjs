/* Render the recorded physical car position, not a nearest-road respawn or concept shot.
   QA_POSE requires inspectable drive-region report. A fixed 08:00 reference weather is
   deliberate unless the recorded frame contains its actual weather time. */
const fs=require('fs'),path=require('path'),Module=require('module');
const file=path.resolve(process.env.QA_ROOT||'.','tools/world/trace_world_v62.cjs'),fixture=fs.readFileSync(file,'utf8');
if(process.env.QA_STOP_OLD!=="0"&&process.argv[4].includes('rally-world-v63-audit-ed5fae')&&require('fs').existsSync('/tmp/rally-world-v63-audit-ed5fae/superseded')){console.error('Superseded private candidate; skip obsolete capture.');process.exit(2);}
const output=String(process.argv[3]||'');
if(!process.env.RALLY_REGION_FILTER&&fs.existsSync(output+'.parallel-owner')){if(fs.existsSync(output+'-normal-scene.png')&&fs.existsSync(output+'.json')){console.log('Reusing completed capture stream.');process.exit(0);}console.log('Another native stream owns this scene.');process.exit(3);}
const point=JSON.parse(process.env.QA_POSE),anchor='if(process.env.RALLY_PADDLE_SIDE)';
if(fixture.split(anchor).length!==2)throw Error('unexpected trace fixture');
const inject='game.c.pose={x:'+JSON.stringify(point.x)+',y:'+JSON.stringify(point.z)+',heading:'+JSON.stringify(point.heading)+'};game.vel='+JSON.stringify(point.kmh/3.6)+';game.c.weatherElapsed='+JSON.stringify(point.weatherElapsed||0)+';game.c.weather=null;const stoppedVelocity=game.vel,recordedPose=game.c.pose;game.vel=0;game.tick(1/120,{gas:0,brake:0,auto:true});game.c.pose=recordedPose;game.vel=stoppedVelocity;'+anchor;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(fixture.replace(anchor,inject),file);
