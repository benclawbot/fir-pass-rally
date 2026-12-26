/* RALLY_REGIONAL_TRIALS_V1 */
const RegionalTrialsUI=(()=>{
 const oldPoint={x:0,z:0},newPoint={x:0,z:0};
 const api=globalThis.RallyRegionalTrials,session=api.createSession({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
 let select,armButton,cancelButton,info,pins=[],world,overlayEl,nearbyEl,markers=[],lastNear=0,lastHUD=0,lastLabel='',padSelection=false;
 const el=id=>document.getElementById(id),current=()=>session.state,active=()=>session.active;
 const id=()=>select?.value||api.catalog[0].id;
 const time=n=>n==null?'—':Di(n);
 function arm(trial){session.arm(trial);RallyNav.followTrialApproach(trial);lastHUD=0;lastLabel='';}
 function cancel(){if(!current())return;session.cancel();RallyNav.restoreTrialRoute();if(overlayEl)overlayEl.hidden=true;lastLabel='';}
 function reset(){if(current()){session.invalidate('Restarted run');cancel()}}
 function recover(){session.invalidate('Recovered car')}
 function physics(car,old,x,z,dt){
  if(!active())return;
  oldPoint.x=old.x;oldPoint.z=old.y;newPoint.x=x;newPoint.z=z;
  const changed=session.tick(oldPoint,newPoint,dt,RallyStage.sedan.id);
  if(changed==='started')RallyNav.followTrialCourse(session.state.trial);
  if(changed==='finished'){RallyNav.finishTrialCourse();lastHUD=0;}
 }
 function setup(w){
  if(world===w)return;world=w;
  markers=api.catalog.map(spec=>({spec,...api.atEdge(w.edges[spec.edge],spec.from)}));
  // Build once on menu-open world or an explicit trial deep link, not during
  // free-roam physics or ordinary streaming. The base world remains untouched.
 }
 function beginDeepLink(){
  if(T.c.world&&!Greenvale.active){
   const wanted=new URLSearchParams(location.search).get('trial');
   if(wanted){const trial=api.get(world,wanted);if(trial)arm(trial);const u=new URL(location.href);u.searchParams.delete('trial');history.replaceState(history.state,'',u.href);}
  }
 }
 function hud(car){
  const e=current(),now=performance.now();
  if(!e){
   if(now-lastNear<600)return;lastNear=now;
   if(!T.c.world||!world||Se||!In){if(nearbyEl)nearbyEl.hidden=true;return;}
   const p=car.c.pose;let nearest=null,d2=140*140;
   for(const m of markers){const d=(p.x-m.x)**2+(p.y-m.z)**2;if(d<d2){nearest=m;d2=d}}
   if(!nearest){if(nearbyEl)nearbyEl.hidden=true;return;}
   if(!nearbyEl){
    nearbyEl=document.createElement('div');nearbyEl.id='regional-trial-nearby';
    nearbyEl.style.cssText='position:fixed;top:max(6%,48px);left:50%;transform:translateX(-50%);background:#0b1b22ed;border-left:4px solid #ffd764;padding:7px 12px;color:#ffde8b;font:600 clamp(10px,1.2vw,14px) monospace;text-align:center;pointer-events:none;z-index:3';
    el('hud').appendChild(nearbyEl);
   }
   const text='TRIAL NEARBY  ·  '+nearest.spec.name+'  ·  Open navigation (N)';
   if(nearbyEl.textContent!==text)nearbyEl.textContent=text;nearbyEl.hidden=false;return;
  }
  if(nearbyEl&&!nearbyEl.hidden)nearbyEl.hidden=true;if(now-lastHUD<120)return;lastHUD=now;
  if(!overlayEl){
   overlayEl=document.createElement('div');overlayEl.id='regional-trial-hud';
   overlayEl.style.cssText='position:fixed;top:max(6%,48px);left:50%;transform:translateX(-50%);background:#0b1b22ed;border-left:4px solid #ffd764;padding:8px 14px;color:white;font:700 clamp(11px,1.2vw,16px) monospace;pointer-events:none;text-align:center;line-height:1.45;letter-spacing:.025em;z-index:3;max-width:88vw';
   el('hud').appendChild(overlayEl);
  }
  overlayEl.hidden=Se||!In;
  const g=e.trial.gates[e.next],p=car.c.pose,d=g?Math.round(Math.hypot(p.x-g.x,p.y-g.z)):0;
  const heading=g?Math.atan2(g.x-p.x,g.z-p.y)-p.heading:0,delta=Math.atan2(Math.sin(heading),Math.cos(heading)),arrow=Math.abs(delta)>1.9?'TURN BACK':delta<-.22?'↖':delta>.22?'↗':'↑';
  const title=e.trial.name.toUpperCase();
  const detail=e.phase==='armed'?'START GATE · '+arrow+' '+d+' m · Cross forward to start':e.phase==='running'?time(e.elapsed)+' · CKPT '+e.next+'/'+(e.trial.gates.length-1)+' · '+arrow+' '+d+' m':time(e.elapsed)+' · '+(e.record?'NEW PERSONAL BEST':e.valid?'FINISHED':'UNRANKED');
  const pb=e.phase==='armed'?session.read(e.trial,RallyStage.sedan.id):e.best;
  const label=title+'\n'+detail+'\n'+(e.valid?'PB '+time(pb):e.reason);
  if(label!==lastLabel){overlayEl.style.whiteSpace='pre-line';overlayEl.textContent=label;lastLabel=label;}
 }
 function openMap(){
  if(!select||!T.c.world)return;
  if(current()){select.value=current().trial.id;return;}
  const p=T.c.pose;let nearest=null,best=140*140;
  for(const m of markers){const d=(p.x-m.x)**2+(p.y-m.z)**2;if(d<best){nearest=m;best=d}}
  if(nearest)select.value=nearest.spec.id;
 }
 function markup(refresh,launch,close){
  if(select)return; // Map panel is created by the existing runtime.
  const footer=el('world-map-actions'),row=document.createElement('div');
  row.id='regional-trial-controls';row.style.cssText='display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:flex-end';
  select=document.createElement('select');select.id='regional-trial-select';select.title='Choose a regional timed event';select.setAttribute('aria-label','Regional trial');select.style.maxWidth='min(260px,48vw)';
  for(const c of api.catalog){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;select.appendChild(o)}
  armButton=document.createElement('button');armButton.type='button';armButton.id='regional-trial-arm';armButton.textContent='Navigate to trial';armButton.style.color='#ffcf65';
  cancelButton=document.createElement('button');cancelButton.type='button';cancelButton.id='regional-trial-cancel';cancelButton.textContent='Leave trial';
  info=document.createElement('small');info.setAttribute('role','status');info.id='regional-trial-info';info.style.cssText='flex-basis:100%;text-align:right;color:#bcd5db';
  row.append(select,armButton,cancelButton,info);footer.insertBefore(row,footer.firstChild);
  select.onchange=()=>{padSelection=false;refresh()};
  armButton.onclick=async()=>{
   if(!world||Greenvale.active||armButton.disabled)return;
   const trial=api.get(world,id());if(!trial)return;
   if(!T.c.world){launch(trial.approach,false,null,trial.id);return;}
   const chosen=el('world-map-car').value;armButton.disabled=true;
   try{if(chosen!==RallyStage.sedan.id)await switchResidentCar(chosen);arm(trial);close();if(Se)rt(false);}
   catch(err){st('Could not start trial: '+err.message);}
   finally{armButton.disabled=false;padSelection=false;}
  };
  cancelButton.onclick=()=>{cancel();refresh()};
 }
 function render(canvas,view){
  if(!select||!world)return;
  const chosen=api.get(world,id()),ctx=canvas.getContext('2d'),r=world.worldToMap;
  const xy=p=>{const q=r(p.x,p.z);return [(q.u-view.u)*canvas.width/view.size,(q.v-view.v)*canvas.height/view.size]};
  pins=[];ctx.save();
  if(chosen){ctx.beginPath();chosen.route.points.forEach((p,i)=>{const v=xy(p);if(!i)ctx.moveTo(...v);else ctx.lineTo(...v)});ctx.strokeStyle='#222038';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#ffce5c';ctx.lineWidth=5;ctx.stroke();}
  for(const trial of api.routes(world)){
   const [x,y]=xy(trial.start);
   if(x<0||y<0||x>canvas.width||y>canvas.height)continue;
   pins.push({id:trial.id,x,y});
   ctx.beginPath();ctx.arc(x,y,trial===chosen?15:12,0,Math.PI*2);ctx.fillStyle=trial===chosen?'#ffce5c':'#344063';ctx.fill();ctx.strokeStyle='#f7e8b4';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=trial===chosen?'#18223b':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px Arial';ctx.fillText(trial.type==='Hill climb'?'▲':'T',x,y+1);
  }
  ctx.restore();
  if(chosen){
   const pb=session.read(chosen,el('world-map-car').value);
   armButton.disabled=!!Greenvale.active;
   armButton.textContent=T.c.world?(current()?(current().trial===chosen?'Retry trial':'Switch trial'):'Navigate to trial'):'Enter Open World at trial';
   cancelButton.hidden=!current();
   info.textContent=Greenvale.active?'Leave Greenvale Sprint before entering another event':(chosen.length/1000).toFixed(2)+' km · '+chosen.surface+' · '+(chosen.elevation>0?'+':'')+Math.round(chosen.elevation)+' m · PB '+time(pb)+' · Y: choose trial';
  }
 }
 function pick(canvas,e){const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*canvas.width/b.width,y=(e.clientY-b.top)*canvas.height/b.height,p=pins.find(p=>Math.hypot(p.x-x,p.y-y)<18);if(!p)return false;select.value=p.id;padSelection=false;return true;}
 function pad(edges,refresh){if(edges[3]){select.selectedIndex=(select.selectedIndex+1)%select.options.length;padSelection=true;refresh();return true}if(edges[0]&&padSelection){padSelection=false;armButton.click();return true}return false}
 return {setup,beginDeepLink,openMap,markup,render,pick,pad,physics,hud,reset,recover,active,current,cancel,focus:()=>[select,armButton,cancelButton].filter(b=>b&&!b.hidden&&!b.disabled)};
})();
