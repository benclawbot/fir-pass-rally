'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.env.RALLY_TEST_SOURCE||'dist/rally.js','utf8');
const segment=src.split('/* CAMERA_EXPOSURE_V40 */')[1].split('/* END_CAMERA_EXPOSURE_V40 */')[0];
const cut=src.indexOf(';function Es(r,e,t)');assert(cut>0);
const ctx={TextDecoder,URLSearchParams,console};vm.runInNewContext(src.slice(0,cut)+';globalThis.qa={Sn,ie,RallyStage};})();',ctx);
vm.runInNewContext(segment,ctx);
const {photoExposureStep,photoFocusDepth}=ctx;
const initialize=(ambient,night=false)=>photoExposureStep(null,{t:0,ambient},night,false);
assert.equal(initialize(.9).ev,0);assert.equal(initialize(.48,true).ev,0);
assert.equal(initialize(.06).ev,.30);assert.equal(initialize(4).ev,-.22);
assert.equal(initialize(.06,true).ev,.08);assert.equal(initialize(4,true).ev,-.08);
let curves=[];
for(const hz of [30,60,120]){let x=initialize(.9);for(let i=1;i<=hz;i++){const next=photoExposureStep(x,{t:i/hz,ambient:.4},false);assert(next.ev>=x.ev&&next.ev<.30);x=next;}curves.push(x.ev);}
assert(Math.max(...curves)-Math.min(...curves)<1e-10,'exposure varies with frame rate');
let x=initialize(.4);for(let i=1;i<=100;i++){const next=photoExposureStep(x,{t:i/100,ambient:1.5},false);assert(next.ev<=x.ev&&next.ev>=-.22);x=next;}
assert.equal(photoExposureStep(x,{t:0,ambient:.9},false).ev,0,'backward seek resets exposure');
assert.equal(photoExposureStep(x,{t:20,ambient:.9},false,true).ev,0,'camera cut resets exposure');
assert.equal(photoExposureStep(x,{t:x.time,ambient:.20},false).ev,x.ev,'paused frame does not adapt');
const model=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],vp=model.slice();vp[15]=12;
assert.equal(photoFocusDepth({cinematic:true,vehicle:{model},world:vp}),12);
assert.equal(photoFocusDepth({cinematic:false,vehicle:{model},world:vp}),0);
assert.equal(photoFocusDepth({cinematic:true,vehicle:{model},world:[NaN]}),0);
const lens=fs.readFileSync('tools/stages/optics.js','utf8');
assert(src.includes(lens),'readable lens module differs from runtime');
assert(lens.includes('cinematic==1 && frame.a>.94')&&lens.includes('step(.94,other.a)')&&lens.includes('abs(nz-z)/max(z,1.)'),'replay depth/coverage gating missing');
assert(!segment.includes('readPixels'));
console.log('PASS V40 bounded, frame-rate invariant camera exposure; replay-only depth/coverage-aware focus; no CPU framebuffer readback. 30/60/120 Hz adaptation and seek/paused behavior tested.');
