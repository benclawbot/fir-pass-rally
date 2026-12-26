if(process.env.QA_WEATHER){
 const mode=process.env.QA_WEATHER,seat=process.env.QA_SEAT||'roof',view=seat==='driver'?true:seat==='behind'?false:seat;
 const world=!!game.c.world,stats=[],captures=[],D=ctx.RallyDamagePrototype;D?.setMode('off',true);
 const count=+(process.env.QA_COUNT||12),fps=+(process.env.QA_FPS||20),warm=+(process.env.QA_WARM||6);
 const selectedCases=(process.env.QA_CASES||'stationary,accelerate,slow,fast,left,right,brake').split(',');
 const fixtureCases={stationary:{velocity:0,gear:1,gas:0,brake:1,turn:0},accelerate:{velocity:2,gear:2,gas:.9,brake:0,turn:0},slow:{velocity:8,gear:2,gas:.35,brake:0,turn:0},fast:{velocity:30,gear:4,gas:.65,brake:0,turn:0},left:{velocity:15,gear:3,gas:.3,brake:0,turn:-.75},right:{velocity:15,gear:3,gas:.3,brake:0,turn:.75},brake:{velocity:27,gear:4,gas:0,brake:.8,turn:0},skid:{velocity:21,gear:3,gas:.3,brake:0,turn:.65,slide:.75},driftleft:{velocity:17,gear:3,gas:.4,brake:0,turn:-.68,slide:.65}};
 function setup(spec){
  game.reset(false);game.d=scene;game.running=true;game.vel=spec.velocity;game.gear=spec.gear;game.steer=0;game.rev=Math.min(7300,1500+spec.velocity*170/spec.gear);game.yaw=0;game.brake=spec.brake;
  if(world){game.c.weatherElapsed=+(process.env.QA_ELAPSED||315);game.c.weather=ctx.qa.RallyWorldWeather.sample(game.c.weatherElapsed,{x:game.c.pose.x,z:game.c.pose.y,world:game.c.world});}
 }
 function input(spec){const turn=process.env.QA_AUTOPILOT==='1'?ctx.qa.rallyPreviewInput(game).turn:spec.turn;return {auto:false,gas:spec.gas,brake:spec.brake,turn,slide:spec.slide||0};}
 // Warm actual selected damage variant (to duplicate live startup behavior)
 // using exactly the same car and stage pose in both releases.
 const firstSpec=fixtureCases[selectedCases[0]];setup(firstSpec);
 if(world&&process.env.QA_WORLD_PREWARM==='1'&&renderer.prewarmWorld)await renderer.prewarmWorld(game.frame(aspect,'chase'),()=>{},()=>{});
 if(renderer.prewarmDamage){const f=game.frame(aspect,'chase'),warmDone=renderer.prewarmDamage(f);if(process.env.QA_PERF==='1'&&!warmDone){f.replayReset=true;for(let k=0;k<3;k++)renderer.paint(f);}}
 for(const scenario of selectedCases){
  const spec=fixtureCases[scenario];if(!spec)throw Error('unknown case '+scenario);
  setup(spec);
  for(let i=-warm;i<count;i++){
   const substeps=Math.round(120/fps);if(i>-warm)for(let j=0;j<substeps;j++){if(world)ctx.qa.RallyWorldWeather.advance(game,1/120);game.tick(1/120,input(spec));}
   if(game.done)throw Error('drive fixture finished unexpectedly '+scenario);
   const f=game.frame(aspect,view);if(i===-warm)f.replayReset=true;
   // Capture actual frame state; don't synthesize particles or override generated
   // camera/physics. Derive debug telemetry from real uniforms and statistics.
   const t0=performance.now(),index=commands.length;
   if(i>=0)commands.push(['qaDamageStart',i]);else commands.push(['qaDamageWarm',i]);
   const shown=renderer.paint(f);const cpu=performance.now()-t0;
   if(shown===false)throw Error('renderer not presented '+scenario+':'+i);
   if(i>=0){
    commands.push(['qaDamageEnd',i,false,scenario,selectedCases.indexOf(scenario)]);
    const calls=commands.slice(index);
    const uniforms={};
    for(const cmd of calls)if(cmd[0].startsWith('uniform')&&cmd[1]?.s&&/waterFlow|glassMotion|precip|rain|snow|airWeather|rwGlassCrack/i.test(cmd[1].s))uniforms[cmd[1].s]=cmd.slice(2);
    const stat=JSON.parse(JSON.stringify(renderer.stats));stats.push({scenario,i,t:game.t,d:game.d,lat:game.lat,yaw:game.yaw,vel:game.vel,side:game.side,slip:game.slip,steer:game.steer,pitch:game.pitch,roll:game.roll,gas:game.gas,brake:game.brake,hits:game.hits,frameEye:f.eye,cameraMatrix:f.view,worldMatrix:f.world,weather:f.weather?{rain:f.weather.rain,snow:f.weather.snow,wetness:f.weather.wetness,cover:f.weather.cover,elapsed:f.weather.elapsed,condition:f.weather.condition,wind:f.weather.wind}:null,frameMotion:{glass:f.glassMotion,body:f.vehicle?.waterAccel,air:f.airWeather||null},uniforms,stats:{width:stat.width,height:stat.height,renderScale:stat.renderScale,drops:stat.drops,air:stat.airWeather,world:stat.world?{tiles:stat.world.tiles,pending:stat.world.pending}:null},cpu});
    if(i===0||i===count-1||process.env.QA_MOVIE==='1'){const label=scenario+'-'+String(i).padStart(4,'0');commands.push(['qaDamageShot',label]);captures.push(label);}
   }
  }
 }
 fs.writeFileSync(out+'-weather-fixture.json',JSON.stringify({mode,seat,world,car:ctx.qa.RallyStage.sedan.id,stage:game.c.stage?.id||'fir-pass',fps,count,warm,weatherTime:process.env.QA_ELAPSED||null,stats,captures},null,2));
 console.log('WEATHER FIXTURE '+mode+' '+seat+' actual poses '+stats.length+' captures '+captures.length);
}
