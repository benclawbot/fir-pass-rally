/* Optional QA: use the actual V62 event/asset/GL recorder, advancing the
   production free-drive simulation via steering/throttle, not moving the
   camera between stills. Nine camera samples capture a single continuous run. */
const fs=require('node:fs'),path=require('node:path');
const base=fs.readFileSync(path.join(__dirname,'trace_world_v62.cjs'),'utf8'),anchor='if(process.env.RALLY_RENDER_BENCH){';if(!base.includes(anchor))throw Error('trace entry changed');
const drive=`if(process.env.WORLD_FLORA_DRIVE==='1'){
 const W=game.c.world,tr=[];
 const first=W.nearestRoad(game.c.pose.x,game.c.pose.y,35);if(!first)throw Error('not a road');
 const dir=Math.cos(game.c.pose.heading-first.heading)>0?1:-1;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 game.vel=18.75;game.gear=3;
 for(let step=0;step<=480;step++){
  const P=game.c.pose,r=W.nearestRoad(P.x,P.y,45);if(!r)throw Error('lost road');
  if(step%60===0){
   renderer.paint(game.frame(aspect,'chase'));
   const k=tr.length;
   commands.push(['qaStageFrame',k,'world-drive']);
   tr.push({frame:k,time:step/120,x:P.x,z:P.y,heading:P.heading,kph:game.vel*3.6,
    clearance:r.width*.5-r.distance,hits:game.hits||0,distance:game.worldDistance||0,
    instances:JSON.parse(JSON.stringify(renderer.stats.world?.vegetation||{}))});
  }
  if(step===480)break;
  const look=14+game.vel*.37,at=clamp(r.distanceAlong+dir*look,0,r.edge.length-.001),A=r.edge.points;
  let lo=0,hi=A.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(A[m].distance<=at)lo=m;else hi=m;}
  const t=clamp((at-A[lo].distance)/(A[hi].distance-A[lo].distance),0,1),dx=A[lo].x+(A[hi].x-A[lo].x)*t-P.x,dz=A[lo].z+(A[hi].z-A[lo].z)*t-P.y;
  const cross=Math.cos(P.heading)*dx-Math.sin(P.heading)*dz;
  const turn=clamp(Math.atan2(5.5*cross,Math.max(4,dx*dx+dz*dz))/(.465/(1+.0044*game.vel*game.vel)),-.75,.75);
  game.tick(1/120,{gas:game.vel<18.7?.43:.18,turn,auto:true});
 }
 if(!(tr.at(-1).distance>50)||tr.some(v=>v.clearance<-.4||v.hits))throw Error('drive failed '+JSON.stringify(tr));
 fs.writeFileSync(out+'-drive.json',JSON.stringify(tr,null,2));console.log('Nine native samples of',tr.at(-1).distance.toFixed(2),'m continuous controlled drive. No contacts.');
}else `;
module._compile(base.replace(anchor,drive+anchor),__filename);
