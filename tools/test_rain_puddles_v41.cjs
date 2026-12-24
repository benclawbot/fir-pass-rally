'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const old=fs.readFileSync('dist/rally-e3045239a8257695.js','utf8'),now=fs.readFileSync('dist/rally.js','utf8');
function boot(src){const c={TextDecoder,URLSearchParams,console};vm.runInNewContext(src.slice(0,src.indexOf(';function Es(r,e,t)'))+';globalThis.qa={Sn,RallyStage};})();',c);return c.qa;}
const b=boot(old),a=boot(now);
const normalize=s=>s.replace(/\s+/g,'');
for(const st of a.RallyStage.all){
 const stage=st.id==='fir-pass'?undefined:st;
 const before=b.RallyStage.shade('Asphalt','unused',stage),after=a.RallyStage.shade('Asphalt','unused',stage);
 const raining=st.id==='fir-pass'||st.id==='sweet-lamb';
 if(!raining){assert.equal(normalize(after),normalize(before),st.id+' non-rain road changed');continue;}
 assert(after.includes('vec2 roadBasin(vec2 p')&&after.includes('float slot=floor(p.y/span)'));
 assert(after.includes('water=max(water,.985*puddle)')&&after.includes('strength=mix(strength,.52+.43*glance,puddle)'));
 assert(after.includes('textureLod(mirrorTex,at,level)')&&after.includes('mirror*vec4(P,1.)'),'puddles use actual world mirror');
 assert(after.includes('dropCell=floor(P.xy*2.4)')&&after.includes('radius-7.1*info.x+phase'),'world-space animated ring normal');
 assert(after.includes('smoothstep(.91,.985,n.z)'),'pool placement reduced on steep slopes');
 if(st.id==='sweet-lamb')assert(after.includes('collector*=1.-ford;')&&after.includes('water=mix(water*.72,water,ford);'),'real water crossing preserved');
 const lines=after.split('float poolRand')[1].split('void main(){')[0];
 assert(!lines.includes('eye.')&&!lines.includes('info.x'),'puddle shape moves with camera/time');
}
const road=fs.readFileSync('tools/stages/road.js','utf8');
assert(now.includes(road),'road module differs from shipped bundle');
// Only the road shader module may change; no drivetrain, braking or spray
// physics or camera and audio settings are re-tuned by a material edit.
const start='// Surface zones are the tyre model\'s zones.',stop='function trackside(k){';
function omitRoad(s){const i=s.indexOf(start),j=s.indexOf(stop,i);assert(i>=0&&j>i);return s.slice(0,i)+s.slice(j);}
assert.equal(omitRoad(now),omitRoad(old),'unexpected changes outside road material');
console.log('PASS: rain-only puddle masks use stable route positions, actual mirror, slope guard, original ford and unmodified other six road shaders/entire remaining gameplay runtime.');
