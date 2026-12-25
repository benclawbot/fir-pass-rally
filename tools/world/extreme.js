/* Spatial severe-weather system. A 310-second tornadic supercell and a 400-
 * second desert dust front can develop in their respective regions. Forces
 * derive from local relative airflow rather than proximity-only impulses. */
const RallyWorldExtreme=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 function sample(elapsed,pos={}){
  const {x=0,z=0,world}=pos,b=world?.bounds||{minX:-16000,maxX:16000,minZ:-9000,maxZ:9000},depth=b.maxZ-b.minZ,width=b.maxX-b.minX,cycle=((elapsed%10800)+10800)%10800;
  const regions=Array.isArray(world?.regions)?world.regions:[],farmland=regions.find(r=>/farm|plain|field/i.test(r.name||r.id||'')),ax=Number(farmland?.x??farmland?.center?.[0]??0),az=Number(farmland?.z??farmland?.center?.[1]??b.minZ+depth*.47);
  const q=cycle-480,strength=smooth(0,42,q)*(1-smooth(268,310,q)),cx=ax-1540+10.1*q,cz=az-350+2.3*q+100*Math.sin(q*.037),base=world?.terrainHeight?.(cx,cz)||0,core=72+14*Math.sin(q*.038),height=850+95*Math.sin(q*.02),dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz),local=strength*(1-smooth(200,880,r)),vr=r<core?r/core:Math.pow(core/Math.max(core,r),.76),influence=local;
  const tangent=64*vr*influence,inflow=21*vr*influence,ux=dx/Math.max(1,r),uz=dz/Math.max(1,r);
  const tornado={x:cx,z:cz,base,height,radius:core,strength,local,wind:[-uz*tangent-ux*inflow+8*local,ux*tangent-uz*inflow+1.8*local]};
  const sq=cycle-1010,sstrength=smooth(0,22,sq)*(1-smooth(355,400,sq)),nx=.985,nz=.17255,south=b.minZ+depth*.66,zfull=b.minZ+depth*.77,front=b.minX*.985+zfull*nz-1800+34*sq;
  const u=x*nx+z*nz-front,slocal=sstrength*smooth(south,zfull,z)*smooth(-4200,-1250,u)*(1-smooth(120,880,u));
  const sandstorm={front,nx,nz,strength:sstrength,local:slocal,base:world?.terrainHeight?.(x,zfull)||0,height:340,wind:[nx*29*slocal,nz*29*slocal]};
  const wind=[tornado.wind[0]+sandstorm.wind[0],tornado.wind[1]+sandstorm.wind[1]];
  return {tornado,sandstorm,wind,southBounds:[south,zfull,b.maxZ,b.maxZ+depth*.07],active:strength>.001||sstrength>.001};
 }
 function combineWeather(w,pos){let e=sample(w.elapsed,pos),t=e.tornado.local,d=e.sandstorm.local;w.extreme=e;if(t+d<=.001)return w;w.cover=Math.max(w.cover,t*.94,d*.86);w.fog=Math.max(w.fog,t*.42,d*.64);w.lamps=Math.max(w.lamps,t*.6,d*.86);w.rain*=1-d;w.snow*=1-d;w.ambient=w.ambient.map((v,i)=>v*(1-.48*t-.48*d)*mix(1,[1.12,.81,.52][i],d));w.key=w.key.map(v=>v*(1-.72*t-.80*d));w.air=w.air.map((v,i)=>mix(v,[.68,.47,.28][i]*Math.max(.16,w.daylight),d*.92));if(d>.06)w.label='Sandstorm';else if(t>.06)w.label='Tornado';return w;}
 function applyWind(car,dt){let w=car.c?.weather?.extreme?.wind;if(!w||Math.hypot(...w)<.001)return;const h=car.c.pose.heading+car.yaw,s=Math.sin(h),c=Math.cos(h),fw=w[0]*s+w[1]*c,side=w[0]*c-w[1]*s;const af=clamp((fw-car.vel)*Math.abs(fw-car.vel)*.00053,-3.2,3.2),as=clamp((side-car.side)*Math.abs(side-car.side)*.00105,-3.2,3.2),factor=car.airborne?1.8:1;car.vel+=af*dt*factor;car.side+=as*dt*factor;car.slip=clamp(car.slip+as*dt*.09*factor,-2.6,2.6);}
 const decl='uniform vec4 rwTornado,rwVortex,rwHaboob,rwSevere,rwSevereBounds;\n';
 function shade(kind,src,vertex=false,mobile=false){
  if(vertex||!src.includes('vec3 atmosphere(vec3 c')&&kind!=='Clouds')return src;
  const fx=`float exHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+31.32);return fract((p.x+p.y)*p.z);}
 float exNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(exHash(i),exHash(i+vec3(1,0,0)),f.x),mix(exHash(i+vec3(0,1,0)),exHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(exHash(i+vec3(0,0,1)),exHash(i+vec3(1,0,1)),f.x),mix(exHash(i+vec3(0,1,1)),exHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec2 exSlab(float o,float d,float lo,float hi){if(abs(d)<.00001)return o<lo||o>hi?vec2(1.,-1.):vec2(-100000.,100000.);vec2 q=(vec2(lo,hi)-o)/d;return vec2(min(q.x,q.y),max(q.x,q.y));}
 vec3 extremeAtmosphere(vec3 col,vec3 o,vec3 rd,float limit){
  if(rwTornado.w>.001){vec2 delta=o.xy-rwTornado.xy;float a=max(.000001,dot(rd.xy,rd.xy)),b=dot(delta,rd.xy),rad=rwVortex.y*4.5,c=dot(delta,delta)-rad*rad,h=b*b-a*c;vec2 slab=exSlab(o.z,rd.z,rwTornado.z-18.,rwTornado.z+rwVortex.x+70.);
  if(h>0.){float root=sqrt(h),lo=max(0.,max((-b-root)/a,slab.x)),hi=min(limit,min((-b+root)/a,slab.y));if(hi>lo){float step=(hi-lo)/float(${mobile?14:24});float T=1.;vec3 result=vec3(0.);
  for(int j=0;j<${mobile?14:24};j++){vec3 p=o+rd*(lo+(float(j)+.5)*step);float v=clamp((p.z-rwTornado.z)/rwVortex.x,0.,1.);vec2 off=p.xy-rwTornado.xy-vec2(125.*v*v,65.*v*v);float radius=rwVortex.y*(.47+1.85*v*v+1.2*exp(-v*14.));float angle=atan(off.y,off.x);float sw=sin(angle*4.-v*15.+rwSevere.x*2.1);float n=exNoise(vec3(off*.020,p.z*.014+rwSevere.x*.5));float shell=(1.-smoothstep(.57,1.16,length(off)/(radius*(.85+.18*sw+.24*n))))*smoothstep(0.,.035,v+.016)*(1.-smoothstep(.88,1.,v));float den=shell*(.45+.85*n)*rwTornado.w;float opacity=1.-exp(-den*step*.025);vec3 tint=mix(vec3(.14,.13,.12),vec3(.33,.34,.36),v);tint*=mix(.28,1.,rwSevere.z);result+=T*opacity*tint;T*=1.-opacity;if(T<.02)break;}
  col=col*T+result;}}}
  if(rwHaboob.w>.001){vec2 n=rwHaboob.yz;vec2 slab=exSlab(dot(o.xy,n)-rwHaboob.x,dot(rd.xy,n),-4200.,880.),region=exSlab(o.y,rd.y,rwSevereBounds.x,rwSevereBounds.w),vertical=exSlab(o.z,rd.z,rwSevere.y-200.,rwSevere.y+650.);float lo=max(0.,max(slab.x,max(region.x,vertical.x))),hi=min(limit,min(slab.y,min(region.y,vertical.y)));if(hi>lo){float step=(hi-lo)/float(${mobile?10:16}),T=1.;vec3 result=vec3(0.);for(int j=0;j<${mobile?10:16};j++){vec3 p=o+rd*(lo+(float(j)+.5)*step);float q=dot(p.xy,n)-rwHaboob.x;float height=p.z-rwSevere.y;float noise=exNoise(p*.006+vec3(-rwSevere.x*.13,0.,rwSevere.x*.009));float envelope=smoothstep(-4200.,-1250.,q)*(1.-smoothstep(120.,880.,q+350.*(noise-.5)))*smoothstep(rwSevereBounds.x,rwSevereBounds.y,p.y);float den=envelope*(1.-smoothstep(130.,340.+155.*noise,height))*rwHaboob.w*(.35+.65*noise);float opacity=1.-exp(-den*step*.0035);result+=T*opacity*vec3(.62,.43,.23)*mix(.20,.95,rwSevere.z);T*=1.-opacity;if(T<.02)break;}col=col*T+result;}}
  return col;
 }`;
  if(src.includes('vec3 atmosphere(vec3 c')){src=src.replace('vec3 atmosphere(vec3 c',decl+fx+'\nvec3 atmosphere(vec3 c');let a=src.indexOf('vec3 atmosphere(vec3 c'),end=src.indexOf('\n}',a);let fn=src.slice(a,end);if(fn.includes('return c;'))fn=fn.replace('return c;','return extremeAtmosphere(c,eye.xyz,normalize(ray),dist);');else fn=fn.replace(/return ([^;]+);\s*$/,'return extremeAtmosphere($1,eye.xyz,normalize(ray),dist);');src=src.slice(0,a)+fn+src.slice(end);}
  if(kind==='Clouds'){if(!src.includes('vec3 extremeAtmosphere('))src=src.replace('void main(){',decl+fx+'\nvoid main(){');src=src.replace('pixel=vec4(colour,1.);','pixel=vec4(extremeAtmosphere(colour,eye.xyz,r,35000.),1.);');}
  return src;
 }
 function uniforms(gl,u,w){let e=w.extreme;if(!e)return;const t=e.tornado,s=e.sandstorm,put=(n,a)=>{if(u[n]!=null)gl.uniform4f(u[n],...a)};put('rwTornado',[t.x,t.z,t.base,t.strength]);put('rwVortex',[t.height,t.radius,0,0]);put('rwHaboob',[s.front,s.nx,s.nz,s.strength]);put('rwSevere',[w.elapsed%8192,s.base,w.daylight,Math.max(t.local,s.local)]);put('rwSevereBounds',e.southBounds);}
 return {sample,combineWeather,applyWind,shade,uniforms};
})();
if(typeof module!=='undefined')module.exports=RallyWorldExtreme;
