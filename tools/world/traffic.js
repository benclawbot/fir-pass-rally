/* Deterministic, local two-way traffic for the world road graph. Distances in metres. */
globalThis.RallyWorldTraffic=(()=>{
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // High-detail licensed street meshes only. Stable paint palettes preserve
 // realistic manufacturers' hues without adding model packs or draw calls.
 const byType={bmw:{length:4.67,width:1.88,speed:22},ferrari:{length:4.70,width:1.98,speed:24}};
 const palettes={
  bmw:[[.20,.40,.69],[.69,.72,.75],[.82,.82,.79],[.12,.14,.17],[.52,.12,.15],[.15,.32,.23],[.30,.37,.44]],
  ferrari:[[.826686593,0,.091636901],[.88,.65,.08],[.56,.58,.61],[.86,.85,.80],[.13,.15,.19],[.826686593,0,.091636901],[.18,.30,.53]]
 };
 function paintFor(kind,id){const colors=palettes[kind];return colors?colors[(Math.imul(id+1,2654435761)>>>0)%colors.length]:null;}
 function locate(e,s,dir=1){
  const p=e.points; s=clamp(s,0,e.length);let lo=0,hi=p.length-1;
  while(hi-lo>1){let m=(lo+hi)>>1;if(p[m].distance<=s)lo=m;else hi=m;}
  const a=p[lo],b=p[hi],t=clamp((s-a.distance)/Math.max(.001,b.distance-a.distance),0,1),h=Math.atan2(b.x-a.x,b.z-a.z)+(dir<0?Math.PI:0);
  const lane=e.width*.25;
  // Taper lane offset near nodes to negotiate narrow turning arcs smoothly.
  const offset=lane*clamp(Math.min(s,e.length-s)/Math.max(8,e.width*.88),0,1);
  return {x:lerp(a.x,b.x,t)+Math.cos(h)*offset,z:lerp(a.z,b.z,t)-Math.sin(h)*offset,y:lerp(a.y,b.y,t),heading:wrap(h),pitch:Math.atan2((b.y-a.y)*dir,Math.max(.001,b.distance-a.distance))};
 }
 function create(world,opts={}){
  let cars=[],counter=0,clock=0,spawnClock=0,seed=(opts.seed??6147)>>>0,holds=new Map(),transitions=0,spawns=0;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const max=opts.max??22,requested=(opts.types||['bmw','bmw','bmw','ferrari']).filter(k=>Object.hasOwn(byType,k)),types=requested.length?requested:['bmw','ferrari'];
  const targetSpeed=(e,k)=>Math.min(byType[k].speed,e.surface==='snow'?10:e.surface==='sand'?10:e.major?24:14);
  const pos=(c)=>locate(c.edge,c.s,c.dir);
  const junctionRadius=new Map((world.junctions||[]).map(j=>[j.id,j.radius]));
  const conflictRadius=(node,e)=>Math.min(e.length*.40,junctionRadius.get(node)??Math.max(6,e.width*.72));
  function playerOnRoad(player){if(!player||!world.querySegments)return null;let best=null,d2=Infinity;const x=player.x,z=player.z;for(const seg of world.querySegments(x-12,z-12,x+12,z+12)){const t=clamp(((x-seg.a.x)*seg.dx+(z-seg.a.z)*seg.dz)/seg.len2,0,1),px=lerp(seg.a.x,seg.b.x,t),pz=lerp(seg.a.z,seg.b.z,t),q=(px-x)**2+(pz-z)**2;if(q>=d2)continue;d2=q;const heading=Math.atan2(seg.dx,seg.dz),side=(x-px)*Math.cos(heading)-(z-pz)*Math.sin(heading);best={edge:seg.edge,s:lerp(seg.a.distance,seg.b.distance,t),side,heading};}return best&&d2<(best.edge.width*.55)**2?best:null;}
  function add(e,s,dir,kind){
   if(!Object.hasOwn(byType,kind))return null;const id=counter++;
   const p=locate(e,s,dir),c={id,kind,tint:paintFor(kind,id),edge:e,s,dir,...p,speed:targetSpeed(e,kind)*.65,target:targetSpeed(e,kind),length:byType[kind].length,width:byType[kind].width,roll:0,turn:0,brake:false};
   if(cars.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<(o.length+c.length)*.5+9))return null;
   cars.push(c);spawns++;return c;
  }
  function spawn(player){
   const radius=opts.radius??650;
   let near=world.queryRoads(player.x-radius,player.z-radius,player.x+radius,player.z+radius);
   if(!near.length)return;
   for(let tries=0;tries<36&&cars.length<max;tries++){
    const e=near[Math.floor(random()*near.length)],s=10+random()*Math.max(0,e.length-20),dir=random()<.5?-1:1,kind=types[Math.floor(random()*types.length)],p=locate(e,s,dir),d=Math.hypot(p.x-player.x,p.z-player.z);
    if(d>115&&d<radius)add(e,s,dir,kind);
   }
  }
  function route(c){
   const node=world.nodes[c.dir>0?c.edge.b:c.edge.a],choices=[];
   for(const id of node.links){const e=world.edges[id];if(e===c.edge)continue;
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
   // A node remains reserved until its owner leaves the shared turn
   // footprint. This prevents opposing cars occupying the tapered center.
   for(const [node,claim] of holds){const c=cars.find(o=>o.id===claim.id),p=world.nodes[node];if(!c||Math.hypot(c.x-p.x,c.z-p.z)>claim.radius+c.length*.5+2)holds.delete(node);}
   const candidates=new Map();
   for(const c of cars){const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a,radius=conflictRadius(node,c.edge);
    if(end<radius+c.length*.5+2&&(!candidates.has(node)||end<candidates.get(node).end))candidates.set(node,{id:c.id,end,radius});
   }
   for(const [node,claim] of candidates)if(!holds.has(node))holds.set(node,claim);
   const projected=playerOnRoad(player);
   const previous=cars.map(c=>({...c}));
   for(const c of cars){
    let desired=c.target;const end=c.dir>0?c.edge.length-c.s:c.s,node=c.dir>0?c.edge.b:c.edge.a;
    if(end<42){c.plan??=route(c);const nxt=locate(c.plan.edge,c.plan.dir>0?Math.min(16,c.plan.edge.length):Math.max(0,c.plan.edge.length-16),c.plan.dir);
      const turn=Math.abs(wrap(nxt.heading-c.heading));desired=Math.min(desired,Math.max(4,13-3.7*turn)+Math.max(0,end-8)*.44);
      if(holds.has(node)&&holds.get(node).id!==c.id&&end<40)desired=Math.min(desired,Math.sqrt(Math.max(0,end-conflictRadius(node,c.edge)-c.length*.5-1.0)*4.2));
    }
    const ahead=(o)=>{
     const dx=o.x-c.x,dz=o.z-c.z;let along=dx*Math.sin(c.heading)+dz*Math.cos(c.heading),lateral=Math.abs(dx*Math.cos(c.heading)-dz*Math.sin(c.heading));
     // Use true arc length for vehicles already in our lane. A tight bend
     // can hide a stopped lead car from a straight-line heading cone.
     if(o.edge===c.edge&&o.dir===c.dir){along=(o.s-c.s)*c.dir;lateral=0;}
     else if(o===player&&projected?.edge===c.edge){
       const lane=c.edge.width*.25*c.dir*clamp(Math.min(projected.s,c.edge.length-projected.s)/Math.max(8,c.edge.width*.88),0,1);
       if(Math.abs(projected.side-lane)<(c.width+(o.width||1.8))*.5+.6){along=(projected.s-c.s)*c.dir;lateral=Math.abs(projected.side-lane);}
     }
     const clearance=(c.length+(o.length||4.6))*.5+3;
     if(along>0&&along<Math.max(24,c.speed*2.3)&&lateral<(c.width+(o.width||1.8))*.5+.6){
       const front=o.heading===undefined?0:Math.cos(wrap(o.heading-c.heading))*(o.speed||0);
       desired=Math.min(desired,Math.max(0,front)+Math.sqrt(Math.max(0,along-clearance-c.speed*.25)*4.2));
       if(along<clearance)desired=0;
     }
    };
    for(const o of previous){if(o.id!==c.id)ahead(o);}
    if(player)ahead(player);
    const old=c.speed;c.speed=clamp(old+clamp(desired-old,-7*dt,2.2*dt),0,Math.max(desired,old));
    c.brake=c.speed<old-.02;c.roll+=c.speed*dt/.34;
    let distance=c.speed*dt;
    for(const o of previous){if(o.id===c.id||o.edge!==c.edge||o.dir!==c.dir)continue;const gap=(o.s-c.s)*c.dir-(o.length+c.length)*.5-1.3;if((o.s-c.s)*c.dir>0&&distance>Math.max(0,gap+(o.speed||0)*dt)){distance=Math.max(0,gap+(o.speed||0)*dt);c.speed=Math.min(c.speed,distance/dt);c.brake=true;}}
    if(player&&projected?.edge===c.edge){const lane=c.edge.width*.25*c.dir*clamp(Math.min(projected.s,c.edge.length-projected.s)/Math.max(8,c.edge.width*.88),0,1),ahead=(projected.s-c.s)*c.dir,gap=ahead-(c.length+(player.length||4.6))*.5-.8;if(ahead>0&&Math.abs(projected.side-lane)<(c.width+(player.width||1.8))*.5+.25&&distance>Math.max(0,gap+Math.max(0,(player.speed||0)*Math.cos(wrap((player.heading??c.heading)-c.heading)))*dt)){distance=Math.max(0,gap+Math.max(0,(player.speed||0)*Math.cos(wrap((player.heading??c.heading)-c.heading)))*dt);c.speed=Math.min(c.speed,distance/dt);c.brake=true;}}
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
 return {create,active,byType,locate,paintFor};
})();
