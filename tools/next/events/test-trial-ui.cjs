'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2]||'trial-build.js','utf8'),a=src.indexOf('const roadData='),b=src.lastIndexOf('(function(root,factory)',a),c=src.indexOf('\n});',a)+4;
const worldEnv=vm.createContext({});vm.runInContext(src.slice(b,c),worldEnv);const world=worldEnv.WorldGeography.create(61),api=require('./trial-core.js'),calls=[],elements=new Map(),pb=new Map();
let ctx;
function make(tag){
 const e={tagName:tag.toUpperCase(),children:[],style:{},attributes:new Map(),disabled:false,value:'',hidden:false,textContent:'',setAttribute(k,v){this.attributes.set(k,v)},appendChild(x){this.children.push(x);if(x.id)elements.set(x.id,x);if(this.tagName==='SELECT'&&!this.value)this.value=x.value;return x},append(...x){x.forEach(v=>this.appendChild(v))},insertBefore(x){return this.appendChild(x)},click(){return this.onclick?.()},get firstChild(){return this.children[0]},get options(){return this.children},get selectedIndex(){return this.children.findIndex(o=>o.value===this.value)},set selectedIndex(i){this.value=this.children[i].value}};
 Object.defineProperty(e,'id',{get:()=>e._id,set:v=>{e._id=v;elements.set(v,e)}});return e;
}
const document={createElement:make,getElementById:id=>elements.get(id)};
for(const id of ['world-map-actions','world-map-car','hud']){const e=make('div');e.id=id;}elements.get('world-map-car').value='works';
const first=api.routes(world)[0],car={c:{world,pose:{x:first.start.x,y:first.start.z,heading:0}}},storage={getItem:k=>pb.get(k)??null,setItem:(k,v)=>pb.set(k,v)};
const e={RallyRegionalTrials:api,RallyStage:{sedan:{id:'works'}},document,console,URL,URLSearchParams,location:{search:'?mode=world',href:'https://example.invalid/?mode=world'},localStorage:storage,performance:{now:()=>123456},Greenvale:{active:false},RallyNav:{followTrialApproach:t=>calls.push(['approach',t.id]),followTrialCourse:t=>calls.push(['course',t.id]),finishTrialCourse:()=>calls.push(['finish']),restoreTrialRoute:()=>calls.push(['restore'])},T:car,Se:false,In:true,Di:s=>s.toFixed(2),rt:()=>calls.push(['resume']),st:s=>calls.push(['toast',s]),switchResidentCar:async id=>{calls.push(['swap',id]);e.RallyStage.sedan.id=id;},history:{state:null,replaceState:(_s,_t,u)=>calls.push(['url',u])}};
ctx=vm.createContext(e);
const x=src.indexOf('/* RALLY_REGIONAL_TRIALS_V1 */'),y=src.indexOf('const RallyWorld=(()=>{',x);vm.runInContext(src.slice(x,y)+'\nglobalThis.ui=RegionalTrialsUI;',ctx);
const ui=e.ui;
(async()=>{
 ui.markup(()=>calls.push(['refresh']),(...a)=>calls.push(['launch',...a]),()=>calls.push(['close']));ui.setup(world);ui.openMap();
 assert.equal(document.getElementById('regional-trial-select').value,first.id);
 ui.hud(car);assert.ok(document.getElementById('regional-trial-nearby').textContent.includes(first.name));
 document.getElementById('world-map-car').value='bmw';await document.getElementById('regional-trial-arm').click();
 assert.ok(calls.some(c=>c[0]==='swap'&&c[1]==='bmw'));
 assert.ok(calls.some(c=>c[0]==='approach'&&c[1]===first.id));
 assert.ok(calls.some(c=>c[0]==='close'));assert.ok(!calls.some(c=>c[0]==='launch'));
 assert.strictEqual(car.c.world,world);assert.equal(ui.current().phase,'armed');
 const g=first.start;ui.physics(car,{x:g.x-g.fx*.2,y:g.z-g.fz*.2},g.x+g.fx*.2,g.z+g.fz*.2,1/120);
 assert.equal(ui.current().phase,'running');assert.ok(calls.some(c=>c[0]==='course'&&c[1]===first.id));
 ui.recover();assert.equal(ui.current().valid,false);ui.cancel();assert.equal(ui.current(),null);
 assert.ok(calls.some(c=>c[0]==='restore'));
 // Entering from a non-world menu is the one legitimate initial launch, not
 // an unnecessary second environment load. Deep link is consumed post-boot.
 car.c.world=null;await document.getElementById('regional-trial-arm').click();assert.ok(calls.some(c=>c[0]==='launch'&&c[4]===first.id));
 car.c.world=world;e.location.search='?mode=world&trial='+first.id;e.location.href='https://example.invalid/'+e.location.search;ui.beginDeepLink();assert.equal(ui.current().trial.id,first.id);
 assert.ok(calls.some(c=>c[0]==='url'&&!c[1].includes('trial=')));
 const context=new Proxy({save(){},restore(){}},{get:(o,k)=>o[k]||(()=>{})});
 const canvas={width:1280,height:720,getContext:()=>context,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})};
 ui.render(canvas,{u:0,v:0,size:1});const other=api.routes(world)[1],p=world.worldToMap(other.start.x,other.start.z);assert.ok(ui.pick(canvas,{clientX:p.u*1280,clientY:p.v*720}));assert.equal(document.getElementById('regional-trial-select').value,other.id);
 console.log('PASS opt-in map controls and pins, nearby prompt, resident car fit, checkpoint navigation, recovery/cancel, initial world launch and deep-link consumption. No browser/hardware claim.');
})().catch(e=>{console.error(e);process.exitCode=1});
