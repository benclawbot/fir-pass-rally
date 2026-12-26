 // Only the existing windshield pane can carry cracks. Cabin, wiper and
 // hands still use their original depth/overlay; no obstruction at centre.
 if(rwGlassCrack.x+rwGlassCrack.y>0.){
  float glassAA=clamp(.63*max(length(dFdx(w)),length(dFdy(w))),.00035,.0055);
  float qx=abs(x),facing=dot(N,ray),distanceToPane=dot(N,O-localEye.xyz)/max(.012,facing);
  float strength=x<0.?rwGlassCrack.x:rwGlassCrack.y;
  if(!side&&facing>.12&&distanceToPane>.045&&strength>0.&&qx>.350&&qx<.72&&w.y>.025&&w.y<arch-.025){
   // Both edge networks keep the driving horizon clear; different orientation.
   // These deliberately permanent coordinates do not depend on camera/time.
   vec2 cp=vec2(qx,x<0.?w.y:.400-w.y*.93);
   float border=smoothstep(.350,.408,qx)*(1.-smoothstep(.68,.72,qx))*
                smoothstep(.025,.06,w.y)*(1.-smoothstep(arch-.058,arch-.025,w.y));
   float line=rwGlassLines(cp);
   float core=1.-smoothstep(.00045,.00090+glassAA,line);
   float rim=1.-smoothstep(.0015,.0020+glassAA,line);
   float chipDistance=length(cp-vec2(.621,.185));
   float chip=1.-smoothstep(.0045,.0105+glassAA,chipDistance);
   float frost=(1.-smoothstep(.017,.049,chipDistance))*(.42+.58*rim);
   float alpha=strength*border;
   // Small transmitted shadow and light-scattering fracture facets. No
   // opaque white shard, central bloom, motion blur or simulated glass hole.
   float lit=clamp(.18+.55*lighting.x+.40*dot(c,vec3(.213,.715,.072)),.18,.98);
   c*=1.-alpha*.33*core;
   c=mix(c,vec3(.94,.95,.96)*lit,alpha*clamp(.72*rim+.18*chip+.11*frost,0.,.88));
  }
 }
