/* NPC mesh GPU renderer: one immutable indexed VAO per model with rigid wheel pivots. */
globalThis.RallyWorldTrafficRender=(()=>{
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec4 col;layout(location=3) in vec2 tc;
 uniform mat4 vp;uniform vec4 pose;uniform vec4 hubs;uniform vec3 motion;
 out vec3 P,N,C,rest;flat out int materialCode;out float ao;out vec2 detailUV;
 vec3 rotZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
 void main(){int code=int(col.a*255.+.5),joint=code/32;materialCode=code;vec3 v=p,nn=n.xyz;
 if(joint>0){vec3 pivot=vec3((joint%2==1?-1.:1.)*hubs.x,(joint<3?-1.:1.)*hubs.y,hubs.z);v-=pivot;
 float c=cos(motion.x),s=sin(motion.x);v.yz=mat2(c,s,-s,c)*v.yz;nn.yz=mat2(c,s,-s,c)*nn.yz;
 if(joint>2){v=rotZ(v,motion.y);nn=rotZ(nn,motion.y);}v+=pivot;}
 rest=p;float cp=cos(motion.z),sp=sin(motion.z);v.yz=mat2(cp,sp,-sp,cp)*v.yz;nn.yz=mat2(cp,sp,-sp,cp)*nn.yz;
 P=rotZ(v,-pose.w);N=rotZ(nn,-pose.w);C=col.rgb;ao=n.w;detailUV=tc;gl_Position=vp*vec4(P,1.);}
 `;
 const fs=`#version 300 es
 precision highp float;
 in vec3 P,N,C,rest;flat in int materialCode;in float ao;uniform vec4 hubs,pose;in vec2 detailUV;uniform sampler2D npcAtlas;uniform int npcAtlasNear;uniform vec3 eye,sun,ambient,key,air,paintTint;uniform vec4 weather;
 // Reuse the stage's actual triple-buffered six-face sky/terrain/trees; no new capture.
 uniform sampler2D npcLive,npcPrevious;
 uniform highp sampler2DShadow npcSun;uniform mat4 npcSunVP;
 uniform vec4 npcProbe,npcFinish; // face pixels, blend, HDR, rain/cloud shadow radius; wet, dust, snow, daylight
 uniform vec3 npcProbeOrigin;
 out vec4 outColor;
 vec2 atlas(vec3 d,float lod){
  vec3 a=abs(d);float f,m;vec2 p;
  if(a.z>max(a.x,a.y)){m=a.z;if(d.z>0.){f=4.;p=vec2(d.x,-d.y);}else{f=5.;p=d.xy;}}
  else if(a.x>a.y){m=a.x;if(d.x>0.){f=1.;p=vec2(-d.y,d.z);}else{f=3.;p=vec2(d.y,d.z);}}
  else {m=a.y;f=d.y>0.?0.:2.;p=vec2(d.x,d.z);}
  float pad=(.5*exp2(ceil(lod))+.5)/max(npcProbe.x,32.);
  vec2 q=clamp(.5+.471698*p/max(.00001,m),vec2(pad),vec2(1.-pad));
  return vec2((f+q.x)/6.,q.y);
 }
 vec3 environment(vec3 dir,float rough,vec3 fallback){
  if(npcProbe.x<1.)return fallback;
  float px=max(length(dFdx(dir)),length(dFdy(dir)))*npcProbe.x*.28;
  float lod=clamp(max(.45+rough*2.6,log2(max(1.,px))),.45,4.);
  vec2 q=atlas(dir,lod);
  vec3 scene=mix(textureLod(npcPrevious,q,lod).rgb,textureLod(npcLive,q,lod).rgb,npcProbe.y);
  if(npcProbe.z<.5)scene=pow(max(scene,vec3(0.)),vec3(2.2));
  // The capture is centered on the player, not on the NPC. Near lane mates
  // share the treeline; fade to broad low-frequency environment for far traffic.
  float validity=1.-smoothstep(24.,95.,length((pose.xyz-npcProbeOrigin)+P));
  return mix(fallback,scene,validity);
 }
 float directVisible(vec3 n){
  if(npcProbe.x<1.)return 1.;
  vec3 q=(npcSunVP*vec4(pose.xyz+P+n*.048,1.)).xyz*.5+.5;
  float edge=max(max(abs(q.x-.5),abs(q.y-.5)),abs(q.z-.5));
  if(edge>.487)return 1.;
  float nd=abs(dot(n,sun));
  q.z-=min(.0026,.00048+.0005*(1.-nd)/max(.2,nd));
  vec2 o=vec2(.87+2.10*npcProbe.w)/vec2(textureSize(npcSun,0));
  float light=.25*(texture(npcSun,q+vec3(o*vec2(-.79,.26),0.))+
                   texture(npcSun,q+vec3(o*vec2(.26,.79),0.))+
                   texture(npcSun,q+vec3(o*vec2(-.26,-.79),0.))+
                   texture(npcSun,q+vec3(o*vec2(.79,-.26),0.)));
  return mix(light,1.,smoothstep(.42,.487,edge));
 }
 float specular(float nv,float nl,float nh,float vh,float rough,float f0){
  float a=rough*rough,a2=a*a,t=nh*nh*(a2-1.)+1.;
  float k=(rough+1.)*(rough+1.)*.125;
  float D=a2/(3.141593*t*t),F=f0+(1.-f0)*pow(1.-vh,5.);
  return D*F*.25/(max(.06,nv*(1.-k)+k)*max(.06,nl*(1.-k)+k));
 }

 void main(){int part=materialCode%32,joint=materialCode/32;bool sourceBMW=npcAtlasNear==2;bool ferrari=hubs.w>.5;vec3 v=normalize((eye-pose.xyz)-P),n=dot(N,N)>1e-14?normalize(N):v;if(dot(n,v)<0.)n=-n;
 vec3 hs=sun+v,h=dot(hs,hs)>1e-12?normalize(hs):n;
 float ndl=clamp(dot(sun,n),0.,1.),ndv=clamp(dot(n,v),0.,1.),spec=clamp(dot(n,h),0.,1.);
 vec3 pigment=C;
 // Only the actual painted body material is recoloured, preserving original
 // lamps, trim, windows, wheels and fixed surface detail.
 if(part==0&&dot(paintTint,vec3(1.))>.001){
   float lightness=clamp(dot(C,vec3(.213,.715,.072))/.40,.92,1.13);
   pigment=(ferrari||sourceBMW)?clamp(paintTint,vec3(0.),vec3(.95)):clamp(paintTint*lightness,vec3(.015),vec3(.95));
 }
 // Uniform near flag is zero for the entire far draw. No atlas lookup
 // on far or untextured faces. Source atlas stores premultiplied decals
 // and opaque lamp RGB + authentic source emitter coverage.
 // Legacy Blender 2.70 chrommat base reflectance .13860554 linear.
 // Its exact sRGB encoding is .408007, not generic shiny silver .6.
 if(ferrari&&part==3&&joint>0)pigment=vec3(.408007);
 bool hasDetail=npcAtlasNear!=0&&detailUV.x>.0001;vec4 detail=vec4(0.);
 if(npcAtlasNear!=0){vec2 ux=dFdx(detailUV),uy=dFdy(detailUV);if(hasDetail){detail=textureGrad(npcAtlas,detailUV,ux,uy);pigment=part==11?detail.rgb:pigment*(1.-detail.a)+detail.rgb;}}
 bool painted=part==0,glass=part==2||(sourceBMW&&part==15),blackAlloy=part==14,metal=part==3||part==10||blackAlloy,blackCoat=part==6,optic=part==8||part==9||part==11||part==13;
 // Original source optical cover: single-draw engine cannot correctly
 // composite clear refractive plastic. Reveal authored lamp assembly
 // head-on; retain thin grazing cover reflections and silhouette.
 if(part==11&&!hasDetail&&ndv>.24)discard;
 float low=1.-smoothstep(.27,1.02,rest.z);
 float wake=clamp(.28+.55*abs(rest.x)+.09*abs(rest.y),0.,1.);
 float grit=npcFinish.y*low*wake*(painted?.68:glass?.19:.30);
 float wet=npcFinish.x*(1.-grit)*(.49+.51*smoothstep(-.3,.7,n.z));
 vec3 soil=mix(vec3(.31,.255,.181),vec3(.68,.74,.78),npcFinish.z);
 vec3 srgb=clamp(mix(pigment,soil,grit),0.,1.);
 vec3 color=(ferrari||sourceBMW)?mix(srgb/12.92,pow((srgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),srgb)):pow(max(srgb,vec3(.005)),vec3(2.2));
 vec3 dir=reflect(-v,n);float sky=smoothstep(-.22,.35,dir.z),g=pow(1.-ndv,5.);
 vec3 fallback=mix(ambient*.14,pow(air,vec3(2.2))*.88,sky);
 float rough=(painted||blackCoat)?mix(.175,.125,wet)+grit*.62:glass?.14:metal?(blackAlloy?.2236:part==10?.18:.24):optic?.20:part==4?.84:.68; if(hasDetail&&part==11)rough=.16;
 // Original gloss_mir=1 translates to restrained, derivative-filtered
 // glossy dielectric coat rather than converting the red to chrome.
 if(ferrari&&painted)rough=mix(.145,.125,wet)+grit*.62;
 if(sourceBMW){if(painted)rough=mix(.16,.125,wet)+grit*.60;if(blackCoat)rough=.12;if(part==16)rough=.44721;if(glass)rough=.12;}
 if(ferrari&&metal&&joint>0)rough=.19;
 float spread=min(.09,.16*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));
 rough=clamp(sqrt(rough*rough+spread),.12,.91);
 vec3 env=(painted||glass||metal||blackCoat||optic)?environment(dir,rough,fallback):fallback;
 float vis=directVisible(n);vec3 sunKey=key*vis*ndl;
 vec3 fill=ambient*(.42+.45*(.5+.5*n.z))*(.82+.18*vis);
 float F=(painted||blackCoat)?min(.47,.041+.959*g):glass?min(.86,.042+.958*g):metal?(blackAlloy?(.045+.35*g):(.38+.42*g)):optic?min(.73,.052+.948*g):.018+.035*g;
 float sourceG=pow(1.-ndv,2.24);
 if(ferrari&&painted)F=min(.43,.042+.25233644*sourceG);
 if(ferrari&&metal&&joint>0)F=min(.55,.13860554+.48*g);
 float mask=painted?1.-grit*.88:1.;F*=mask;
 float ground=mix(.73,1.,smoothstep(.045,.49,rest.z));
 vec3 base=color*(fill+sunKey*.98)*(1.-F)*ao*ground*(1.-(painted?.055:0.)*wet);
 if(metal)base*=.61;
 float vh=clamp(dot(v,h),.04,1.);
 float dielectric=specular(max(.04,ndv),ndl,spec,vh,clamp(max(.195,rough)+npcProbe.w*.085,.195,.91),.039);
 vec3 coat=env*F*(.72+.28*ao)+min(dielectric,1.75)*sunKey*((painted||blackCoat)?.78:glass?.65:metal?.60:optic?.49:.045)*mask;
 if(painted||blackCoat){ // Bound broad sky energy while retaining a finite bright glint.
  float yl=dot(env*F,vec3(.213,.715,.072)),budget=max(.080,dot(base,vec3(.213,.715,.072))*.98)*(.93+.92*g);
  coat-=env*F*max(0.,1.-budget/max(.0002,yl))*(.73+.27*ao);
 }
 if(glass){
  if(ferrari){
   // Source glassmat alpha=1, diffuse .00560434, ray_mirror .0560748.
   // Keep opaque neutral glass, no fictional see-through interior.
   base=vec3(.00560434)*(fill+sunKey*.14);
   coat=env*(.0560748+.18*pow(1.-ndv,2.19))*(.72+.28*ao)+min(dielectric,1.75)*sunKey*.42;
  }else{base=vec3(.0032)+env*(.14+.12*g);coat*=.74;}
 }
 // The original inner wheel barrel is physically recessed behind spokes.
 // Source-position AO prevents generic bright metal filling dark cavities.
 if(ferrari&&part==3&&joint>0){float face=smoothstep(-.04,.09,abs(rest.x)-hubs.x);float cavity=mix(.22,.92,face)*mix(.74,1.,ao);base*=.44*cavity;coat*=.64*cavity;}
 if(ferrari&&part==5&&hasDetail)base+=color*.60*ao; // original grid panels emit=.6
 if(part==11){
  if(hasDetail){
   // Actual source shell's projected internal lamp pigments, no fake
   // screen-space headlight marks or another transparent geometry pass.
   base=color*(.74*fill+.88*sunKey)*(.84+.16*ao)*(1.-F);
   vec3 emit=rest.y>0.?vec3(.79,.83,.89)*(.23+weather.x*.88):vec3(.64,.011,.008)*(.16+.52*weather.x+1.54*weather.w);
   if(ferrari&&rest.y>0.)emit=vec3(.8676108)*(.375+.60*weather.x);
   base+=clamp((detail.a-128./255.)*(255./127.),0.,1.)*emit;coat*=.58;
  }else{base=env*.04;coat*=.7;}
 }
 if(part==9)base+=sourceBMW?vec3(1.15,.012,.009)*(weather.w>.5?2.1:.42+weather.x*.62):vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);
 if(part==8)base+=sourceBMW?vec3(.90,.92,.94)*(.30+.85*weather.x):ferrari?vec3(.8676108)*(.30+weather.x*.61):vec3(.78,.82,.86)*(.085+weather.x*.79);
 vec3 rgb=base+coat;float alpha=0.;
 if(sourceBMW&&glass){float gF=.041+.509043*pow(1.-ndv,5.);float transmission=(part==15?.86:.68373585)*(1.-gF);alpha=clamp(1.-transmission,.07,.9);vec3 reflection=env*gF*.509043+min(dielectric,1.7)*sunKey*.38;rgb=(reflection+vec3(.003)*alpha)/max(alpha,.05);}
 float fog=1.-exp(-(0.0004+.009*weather.y)*length(P+(pose.xyz-eye)));rgb=mix(rgb,pow(air,vec3(2.2)),fog);
 ${'HDR_REPLACE'}outColor=vec4(rgb,alpha);}
 `;
function planCloseBudget(cars,previous=null,opts={}){
 const enter=opts.enter??10,exit=opts.exit??14,donorEnter=opts.donorEnter??45,donorExit=opts.donorExit??39,hold=opts.hold??.55,now=opts.now??0;
 const items=cars.map(c=>({...c,current:c.base}));
 const total=(arr)=>arr.reduce((s,c)=>[s[0]+c.current.tri,s[1]+c.current.vert],[0,0]);
 const base=total(items),oldSeen=new Set(previous?.shown||[]),oldDonors=new Set(previous?.donors||[]);
 const finish=(focus=null,donors=[])=>({focus,donors,shown:items.map(c=>c.id),switched:(focus!==previous?.focus)?now:(previous?.switched??now),items:items.map(c=>({id:c.id,model:c.current.name,tri:c.current.tri,vert:c.current.vert})),base,total:total(items)});
 if(opts.small||opts.disabled||!items.length)return finish();
 const eligible=items.filter(c=>c.close&&c.base.name==='near'&&c.distance<=(c.id===previous?.focus?exit:enter));
 eligible.sort((a,b)=>(a.id===previous?.focus?-1:b.id===previous?.focus?1:a.distance-b.distance));
 let focus=eligible[0];if(!focus)return finish();
 // No visible parked-car upgrade: do not replace stable model in the
 // middle of a stationary camera inspection. First appearance or motion.
 if(focus.id!==previous?.focus&&oldSeen.has(focus.id)&&(!focus.moving||now-(previous?.switched??-1e9)<hold))return finish();
 const donors=items.filter(c=>c.id!==focus.id&&c.base.name==='near'&&c.far&&c.distance>=(oldDonors.has(c.id)?donorExit:donorEnter));
 donors.sort((a,b)=>(oldDonors.has(a.id)&&!oldDonors.has(b.id)?-1:!oldDonors.has(a.id)&&oldDonors.has(b.id)?1:b.distance-a.distance));
 const delta=[focus.close.tri-focus.base.tri,focus.close.vert-focus.base.vert];let saved=[0,0],chosen=[];
 for(const c of donors){if(c.base.tri<c.far.tri||c.base.vert<c.far.vert)continue;
  // Donor already demoted is stable, otherwise never downgrade a
  // stationary visible donor; require actual camera/car movement.
  if(!oldDonors.has(c.id)&&oldSeen.has(c.id)&&!c.moving)continue;
  chosen.push(c);saved[0]+=c.base.tri-c.far.tri;saved[1]+=c.base.vert-c.far.vert;
  if(saved[0]>=delta[0]&&saved[1]>=delta[1])break;
 }
 if(saved[0]<delta[0]||saved[1]<delta[1])return finish();
 focus.current=focus.close;for(const c of chosen)c.current=c.far;
 const result=finish(focus.id,chosen.map(c=>c.id));if(result.total[0]>base[0]||result.total[1]>base[1])throw Error('strict same-frame budget exceeded');
 return result;
}

const CAP=[585420,348072],RESERVE=[97570,58012];
function planSourceBudget(cars,previous=null,opts={}){
 const now=opts.now??0,enter=opts.enter??76,exit=opts.exit??90,minPromote=opts.minPromote??45,hold=opts.hold??.65,donorEnter=opts.donorEnter??58,donorExit=opts.donorExit??52;
 const items=cars.map(c=>({...c,current:c.base}));const totals=()=>items.reduce((a,c)=>[a[0]+c.current.tri,a[1]+c.current.vert],[0,0]);
 const base=totals(),oldSeen=new Set(previous?.shown||[]),oldDonors=new Set(previous?.donors||[]);
 const fit=(a,b)=>a[0]<=b[0]&&a[1]<=b[1];
 if(!fit(base,CAP))throw Error("V67 baseline exceeds fixed traffic ceiling");
 const out=(focus=null,donors=[],reason="baseline")=>({focus,donors,shown:items.map(c=>c.id),switched:focus!==previous?.focus?now:(previous?.switched??now),items:items.map(c=>({id:c.id,model:c.current.name,tri:c.current.tri,vert:c.current.vert})),base,total:totals(),cap:CAP.slice(),reason});
 if(opts.small||opts.disabled||!items.length)return out(null,[],"mobile/baseline");
 const safe=(c)=>c.onScreen===false||(c.distance>=minPromote&&(!Number.isFinite(c.screenFraction)||c.screenFraction<=.14)),canChange=(c)=>!oldSeen.has(c.id)||c.moving;
 let focus=items.find(c=>c.id===previous?.focus&&c.close);
 // Keep close-quality for already-visible focus until far enough or off-screen, even if smoothness guard changes.
 if(focus&&(focus.distance>exit||(!opts.headroom&&safe(focus)&&canChange(focus))))focus=null;
 if(focus&&opts.headroom&&focus.distance>=58&&safe(focus)&&canChange(focus)&&now-(previous?.switched??-1e9)>=hold){
  const other=items.filter(c=>c.id!==focus.id&&c.close&&c.distance<=enter&&c.distance<focus.distance-7&&(!oldSeen.has(c.id)||(safe(c)&&canChange(c))));
  other.sort((a,b)=>a.distance-b.distance);if(other.length)focus=other[0];
 }
 if(!focus&&opts.headroom&&now-(previous?.switched??-1e9)>=hold){
  const candidates=items.filter(c=>c.close&&c.distance<=enter&&(!oldSeen.has(c.id)||(safe(c)&&canChange(c))));
  candidates.sort((a,b)=>(a.onScreen===false)-(b.onScreen===false)||a.distance-b.distance||a.id-b.id);focus=candidates[0];
 }
 if(!focus)return out(null,[],"not ready or late visible upgrade blocked");
 const retained=focus.id===previous?.focus,limit=retained?CAP:CAP.map((x,i)=>x-RESERVE[i]);
 focus.current=focus.close;
 const donors=items.filter(c=>c.id!==focus.id&&c.base.name==="near"&&c.far&&c.far.tri<=c.base.tri&&c.far.vert<=c.base.vert&&(c.onScreen===false||c.distance>=(oldDonors.has(c.id)?donorExit:donorEnter))&&(oldDonors.has(c.id)||canChange(c))).sort((a,b)=>(oldDonors.has(b.id)-oldDonors.has(a.id))||(a.onScreen===false?-1:0)-(b.onScreen===false?-1:0)||b.distance-a.distance||a.id-b.id);
 const taken=[];
 for(const c of donors){if(fit(totals(),limit))break;c.current=c.far;taken.push(c.id);}
 if(!fit(totals(),limit)){for(const c of items)c.current=c.base;return out(null,[],"hard cap fallback");}
 const result=out(focus.id,taken,"source focus");if(!fit(result.total,CAP)||result.items.filter(c=>c.model==="close").length>1)throw Error("traffic source budget invariant");
 return result;
}

 async function load(){const ids=Object.keys(RallyWorldTraffic.byType);const data=Object.fromEntries(await Promise.all(ids.map(async id=>{
   const res=await fetch('assets/world-traffic/'+id+'.json');if(!res.ok)throw Error('traffic manifest '+id);const meta=await res.json();
   async function pack(m){const packed=await fetch('assets/'+m.file);if(!packed.ok)throw Error('traffic model '+id);const raw=await packed.arrayBuffer();if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==m.sha256)throw Error('traffic asset integrity '+id);}const blob=new Blob([raw]);return await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
   const [bytes,far,close]=await Promise.all([pack(meta.npc||meta),meta.npcFar?pack(meta.npcFar):null,(meta.npcClose&&(id!=="bmw"||(!globalThis.matchMedia?.("(pointer:coarse)").matches&&!/Android|iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent||""))))?pack(meta.npcClose):null]);return [id,{meta,bytes,far,close}];
  })));
  const ar=await fetch('assets/world-traffic/npc-optics-atlas-710ecc26b373.png');if(!ar.ok)throw Error('traffic optics atlas');
  const ab=await ar.arrayBuffer();
  if(globalThis.crypto?.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',ab)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!=='710ecc26b3730bf5343d7a7b445588a58f57046e77e7aa9fad32c5a2ea673bb9')throw Error('traffic atlas integrity');}
  const bitmap=await createImageBitmap(new Blob([ab],{type:'image/png'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  Object.defineProperty(data,'atlas',{value:bitmap,enumerable:false});return data;
 }
 function create(gl,world,data,opts={}){
  const traffic=RallyWorldTraffic.active(world),models=new Map(),program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs.replace('HDR_REPLACE',opts.hdr?'':'rgb=pow(max(rgb,vec3(0)),vec3(1./2.2));')]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const u=Object.fromEntries(['vp','pose','hubs','motion','eye','sun','ambient','key','air','paintTint','weather','npcLive','npcPrevious','npcSun','npcSunVP','npcProbe','npcFinish','npcProbeOrigin','npcAtlas','npcAtlasNear'].map(n=>[n,gl.getUniformLocation(program,n)]));
  // Use the otherwise unused 31st combined texture unit, only in World.
  // No change to the selected car's livery binding. WebGL2 guarantees
  // at least 32 combined units; legacy fixtures may omit the atlas.
  const withAtlas=!!data.atlas&&opts.atlasUnit>=0&&opts.atlasUnit<32;let atlasTexture=null;
  if(withAtlas){atlasTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0+opts.atlasUnit);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data.atlas);gl.generateMipmap(gl.TEXTURE_2D);data.atlas.close?.();
  }
  function upload(id,bytes,meta,expected){
   const v=new DataView(bytes),nv=v.getUint32(8,true),n=v.getUint32(12,true),stride=v.getUint32(20,true);
   if(String.fromCharCode(...new Uint8Array(bytes,0,8))!=='FIRCAR01'||(stride!==24&&stride!==28)||nv!==expected.vertices||n!==expected.triangles*3||bytes.byteLength!==24+nv*stride+n*4)throw Error('invalid traffic mesh '+id);
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,24,nv*stride),gl.STATIC_DRAW);
   for(const [i,size,type,offset] of [[0,3,gl.FLOAT,0],[1,4,gl.SHORT,12],[2,4,gl.UNSIGNED_BYTE,20]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,i!==0,stride,offset);}
   if(stride===28){gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.SHORT,true,stride,24);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bytes,24+nv*stride,n),gl.STATIC_DRAW);return {vao,count:n,solid:v.getUint32(16,true),vertices:nv,meta,textured:stride===28,sourceBMW:id==="bmw"&&!!expected.glassTriangles};
  }
  for(const [id,{meta,bytes,far,close}] of Object.entries(data)){
   // Previous trace fixtures supply only the close mesh; production always
   // supplies both verified LODs whenever the manifest names a far file.
   models.set(id,{near:upload(id,bytes,meta,meta.npc||meta),far:far?upload(id,far,meta,meta.npcFar):null,close:close&&!opts.small?upload(id,close,meta,meta.npcClose):null});
  }
  gl.bindVertexArray(null);
  // One inexpensive soft ground contact per visible car, aligned to road
  // grade, with separate wheel patches; no added shadow-map pass.
  const sp=gl.createProgram();
  const shadowVS=`#version 300 es
  precision highp float;
  uniform mat4 vp;uniform vec4 pose;uniform vec4 extent;out vec2 uv;
  void main(){uv=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1))*2.-1.;vec2 local=uv*extent.xy;float c=cos(pose.w),s=sin(pose.w);vec3 p=pose.xyz+vec3(c*local.x+s*local.y,-s*local.x+c*local.y,extent.z*local.y+.065);gl_Position=vp*vec4(p,1.);}`;
  const shadowFS=`#version 300 es
  precision highp float;in vec2 uv;out vec4 color;uniform vec4 extent;
  void main(){float body=exp(-pow(abs(uv.x)*2.1,4.)-pow(abs(uv.y)*1.45,4.)),w=exp(-pow((abs(uv.x)-.53)*9.,2.)-pow((abs(uv.y)-.58)*8.,2.));float a=(.42*body+.25*w)*(1.-smoothstep(.75,1.,max(abs(uv.x),abs(uv.y))));color=vec4(0.,0.,0.,a*extent.w);}`;
  for(const [kind,source] of [[gl.VERTEX_SHADER,shadowVS],[gl.FRAGMENT_SHADER,shadowFS]]){const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(sp,shader);gl.deleteShader(shader);}
  gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sp));
  const su={vp:gl.getUniformLocation(sp,'vp'),pose:gl.getUniformLocation(sp,'pose'),extent:gl.getUniformLocation(sp,'extent')};
  let capture=null;const localVP=new Float32Array(16);let budget=null,prevPos=new Map(),prevEye=null,elapsed=0;
 let sourceEMA=16.7,sourceSamples=0,sourceSlow=0,sourceHeadroom=false;
 function observe(ms){if(opts.small||!Number.isFinite(ms)||ms<1)return;sourceSamples++;sourceEMA+=.065*(Math.min(80,ms)-sourceEMA);if(sourceEMA<=22&&sourceSamples>=30){sourceHeadroom=true;sourceSlow=0;}else if(sourceEMA>29){if(++sourceSlow>=12)sourceHeadroom=false;}else sourceSlow=0;}
  function setProbe(live,previous,blend,pixels,origin,shadow,shadowVP){capture={live,previous,blend,pixels,origin,shadow,shadowVP};}
  function draw(frame,vp,pass){
   if(pass!==0)return;
   const eye=frame.eye||[0,0,0],w=frame.weather||frame.worldWeather||null,cars=traffic.visible(eye[0],eye[1],opts.small?180:280,opts.small?6:12);
   if(!cars.length){budget=null;prevPos.clear();prevEye=null;return;}
   // Same-frame triangle AND vertex cap. Stable hysteresis, one focus,
   // and never replace a stationary inspected model on entry.
   const delta=prevEye?Math.hypot(eye[0]-prevEye[0],eye[1]-prevEye[1]):Infinity;
   const now=frame.t??frame.time??(elapsed+=1/60),limit=opts.small?55:68;
   const grounds=cars.map(c=>typeof globalThis.WorldRender?.driveHeight==='function'?globalThis.WorldRender.driveHeight(world,c.x,c.z)+.020:world.terrainHeight(c.x,c.z)+.035);
 const specs=cars.map((c,i)=>{const p=models.get(c.kind),d=Math.hypot(c.x-eye[0],c.z-eye[1]),last=prevPos.get(c.id);
 const z=grounds[i]+.7,x=c.x,y=c.z,clipW=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],clipX=vp[0]*x+vp[4]*y+vp[8]*z+vp[12],clipY=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
 const marginX=Math.hypot(vp[0],vp[4],vp[8])*2.75,marginY=Math.hypot(vp[1],vp[5],vp[9])*2.75;
 const onScreen=clipW>0&&Math.abs(clipX)<=clipW+marginX&&Math.abs(clipY)<=clipW+marginY,screenFraction=clipW>0?marginX/clipW:0;
    const model=(name)=>p?.[name]?{name,tri:p[name].count/3,vert:p[name].vertices}:null;
    return {id:c.id,distance:d,base:p?.far&&d>limit?model('far'):model('near'),far:model('far'),close:model('close'),
       onScreen,screenFraction,moving:delta>.04||!last||Math.hypot(c.x-last[0],c.z-last[1])>.04};}).filter(c=>c.base);
   budget=planSourceBudget(specs,budget,{small:opts.small,now,headroom:sourceHeadroom});
   const selected=new Map(budget.items.map(c=>[c.id,c.model]));
   prevPos=new Map(cars.map(c=>[c.id,[c.x,c.z]]));prevEye=eye.slice(0,2);
   // Use the actual visible paved road support, not the underlying
   // landscape. Sample once per car and reuse for model/contact shadow.
   
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   gl.useProgram(sp);gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniformMatrix4fv(su.vp,false,vp);
   for(let i=0;i<cars.length;i++){const c=cars[i];gl.uniform4f(su.pose,c.x,c.z,grounds[i]-.055,c.heading);gl.uniform4f(su.extent,c.width*.88,c.length*.64,Math.tan(c.pitch),w?(.50+.50*w.daylight):1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(program);gl.depthMask(true);gl.disable(gl.BLEND);
   gl.uniform3fv(u.eye,eye.slice(0,3));gl.uniform3fv(u.sun,w?.lightDir||[-.5,.45,.74]);gl.uniform3fv(u.ambient,w?.ambient||[.43,.49,.55]);gl.uniform3fv(u.key,w?.key||[1.04,.96,.86]);gl.uniform3fv(u.air,w?.air||[.59,.68,.77]);
   if(capture){gl.uniform1i(u.npcLive,capture.live);gl.uniform1i(u.npcPrevious,capture.previous);gl.uniform1i(u.npcSun,capture.shadow);gl.uniform3fv(u.npcProbeOrigin,capture.origin);gl.uniformMatrix4fv(u.npcSunVP,false,capture.shadowVP);}
   else {gl.uniform1i(u.npcSun,opts.shadowUnit);gl.uniform1i(u.npcLive,opts.probeUnit);gl.uniform1i(u.npcPrevious,opts.probeUnit);}
   gl.uniform4f(u.npcProbe,capture?.pixels||0,capture?.blend||0,opts.hdr?1:0,Math.min(1,w?.cover||0));gl.uniform1i(u.npcAtlas,withAtlas?opts.atlasUnit:opts.probeUnit);
   let glassPass=null;for(let i=0;i<cars.length;i++){const c=cars[i];
    const surface=c.edge.surface,loose=surface==='sand'?.37:surface==='gravel'||surface==='dirt'?.25:surface==='snow'?.23:.035;
    const cover=Math.max(w?.snowCover||0,surface==='snow'?.75:0);
    gl.uniform4f(u.npcFinish,Math.min(1,Math.max(w?.wetness||0,(w?.rain||0)*.85)),Math.min(.48,loose*(.73+.27*Math.min(1,c.speed/15))+.2*(w?.extreme?.sandstorm?.local||0)),cover,w?.daylight??1);
    const pair=models.get(c.kind);if(!pair)continue;const m=pair[selected.get(c.id)]||pair.near;gl.uniform1i(u.npcAtlasNear,withAtlas&&m.textured?(m.sourceBMW?2:1):0);
    const ground=grounds[i]+.003;
    // Matrix columns stay unchanged; translate once per object in double
    // JS arithmetic, then upload float32 local clip matrix.
    localVP.set(vp);for(let k=0;k<4;k++)localVP[12+k]=vp[12+k]+vp[k]*c.x+vp[4+k]*c.z+vp[8+k]*ground;
    gl.uniformMatrix4fv(u.vp,false,localVP);gl.uniform4f(u.pose,c.x,c.z,ground,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,c.kind==="ferrari"?1:0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.sourceBMW?m.solid:m.count,gl.UNSIGNED_INT,0);
 if(m.sourceBMW&&m.count>m.solid)glassPass={m,c,ground,local:new Float32Array(localVP),loose,cover};
   }
   if(glassPass){const {m,c,ground,local,loose,cover}=glassPass;
    gl.uniform4f(u.npcFinish,Math.min(1,Math.max(w?.wetness||0,(w?.rain||0)*.85)),Math.min(.48,loose*(.73+.27*Math.min(1,c.speed/15))+.2*(w?.extreme?.sandstorm?.local||0)),cover,w?.daylight??1);
    gl.uniform1i(u.npcAtlasNear,2);gl.uniformMatrix4fv(u.vp,false,local);gl.uniform4f(u.pose,c.x,c.z,ground,c.heading);gl.uniform4f(u.hubs,m.meta.track,m.meta.half,m.meta.radius,0);gl.uniform3f(u.motion,c.roll%(2*Math.PI),-c.turn,c.pitch);
    gl.uniform3fv(u.paintTint,c.tint||RallyWorldTraffic.paintFor(c.kind,c.id));gl.uniform4f(u.weather,w?.lamps||0,w?.fog||0,w?.rain||0,c.brake?1:0);
    gl.bindVertexArray(m.vao);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.drawElements(gl.TRIANGLES,m.count-m.solid,gl.UNSIGNED_INT,m.solid*4);
    gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);
   }
   gl.bindVertexArray(null);
  }
  return {draw,traffic,setProbe,observe,budget:()=>budget};
 }
 return {load,create};
})();
