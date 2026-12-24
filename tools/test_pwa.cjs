/* Contract test using the deployed manifest, icons and both production scripts.
   Services are deterministic in-memory adapters, not an Android installation. */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const root='dist/',html=fs.readFileSync(root+'index.html','utf8'),script=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],manifest=JSON.parse(fs.readFileSync(root+'manifest.webmanifest'));
const origin='https://rally.example.test/',u=path=>new URL(path,origin).href;
function png(file,side){const bytes=fs.readFileSync(root+file);assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),side);assert.equal(bytes.readUInt32BE(20),side);}
assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'landscape');assert(manifest.name&&manifest.short_name);
for(const purpose of ['any','maskable'])for(const size of [192,512]){
 const row=manifest.icons.find(i=>i.purpose===purpose&&i.sizes===size+'x'+size);assert(row&&row.type==='image/png');png(row.src,size);
}
png('icons/apple-touch.png',180);png('icons/favicon.png',64);
assert(/rel="manifest" href="manifest.webmanifest"/.test(html));assert(/rel="icon"[^>]+href="icons\/favicon.png"/.test(html));
assert(/id="install-app"[^>]* hidden/.test(html));assert(html.indexOf('id="install-app"')>html.indexOf('id="demo"')&&html.indexOf('id="install-app"')<html.indexOf('id="instruments"'));
const handlers={},db=new Map(),fetches=[];let online=true,replacement=null,claimed=false,mockLarge=0;
class MemCache{
 constructor(){this.rows=new Map()}
 key(req){return typeof req==='string'?req:req.url}
 async put(req,res){this.rows.set(this.key(req),res.clone())}
 async match(req){return this.rows.get(this.key(req))?.clone()}
 async delete(req){return this.rows.delete(this.key(req))}
 async keys(){return [...this.rows.keys()].map(url=>({url}))}
}
const caches={async open(key){if(!db.has(key))db.set(key,new MemCache);return db.get(key)},async keys(){return [...db.keys()]},async delete(key){return db.delete(key)}};
const mockFetch=async req=>{
 const url=typeof req==='string'?req:req.url;fetches.push(url);
 if(!online)throw new TypeError('offline');
 const p=new URL(url).pathname.slice(1);
 if(!p||p==='index.html')return new Response(replacement||html,{headers:{'Content-Type':'text/html'}});
 if(p.startsWith('assets/test-large-'))return new Response(Buffer.alloc(mockLarge,1),{headers:{'Content-Type':'image/png'}});
 if(p==='assets/fallback.json')return new Response('<html>Not found</html>',{headers:{'Content-Type':'text/html'}});
 if(!fs.existsSync(root+p))return new Response('missing',{status:404});
 return new Response(fs.readFileSync(root+p),{headers:{'Content-Type':p.endsWith('.js')?'text/javascript':'application/octet-stream'}});
};
const self={location:{href:u('sw.js?entry='+script)},registration:{scope:origin},addEventListener:(key,fn)=>{handlers[key]=fn},clients:{claim:async()=>{claimed=true}}};
vm.runInContext(fs.readFileSync(root+'sw.js','utf8'),vm.createContext({self,caches,fetch:mockFetch,crypto:crypto.webcrypto,URL,Response,Headers,Uint8Array,Set}));
async function dispatch(key,event={}){
 const pending=[];let response;
 handlers[key]({...event,waitUntil:p=>pending.push(p),respondWith:p=>response=p});
 const result=response&&await response;await Promise.all(pending);return result;
}
function request(path,mode='cors',client='current',headers={}){const url=/^https?:/.test(path)?path:u(path);return dispatch('fetch',{request:{url,mode,method:'GET',headers:new Headers(headers)},clientId:client,resultingClientId:mode==='navigate'?client:''});}
async function main(){
 await dispatch('install');assert(fetches.every(x=>!x.includes('/assets/')),'installation must not precache stage packs, music or giant assets');
 await dispatch('activate');assert(claimed);const core=[...db.entries()].find(([k])=>k.endsWith(':shell'))[1];assert(await core.match(u(script)));
 const page=await request('','navigate');assert((await page.text()).includes(script));
 const stage=JSON.parse(fs.readFileSync(root+'assets/stage-tour/manifest.json')).find(x=>x.id==='fafe');
 const pack='assets/stage-tour/'+stage.pack;
 assert((await request(pack)).ok);assert((await request('assets/course.json?b=5')).ok);
 assert((await request('assets/fallback.json')).ok); // host fallback is not cached
 assert.equal(await request('https://elsewhere.example.test/image.png'),undefined,'third-party traffic not intercepted');
 assert.equal(await request(pack,'cors','current',{range:'bytes=0-15'}),undefined,'partial responses not intercepted');
 assert.equal(await request('assets/sample.mp3'),undefined,'music never collected');
 // First visit before activation: recover only scene assets from the observed list.
 await dispatch('message',{data:{type:'fir-cache-visited',entry:script,stage:'fafe',urls:[u(pack),u('assets/asphalt.jpg?b=5'),'https://elsewhere.example.test/x.png',u('assets/no-such.mp3')]},source:{id:'current'}});
 assert(fetches.includes(u('assets/asphalt.jpg?b=5')));assert(!fetches.some(x=>x.includes('elsewhere.example')||x.endsWith('.mp3')));
 online=false;
 const offline=await request('?stage=fafe','navigate');assert((await offline.text()).includes(script));
 const launch=await request('','navigate');assert.equal(launch.status,302);assert(launch.headers.get('location').endsWith('?stage=fafe'));
 assert((await request(pack)).ok);assert((await request('assets/course.json?b=5')).ok);assert((await request('assets/asphalt.jpg?b=5')).ok);
 await assert.rejects(request('assets/fallback.json'));
 // A freshly released HTML and different client must never read this generation's mutable assets.
 online=true;replacement=html.replace(script,'rally-0000000000000000.js');const fresh=await request('','navigate','new');assert((await fresh.text()).includes('rally-0000000000000000.js'));
 online=false;await assert.rejects(request('assets/course.json?b=5','cors','new'));
 online=true;replacement=null;
 // Bounds checked using genuine response body byte lengths, not file extension/count alone.
 mockLarge=11*1024*1024;for(let i=0;i<9;i++)await request('assets/test-large-'+i+'.png');
 const data=[...db.entries()].find(([k])=>k.endsWith(':assets'))[1];let bytes=0;for(const k of await data.keys())bytes+=Number((await data.match(k)).headers.get('x-fir-bytes'));assert(bytes<=80*1024*1024&&data.rows.size<=144);
 console.log('PASS: stable manifest and all six icon sizes, same-origin scope, verified runtime, online-first shell, offline selected stage, strict cross-release cache partition, unvisited Stage exclusion, non-scene/partial exclusion, 80 MiB byte cap.');
 // No native install prompt unless the environment actually advertises one.
 const events={},clicks={},b={hidden:true,addEventListener:(k,f)=>{clicks[k]=f}},boot={hidden:true},controller={scriptURL:u('sw.js?entry='+script),postMessage:m=>{assert.equal(m.entry,script)}};
 let prompt=0,registered=0,prevented=0;
 const nav={serviceWorker:{controller,ready:Promise.resolve(),register(url,opt){assert(url.endsWith(script));assert.equal(opt.scope,'./');registered++;return Promise.resolve()},addEventListener(){}}};
 vm.runInContext(fs.readFileSync(root+'pwa.js','utf8'),vm.createContext({document:{getElementById:id=>id==='boot'?boot:b,scripts:[{getAttribute:()=>script}]},navigator:nav,matchMedia:()=>({matches:false}),window:{isSecureContext:true},location:{href:origin},URL,performance:{getEntriesByType:()=>[]},MutationObserver:class{observe(){}},addEventListener:(k,f)=>{events[k]=f}}));
 events.DOMContentLoaded();assert.equal(registered,1);assert(b.hidden&&prompt===0);
 events.beforeinstallprompt({preventDefault(){prevented++},prompt(){prompt++;return Promise.resolve()},userChoice:Promise.resolve({outcome:'accepted'})});
 assert.equal(prevented,1);assert(!b.hidden&&prompt===0);
 await clicks.click();assert.equal(prompt,1);assert(b.hidden);events.appinstalled();assert(b.hidden);
 console.log('PASS: no automatic install prompt; browser event reveals button, tap invokes prompt, installed hides it.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
