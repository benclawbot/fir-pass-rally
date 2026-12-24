/* Native render contract for local body-reflection updates.
   RALLY_CAR=i20 RALLY_SEAT=chase RALLY_PROBE_TRACE=1 RALLY_DEVICE=touch \
     RALLY_GPU_PROFILE=hardware RALLY_WIDTH=780 RALLY_HEIGHT=420 \
     node tools/trace_stage.cjs 420 /tmp/car-probe dist/rally.js ouninpohja
   node tools/test_vehicle_reflections.cjs /tmp/car-probe.json
   python tools/replay_stage.py /tmp/car-probe
   Last step runs actual GLSL, checks framebuffer feedback, and renders every frame. */
'use strict';
const fs=require('fs'),assert=require('assert/strict');
const trace=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),cmd=trace.commands;
const body=cmd.find(c=>c[0]==='shaderSource'&&c[2].includes('garageProbeCoord'));
assert(body&&body[2].includes('directBRDF')&&body[2].includes('GGX'.toLowerCase()));
assert(body[2].includes('garageSample(oldProbe')&&body[2].includes('garageSample(probe'));
const rows=[];let seq=[];
for(const c of cmd){
 if(c[0]!=='qaStageFrame'){seq.push(c);continue}
 const blend=seq.filter(v=>v[0]==='uniform4f'&&v[1]?.s==='probeBlend').at(-1);
 assert(blend,'missing immutable probe blend');
 const prev=seq.filter(v=>v[0]==='uniform4f'&&v[1]?.s==='previousOrigin').at(-1),
   next=seq.filter(v=>v[0]==='uniform4f'&&v[1]?.s==='currentOrigin').at(-1),
   tiles=seq.filter(v=>v[0]==='viewport'&&v[3]===blend[3]&&v[4]===blend[3]).map(v=>v[1]/blend[3]),
   slots=Object.fromEntries(seq.filter(v=>v[0]==='uniform1i'&&['probe','oldProbe'].includes(v[1]?.s)).map(v=>[v[1].s,v[2]]));
 assert(prev&&next&&Object.keys(slots).length===2);
 rows.push({frame:c[1],tiles,blend:blend[2],prev:prev.slice(2,5),next:next.slice(2,5),slots});seq=[];
}
assert.equal(rows.length,17);
assert.deepEqual(rows[0].tiles,[0,1,2,3,4,5]);
for(let i=1;i<=14;i++){
 assert.deepEqual(rows[i].tiles,[(i-1)%6],'chase cost or schedule changed at '+i);
 assert(rows[i].blend>=0&&rows[i].blend<=1);
 // Published probe position is held stable until the whole six-face capture completes.
 if(i%6)assert.deepEqual(rows[i].next,rows[i-1].next);
 else{
  assert(Math.hypot(...rows[i].next.map((x,j)=>x-rows[i-1].next[j]))>.1,'probe not following car');
  assert.notEqual(rows[i].slots.probe,rows[i].slots.oldProbe);
 }
}
assert.deepEqual(rows[16].tiles,[0,1,2,3,4,5]);
assert.deepEqual(rows[16].prev,rows[16].next,'stale cockpit reflection reused by chase');
console.log('PASS real render stream: complete first probe, one face per steady chase frame, immutable origins until publication, clean cockpit/chase recapture.');
