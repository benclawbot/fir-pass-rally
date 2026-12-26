const fs=require('fs'),vm=require('vm'),{performance}=require('perf_hooks');
const src=fs.readFileSync(process.argv[2],'utf8');const ctx={console,TextDecoder,URLSearchParams,performance,atob:b=>Buffer.from(b,'base64').toString('binary'),location:{search:'?qa=1&mode=world&x=-11246&z=-2602'},matchMedia:()=>({matches:false}),addEventListener(){}};vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.qa={RallyWorld,RallyWorldWeather,WorldRender};})();',ctx);
const w=ctx.qa.RallyWorld.createCourse().world, T=ctx.RallyWorldTraffic,M=ctx.qa.RallyWorldWeather;
let matches=[];
search: for(const e of w.edges) {
 if(!(e.length>300)||!e.major)continue;
 for(let s=100;s<e.length-160;s+=100){
  const a=T.locate(e,s,1), points=[s+15,s+34,s+52,s+100,s+130].map((p,i)=>T.locate(e,p,i%2===0?-1:1));
  const err=Math.max(...points.map(p=>Math.abs(Math.atan2(Math.sin(p.heading-a.heading),Math.cos(p.heading-a.heading))%Math.PI)).map(v=>Math.min(v,Math.PI-v)));
  if(err>.13)continue;
  const steep=Math.max(...points.map(p=>Math.abs(p.pitch)));if(steep>.06)continue;
  const timings={};for(let t=0;t<10800;t+=45){const z=M.sample(t,{x:a.x,z:a.z,world:w});if(z.lamps>.95&&z.rain<.05&&z.fog<.25)timings.night??={t,z};if(z.lamps===0&&z.rain===0&&z.daylight>.65)timings.day??={t,z};if(z.lamps>.1&&z.lamps<.9&&z.rain<.05)timings.dusk??={t,z};if(z.lamps>.15&&z.rain>.3&&z.daylight>.1)timings.rain??={t,z};}
  if(Object.keys(timings).length<4)continue;
  matches.push({edge:e.id,s,heading:a.heading,x:a.x,z:a.z,surface:e.surface,err,points:points.map(p=>({x:p.x,z:p.z,heading:p.heading,pitch:p.pitch})),timings:Object.fromEntries(Object.entries(timings).map(([k,{t,z}])=>[k,{t,daylight:z.daylight,rain:z.rain,lamps:z.lamps,hour:z.hour,condition:z.condition}]))});if(matches.length>=1)break search;
 }
}
matches.sort((a,b)=>a.err-b.err);console.log(JSON.stringify(matches.slice(0,5),null,2)); 
