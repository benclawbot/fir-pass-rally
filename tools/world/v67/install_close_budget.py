from pathlib import Path
import json,hashlib,shutil,sys
root=Path(sys.argv[1]); source=Path(sys.argv[2]); assets=root/'dist/assets'; manifest=assets/'world-traffic/ferrari.json'
m=json.loads(manifest.read_text()); q=json.loads((source/'evidence/balanced-manifest.json').read_text())
m['npcClose']={k:q[k] for k in ('file','sha256','vertices','triangles')}
f=source/'assets'/Path(q['file']).name; assert hashlib.sha256(f.read_bytes()).hexdigest()==q['sha256']
shutil.copyfile(f,assets/q['file']); manifest.write_text(json.dumps(m,indent=2)+'\n')
policy=(root/'tools/world/v67/close-budget.cjs').read_text(); policy=policy[policy.index('function plan('):policy.index('module.exports')].replace('function plan(','function planCloseBudget(')
for p in [root/'tools/world/traffic-render.js',root/'dist/rally.js']:
 s=p.read_text(); start=s.index('globalThis.RallyWorldTrafficRender=');end=s.index('return {load,create};',start);a=s[start:end]
 def rep(x,y):
  global a
  assert a.count(x)==1,(str(p),x,a.count(x));a=a.replace(x,y)
 rep(' async function load(){',policy+'\n async function load(){')
 rep('const [bytes,far]=await Promise.all([pack(meta.npc||meta),meta.npcFar?pack(meta.npcFar):null]);return [id,{meta,bytes,far}];','const [bytes,far,close]=await Promise.all([pack(meta.npc||meta),meta.npcFar?pack(meta.npcFar):null,meta.npcClose?pack(meta.npcClose):null]);return [id,{meta,bytes,far,close}];')
 rep('return {vao,count:n,meta,textured:stride===28};','return {vao,count:n,vertices:nv,meta,textured:stride===28};')
 rep('for(const [id,{meta,bytes,far}] of Object.entries(data)){','for(const [id,{meta,bytes,far,close}] of Object.entries(data)){')
 rep('far:far?upload(id,far,meta,meta.npcFar):null});','far:far?upload(id,far,meta,meta.npcFar):null,close:close&&!opts.small?upload(id,close,meta,meta.npcClose):null});')
 rep('let capture=null;const localVP=new Float32Array(16);','let capture=null;const localVP=new Float32Array(16);let budget=null,prevPos=new Map(),prevEye=null,elapsed=0;')
 rep('if(!cars.length)return;','''if(!cars.length){budget=null;prevPos.clear();prevEye=null;return;}
   // Same-frame triangle AND vertex cap. Stable hysteresis, one focus,
   // and never replace a stationary inspected model on entry.
   const delta=prevEye?Math.hypot(eye[0]-prevEye[0],eye[1]-prevEye[1]):Infinity;
   const now=frame.t??frame.time??(elapsed+=1/60),limit=opts.small?55:68;
   const specs=cars.map(c=>{const p=models.get(c.kind),d=Math.hypot(c.x-eye[0],c.z-eye[1]),last=prevPos.get(c.id);
    const model=(name)=>p?.[name]?{name,tri:p[name].count/3,vert:p[name].vertices}:null;
    return {id:c.id,distance:d,base:p?.far&&d>limit?model('far'):model('near'),far:model('far'),close:model('close'),
       moving:delta>.04||!last||Math.hypot(c.x-last[0],c.z-last[1])>.04};}).filter(c=>c.base);
   budget=planCloseBudget(specs,budget,{small:opts.small,now,enter:12,exit:16});
   const selected=new Map(budget.items.map(c=>[c.id,c.model]));
   prevPos=new Map(cars.map(c=>[c.id,[c.x,c.z]]));prevEye=eye.slice(0,2);''')
 rep("const pair=models.get(c.kind);if(!pair)continue;const d2=(c.x-eye[0])**2+(c.z-eye[1])**2,limit=opts.small?55:68;const m=pair.far&&d2>limit*limit?pair.far:pair.near;", "const pair=models.get(c.kind);if(!pair)continue;const m=pair[selected.get(c.id)]||pair.near;")
 rep('return {draw,traffic,setProbe};','return {draw,traffic,setProbe,budget:()=>budget};')
 p.write_text(s[:start]+a+s[end:])
