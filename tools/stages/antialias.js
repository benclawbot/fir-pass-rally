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
function rallyResolutionStep(state,ms,touch,software){
 const max=software?1:touch?1.04:1.16,min=software?.76:touch?.80:.84;
 if(!state)state={scale:1,fast:0,slow:0,avg:16.67,msaa:false,cooldown:0};
 if(!(ms>0&&ms<=250))return {...state,fast:0,slow:0};
 const avg=state.avg+(ms-state.avg)*.075;
 let {scale,fast,slow,msaa,cooldown}=state;
 cooldown=Math.max(0,cooldown-1);
 // 60 fps is the target, not the display refresh rate. Ignore isolated
 // stalls; require a sustained run of frames, then allow recovery.
 if(avg>19.8){slow++;fast=0;}else if(avg<16.95){fast++;slow=0;}else{fast=0;slow=0;}
 // First remove optional multisample cost, not resolution. Try it again
 // only after a long stable recovery, avoiding repeated visual oscillations.
 if(slow>=48&&msaa){msaa=false;cooldown=900;slow=fast=0;}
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
function rallyLensAA(name,source){
 if(name!=="Lens"&&name!=="Chase lens")return source;
 const marker='void main(){';
 const pos=source.lastIndexOf(marker);
 if(pos<0)throw Error('Missing lens entrance');
 source=source.slice(0,pos)+rallyEdgeAA+source.slice(pos);
 if(name==="Lens"){
  const start=source.indexOf(' vec2 spread=texel*.586;',pos),end=source.indexOf(' vec3 halo=',start);
  if(start<0||end<0)throw Error('Unexpected cockpit lens');
  return source.slice(0,start)+' vec3 raw=texture(frameTex,uv).rgb;\n vec3 c=rallyEdgeResolve(uv,texel,raw);\n'+source.slice(end);
 }
 const start=source.indexOf(' vec3 nw=texture(frameTex,uv-.71*texel).rgb;',pos),end=source.indexOf(' float z=metres(uv);',start);
 if(start<0||end<0)throw Error('Unexpected chase lens');
 return source.slice(0,start)+' c=rallyEdgeResolve(uv,texel,c);\n'+source.slice(end);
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
