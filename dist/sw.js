/* Fir Pass Rally: release-specific, same-origin offline support.
   Each registration URL binds this worker to the immutable HTML entry script.
   New releases wait until previous clients close. No all-stage precache. */
'use strict';
const base=new URL(self.registration.scope),entry=new URL(self.location.href).searchParams.get('entry');
if(!/^rally-[a-f0-9]{16}\.js$/.test(entry||''))throw Error('Missing release identity');
const absolute=path=>new URL(path,base).href,ns='fir-pass-rally-pwa-',prefix=ns+'v1:'+entry+':';
const CORE=prefix+'shell',DATA=prefix+'assets',META=prefix+'metadata';
const shell='index.html',htmlKey=absolute(shell),limit=80*1024*1024,maxEntries=144,maxFile=12*1024*1024;
const staticFiles=['manifest.webmanifest','pwa.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch.png','icons/favicon.png','favicon.ico'];
const entryOf=html=>html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)?.[1];
const ok=r=>r.ok&&r.status===200&&!r.redirected;
const network=url=>fetch(url,{cache:'no-store'});
function localPath(url){
 let u;try{u=new URL(url);}catch{return '';}
 if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return '';
 return u.pathname.slice(base.pathname.length);
}
function stageAsset(url){
 const p=localPath(url);
 return /^assets\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:bin\.gz|raw\.gz|json|webp|png|jpg|jpeg)$/i.test(p);
}
function full(r){return ok(r)&&!r.headers.get('content-range')&&!/text\/html/i.test(r.headers.get('content-type')||'');}
const clientKey=id=>absolute('__fir_private/client/'+id),lastStageKey=absolute('__fir_private/last-stage');
let writes=Promise.resolve();
async function bindClient(id){
 if(!id)return;
 const m=await caches.open(META);
 await m.put(clientKey(id),new Response(entry));
 // Bound the metadata even across many closed tabs or interrupted navigations.
 const keys=(await m.keys()).filter(k=>k.url.includes('/client/'));
 while(keys.length>128)await m.delete(keys.shift());
}
async function bound(id){
 if(!id)return false;
 const found=await (await caches.open(META)).match(clientKey(id));
 return found&&await found.text()===entry;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const [page,runtime]=await Promise.all([network(htmlKey),network(absolute(entry))]);
 if(!ok(page)||entryOf(await page.clone().text())!==entry||!full(runtime))throw Error('Release changed during install');
 // A hashed entry must actually contain those bytes, not a fallback page or previous runtime.
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await runtime.clone().arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
 if(entry!=='rally-'+digest.slice(0,16)+'.js')throw Error('Release integrity check failed');
 const c=await caches.open(CORE);
 await c.put(htmlKey,page);await c.put(absolute(entry),runtime);
 await Promise.all(staticFiles.map(async p=>{const r=await network(absolute(p));if(!full(r))throw Error('Missing application asset: '+p);await c.put(absolute(p),r);}));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(ns)&&!name.startsWith(prefix))await caches.delete(name);
 await self.clients.claim();
})()));
async function navigation(event){
 const url=new URL(event.request.url);
 let response;
 try{response=await network(event.request);}catch{}
 if(response){
  // Always ask the server which version it serves; never show a cached shell online.
  if(ok(response)&&entryOf(await response.clone().text())===entry)await bindClient(event.resultingClientId||event.clientId).catch(()=>{});
  // A fresh, different release uses its own worker and cannot read/write this release's cache.
  return response;
 }else{
  const c=await caches.open(CORE),saved=await c.match(htmlKey);
  if(!saved)return new Response('Fir Pass Rally needs an internet connection for its first launch.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  if(!url.searchParams.has('stage')){
   const last=await (await caches.open(META)).match(lastStageKey);
   const id=last&&await last.text();
   if(id&&id!=='fir-pass'&&/^[a-z-]{1,40}$/.test(id)){url.searchParams.set('stage',id);return Response.redirect(url.href,302);}
  }
  await bindClient(event.resultingClientId||event.clientId).catch(()=>{});
  return saved;
 }
}
function store(request,response){
 // Return the fetched response without delaying play; serialize cache trimming.
 // Store actual decoded length, not an untrusted compressed HTTP Content-Length.
 const task=writes.catch(()=>{}).then(async()=>{
  if(!full(response))return;
  const body=await response.arrayBuffer(),bytes=body.byteLength;
  if(!bytes||bytes>maxFile)return;
  const c=await caches.open(DATA),old=await c.match(request);
  if(old)await c.delete(request);
  const keys=await c.keys(),items=[];let size=0;
  for(const key of keys){
   const r=await c.match(key),n=Number(r?.headers.get('x-fir-bytes')||maxFile);
   size+=n;items.push([key,n]);
  }
  while(items.length&&(size+bytes>limit||items.length>=maxEntries)){
   const [key,n]=items.shift();await c.delete(key);size-=n;
  }
  const headers=new Headers(response.headers);headers.delete('content-encoding');headers.delete('content-length');headers.set('x-fir-bytes',String(bytes));
  await c.put(request,new Response(body,{status:200,headers}));
 });
 writes=task;return task.catch(()=>{});
}
async function asset(event){
 const request=event.request;
 if(!await bound(event.clientId).catch(()=>false))return fetch(request);
 const c=await caches.open(DATA).catch(()=>null);
 const cached=c&&await c.match(request).catch(()=>null);
 // Versioned URLs may be served immediately. Mutable assets revalidate online
 // and cached bytes remain scoped to the exact runtime generation.
 if(cached&&/-[a-f0-9]{10,16}\./.test(localPath(request.url)))return cached;
 try{
  const response=await fetch(request);
  if(full(response))event.waitUntil(store(request,response.clone()));
  return response;
 }catch(err){if(cached)return cached;throw err;}
}
self.addEventListener('fetch',event=>{
 const req=event.request,p=localPath(req.url);
 if(req.method!=='GET'||req.headers.has('range')||(!p&&new URL(req.url).href!==absolute('')&&!new URL(req.url).href.startsWith(absolute('')+'?')))return;
 if(req.mode==='navigate'&&(p===''||p===shell)){event.respondWith(navigation(event));return;}
 if(p===entry||staticFiles.includes(p)){
  event.respondWith((async()=>{
   const c=await caches.open(CORE).catch(()=>null),cached=c&&await c.match(absolute(p)).catch(()=>null);
   // Shell files cannot be mixed with an updated app document.
   if(cached&&(p===entry||await bound(event.clientId).catch(()=>false)))return cached;
   return fetch(req);
  })());return;
 }
 if(stageAsset(req.url))event.respondWith(asset(event));
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='fir-cache-visited'||event.data.entry!==entry||!event.source?.id)return;
 event.waitUntil((async()=>{
  await bindClient(event.source.id);
  // The first page might have obtained its assets before service-worker activation.
  // Reuse only its own visited, successful scene requests: never other Tour stages.
  const urls=[...new Set(Array.isArray(event.data.urls)?event.data.urls:[])].filter(u=>typeof u==='string'&&stageAsset(u)).slice(0,maxEntries);
  let complete=true;const c=await caches.open(DATA);
  for(const url of urls){
   if(await c.match(url))continue;
   try{const r=await fetch(url);if(full(r)){await store(url,r);if(!await c.match(url))complete=false;}else complete=false;}catch{complete=false;}
  }
  if(complete&&urls.length&&/^[a-z-]{1,40}$/.test(event.data.stage||'')){
   await (await caches.open(META)).put(lastStageKey,new Response(event.data.stage));
  }
 })());
});
