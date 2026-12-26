// Road and land share world-space UVs across tile and LOD boundaries.
if(tag==2){
 vec2 q=P.xy;
 float mask=texture(grit,q*.0026).g;
 float mottling=texture(grit,landTurn*q*.018).r;
 float stone=smoothstep(.11,.44,1.-abs(n.z)+uv.x*.16+.21*(mask-.5));
 vec3 meadow=worldScan(q*.098,6);
 vec3 dry=worldScan(landTurn*q*.23,8);
 vec3 cliff=worldScan(q*.135+P.z*vec2(.088,.041),9);
 float grass=clamp(.22+meadow.g*.68+.51*(mask-.5)+.28*(mottling-.5),0.,1.);
 vec3 green=mix(vec3(.19,.255,.105),vec3(.61,.60,.28),grass);
 green*=mix(.91,1.12,meadow.g)*(1.-.31*C.b);
 float soilBand=smoothstep(.52,.79,mask*.56+.44*mottling);
 vec3 earth=mix(green,dry*vec3(.94,.97,.88),max(soilBand*.68,C.g));
 c=mix(earth,cliff*(.91+.31*mottling),stone);
 float snow=clamp(max(C.r,-uv.y)+worldSnow.x*.83,0.,1.);
 c=mix(c,vec3(.82,.875,.93)*(.79+.34*mottling),snow*(1.-.65*stone));
 if(worldRoadA.w<.5)c=mix(c,dry*.85,clamp(worldRoadA.y,0.,1.));
}else if(tag>=50&&tag<=58){
 vec2 q=P.xy;
 float asphalt=clamp(worldRoadA.x+worldRoadA.y,0.,1.);
 float snow=clamp(worldRoadB.y+worldRoadB.z+worldSnow.x*.54,0.,1.);
 float scale=max(3.,abs(C.r)),across=uv.x*scale,aa=max(.012,fwidth(across));
 float chip=worldScan(q*.53,1).g;
 float asphaltGrain=worldScan(landTurn*q*.34,0).g;
 float aggregate=worldScan(q*1.81,15).g;
 float grain=mix(chip,asphaltGrain,asphalt);
 float wearMask=texture(grit,q*.021).g;
 float wheel=abs(abs(across)-scale*.5+.065*(wearMask-.5));
 float rut=(1.-smoothstep(.14,.68+aa,wheel))*step(0.,C.r);
 vec3 gravel=vec3(.585,.495,.37)*worldRoadA.z+vec3(.52,.345,.236)*worldRoadA.w+vec3(.72,.55,.33)*worldRoadB.x;
 vec3 pavement=vec3(.276,.287,.299)*worldRoadA.x+vec3(.216,.23,.24)*worldRoadA.y;
 c=mix(gravel+pavement,vec3(.80,.86,.92),snow);
 c*=1.035+.84*(grain-.5)+.52*(aggregate-.5)+.28*(wearMask-.5)-mix(.15,.08,asphalt)*rut*(.65+.60*wearMask);
 float wander=.095*sin(uv.y*.078)+.11*(chip-.5); float tyre=abs(abs(across+wander)-.49*scale); c*=1.-(1.-smoothstep(.04,.18+aa,tyre))*.086*step(0.,C.r); if(tag>=57){
   float outer=smoothstep(.0,3.38,abs(across)-scale+.4*(wearMask-.5));
   c=mix(c,mix(mix(vec3(.37,.435,.178),vec3(.59,.45,.29),C.g),vec3(.81,.87,.91),C.b)*(.69+.62*chip),outer);
 }else{
   float dash=smoothstep(.16,.25,fract(uv.y/11.5))*(1.-smoothstep(.70,.78,fract(uv.y/11.5)));
   float line=max(dash*(1.-smoothstep(.044,.067+aa,abs(across))),1.-smoothstep(.035,.062+aa,abs(abs(across)-scale+.25)));
   c=mix(c,vec3(.89,.86,.77)*(.81+.31*aggregate),asphalt*line*clamp(C.b,0.,1.)/(1.+aa*2.));
 }
}
if(tag==2||(tag>=50&&tag<=58)){
 if(n.z<0.)n=-n;
 vec3 sunUv=solarCoord(P,n);
 float edge=solarEdge(sunUv);
 float lit=edge>=.488?1.:mix(texture(sunDepth,sunUv),1.,solarFade(edge));
 float car=passKind==0&&d<12.?rwCarGroundVisibility(P):1.;
 float key=max(0.,dot(n,sunlight))/max(.57,sunlight.z);
 vec3 light=ambientLight*(.83+.17*lit)+keyLight*min(1.54,key)*lit*car;
 if(worldWeather.w>0.)light+=headlamps(P)*max(.18,n.z);
 c*=1.-.24*worldSky.y;
 c*=sqrt(max(vec3(.0),light));
 if(tag>=50){float glint=max(0.,dot(reflect(ray/max(.01,d),n),sunlight));glint*=glint;glint*=glint;glint*=glint;c+=keyLight*lit*car*glint*glint*(.019+.13*clamp(worldRoadA.x+worldRoadA.y+worldSky.y,0.,1.));}
 if(tag>=50&&worldSky.y>.01)c=mix(c,worldAir.rgb*.78,worldSky.y*.38*pow(1.-abs(dot(n,ray/max(.01,d))),4.));
 if(passKind==0&&d<12.)c=footprint(c,P,lit);
 float haze=1.-exp(-d*(.000095+worldRad.x*.000135+.00215*worldWeather.y+.0026*worldWeather.z+.022*worldSky.z+.000000041*d));
 c=sqrt(mix(c*c,air*air,haze*.62));
 if(rwTornado.w>.001||rwHaboob.w>.001)c=extremeAtmosphere(c,eye.xyz,normalize(ray),d);
 pixel=vec4(c,passKind==1?d/(d+6.):1.);
 return;
}



