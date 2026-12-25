/* World-only. Return values are *linear* incident irradiance, not an exposure,
   saturation filter or photograph pasted over solid terrain. Photographic
   skies share WRC V55's CC0 radiance source files and working transfer. */
const RallyWorldLightingV63=(()=>{
 const atlas='openworld/world-skylight-three-v63.png';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},three=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 function maps(m){const out={...m,skyMap:atlas};delete out.skyRadiance;return out;}
 function calibrate(w,pos){
  const bm=pos.world?.biomeMix?.(pos.x||0,pos.z||0)||{},snow=clamp(Math.max(bm.snow||0,w.snowCover*.82)),desert=clamp((bm.desert||0)+(bm.canyon||0));
  const cloud=ss(.25,.91,w.cover),z=w.sun[2],day=w.daylight,high=ss(.025,.48,z),sunUp=ss(.001,.135,z),dusk=(1-ss(.06,.42,z))*ss(-.19,-.005,z);
  // Finland/Portugal midday key, Wales overcast fill and Sweden snow bounce.
  // Terrain base colour is intentionally not modulated here.
  const open=three([.206,.272,.356],[.430,.531,.667],snow),over=[.674,.733,.788];
  const lum=1-.26*w.rain-.15*w.snow-.075*w.fog;
  const base=three(open,over,cloud);
  const moon=(1-ss(.02,.22,day))*ss(.06,.23,-z);
  w.lightDir=z>=0?w.sun:w.sun.map(v=>-v);
  w.ambient=base.map((v,i)=>v*day*mix(.46,1,high)*lum + [ .009,.014,.024][i]*moon);
  const hard=three([2.09,1.96,1.78],[1.33,1.23,1.04],snow);
  const direct=three(hard,[.395,.389,.377],cloud);
  w.key=direct.map((v,i)=>v*sunUp*mix(.30,1,high)*mix(1,[1.25,.79,.51][i],dusk)*lum+ [.0028,.0035,.0047][i]*moon*(1-.60*cloud));
  // This is airlight, not sky colour. Retain dark surroundings at night.
  const daytimeAir=three([.563,.671,.772],[.494,.552,.602],cloud);w.air=daytimeAir.map((v,i)=>mix([.012,.020,.033][i],v,day)*mix(1,[1.09,.93,.79][i],dusk*.82));
  w.rad=[cloud,snow,desert,dusk];return w;
 }
 const decl='uniform vec4 worldRad,worldSkyDrift;\n';
 const sky=`vec3 tourLandscape(vec3 r){
   // Three pages hold real clear, broken and overcast radiance from WRC; exclude the photographed
   // skyline and preserve OUR mountains/trees from every view.
   float h=clamp(r.z,0.,1.),az=atan(r.y,r.x)*.159154943;
   float elev=asin(h),v=clamp(1.-elev*.636619772,.00196,.99804);
   float d=worldSky.x,cover=worldRad.x;
   bool up=r.z>-.11;
   vec3 night=mix(vec3(.0020,.0045,.0105),vec3(.00052,.0010,.0032),smoothstep(.01,.78,h));
   vec3 L=night;
   if(up && d>.0002){
     // Small wrapped drift; the sun moves independently, not painted into
     // a cloud plate. No screen-space UVs or distortion with camera travel.
     vec2 drift=worldSkyDrift.xy;
     float fraction=worldWeather.x;vec3 dayL;
     if(fraction<.50){
       vec3 clearPlate=textureLod(skyMap,vec2(az+.30+drift.y,v/3.),.0).rgb;
       vec3 cumulus=textureLod(skyMap,vec2(az+.30+drift.x,(v+1.)/3.),.0).rgb;
       // Even a blue sky has sparse cloud and subtle angular variation. This
       // keeps the approved relatively clear day without a second painted sun.
       float broken=.14+.86*smoothstep(.09,.50,fraction);
       dayL=mix(clearPlate*clearPlate*(6.*.66),cumulus*cumulus*(6.*.64),broken);
     }else{
       vec3 cumulus=textureLod(skyMap,vec2(az+.30+drift.x,(v+1.)/3.),.0).rgb;
       vec3 cloudy=textureLod(skyMap,vec2(az+.32+drift.y,(v+2.)/3.),.0).rgb;
       dayL=mix(cumulus*cumulus*(6.*.64),cloudy*cloudy*(6.*1.54),smoothstep(.50,.88,fraction));
     }
     // A faint silver lining to overcast skies, bounded by actual source radiance.
     float storm=clamp(.38*worldWeather.y+.25*worldWeather.z+.12*worldSky.z,0.,.57);
     dayL*=1.-storm;
     float mu=max(0.,dot(r,worldSun.xyz)),tw=worldRad.w;
     float trans=1.-smoothstep(.24,.92,cover);
     float airPath=1.-smoothstep(.04,.80,h);
     vec3 twilight=mix(vec3(.19,.34,.54),vec3(1.03,.46,.206),airPath*(.32+.68*pow(mu,2.5)));
     dayL*=mix(vec3(1.),twilight,tw*.91);
     dayL+=vec3(.44,.146,.032)*tw*pow(mu,8.)*(1.-.70*cover);
     // Same moving directional source for the sky, the car and the shadow
     // atlas. A resolved narrow disk plus a broad, modest atmospheric aureole.
     float solar=(.13*pow(mu,54.)+2.85*pow(mu,12500.))*smoothstep(-.013,.055,worldSun.z)*trans;
     dayL+=worldKey.rgb*solar;
     L=mix(night,dayL,d);
   }
   if(d<.97 && up){
     float star=pow(rwHash(floor(r*770.)),120.);
     float show=(1.-d)*(1.-cover)*smoothstep(.03,.25,h);
     L+=vec3(.046,.055,.073)*star*show;
     float lunar=pow(max(0.,dot(r,-worldSun.xyz)),3650.);
     L+=vec3(.14,.20,.27)*lunar*show;
   }
   vec3 airL=pow(max(worldAir.rgb,vec3(0.)),vec3(2.2));
   L=mix(airL,L,smoothstep(-.085,.085,r.z));
   // SceneryLight intentionally returns display-shaped working colour;
   // the shared HDR layer decodes exactly once at the framebuffer boundary.
   return pow(max(vec3(0.),L),vec3(1./2.2));
 }`;
 function shade(kind,src,rf){
  if(!src.includes('#define sunlight (worldLight.xyz)'))return src;
  src=src.replace('uniform vec4 worldSun,',decl+'uniform vec4 worldSun,');
  src=rf(src,'vec3 tourLandscape(vec3 r)',sky);
  if(kind==='Clouds'){src=rf(src,'void main()',`void main(){vec3 r=normalize(ray);vec3 colour=tourLandscape(r);pixel=vec4(colour,1.);}`);}
  // Match WRC solar depth kernel and slope bias to one another under soft sky.
  // Both exact literals are the original Finland stage's 0.78-texel radius.
  src=src.replace('float kernel=.78;', 'float kernel=mix(1.12,3.40,worldRad.x);');
  src=src.replace('float width=.78;', `// Three shadow-reference depths estimate separation in metres without
    // a second depth texture. A real caster near its receiver leaves the
    // narrow 0.6-texel kernel; taller cast shadows soften with separation.
    // 312m is the +/-156m solar depth range, 144m the width of that atlas.
    float z1=1.-texture(sunDepth,vec3(q.xy,q.z-1.6/312.));
    float z2=1.-texture(sunDepth,vec3(q.xy,q.z-6.6/312.));
    float z3=1.-texture(sunDepth,vec3(q.xy,q.z-15./312.));
    float separation=2.5*z1+6.3*z2+12.*z3;
    float texPerMetre=float(textureSize(sunDepth,0).x)/144.;
    float width=clamp(.66+separation*texPerMetre*mix(.0047,.038,worldRad.x),.66,3.50);`);
  src=src.replace('vec3 ground=vec3(.151,.153,.104);',
   'vec3 ground=mix(mix(vec3(.129,.142,.101),vec3(.219,.163,.104),worldRad.z),vec3(.514,.582,.653),worldRad.y);');
  src=src.replace('fill*=.69+.31*sun;', 'fill*=mix(.69+.31*sun,.91+.09*sun,worldRad.x);');
  // Low-order upper hemisphere is the measured Finland +/-axis values from
  // WRC V55. Blend toward the equally measured Wales coefficients when cloudy.
  src=src.replace('float ax=n.x*n.x,ay=n.y*n.y;',`hx=mix(hx,n.x>=0.?vec3(.6559,.6593,.6673):vec3(1.0351,1.0184,.9847),worldRad.x);
    hy=mix(hy,n.y>=0.?vec3(1.2219,1.1544,1.0574):vec3(.6891,.7078,.7299),worldRad.x);
    float ax=n.x*n.x,ay=n.y*n.y;`);
  // Clear foothills retain midground contrast. Air gets denser at low altitude
  // or in real precipitation; only distant terrain converges to the air colour.
  src=src.replace(/float f=1\.-exp\(-\(\.000115[^;]+;/,`float valley=clamp(1.-ray.z*.00072,.53,1.26);
   float sigma=mix(.000075,.000205,worldRad.x)+.00215*worldWeather.y+.0026*worldWeather.z+.022*worldSky.z;
   float f=1.-exp(-sigma*dist*valley-.000000041*far*far);`);
  return src;
 }
 function uniforms(gl,u,w){if(u.worldRad!=null){let r=w.rad||[0,0,0,0];gl.uniform4f(u.worldRad,...r);}if(u.worldSkyDrift!=null)gl.uniform4f(u.worldSkyDrift,(w.elapsed*.0000055)%1,(w.elapsed*.00000308)%1,0,0);}
 return{atlas,maps,calibrate,shade,uniforms};
})();
if(typeof module!=='undefined')module.exports=RallyWorldLightingV63;
