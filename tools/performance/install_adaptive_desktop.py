from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/rally.js')
s=p.read_text()
def rep(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f'{s.count(a)}: {a[:120]}')
 s=s.replace(a,b,1)
# Start at exactly V74's Auto pixel budget. Stable, sustained PC headroom
# can grow the actual scene and output all the way to native (capped 2880×1800).
rep("return {q,auto,capLong,capShort,scale:software?Math.min(scale,1):scale,min:world&&auto&&!touch?.65:q===0?.45:q===1?.52:.60,max:software||world&&!touch?1:touch?1.04:1.16,msaa:!touch&&!software&&!integrated&&q===3,target:touch?33.33:16.67};",
"""let max=software||world&&!touch?1:touch?1.04:1.16;
  const boost=auto&&!touch&&!software;
  if(boost){const w=globalThis.innerWidth||1600,h=globalThis.innerHeight||1000,dpr=globalThis.devicePixelRatio||1,
    long=Math.max(w,h),short=Math.min(w,h),start=Math.min(Math.max(1,dpr),1600/long,1000/short),native=Math.min(Math.max(1,dpr),2880/long,1800/short);
    max=Math.max(1,Math.round(native/start*100)/100);}
  return {q,auto,boost,capLong,capShort,scale:software?Math.min(scale,1):scale,min:world&&auto&&!touch?.65:q===0?.45:q===1?.52:.60,max,msaa:!touch&&!software&&!integrated&&q===3,target:touch?33.33:16.67};""")
rep("""const pixel=Math.min(Math.max(1,dpr||1),cw/w,ch/h);
  const outputW=Math.max(1,Math.floor(w*pixel)),outputH=Math.max(1,Math.floor(h*pixel));
  const eff=Math.min(scale,cw/outputW,ch/outputH);return{outputW,outputH,sceneW:Math.max(1,Math.round(outputW*eff)),sceneH:Math.max(1,Math.round(outputH*eff))};""","""const pixel=Math.min(Math.max(1,dpr||1),cw/w,ch/h);
  const baseW=Math.max(1,Math.floor(w*pixel)),baseH=Math.max(1,Math.floor(h*pixel));
  if(p.boost){
    const maxW=Math.min(maxSize,w>=h?2880:1800),maxH=Math.min(maxSize,w>=h?1800:2880),
      native=Math.min(Math.max(1,dpr||1),maxW/w,maxH/h),
      eff=Math.min(scale,(w*native)/baseW,(h*native)/baseH),
      sceneW=Math.max(1,Math.round(baseW*eff)),sceneH=Math.max(1,Math.round(baseH*eff));
    return {outputW:Math.max(baseW,sceneW),outputH:Math.max(baseH,sceneH),sceneW,sceneH};
  }
  const outputW=baseW,outputH=baseH;
  const eff=Math.min(scale,cw/outputW,ch/outputH);return{outputW,outputH,sceneW:Math.max(1,Math.round(outputW*eff)),sceneH:Math.max(1,Math.round(outputH*eff))};""")
rep('if(avg>p.target*1.10){slow++;fast=0;}else if(avg<p.target*1.025){fast++;slow=0;}else{slow=0;fast=0;}','if(avg>p.target*1.10){slow++;fast=0;}else if(avg<p.target*1.025&&(!p.boost||sample<p.target*1.20)){fast++;slow=0;}else{slow=0;fast=0;}')
rep('if(cooldown===0&&(severe>=3||(slow>=15&&rawHistory.length>=5))){','if((cooldown===0&&(severe>=3||(slow>=15&&rawHistory.length>=5)))||(severe>=3&&avg>p.target*3)){')
rep('}else if(fast>=210&&cooldown===0){scale=Math.min(p.max,Math.round((scale+.04)*100)/100);fast=slow=severe=0;}','}else if(fast>=(p.boost?480:210)&&cooldown===0){const increased=Math.min(p.max,Math.round((scale+.04)*100)/100);if(increased>scale&&p.boost)cooldown=180;scale=increased;fast=slow=severe=0;}')
p.write_text(s)
