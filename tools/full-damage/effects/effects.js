// V77_FULL_DAMAGE_FX: cosmetic only, bounded single-pass world-space billboards.
// Smoke is time/pose-derived so seeking a replay doesn't spawn fake old contacts.
// Bursts consume only new, live, high-severity contact events.
function rallyFullDamageFX(gl){
 const smokeMax=16,chipMax=20,cap=smokeMax+chipMax,stride=12,chipStride=11;
 const raw=new Float32Array(cap*stride),batch=new Float32Array(cap*stride),chips=new Float64Array(chipMax*chipStride),distances=new Float64Array(cap),order=new Int16Array(cap);
 const stats={draws:0,smoke:0,debris:0,peak:0,uploadBytes:0},
  vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec4 center;
 layout(location=1) in vec4 tint;
 layout(location=2) in vec4 detail;
 uniform mat4 vp,inv;
 out vec2 uv;out vec4 color;flat out vec4 state;
 void main(){vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
   vec3 R=normalize(inv[0].xyz),U=normalize(inv[1].xyz);
   float c=cos(detail.y),s=sin(detail.y);
   vec2 v=vec2(c*corner.x-s*corner.y*detail.z,s*corner.x+c*corner.y*detail.z);
   gl_Position=vp*vec4(center.xyz+center.w*(R*v.x+U*v.y),1.);
   uv=corner;color=tint;state=detail;
 }`,
 fs=`#version 300 es
 precision highp float;
 in vec2 uv;in vec4 color;flat in vec4 state;out vec4 pixel;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){
   if(state.x<.5){float r=length(uv);if(r>1.)discard;
     vec2 p=uv*3.1+vec2(state.w*17.,state.w*29.);
     float a=n(p),b=n(p*2.7+vec2(a,-a)*.7);
     float density=smoothstep(.015,.58,1.-r+.38*(a-.5)+.18*(b-.5));
     float edge=(1.-smoothstep(.67,1.,r));
     pixel=vec4(color.rgb*(.70+.32*a+.20*b),color.a*density*edge*(.57+.48*b));
   }else if(state.x<1.5){
     float shape=max(abs(uv.x+.21*uv.y)+.22*abs(uv.y),abs(uv.y-.13*uv.x)+.32*abs(uv.x));
     if(shape>.99)discard;
     float facet=uv.y>.22*uv.x?.93:uv.x<-.22?.47:.68;
     pixel=vec4(color.rgb*facet,color.a*(1.-smoothstep(.76,.99,shape)));
   }else{
     float a=(1.-smoothstep(.07,1.,abs(uv.x)))*(1.-smoothstep(.20,1.,abs(uv.y)));
     pixel=vec4(mix(color.rgb,vec3(1.,.82,.38),max(0.,1.-2.5*abs(uv.x))),color.a*a);
   }
   if(pixel.a<.008)discard;
 }`;
 // Compile at normal renderer creation, never on the first contact. The shader
 // is independent of the authored surface/world shader and uses no textures.
 function compile(kind,source){const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const m=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(m||'damage effect shader');}return s;}
 let program=null,vao=null,vbo=null,uVP=null,uInv=null,failed=false,run=-1,seq=0,lastTime=-Infinity,live=0,write=0,count=0,smokes=0,debris=0;
 try{const a=compile(gl.VERTEX_SHADER,vs),b=compile(gl.FRAGMENT_SHADER,fs);program=gl.createProgram();
  gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'damage effect link');
  uVP=gl.getUniformLocation(program,'vp');uInv=gl.getUniformLocation(program,'inv');
  vao=gl.createVertexArray();vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,batch.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,16*i);gl.vertexAttribDivisor(i,1);}
  gl.bindVertexArray(null);
 }catch(e){failed=true;if(program)gl.deleteProgram(program);if(vao)gl.deleteVertexArray(vao);if(vbo)gl.deleteBuffer(vbo);console.warn('Cosmetic damage particles unavailable',e);}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=n=>{const f=Math.sin(n*12.9898+78.233)*43758.5453;return f-Math.floor(f);};
 function clear(id,sequence){run=id;seq=sequence;live=0;write=0;lastTime=-Infinity;stats.smoke=stats.debris=stats.uploadBytes=0;for(let i=0;i<chipMax;i++)chips[i*chipStride+6]=-Infinity;}
 function put(eye,x,y,z,r,red,green,blue,a,kind,rotation,aspect,seed){
  if(count>=cap||a<.009)return;
  const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],distance=dx*dx+dy*dy+dz*dz;
  // No clipping through the camera plane or filling the screen at contact.
  if(distance<.32||distance>8100)return;
  const o=count*stride;raw[o]=x;raw[o+1]=y;raw[o+2]=z;raw[o+3]=r;
  raw[o+4]=red;raw[o+5]=green;raw[o+6]=blue;raw[o+7]=a;raw[o+8]=kind;raw[o+9]=rotation;raw[o+10]=aspect;raw[o+11]=seed;
  distances[count]=distance;let j=count;while(j&&distances[order[j-1]]<distance){order[j]=order[j-1];j--;}order[j]=count++;if(kind===0)smokes++;else debris++;
 }
 function emit(e,d){
  if(e.physicalTransfer===false||!(e.criticalImpact||e.severity>=.73&&e.closing>=16)||!(e.delta>0)||!e.worldPoint||!e.normal||!Number.isFinite(e.time))return;
  const p=e.worldPoint,n=e.normal;if(!Number.isFinite(p[0]+p[1]+p[2]+n[0]+n[1]))return;
  // Direction comes from the actual resolved outward contact normal; wooden
  // posts and vegetation produce fragments only, not gratuitous sparks.
  const metal=/guardrail|barrier|wall|concrete|traffic|car|rock|stone/i.test(e.type||''),num=e.criticalImpact?16:9,base=Number(d.seed||0)+Number(e.sequence||e.tick||0)*13;
  for(let j=0;j<num;j++){
   const seed=base+j*7.17,q=chipStride*(write++%chipMax),spark=metal&&hash(seed+7)>.37;
   const scatter=(hash(seed+1)-.5)*5.2,force=1.3+hash(seed+2)*5.4;
   chips[q]=p[0]+n[0]*.045;chips[q+1]=p[1]+n[1]*.045;chips[q+2]=p[2]+.01;
   chips[q+3]=n[0]*force+n[1]*scatter;chips[q+4]=n[1]*force-n[0]*scatter;
   chips[q+5]=1.15+hash(seed+3)*(spark?3.7:2.4);chips[q+6]=e.time;
   chips[q+7]=spark?.18+hash(seed+4)*.23:.32+hash(seed+4)*.30;
   chips[q+8]=spark?.016+hash(seed+5)*.023:.023+hash(seed+5)*.040;
   chips[q+9]=spark?2:1;chips[q+10]=hash(seed+6);
  }
  live=Math.min(chipMax,live+num);
 }
 function draw(frame,cut=false){
  if(failed)return;
  const d=frame.vehicle?.damage||frame.cabinDamage;
  // Healthy, Off and Surface frames have no particle submissions/allocations.
  if(!d||d.mode!=='full'||!(d.total>0)){if(live||run!==-1)clear(-1,0);return;}
  const time=Number(frame.t),backwards=time<lastTime,reset=run!==d.id||d.sequence<seq||backwards||frame.replayReset||time-lastTime>.55;
  if(reset)clear(d.id,Math.max(0,d.sequence-1));
  // Replay snapshots deliberately carry empty events. No fabricated replay
  // sparks and no emission from stale contact markers after camera changes.
  if(d.sequence!==seq&&d.events?.length){
   for(let j=d.events.length-1;j>=0;j--){const e=d.events[j];if(e.sequence<=seq||e.time<time-.23)break;if(e.time<=time+.002)emit(e,d);}
  }
  seq=d.sequence;lastTime=time;
  const smoke=!!d.health?.engineSmoke&&d.front>=.70;
  if(!smoke&&!live){stats.smoke=stats.debris=stats.uploadBytes=0;return;}
  const eye=frame.eye,m=frame.vehicle?.model||frame.chassis;
  if(!m||!eye||!frame.inv||!frame.world)return;
  count=smokes=debris=0;
  const light=clamp(frame.weather?.daylight??frame.ambient??.75,.075,1),fill=.14+.63*light,seed=Number(d.seed||0);
  if(smoke){
   const intensity=clamp((d.front-.70)/.30,0,1),speed=Math.abs(frame.vehicle?.velocity??frame.vel??0),
    rear=.32+Math.min(2.2,speed*.075),life=1.20+intensity*.38,step=life/smokeMax,source=.74*(d.profile?.dims?.[1]??2.0);
   // Chase body is rooted at its contact plane. The cockpit chassis frame
   // origin is offset (+.137,-.43,1.334), so undo that local translation.
   const cx=frame.vehicle?0:-.137,cy=frame.vehicle?0:.43,cz=frame.vehicle?0:-1.334,
    phase=Math.floor(time/step),sub=time/step-phase;
   for(let j=0;j<smokeMax;j++){
    const a=(j+sub)/smokeMax,born=phase-j,h=hash(seed+born),k=hash(seed+born*3+17),
     u=cx+(h-.5)*(.10+.59*a),v=cy+source-rear*(a*a*life)+(k-.5)*.17,
     z=cz+.81+(.75+.22*intensity)*a+.40*a*a+(k-.5)*.17*a;
    const x=m[12]+m[0]*u+m[4]*v+m[8]*z,y=m[13]+m[1]*u+m[5]*v+m[9]*z,w=m[14]+m[2]*u+m[6]*v+m[10]*z,
     radius=.12+.38*a+.07*h,alpha=(.20+.17*intensity)*Math.min(1,a*14+.12)*(1-a)**1.5;
    put(eye,x,y,w,radius,fill*.50,fill*.535,fill*.57,alpha,0,6.283*k+a*.8,1+.18*h,h);
   }
  }
  if(live){
   let remaining=0;
   for(let j=0;j<chipMax;j++){
    const o=j*chipStride,t=time-chips[o+6],life=chips[o+7];
    if(t<0||t>=life){chips[o+6]=-Infinity;continue;}remaining++;
    const a=t/life,k=chips[o+9],p=chips[o+10],vx=chips[o+3],vy=chips[o+4],vz=chips[o+5],
     x=chips[o]+vx*t,y=chips[o+1]+vy*t,z=chips[o+2]+vz*t-4.9*t*t;
    const red=k===2?1:fill*.82,green=k===2?.36:fill*.85,blue=k===2?.055:fill*.89;
    const rotation=k===2?Math.atan2(vy,vx)+p*.8:p*6.283+t*9;
    put(eye,x,y,z,chips[o+8]*(1-.23*a),red,green,blue,.85*(1-a),k,rotation,k===2?3.0:1.25,p);
   }
   live=remaining;
  }
  stats.smoke=smokes;stats.debris=debris;stats.uploadBytes=count*stride*4;stats.peak=Math.max(stats.peak,count);
  if(!count)return;
  for(let i=0;i<count;i++){const at=order[i]*stride;for(let j=0;j<stride;j++)batch[i*stride+j]=raw[at+j];}
  gl.useProgram(program);gl.uniformMatrix4fv(uVP,false,frame.world);gl.uniformMatrix4fv(uInv,false,frame.inv);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,batch,0,count*stride);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);stats.draws++;
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 return {draw,stats};
}
