if(process.env.QA_WEATHER==='damage'){
 const world=!!game.c.world,D=ctx.RallyDamagePrototype;D.setMode('full',true);game.reset(false);game.running=true;
 let actualWeather=null,wall;const f=(view='chase')=>game.frame(aspect,view==='driver'?true:view);
 const paint=(label,view='chase')=>{const z=f(view),rendered=renderer.paint(z);if(rendered===false)throw Error('weather damage frame not presented '+label);commands.push(['qaDamageShot',label]);};
 if(world){
  const w=game.c.world;
  // Same real guardrail previously verified for the actual Full 170 km/h
  // wreck and safe recovery test. Find it in the live render collision index.
  for(const e of w.edges){for(const t of [0,.25,.5,.75,1]){const p=e.points[Math.floor(t*(e.points.length-1))];wall=ctx.qa.WorldRender.colliders(w,p.x,p.z,36).find(o=>o.kind==='guardrail'&&o.bounds);if(wall)break;}if(wall)break;}
  if(!wall)throw Error('actual OW guardrail not found');
  const h=wall.heading,dx=-Math.sin(h),dz=Math.cos(h);game.c.pose={x:wall.x+dx*2.25,y:wall.z+dz*2.25,heading:Math.atan2(-dx,-dz)};game.vel=0;game.d=0;game.lat=0;game.yaw=0;
  let best=null;for(let t=0;t<4800;t+=15){const wstate=ctx.qa.RallyWorldWeather.sample(t,{x:game.c.pose.x,z:game.c.pose.y,world:w});if(wstate.rain>.60&&wstate.daylight>.25){best=t;break;}}
  if(best==null)throw Error('actual wet OW fixture not found');game.c.weatherElapsed=best;game.c.weather=ctx.qa.RallyWorldWeather.sample(best,{x:game.c.pose.x,z:game.c.pose.y,world:w});actualWeather=game.c.weather;
  if(renderer.prewarmWorld)await renderer.prewarmWorld(f(),()=>{},()=>{});
  renderer.prewarmDamage?.(f());paint('world-wet-damage-intact');
  game.vel=175/3.6;game.gear=3;for(let i=0;i<20&&!D.state(game).wrecked;i++){ctx.qa.RallyWorldWeather.advance(game,1/120);game.tick(1/120,{auto:false,gas:0});}
 }else{
  // Real Sweet Lamb timber barrier instead of the separate dry concrete fixture.
  let station=838,lat=-4.326,p=ctx.qa.ie(game.c,station),px=p[0]+Math.cos(p[3])*lat,pz=p[1]-Math.sin(p[3])*lat,best=null;
  for(const o of game.c.roadside.shapes){if(o.kind!=='timber')continue;const b=o.b,x=(b[0]+b[1])*.5,z=(b[2]+b[3])*.5,d=Math.hypot(px-x,pz-z);if(!best||d<best.d)best={x,z,d};}
  if(!best)throw Error('actual wet stage timber fixture absent');
  for(let j=0;j<8;j++){const p=ctx.qa.ie(game.c,station);station+=Math.max(-2,Math.min(2,Math.sin(p[3])*(best.x-p[0])+Math.cos(p[3])*(best.z-p[1])));}
  const here=ctx.qa.ie(game.c,station);lat=(best.x-here[0])*Math.cos(here[3])-(best.z-here[1])*Math.sin(here[3]);
  game.d=station;game.lat=0;game.yaw=Math.sign(lat)*Math.PI/2;game.vel=0;
  renderer.prewarmDamage?.(f());paint('stage-wet-damage-intact');game.vel=175/3.6;game.gear=3;
  for(let i=0;i<120&&!D.state(game).wrecked;i++)game.tick(1/120,{auto:false,gas:0});
 }
 const st=D.state(game);if(!st.wrecked||st.total<.999)throw Error('genuine wet crash fixture failed '+JSON.stringify({total:st.total,events:st.events?.slice(-1),wall}));
 paint((world?'world':'stage')+'-wet-damage-wrecked');paint((world?'world':'stage')+'-wet-damage-wrecked-roof','roof');paint((world?'world':'stage')+'-wet-damage-wrecked-driver','driver');
 const rs=ctx.RallyDamageRenderQA?.stats??null;
 fs.writeFileSync(out+'-wet-damage.json',JSON.stringify({world,actualWeather:actualWeather?{rain:actualWeather.rain,wetness:actualWeather.wetness,condition:actualWeather.condition,elapsed:actualWeather.elapsed}:null,damage:{total:st.total,wrecked:st.wrecked,catastrophicZone:st.catastrophicZone,catastrophicSeverity:st.catastrophicSeverity,events:st.events?.length,done:game.done,dnf:!!game.damageDNF},renderer:rs,air:renderer.stats.airWeather},null,2));
 if(!rs?.wreckActive||!rs?.wreckDraws||!rs?.wreckWarmRenders)throw Error('wet severe shader did not activate: '+JSON.stringify(rs));
 console.log('ACTUAL WET DAMAGE PASS '+(world?'Open World':'Sweet Lamb')+' '+JSON.stringify(rs));
}
