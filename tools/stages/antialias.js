// V47: output stays at device-pixel resolution; render scale is a separate
// budget, allowed to supersample, and changes only after sustained pressure.
// The cap bounds memory at very large/high-DPI window sizes.
function rallyPixelBudget(width,height,dpr,software,touch,maxSize,scale){
 const capW=Math.min(maxSize,software?1000:touch?1920:2880);
 const capH=Math.min(maxSize,software?680:touch?1200:1800);
 const pixel=Math.min(Math.max(1,dpr||1),capW/width,capH/height);
 const outputW=Math.max(1,Math.floor(width*pixel)),outputH=Math.max(1,Math.floor(height*pixel));
 const effective=Math.min(scale,capW/outputW,capH/outputH);
 return {outputW,outputH,sceneW:Math.max(1,Math.round(outputW*effective)),sceneH:Math.max(1,Math.round(outputH*effective))};
}
function rallyResolutionStep(state,ms,touch,software,preferSharp=false){
 const max=software?1:touch?1.04:1.16,min=software?.76:touch?.80:.84;
 if(!state)state={scale:1,fast:0,slow:0,avg:16.67,msaa:preferSharp&&!touch&&!software,cooldown:0};
 if(!(ms>0&&ms<=250))return {...state,fast:0,slow:0};
 const avg=state.avg+(ms-state.avg)*.075;
 let {scale,fast,slow,msaa,cooldown}=state;
 cooldown=Math.max(0,cooldown-1);
 // 60 fps is the target, not the display refresh rate. Ignore isolated
 // stalls; require a sustained run of frames, then allow recovery.
 if(avg>19.8){slow++;fast=0;}else if(avg<16.95){fast++;slow=0;}else{fast=0;slow=0;}
 // First remove optional multisample cost, not resolution. Try it again
 // only after a long stable recovery, avoiding repeated visual oscillations.
 if(slow>=48&&msaa&&!preferSharp){msaa=false;cooldown=900;slow=fast=0;}
 if(slow>=72){scale=Math.max(min,Math.round((scale-.08)*100)/100);slow=fast=0;}
 if(fast>=210){
  if(!touch&&!software&&!msaa&&cooldown===0)msaa=true;
  else if(scale<max)scale=Math.min(max,Math.round((scale+.04)*100)/100);
  slow=fast=0;
 }
 return {scale,fast,slow,avg,msaa,cooldown};
}
// Directional edge resolve, evaluated in approximately perceptual luma even
// when the input is linear HDR. Flat and low-contrast material detail is
// returned untouched instead of the V46 global diagonal blur.
const rallyEdgeAA=`
float rallyEdgeLuma(vec3 v){
#ifdef RALLY_HDR
 v=sqrt(max(v,vec3(0.)));
#endif
 return dot(v,vec3(.256,.657,.087));
}
vec3 rallyEdgeResolve(vec2 p,vec2 texel,vec3 centre){
 vec3 nw=texture(frameTex,p+texel*vec2(-.70,-.70)).rgb;
 vec3 ne=texture(frameTex,p+texel*vec2( .70,-.70)).rgb;
 vec3 sw=texture(frameTex,p+texel*vec2(-.70, .70)).rgb;
 vec3 se=texture(frameTex,p+texel*vec2( .70, .70)).rgb;
 float a=rallyEdgeLuma(nw),b=rallyEdgeLuma(ne),d=rallyEdgeLuma(sw),e=rallyEdgeLuma(se),m=rallyEdgeLuma(centre);
 float hi=max(m,max(max(a,b),max(d,e))),lo=min(m,min(min(a,b),min(d,e)));
 float range=hi-lo;
 if(range<max(.035,hi*.105))return centre;
 vec2 dir=vec2(d+e-a-b,a+d-b-e);
 float reduce=max(.018,(a+b+d+e)*.026);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-4.),vec2(4.))*texel;
 vec3 inner=.5*(texture(frameTex,p-dir/6.).rgb+texture(frameTex,p+dir/6.).rgb);
 vec3 outer=.5*inner+.25*(texture(frameTex,p-dir*.5).rgb+texture(frameTex,p+dir*.5).rgb);
 float v=rallyEdgeLuma(outer);
 vec3 edge=(v<lo||v>hi)?inner:outer;
 // A point or a nearly horizontal subpixel highlight has little directional
 // gradient. Recover fractional coverage instead of leaving a dashed line.
 float neighbours=(a+b+d+e)*.25;
 float sub=clamp(abs(m-neighbours)/max(range,.001),0.,1.);
 float isolated=1.-smoothstep(.12,.62,length(dir/texel));
 edge=mix(edge,(nw+ne+sw+se)*.25,.33*sub*sub*isolated);
 return mix(centre,edge,smoothstep(max(.026,hi*.084),max(.075,hi*.21),range));
}
`;
// V48: use the exterior coverage channel and perceptual colour edges as
// additional signals. Blue-on-dark panel gaps and red lamp trims can have
// similar luma, so luma-only FXAA misses them even at native resolution.
const rallyCarAA=`
vec4 rallyCarSignal(vec4 v){
 vec3 rgb=max(v.rgb,vec3(0.));
#ifdef RALLY_HDR
 rgb=sqrt(rgb);
#endif
 return vec4(rgb,1.-v.a);
}
float rallySignal(vec4 v,int channel){
 return channel==3?v.a:channel==0?v.r:channel==1?v.g:channel==2?v.b:dot(v.rgb,vec3(.256,.657,.087));
}
vec3 rallyChaseResolve(vec2 p,vec2 texel,vec4 centre){
 vec4 nw=texture(frameTex,p+texel*vec2(-.70,-.70));
 vec4 ne=texture(frameTex,p+texel*vec2( .70,-.70));
 vec4 sw=texture(frameTex,p+texel*vec2(-.70, .70));
 vec4 se=texture(frameTex,p+texel*vec2( .70, .70));
 vec4 m=rallyCarSignal(centre),a=rallyCarSignal(nw),b=rallyCarSignal(ne),d=rallyCarSignal(sw),e=rallyCarSignal(se);
 vec4 high=max(m,max(max(a,b),max(d,e))),low=min(m,min(min(a,b),min(d,e)));
 bool car=high.a>.22;
 vec4 north=m,south=m,west=m,east=m;
 vec3 crossColour=centre.rgb;
 if(car){
  vec4 n=texture(frameTex,p+vec2(0.,-.83)*texel),s=texture(frameTex,p+vec2(0.,.83)*texel);
  vec4 w=texture(frameTex,p+vec2(-.83,0.)*texel),e0=texture(frameTex,p+vec2(.83,0.)*texel);
  north=rallyCarSignal(n);south=rallyCarSignal(s);west=rallyCarSignal(w);east=rallyCarSignal(e0);
  high=max(high,max(max(north,south),max(west,east)));low=min(low,min(min(north,south),min(west,east)));
  crossColour=(n.rgb+s.rgb+w.rgb+e0.rgb)*.25;
 }
 // Preserve the original low-contrast road/foliage threshold outside the
 // car. On the car use the strongest perceptual chroma or coverage edge.
 int channel=4;
 if(car){
  vec4 range=high-low;
  channel=range.r>range.g?0:1;
  if(range.b>range[channel])channel=2;
  if(range.a>.20&&range.a>range[channel]*.85)channel=3;
 }
 float av=rallySignal(a,channel),bv=rallySignal(b,channel),dv=rallySignal(d,channel),ev=rallySignal(e,channel),mv=rallySignal(m,channel);
 float nv=rallySignal(north,channel),sv=rallySignal(south,channel),wv=rallySignal(west,channel),ev2=rallySignal(east,channel);
 float hi=max(max(mv,max(max(av,bv),max(dv,ev))),max(max(nv,sv),max(wv,ev2)));
 float lo=min(min(mv,min(min(av,bv),min(dv,ev))),min(min(nv,sv),min(wv,ev2)));
 float range=hi-lo;
 float threshold=car?max(.017,hi*.065):max(.035,hi*.105);
 if(range<threshold)return centre.rgb;
 vec2 dir=vec2(dv+ev-av-bv,av+dv-bv-ev);
 if(car)dir+=vec2(sv-nv,wv-ev2);
 float reduce=max(car?.012:.018,(av+bv+dv+ev)*.026);
 dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-4.),vec2(4.))*texel;
 vec4 i=.5*(texture(frameTex,p-dir/6.)+texture(frameTex,p+dir/6.));
 vec4 o=.5*i+.25*(texture(frameTex,p-dir*.5)+texture(frameTex,p+dir*.5));
 float v=rallySignal(rallyCarSignal(o),channel);
 vec3 edge=(v<lo||v>hi)?i.rgb:o.rgb;
 float neighbours=(av+bv+dv+ev)*.25;
 float sub=clamp(abs(mv-neighbours)/max(range,.001),0.,1.);
 float isolated=1.-smoothstep(.12,.62,length(dir/texel));
 vec3 ring=(nw.rgb+ne.rgb+sw.rgb+se.rgb)*.25;
 if(car)ring=mix(ring,crossColour,.5);
 edge=mix(edge,ring,(car?.43:.33)*sub*sub*isolated);
 float strength=car?smoothstep(threshold,max(.055,hi*.17),range):smoothstep(max(.026,hi*.084),max(.075,hi*.21),range);
 return mix(centre.rgb,edge,strength);
}
`;
// Both colour and depth can be resolved between equal-format, equal-size
// buffers, but some browser/GPU combinations reject multisample depth blits.
// Test once per target allocation before any real chase rendering.
function rallyChaseDepthResolve(gl,msaa,target,w,h){
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msaa);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target);
 gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 const available=gl.getError()===0;
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 return available;
}
function rallyCentroid(name,vertex,fragment){
 if(!["Forest floor","Foliage","Asphalt","Forest edge"].includes(name))return [vertex,fragment];
 // Interpolate inside covered pixels when chase MSAA is active; never
 // extrapolate tiny triangles into implausibly bright HDR fireflies.
 const v=vertex.replace(/^out (vec[234]|float) ([A-Za-z0-9_,]+);/gm,"centroid out $1 $2;");
 const f=fragment.replace(/^in (vec[234]|float) ([A-Za-z0-9_,]+);/gm,"centroid in $1 $2;");
 return [v,f];
}
function rallyLensAA(name,source){
 if(name!=="Lens"&&name!=="Chase lens")return source;
 const marker='void main(){';
 const pos=source.lastIndexOf(marker);
 if(pos<0)throw Error('Missing lens entrance');
 source=source.slice(0,pos)+(name==="Chase lens"?rallyCarAA:rallyEdgeAA)+source.slice(pos);
 if(name==="Lens"){
  const start=source.indexOf(' vec2 spread=texel*.586;',pos),end=source.indexOf(' vec3 halo=',start);
  if(start<0||end<0)throw Error('Unexpected cockpit lens');
  return source.slice(0,start)+' vec3 raw=texture(frameTex,uv).rgb;\n vec3 c=rallyEdgeResolve(uv,texel,raw);\n'+source.slice(end);
 }
 const start=source.indexOf(' vec3 nw=texture(frameTex,uv-.71*texel).rgb;',pos),end=source.indexOf(' float z=metres(uv);',start);
 if(start<0||end<0)throw Error('Unexpected chase lens');
 return source.slice(0,start)+' c=rallyChaseResolve(uv,texel,frame);\n'+source.slice(end);
}
// Preserve an available native-size geometric AA mode when an incremental
// supersample would exceed its sample-pixel budget. Slow frames still fall
// back to smaller internal scenes through the existing frame-time controller.
function rallyPreserveMsaaBudget(gl,format,budget,software,touch){
 const base=rallyMsaaSamples(gl,format,budget.outputW,budget.outputH,software,touch);
 if(!base)return budget;
 const desired=rallyMsaaSamples(gl,format,budget.sceneW,budget.sceneH,software,touch);
 if(desired>=base)return budget;
 const factor=Math.min(1,Math.sqrt(8400000/(base*budget.sceneW*budget.sceneH)));
 return {...budget,sceneW:Math.max(1,Math.floor(budget.sceneW*factor)),sceneH:Math.max(1,Math.floor(budget.sceneH*factor))};
}
// WebGL2 multisample storage support is format-dependent, notably for HDR.
// Never downgrade colour format just to get AA. Limit the extra transient
// renderbuffer storage to a fixed sample-pixel budget, and leave mobile on
// the fast directional resolve. MSAA is optional, not a start-up dependency.
function rallyMsaaSamples(gl,format,width,height,software,touch){
 if(software||touch||width*height>3200000)return 0;
 try{
  const color=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)||[]);
  const depth=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)||[]);
  return [4,2].find(n=>color.includes(n)&&depth.includes(n)&&width*height*n<=8400000)||0;
 }catch(_){return 0;}
}
