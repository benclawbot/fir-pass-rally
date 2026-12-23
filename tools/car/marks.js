// Recent tyre contact ribbons remain on the road in world coordinates, even
// when the car countersteers or reverses. Draw only while the surface is marked.
function makeTracks(gl,k,compile){
 const pipeline=compile("Tyre impressions",`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 stamp;
 uniform mat4 vp;
 out vec3 mark;
 void main(){gl_Position=vp*vec4(position,1.);mark=stamp;}`,
 `#version 300 es
 precision highp float;
 in vec3 mark;
 uniform sampler2D grit;
 out vec4 pixel;
 void main(){
   float l=abs(mark.x);
   float mask=1.-smoothstep(.633,1.,l);
   vec3 grain=texture(grit,vec2(mark.x*.093,mark.y*.761)).rgb;
   float lug=sin(mark.y*53.+l*3.8);
   float tread=1.-.275*smoothstep(.18,.871,lug);
   float a=mark.z*mask*clamp(.25+1.47*grain.r,.0,1.15)*tread;
   pixel=vec4(.086,.067,.052,a);
 }`);
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 const count=120,vertices=new Float32Array(6*6*count*2);
 const previous=[];
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i);
 }
 return (x,reset)=>{
  if(reset)previous.length=0;
  const v=x.vehicle,last=previous.at(-1);
  const sweep=Math.abs(v.side-v.slip*1.275);
  const press=Math.min(1,v.rearLock*1.13+sweep*.144);
  const gravel=k==="fin"||k==="sar"||(k==="por"&&v.rough>.57);
  const imprint=gravel?.207:k==="swe"?.26:k==="wal"?.193:k==="alp"?.066:0;
  const force=v.grounded&&!v.ford?Math.min(1,imprint+.49*press):0;
  const step=last?Math.hypot(v.pivots[0][0]-last.hub[0][0],v.pivots[0][1]-last.hub[0][1]):0;
  if(!last||step>.096||last.touch!==v.grounded){
   const width=.116+.072*press;
   previous.push({t:x.t,hub:v.pivots,force,travel:(last?.travel||0)+step,touch:v.grounded,
     cross:[v.model[0]*width,v.model[1]*width,v.model[2]*width]});
  }
  while(previous.length>count||previous.length&&x.t-previous[0].t>6.8)previous.shift();
  let n=0;
  for(let i=1;i<previous.length;i++){
   const a=previous[i-1],b=previous[i];
   if(!a.force||!b.force||b.travel-a.travel>2.15)continue;
   for(let j=0;j<2;j++){
    function corner(sample,d){
     const p=sample.hub[j],across=sample.cross;
     const fade=Math.min(1,(6.8-x.t+sample.t)*.8);
     vertices[n++]=p[0]+across[0]*d;
     vertices[n++]=p[1]+across[1]*d;
     vertices[n++]=p[2]+across[2]*d+.017;
     vertices[n++]=d;vertices[n++]=sample.travel;vertices[n++]=sample.force*fade;
    }
    corner(a,-1);corner(a,1);corner(b,1);
    corner(a,-1);corner(b,1);corner(b,-1);
   }
  }
  if(n===0)return;
  gl.useProgram(pipeline.p);gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices,0,n);
  gl.uniformMatrix4fv(pipeline.u.vp,false,x.world);
  gl.drawArrays(gl.TRIANGLES,0,n/6);
 };
}
