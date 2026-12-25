'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const file=process.argv[2]||'dist/rally.js',src=fs.readFileSync(file,'utf8');
const cut=src.indexOf('var Cn=');const o={console,TextDecoder,URLSearchParams,location:{search:''},matchMedia:()=>({matches:false}),innerWidth:896,innerHeight:512,devicePixelRatio:1,addEventListener(){},document:{createElement:()=>({getContext:()=>({})})}};
vm.runInNewContext(src.slice(0,cut)+';globalThis.api={st:RallyStage,w:RallyWorldWeather,W:RallyWorld,R:WorldRender,l:typeof WorldLake!=="undefined"?WorldLake:null,earth:Pi,road:Fs};})();',o);
const {st,w,W,R,l,earth,road}=o.api, stage=W.createCourse().stage;
let wrc=0;for(const stg of st.all)for(const [name,code] of [['Forest floor',earth],['Asphalt',road]]){
 const race=st.shade(name,code,stg);assert(!race.includes('rwCarGroundVisibility')&&!race.includes('rwOpenShade'));wrc++;
}
const withDetached=src.includes('const RallyWorldDetachedShadowV63=');
for(const [name,code]of [['Forest floor',earth],['Asphalt',road]]){
 let s=R.shade(name,st.shade(name,code,stage));if(l)s=l.shade(name,s);s=w.shade(name,s,false,true);
 assert(s.includes('float rwCarGroundVisibility(')&&s.includes('float rwCarVis=')&&s.includes('*sun*vehicleVisibility;'));
 if(name==='Forest floor'&&src.includes('float rwCarVis=(tag==2||(tag>=50&&tag<=58))')){assert(s.includes('float rwCarVis=(tag==2||(tag>=50&&tag<=58))&&passKind==0?rwCarGroundVisibility(P):1.'));assert(s.includes('if((tag==2||(tag>=50&&tag<=58))&&passKind==0)c=footprint(c,P,direct);'));}
 assert(s.includes('.21*outer+.49*under+.55*contact')&&!s.includes('color*=1.-(1.-light)*lit'));
 assert(s.includes('return fill+key+headlamps')&&s.includes('z3=1.-texture(carDepth'));
 assert.equal(s.includes('rwOpenShade=smoothstep(1.1,8.4,separation);'),withDetached);
}
assert(src.includes('res=stage?.world?(small?384:768):(small?256:512)'));
console.log(JSON.stringify({worldGroundReceivers:2,unchangedWRCSolarReceivers:wrc,stageRes:[256,512],worldRes:[384,768],detachedScenery:withDetached}));
