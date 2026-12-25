// This module lives inside RallyStage. All new maps are selected per stage.
// Satnav, physics and replay retain their original course JSON.
const textureSets=__SCENERY_TEXTURES__;
function maps(stage){
 const k=stage?.typ||"fir";
 return {...textureSets.common,...textureSets.stages[k]};
}
// Sun vector in game space, skylight in shadow, direct gain, aerial tint,
// extinction, panorama rotation. The overcast stages use a broad high light.
// Exposures below are linear irradiance, not a tint over the finished frame.
// Sky, key and air are independent: a snowy forest remains bright in open
// shade; unlit ground at night is not illuminated by a daytime blue fog.
const climates={
 fir:[[-.22,.24,.95],[.78,.812,.846],[.39,.394,.399],[.465,.532,.587],.0036,.16],
 fin:[[-.79,.18,.59],[.162,.235,.314],[2.20,2.08,1.85],[.623,.711,.782],.00055,.30],
 por:[[-.31,-.51,.80],[.200,.269,.359],[1.80,1.70,1.52],[.639,.721,.792],.00065,.755],
 sar:[[-.92,.19,.345],[.14,.205,.29],[2.95,2.80,2.60],[.705,.713,.720],.00055,.95],
 alp:[[-.35,.22,.91],[.009,.014,.022],[.0028,.0035,.0047],[.013,.018,.026],.0026,.23],
 swe:[[-.88,.25,.41],[.455,.558,.704],[1.22,1.12,.94],[.735,.792,.848],.00095,.30],
 ger:[[-.38,.25,.89],[.591,.666,.718],[.471,.447,.401],[.65,.695,.737],.00145,.37],
 wal:[[.16,.35,.925],[.69,.737,.778],[.39,.391,.385],[.484,.547,.586],.0029,.32]
};
// V49: distinct weather rather than a universal white veil. The second
// term appears only beyond the near/middle ground, continuously as distance
// builds. Retain distant aerial perspective and rainy forest atmosphere.
// Coefficients are per metre / per metre squared; the night path is retained.
const aerialProfiles={
 fir:[24,.000045],fin:[54,.0000028],por:[52,.0000030],sar:[46,.0000045],
 alp:[0,.000010],swe:[50,.0000032],ger:[45,.0000040],wal:[24,.000038]
};
const directionalAir={fin:[.0032,54],por:[.0019,48],sar:[.0029,52]};
// Directional upper-hemisphere cosine integrals of the actual CC0 HDR skies.
const skyHorizon={
 fir:[[0.6528,0.6519,0.6500],[0.6500,0.6500,0.6500],[0.6500,0.6500,0.6500],[0.6500,0.6500,0.6500]],
 fin:[[1.0078,0.9294,0.8144],[0.9775,0.9933,0.9671],[1.4500,1.4500,1.4500],[0.7918,0.7375,0.6500]],
 por:[[1.1951,1.2230,1.2150],[0.6500,0.6500,0.6557],[0.7094,0.7236,0.7349],[1.3426,1.3310,1.2712]],
 sar:[[0.6500,0.7211,0.7881],[1.4500,1.4500,1.4500],[0.8085,0.8923,0.9370],[1.4500,1.4500,1.4500]],
 swe:[[1.1923,1.2006,1.1569],[1.4500,1.4500,1.4500],[1.4500,1.4500,1.4500],[1.1592,1.1788,1.1596]],
 ger:[[0.6913,0.6904,0.6950],[0.8155,0.8021,0.7794],[0.9233,0.9107,0.8903],[0.6500,0.6500,0.6500]],
 wal:[[0.6559,0.6593,0.6673],[1.0351,1.0184,0.9847],[1.2219,1.1544,1.0574],[0.6891,0.7078,0.7299]]
};
// The broad dipped lamps and distance spots share the actual chassis pose.
// This GLSL is also reusable by tyre spray, so powder and wet road see the
// same beam. All shaping is in metres; turning the camera alone never moves it.
function sceneryHeadlamps(k){
 if(k!=="alp")return "vec3 headlamps(vec3 point){return vec3(0.);}";
 return `vec3 headlamps(vec3 point){
  vec3 p=point-beamOrigin.xyz;
  float planar=max(length(stageAim.xy),.001);
  vec2 f=stageAim.xy/planar;
  float z=dot(p.xy,f);
  if(z<=-.42||z>=164.)return vec3(0.);
  float range=max(0.,z),x=dot(p.xy,vec2(f.y,-f.x)),y=p.z-z*stageAim.z/planar;
  // Independent left/right optics: 1.4 m spacing resolves close to the car,
  // the overlapping patterns merge with distance rather than painting rings.
  float ax=abs(x),z2=range*range;
  vec2 fan=vec2(max(ax-.71,0.)/(1.45+.49*range),
               (y+.100*range)/(.84+.108*range));
  vec2 spot=vec2((ax-.71-.033*range)/(.78+.112*range),
                (y+.012*range)/(.52+.061*range));
  float low=exp(-1.48*dot(fan,fan))/(1.+.00077*z2);
  float high=exp(-1.64*dot(spot,spot))/(1.+.000192*z2)*mix(.57,1.,smoothstep(3.,17.,range));
  float shoulder=1.-.83*smoothstep(.027,.097,(y-.60)/max(3.,range));
  float envelope=smoothstep(-.42,.90,z)*(1.-smoothstep(120.,164.,z));
  return envelope*(vec3(1.70,1.68,1.54)*low*shoulder+
        vec3(4.45,4.54,4.43)*high);
 }`;
}
const glFloat=n=>Number(n).toFixed(6),vec=a=>"vec3("+a.map(glFloat).join(",")+")";
function sceneryLight(k){
 const [s,a,b,haze,ext,rot]=climates[k];
 const [hazeStart,hazeCurve]=aerialProfiles[k];
 const night=k==="alp";
 return `
uniform sampler2D skyMap;
uniform highp sampler2DShadow sunDepth;
uniform mat4 vSun;
uniform vec4 stageAim,beamOrigin;
${night?"uniform vec4 flare;":""}
const vec3 sunlight=normalize(${vec(s)});
const vec3 air=${vec(haze)};
const vec3 ambientLight=${vec(a)};
const vec3 keyLight=${vec(b)};
float luminance(vec3 q){return dot(q,vec3(.24,.64,.12));}
vec3 tourLandscape(vec3 r){
 // Yaw wraps. Clamp latitude to the captured elevation band. Explicit
 // gradients prevent the horizontal seam from selecting the coarsest mip.
 float phi=atan(r.y,r.x);
 float el=asin(clamp(r.z,-1.,1.));
 vec2 uv=vec2(${glFloat(rot)}+phi*.15915494, .7142857-(el-${k==="wal"?".061":k==="por"?".033":k==="sar"?".038":k==="swe"?".024":".014"})*.72756545);
 uv.y=clamp(uv.y,.004,.992);
 vec3 c=textureLod(skyMap,uv,.20).rgb;
 ${k==="fir"?`c=mix(c*vec3(.81,.86,.91),air,.24);`:
    k==="wal"?`c=mix(c*vec3(.85,.90,.96),air,.16);`:
    k==="ger"?`c=mix(c*vec3(.86,.91,.936),air,.17);`:
    night?`float dusk=smoothstep(.082,.51,r.z);
    float sky=smoothstep(.48,.99,luminance(c));
    c=mix(vec3(.006,.010,.016)+vec3(.012,.019,.028)*c.b*c.b,vec3(.041,.058,.083),sky*.79);
    c*=1.-.40*dusk;`:
    k==="swe"?`c=mix(c*vec3(1.014,1.,.984),air,.055);`:
    `c=mix(c,air,.043);`}
 // Fade the bottom of the projection out to our continuous haze colour.
 #ifdef RALLY_HDR
 ${k==="fin"||k==="por"||k==="sar"||k==="swe"?`float toward=max(0.,dot(r,sunlight));
 // The same sun appears in the HDR scenery capture and glossy car probe.
 // The broad aureole is intentionally modest; the narrow hotspot is resolved
 // at a minimum angular size for the 96–192 pixel probe faces.
 float solar=3.0*pow(toward,2200.)+.12*pow(toward,96.);
 c=sqrt(c*c+keyLight*solar*smoothstep(-.01,.08,r.z));`:""}
 #endif
 return mix(c,air,1.-smoothstep(-.26,-.052,r.z));
}
// Same snapped caster atlas in the main view, wet mirror and environment
// capture. Geometry, rather than eye distance, determines its coverage.
vec3 solarCoord(vec3 p,vec3 n){
 vec3 q=(vSun*vec4(p+n*.044,1.)).xyz*.5+.5;
 float slopeCos=abs(dot(n,sunlight));
 // Upper bound on receiver-depth change across our actual PCF footprint.
 // The 144 m / 312 m ratio is from the snapped sun atlas projection.
 // A constant depth bias stripes long, low-angle Swedish snowbanks.
 float tanSlope=sqrt(max(0.,1.-slopeCos*slopeCos))/max(.12,slopeCos);
 float kernel=${k==="swe"?"1.6":k==="fir"||k==="wal"?"3.35":k==="ger"?"2.55":".78"};
 float bias=(.66+.78*kernel)*.461539*tanSlope/float(textureSize(sunDepth,0).x);
 q.z-=max(.00038+.00035*(1.-slopeCos),min(.0027,.00016+bias));
 return q;
}
float solarEdge(vec3 q){return max(max(abs(q.x-.5),abs(q.y-.5)),abs(q.z-.5));}
float solarFade(float e){return smoothstep(.354,.488,e);}
float shelter(vec3 P,vec3 n){
 vec3 q=solarCoord(P,n);
 float e=solarEdge(q);if(e>=.488)return 1.;
 float width=${k==="swe"?"1.60":k==="fir"||k==="wal"?"3.35":k==="ger"?"2.55":".78"};
 vec2 off=vec2(width)/vec2(textureSize(sunDepth,0));
 // Fixed rotation with hardware comparison bilerp: crisp tree/trunk contact
 // under clear sun, broader penumbra in overcast. No time/screen-space noise.
 float vis=texture(sunDepth,q+vec3(off*vec2(-.79,.26),0.))+
           texture(sunDepth,q+vec3(off*vec2(.26,.79),0.))+
           texture(sunDepth,q+vec3(off*vec2(-.26,-.79),0.))+
           texture(sunDepth,q+vec3(off*vec2(.79,-.26),0.));
 return mix(.25*vis,1.,solarFade(e));
}
float sceneryVisibility(vec3 p,vec3 n,int pass){
 if(pass==0)return shelter(p,n);
 vec3 q=solarCoord(p,n);float e=solarEdge(q);
 return e>=.488?1.:mix(texture(sunDepth,q),1.,solarFade(e));
}
${sceneryHeadlamps(k)}
// Split-sky irradiance. The upward hemisphere tints open, shadowed surfaces;
// the downward hemisphere returns the local ground colour (snow bounces much
// more light than wet leaf litter). It is not a GI bounce/path tracer.
vec3 incident(vec3 p,vec3 n,float sun,float softness){
 float hemi=clamp(.5+.5*n.z,0.,1.);
 vec3 ground=${k==="swe"?"vec3(.514,.582,.653)":k==="alp"?"vec3(.003,.004,.005)":k==="fir"||k==="wal"?"vec3(.103,.112,.091)":k==="sar"||k==="por"?"vec3(.209,.159,.105)":"vec3(.151,.153,.104)"};
 vec3 fill=mix(ground,ambientLight,hemi);
 ${skyHorizon[k]?`
 vec3 hx=n.x>=0.? ${vec(skyHorizon[k][0])}:${vec(skyHorizon[k][1])};
 vec3 hy=n.y>=0.? ${vec(skyHorizon[k][2])}:${vec(skyHorizon[k][3])};
 float ax=n.x*n.x,ay=n.y*n.y;
 vec3 directional=(hx*ax+hy*ay)/max(.001,ax+ay);
 // Low-order directional variation, bounded and fade at zenith.
 vec3 skyDiffuse=ambientLight*mix(vec3(1.),directional,.42*(ax+ay));
 fill=mix(ground,skyDiffuse,hemi);`:""}
 fill*=${k==="fin"||k==="por"||k==="sar"?".69+.31*sun":k==="swe"?".87+.13*sun":".85+.15*sun"};
 float diffuse=max(dot(n,sunlight),0.)/max(sunlight.z,.57);
 float wrap=clamp((dot(n,sunlight)+.31)/(max(sunlight.z,.57)+.31),0.,1.45);
 vec3 key=keyLight*min(1.64,mix(diffuse,wrap,softness))*sun;
 ${night?`vec3 flame=flare.xyz-p;
 float fuzz=1./(1.+.56*dot(flame,flame));
 fill+=vec3(4.02,.302,.093)*fuzz*flare.w*(.55+.45*max(.0,dot(flame/max(.1,length(flame)),n)));
 // Road photometry is expressed at grazing incidence; retain this response
 // while keeping away-facing banks, walls and props on the dark side.
 vec3 toLamp=beamOrigin.xyz-p;
 float alignment=dot(n,toLamp/max(.1,length(toLamp)));
 float front=.25+.75*smoothstep(-.20,.20,alignment);
 return fill+key+headlamps(p)*front;`:"return fill+key;"}
}
// One-bounce ground irradiance, sampled from the actual world-ground atlas.
// This approximate Lambertian bounce is strongest on down-facing leaves,
// fenders and vertical rocks; upward-facing ground does not light itself.
vec3 scanBounce(vec3 groundColour,vec3 n,float visible){
 ${night?'return vec3(0.);':`float hemisphere=clamp(.5-.5*n.z,0.,1.);
 vec3 g=groundColour*groundColour;
 return g*(ambientLight*.34+keyLight*(.11+.20*visible))*hemisphere;`}
}
vec3 sceneryDiffuse(vec3 colour,vec3 flux){
 // Texture scans and atlases are display-referred UNORM. Decode albedo
 // before multiplying radiance, then use a hue-preserving highlight shoulder
 // on the receiver only (no global contrast/saturation filter).
 vec3 a=max(colour,vec3(0.)),r=a*a*max(flux,vec3(0.));
 #ifdef RALLY_HDR
 return sqrt(r);
 #else
 float peak=max(r.r,max(r.g,r.b)),w=max(0.,peak-.77);
 // Above 0.77 the shoulder approaches display white monotonically; it
 // cannot invert a highlight or independently clip RGB channels.
 float gain=1.-w*w/max(.00001,peak*(.23+w));
 return sqrt(r*gain);
 #endif
}
vec3 leafFlux(vec3 n,vec3 ray,float visible,float blade){
 ${night?'return vec3(0.);':`float facing=max(dot(ray,sunlight),0.);
 float back=.24+.76*facing*facing;
 float crossLight=.34+.66*(1.-abs(dot(n,sunlight)));
 vec3 transmission=keyLight*vec3(.83,1.05,.65)*visible*back*crossLight*(.024+.26*blade);
  ${k==="fir"||k==="wal"||k==="ger"?`transmission+=ambientLight*vec3(.87,1.06,.70)*blade*.082*(.40+.60*(1.-abs(n.z)));`:""}
  return transmission;`}
}
// Low-step single-scatter path for sunny forests. It tests the existing
// world canopy shadow depth at actual points in the air. This is not a
// camera overlay/painted streak, nor a second landscape render.
float shaftVisibility(vec3 p){
 vec3 q=(vSun*vec4(p,1.)).xyz*.5+.5;
 float edge=solarEdge(q);
 if(edge>=.488)return 1.;
 return mix(texture(sunDepth,q),1.,solarFade(edge));
}
vec3 atmosphere(vec3 c,vec3 ray,float dist,int pass){
 float far=max(0.,dist-${glFloat(hazeStart)});
 float f=1.-exp(-${glFloat(ext)}*dist-${glFloat(hazeCurve)}*far*far);
 ${k==="sar"?`float dust=sin((ray.x+eye.x)*.14+(ray.y+eye.y)*.063-info.x*.42);
  c=mix(c,vec3(.81,.697,.545),(.030+.023*dust)*smoothstep(16.,75.,dist)*exp(-.16*abs(ray.z)));`:""}
 // Camera-relative panoramas belong in the sky, never on a solid. Airlight
 // lowers contrast but keeps authored landforms visible at the horizon.
 // The dark mountains retain their silhouette; there is no luminous blue
 // airlight lifting unlit roadside geometry on the night stage.
 float airAmount=${night?".56":k==="swe"?".77":".78"}*f;
 #ifdef RALLY_HDR
 // Linear fog is intrinsically brighter over dark leaves than a display
 // lerp. Calibrate extinction so nearby rain vegetation retains detail.
 float calibrated=airAmount*${k==="fir"||k==="wal"?".46":night?".72":".69"};
 c=sqrt(mix(c*c,air*air,calibrated));
 ${directionalAir[k]?`if(pass==0&&dist>7.){
  vec3 dir=ray/max(.01,dist);
  float mu=max(0.,dot(dir,sunlight));
  // Aerosol haze is strongly forward scattering, not a white screen
  // even when looking away from the sun. A small smooth angular ramp
  // retains real sun rays through the canopy without lifting shade.
  float phase=smoothstep(.30,.76,mu)*(.018+.982*pow(mu,8.));
  float reach=min(dist,${glFloat(directionalAir[k][1])});
  if(phase>.001){
   float vis=0.;
   // Deterministic canopy-shadow integration, only along visible sunward
   // air paths. The camera does not paint arbitrary god-ray streaks.
   for(int i=0;i<6;i++){
    float at=(float(i)+.5)/6.;
    vis+=shaftVisibility(eye.xyz+dir*(1.2+(reach-1.2)*at));
   }
   vis*=1./6.;
   float density=${glFloat(directionalAir[k][0])};
   float scatter=(1.-exp(-density*reach))*phase*vis*.22*smoothstep(7.,23.,dist);
   c=sqrt(c*c+keyLight*scatter);
  }
 }`:""}
 ${night?`vec3 beamScatter=(headlamps(eye.xyz+ray*.32)+headlamps(eye.xyz+ray*.71))*.5;
 c=sqrt(c*c+beamScatter*(.014*(1.-exp(-dist*.018))));`:""}
 #else
 c=mix(c,air,airAmount);
 #endif
 ${night?`if(flare.w>0.){
  vec3 origin=flare.xyz-eye.xyz;
  vec3 r=ray/max(dist,.01);
  float at=clamp(dot(origin,r),0.,dist);
  vec3 delta=origin-r*at;
  float field=dot(delta,delta);
  float cloud=.65+.24*sin(ray.z*.48+info.x*.95+ray.x*.27);
  c+=vec3(.95,.065,.013)*(1.25*exp(-field*22.)+.39*exp(-field*1.72)+cloud*.162*exp(-field*.135))*flare.w;
 }`:""}
 return c;
}
`;
}
// A snapped orthographic depth texture shared by the road, roadside, front
// camera, wet mirror and moving environment probes. Trees are alpha-tested
// using the same boughs as the visible meshes. No photogrammetry at runtime.

