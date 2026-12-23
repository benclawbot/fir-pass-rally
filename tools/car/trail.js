// Distance-spaced emitters leave particles behind in world space. A reset,
// recovery or camera cut must not draw a connecting streak through the scene.
function makeTrail(gl,k,small,compile){
 const cap=small?136:256,stride=12,values=new Float32Array(stride*cap);
 const data=[],offset=[0,0],seeds=[7123,6274];
 const color={por:[.83,.655,.439],fin:[.78,.677,.545],sar:[.83,.625,.414],swe:[.868,.922,.986],
  fir:[.522,.569,.57],alp:[.37,.392,.452],ger:[.654,.634,.611],wal:[.509,.46,.381]}[k];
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
  float radius=dot(uv,uv);
  if(radius>1.)discard;
  vec2 p=uv*.112+params.xy;
  float a=texture(grit,p).r,b=texture(grit,p*2.82).g;
  float wisps=clamp(.73+(a-.48)*2.5+(b-.5)*1.26,.0,1.5);
  float falloff=1.-smoothstep(.02,.99,radius);
  float alpha=falloff*mix(.28*falloff+.72*wisps,1.,params.z);
  pixel=vec4(color.rgb*(.83+.34*b),color.a*alpha);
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
  const v=x.vehicle;
  const slide=Math.min(1,Math.abs(v.side)*.153+Math.abs(v.slip)*.34+.51*v.rearLock);
  const dry=k==="fin"||k==="sar"||(k==="por"&&v.rough>.57);
  const mist=k==="fir"||k==="wal"||k==="alp";
  const powder=k==="swe"||k==="alp";
  const boost=v.ford?1:0,density=dry?.68:mist?.338:powder?.404:Math.min(1,slide*.8+v.off);
  const speed=Math.min(1,Math.max(0,(v.speed-1.2)/18));
  const amount=Math.min(1,(density+slide*.44+v.off*.48+boost)*(.45+.55*speed));
  const alpha=(.244+slide*.16+boost*.311)*amount;
  if(!v.grounded||speed<=0||amount<.025)return;
  for(let i=0;i<(v.ford?4:2);i++){
   const id=i%2,s=id?1:-1,rand=()=>random(id);
   const dst=v.pivots[i],from=prev?.vehicle.pivots[i]||dst;
   const distance=Math.hypot(dst[0]-from[0],dst[1]-from[1],dst[2]-from[2]);
   const pitch=(small?.304:.179)/(.69+.41*amount);
   if(i<2)offset[id]+=distance;
   const count=prev?(i>=2?1:Math.min(12,Math.floor(offset[id]/pitch))):1;
   if(i<2)offset[id]%=pitch;
   for(let j=0;j<count;j++){
    const f=(j+.5)/count,lag=prev?(x.t-prev.t)*(1-f):0;
    const elapsed=lag;
    const spread=(s*(.67+rand()*.81+boost*2.91)-v.side*.22);
    const shift=-(.076*v.speed+rand()*(1.7+slide*1.7))*Math.sign(v.velocity||1);
    const ca=Math.cos(v.angle),sa=Math.sin(v.angle);
    const raw=from.map((m,n)=>m+(dst[n]-m)*f);
    raw[0]-=sa*.21;raw[1]-=ca*.21;raw[2]+=.082;
    const tint=v.ford?[.737,.716,.644]:color;
    const shade=(.615+.41*x.ambient)*(.807+.276*rand());
    for(let mote=0;mote<(small?2:3);mote++){
     const big=mote===0,r=rand(),size=big?.20+rand()*.226:.007+.019*r;
     const vx=spread*ca+shift*sa+(rand()-.5)*.78,vy=shift*ca-spread*sa+(rand()-.5)*.91;
     const vz=big?.57+rand()*.84+boost*2.15:rand()*(1.75+slide+boost*5.5);
     const life=big?(dry?1.48:.84)*(.634+.58*r):.19+rand()*.47;
     data.push({raw,vx,vy,vz,life,size,born:x.t-elapsed,big,seed:rand(),
       alpha:big?alpha:Math.min(.85,alpha*4),growth:1.66+speed*.858+boost,
       rgb:tint.map(c=>c*shade*(big?1:mist||powder?1.22:.52+.31*r))});
    }
   }
  }
 }
 return (x,reset)=>{
  if(reset){prev=null;data.length=0;offset.fill(0)}
  if(!prev||prev.t!==x.t)source(x);
  prev=x;
  if(data.length>cap)data.splice(0,data.length-cap);
  let n=0;
  for(let i=data.length-1;i>=0;i--){
   const p=data[i],t=x.t-p.born,a=t/p.life,pos=p.raw;
   const z=pos[2]+t*p.vz-(p.big?.23:4.91)*t*t;
   if(a>=1||a<0||z<pos[2]-.13){data.splice(i,1);continue}
   const px=pos[0]+p.vx*t,py=pos[1]+p.vy*t;
   const d=Math.hypot(px-x.eye[0],py-x.eye[1],z-x.eye[2]);
   const fade=Math.max(0,Math.min(1,(d-.85)*.72));
   if(!fade)continue;
   const radius=p.size+(p.big?t*p.growth:0);
   values.set([px,py,z,radius,...p.rgb,p.alpha*(1-a)**1.49*fade,
     p.seed+.035*t,p.seed*1.83-.043*t,p.big?0:1,p.big?.772:1.21],n*stride);
   n++;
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
