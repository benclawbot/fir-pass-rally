/* Deterministic, local two-way traffic for the world road graph. Distances in metres. */
globalThis.RallyWorldTraffic=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const byType={bmw:{length:4.67,width:1.88,speed:22},ferrari:{length:4.70,width:1.98,speed:24},bus:{length:11.4,width:2.48,speed:16},sport:{length:4.35,width:1.92,speed:23},hatch:{length:4.12,width:1.73,speed:18}};
 function locate(e,s,dir=1){
  const p=e.points; s=clamp(s,0,e.length);let lo=0,hi=p.length-1;
  while(hi-lo>1){let m=(lo+hi)>>1;if(p[m].distance<=s)lo=m;else hi=m;}
  const a=p[lo],b=p[hi],t=clamp((s-a.distance)/Math.max(.001,b.distance-a.distance),0,1),h=Math.atan2(b.x-a.x,b.z-a.z)+(dir<0?Math.PI:0);
  const lane=e.width*.25;
  // Taper lane offset near nodes to negotiate narrow turning arcs smoothly.
  const offset=lane*clamp(Math.min(s,e.length-s)/8,0,1);
  return {x:lerp(a.x,b.x,t)+Math.cos(h)*offset,z:lerp(a.z,b.z,t)-Math.sin(h)*offset,y:lerp(a.y,b.y,t),heading:wrap(h),pitch:Math.atan2((b.y-a.y)*dir,Math.max(.001,b.distance-a.distance))};
 }
 function create(world,opts={}){
  let cars=[],counter=0,clock=0,spawnClock=0,seed=(opts.seed??6147)>>>0,holds=new Map(),transitions=0,spawns=0;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const max=opts.max??22,types=opts.types||['hatch','hatch','hatch','bus','bmw','bmw','sport','ferrari'];
  const targetSpeed=(e,k)=>Math.min(byType[k].speed,e.surface==='snow'?10:e.surface==='sand'?10:e.major?24:14);
  const pos=(c)=>locate(c.edge,c.s,c.dir);
  function add(e,s,dir,kind){
   const p=locate(e,s,dir),c={id:counter++,kind,edge:e,s,dir,...p,speed:targetSpeed(e,kind)*.65,target:targetSpeed(e,kind),length:byType[kind].length,width:byType[kind].width,roll:0,turn:0,brake:false};
   if(cars.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<(o.length+c.length)*.5+9))return null;
   cars.push(c);spawns++;return c;
  }
  function spawn(player){
   const radius=opts.radius??650;
   let near=world.queryRoads(player.x-radius,player.z-radius,player.x+radius,player.z+radius);
   if(!near.length)return;
   for(let tries=0;tries<36&&cars.length<max;tries++){
    const e=near[Math.floor(random()*near.length)],s=10+random()*Math.max(0,e.length-20),dir=random()<.5?-1:1,kind=types[Math.floor(random()*types.length)],p=locate(e,s,dir),d=Math.hypot(p.x-player.x,p.z-player.z);
    if(d>115&&d<radius&&(kind!=='bus'||e.major))add(e,s,dir,kind);
   }
  }
  function route(c){
   const node=world.nodes[c.dir>0?c.edge.b:c.edge.a],choices=[];
   for(const id of node.links){const e=world.edges[id];if(e===c.edge||c.kind==='bus'&&!e.major)continue;
    const dir=e.a===node.id?1:-1,p=locate(e,dir>0?Math.min(12,e.length):Math.max(0,e.length-12),dir),delta=Math.abs(wrap(p.heading-c.heading));
    choices.push({edge:e,dir,cost:delta+random()*1.08+(e.major?0:.25)});
   }
   if(!choices.length)return {edge:c.edge,dir:-c.dir};
   choices.sort((a,b)=>a.cost-b.cost);return choices[0];
  }
  function update(dt,player){
   if(!(dt>0&&Number.isFinite(dt)))return;
   dt=Math.min(dt,.12);clock+=dt;spawnClock-=dt;
   if(player&&spawnClock<=0){spawnClock=.8;const r=(opts.radius??650)+180;cars=cars.filter(c=>Math.hypot(c.x-player.x,c.z-player.z)<r);spawn(player);}
   // Junction owner is released after it clears the conflict area or is removed.
   holds.clear();
   for(const c of cars){
    const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a;
    if(end<Math.max(8,c.speed*1.1)&&(!holds.has(node)||end<holds.get(node).end))holds.set(node,{id:c.id,end});
   }
   const previous=cars.map(c=>({...c}));
   for(const c of cars){
    let desired=c.target;const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a;
    if(end<42){c.plan??=route(c);const nxt=locate(c.plan.edge,c.plan.dir>0?Math.min(16,c.plan.edge.length):Math.max(0,c.plan.edge.length-16),c.plan.dir);
      const turn=Math.abs(wrap(nxt.heading-c.heading));desired=Math.min(desired,Math.max(4,13-3.7*turn)+Math.max(0,end-8)*.44);
      if(holds.has(node)&&holds.get(node).id!==c.id&&end<25)desired=Math.min(desired,Math.sqrt(Math.max(0,end-7)*5));
    }
    const ahead=(o)=>{
     const dx=o.x-c.x,dz=o.z-c.z,along=dx*Math.sin(c.heading)+dz*Math.cos(c.heading),lateral=Math.abs(dx*Math.cos(c.heading)-dz*Math.sin(c.heading));
     const clearance=(c.length+(o.length||4.6))*.5+3;
     if(along>0&&along<Math.max(24,c.speed*2.3)&&lateral<(c.width+(o.width||1.8))*.5+.6){
       const front=o.heading===undefined?0:Math.cos(wrap(o.heading-c.heading))*(o.speed||0);
       desired=Math.min(desired,Math.max(0,front)+Math.sqrt(Math.max(0,along-clearance)*4.2));
       if(along<clearance)desired=0;
     }
    };
    for(const o of previous){if(o.id!==c.id)ahead(o);}
    if(player)ahead(player);
    const old=c.speed;c.speed=clamp(old+clamp(desired-old,-7*dt,2.2*dt),0,Math.max(desired,old));
    c.brake=c.speed<old-.02;c.roll+=c.speed*dt/.34;
    let distance=c.speed*dt;
    if(distance>=end){
      const plan=c.plan??route(c),claim=holds.get(node);
      if(claim&&claim.id!==c.id){distance=0;c.speed=0;}
      else {distance-=end;c.edge=plan.edge;c.dir=plan.dir;c.s=c.dir>0?0:c.edge.length;c.plan=null;transitions++;}
    }
    c.s=clamp(c.s+distance*c.dir,0,c.edge.length);
    const p=pos(c),delta=wrap(p.heading-c.heading);c.turn=clamp(delta*2,-.5,.5);c.heading=wrap(c.heading+clamp(delta,-dt*1.65,dt*1.65));c.x=p.x;c.z=p.z;c.y=p.y;c.pitch=p.pitch;
   }
  }
  function visible(x,z,radius=210,limit=10){return cars.filter(c=>Math.hypot(c.x-x,c.z-z)<radius).sort((a,b)=>(a.x-x)**2+(a.z-z)**2-((b.x-x)**2+(b.z-z)**2)).slice(0,limit);}
  // Return oriented capsule collision contacts; integration uses existing impact physics.
  function contacts(x,z,y=0,radius=8){return cars.filter(c=>Math.hypot(c.x-x,c.z-z)<radius+c.length*.5&&Math.abs(c.y-y)<2.7).map(c=>({kind:'traffic',x:c.x,z:c.z,heading:c.heading,r:c.width*.5,length:c.length,speed:c.speed}));}
  return {update,visible,contacts,spawn,add,cars:()=>cars,stats:()=>({cars:cars.length,transitions,spawns,clock})};
 }
 let instance,owner;
 function active(w){if(w!==owner){owner=w;instance=create(w);}return instance;}
 return {create,active,byType,locate};
})();
