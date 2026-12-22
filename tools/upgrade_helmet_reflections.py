from pathlib import Path
p=Path('dist/rally.js');s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:100]);s=s.replace(a,b)
a=s.index('var Vt=.18,hl=');b=s.index('let o=t+Math.cos(n)',a)
old=s[a:b]
new='''// A full six-face environment, captured in chassis-local axes at the animated helmet.
var Vt=.06,hl=new O().makePerspective(-Vt*1.06,Vt*1.06,Vt*1.06,-Vt*1.06,Vt,110),
ul=[0,1,2,3].map(i=>new O().makeRotationZ(-i*Math.PI/2).multiply(new O().makeRotationX(Math.PI/2)));
ul.push(new O().makeRotationX(Math.PI),new O());
function cs(r,e,t,n,i){
 let inverseBody=new O().fromArray(r.chassis).invert(),a=[],localRays=[];
 let head=r.parts[2],origin=[head[12],head[13],head[14]];
 for(let face of ul){
  let local=hl.clone().multiply(face.clone().setPosition(...origin).invert());
  localRays.push(local.elements);
  a.push(local.clone().multiply(inverseBody).elements);
 }
 '''
s=s[:a]+new+s[b:]
once('return{rays:a,mirror:S.elements,plane:', 'return{rays:a,localProbeRays:localRays,probeOrigin:origin,mirror:S.elements,plane:')
# The cockpit probe is a separate six-sided premultiplied RGBA layer. Its transparent
# apertures reveal the live route atlas; no helmet self-feedback or unbounded added scene passes.
a=s.index('// A cubical environment strip');b=s.index('// Stable local paint coordinates',a)
s=s[:a]+'''// Match the six local-axis camera orientations and their 6% guard band.
vec2 probeCoord(vec3 r){
 vec3 a=abs(r);float face,major;vec2 p;
 if(a.z>max(a.x,a.y)){
  major=a.z;
  if(r.z>0.){face=4.;p=vec2(r.x,-r.y);}else{face=5.;p=r.xy;}
 }else if(a.x>a.y){
  major=a.x;
  if(r.x>0.){face=1.;p=vec2(-r.y,r.z);}else{face=3.;p=vec2(r.y,r.z);}
 }else{
  major=a.y;
  if(r.y>0.){face=0.;p=vec2(r.x,r.z);}else{face=2.;p=vec2(-r.x,r.z);}
 }
 vec2 q=.5+p*(.471698/max(major,.0001));
 return vec2((face+q.x)/6.,q.y);
}
vec3 reflection(vec3 ray,float level){return textureLod(probe,probeCoord(ray),level).rgb;}
vec3 helmetEnvironment(vec3 ray,float level){
 vec2 location=probeCoord(ray);
 vec4 cabin=textureLod(cabinProbe,location,level);
 return cabin.rgb+(1.-cabin.a)*textureLod(probe,location,level).rgb;
}
'''+s[b:]
once('uniform sampler2D probe,grit,flock,displayTex,fibre,leather;', 'uniform sampler2D probe,cabinProbe,grit,flock,displayTex,fibre,leather;')
a=s.index(' }else if(tag==2||tag==3){');b=s.index(' }else if(tag==5){',a)
s=s[:a]+''' }else if(groupID==2 && tag==3){
  // Conductive visor coating over a dark lining. The reflected road/trees/sky
  // and roof/trim are scene captures; no painted-on skylight band or window mask.
  float grazing=pow(1.-sat(dot(n,view)),5.);
  float layer=.70+.26*grazing;
  vec3 backing=mix(vec3(.020,.028,.032),vec3(.052,.062,.064),sat(C.b));
  vec3 scene=helmetEnvironment(r,.40+.36*(1.-grazing));
  c=mix(backing,scene*vec3(.943,.977,.992),layer);
  spec=0.;glints=vec3(0.);ao=1.;exposure=.99;
 }else if(groupID==2 && tag==2){
  // Clearcoat changes with angle without replacing the helmet's paint/livery.
  float coat=.105+.43*pow(1.-sat(dot(n,view)),4.5);
  vec3 paint=C*(.26+.35*up+.12*facing+.10*rim);
  c=mix(paint,helmetEnvironment(r,1.35),coat);
  spec=.004*up;glints=vec3(0.);ao=mix(ao,1.,coat);
 }else if(tag==2||tag==3){
  float window=lights(r,.047);
  vec3 env=reflection(r,1.81);
  c=C*(.161+.154*up+.118*facing+.077*rim+.141*shine);
  glints=env*(.346+.352*f)*window+.039*edgeTint*narrow;
  spec=.009*up+.012*shine;
'''+s[b:]
# Distinct shader avoids reading from a texture attached to its own framebuffer.
# Capture actual static cabin mesh once per appreciable head translation, not six
# extra full-scene passes per frame.
a=s.index('var Bs=`');s=s[:a]+'''var cabinCaptureFS=`#version 300 es
precision highp float;
precision highp int;
in vec3 P,N,C;
in vec2 uv,occlusion;
flat in int tag;
uniform sampler2D flock,displayTex;
out vec4 pixel;
void main(){
 vec3 n=normalize(N);
 float sky=clamp(.46+.48*n.z+.09*n.y,0.,1.);
 float ao=(.34+.66*occlusion.x)*(.53+.47*occlusion.y);
 vec3 paint=C*(.26+.46*sky)*ao;
 if(tag==13){paint=C*(.28+.49*sky)*(.8+.36*texture(flock,uv).b)*ao;}
 if(tag==14){paint=C*(.68+.19*sky);}
 if(tag==6){paint=texture(displayTex,uv).rgb*.73;}
 if(tag>=20&&tag<34){paint=vec3(.07,.08,.063);}
 pixel=vec4(paint+vec3(.009,.010,.012),1.);
}`;
'''+s[a:]
once('"frameTex","drops","wiperTex"]','"frameTex","drops","wiperTex","cabinProbe"]')
once('m=h("Cockpit",Ps,Os),','m=h("Cockpit",Ps,Os),cabinCapture=h("Static cabin reflection",Ps,cabinCaptureFS),')
once('Un=Ge("probe",!0,!0),','Un=Ge("probe",!0,!0),cabinAtlas=Ge("cabinProbe",!0,!0),')
once('We=s?94:o?144:240;Un.resize(We*4,We),','We=s?94:o?144:240,wing=Math.min(We,160);Un.resize(We*6,We),cabinAtlas.resize(wing*6,wing),')
once('let je=null;function js(x){','''let cachedCabinEye=null;
function captureCabin(x){
 if(x.fp)return;
 let eye=x.probeOrigin;
 if(cachedCabinEye&&Math.hypot(...eye.map((v,i)=>v-cachedCabinEye[i]))<.045)return;
 cachedCabinEye=eye.slice();
 cabinAtlas.use();t.enable(t.DEPTH_TEST);t.useProgram(cabinCapture.p);
 t.bindVertexArray(he);M(cabinCapture.u.model,x.parts[0]);t.uniform1i(cabinCapture.u.groupID,0);
 for(let i=0;i<6;i++){
  t.viewport(i*wing,0,wing,wing);M(cabinCapture.u.vp,x.localProbeRays[i]);
  t.drawElements(t.TRIANGLES,Le[0],t.UNSIGNED_INT,0);
 }
 cabinAtlas.filter();
}
const probeCycle=[1,3,2,1,3,4,1,3,2,1,3,5];
let je=null;function js(x){''')
once('I(x),Js(x),Qe.use()','I(x),Js(x),captureCabin(x),Qe.use()')
once('for(let R=0;R<4;R++)!E&&R!==0&&(Bn+R)%3!==0||','for(let R=0;R<6;R++)!E&&R!==0&&R!==probeCycle[Bn%probeCycle.length]||')
p.write_text(s)
