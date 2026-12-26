if(process.env.RALLY_DAMAGE_BENCH){
 const variant=process.env.RALLY_DAMAGE_BENCH; // off, clean, active, contact-off, contact
 const damage=ctx.RallyDamagePrototype||null,qaRendering=ctx.RallyDamageRenderQA||null;
 if(!['off','clean','active','contact-off','contact'].includes(variant))throw Error('invalid variant');
 const mode=(variant==='off'||variant==='contact-off')?'off':(process.env.DAMAGE_FULL==='1'?'full':'surface');
 if(mode!=='off'&&!damage)throw Error('damage candidate module is not installed');
 if(damage)damage.setMode(mode);
 const count=+(process.env.DAMAGE_FRAMES||160),warm=+(process.env.DAMAGE_WARM||20),seat=process.env.DAMAGE_SEAT||'chase';
 const view=seat==='driver'?true:seat==='behind'?false:seat, c=game.c, ie=ctx.qa.ie;
 const phys=['d','lat','yaw','slip','vel','side','steer','airborne','air','airTime','airTrim','airV','airWorld','heave','shift','gear','rev','hits','clock','pitch','roll','rearLock','roadWheelAngle','t','crash','running','done'];
 const snapshot=()=>Object.fromEntries(phys.map(k=>[k,game[k]??null]));
 function contactState(){const s=damage?.state(game);if(!s)return null;return Object.fromEntries(['front','rear','left','right','roof','fl','fr','rl','rr','total','glass','sequence','events','wrecked','failure','failureStatus','detachedMask','hardWreck','catastrophicZone','catastrophicSeverity','criticalImpact'].map(k=>[k,k==='events'?s[k]?.length??null:s[k]]));}
 function fixture(){
  // Same actual segmented concrete collision fixture used in tools/test_side_barriers.cjs.
  let d=972.847,lat=ie(c,d)[5]+1.2,p=ie(c,d),px=p[0]+Math.cos(p[3])*lat,pz=p[1]-Math.sin(p[3])*lat,best=null;
  if(!c.roadside)throw Error('Real roadside collision geometry unavailable');
  for(const o of c.roadside.shapes){if(o.kind!=='block')continue;const b=o.b,x=(b[0]+b[1])*.5,z=(b[2]+b[3])*.5,v=Math.hypot(px-x,pz-z);if(!best||v<best.v)best={x,z,v};}
  if(!best)throw Error('No Panzerplatte concrete block (use stage panzerplatte)');
  for(let j=0;j<6;j++){const p=ie(c,d);d+=Math.max(-2,Math.min(2,Math.sin(p[3])*(best.x-p[0])+Math.cos(p[3])*(best.z-p[1])));}
  p=ie(c,d);lat=(best.x-p[0])*Math.cos(p[3])-(best.z-p[1])*Math.sin(p[3]);return {d,lat};
 }
 const target=fixture();
 function setupHit(){game.reset(false);game.running=true;game.d=target.d;game.lat=0;game.yaw=Math.sign(target.lat)*Math.PI/2;game.vel=Number(process.env.DAMAGE_HIT_KMH||110)/3.6;game.gear=3;}
 function setupNormal(){
  game.reset(false);game.running=true;game.d=scene;game.t=1;game.vel=22;game.gear=3;game.rev=5100;
 }
 function tickHit(){game.tick(1/120,{auto:false,gas:0,brake:0,turn:0,slide:0});}
 const readDamage=()=>contactState()?.total||0;
 const impacts=[],ticks=[],reports=[],solverByMode={off:{ticks:[],impacts:[]},surface:{ticks:[],impacts:[]},full:{ticks:[],impacts:[]}};
 // Actual-contact physics run before render. This also repeatedly evaluates mode overhead without instrumenting the graphics driver.
 for(let rep=0;rep<(process.env.DAMAGE_SMOKE?24:180);rep++){
  const testMode=process.env.DAMAGE_SOLVER_AB&&damage?(rep%2?'full':'off'):mode;if(damage)damage.setMode(testMode);setupHit();let previous=game.hits,seq=contactState()?.sequence??0,t0=performance.now();
  for(let i=0;i<60;i++){
   const start=performance.now();tickHit();const ms=performance.now()-start,seq0=contactState()?.sequence??0,isHit=previous!==game.hits||seq0!==seq;
   if(rep>=20){ticks.push(ms);solverByMode[testMode].ticks.push(ms);if(isHit){impacts.push(ms);solverByMode[testMode].impacts.push(ms);}}
   previous=game.hits;seq=seq0;
   if(rep===(process.env.DAMAGE_SMOKE?23:177))reports.push({step:i,physics:snapshot(),damage:contactState()});if(game.done&&testMode==='full'&&process.env.DAMAGE_SOLVER_AB)break;
  }
 }
 if(damage)damage.setMode(mode);
 if(!game.hits||!reports.some(x=>x.physics.hits>0))throw Error('Real concrete contact fixture did not hit');
 if(mode!=='off'&&!readDamage())throw Error('Actual Surface contact did not cause damage: '+JSON.stringify(contactState()));
 // Record warmup plus subsequent 60 Hz frames. For the active cosmetic-only run
 // use genuinely collision-derived state and a fixed matched path.
 const blockNames=process.env.DAMAGE_CONTACT_ABBA?['contact-off','contact','contact','contact-off','contact','contact-off','contact-off','contact']:process.env.DAMAGE_ABBA?['off','active','active','off','active','off','off','active']:process.env.DAMAGE_AB?['off','active']:[variant];const meta=[],blockStates=[];
 for(const [block,trial] of blockNames.entries()){
 if(damage)damage.setMode(trial==='off'||trial==='contact-off'?'off':(process.env.DAMAGE_FULL==='1'?'full':'surface'));
 setupNormal();
 const baselinePose={...game}; // copy intact chassis fields, not another run or any damage fields
 if(trial==='active'){
  setupHit();for(let i=0;i<60;i++)tickHit();
  if(!readDamage())throw Error('No damaged state to render');
  const safe=Object.keys(baselinePose).filter(k=>!(/damage|contact|episode/i.test(k)));
  for(const k of safe){game[k]=baselinePose[k];}
  if(!readDamage())throw Error('Damage state unexpectedly reset while positioning camera');
 }
 if(process.env.DAMAGE_ORBIT)game.chaseSettings={yaw:Number(process.env.DAMAGE_ORBIT),distance:Number(process.env.DAMAGE_CAM_DISTANCE||1),pitch:.01,offset:0};
 if(process.env.DAMAGE_CAR_YAW)game.yaw=Number(process.env.DAMAGE_CAR_YAW);
 const contact=trial==='contact'||trial==='contact-off';
 if(contact)setupHit();
 const initState=contactState();blockStates.push({block,trial,state:initState});
 let phase=0,prev=game.hits;
 for(let i=-warm;i<count;i++){
  let impact=false,tickMs=0;
  if(contact){
   if(phase%Number(process.env.DAMAGE_CONTACT_PERIOD||65)===0){setupHit();prev=game.hits;}
   const before=performance.now(),p=readDamage();
   tickHit();tickHit();tickMs=performance.now()-before;
   impact=game.hits!==prev||readDamage()!==p;prev=game.hits;phase++;
  }else{
   // Explicit matched path for rendering cost. Normal chassis fields and
   // camera drive the production frame() unchanged. No impacts are fabricated.
   game.d=scene+22*(i+warm)/60;game.t=1+(i+warm)/60;
  }
  const before=commands.length,fStart=performance.now(),f=game.frame(aspect,view),frameMs=performance.now()-fStart;
  if(i>=0)commands.push(['qaDamageStart',i]);
  else commands.push(['qaDamageWarm',i]);
  const start=performance.now();const shown=renderer.paint(f);const genMs=performance.now()-start;
  if(shown===false)throw Error('not presented '+i);
  if(i>=0){
   commands.push(['qaDamageEnd',i,impact,trial,block]);
   meta.push({i,trial,block,impact,tickMs,frameMs,genMs,draws:commands.slice(before).filter(c=>c[0].startsWith('draw')).length,eye:f.eye,damage:contactState(),pose:snapshot()});
   if(i===0||i===count-1||impact&&meta.filter(x=>x.impact).length===1)commands.push(['qaDamageShot',block+'-'+trial+'-'+i]);
  }
 }
 }
 fs.writeFileSync(out+'-fixture.json',JSON.stringify({variant,mode,seat,target,initState:blockStates[0].state,blockStates,summary:meta.slice(-1)[0],frames:meta,realCollision:reports,solver:{ticksMs:ticks,impactTicksMs:impacts,byMode:solverByMode},renderStats:qaRendering?.stats??null},null,2));
 console.log('DAMAGE FIXTURE',variant,mode,JSON.stringify(blockStates),'contact tick samples',impacts.length,JSON.stringify(contactState()));
}
