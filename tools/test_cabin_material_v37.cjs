/* V37 shader-only verification; real renderer captures are separate. */
'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const old=fs.readFileSync('dist/rally-51e79347d1ba7ef3.js','utf8'),s=fs.readFileSync('dist/rally-579311c24dc5bbd4.js','utf8');
const begin='var Os=`#version 300 es',end='`;var cabinCaptureFS=';
function cut(x){const a=x.indexOf(begin),b=x.indexOf(end,a);assert(a>0&&b>a);return {outside:x.slice(0,a)+x.slice(b),cabin:x.slice(a,b)};}
const v=cut(s),baseline=cut(old);
assert.equal(v.outside,baseline.outside,'non-cabin runtime changed');
const helper=fs.readFileSync('tools/materials/cabin_wear.glsl','utf8').trim();
assert(v.cabin.includes(helper));
assert(v.cabin.includes('float resolved=1.-smoothstep(.40,1.22,max(w.x,w.y));'));
assert(v.cabin.includes('fwidth(p)'));
for(const tag of ['tag==7','tag==13','tag==14','groupID==2 && tag==3','groupID==2 && tag==2','tag==6'])assert(v.cabin.includes(tag));
for(const tag of ['tag==0&&groupID==0','tag==15','tag==17','tag==11','tag==12'])assert(v.cabin.includes(tag));
const samplers=x=>x.match(/uniform sampler2D[^;]+;/g);
assert.deepEqual(samplers(v.cabin),samplers(baseline.cabin));
console.log('PASS V37 changes only interior material shading, no additional textures, geometry, animation, camera, physics or audio changes; material detail footprint filtered.');
