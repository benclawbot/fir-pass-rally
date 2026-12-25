'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const old=fs.readFileSync('dist/rally-0ab6aa231a94adec.js','utf8'),next=fs.readFileSync('dist/rally-5282734a6d48b7b3.js','utf8');
const source=next.slice(next.indexOf('function vehicleFS(k){'),next.indexOf('function makeTracks(')).trim();
assert(next.includes(source));
function isolate(s){const a=s.indexOf('function vehicleFS(k){'),b=s.indexOf('pixel=vec4(displayColour(col),alpha);',a);assert(a>=0&&b>a);return [s.slice(0,a),s.slice(b)];}
assert.deepEqual(isolate(next),isolate(old),'change escaped vehicle fragment shader');
assert(source.includes('if(paint){')&&source.includes('coatEnv=linearColour(localIBL(R,clearRough*.64))'));
assert(source.includes('float clear=paint?(1.-mud*.87)')&&source.includes('smoothstep(.045,.22,chroma)'));
assert(source.includes('garageSample(oldProbe')&&source.includes('garageSample(probe'));
assert(source.includes('float radiance=1.45+2.65*smoothstep(.08,.62,bright)')&&source.includes('coated=coatEnv*Fcoat'));
assert(source.includes('rough=paint?paintGloss:metal?.29:lens?.21:glass?.16:rubber?.88'));
assert(source.includes('float lit=emissive*stop;'));
console.log('PASS vehicle-only shader update, sharp real-world clearcoat, dark saturated paint, dirt and matte trim retained, brakes unchanged.');
