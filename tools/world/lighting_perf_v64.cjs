/* No quality settings. Open-world-only, exact zero-contribution shader skips;
   hardware PCF monotonicity preserves the original separation and kernel. */
const RallyWorldLightingPerfV64=(()=>{
 function shade(src){
  if(!src.includes('uniform vec4 worldRad,worldSkyDrift;'))return src;
  if(src.includes('/* RW_LIGHT_PERF_V64 */'))return src;
  let n=0;
  const replace=(a,b)=>{if(!src.includes(a))return;src=src.replace(a,b);n++;};
  replace('float z2=1.-texture(sunDepth,vec3(q.xy,q.z-6.6/312.));\n    float z3=1.-texture(sunDepth,vec3(q.xy,q.z-15./312.));',
    `// Same tap location, increasingly distant blocker comparison: LEQUAL
    // is monotone, even under hardware bilerp. A zero nearer occlusion
    // proves all farther occlusions are zero, not an estimated LOD.
    float z2=0.,z3=0.;if(z1>0.){z2=1.-texture(sunDepth,vec3(q.xy,q.z-6.6/312.));if(z2>0.)z3=1.-texture(sunDepth,vec3(q.xy,q.z-15./312.));}`);
  replace('vec3 headlamps(vec3 point){vec3 p=point-beamOrigin.xyz;',
    'vec3 headlamps(vec3 point){if(worldWeather.w<=0.)return vec3(0.);vec3 p=point-beamOrigin.xyz;');
  replace('return extremeAtmosphere(c,eye.xyz,normalize(ray),dist);',
    'if(rwTornado.w>.001||rwHaboob.w>.001)return extremeAtmosphere(c,eye.xyz,normalize(ray),dist);return c;');
  replace('if(passKind==0||passKind==1)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,normal,direct);',
    'if((passKind==0||passKind==1)&&normal.z<1.)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,normal,direct);');
  replace('if(passKind==0)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,n,shadow);',
    'if(passKind==0&&n.z<1.)flux+=scanBounce(textureLod(groundMap,P.xy*.12,3.).rgb,n,shadow);');
  replace('float h=clamp(r.z,0.,1.),az=atan(r.y,r.x)*.159154943;',
    'vec3 airL=pow(max(worldAir.rgb,vec3(0.)),vec3(2.2));vec3 L=airL;if(r.z>-.085){float h=clamp(r.z,0.,1.),az=atan(r.y,r.x)*.159154943;');
  replace('vec3 L=night;', 'L=night;');
  replace('vec3 airL=pow(max(worldAir.rgb,vec3(0.)),vec3(2.2));\n   L=mix(airL,L,smoothstep(-.085,.085,r.z));',
    'L=mix(airL,L,smoothstep(-.085,.085,r.z));}');
  replace('float nv=max(.02,dot(n,v)),nl=max(0.,dot(n,sunlight));vec3 h=normalize(v+sunlight+vec3(1e-6));',
    'float nv=max(.02,dot(n,v)),nl=max(0.,dot(n,sunlight));if(nl<=0.||visibility<=0.)return sqrt(max(vec3(0.),encoded*encoded));vec3 h=normalize(v+sunlight+vec3(1e-6));');
  const oldLand=`vec3 halfVec=normalize(sunlight+v+vec3(.00001));float nh=max(0.,dot(n,halfVec)),vh=max(0.,dot(v,halfVec));
 float a=r*r,a2=a*a,den=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.141593*den*den);
 float smith=.5/max(.015,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float f0=mix(.029,.020,wet),fres=f0+(1.-f0)*pow(1.-vh,5.);
 float skyF=f0+(max(1.-r,f0)-f0)*pow(1.-nv,5.);
 vec3 highlight=keyLight*(distribution*smith*fres*nl*visibility);`;
  replace(oldLand,`float f0=mix(.029,.020,wet);
 float skyF=f0+(max(1.-r,f0)-f0)*pow(1.-nv,5.);
 vec3 highlight=vec3(0.);
 if(nl>0.&&visibility>0.){
 vec3 halfVec=normalize(sunlight+v+vec3(.00001));float nh=max(0.,dot(n,halfVec)),vh=max(0.,dot(v,halfVec));
 float a=r*r,a2=a*a,den=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.141593*den*den);
 float smith=.5/max(.015,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 float fres=f0+(1.-f0)*pow(1.-vh,5.);
 highlight=keyLight*(distribution*smith*fres*nl*visibility);
 }`);
  if(n)src=src.replace('uniform vec4 worldRad,worldSkyDrift;','/* RW_LIGHT_PERF_V64 */ uniform vec4 worldRad,worldSkyDrift;');
  return src;
 }
 return {shade};
})();
if(typeof module!=='undefined')module.exports=RallyWorldLightingPerfV64;
