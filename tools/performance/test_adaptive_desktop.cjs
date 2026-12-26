'use strict';const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const s=fs.readFileSync('dist/rally.js','utf8'),a=s.indexOf('globalThis.GraphicsSettings=(()=>{'),b=s.indexOf('\n})();',a)+6;
function test(w,h,touch=false){const c={URLSearchParams,location:{search:'?mode=world&graphics=auto'},navigator:{userAgent:touch?'Android':'Chrome'},matchMedia:()=>({matches:touch}),innerWidth:w,innerHeight:h,devicePixelRatio:1};vm.createContext(c);vm.runInContext(s.slice(a,b),c);c.GraphicsSettings.configure(touch,false,true,'Intel Iris Xe');return c.GraphicsSettings;}
const g=test(2560,1600);let st=g.initial(),B=g.budget(2560,1600,1,16384,st.scale);assert.equal(B.outputW,1600);assert.equal(B.sceneW,1408);
for(let n=0;n<480;n++)st=g.step(st,16.67);assert(st.scale>.88);
for(let n=0;n<12000;n++)st=g.step(st,16.67);B=g.budget(2560,1600,1,16384,st.scale);assert.equal(B.sceneW,2560);assert.equal(B.sceneH,1600);
const saved=st.scale;st=g.step(st,140);for(let i=0;i<20;i++)st=g.step(st,16.67);assert.equal(st.scale,saved,'one isolated hitch cannot resize targets');
for(let i=0;i<35;i++)st=g.step(st,42);assert(st.scale<saved,'sustained load reduces resolution');const after=st.scale;for(let i=0;i<100;i++)st=g.step(st,16.67);assert.equal(st.scale,after,'recovery uses a sustained interval');
let misses=g.initial();for(let i=0;i<70;i++)misses=g.step(misses,i%3===2?33.34:16.67);assert(misses.scale<.88,'regular missed refreshes must reduce rendering cost even if median remains 16.67ms');
const m=test(960,540,true);let sm=m.initial();for(let i=0;i<12;i++)sm=m.step(sm,298.4);assert.equal(sm.scale,.45,'severe mobile overload still adapts');
console.log('PASS desktop initial 1408×880; sustained headroom reaches 2560×1600; isolated hitch ignored; prolonged pressure adapts; mobile severe stall responds');
