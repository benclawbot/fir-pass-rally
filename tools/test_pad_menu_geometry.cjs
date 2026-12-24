'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('dist/index.html','utf8'),entry=html.match(/<script src="(rally-[a-f0-9]{16}\.js)"/)[1],src=fs.readFileSync('dist/'+entry,'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(src.slice(src.indexOf('/* GAMEPAD_MENU */'),src.indexOf('function Zs(){'))+'; globalThis.test={padMenu,movePadFocus};',ctx);
const {padMenu,movePadFocus}=ctx.test;
function testLayout(name,positions){
 const items=positions.map(([id,left,top,width,height])=>({id,getBoundingClientRect:()=>({left,top,width,height})}));
 for(const start of items){
  const seen=new Set([start]),queue=[start];
  while(queue.length){padMenu.focus=queue.shift();for(const direction of ['up','down','left','right']){if(['steering-sensitivity','handling-balance'].includes(padMenu.focus.id)&&['left','right'].includes(direction))continue;const target=movePadFocus(items,direction);assert.ok(items.includes(target));if(!seen.has(target)){seen.add(target);queue.push(target)}}}
  assert.equal(seen.size,items.length,name+': every option must be reachable from '+start.id)
 }
 console.log(name,items.length,'controls mutually reachable');
}
for(const [w,h] of [[390,844],[844,390],[1366,768]]){
 const left=17, bottom=h-105;
 testLayout('Preview '+w+'x'+h,[['drive',left,bottom,142,44],['stages',left+151,bottom+6,73,32],...['mode','camera','sound',...(w<=680?[]:['full']),'pause'].map((id,i,a)=>[id,w-17-(a.length-i)*42,12,38,38])]);
 const columns=w<=680?3:5;
 const pauseActions=['resume','recover','restart','watch','stages','cars','gearbox','brake-assist','vibration'].map((id,i)=>[18+i%columns*112,h*.7+Math.floor(i/columns)*48,104,40]);
 const fieldWidth=Math.min(w-36,596);
 testLayout('Pause '+w+'x'+h,[...pauseActions,['steering-sensitivity',18,80,fieldWidth,40],['handling-balance',18,140,fieldWidth,40],['handling-reset',18+fieldWidth-118,190,118,38]]);
 testLayout('Finish '+w+'x'+h,['again','replay','stages'].map((id,i)=>[18+i*112,h*.45,104,40]));
 const portrait=w<540,tw=portrait?(w-40)/2:Math.min(245,w*.25);
 testLayout('Stage chooser '+w+'x'+h,[['back',w-60,10,38,38],...Array.from({length:8},(_,i)=>['stage'+i,18+(i%2)*(tw+6),60+Math.floor(i/2)*65,tw,60]),['confirm',portrait?18:18+2*(tw+6),portrait?450:210,142,40]])
}
