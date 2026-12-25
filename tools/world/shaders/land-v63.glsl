// LAND_SURFACE_V63: biome weights interpolate across tiles; material masks live
// in world metres. Retain WRC's coloured scan + second diagonal scan + clods
// approach and actual texture periods; new broad masks replace stage-only UVs.
float snow=clamp(C.r,0.,1.),arid=clamp(C.g,0.,1.),wood=clamp(C.b,0.,1.);
float alpine=clamp(uv.x,0.,1.),canyon=clamp(uv.y,0.,1.);
float temperate=max(0.,1.-snow-arid);
vec2 q=P.xy;float span=max(length(dFdx(P)),length(dFdy(P)));
float nearDetail=1.-smoothstep(.16,1.20,span),aa=min(.065,span*.002);
vec2 warp=vec2(worldNoise(q*.0039+vec2(17.,-31.)),worldNoise(landCross*q*.0053+vec2(-8.6,21.3)))-.5;
vec4 f=landFields(q,warp,span);
float mass=f.x,hummock=f.y,landPatch=f.z,tuft=f.w;
vec2 phase=warp*.49+vec2(.51*landPatch-.3*hummock,.46*hummock+.15*mass);
vec2 diagonal=landTurn*q;
float slope=length(n.xy)/max(abs(n.z),.24);
float steep=landCover(slope,.27,.79,aa);
float facing=clamp(dot(n.xy,vec2(.90,-.44)),-1.,1.);
float lightSide=clamp(dot(n.xy,vec2(.48,.88)),-1.,1.);
float stony=landCover(.40*mass+.39*hummock+.21*landPatch,.54,.73,aa);
float geo=.27*mass+.42*hummock+.31*landPatch;
vec3 shingle=worldScan(landCross*q*.369+phase*.42,12);
float pebble=landLuma(shingle),height=0.,rough=0.,cavity=0.,seal=0.;vec2 microSlope=vec2(0.);
vec3 col=vec3(0.);
// Continuous planar -> escarpment projection: cliffs show vertical geology
// instead of elongating tiny horizontal texels down a wall.
vec3 stone=worldScan(landCross*q*.185+phase,9);
if(slope>.40){
 vec2 face=vec2(dot(q,vec2(.859,.512)),P.z);
 vec3 faceStone=worldScan(face*vec2(.17,.22)+phase,9);
 stone=mix(stone,faceStone,smoothstep(.40,.94,slope));
}
float mineral=landLuma(stone);
if(temperate>.00001){
 float forest=clamp(wood/temperate,0.,1.),high=clamp(alpine/temperate,0.,1.);
 // WRC Ouninpohja: 11.63 m aerial grass scan, 2.04 m diagonal detail.
 vec3 field=worldScan(q*.086+phase*.53,6);
 vec3 detail=worldScan(diagonal*.49+phase,6);
 // Leaf fragments stay at Fir Pass scale, not giant tan spots at the horizon.
 vec3 leaves=worldScan(landCross*q*.46+phase*.62,7);
 float blade=landLuma(field),seedHeads=landLuma(detail),litter=landLuma(leaves);
 float thin=landCover(.50*mass+.28*hummock+.22*landPatch+.23*lightSide,.41,.65,aa);
 float wet=landCover(.44*(1.-mass)+.32*hummock+.24*landPatch-.19*lightSide,.49,.71,aa);
 float growth=clamp(.45+2.0*(blade-.375)+.95*(seedHeads-.37)+.42*(landPatch-.5)+.27*(tuft-.5),0.,1.);
 // Finnish grass endpoints (rich spring green and fresh seed heads);
 // older fescue, moss and clover hue separate coherent patches in between.
 vec3 grass=mix(vec3(.157,.251,.077),vec3(.489,.604,.222),growth);
 grass*=mix(vec3(1.),vec3(1.17,.98,.79),thin*.67);
 vec3 moss=mix(vec3(.119,.203,.071),vec3(.301,.383,.117),growth);
 grass=mix(grass,moss,wet*(.54+.30*forest));
 // Dark humus and sun-exposed broken soils follow eroded sparse patches,
 // not uniform moss noise. Warm real leaves occur predominantly in woods.
 float duff=landCover(.17*mass+.43*hummock+.27*landPatch+.13*tuft+.24*forest-.12*wet,.59,.74,aa);
 float soil=landCover(.38*(1.-mass)+.32*landPatch+.15*tuft+.15*stony+.35*steep,.61,.78,aa);
 vec3 humus=mix(vec3(.238,.167,.099),leaves*vec3(.87,.83,.78),.69);
 vec3 earth=mix(vec3(.410,.330,.234),shingle*vec3(1.09,.93,.80),.49)*(.76+.46*pebble);
 vec3 turf=mix(grass,humus,duff*(.38+.54*forest));
 turf=mix(turf,earth,soil*(.56+.25*thin));
 // Separate grey exposed rock from actual ochre pigment in the scanned
 // meadow; combine with hillslope/altitude rather than scatter white dots.
 float barren=landCover(.42*steep+.21*stony+.14*landPatch+.14*tuft+.22*high+.10*lightSide,.49,.70,aa);
 turf=mix(turf,mix(stone*vec3(.98,1.00,1.07),shingle,.26),barren*.89);
 turf*=1.+.46*(blade-.375)+nearDetail*(.77*(seedHeads-.375)+.33*(pebble-.425));
 // The WRC brown-mud triplet stores measured tangent X/Y in R/B and
 // diffuse multiplied by measured cavity AO in G. Apply it to exposed
 // soil/leaf-bed material, not to every meadow pixel at full strength.
 vec3 organicG=worldScan(diagonal*.49+phase,10);
 float organ=clamp(.24+.51*duff+.46*soil+.28*wet,.16,.93);
 microSlope+=temperate*(transpose(landTurn)*landTangentSlope(organicG))*organ*.70;
 float cavityG=clamp((organicG.g-.5)*1.8,-.33,.30);
 turf*=1.+cavityG*organ*.44*nearDetail;
 rough+=temperate*clamp(.908-.075*barren-.094*wet*duff-.041*cavityG,.66,.95);
 seal+=temperate*clamp(.13+.59*barren+.46*soil+.18*wet,.1,.93);
 cavity+=temperate*(.91+.09*organicG.g);
 col+=temperate*turf;
 height+=temperate*((seedHeads-.37)*.068+(litter-.35)*.043*duff+(mineral-.40)*.086*barren);
}
if(arid>.00001){
 float canyonShare=clamp(canyon/arid,0.,1.);
 // WRC Monte Lerno: dry ground/rocks at 4.24 m, packed gravelly sand
 // height, shingle at 2.71 m. The two RGB mineral scans below are colour.
 vec3 reg=worldScan(q*.236+phase*.6,8);
 vec3 sandPack=worldScan(diagonal*.49+phase,2);float sandG=sandPack.g,regL=landLuma(reg);
 // In the lee: long deposited sand tongues. Runnels and fans are noisy
 // flow fields with branching width change, not periodic sine stripes.
 vec2 wind=landCross*(q+warp*71.);
 float braid=worldNoise(wind*vec2(.008,.043)+vec2(-11.7,5.2));
 float rip=worldNoise(wind*vec2(.052,.32)+vec2(.64*landPatch,-.37*hummock));
 rip=mix(rip,.5,smoothstep(.48,2.6,span));
 float wash=(1.-landCover(abs(braid-(.405+.16*mass)),.024,.142,aa))*landCover(.67*hummock+.33*landPatch,.25,.56,aa);
 float dune=landCover(.38*mass+.36*braid+.26*landPatch-.27*steep-.22*facing,.46,.69,aa);
 vec3 ochre=mix(vec3(.526,.324,.184),vec3(.750,.546,.330),clamp(.48+1.55*(regL-.47)+.49*(mass-.5),.02,.97));
 vec3 sand=mix(vec3(.649,.465,.279),vec3(.793,.630,.424),clamp(.37+1.5*(sandG-.50)+.43*landPatch+.26*(rip-.5),0.,1.));
 vec3 earth=mix(ochre,reg*vec3(1.11,1.01,.91),.56);
 vec3 fan=mix(shingle*vec3(1.10,.98,.81),reg*vec3(.80,.89,1.02),.32);
 // Deposited sand is interrupted by coarse deflation pavement. The
 // photographed coarse scan shears its edge rather than random pixel grit.
 float pebbly=landCover(.36*(1.-mass)+.23*(1.-hummock)+.23*landPatch+.18*tuft+.20*wash+.24*(pebble-.425),.47,.70,aa);
 earth=mix(earth,sand,dune*(.91-.25*canyonShare));
 vec3 lag=mix(reg*vec3(1.05,.96,.84),shingle*vec3(1.16,1.00,.79),.62);
 earth=mix(earth,lag,pebbly*(.39+.36*wash));
 earth=mix(earth,fan,clamp(.79*wash+.39*stony*(1.-dune),0.,.91));
 // Non-periodic dipping beds are revealed only on outcrops; otherwise
 // they would look like painted zebra stripes across the flat desert.
 float bed=worldNoise(vec2(P.z*.139+dot(q,vec2(.0009,-.0013))+1.55*hummock,wind.x*.005+mass));
 float iron=landCover(.46*mass+.30*landPatch+.24*bed,.42,.66,aa);
 vec3 beds=mix(vec3(.710,.515,.355),vec3(.463,.265,.167),iron)*(.86+.36*(mineral-.36)+.16*bed);
 float escarp=clamp(.80*steep+.48*stony+.18*hummock-.21,0.,.94);
 earth=mix(earth,beds,canyonShare*(.16+.83*escarp));
 // Wind ripplelets appear only in deposited tongues. Filter unresolved
 // wave cycles by pixel footprint and break them in stone deposits.
 float wavePhase=wind.y*.91+1.29*worldNoise(wind*vec2(.10,.19)+phase)+wind.x*.035+rip*1.37;
 float ridgelet=.5-.5*cos(6.283185*wavePhase);
 float rippleCover=(1.-smoothstep(.10,.42,fwidth(wavePhase)))*dune*(1.-pebbly)*(.27+.54*landPatch);
 float sandRelief=(ridgelet*ridgelet-.375)*rippleCover;
 earth*=1.+.61*(regL-.47)+nearDetail*(1.02*(sandG-.50)+.55*(pebble-.425)+.055*sandRelief);
 earth*=.93+.095*mass+.065*landPatch;
 height+=arid*sandRelief*.018;
 vec3 rockG=worldScan(landCross*q*.32+phase,3);
 float hardSurface=clamp(.12+.55*wash+.39*stony+.27*escarp-.34*dune,0.,.92);
 vec2 sandSl=transpose(landTurn)*landTangentSlope(sandPack);
 vec2 pebbleSl=transpose(landCross)*landTangentSlope(rockG);
 microSlope+=arid*mix(sandSl*.63,pebbleSl*.91,hardSurface);
 earth*=1.+.47*(rockG.g-.50)*hardSurface*nearDetail;
 rough+=arid*clamp(.869+.058*dune-.125*hardSurface-.12*(rockG.g-.50),.66,.96);
 seal+=arid*clamp(.15+.57*hardSurface+.15*wash,.13,.91);
 cavity+=arid*(.89+.16*mix(sandG,rockG.g,hardSurface));
 col+=arid*earth;
 height+=arid*((sandG-.50)*(.038+.018*dune)+(pebble-.43)*(.030+.078*wash)+(regL-.47)*.055+(rip-.5)*dune*.016);
}
if(snow>.00001||alpine>.00001){
 // Vargåsen 03 scan uses 0.282 cycles/m, 0.94 diagonal, not coloured
 // procedural speckles. Only the disturbed/exposed facets use its dark rock.
 vec3 blanket=worldScan(q*.282+phase*.43,5),bits=worldScan(diagonal*.94+phase,5);
 float snowL=landLuma(blanket),crystal=landLuma(bits);
 vec2 wind=landCross*(q+warp*73.);
 float lee=worldNoise(wind*vec2(.014,.053)+vec2(23.3,-14.6));
 float flute=worldNoise(wind*vec2(.054,.247)+vec2(1.1*landPatch,.72*hummock));
 flute=mix(flute,.5,smoothstep(.64,3.2,span));
 float exposed=landCover(.30*steep+.27*stony+.21*mass+.12*landPatch+.24*facing+.23*(1.-lee),.47,.69,aa);
 float windward=landCover(.28*mass+.24*landPatch+.28*(1.-lee)+.20*flute+.22*facing,.40,.68,aa);
 float settle=landCover(.51*lee+.28*hummock+.21*landPatch-.23*facing-.15*steep,.42,.68,aa);
 vec3 powder=mix(vec3(.682,.757,.829),vec3(.926,.956,.985),clamp(.42+.64*(snowL-.61)+.49*settle+.13*(flute-.5),0.,1.));
 vec3 crust=mix(vec3(.555,.651,.737),vec3(.792,.863,.910),clamp(.42+1.13*(snowL-.61)+.36*flute,0.,1.));
 vec3 winter=mix(powder,crust,windward*(.91-.49*settle));
 // Hard blue-grey pockets occupy wind-scoured compact crust only.
 float hard=windward*(1.-settle)*landCover(.53*hummock+.47*landPatch,.58,.76,aa);
 winter=mix(winter,vec3(.527,.649,.715)*(.91+.25*crystal),hard*.54);
 float brokenShelf=landCover(.48*stony+.25*steep+.15*tuft+.12*(1.-lee)+.21*facing,.43,.70,aa);
 float darkStone=1.-smoothstep(.36,.63,snowL+.07*(crystal-.60));
 float rock=clamp(exposed*(.37+.69*darkStone)+brokenShelf*darkStone*.46+.16*windward*darkStone,0.,.93);
 winter=mix(winter,mix(stone*vec3(.88,.932,1.01),shingle*vec3(.88,.93,1.02),.27),rock);
 winter*=.946+.078*settle+.037*(lee-.5);
 winter*=1.+nearDetail*(.39*(crystal-.605)+.24*(snowL-.605)+.064*(flute-.50)*(1.-hard));
 // Increasingly patchy snow in alpine cols. Thresholds are shared across
 // tile and biome borders; no mountain-wide colour swap at the snowline.
 float highSnow=alpine*landCover(.50*lee+.26*hummock+.24*landPatch+.07*clamp((P.z-720.)/180.,-1.,1.)-.25*steep,.57,.74,aa)*.67;
 col=mix(col,max(temperate+arid,.00001)*winter,highSnow/max(.0001,temperate+arid));
 // Packed snow 04 includes the source’s oriented channels; remove its
 // non-neutral average. Use this compacted detail in wind-scoured pockets
 // rather than putting the scan’s parallel vehicle ruts on fresh powder.
 vec3 snowPack=worldScan(landCross*q*.74+phase,4);
 vec2 snowNormal=clamp((snowPack.rb-vec2(.588,.600))*2.,vec2(-.50),vec2(.50));
 microSlope+=snow*(transpose(landCross)*snowNormal)*(.12+.39*hard+.16*windward);
 winter*=1.+(snowPack.g-.503)*(.10+.15*windward)*nearDetail;
 rough+=snow*clamp(.886-.16*windward-.37*hard-.065*rock,.32,.93);
 seal+=snow*clamp(.24+.52*hard+.30*rock,.20,.97);
 cavity+=snow*(.94+.085*snowPack.g);
 col+=snow*winter;
 height+=snow*((crystal-.61)*.029+(snowL-.61)*.031+(mineral-.40)*rock*.053+(flute-.50)*.035);
}
c=clamp(col,vec3(.022),vec3(.992));
landRoughness=clamp(rough,.31,.95);landCavity=clamp(cavity,.73,1.);landSeal=clamp(seal,.1,.96);
if(passKind==0&&nearDetail>.004){
 n=worldRelief(n,P,height,nearDetail*.77);
 n=landNormal(n,microSlope,nearDetail);
}
