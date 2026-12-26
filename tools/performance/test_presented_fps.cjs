const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),s=fs.readFileSync('dist/rally.js','utf8');
const a=s.indexOf('const RallyFPSIndicator=(()=>{'),b=s.indexOf('\n})();',a)+6;let box;
const document={hidden:false,body:{appendChild(x){box=x}},createElement(){return{style:{},setAttribute(){}}}},ctx={URLSearchParams,location:{search:''},document};vm.createContext(ctx);vm.runInContext(s.slice(a,b)+';globalThis.f=RallyFPSIndicator;',ctx);
const f=ctx.f;f.tick(0,true);for(let i=1;i<=60;i++)f.tick(i*1000/60,true,undefined,i%2===0);
assert(box.textContent.startsWith('30.0 FPS'),box.textContent);assert(box.textContent.includes('1% low 30'));
f.hide();f.tick(2000,true);for(let i=1;i<=60;i++)f.tick(2000+i*1000/60,true);
assert(box.textContent.startsWith('60.0 FPS'),box.textContent);
console.log('PASS 60 attempted RAF ticks / 30 actual presentations = 30 FPS and correct 1% low; ordinary 60 FPS unaffected.');
