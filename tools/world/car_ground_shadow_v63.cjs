/* World only; intercept the two actual road/land ground receivers, never a
   car self-shadow/sky/rally stage material. No new texture, draw, or sampler. */
const RallyWorldVehicleShadowV63=(()=>{
 function body(s,sig){let i=s.indexOf(sig);if(i<0)throw Error('No vehicle receiver: '+sig);let j=s.indexOf('{',i)+1,d=1;for(;d&&j<s.length;j++)d+=(s[j]==='{')-(s[j]==='}');return s.slice(i,j);}
 function shade(kind,s){
  const terrain=s.includes('if(tag==2&&passKind==0)c=footprint(c,P,direct);'),road=s.includes('if(passKind==0)c=footprint(c,P,shadow);');
  if(!(terrain||road)||!s.includes('#define sunlight (worldLight.xyz)')||s.includes('rwCarGroundVisibility'))return s;
  const sig='vec3 incident(vec3 p,vec3 n,float sun,float softness)',old=body(s,sig);
  if(!old.includes('vec3 key=keyLight*min(1.64,mix(diffuse,wrap,softness))*sun;'))throw Error('Directional irradiance contract changed');
  s=s.replace(old,old.replace(sig,'vec3 rwCarGroundIncident(vec3 p,vec3 n,float sun,float softness,float vehicleVisibility)').replace('*sun;','*sun*vehicleVisibility;')+'\n'+sig+'{return rwCarGroundIncident(p,n,sun,softness,1.); }');
  const original=body(s,'float carOcclusion(vec3 position,float bias)');
  const caster=`float carOcclusion(vec3 position,float bias){
   vec3 q=(vCarSun*vec4(position,1.)).xyz*.5+.5;
   vec2 dim=vec2(textureSize(carDepth,0)),inv=1./dim;
   vec2 edge=min(q.xy,1.-q.xy);
   if(min(edge.x,edge.y)<=.001||q.z<=.0||q.z>=.9998)return 1.;
   // Depth is orthographic. Deriving scale from the light transform also
   // works at low sun when the local projection extends farther down-road.
   float invMetres=.5*length(vec3(vCarSun[0].z,vCarSun[1].z,vCarSun[2].z));
   q.z-=min(bias,.0175*invMetres);
   // Four inexpensive hardware comparison probes estimate the blocker
   // separation on this very small (car-only) depth map. A tyre in actual
   // contact has virtually no penumbra; the wing and roof can cast softer edges.
   float z0=1.-texture(carDepth,vec3(q.xy,q.z-.065*invMetres));
   float z1=1.-texture(carDepth,vec3(q.xy,q.z-.36*invMetres));
   float z2=1.-texture(carDepth,vec3(q.xy,q.z-.94*invMetres));
   float z3=1.-texture(carDepth,vec3(q.xy,q.z-1.94*invMetres));
   float sep=.24*z0+.54*z1+.92*z2+1.34*z3;
   float cover=smoothstep(.21,.90,worldWeather.x);
   float receiver=max(fwidth(q.x)*dim.x,fwidth(q.y)*dim.y);
   float scattering=.012*worldRad.y*smoothstep(.16,.9,sep);
   float width=clamp(.81+.24*min(receiver,2.2)+dim.x/6.96*(sep*mix(.0047,.031,cover)+scattering),.81,8.25);
   vec2 t=inv*width;
   float vis=.20*texture(carDepth,q);
   // Stable disk with staggered sampling axes, hardware bilinear PCF at
   // every location. Never dither per frame or shimmer over the snow.
   vec2 a=t*vec2(.39,.49),b=t*vec2(-.49,.39),c=t*vec2(.95,-.20),d=t*vec2(.20,.95);
   vis+=.125*(texture(carDepth,q+vec3(a,0.))+texture(carDepth,q-vec3(a,0.))+texture(carDepth,q+vec3(b,0.))+texture(carDepth,q-vec3(b,0.)));
   vis+=.075*(texture(carDepth,q+vec3(c,0.))+texture(carDepth,q-vec3(c,0.))+texture(carDepth,q+vec3(d,0.))+texture(carDepth,q-vec3(d,0.)));
   return mix(1.,vis,smoothstep(1.,2.7,min(edge.x*dim.x,edge.y*dim.y)));
  }
  float rwCarGroundVisibility(vec3 p){
   if(carOrigin.w<=0.)return 1.;
   vec2 dp=p.xy-carOrigin.xy;float reach=clamp(4.0+2.3/max(worldLight.z,.075),6.6,33.);
   if(dot(dp,dp)>reach*reach)return 1.;
   return carOcclusion(p,.0016);
  }`;
  s=s.replace(original,caster);
  s=s.replace(' float light=carOcclusion(position,.0018);\n color*=1.-(1.-light)*lit*min(.64,keyLight.g*.82);\n color*=1.-ground*clamp(.24*outer+.39*under+.30*contact,0.,.80);',` // Solar occlusion was already applied to the DIRECT radiance term. Ambient
   // sky/snow bounce, headlights, and sky reflections must not be shadowed again.
   float skyAO=clamp(.21*outer+.49*under+.55*contact,0.,.94);
   color*=sqrt(max(.06,1.-ground*skyAO));`);
  if(s.includes('color*=1.-(1.-light)*lit'))throw Error('Vehicle double-darkening still active');
  if(terrain){
   s=s.replace('vec3 flux=incident(P,normal,direct,tag==30?.82:.19);',`float rwCarVis=tag==2&&passKind==0?rwCarGroundVisibility(P):1.;
   vec3 flux=rwCarGroundIncident(P,normal,direct,tag==30?.82:.19,rwCarVis);`);
   s=s.replace('landResponse(c,normal,-normalize(ray),direct)','landResponse(c,normal,-normalize(ray),direct*rwCarVis)');
  }
  if(road){
   s=s.replace('c=sceneryDiffuse(c,incident(P,micro,shadow,.16));',`float rwCarVis=passKind==0?rwCarGroundVisibility(P):1.;
   c=sceneryDiffuse(c,rwCarGroundIncident(P,micro,shadow,.16,rwCarVis));`);
   s=s.replace('*shadow*pow(max(.0,dot(H,micro)),24.)','*shadow*rwCarVis*pow(max(.0,dot(H,micro)),24.)');
  }
  if(!s.includes('float rwCarVis='))throw Error('New ground-shadow receiver missing: '+kind);
  return s;
 }
 return {shade};
})();
if(typeof module!=='undefined')module.exports=RallyWorldVehicleShadowV63;
