// V40 daylight enters from the actual three apertures in the cabin. This
// computes an illumination ratio in linear light, then returns it in the
// display space of the authored cabin finishes. The live display is emissive.
vec3 cabinIncident(vec3 n,bool isHood){
#ifdef FIR_CABIN_STAGE_LIGHT
 vec3 keyLocal=normalize(transpose(mat3(reflectionBody))*sunlight);
 vec3 wn=normalize(mat3(reflectionBody)*n);
 vec3 wp=(reflectionBody*vec4(P,1.)).xyz;
 float gate=isHood?1.:lights(keyLocal,.095);
 float incidence=max(0.,dot(n,keyLocal)),lit=0.;
 if(gate*incidence>.001)lit=gate*incidence*shelter(wp,wn);
 // Coarsely filtered radiance straight through the windscreen/side glass.
 // Interpolate exactly the two completed world probes; never mix torn faces.
 vec3 ray=normalize(mat3(reflectionBody)*vec3(n.x*.65,.82,.12+.31*max(n.z,0.)));
 vec3 local=ambientLight;
 if(probeBlend.y>=1.){
  vec2 at=probeCoord(ray,4.,probeBlend.y);
  vec3 raw=mix(textureLod(oldProbe,at,4.).rgb,textureLod(probe,at,4.).rgb,probeBlend.x);
  local=pow(max(raw,vec3(0.)),vec3(2.2));
 }
 vec3 passive=mix(vec3(luminance(local)),local,.40);
 vec3 fill=mix(vec3(luminance(ambientLight)),ambientLight,.28)*.59+passive*.67+vec3(.20);
 // A rally car's lamps face outwards. At night the instrument backlights
 // remain legible, not a spurious daytime skylight illuminating the wheel.
 if(cabinNight)fill=vec3(.020)+ambientLight*.11+passive*.24;
 vec3 lux=fill+keyLight*lit*(isHood?1.22:1.72);
 return sqrt(clamp(lux,vec3(.014),vec3(2.55)));
#else
 return vec3(1.);
#endif
}
