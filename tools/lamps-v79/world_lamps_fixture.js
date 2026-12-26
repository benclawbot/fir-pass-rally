if(process.env.QA_NPC_LAMPS==='1'){
 const assert=require('assert'),fixture=JSON.parse(fs.readFileSync(process.env.QA_LAMP_ROAD))[0],w=game.c.world,T=ctx.RallyWorldTraffic,traffic=T.active(w),M=ctx.qa.RallyWorldWeather,road=w.edges[fixture.edge];
 const scenarios=(process.env.QA_LAMP_SCENARIOS||'night,day,dusk,rain').split(','),count=Number(process.env.QA_COUNT||6),warm=Number(process.env.QA_WARM||4);
 const outdata=[],expected=[{kind:'bmw',s:15,dir:-1},{kind:'ferrari',s:34,dir:1},{kind:'ferrari',s:52,dir:-1},{kind:'bmw',s:100,dir:1},{kind:'ferrari',s:130,dir:-1}];
 function setup(fn){
  game.reset(false);game.c.pose={x:fixture.x,y:fixture.z,heading:fixture.heading};game.running=true;game.vel=0;game.steer=0;game.brake=1;game.yaw=0;
  traffic.cars().length=0;
  for(let {kind,s,dir} of expected){if(fn==='far-only'&&s<70)continue;const c=traffic.add(road,fixture.s+s,dir,kind);if(!c)throw Error('test NPC placement rejected '+kind+':'+s);}
  let time=fixture.timings[fn==='far-only'?'night':fn].t;
  game.c.weatherElapsed=time;game.c.weather=M.sample(time,{x:game.c.pose.x,z:game.c.pose.y,world:w});
 }
 setup('night');
 const f0=game.frame(aspect,'roof');
 if(renderer.prewarmWorld)await renderer.prewarmWorld(f0,()=>{},()=>{});
 renderer.prewarmDamage?.(game.frame(aspect,'chase'));
 const states=new Map();let program=null;
 function updateState(c) {
  if(c[0]==='useProgram'){program=c[1]?.i;return null;}
  if(c[0].startsWith('uniform')&&c[1]?.s){let st=states.get(c[1].loc);if(!st){st={};states.set(c[1].loc,st);}st[c[1].s]=c.slice(2);}
  return states.get(program)||null;
 }
 for(const c of commands)updateState(c);
 for(const mode of scenarios){
  setup(mode);
  for(let i=-warm;i<count;i++){
   const perf=process.env.QA_PERF==='1';
   if(i>-warm){
    if(perf){for(let j=0;j<2;j++){M.advance(game,1/120);game.tick(1/120,{auto:false,gas:.3,brake:0,turn:0,slide:0});}}
    else{traffic.update(1/60,{x:game.c.pose.x,z:game.c.pose.y,heading:game.c.pose.heading,speed:0,length:4.7,width:1.85});}
   }
   const f=game.frame(aspect,'roof');if(i===-warm)f.replayReset=true;
   const start=commands.length;
   commands.push(i>=0?['qaDamageStart',i]:['qaDamageWarm',i]);const shown=renderer.paint(f);if(shown===false)throw Error('frame not presented '+mode+':'+i);
   if(i>=0){
    commands.push(['qaDamageEnd',i,false,mode,scenarios.indexOf(mode)]);
    const calls=commands.slice(start);
    let roadUniforms={};
    const npcCalls=[];let stageUniforms={},draws=0,textures=0;

    for(const c of calls){
     const k=c[0],st=updateState(c);
     if(k.startsWith('draw')&&st?.rwNpcAim0){roadUniforms=Object.fromEntries(Object.entries(st).filter(([n])=>/^rwNpc(?:Aim|Origin)/.test(n)));}
     if(k.startsWith('draw')&&st?.playerLampPower)stageUniforms.playerLampPower=st.playerLampPower;
     if(k==='drawElements'&&st?.weather&&st?.hubs&&st?.npcAtlasNear&&st?.npcFinish){npcCalls.push({program,pose:st.pose,weather:st.weather,hubs:st.hubs,near:st.npcAtlasNear[0],indexCount:c[2]});}
     if(/^draw/.test(k))draws++;
     if(k==='createTexture'||k==='texImage2D'||k==='texImage3D')textures++;
    }
    const cars=traffic.cars().map(({x,z,y,heading,pitch,kind,length,id,speed})=>({x,z,y,heading,pitch,kind,length,id,speed}));
    const nearest=cars.map(c=>({...c,d:Math.hypot(c.x-f.eye[0],c.z-f.eye[1])})).filter(c=>c.d<65).sort((a,b)=>a.d-b.d).slice(0,2);
    if(Object.keys(roadUniforms).length&&f.weather.lamps>.01){
     for(let j=0;j<2;j++){const c=nearest[j],a=roadUniforms['rwNpcAim'+j],o=roadUniforms['rwNpcOrigin'+j];if(!a)throw Error('missing cone aim '+j+' '+JSON.stringify(roadUniforms));
     if(!c){assert.equal(a[3],0);continue;}
     const fx=Math.sin(c.heading),fy=Math.cos(c.heading),p=Math.tan(c.pitch),front=c.length*.40,g=ctx.qa.WorldRender.driveHeight(w,c.x,c.z),want=[c.x+fx*front,c.z+fy*front,g+(c.kind==='ferrari'?.68:.58)+p*front,1];
     assert.ok(Math.abs(a[0]-fx)<1e-8&&Math.abs(a[1]-fy)<1e-8&&Math.abs(a[2]-p)<1e-8&&Math.abs(a[3]-f.weather.lamps)<1e-8,'beam not aligned/nearest');
     for(let k=0;k<4;k++)assert.ok(Math.abs(o[k]-want[k])<1e-6,'origin not at lamp position');
     }
    }
    if(Object.keys(roadUniforms).length&&f.weather.lamps<=.01)for(let j=0;j<2;j++)assert.equal(roadUniforms['rwNpcAim'+j][3],0,'day cone active');
    outdata.push({mode,i,eye:f.eye,weather:{elapsed:f.weather.elapsed,hour:f.weather.hour,daylight:f.weather.daylight,rain:f.weather.rain,lamps:f.weather.lamps,condition:f.weather.condition},car:{x:game.c.pose.x,z:game.c.pose.y,heading:game.c.pose.heading,vel:game.vel},roadUniforms,nearest,cars,npcCalls,stageUniforms,draws,textures,stats:renderer.stats});
    if(i===0||i===count-1){commands.push(['qaDamageShot',mode+'-'+String(i).padStart(4,'0')]);}
   }else{for(const c of commands.slice(start))updateState(c);}
  }
 }
 fs.writeFileSync(out+'-npc-lamps.json',JSON.stringify({fixture,frames:outdata},null,2));
 console.log('NPC LAMPS: actual Open World '+outdata.length+' frames, cars '+outdata[0].cars.length);
}
