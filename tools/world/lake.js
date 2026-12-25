/* World-only lake renderer. Exact shoreline rings, real mirrored scene
   capture (existing reflection target), optical depth and derivative-safe
   wind ripples. No extra sampler unit or WRC stage mutation. */
(function(root,factory){const a=factory();root.WorldLake=a;if(typeof module!=='undefined'&&module.exports)module.exports=a;})(globalThis,()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const TAU=Math.PI*2;
const shore=(world,x,z)=>world.lakeAt?.(x,z);
function landVertex(world,x,z,step,base){
 const l=shore(world,x,z);if(!l?.lake||!Number.isFinite(l.signedDistance)||l.signedDistance>step*2.65)return base;
 const low=Math.min(base,l.lake.level-.115),f=smooth(step*1.48,step*2.65,l.signedDistance);
 return lerp(low,base,f);
}
function contact(world,x,z,lattice){
 if(!(world.lakes||[]).some(l=>{const b=bounds(l);return x>=b.minX-25&&x<=b.maxX+25&&z>=b.minZ-25&&z<=b.maxZ+25;}))return lattice;
 const l=shore(world,x,z);if(!l?.lake||!Number.isFinite(l.signedDistance)||l.signedDistance>24)return lattice;
 const f=smooth(12,24,l.signedDistance),actual=world.terrainHeight(x,z);return lerp(actual,lattice,f);
}
function normal(a,b,c){const x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2,n=Math.hypot(x,y,z)||1;if(z<0){x=-x;y=-y;z=-z;}return[x/n,y/n,z/n];}
function bounds(l){if(l.bounds?.minX!==undefined)return l.bounds;if(Array.isArray(l.bounds))return {minX:l.bounds[0],minZ:l.bounds[1],maxX:l.bounds[2],maxZ:l.bounds[3]};return {minX:l.x-l.rx-100,maxX:l.x+l.rx+100,minZ:l.z-l.rz-100,maxZ:l.z+l.rz+100};}
function points(l){if(l.shoreline?.length>=8)return l.shoreline;return Array.from({length:512},(_,i)=>{const a=i/512*TAU,c=Math.cos(a),s=Math.sin(a),r=l.rotation||0;return{x:l.x+l.rx*c*Math.cos(r)-l.rz*s*Math.sin(r),z:l.z+l.rx*c*Math.sin(r)+l.rz*s*Math.cos(r),shoreWidth:5,bankWidth:18};});}
function build(world,l,small=false){
 // Shoreline polygon is star-shaped and sampled by geography, so all
 // concentric rings share the same ordered vertices and never leave bays.
 const P=points(l),n=P.length,rows=[],indices=[],waterIndices=[],landIndices=[];
 const put=(x,z,y,uv,c,tag,extra,nrm=[0,0,1])=>{const i=rows.length/20;rows.push(x,z,y,...nrm,...uv,...c,tag,0,...extra);return i;};
 const waterRing=(p,d)=>{const dx=p.x-l.x,dz=p.z-l.z,r=Math.hypot(dx,dz)||1,m=Math.max(.04,r-d)/r,x=l.x+dx*m,z=l.z+dz*m,q=shore(world,x,z),depth=Math.max(.015,q?.lake?.id===l.id&&Number.isFinite(q.depth)?q.depth:Math.min(l.maxDepth||18,d*.16)),dist=Number.isFinite(q?.signedDistance)?Math.max(0,-q.signedDistance):d;const st=p.shoreType==='sand'?1:p.shoreType==='rock'?2:p.shoreType==='reeds'?3:0;return put(x,z,l.level+.014,[x*.1,z*.1],[depth,dist,st],59,[0,0,0,1,0,0,0]);};
 // Water rings: exact boundary, fine shallow bathymetry and broad deep
 // rings. At large inward distance each radial ray stays inside its lake.
 const waterD=[0,.5,1.5,3,6,12,25,65,150],ring=[];
 for(const d of waterD){const row=[];for(const p of P){const len=Math.hypot(p.x-l.x,p.z-l.z);row.push(waterRing(p,Math.min(d,len*.73)));}ring.push(row);}
 for(let j=0;j<ring.length-1;j++)for(let i=0;i<n;i++){const a=ring[j][i],b=ring[j][(i+1)%n],c=ring[j+1][(i+1)%n],d=ring[j+1][i];waterIndices.push(a,b,c,a,c,d);}
 const centre=put(l.x,l.z,l.level+.014,[l.x*.1,l.z*.1],[l.maxDepth||20,250,0],59,[0,0,0,1,0,0,0]);
 for(let i=0;i<n;i++)waterIndices.push(ring.at(-1)[i],ring.at(-1)[(i+1)%n],centre);
 // A true shoreline land skirt replaces coarse-cut heightfield edges.
 // Tag 2 uses the same land shader as the surrounding terrain, with the
 // otherwise-unused roadA.w=0 attribute identifying the wet bank.
 const outer=[0,.5,1.5,3,6,12,22,36,52,76,108],land=[];
 function bankPoint(p,d){const dx=p.x-l.x,dz=p.z-l.z,r=Math.hypot(dx,dz)||1,m=(r+d)/r,x=l.x+dx*m,z=l.z+dz*m,q=shore(world,x,z),sd=q?.lake?.id===l.id&&Number.isFinite(q.signedDistance)?Math.max(0,q.signedDistance):d;
  const actual=world.terrainHeight(x,z),w=smooth(80,108,d),coarse=w>0?rootLattice(world,x,z):actual,height=d===0?l.level+.020:lerp(Math.max(l.level+.018,actual),coarse,w)+.018*(1-w);
  const b=world.biomeMix(x,z);return{x,z,height,sd,shoreWidth:q?.shoreWidth||6,shoreType:q?.shoreType||'gravel',c:[b.snow||0,(b.desert||0)+(b.canyon||0),b.forest||0],uv:[b.alpine||0,b.canyon||0]};}
 const bank=outer.map(d=>P.map(p=>bankPoint(p,d)));
 for(let j=0;j<bank.length;j++){const row=[];for(let i=0;i<n;i++){const p=bank[j][i],p0=bank[Math.max(0,j-1)][i],p1=bank[Math.min(bank.length-1,j+1)][i],q=bank[j][(i+1)%n],norm=normal([p0.x,p0.z,p0.height],[q.x,q.z,q.height],[p1.x,p1.z,p1.height]);row.push(put(p.x,p.z,p.height,p.uv,p.c,2,[p.sd,Math.max(0,1-p.sd/Math.max(3,p.shoreWidth)),p.shoreType==='sand'?1:p.shoreType==='rock'?2:p.shoreType==='reeds'?3:0,0,0,0,0],norm));}land.push(row);}
 for(let j=0;j<land.length-1;j++)for(let i=0;i<n;i++){const a=land[j][i],b=land[j+1][i],c=land[j+1][(i+1)%n],d=land[j][(i+1)%n];landIndices.push(a,b,c,a,c,d);}
 return {vertices:new Float32Array(rows),water:new Uint32Array(waterIndices),land:new Uint32Array(landIndices),bounds:bounds(l),count:n};
}
function rootLattice(world,x,z){return globalThis.WorldRender?.lattice?.(world,x,z,32)??world.terrainHeight(x,z);}
// Convex support hull is exact for a flat water polygon: if any frustum
// plane excludes every hull point, every triangle of this lake is outside.
function convexHull(points){const sorted=points.slice().sort((a,b)=>a.x-b.x||a.z-b.z),cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),chain=seq=>{const o=[];for(const p of seq){while(o.length>1&&cross(o[o.length-2],o[o.length-1],p)<=0)o.pop();o.push(p);}return o;};return chain(sorted).slice(0,-1).concat(chain(sorted.slice().reverse()).slice(0,-1));}
function visibleHull(l,planes,hull){if(!planes||!hull?.length)return true;for(let i=0;i<24;i+=4){let max=-Infinity;const a=planes[i],b=planes[i+1],c=planes[i+2],d=planes[i+3]+c*(l.level+.014);for(const p of hull)max=Math.max(max,a*p.x+b*p.z+d);if(max<-.01)return false;}return true;}
function reflectedMatrix(m,level){const a=Array.from(m);for(let i=0;i<4;i++){a[8+i]=-m[8+i];a[12+i]=m[12+i]+2*level*m[8+i];}return a;}
function create(gl,world,params={}){
 const small=!!params.small,cache=new Map(),hulls=new Map(),stats={passes:0,triangles:0,bytes:0,active:null},identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 let active=null,capture=null,inFlight=null;
 function viewBox(l){const b=bounds(l);return [0,0,b.minX-120,b.minZ-120,l.level-.6,b.maxX+120,b.maxZ+120,l.level+Math.max(6,80)];}
 function candidate(f){const stages=typeof RallyStage!=='undefined'?RallyStage:null,planes=stages?.landscapePlanes(f.world,new Float64Array(24),20),tight=stages?.landscapePlanes(f.world,new Float64Array(24),5),eye=f.eye||[0,0,0];let best=null,score=Infinity;for(const l of world.lakes||[]){const b=bounds(l),dx=Math.max(b.minX-eye[0],0,eye[0]-b.maxX),dz=Math.max(b.minZ-eye[1],0,eye[1]-b.maxZ),d=Math.hypot(dx,dz);if(d>3700||eye[2]<l.level-.5||planes&&!stages.insideLandscape(viewBox(l),planes))continue;let hull=hulls.get(l);if(!hull){hull=convexHull(points(l));hulls.set(l,hull);}if(!visibleHull(l,tight,hull))continue;const s=d/Math.max(1,Math.sqrt(l.area||Math.PI*l.rx*l.rz))+.00001*d;if(s<score){score=s;best=l;}}return best;}
 function drop(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vbo);gl.deleteBuffer(m.ibo);}
 function mesh(l){let m=cache.get(l.id??l.name);if(m)return m;const g=build(world,l,small),vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer(),indices=new Uint32Array(g.land.length+g.water.length);indices.set(g.land);indices.set(g.water,g.land.length);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,g.vertices,gl.STATIC_DRAW);let off=0;for(const [i,n] of [3,3,2,3,1,1,4,3].entries()){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,80,off);off+=4*n;}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);m={vao,vbo,ibo,land:g.land.length,water:g.water.length,bytes:g.vertices.byteLength+indices.byteLength,bounds:viewBox(l)};cache.set(l.id??l.name,m);return m;}
 function plan(f,cut=false){active=candidate(f);stats.active=active?.name??null;if(!active){capture=null;inFlight=null;return null;}const matrix=reflectedMatrix(f.world,active.level),eye=[f.eye[0],f.eye[1],2*active.level-f.eye[2],f.eye[3]],now=f.t||0,changed=!capture||capture.lake!==active||cut||now<capture.t||Math.hypot(f.eye[0]-capture.eye[0],f.eye[1]-capture.eye[1],f.eye[2]-capture.eye[2])>(small?2.4:1.15)||now-capture.t>(small?.09:.055)||matrix.some((v,i)=>i<12&&Math.abs(v-capture.matrix[i])>.015);
 if(!changed)return null;inFlight={lake:active,matrix,eye:f.eye.slice(0,3),t:now,frame:{...f,eye,world:matrix}};return inFlight;}
 function complete(p){if(p!==inFlight)return;capture=p;inFlight=null;stats.passes++;}
 function uniforms(programs,pass,f){const clip=pass===4?inFlight?.lake:null,valid=pass===0&&capture?.lake===active;const e=f?.eye||[0,0,0],list=(world.lakes||[]).map(l=>{const b=bounds(l),d=Math.hypot(Math.max(b.minX-e[0],0,e[0]-b.maxX),Math.max(b.minZ-e[1],0,e[1]-b.maxZ));return {l,d};}).filter(a=>a.d<4400).sort((a,b)=>a.d-b.d).slice(0,12),a=new Float32Array(48),b=new Float32Array(48),c=new Float32Array(48);for(let i=0;i<list.length;i++){const l=list[i].l,p=l.phase||[0,0,0,0,0];a.set([l.x,l.z,l.rx,l.rz],i*4);b.set([Math.cos(l.rotation||0),Math.sin(l.rotation||0),l.shapeScale||1,l.variation||1],i*4);c.set([p[0],p[1],p[2],p[3]],i*4);}const d=new Float32Array(48);for(let i=0;i<list.length;i++)d[i*4]=list[i].l.phase?.[4]||0;for(const p of programs){const u=p.u;gl.useProgram(p.p);if(u.worldLakeClip!=null)gl.uniform4f(u.worldLakeClip,clip?.level||0,clip?1:0,0,0);if(u.worldLakeState!=null)gl.uniform4f(u.worldLakeState,capture?.lake?.level||0,valid?1:0,small?1:0,0);if(u.worldLakeClipCount!=null){gl.uniform1i(u.worldLakeClipCount,list.length);for(const [name,values] of [['lakeShapeA',a],['lakeShapeB',b],['lakeShapeC',c],['lakeShapeD',d]]){const loc=u[name+'[0]']??u[name];if(loc!=null)gl.uniform4fv(loc,values);}}if(u.worldLakeVP!=null)gl.uniformMatrix4fv(u.worldLakeVP,false,capture?.matrix||identity);
 // A reflection capture never samples the texture attached to its own
 // framebuffer. Bind the active sampler to an unrelated complete scan.
 if(u.mirrorTex!=null)gl.uniform1i(u.mirrorTex,pass===4?params.fallbackUnit:params.mirrorUnit);}}
 function draw(program,matrix,pass,f){if(pass===3)return;const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),12),eye=f.eye;let count=0,bytes=0,keep=new Set();
  gl.useProgram(program.p);gl.uniformMatrix4fv(program.u.vp,false,matrix);if(program.u.passKind!=null)gl.uniform1i(program.u.passKind,pass);if(program.u.worldOrigin!=null)gl.uniform4f(program.u.worldOrigin,eye[0],eye[1],0,0);
  for(const l of world.lakes||[]){const b=bounds(l),d=Math.hypot(Math.max(b.minX-eye[0],0,eye[0]-b.maxX),Math.max(b.minZ-eye[1],0,eye[1]-b.maxZ));if(d>4350||planes&&!stage.insideLandscape(viewBox(l),planes))continue;const m=mesh(l);keep.add(l.id??l.name);bytes+=m.bytes;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.land,gl.UNSIGNED_INT,0);count+=m.land/3;if(pass!==4){gl.drawElements(gl.TRIANGLES,m.water,gl.UNSIGNED_INT,m.land*4);count+=m.water/3;}}
  if(pass===0){for(const [k,m] of cache)if(cache.size>4&&!keep.has(k)){drop(m);cache.delete(k);}stats.triangles=count;stats.bytes=bytes;}
 }
 return{plan,complete,uniforms,draw,stats,active:()=>active};
}
const glsl=`
uniform sampler2D mirrorTex;
uniform mat4 worldLakeVP;
uniform vec4 worldLakeState,worldLakeClip;
uniform int worldLakeClipCount;uniform vec4 lakeShapeA[12],lakeShapeB[12],lakeShapeC[12],lakeShapeD[12];
bool lakeInside(vec2 p){for(int i=0;i<12;i++){if(i>=worldLakeClipCount)break;vec4 a=lakeShapeA[i],b=lakeShapeB[i],c=lakeShapeC[i];if(a.z<=1.||a.w<=1.||dot(b.xy,b.xy)<.5)continue;vec2 q=p-a.xy,u=vec2(dot(q,b.xy),q.y*b.x-q.x*b.y)/max(a.zw,vec2(.01));float rho=length(u);if(rho>1.37*b.z+42./max(.01,min(a.z,a.w)))continue;float t=atan(u.y,u.x),radius=b.z*(.95+b.w*(.119*sin(3.*t+c.x)+.090*sin(5.*t+c.y)+.053*sin(7.*t+c.z)+.026*sin(11.*t+c.w)+.013*sin(16.*t+lakeShapeD[i].x)));float radialMetres=length(vec2(cos(t)*a.z,sin(t)*a.w));if((rho-radius)*radialMetres<42.)return true;}return false;}

float lakeHash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec2 lakeGrad(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);float a=lakeHash(i),b=lakeHash(i+vec2(1,0)),c=lakeHash(i+vec2(0,1)),d=lakeHash(i+1.);return vec2(mix(b-a,d-c,u.y),mix(c-a,d-b,u.x))*du;}
float lakeValue(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(lakeHash(i),lakeHash(i+vec2(1,0)),u.x),mix(lakeHash(i+vec2(0,1)),lakeHash(i+1.),u.x),u.y);}
// Shared substrate across the waterline; patch size varies organically along the shore.
vec3 lakeBed(vec2 q,float st){
 vec3 gravel=worldScan(q*.47,8)*vec3(.77,.82,.68),rock=worldScan(q*.2679,9)*vec3(.74,.81,.72);
 float rockiness=st>1.5&&st<2.5?.78:st>.5&&st<1.5?.10:.40;
 float patches=lakeValue(q*.074+31.)*.65+lakeValue(q*.21-9.)*.35;
 rockiness=clamp(rockiness+(patches-.5)*.31,0.,1.);
 vec3 bottom=mix(gravel,rock,rockiness);
 vec3 paleSand=worldScan(q*.35,8)*vec3(.96,.89,.73);
 float sand=st>.5&&st<1.5?.70:st>1.5&&st<2.5?.03:.27;
 return mix(bottom,paleSand,clamp(sand+(patches-.5)*.28,0.,1.));
}
vec2 lakeWave(vec2 q,float t,float footprint,float wind){
 // Long capillary groups follow the wind, but domains warp independently
 // over 40–80m. All frequencies, even the broadest, are removed once their
 // projected footprint becomes unresolved at grazing distance.
 const mat2 r=mat2(.832,.555,-.555,.832),s=mat2(.321,.947,-.947,.321);
 vec2 warp=(vec2(lakeValue(q*.019+vec2(t*.001,13.)),lakeValue(q*.014+vec2(27.,t*.0013)))-.5)*15.;
 float gust=.65+.65*lakeValue(q*.026+vec2(t*.002,8.));
 vec2 p=r*(q+warp),v=s*(q-warp*.57);
 vec2 a=lakeGrad(p*vec2(.057,.091)+vec2(t*.023,-t*.012))*vec2(.057,.091);
 vec2 b=lakeGrad(v*vec2(.233,.397)+vec2(-t*.062,t*.041))*vec2(.233,.397);
 vec2 c=lakeGrad(p*vec2(.92,1.67)+vec2(t*.113,t*.071))*vec2(.92,1.67);
 vec2 d=lakeGrad(v*vec2(3.1,5.4)+vec2(-t*.21,t*.15))*vec2(3.1,5.4);
 vec2 e=lakeGrad((r+s*.23)*q*vec2(9.1,12.3)+vec2(t*.31,-t*.24))*vec2(9.1,12.3);
 return (transpose(r)*a*.24*(1.-smoothstep(.55,4.5,footprint))+transpose(s)*b*.079*(1.-smoothstep(.16,1.05,footprint))+transpose(r)*c*.023*(1.-smoothstep(.056,.29,footprint))+transpose(s)*d*.006*(1.-smoothstep(.016,.082,footprint))+e*.0017*(1.-smoothstep(.006,.027,footprint)))*wind*gust;
}
`;
const branch=` }else if(tag==59){
 // Physically layered shallow water: real mirrored scene radiance, Fresnel,
 // Beer-Lambert absorption and a visible scanned lakebed in the shallows.
 float depth=max(.012,C.r),shoreDist=max(0.,C.g);
 vec3 view=normalize(eye.xyz-P);float footprint=max(length(dFdx(P.xy)),length(dFdy(P.xy)));
 float wind=.72+.66*worldWeather.y+.28*worldWeather.x;
 vec2 waves=lakeWave(P.xy,info.x,footprint,wind)*smoothstep(.15,2.5,shoreDist);
 vec3 wn=normalize(vec3(-waves,1.)),refdir=reflect(-view,wn);
 float ndv=max(.015,dot(wn,view)),fres=.02037+.97963*pow(1.-ndv,5.);
 vec3 reflected=tourLandscape(vec3(refdir.xy,max(.005,refdir.z)));
 vec4 clip=worldLakeVP*vec4(P,1.);vec2 proj=clip.xy/max(.001,clip.w)*.5+.5;
 vec2 distort=waves*(.014+.015*(1.-ndv));vec2 screen=proj+distort;
 float edge=min(min(screen.x,1.-screen.x),min(screen.y,1.-screen.y));
 float valid=worldLakeState.y*float(passKind==0&&abs(P.z-worldLakeState.x)<.08&&clip.w>0.)*smoothstep(.005,.055,edge);
 if(valid>.001){float mip=clamp(.32+1.6*length(waves)+worldWeather.y*.95+.65*smoothstep(.2,2.8,footprint),0.,2.5);vec3 scene=textureLod(mirrorTex,clamp(screen,vec2(.002),vec2(.998)),mip).rgb;reflected=mix(reflected,scene,valid);}
 vec2 bed=P.xy+waves*clamp(depth,.1,3.)*.72;
 vec3 bottom=lakeBed(bed,C.b);
 float travel=depth/max(ndv,.25);vec3 transmit=exp(-travel*vec3(.42,.18,.12));
 vec3 volume=vec3(.066,.215,.232)*(.58+.42*worldSky.x);
 float caustic=(.5+.5*lakeValue((bed+waves*3.)*2.1))*exp(-depth*.85)*(.018+.042*max(0.,worldSun.z))*(1.-smoothstep(.05,.35,footprint));
 vec3 body=bottom*bottom*transmit+volume*volume*(1.-transmit)+caustic*vec3(.52,.74,.61);
 vec3 halfv=normalize(view+normalize(sunlight));float glint=pow(max(0.,dot(wn,halfv)),mix(180.,55.,worldWeather.y));
 vec3 linear=mix(body,reflected*reflected,fres)+keyLight*glint*.28*(1.-worldWeather.x*.68);
 // Broken wet foam flecks only at actual shoreline/rain, never regular
 // parallel stripes. Reflection remains actual scene capture underneath.
 float foam=(1.-smoothstep(.02,.32,shoreDist))*smoothstep(.72,.94,lakeValue(P.xy*4.5+waves*3.))*(.05+.20*worldWeather.y)*(1.-smoothstep(.04,.25,footprint));
 linear=mix(linear,vec3(.72,.77,.74),foam);
 c=sqrt(max(vec3(0.),linear));pixel=vec4(atmosphere(c,ray,max(.001,d),passKind),passKind==1?d/(d+6.):1.);return;
`;
function shade(program,src){
 if(program!=='Forest floor'&&program!=='Foliage'&&program!=='Forest edge')return src;
 if(program==='Forest floor'){
  const a=src.indexOf('}else if(tag==59){'),b=src.indexOf('}else if(tag==22||tag==27){',a);
  if(a<0||b<0)throw Error('Lake shader branch changed');
  src=src.slice(0,a)+branch+src.slice(b);
  // Only dedicated high-resolution bank mesh vertices have roadA.w=0.
  // Its outer land uses the same layered land shader as the terrain.
  const k=src.indexOf('}else if(tag>=50&&tag<=58){');if(k<0)throw Error('World land shader hook changed');
  src=src.slice(0,k)+` if(worldRoadA.w<.5){
 float distanceToWater=max(0.,worldRoadA.x),st=worldRoadA.z;
 float irregular=.73+.55*lakeValue(P.xy*.083+5.)+.26*lakeValue(P.xy*.29-17.);
 float band=clamp(worldRoadA.y*irregular,0.,1.);
 float beach=smoothstep(.07,.88,band)*(1.-smoothstep(12.,25.,distanceToWater));
 float wet=(1.-smoothstep(.35,2.9*irregular,distanceToWater))*.35+worldWeather.y*.16;
 vec3 bank=lakeBed(P.xy,st)*(1.-wet);
 // Continuous drier upper beach with broken exposed sand and gravel patches,
 // retaining underlying vegetation toward the bank instead of a hard stripe.
 c=mix(c,bank,beach);
 }
  `+src.slice(k);
  return src.replace('void main(){',glsl+'\nvoid main(){if(worldLakeClip.y>.5&&passKind==4&&P.z<worldLakeClip.x+.022)discard;if(tag==2&&worldRoadA.w>.5&&worldRoadA.w<1.5&&lakeInside(P.xy))discard;');
 }
 return src.includes('void main(){')?src.replace('void main(){','uniform vec4 worldLakeClip;\nvoid main(){if(worldLakeClip.y>.5&&passKind==4&&P.z<worldLakeClip.x+.022)discard;'):src;
}
return {build,create,shade,reflectedMatrix,landVertex,contact,convexHull,visibleHull};
});
