// Surface kick-up is authored per tyre, in world coordinates. Rotating
// wheels eject material; a locked rear pair still scrubs while it slides.
function sprayMaterial(k,v){
 const off=Math.min(1,Math.max(0,v.off||0)),ice=k==="swe"?v.grip<.49:v.grip<.65;
 if(v.ford)return {kind:"water",rgb:[.77,.78,.74],base:1.25,life:.70,rise:3.2,growth:.84,alpha:.28,grit:3};
 if(k==="fir")return {kind:"water",rgb:[.67,.75,.79],base:.63+off*.13,life:.83,rise:1.55,growth:.82,alpha:.30,grit:3};
 if(k==="swe")return {kind:"snow",rgb:[.88,.93,.98],base:ice?.43:.83,life:1.42,rise:2.1,growth:1.29,alpha:.46,grit:2};
 if(k==="alp"&&ice)return {kind:"snow",rgb:[.85,.9,.97],base:.48,life:1.14,rise:1.65,growth:.95,alpha:.37,grit:2};
 if(k==="wal")return {kind:"mud",rgb:[.49,.415,.31],base:.70,life:1.04,rise:1.45,growth:.86,alpha:.35,grit:1};
 if(k==="fin"||k==="sar"||(k==="por"&&v.rough>.52)||off>.17)
   return {kind:"dust",rgb:k==="fin"?[.72,.62,.48]:k==="sar"?[.81,.64,.43]:[.83,.69,.49],
      base:1.02,life:1.98,rise:1.04,growth:1.82,alpha:.46,grit:1};
 return {kind:"dry",rgb:[.62,.64,.65],base:0,life:.62,rise:.33,growth:.48,alpha:.12,grit:0};
}
function sprayForces(v,id){
 const side=id?1:-1,roll=v.rearWheelSpeed??v.velocity*(1-v.rearLock);
 const longitudinal=v.velocity+side*.785*v.slip, lateral=v.side-1.275*v.slip;
 const shear=Math.hypot(longitudinal-roll,lateral);
 const beta=Math.atan2(lateral,Math.max(.1,Math.abs(longitudinal)));
 return {rolling:Math.abs(roll),longitudinal,lateral,shear,beta,side,
    energy:Math.min(1.8,.05*shear+.64*Math.abs(Math.sin(beta))+.24*v.rearLock)};
}
function makeTrail(gl,k,small,compile){
 const cap=small?220:440,stride=12,values=new Float32Array(stride*cap);
 const data=[],offset=[0,0,0,0],seeds=[7123,6274,13951,31627];
 function random(i){
  seeds[i]=(Math.imul(seeds[i],1664525)+1013904223)>>>0;
  return seeds[i]/4294967296;
 }
 const effect=compile("Tyre trail",`#version 300 es
 precision highp float;
 layout(location=0) in vec4 pos;
 layout(location=1) in vec4 tint;
 layout(location=2) in vec4 state;
 uniform mat4 vp,worldFromView;
 out vec2 uv;
 out vec4 color;
 flat out vec4 params;
 void main(){
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec3 dx=normalize(worldFromView[0].xyz);
  vec3 dy=normalize(worldFromView[1].xyz);
  vec3 p=pos.xyz+pos.w*(corner.x*dx+corner.y*dy*state.w);
  gl_Position=vp*vec4(p,1.);
  uv=corner;color=tint;params=state;
 }`,`#version 300 es
 precision highp float;
 in vec2 uv;
 in vec4 color;
 flat in vec4 params;
 uniform sampler2D grit;
 out vec4 pixel;
 void main(){
  float radius=dot(uv,uv),type=params.z;
  if(radius>1.)discard;
  vec2 p=uv*.17+params.xy;
  float a=texture(grit,p).r,b=texture(grit,p*2.82).g;
  float fall=1.-smoothstep(.01,1.,radius);
  if(type<.5){
   float curl=clamp(.67+(a-.48)*2.25+(b-.5)*.9,.03,1.32);
   pixel=vec4(color.rgb*(.83+.28*b),color.a*fall*fall*curl);
  }else if(type<1.5){
   // Irregular, dark gravel chips rather than flat cloud sprites.
   float cut=max(abs(uv.x)+.24*abs(uv.y),abs(uv.y)+.19*abs(uv.x));
   pixel=vec4(color.rgb*(.56+.7*a),color.a*(1.-smoothstep(.68,.98,cut)));
  }else if(type<2.5){
   pixel=vec4(color.rgb*(.90+.15*a),color.a*fall*(.55+.45*a));
  }else{
   float core=1.-smoothstep(.22,.96,abs(uv.x));
   pixel=vec4(color.rgb*(.82+.42*a),color.a*core*fall);
  }
 }`);
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,values.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,16*i);
  gl.vertexAttribDivisor(i,1);
 }
 let prev=null;
 function source(x){
  const v=x.vehicle,material=sprayMaterial(k,v);
  const speed=Math.min(1,Math.max(0,(Math.max(v.speed,v.burnSpeed||0)-.75)/19));
  if(!v.grounded||speed<=0){offset.fill(0);return}
  if(prev&&!prev.vehicle.grounded)offset.fill(0);
  const dt=prev?x.t-prev.t:0;
  const ca=Math.cos(v.angle),sa=Math.sin(v.angle);
  for(let i=0;i<(v.ford?4:2);i++){
   const force=sprayForces(v,i%2),rand=()=>random(i),rear=i<2;
   const rolling=rear?force.rolling:Math.abs(v.frontWheelSpeed??v.velocity),slip=rear?force.energy:.2;
   let amount=material.base*(.32+.68*speed)*(.65+.35*Math.min(1,rolling/15))+
      (material.kind==="dry"?.09: .82)*slip;
   if(v.ford)amount+=.44;
   amount=Math.min(1.65,amount);
   if(amount<.065)continue;
   const dst=v.pivots[i],from=prev?.vehicle.pivots[i]||dst;
   const distance=Math.hypot(dst[0]-from[0],dst[1]-from[1],dst[2]-from[2]);
   if(distance>Math.max(4,1.8*v.speed*Math.max(.017,dt)+1)){offset[i]=0;continue}
   const pitch=(small?.30:.18)/(.50+.75*amount);
   offset[i]+=rear&&v.burnSpeed?v.burnSpeed*Math.max(0,dt)*.65:distance;const count=prev?Math.min(24,Math.floor(offset[i]/pitch)):1;
   offset[i]%=pitch;
   for(let j=0;j<count;j++){
    const f=(j+.5)/count,born=x.t-Math.max(0,dt)*(1-f);
    const raw=from.map((m,n)=>m+(dst[n]-m)*f);
    raw[0]-=sa*.13*Math.sign(v.velocity||1);raw[1]-=ca*.13*Math.sign(v.velocity||1);raw[2]+=.08;
    const tint=material.rgb,shade=(.67+.37*x.ambient)*(.85+.24*rand());
    const motes=material.grit?(small?2:3):1;
    for(let mote=0;mote<motes;mote++){
     const cloud=mote===0,r=rand(),type=cloud?0:material.grit;
     const outward=force.side*(.42+rand()*1.04+speed*.62+(v.ford?2.2:0));
     // Wheel contact side velocity determines the direction of the rooster tail.
     // A rotating tyre supplies rearward kick; even a stopped wheel scrubs
     // laterally and longitudinally against the moving road during a drift.
     const sideVel=outward+force.lateral*(cloud?.50:.86);
     const rearVel=-(.44+rolling*(cloud?.10:.24)+.14*Math.abs(force.longitudinal-(v.rearWheelSpeed??v.velocity))+
       rand()*(.84+slip*1.7))*Math.sign(v.velocity||1);
     const vx=sideVel*ca+rearVel*sa+(rand()-.5)*.88,vy=rearVel*ca-sideVel*sa+(rand()-.5)*.88;
     const vz=material.rise*(cloud?.40+rand()*.88:.64+rand()*1.2)+.4*slip+(v.ford?1.6:0);
     const size=cloud?.24+rand()*(material.kind==="snow"?.39:material.kind==="dust"?.40:.26):(type===1?.018+rand()*.038:type===2?.022+rand()*.054:.012+rand()*.023);
     const life=cloud?material.life*(.65+.65*r):.27+rand()*(type===1?.43:.53);
     const alpha=cloud?material.alpha*Math.min(1.45,amount)*(.88+.12*speed):Math.min(.92,.57+slip*.23+speed*.12);
     data.push({raw,vx,vy,vz,life,size,born,cloud,type,seed:rand(),alpha,
       growth:material.growth*(.65+.50*speed+.22*slip),rgb:tint.map(c=>c*shade*(type===1?.60+.30*r:1))});
    }
   }
  }
 }
 return (x,reset)=>{
  if(reset||prev&&x.t<prev.t){prev=null;data.length=0;offset.fill(0)}
  if(!prev||prev.t!==x.t)source(x);
  prev=x;
  if(data.length>cap)data.splice(0,data.length-cap);
  let n=0;
  for(let i=data.length-1;i>=0;i--){
   const p=data[i],t=x.t-p.born,a=t/p.life,pos=p.raw;
   const z=pos[2]+t*p.vz-(p.cloud?.30:4.91)*t*t;
   if(a>=1||a<0||z<pos[2]-.11){data.splice(i,1);continue}
   const px=pos[0]+p.vx*t,py=pos[1]+p.vy*t;
   const d=Math.hypot(px-x.eye[0],py-x.eye[1],z-x.eye[2]);
   const fade=Math.max(0,Math.min(1,(d-.45)*1.05));
   if(!fade)continue;
   const radius=p.size+(p.cloud?t*p.growth:0);
   const opacity=p.alpha*(1-a)**(p.cloud?1.28:.82)*fade;
   values.set([px,py,z,radius,...p.rgb,opacity,p.seed+.059*t,p.seed*1.83-.057*t,p.type,p.cloud?.76:p.type===3?2.45:p.type===1?.82:1.17],n*stride);n++;
  }
  if(!n)return;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,values,0,stride*n);
  gl.useProgram(effect.p);
  gl.uniformMatrix4fv(effect.u.vp,false,x.world);
  gl.uniformMatrix4fv(effect.u.worldFromView,false,x.inv);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);
 };
}
