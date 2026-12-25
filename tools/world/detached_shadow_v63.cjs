/* A distant house interrupts the SUN; it does not remove the sky from
   the hemisphere over grass several metres away. Reuse the existing
   near/far depth comparisons. No exposure or global ambient lift. */
const RallyWorldDetachedShadowV63=(()=>{
 function shade(s){
  if(!s.includes('float separation=2.5*z1+6.3*z2+12.*z3;')||!s.includes('fill*=mix(.69+.31*sun,.91+.09*sun,worldRad.x);')||s.includes('rwOpenShade'))return s;
  s=s.replace('float shelter(vec3 P,vec3 n){','float rwOpenShade=0.;\nfloat shelter(vec3 P,vec3 n){');
  s=s.replace('float separation=2.5*z1+6.3*z2+12.*z3;','float separation=2.5*z1+6.3*z2+12.*z3;\n    rwOpenShade=smoothstep(1.1,8.4,separation);');
  s=s.replace('float width=clamp(.66+separation*texPerMetre*mix(.0047,.038,worldRad.x),.66,3.50);','float width=clamp(.66+.27*rwOpenShade+separation*texPerMetre*mix(.0047,.038,worldRad.x),.66,3.70);');
  s=s.replace('vec3 q=solarCoord(p,n);float e=solarEdge(q);','vec3 q=solarCoord(p,n);float e=solarEdge(q);\n if((pass==1||pass==4)&&e<.488)rwOpenShade=1.-texture(sunDepth,vec3(q.xy,q.z-4.2/312.));');
  s=s.replace('fill*=mix(.69+.31*sun,.91+.09*sun,worldRad.x);',`float detached=rwOpenShade*smoothstep(.28,.88,n.z)*worldSky.x;
   float skyFloor=mix(.69,.98,detached);
   fill*=mix(skyFloor+(1.-skyFloor)*sun,.91+.09*sun,worldRad.x);
   // A very small diffuse return from neighbouring illuminated ground,
   // masked to the detached cast shadow; no sunlit texel is changed here.
   fill+=keyLight*ground*mix(.123,.055,worldRad.y)*detached*(1.-sun)*(1.-worldRad.x);`);
  return s;
 }
 return {shade};
})();
if(typeof module!=='undefined')module.exports=RallyWorldDetachedShadowV63;
