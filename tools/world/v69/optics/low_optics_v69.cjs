/* Rally World V69 - opt-in Low optics. No geometry, physics, streaming, camera
 * layout, output resolution or UI changes. Real HDR sky + shadows + probe remain.
 * Called only for GraphicsSettings.level() === 0, after original shader build.
 * These intentionally approximate optical filters; other profiles are unchanged.
 */
const RallyLowOpticsV69=(()=>{
 function body(s,sig,replacement){
  const i=s.indexOf(sig);if(i<0)return s;
  const a=s.indexOf('{',i);let d=1,j=a+1;
  for(;d&&j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}')d--;}
  if(d)throw Error('Unbalanced Low optics: '+sig);
  return s.slice(0,i)+replacement+s.slice(j);
 }
 function block(s,sig,replacement){return body(s,sig,replacement);}
 function shade(name,s,parts={shadow:true,lens:true,probe:true}){
  if(parts.shadow&&s.includes('float shelter(vec3 P,vec3 n)')){
   const world=s.includes('float rwOpenShade=0.;');
   if(world){
    s=body(s,'float shelter(vec3 P,vec3 n)',`float shelter(vec3 P,vec3 n){
 vec3 q=solarCoord(P,n);float e=solarEdge(q);rwOpenShade=0.;
 if(e>=.488)return 1.;
 // Center hardware bilerp and one blocker reference preserve detached
 // shadow's sky fill while eliminating the multi-depth blocker search.
 float mid=texture(sunDepth,q);
 if(mid<1.)rwOpenShade=1.-texture(sunDepth,vec3(q.xy,q.z-4.2/312.));
 float width=mix(.93,2.35,worldRad.x)+.33*rwOpenShade;
 vec2 t=vec2(width)/vec2(textureSize(sunDepth,0));
 vec2 off=t*vec2(.68,.68);
 float vis=.50*mid+.25*(texture(sunDepth,q+vec3(off,0.))+texture(sunDepth,q-vec3(off,0.)));
 return mix(vis,1.,solarFade(e));
}`);
    s=s.replace('float kernel=mix(1.12,3.40,worldRad.x);','float kernel=mix(1.16,2.35,worldRad.x);');
   }else if(s.includes('float vis=texture(sunDepth,q+vec3(off*vec2(-.79,.26),0.))+')){
    // WRC preserves original climate-specific width/slope calibration, using
    // fewer symmetric bilinear PCF taps on explicit Low only.
    const a=s.indexOf(' float vis=texture(sunDepth,q+vec3(off*vec2(-.79,.26),0.))+');
    const b=s.indexOf('return mix(.25*vis,1.,solarFade(e));',a);
    if(b>=0)s=s.slice(0,a)+` float vis=texture(sunDepth,q+vec3(off*vec2(-.62,.62),0.))+
           texture(sunDepth,q+vec3(off*vec2(.62,-.62),0.));
 `+s.slice(b).replace('return mix(.25*vis,1.,solarFade(e));','return mix(.50*vis,1.,solarFade(e));');
   }
  }
  if(parts.shadow&&s.includes('float rwCarGroundVisibility')&&s.includes('float scattering=.012*worldRad.y')){
   s=body(s,'float carOcclusion(vec3 position,float bias)',`float carOcclusion(vec3 position,float bias){
 vec3 q=(vCarSun*vec4(position,1.)).xyz*.5+.5;
 vec2 dim=vec2(textureSize(carDepth,0)),inv=1./dim;
 vec2 edge=min(q.xy,1.-q.xy);
 if(min(edge.x,edge.y)<=.001||q.z<=0.||q.z>=.9998)return 1.;
 float invMetres=.5*length(vec3(vCarSun[0].z,vCarSun[1].z,vCarSun[2].z));
 q.z-=min(bias,.0175*invMetres);
 float cover=smoothstep(.21,.90,worldWeather.x);
 float receiver=max(fwidth(q.x)*dim.x,fwidth(q.y)*dim.y);
 float w=clamp(.86+.24*min(receiver,2.2)+cover*.80,.86,3.);
 vec2 a=inv*w*vec2(.65,.65);
 float vis=.50*texture(carDepth,q)+.25*(texture(carDepth,q+vec3(a,0.))+texture(carDepth,q-vec3(a,0.)));
 return mix(1.,vis,smoothstep(1.,2.7,min(edge.x*dim.x,edge.y*dim.y)));
}`);
  }
  if(parts.shadow&&s.includes('float rwPanelShadow')){
   // Retain receiver-plane-corrected shadow to prevent stripe acne.
   s=s.replace('for(int j=0;j<4;j++){\n  vec2 off=tap*vec2((j&1)==0?-1.:1.,(j&2)==0?-1.:1.);','for(int j=0;j<2;j++){\n  vec2 off=tap*(j==0?vec2(-.65,.65):vec2(.65,-.65));')
      .replace('return sum*.25;\n}', 'return sum*.5;\n}');
  }
  if(parts.probe&&name==='Works paint'&&s.includes('vec3 garageSample(sampler2D tex')){
   // Same actual captured landscape and roughness-selected LOD, but no
   // two-read parallax correction in Low. Car paint/coat remain independent.
   const lookup=s.includes('vec4 rallyReadLod(')?'rallyReadLod':'textureLod';
   s=body(s,'vec3 garageSample(sampler2D tex,vec3 centre,vec3 dir,float level)',`vec3 garageSample(sampler2D tex,vec3 centre,vec3 dir,float level){
 return ${lookup}(tex,garageProbeCoord(dir,level,probeBlend.y),level).rgb;
}`);
   // The optional blue-body microcontrast is an extra broad probe lookup,
   // not the original body pigment or coat. Low keeps actual narrow coat.
   if(s.includes('if(blueBody>.01){'))s=block(s,'if(blueBody>.01){','/* Low omits secondary paint microcontrast. */');
  }
  if(parts.lens&&(name==='Lens'||name==='Chase lens')){
   // A four-tap cardinal coverage-aware edge estimate. Keep the center
   // on low-contrast texture so detail does not simply blur across the road.
   if(s.includes('vec3 rallyChaseResolve('))s=body(s,'vec3 rallyChaseResolve(vec2 p,vec2 texel,vec4 centre)',`
vec3 rallyChaseResolve(vec2 p,vec2 texel,vec4 centre){
 vec4 n=texture(frameTex,p+vec2(0.,-.72)*texel),q=texture(frameTex,p+vec2(0.,.72)*texel);
 vec4 w=texture(frameTex,p+vec2(-.72,0.)*texel),e=texture(frameTex,p+vec2(.72,0.)*texel);
 vec4 a=rallyCarSignal(n),b=rallyCarSignal(q),d=rallyCarSignal(w),f=rallyCarSignal(e),m=rallyCarSignal(centre);
 vec4 spread=max(m,max(max(a,b),max(d,f)))-min(m,min(min(a,b),min(d,f)));
 float contrast=max(max(spread.r,spread.g),max(spread.b,spread.a*.85));
 if(contrast<.055)return centre.rgb;
 vec4 v=abs(a-b),h=abs(d-f);
 float dv=max(max(v.r,v.g),max(v.b,v.a)),dh=max(max(h.r,h.g),max(h.b,h.a));
 vec3 edge=dv<dh?.5*(n.rgb+q.rgb):.5*(w.rgb+e.rgb);
 return mix(centre.rgb,edge,.28*smoothstep(.055,.28,contrast));
}`);
   if(s.includes('vec3 rallyEdgeResolve('))s=body(s,'vec3 rallyEdgeResolve(vec2 p,vec2 texel,vec3 centre)',`
vec3 rallyEdgeResolve(vec2 p,vec2 texel,vec3 centre){
 vec3 n=texture(frameTex,p+vec2(0.,-.72)*texel).rgb,q=texture(frameTex,p+vec2(0.,.72)*texel).rgb;
 vec3 w=texture(frameTex,p+vec2(-.72,0.)*texel).rgb,e=texture(frameTex,p+vec2(.72,0.)*texel).rgb;
 float a=rallyEdgeLuma(n),b=rallyEdgeLuma(q),d=rallyEdgeLuma(w),f=rallyEdgeLuma(e),m=rallyEdgeLuma(centre);
 float contrast=max(m,max(max(a,b),max(d,f)))-min(m,min(min(a,b),min(d,f)));
 if(contrast<.05)return centre;
 return mix(centre,abs(a-b)<abs(d-f)?.5*(n+q):.5*(w+e),.28*smoothstep(.05,.25,contrast));
}`);
   if(s.includes('if(cinematic==1 && frame.a>.94'))s=block(s,'if(cinematic==1 && frame.a>.94','/* Low omits depth-of-field in broadcast mode. */');
   if(s.includes('if(z<31.)'))s=block(s,'if(z<31.)',`if(z<31.){
 float span=clamp(72./z,1.5,16.);
 c*=1.-.13*contact(texel*span*vec2(.36,0.),z);
}`);
   // Two depth/coverage-tested shutter reads instead of four. Retains real
   // camera reprojection; no cheap fake full-screen directional blur.
   s=s.replace('for(int i=0;i<4;i++){\n    float t=(float(i)-1.5)/3.;','for(int i=0;i<2;i++){\n    float t=float(i)-.5;');
   // Removing optical bloom mip reads permits no per-frame mip generation.
   // Real reflected highlights and tone mapping remain; no artificial glow.
   s=s.replace(/ vec3 (?:halo|glow)=textureLod\(frameTex,uv,[^;]+;\n vec3 wide=textureLod\(frameTex,uv,[^;]+;\n c\+=\([^\n]+;/,' /* Low omits optional optical bloom. */');
   s=s.replace('vec3 rwPrecip(vec3 col,vec2 coord){vec2 uv=','vec3 rwPrecip(vec3 col,vec2 coord){if(worldWeather.y<=0.&&worldWeather.z<=0.)return col;vec2 uv=');
  }
  if(parts.lens&&name==='Windscreen'){
    s=s.replace('for(int i=0;i<4;i++){\n    vec2 at=clamp(center+travel*((float(i)-1.5)/3.),texel*.5,1.-texel*.5);','for(int i=0;i<2;i++){\n    vec2 at=clamp(center+travel*(float(i)-.5),texel*.5,1.-texel*.5);');
  }
  return s;
 }
 return {shade};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RallyLowOpticsV69;
