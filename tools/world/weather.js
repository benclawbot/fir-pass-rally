/* Rally World deterministic, continuous forecast. All values are in world metres
 * and real elapsed seconds; no wall-clock advancement while menus are open. */
const RallyWorldWeather=(()=>{
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,n)=>{let t=clamp((n-a)/(b-a));return t*t*(3-2*t)},norm=a=>{let d=Math.hypot(...a);return a.map(n=>n/d)};
 const schedule=[[0,.12,0,0],[95,.18,0,0],[230,.84,.10,0],[315,.92,.80,0],[405,.83,.24,.25],[500,.97,.13,1],[610,.92,.20,.79],[690,.66,.23,.15],[795,.34,.07,0],[960,.12,0,0]];
 function forecast(elapsed,x,z){const t=((elapsed+18*Math.sin(x*.00041)+12*Math.sin(z*.00029))%960+960)%960;let i=1;while(i<schedule.length-1&&t>schedule[i][0])i++;const a=schedule[i-1],b=schedule[i],f=smooth(a[0],b[0],t);return a.slice(1).map((n,j)=>mix(n,b[j+1],f));}
 function sample(elapsed,pos={}){
  const {x=0,z=0,world}=pos,b=world?.bounds||{minZ:-9000,maxZ:9000},nz=clamp((z-b.minZ)/(b.maxZ-b.minZ)),elevation=world?.terrainHeight?.(x,z)||0;
  const day=((elapsed/3600)%1+1)%1,hour=(8+24*day)%24,a=(hour-12)*Math.PI/12,sun=norm([-Math.sin(a),.36*Math.cos(a),.93*Math.cos(a)]),alt=sun[2];
  const daylight=smooth(-.175,.19,alt),power=smooth(-.035,.24,alt),moon=norm(sun.map(n=>-n)),lightDir=alt>.018?sun:moon;
  let [cover,precip,fog]=forecast(elapsed,x,z);const temp=24-29*(1-nz)-.0057*Math.max(0,elevation)+4*Math.cos(a),snowFraction=1-smooth(-1,4,temp),desert=smooth(.69,.92,nz)*(1-smooth(300,1400,elevation));
  precip*=1-.76*desert; fog*=1-.62*desert;
  let rain=precip*(1-snowFraction),snow=precip*snowFraction,[,prev]=forecast(elapsed-80,x,z),wetness=clamp((rain*.7+prev*(1-snowFraction)*.72)*(1-.50*desert)),snowCover=clamp(snowFraction*(snow*.82+prev*.46));
  let phase=alt<-.16?'Night':alt<-.028?'Blue hour':alt<.17?(hour<12?'Sunrise':'Sunset'):'Daylight',condition=snow>.17?'Snow':rain>.14?'Rain':fog>.35?'Fog':cover>.68?'Overcast':'Blue sky';
  const warm=power*(1-smooth(.16,.51,alt)),dim=1-.69*cover,ambient=[mix(.032,.67,daylight)*dim,mix(.047,.72,daylight)*dim,mix(.092,.81,daylight)*dim],key=[(1.34*power*dim+.025)*(1+.25*warm),(1.20*power*dim+.035)*(1-.25*warm),(1.05*power*dim+.065)*(1-.53*warm)],air=[mix(.035,.65,daylight),mix(.052,.73,daylight),mix(.092,.83,daylight)].map((v,i)=>mix(v,[.67,.69,.70][i]*Math.max(.1,daylight),cover*.55));
  const h=Math.floor(hour),min=Math.floor((hour-h)*60),timeLabel=String(h).padStart(2,'0')+':'+String(min).padStart(2,'0');
  let w={elapsed,hour,timeLabel,label:condition,phase,condition,cover,rain,snow,fog,wetness,snowCover,daylight,lamps:Math.max(1-smooth(.07,.34,daylight),precip*.48,fog*.75),temperature:temp,sun,lightDir,ambient,key,air};
  return typeof RallyWorldExtreme!=='undefined'?RallyWorldExtreme.combineWeather(w,pos):w;
 }
 function read(){try{return Math.max(0,Number(sessionStorage.getItem('rallyWorld.weather.elapsed.v1'))||0)}catch{return 0}}
 function advance(car,dt){const c=car.c;if(!c.world)return;c.weatherElapsed=(c.weatherElapsed??read())+Math.max(0,dt);if(Math.floor(c.weatherElapsed/3)!==Math.floor((c.weatherElapsed-dt)/3))try{sessionStorage.setItem('rallyWorld.weather.elapsed.v1',String(c.weatherElapsed))}catch{}}
 function updateMaterial(c,s,m){
  const elapsed=c.weatherElapsed??(c.weatherElapsed=read()),p=c.pose;
  if(!c.weather||Math.abs(c.weather.elapsed-elapsed)>.049||Math.hypot((c._weatherX??p.x)-p.x,(c._weatherZ??p.y)-p.y)>8){c.weather=sample(elapsed,{x:p.x,z:p.y,world:c.world});c._weatherX=p.x;c._weatherZ=p.y;}
  const w=c.weather,grip=(s.grip??m.grip)*(1-.21*w.wetness-.31*w.snowCover)*(1-.19*(w.extreme?.sandstorm?.local||0)-.10*(w.extreme?.tornado?.local||0));
  return {...m,grip,wet:Math.max(m.wet||0,w.wetness),snow:Math.max(m.snow||0,w.snowCover),rough:m.rough+(w.snowCover*.10),typ:w.snow>.18||w.snowCover>.34?'swe':w.rain>.18&&m.typ==='ger'?'fir':m.typ};
 }
 const decl='uniform vec4 worldSun,worldLight,worldAmbient,worldKey,worldAir,worldWeather,worldSky,worldSnow;\n';
 function replaceFn(s,signature,replacement){let i=s.indexOf(signature);if(i<0)return s;let a=s.indexOf('{',i),d=1,j=a+1;for(;d&&j<s.length;j++){if(s[j]==='{')d++;if(s[j]==='}')d--}return s.slice(0,i)+replacement+s.slice(j)}
 const sky=`float rwHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float rwNoise(vec3 p){vec3 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rwHash(q),rwHash(q+vec3(1,0,0)),f.x),mix(rwHash(q+vec3(0,1,0)),rwHash(q+vec3(1,1,0)),f.x),f.y),mix(mix(rwHash(q+vec3(0,0,1)),rwHash(q+vec3(1,0,1)),f.x),mix(rwHash(q+vec3(0,1,1)),rwHash(q+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 tourLandscape(vec3 r){
  float h=max(0.,r.z),d=worldSky.x,sun=max(0.,dot(r,worldSun.xyz)),tw=1.-smoothstep(.03,.45,abs(worldSun.z));
  vec3 zen=mix(vec3(.013,.022,.058),vec3(.23,.45,.76),d),c=mix(worldAir.rgb,zen,smoothstep(0.,.85,h));
  c+=vec3(.52,.23,.065)*tw*pow(sun,9.)*(1.-h*.75);
  vec3 p=r/(.22+max(0.,r.z))*2.8+vec3(worldSky.w*.009,worldSky.w*.003,0.);
  float n=.56*rwNoise(p)+.27*rwNoise(p*2.08)+.12*rwNoise(p*4.31)+.05*rwNoise(p*8.1);
  float threshold=mix(.78,.30,worldWeather.x);float cloud=smoothstep(threshold-.10,threshold+.14,n)*smoothstep(-.08,.04,r.z);
  vec3 cloudCol=mix(vec3(.065,.075,.105),mix(vec3(.82,.85,.89),vec3(.35,.39,.45),worldWeather.y*.75+worldSky.z*.20),d);
  c=mix(c,cloudCol*(.78+.29*n)+vec3(.18,.08,.025)*tw*pow(sun,3.),cloud*.94);
  c+=vec3(1.5,1.32,1.06)*pow(sun,4200.)*smoothstep(-.045,.03,worldSun.z)*(1.-cloud*.93);
  float star=pow(rwHash(floor(r*1300.)),42.);c+=vec3(.5,.57,.74)*star*(1.-d)*(1.-cloud)*smoothstep(.01,.23,h);
  float moon=pow(max(0.,dot(r,-worldSun.xyz)),2500.);c+=vec3(.31,.38,.52)*moon*(1.-d)*(1.-cloud);
  return mix(worldAir.rgb*.48,c,smoothstep(-.28,-.025,r.z));
 }`;
 const beam=`vec3 headlamps(vec3 point){vec3 p=point-beamOrigin.xyz;float planar=max(length(stageAim.xy),.001);vec2 f=stageAim.xy/planar;float z=dot(p.xy,f);if(z<0.||z>164.)return vec3(0);float x=dot(p.xy,vec2(f.y,-f.x)),y=p.z-z*stageAim.z/planar;float w=1.9+z*.17;float fan=exp(-pow(x/w,2.)*2.1)*exp(-pow((y+.021*z)/(1.+z*.024),2.)*2.5);float spot=exp(-pow((abs(x)-.67)/(1.35+.055*z),2.)*2.2)*exp(-pow((y+.022*z)/(1.+.019*z),2.)*2.1);return vec3(2.8,2.57,2.24)*(fan*.65+spot)*worldWeather.w/(1.+z*z*.00072)*(1.-smoothstep(90.,164.,z));}`;
 const prec=`float rwRand(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 rwPrecip(vec3 col,vec2 coord){vec2 uv=coord*vec2(95.,51.);float t=worldSky.w;vec2 q=uv+vec2(t*10.,t*36.);vec2 f=fract(q),id=floor(q);float seed=rwRand(id);float streak=(1.-smoothstep(.015,.11,abs(f.x-.5-.24*f.y)))*smoothstep(.08,.3,f.y)*(1.-smoothstep(.62,.91,f.y))*step(.74,seed);q=uv*.69+vec2(t*2.7,t*3.9);f=fract(q);id=floor(q);seed=rwRand(id);float flake=(1.-smoothstep(.025,.14,length(f-vec2(.5+.16*sin(t*.8+seed*6.),.5))))*step(.68,seed);return mix(col,vec3(.75,.81,.87),clamp(streak*worldWeather.y*.42+flake*worldWeather.z*.75,0.,.64));}`;
 function shade(kind,src,vertex=false){
  if(vertex)return src;
  if(src.includes('const vec3 sunlight=')){
   src=src.replace(/const vec3 sunlight=normalize\([^;]+;/,decl+'#define sunlight (worldLight.xyz)\n').replace(/const vec3 air=[^;]+;/,'#define air (worldAir.rgb)\n').replace(/const vec3 ambientLight=[^;]+;/,'#define ambientLight (worldAmbient.rgb)\n').replace(/const vec3 keyLight=[^;]+;/,'#define keyLight (worldKey.rgb)\n');
   src=replaceFn(src,'vec3 tourLandscape(vec3 r)',sky);src=replaceFn(src,'vec3 capturedOvercast(vec3 r)','vec3 capturedOvercast(vec3 r){return tourLandscape(r);}');
   src=replaceFn(src,'vec3 headlamps(vec3 point)',beam);
   src=src.replace('return fill+key;','return fill+key+headlamps(p)*max(0.18,n.z);').replace('vec3 fill=mix(ground,ambientLight,hemi);','ground*=mix(.045,1.,worldSky.x);vec3 fill=mix(ground,ambientLight,hemi);');
   src=src.replace(/float f=1\.-exp\(-[^;]+;/,'float f=1.-exp(-(.000115+.023*worldSky.z+.0017*worldWeather.y+.0019*worldWeather.z)*dist-.000000045*far*far);');
   src=src.replace('if(cabinNight)fill=vec3(.020)+ambientLight*.11+passive*.24;','fill=mix(vec3(.020)+ambientLight*.11+passive*.24,fill,worldSky.x);');
   if(kind==='Forest floor')src=src.replace('vec3 normal=tag==2','if(tag==2||(tag>=50&&tag<=58)){c*=1.-worldSky.y*.25;/* LAND_DEPOSITION_V63 */if(tag==2){landWetness=worldSky.y;if(worldSnow.x>.001)c=landDepositedSnow(c,n,P,worldSnow.x,clamp(C.r,0.,1.));}else{c=mix(c,vec3(.75,.80,.86),worldSnow.x*.54);}if(tag>=50&&tag<=58){vec3 rr=reflect(normalize(ray),normalize(n));float glint=pow(1.-abs(dot(normalize(n),normalize(ray))),4.);c=mix(c,tourLandscape(rr)*.65,worldSky.y*glint*.36);}}vec3 normal=tag==2');
   if(kind==='Works paint')src=src.replace(/float activeLight=[^;]+;/,'float activeLight=mix(.05,.48,worldWeather.w);');
  }
  if((kind==='Lens'||kind==='Chase lens')&&src.includes('photoGrade(c,photoOptics.x)')){
   src=src.replace('void main(){',decl+prec+'\nvoid main(){').replace('c=photoGrade(c,photoOptics.x);','c=rwPrecip(photoGrade(c,photoOptics.x),gl_FragCoord.xy/vec2(1600.,900.));');
  }
  return src;
 }
 function uniforms(gl,u,w){if(!w)return;const put=(n,a)=>{if(u[n]!=null)gl.uniform4f(u[n],a[0],a[1],a[2],a[3]||0)};put('worldSun',w.sun);put('worldLight',w.lightDir);put('worldAmbient',w.ambient);put('worldKey',w.key);put('worldAir',w.air);put('worldWeather',[w.cover,w.rain,w.snow,w.lamps]);put('worldSky',[w.daylight,w.wetness,w.fog,w.elapsed%8192]);put('worldSnow',[w.snowCover,0,0,0]);if(typeof RallyWorldExtreme!=='undefined')RallyWorldExtreme.uniforms(gl,u,w);}
 return {sample,forecast,advance,updateMaterial,shade,uniforms,replaceFn,read};
})();
if(typeof module!=='undefined')module.exports=RallyWorldWeather;
