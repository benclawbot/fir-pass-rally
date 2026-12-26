if(process.env.QA_NPC_LAMPS==='1'){
 const T=ctx.RallyWorldTraffic,w=game.c.world,traffic=T.active(w),M=ctx.qa.RallyWorldWeather,D=ctx.RallyDamagePrototype,road=w.edges[6];
 D.setMode('off',true);game.reset(false);traffic.cars().length=0;
 const n=traffic.add(road,120,1,'bmw');if(!n)throw Error('test car unavailable');n.speed=15;n.target=15;const h=n.heading,s=Math.sin(h),c=Math.cos(h);
 game.c.pose={x:n.x-s*9,y:n.z-c*9,heading:h};game.running=true;game.vel=30;game.gear=3;game.rev=3800;game.steer=0;game.yaw=0;game.c.weatherElapsed=45;game.c.weather=M.sample(45,{x:game.c.pose.x,z:game.c.pose.y,world:w});
 if(renderer.prewarmWorld)await renderer.prewarmWorld(game.frame(aspect,'chase'),()=>{},()=>{});renderer.prewarmDamage?.(game.frame(aspect,'chase'));
 let shots=[],frames=[],impactAt=null;
 function paint(label){const f=game.frame(aspect,'chase');if(renderer.paint(f)===false)throw Error('not drawn '+label);commands.push(['qaDamageShot',label]);shots.push({label,t:game.t,playerSpeed:game.vel*3.6,npcSpeed:n.speed*3.6,eye:f.eye,weather:{rain:f.weather.rain,lamps:f.weather.lamps},player:[game.c.pose.x,game.c.pose.y,game.c.pose.heading],npc:[n.x,n.z,n.heading],impact:game.lastTrafficImpact??null});}
 paint('before');for(let i=0;i<120;i++){const prev=game.impactSerial||0;M.advance(game,1/120);game.tick(1/120,{auto:false,gas:0,brake:0,turn:0,slide:0});if(i===20)paint('approach');if((game.impactSerial||0)>prev&&impactAt===null){impactAt=i;paint('impact');}if(impactAt!==null&&i===impactAt+18)paint('after-150ms');if(i===119)paint('one-second');frames.push({i,t:game.t,playerSpeed:game.vel*3.6,npcSpeed:n.speed*3.6,impact:game.impactSerial||0,player:[game.c.pose.x,game.c.pose.y,game.c.pose.heading],npc:[n.x,n.z,n.heading]});}
 if(impactAt===null)throw Error('real impact not triggered');fs.writeFileSync(out+'-collision.json',JSON.stringify({impactAt,shots,frames},null,2));console.log('PRODUCTION Rear-end crash at '+impactAt+', visual captures='+shots.length);
}
