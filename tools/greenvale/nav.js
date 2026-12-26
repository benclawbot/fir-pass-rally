const RallyNav=(()=>{
 const el=id=>document.getElementById(id),blue='#39f8ec',gold='#ffda65';
 let start,finish,plan,route,active,editing='from',moveStart=false,installed=false,done=false,prevTick=-1,lastRoute=-2000,rIndex=0,prevGauge='',world;
 const pos=()=>({x:T.c.pose.x,z:T.c.pose.y});
 const dist=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(1)+' km';
 const snap=p=>{const r=world.nearestRoad(p.x,p.z);return {x:r.x,z:r.z}};
 function follow(r){route=r;rIndex=0;done=false;prevTick=-1}
 function save(u,d){for(const k of ['tx','tz'])u.searchParams.delete(k);if(d){u.searchParams.set('tx',d.x.toFixed(3));u.searchParams.set('tz',d.z.toFixed(3))}}
 function setup(w){
  if(installed)return;
  world=w;installed=true;
  const p=new URLSearchParams(location.search);
  if(T.c.world){
   el('hud').classList.add('free');el('nav-open').hidden=false;el('mini-wrap').hidden=false;
   if(Greenvale.active){
    const e=w.edges[310],at=s=>e.points.find(q=>q.distance>=s);
    follow(rallyRoute(w,at(180),at(1745)))
   }else if(p.has('tx')&&p.has('tz')&&Number.isFinite(+p.get('tx'))&&Number.isFinite(+p.get('tz')))follow(rallyRoute(w,pos(),{x:+p.get('tx'),z:+p.get('tz')}))
  }
 }
 function edit(value){
  editing=value;
  for(const k of ['from','to'])el('nav-'+k).setAttribute('aria-pressed',String(k===editing));
 }
 function begin(center,redraw){
  active=!!T.c.world;start=active?pos():snap(center);finish=route&&!done?route.finish:null;moveStart=false;
  plan=finish?rallyRoute(world,start,finish):null;
  edit(active?'to':'from');
  el('nav-from').onclick=()=>{edit('from');redraw()};
  el('nav-to').onclick=()=>{edit('to');redraw()};
  el('nav-reset').onclick=()=>{finish=null;plan=null;moveStart=false;start=active?pos():snap(center);edit(active?'to':'from');redraw()};
 }
 function pick(p){
  if(editing==='from'){start=snap(p);moveStart=true;edit('to')}else finish=snap(p);
  plan=finish?rallyRoute(world,start,finish):null;
 }
 function apply(launch,close){
  if(finish&&!plan)return;
  if(active&&!moveStart&&el('world-map-car').value===RallyStage.sedan.id&&!Greenvale.active){
   follow(plan);const u=new URL(location.href);save(u,finish);history.replaceState(history.state,'',u.href);close();if(Se)rt(false)
  }else launch(start,false,finish);
 }
 function overlay(canvas,view){
  const c=canvas.getContext('2d'),xy=p=>{const b=world.worldToMap(p.x,p.z);return[(b.u-view.u)*canvas.width/view.size,(b.v-view.v)*canvas.height/view.size]};
  c.save();c.lineJoin=c.lineCap='round';
  if(plan){
   c.beginPath();plan.points.forEach(p=>c.lineTo(...xy(p)));
   for(const [size,col] of [[9,'#0a2438'],[5,blue]]){c.strokeStyle=col;c.lineWidth=size;c.stroke()}
  }
  function mark(p,s,col){const [x,y]=xy(p);c.beginPath();c.arc(x,y,13,0,Math.PI*2);c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle='#0a1b26';c.stroke();c.textAlign='center';c.font='bold 16px Arial';c.fillStyle='#071821';c.fillText(s,x,y+6)}
  mark(start,'A',gold);if(finish)mark(finish,'B',blue);
  c.restore();
  el('nav-info').textContent=finish?(plan?dist(plan.length)+'  ·  '+Math.max(1,Math.round(plan.time/60))+' min  ·  Fastest by road':'No connected road. Pick another point.'):(editing==='from'?'Select a starting road':'Pick a destination or drive freely');
  el('world-map-spawn').disabled=!!finish&&!plan;
  el('world-map-spawn').textContent=finish?'Start route':Greenvale.active&&!moveStart?'Free drive':active&&!moveStart?'Resume drive':'Drive from A';
 }
 function progress(p,now){
  if(!route||done)return null;
  let pts=route.points,near=Infinity,n=0;
  for(let i=0;i<pts.length;i++){
   const d=(p.x-pts[i].x)**2+(p.z-pts[i].z)**2;
   if(d<near){near=d;n=i}
  }
  if(near>32*32&&now-lastRoute>1200&&!Greenvale.active){
   const next=rallyRoute(world,p,route.finish);lastRoute=now;
   if(next){follow(next);pts=route.points;n=0}
  }
  rIndex=n;const left=route.length-pts[n].m,turn=route.cues.find(t=>t.m>pts[n].m+6);
  if(Math.hypot(route.finish.x-p.x,route.finish.z-p.z)<15){done=true;return 'Arrived'}
  const goal=pts[Math.min(pts.length-1,n+5)],q=T.c.pose.heading;
  const back=(goal.x-p.x)*Math.sin(q)+(goal.z-p.z)*Math.cos(q)<-5;
  return back?'Turn around':near>32*32?'Rejoin road':turn&&turn.m-pts[n].m<400?turn.text+' in '+dist(turn.m-pts[n].m):dist(left)+' to go';
 }
 function mini(car,now){
  const p=pos(),h=car.c.pose.heading,s=Math.sin(h),c=Math.cos(h),v=el('mini-road'),ctx=v.getContext('2d');
  const status=progress(p,now),label=done?'Arrived':status;
  el('nav-line').hidden=!label;if(label&&el('nav-line').textContent!==label)el('nav-line').textContent=label;
  const k=120/(300+Math.min(290,Math.abs(car.vel)*5)),xy=(x,z)=>[128+((x-p.x)*c-(z-p.z)*s)*k,157-((x-p.x)*s+(z-p.z)*c)*k];
  ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,256,256);
  ctx.save();ctx.beginPath();ctx.arc(128,128,126,0,Math.PI*2);ctx.clip();
  const region=180/k,roads=world.querySegments(p.x-region,p.z-region,p.x+region,p.z+region);
  const stroke=(color,width)=>{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()};
  ctx.lineCap=ctx.lineJoin='round';
  for(const major of [false,true]){
   ctx.beginPath();for(const seg of roads)if(!!seg.edge.major===major){ctx.moveTo(...xy(seg.a.x,seg.a.z));ctx.lineTo(...xy(seg.b.x,seg.b.z))}
   stroke('#16202880',major?8:5);stroke(major?'#fffdf3da':'#f8f5e9ad',major?5.8:3.5);
  }
  if(route&&!done){
   ctx.beginPath();const pts=route.points;
   for(let i=Math.max(0,rIndex-2);i<pts.length&&pts[i].m<pts[rIndex].m+region*2.5;i++)ctx.lineTo(...xy(pts[i].x,pts[i].z));
   stroke('#063941',10);stroke(blue,6);
   const [x,y]=xy(route.finish.x,route.finish.z);
   ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();stroke('#0d2132',2);
  }
  ctx.restore();
  ctx.beginPath();ctx.moveTo(128,139);ctx.lineTo(141,170);ctx.lineTo(128,165);ctx.lineTo(115,170);ctx.closePath();
  stroke('#14202c',5);ctx.fillStyle='white';ctx.fill();
  ctx.textAlign='center';ctx.font='bold 15px Arial';ctx.lineWidth=3;ctx.strokeStyle='#13202c';ctx.strokeText('N',128+109*s,133+109*c);ctx.fillText('N',128+109*s,133+109*c);
 }
 function gauge(car){
  const speed=Math.round(Math.hypot(car.vel,car.side)*3.6),rev=Math.round(Math.min(9,car.rev/1000)*32)/32,key=speed+' '+rev+' '+car.gear;
  if(prevGauge===key)return;prevGauge=key;
  const v=el('tach'),g=v.getContext('2d'),angle=r=>Math.PI*(.77+r*1.46/9),pt=(r,k)=>[132+k*Math.cos(angle(r)),132+k*Math.sin(angle(r))];
  g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,264,264);g.textAlign='center';g.textBaseline='middle';
  const arc=(a,b,w,col)=>{g.beginPath();g.arc(132,132,120,angle(a),angle(b));g.strokeStyle=col;g.lineWidth=w;g.stroke()};
  arc(0,9,1.6,'#ffffff80');arc(7.5,9,5,'#ff3854');arc(0,rev,3.3,rev>7.5?'#ff7353':'#ffdc7a');
  for(let i=0;i<=45;i++){
   const t=i/5;g.beginPath();g.moveTo(...pt(t,117));g.lineTo(...pt(t,i%5?114:108));g.strokeStyle=i%5?'#ffffff69':'#fff';g.lineWidth=i%5?1:2;g.stroke();
   if(i%5===0){g.fillStyle='#fff';g.font='600 13px Arial';g.fillText(t,...pt(t,95))}
  }
  g.beginPath();g.moveTo(...pt(rev,89));g.lineTo(...pt(rev,124));g.strokeStyle='white';g.lineWidth=4;g.stroke();
  g.fillStyle='white';g.font='bold italic 38px Arial';g.fillText(car.gear<0?'R':car.gear,132,104);
  g.font='bold 11px Arial';g.fillText('GEAR',132,132);g.fillText('KM/H',132,230);
  g.save();g.translate(131,184);g.scale(.79,1);g.font='italic 83px Arial';g.fillText(String(speed),0,0);g.restore();
 }
 function tick(car){
  if(T.demo)return;
  const now=performance.now(),chase=ze==='chase';
  if(el('tach').hidden===chase){el('tach').hidden=!chase;el('hud').classList.toggle('with-dial',chase)}
  if(chase)gauge(car);
  if(T.c.world&&installed&&(prevTick<0||now-prevTick>=74)){prevTick=now;mini(car,now)}
 }
 return {setup,begin,edit,pick,apply,overlay,tick,save};
})();

