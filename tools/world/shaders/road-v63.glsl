// ROAD_FACIES_V63: irregular resurfacing and driven wheel pairs in physical
// metres. The WRC scan's G already contains AO-weighted measured diffuse;
// do not use packed normal R/B as a colour. No generated marks in junctions.
float laneHalf=max(3.,abs(C.r)),wander=.14*(variation-.5)+.095*(chips.g-.5);
float fromLane=abs(abs(route.x)-.50*laneHalf-wander);
float wheel=(1.-smoothstep(.14,.59+unit*.18,abs(fromLane-.79)))*apron;
float age=worldNoise(landCross*q*.027+vec2(31.4,5.2));
float crumbs=worldNoise(landTurn*q*.106+warp*.35-9.2);
if(!verge&&code<=1){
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
}else if(!verge&&code>=2&&code<=4){
 float laneWear=wheel*(.55+.39*smoothstep(.24,.73,crumbs));
 float looseFringe=smoothstep(.65,.97,edge+.16*(age-.50))*(1.-laneWear);
 c*=1.-laneWear*(code==4?.093:.145);
 c=mix(c,mineral*(code==4?vec3(1.31,1.11,.82):vec3(1.13,1.04,.91)),.33*looseFringe);
}
// Keep the existing normalized road material weights, worn paint and metre-
// matched shoulder blend; this mix only alters the surface inside a layer.
