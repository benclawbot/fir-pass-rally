const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const {loadQA,car,course}=require('./test_handbrake_rotation.cjs'),q=loadQA();
const src=fs.readFileSync('dist/rally.js','utf8');
const Audio=vm.runInNewContext(src.slice(src.indexOf('var Rn=class'),src.indexOf('// Menu music is a separate'))+';Rn',{document:{hidden:false}});
const mix=new Audio(),values=[];
mix.ctx={currentTime:0};mix.limitGain={gain:{setTargetAtTime:v=>values.push(v)}};
for(const auto of [true,false]){
 const t=car(q,course(q,'fir-pass',true),100,0);t.gear=1;
 const run=(count,gas,brake)=>{for(let i=0;i<count;i++)t.tick(1/120,{gas,brake,auto})};
 run(120,1,1);
 assert.equal(t.d,100);assert.equal(t.frontSpin,0);assert(t.rearSpin!==0&&t.limiting);
 mix.update(t,false);assert(values.at(-1)>0);mix.update(t,true);assert.equal(values.at(-1),0);
 run(40,1,0);assert(t.vel>1&&!t.limiting&&!t.burnSpeed);
 run(500,1,0);
 if(auto)assert(t.gear>1);
 else{
  assert(t.vel<13&&t.limiting);mix.update(t,false);assert(values.at(-1)>0);
  assert(t.change(1));run(1,1,0);mix.update(t,false);assert.equal(values.at(-1),0);
  run(240,1,0);assert(t.limiting);run(1,0,0);assert(!t.limiting);
 }
 run(1,1,1);assert(!t.burnSpeed);
 t.recover();assert(!t.burnSpeed&&!t.limiting);
}
console.log('PASS burnout, launch, torque limit, late shift, lift, pause, rolling overlap and reset');
