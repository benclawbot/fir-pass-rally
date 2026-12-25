/* World-only vehicle optics. Reuses the complete WRC environment atlases (no
 * extra reflection renders) and reconstructs visible scenery velocity in the
 * same camera projection that wrote the depth buffer. WRC compiles untouched. */
globalThis.RallyWorldOptics=(()=>{
 function rep(s,a,b){if(s.split(a).length!==2)throw Error('World optics shader anchor: '+a.slice(0,75));return s.replace(a,b)}
 const declaration='uniform highp mat4 worldPreviousClip;uniform highp vec4 worldShutter;\n';
 const reproject=`
 // Depth buffer belongs to this same world view. Converting the current pixel
 // into previous clip space captures forward, sideways and turning motion;
 // horizon and nearby verge do not get the same fake radial streak.
 vec2 rwMotion(vec2 st,float zBuffer,vec2 texel){
  if(worldShutter.x<=0.)return vec2(0.);
  vec4 previous=worldPreviousClip*vec4(st*2.-1.,zBuffer*2.-1.,1.);
  if(previous.w<=0.)return vec2(0.);
  vec2 travel=st-(.5+.5*previous.xy/previous.w);
  float edge=smoothstep(.09,.46,length((st-vec2(.5,.55))*vec2(1.,.83)));
  vec2 span=travel*worldShutter.x*worldShutter.y*edge;
  float px=length(span/texel);
  return span*min(1.,worldShutter.z/max(.0001,px));
 }
 float rwDepthAccept(float center,float other){
  // Perspective-depth discontinuity measured relatively, independent of near plane.
  float dz=abs(other-center)/max(.00002,max(1.-center,1.-other));
  return 1.-smoothstep(.055,.23,dz);
 }
 `;
 const panelShadow=`float rwPanelShadow(vec3 point,vec3 normal){
 // Compare against the RECEIVER PLANE at each individual filter tap.
 // A single fixed depth bias wrongly lets an evenly sloped white panel
 // self-shadow in parallel bands on the 256px mobile vehicle depth map.
 vec3 p=(vCarSun*vec4(point+normal*.004,1.)).xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.492)return 1.;
 vec3 a=dFdx(p),b=dFdy(p);float det=a.x*b.y-b.x*a.y;
 vec2 slope=abs(det)>1e-12?vec2(a.z*b.y-b.z*a.y,a.x*b.z-b.x*a.z)/det:vec2(0.);
 slope=clamp(slope,vec2(-3.),vec2(3.));
 vec2 px=1./vec2(textureSize(carDepth,0));
 // Account for the half-texel hardware comparison footprint as well.
 float pad=.00036+min(.0056,.72*dot(abs(slope),px));
 vec2 tap=px*1.04;float sum=0.;
 for(int j=0;j<4;j++){
  vec2 off=tap*vec2((j&1)==0?-1.:1.,(j&2)==0?-1.:1.);
  sum+=texture(carDepth,vec3(p.xy+off,p.z+dot(slope,off)-pad));
 }
 return sum*.25;
}`;
 function shade(name,s){
  if(name==='Works paint'){
   s=rep(s,'void main(){',panelShadow+'\nvoid main(){');
   s=rep(s,'selfShadow=carOcclusion(P+n*.008,.0026);','selfShadow=rwPanelShadow(P,n);');
   // In World the stage identifier remains Finland while weather evolves.
   // Preserve its approved dry finish and real model-space tyre deposits.
   s=rep(s,'float rough=paint?',`float worldRain=clamp(.64*worldSky.y+.48*worldWeather.y,0.,1.);
 float worldFilm=worldRain*mix(.46,1.,smoothstep(-.16,.74,n.z))*(1.-smoothstep(.14,.54,mud));
 float worldPowder=clamp(soilState.w*max(mud-.05,.0)*1.85,0.,.62);
 float rough=paint?`);
   s=rep(s,'float metalness=wheelAlloy?',`if(paint||glass)rough=mix(rough,max(.16,rough*.78),worldFilm);
 float metalness=wheelAlloy?`);
   s=rep(s,'float clearRough=filteredLobe(',`clear=clamp(clear*(1.+.085*worldFilm-.24*worldPowder),0.,.87);
 float clearRough=filteredLobe(`);
   s=rep(s,'vec3 Fcoat=min(fresnel(',`clearRough=clamp(mix(clearRough,max(.115,clearRough*.74),worldFilm)+.075*worldPowder,.105,.75);
 vec3 Fcoat=min(fresnel(`);
   s=rep(s,'coated*=min(1.,budget',`// A small water film can reveal the sky stripe, never turn pigment into metal.
 budget*=1.+worldFilm*.13*smoothstep(.12,.7,R.z);
 coated*=min(1.,budget`);
   s=rep(s,'float alpha=0.;',`float alpha=0.;
 if(paint){ // Darken wetted pigment, NOT the colourless top coat; dirt stays micro-rough.
   col-=diffuse*.055*worldFilm*(1.-Fcoat);
 }`);
  }else if(name==='Chase lens'){
   s=rep(s,'uniform int cinematic;',declaration+'uniform int cinematic;');
   s=rep(s,'void main(){',reproject+'\nvoid main(){');
   let a=s.indexOf(' vec2 away=uv-vec2(.5,.57);'),b=s.indexOf(' vec3 glow=',a);
   if(a<0||b<0)throw Error('World chase shutter anchor');
   s=s.slice(0,a)+` // Apply only to scenery; body/traffic RGB, windscreen instruments and DOM HUD stay sharp.
 if(cinematic!=1 && frame.a>.94 && worldShutter.x>.0){
  float z0=texture(sceneDepth,uv).r;vec2 motion=rwMotion(uv,z0,texel);
  float span=length(motion/texel);
  if(span>.38){
   vec3 accum=c*1.6;float weights=1.6;
   for(int i=0;i<4;i++){
    float t=(float(i)-1.5)/3.;vec2 at=clamp(uv+motion*t,texel*.5,1.-texel*.5);
    vec4 other=texture(frameTex,at);float ok=smoothstep(.92,.995,other.a)*rwDepthAccept(z0,texture(sceneDepth,at).r);
    accum+=other.rgb*ok;weights+=ok;
   }
   c=mix(c,accum/weights,smoothstep(.38,1.40,span)*.87);
  }
 }
`+s.slice(b);
  }else if(name==='Windscreen'){
   s=rep(s,'uniform sampler2D outsideTex,grit,drops,wiperTex;',declaration+'uniform highp sampler2D sceneDepth;\nuniform sampler2D outsideTex,grit,drops,wiperTex;');
   s=rep(s,'void main(){',reproject+'\nvoid main(){');
   let a=s.indexOf(' float speed=clamp(eye.w*'),b=s.indexOf(' float jitter=',a);
   if(a<0||b<0)throw Error('World windscreen shutter anchor');
   s=s.slice(0,a)+s.slice(b);
   a=s.indexOf(' vec3 blur=vec3(.0);');b=s.indexOf('#ifdef RALLY_HDR',a);
   if(a<0||b<0)throw Error('World windscreen gather anchor');
   s=s.slice(0,a)+` vec3 c=raw;
 // Reproject exterior-scene depth only; dashboard and wiper are separate layers.
 if(worldShutter.x>.0){
  vec2 texel=1./vec2(textureSize(outsideTex,0));float z0=texture(sceneDepth,center).r;
  vec2 travel=rwMotion(center,z0,texel);float span=length(travel/texel);
  if(span>.38 && texture(outsideTex,center).a>.92){
   vec3 accum=raw*1.65;float total=1.65;
   for(int i=0;i<4;i++){
    vec2 at=clamp(center+travel*((float(i)-1.5)/3.),texel*.5,1.-texel*.5);
    float ok=rwDepthAccept(z0,texture(sceneDepth,at).r)*smoothstep(.92,.995,texture(outsideTex,at).a);
    accum+=windRadiance(outsideTex,at)*ok;total+=ok;
   }
   c=mix(raw,accum/total,smoothstep(.38,1.4,span)*.84);
  }
 }
`+s.slice(b);
  }
  return s;
 }
 function camera(M){
  const parent=new M(),inverse=new M(),project=new M(),params=[0,0,0,0];
  let lastTime=null,lastMode='';
  function step(f,cut,small,width){
   const dt=lastTime==null?0:f.t-lastTime;const mode=[!!f.chase,!!f.fp,!!f.roof,!!f.cinematic].join(':');
   const speed=Math.abs(f.vel||0),valid=!cut&&dt>=1/480&&dt<=.14&&mode===lastMode&&speed>5.5;
   if(valid)project.copy(parent).multiply(inverse.fromArray(f.world).invert());else project.identity();
   // Time-based, bounded 9.5ms shutter. Capped in resolution-scaled pixels;
   // camera cuts, stationary car, rewinds and long stalls never smear.
   params[0]=valid?Math.min(1,.0095/dt):0;
   const a=Math.max(0,Math.min(1,(speed-5.5)/18));params[1]=a*a*(3-2*a);
   params[2]=(small?6.:8.)*Math.max(.62,Math.min(1.5,width/1440));params[3]=0;
   parent.fromArray(f.world);lastTime=f.t;lastMode=mode;
  }
  function write(gl,u){if(u.worldPreviousClip!=null){gl.uniformMatrix4fv(u.worldPreviousClip,false,project.elements);gl.uniform4fv(u.worldShutter,params)}}
  return {step,write,params,project};
 }
 return {shade,camera};
})();
