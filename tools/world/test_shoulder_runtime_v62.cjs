const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),s=fs.readFileSync(process.argv[2]||'dist/rally.js','utf8');
const ctx={console,TextDecoder,URLSearchParams,location:{search:'?mode=world&car=gr&x=-8962.751086075112&z=-2299.3362381556813'}};
vm.runInNewContext(s.slice(0,s.indexOf('var Cn='))+';globalThis.qa={Sn,RallyWorld,WorldRender};})();',ctx);
const {Sn,RallyWorld,WorldRender}=ctx.qa,c=RallyWorld.createCourse(),g=new Sn(c),x=-8966.675180338218,z=-2293.8440633392484,nx=.5813472982379049,nz=-.8136555283604288,heading=-2.1911798981361343,width=13.2;
let count=0,maxRoll=0,maxRollStep=0,maxWheelDifference=0,last=null,fixture;
for(let d=-1.2;d<=4.2;d+=.05){
 c.pose={x:x+nx*(width*.5+d),y:z+nz*(width*.5+d),heading};g.d=g.lat=g.yaw=0;g.vel=g.side=g.slip=0;g.tick(1/120,{gas:0,brake:0,auto:true});
 const left=RallyWorld.point(c,0,-.85)[2],right=RallyWorld.point(c,0,.85)[2],delta=Math.abs(left-right),cf=g.crossfall;
 assert(Number.isFinite(cf)&&delta<.30);
 maxWheelDifference=Math.max(maxWheelDifference,delta);maxRoll=Math.max(maxRoll,Math.abs(cf));if(last!==null)maxRollStep=Math.max(maxRollStep,Math.abs(cf-last));last=cf;count++;
 if(Math.abs(d-.15)<.025)fixture={pose:c.pose,delta,crossfall:cf,frameFinite:g.frame(16/9,'chase').eye.every(Number.isFinite)};
}
assert(maxRollStep<.015&&fixture.frameFinite);
console.log({actualRuntimeWheelSamples:count,maxWheelDifference,maxRoll,maxRollStep,fixture});
