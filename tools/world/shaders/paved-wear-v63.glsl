 // PAVED_FACIES_V63_2: weathering follows resurface history, water run-off
 // and the two wheel paths per lane. Metric scan sizes and bounded contrast
 // distinguish oxidised aggregate and newer tar without manufacturing potholes.
 vec2 roadP=mix(landTurn*q,route,apron);
 float carriage=worldNoise(roadP*vec2(.135,.033)+vec2(23.7,-30.1)+warp*.29);
 float patchBody=worldNoise(roadP*vec2(.31,.052)+vec2(-8.2,71.6)+vec2(crumbs,age)*.48);
 float chipEdge=(chips.g-.50)*.085+(fine.g-.50)*.035;
 float fresh=smoothstep(.588,.646,.55*patchBody+.27*carriage+.18*age+chipEdge);
 float fatigue=smoothstep(.25,.80,.46*crumbs+.32*carriage+.22*variation);
 vec3 dryOld=vec3(1.083,1.082,1.067),sealed=vec3(.802,.818,.834);
 c*=mix(vec3(.827,.846,.866),dryOld,clamp(.15+.64*fatigue+.22*age,0.,1.));
 c*=mix(vec3(1.),sealed,fresh);
 // Road-aligned pairs with meandering wet/dry breaks, not permanent painted lines.
 float glide=.16*(worldNoise(vec2(roadP.y*.044,sign(route.x)*6.7))-.5)+.072*(chips.g-.5);
 float centre=abs(abs(route.x)-laneHalf*.51-glide);
 float beds=(1.-smoothstep(.12,.66,abs(centre-.79)))*apron;
 float polished=beds*(.35+.65*smoothstep(.22,.73,.62*carriage+.38*crumbs))*(1.-.76*fresh);
 c*=1.-.148*polished;
 // Short irregular bitumen seal repairs. Fragment footprint widens then fades
 // the real 3–7 cm lines in the distance instead of producing black glitter.
 float fault=worldNoise(roadP*vec2(.235,.115)+vec2(52.7,7.8)+warp*1.08+vec2(chips.g-.5)*.087+vec2(worldNoise(q*.61+6.3)-.5)*.052);
 float tuftSeal=worldNoise(landTurn*q*.41+vec2(91.7,-52.4));
 float aaSeal=max(.0028,fwidth(fault)),fh=abs(fault-.516);
 float seam=(1.-smoothstep(.0028,.006+aaSeal,fh))*
            smoothstep(.39,.66,.58*patchBody+.42*variation)*smoothstep(.35,.68,.67*crumbs+.33*tuftSeal)*meso*(1.-.72*fresh)*apron;
 c*=1.-.195*seam;
 // Surveyed WRC asphalt scan: its G is measured diffuse × AO; R/B are not paint.
 float fines=clamp((scan.g-.47)*.52+(chips.g-.48)*.25,-.15,.20);
 c*=1.+fines*(.55+.45*micro)*(1.-.74*fresh)*(1.-.32*polished);
 float dust=smoothstep(.67,.99,edge+.14*(variation-.5))*(.38+.50*age);
 c=mix(c,mix(c*vec3(1.037,1.019,.975),mineral*vec3(.73,.70,.65),.22),dust*.31);
