/* Optional app installation. Unsupported/embedded browsers keep ordinary web play. */
(()=>{
 'use strict';
 let offer=null;
 const button=()=>document.getElementById('install-app');
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 function reflect(){const b=button();if(b)b.hidden=standalone()||!offer;}
 addEventListener('beforeinstallprompt',event=>{
  if(standalone())return;event.preventDefault();offer=event;reflect();
 });
 addEventListener('appinstalled',()=>{offer=null;reflect();});
 addEventListener('DOMContentLoaded',()=>{
  reflect();
  button()?.addEventListener('click',async()=>{
   if(!offer)return;
   const choice=offer;offer=null;reflect();
   try{await choice.prompt();await choice.userChoice;}catch{/* Native browser declined. */}
  });
  if(!window.isSecureContext||!navigator.serviceWorker)return;
  const entry=[...document.scripts].map(s=>s.getAttribute('src')).find(s=>/^rally-[a-f0-9]{16}\.js$/.test(s||''));
  if(!entry)return;
  const service=navigator.serviceWorker,boot=document.getElementById('boot');
  let sent=false;
  function visited(){
   const controller=service.controller;
   if(sent||!controller||new URL(controller.scriptURL).searchParams.get('entry')!==entry||!boot?.hidden)return;
   sent=true;
   // Only fetches observed on this page, not a catalogue download. SW filters
   // local scene assets, ignores remote links, streaming sounds and music.
   const urls=performance.getEntriesByType('resource').filter(r=>r.responseStatus===undefined||r.responseStatus===200).map(r=>r.name);
   controller.postMessage({type:'fir-cache-visited',entry,urls,stage:new URL(location.href).searchParams.get('stage')||'fir-pass'});
  }
  service.addEventListener('controllerchange',visited);
  // Boot can hide after registration, and registration can finish after boot.
  const observer=new MutationObserver(visited);
  if(boot)observer.observe(boot,{attributes:true,attributeFilter:['hidden']});
  service.register('sw.js?entry='+encodeURIComponent(entry),{scope:'./',updateViaCache:'none'}).then(()=>service.ready).then(visited).catch(()=>{});
 });
})();
