/* Persistent user-selected graphics presets. Auto responds to actual RAF times,
 * including severe stalls. Keep image quality/render cost choice separate from
 * gearbox AUTO and from simulation state. */
globalThis.GraphicsSettings=(()=>{
 'use strict';
 const names=['Low','Medium','High','Ultra'],keys=['low','medium','high','ultra'];
 const normalize=v=>v==='sharp'?'ultra':v==='auto'||keys.includes(v)?v:null;
 let requested='auto';let world=false,touch=false,software=false,fixed=false;
 try{const q=new URLSearchParams(location.search);world=q.get('mode')==='world';fixed=q.get('perfFixed')==='1';requested=normalize(q.get('graphics'))||normalize(globalThis.localStorage?.getItem('rallyWorld.graphics'))||'auto';}catch{}
 try{touch=!!globalThis.matchMedia?.('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent||'');}catch{}
 const level=()=>requested==='auto'?(world&&touch&&!fixed?0:2):keys.indexOf(requested);
 const options={auto:'Auto',low:'Low',medium:'Medium',high:'High',ultra:'Ultra'};
 const configure=(device,soft,isWorld)=>{touch=touch||!!device;software=!!soft;world=!!isWorld;};
 const preset=()=>{
  const q=level(),auto=requested==='auto';
  let capLong=[960,1440,touch?1920:2880,touch?2560:2880][q],capShort=[540,900,touch?1200:1800,touch?1440:1800][q];
  if(software){capLong=Math.min(capLong,1000);capShort=Math.min(capShort,680);}
  const scale=auto?1:[.80,.90,1,1.08][q];
  return {q,auto,capLong,capShort,scale:software?Math.min(scale,1):scale,min:q===0?.45:q===1?.52:.60,max:software?1:touch?1.04:1.16,msaa:!touch&&!software&&q===3,target:touch?33.33:16.67};
 };
 function budget(w,h,dpr,maxSize,scale){
  const p=preset(),cw=Math.min(maxSize,w>=h?p.capLong:p.capShort),ch=Math.min(maxSize,w>=h?p.capShort:p.capLong);
  const pixel=Math.min(Math.max(1,dpr||1),cw/w,ch/h);
  const outputW=Math.max(1,Math.floor(w*pixel)),outputH=Math.max(1,Math.floor(h*pixel));
  const eff=Math.min(scale,cw/outputW,ch/outputH);return{outputW,outputH,sceneW:Math.max(1,Math.round(outputW*eff)),sceneH:Math.max(1,Math.round(outputH*eff))};
 }
 function initial(){const p=preset();return{scale:p.scale,avg:p.target,slow:0,fast:0,severe:0,msaa:p.msaa,cooldown:0}}
 function step(state,ms,visible=true){
  let p=preset();if(!state)state=initial();if(!p.auto||!visible||!Number.isFinite(ms)||ms<=0)return state;
  const sample=Math.min(ms,1000),avg=state.avg+(sample-state.avg)*.18;
  let {scale,slow,fast,severe,msaa,cooldown}=state;cooldown=Math.max(0,cooldown-1);
  severe=sample>p.target*2.7?severe+1:0;
  if(avg>p.target*1.10){slow++;fast=0;}else if(avg<p.target*.78){fast++;slow=0;}else{slow=0;fast=0;}
  if(severe>=2||slow>=10){
    if(msaa){msaa=false;cooldown=300;}
    else{const drop=severe>=2?Math.max(.12,Math.min(.25,scale*(1-Math.sqrt(p.target/Math.max(avg,sample))))):.08;scale=Math.max(p.min,Math.round((scale-drop)*100)/100);}
    slow=fast=severe=0;
  }else if(fast>=180){scale=Math.min(p.max,Math.round((scale+.04)*100)/100);fast=slow=severe=0;}
  return{scale,avg,slow,fast,severe,msaa,cooldown};
 }
 function choose(key){return normalize(key);}
 return Object.freeze({level,preset,budget,initial,step,configure,choose,requested:()=>requested,label:()=>options[requested],effectiveLabel:()=>names[level()],options,storageKey:'rallyWorld.graphics'});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=globalThis.GraphicsSettings;