function makeSun(gl,stage,small,bind,compile,terrainVS,plantVS,batches,terrainVAO,
                 plantVAO,groups,plantInfo,setInstances,terrainPages){
 const k=stage?.typ||'fir',axis=climates[k][0],size=small?1024:2048;
 const depth=gl.createTexture(),target=gl.createFramebuffer();
 bind('sunDepth');gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
 for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incompatible WebGL shadow framebuffer');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const solid=compile("Terrain depth",terrainVS,`#version 300 es
 precision highp float;
 flat in int tag;in vec2 uv;
 uniform sampler2D peopleMap;
 void main(){
  if(tag==30&&texture(peopleMap,uv).a<.46)discard;
  if(tag==33||tag==38||tag==39||tag==43)discard;
 }`);
 const leaf=compile("Canopy depth",plantVS,`#version 300 es
 precision highp float;
 flat in int tag;in vec2 uv;
 uniform sampler2D trees;
 void main(){if(tag==3&&texture(trees,uv).a<.38)discard;}`);
 const [sx,sy,sz]=axis.map(a=>a/Math.hypot(...axis)),r=Math.hypot(sx,sy);
 const x=[sy/r,-sx/r,0],y=[sz*sx/r,sz*sy/r,-r],z=[-sx,-sy,-sz];
 const matrix=new Float32Array(16);
 matrix[15]=1;
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let center=null;const shadowScratch=new Float32Array(Math.max(...groups.slice(0,15).map(g=>g.length),12));
 function update(frame){
  const eye=frame.eye;
  if(center&&Math.hypot(eye[0]-center[0],eye[1]-center[1],eye[2]-center[2])<14)return;
  center=eye.slice(0,3);
  // Quantise the two transverse axes to whole shadow texels. Refreshes do
  // not slide the edges of shadows across the road, even on steep hills.
  for(const [i,a] of [x,y,z].entries()){
   const extent=i===2?156:72;
   for(let j=0;j<3;j++)matrix[4*j+i]=a[j]/extent;
   matrix[12+i]=-Math.round(dot(a,center)*size/(2*extent))*2/size;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,size,size);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(solid.p);gl.uniformMatrix4fv(solid.u.vp,false,matrix);
  if(solid.u.eye)gl.uniform4fv(solid.u.eye,eye);
  gl.bindVertexArray(terrainVAO);
  // Use the real world-space shadow receiver volume, not a station range
  // that drops adjacent switchback hillsides and their shadows.
  const planes=landscapePlanes(matrix,new Float64Array(24),4);
  if(terrainPages){
   const draw=(first,count)=>gl.drawElements(gl.TRIANGLES,count*1.5,gl.UNSIGNED_INT,first*6);
   drawLandscape(terrainPages.road,planes,draw);drawLandscape(terrainPages.land,planes,draw);
  }else for(const row of batches)if(inSight(row,frame,132)){
   gl.drawElements(gl.TRIANGLES,row[3]*1.5,gl.UNSIGNED_INT,row[1]*6);
  }
  gl.useProgram(leaf.p);gl.uniformMatrix4fv(leaf.u.vp,false,matrix);
  gl.uniform4f(leaf.u.info,0,0,0,0);
  gl.bindVertexArray(plantVAO);
  for(let g=0;g<15;g++){
   const src=groups[g], [base,compactCount,,height,wide,shadowCount]=plantInfo[g],n=shadowCount||compactCount;
   let count=0;
   const data=shadowScratch;
   for(let j=0;j<src.length;j+=12){
    const radius=1.15*wide*Math.hypot(src[j+4],src[j+5]),up=height*src[j+6],down=-.6*src[j+6];
    if(!insidePlant(planes,src[j],src[j+1],src[j+2],radius,down,up))continue;
    data.set(src.subarray(j,j+12),count*12);count++;
   }
   if(!count)continue;
   setInstances(data.subarray(0,count*12));
   gl.drawArraysInstanced(gl.TRIANGLES,base,n,count);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 function lower(src,d){
  let l=0,h=src.length/12;
  while(l<h){const m=(l+h)>>1;if(src[m*12+3]<d)l=m+1;else h=m}
  return l;
 }
 return {update,matrix};
}
