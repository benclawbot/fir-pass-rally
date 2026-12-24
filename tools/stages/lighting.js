// This module lives inside RallyStage. All new maps are selected per stage.
// Satnav, physics and replay retain their original course JSON.
const textureSets=__SCENERY_TEXTURES__;
function maps(stage){
 const k=stage?.typ||"fir";
 return {...textureSets.common,...textureSets.stages[k]};
}
// Sun vector in game space, skylight in shadow, direct gain, aerial tint,
// extinction, panorama rotation. The overcast stages use a broad high light.
const climates={
 fir:[[-.22,.24,.95],[.70,.77,.85],[.26,.25,.22],[.58,.66,.72],.0070,.16],
 fin:[[-.79,.18,.59],[.48,.55,.63],[.73,.64,.52],[.64,.73,.84],.0013,.30],
 por:[[-.31,-.51,.80],[.52,.59,.72],[.68,.59,.48],[.64,.73,.84],.0014,.755],
 sar:[[-.87,.04,.536],[.498,.518,.592],[.792,.639,.48],[.755,.753,.735],.0029,.95],
 alp:[[-.35,.22,.91],[.10,.136,.205],[.08,.093,.126],[.055,.083,.135],.0048,.23],
 swe:[[-.88,.25,.41],[.52,.626,.765],[.61,.488,.297],[.71,.794,.89],.0019,.30],
 ger:[[-.38,.25,.89],[.69,.735,.785],[.34,.314,.278],[.687,.731,.775],.0024,.37],
 wal:[[.16,.35,.925],[.61,.675,.75],[.34,.32,.266],[.565,.624,.685],.0052,.32]
};
const glFloat=n=>Number(n).toFixed(6),vec=a=>"vec3("+a.map(glFloat).join(",")+")";
function sceneryLight(k){
 const [s,a,b,haze,ext,rot]=climates[k];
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
 ${k==="fir"?`c=mix(c*vec3(.72,.785,.83),air,.45);`:
    k==="wal"?`c=mix(c*vec3(.84,.884,.951),air,.22);`:
    k==="ger"?`c=mix(c*vec3(.86,.91,.936),air,.17);`:
    night?`float dusk=smoothstep(.082,.51,r.z);
    float sky=smoothstep(.68,.98,c.b);
    c=mix(vec3(.014,.023,.044)+vec3(.042,.076,.128)*c.b*c.b,vec3(.062,.112,.19),sky*.58);
    c*=1.-.66*dusk;`:
    k==="swe"?`c=mix(c,c*vec3(1.,.98,.953),.68);c=mix(c,air,.09);`:
    `c=mix(c,air,.095);`}
 // Fade the bottom of the projection out to our continuous haze colour.
 return mix(c,air,1.-smoothstep(-.26,-.052,r.z));
}
float shelter(vec3 P,vec3 n){
 vec3 uv=(vSun*vec4(P+n*.044,1.)).xyz*.5+.5;
 float edge=max(abs(uv.x-.5),abs(uv.y-.5));
 if(edge>=.496)return 1.;
 vec2 off=vec2(${k==="swe"?"1.32":k==="fir"||k==="ger"||k==="wal"?"2.12":"1.02"})/vec2(textureSize(sunDepth,0));
 float bias=.00038+.00035*(1.-abs(dot(n,sunlight)));
 uv.z-=bias;
 float v=texture(sunDepth,uv+vec3(off*vec2(-.68,.21),0.))+
         texture(sunDepth,uv+vec3(off*vec2(.21,.68),0.))+
         texture(sunDepth,uv+vec3(off*vec2(-.21,-.68),0.))+
         texture(sunDepth,uv+vec3(off*vec2(.68,-.21),0.));
 return mix(.25*v,1.,smoothstep(.386,.496,edge));
}
vec3 headlamps(vec3 point){
 ${night?`vec3 p=point-beamOrigin.xyz;
  vec2 f=normalize(stageAim.xy);
  float z=dot(p.xy,f),x=abs(dot(p.xy,vec2(f.y,-f.x))),range=max(z,0.);
  float y=p.z-z*stageAim.z;
  float spill=1.-smoothstep(.16,1.,length(vec2(x/(2.9+.34*range),y/(1.95+.139*range))));
  float hot=1.-smoothstep(.15,1.,length(vec2((x-.65)/(2.28+.131*range),(y+.019*range)/(1.6+.096*range))));
  float falloff=smoothstep(-2.,2.,z)*(1.-smoothstep(29.,95.,z));
  float cut=1.-.63*smoothstep(.034,.088,(y-.8)/max(range,4.));
  return (vec3(.68,.755,.865)*spill+vec3(.72,.7,.625)*hot)*falloff*cut;`:"return vec3(0.);"}
}
vec3 incident(vec3 p,vec3 n,float sun,float softness){
 float direct=clamp(dot(n,sunlight)/max(sunlight.z,.56),.0,1.42);
 vec3 fill=ambientLight*(.78+.22*max(n.z,0.));
 ${night?`vec3 flame=flare.xyz-p;
 float fuzz=1./(1.+.56*dot(flame,flame));
 fill+=vec3(4.02,.302,.093)*fuzz*flare.w*(.55+.45*max(.0,dot(normalize(flame),n)));`:""}
 return fill+keyLight*mix(direct,1.,softness)*sun+headlamps(p);
}
vec3 atmosphere(vec3 c,vec3 ray,float dist){
 float f=1.-exp(-${glFloat(ext)}*dist-${k==="fir"||k==="wal"?".000077":".000010"}*dist*dist);
 ${k==="sar"?`float dust=sin((ray.x+eye.x)*.14+(ray.y+eye.y)*.063-info.x*.42);
  c=mix(c,vec3(.81,.697,.545),(.057+.038*dust)*smoothstep(8.,53.,dist)*exp(-.16*abs(ray.z)));`:""}
 // Camera-relative panoramas belong in the sky, never on a solid. Airlight
 // lowers contrast but keeps authored landforms visible at the horizon.
 c=mix(c,air,.83*f);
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
    if(!plantVisible([planes],src[j],src[j+1],src[j+2],radius,down,up))continue;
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
