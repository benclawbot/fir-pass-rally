   }else if(tag==22||tag==27){
    // Physical timber panel UVs (metres) and scanned weathered painted wood.
    vec2 q=vec2(uv.x*.58,uv.y*.58);
    vec3 sampleWood=houseDetail(q,0);
    float weather=texture(grit,uv*vec2(1.04,.39)+P.xy*.051).g;
    float waterline=texture(grit,uv*vec2(5.7,.29)+P.xy*.014).r;
    float boardId=floor(uv.x/(tag==27?.16:.188));
    float board=.95+.11*fract(sin(boardId*127.21+floor(P.x*.12))*43758.54);
    // Fine seams and grain are already part of the real scan. Grime follows
    // gravity; fibre exposure remains restricted to weathered worn flecks.
    c=C*board*(.66+.68*sampleWood.g)*(.93+.15*weather);
    float chip=smoothstep(.66,.82,weather)*smoothstep(.16,.31,.5-sampleWood.g);
    c=mix(c,vec3(.36,.285,.195)*(.72+.55*sampleWood.g),chip*(tag==27?.25:.32));
    float run=smoothstep(.56,.82,waterline)*(1.-smoothstep(.46,3.1,uv.y));
    c*=1.-.20*run*(.39+.61*houseWetness);
    float moss=houseMoss(uv,P,n,sampleWood.g,.45);
    c=mix(c,vec3(.23,.255,.092)*(.68+.54*sampleWood.g),moss*.48);
    n=houseRelief(n,P,q,sampleWood,.25);
   }else if(tag==23||tag==28){
    // Real rough fieldstone and mortar with subdued, irregular moss in joints.
    vec2 q=uv*vec2(.61,.61);
    // POLYHAVEN_MASONRY_V63: true aged fieldstone, with mortar/AO,
    // surface pigment still comes from the authored regional building.
    vec4 phMasonry=houseDetail4(q*.82,tag==28?7:8);
    vec3 oldStone=houseDetail(q,1),tile=mix(oldStone,phMasonry.rgb,.73);
    tile.g=clamp(.5+(oldStone.g-.5)*.69+(phMasonry.g-.5)*.94,.04,.96);
    phMaterialRoughness=phMasonry.a;phMaterialWeight=.61;
    float weather=texture(grit,uv*.52+P.xy*.032).r;
    c=C*(.57+.89*tile.g)*(.84+.24*weather);
    float moss=houseMoss(uv,P,n,tile.g,tag==28?1.:.70);
    c=mix(c,vec3(.228,.268,.100)*(.62+.78*tile.g),moss*(tag==28?.76:.52));
    n=houseRelief(n,P,q,tile,.35);
   }else if(tag==24||tag==47){
    // Regional roof slate / terracotta, weathered and chipped (real scan).
    // The exported roof and eaves are geometry; the material adds fine relief.
    int which=tag==47||houseSlate?3:2;
    vec2 q=uv*(which==3?.70:.61);
    vec3 scan=houseDetail(q,which);
    float grain=texture(grit,uv*.43+P.xy*.035).r;
    float patina=smoothstep(.46,.78,grain)*smoothstep(.18,.55,1.-scan.g);
    c=C*(.59+.83*scan.g)*(.86+.24*grain);
    c=mix(c,c*vec3(.79,.86,.68),patina*(.19+.45*houseWetness));
    float moss=houseMoss(uv,P,n,scan.g,.58);
    c=mix(c,vec3(.22,.25,.098)*(.65+.55*scan.g),moss*.37);
    n=houseRelief(n,P,q,scan,.31);
   }else if(tag==46){
    // Standing-seam / painted galvanized metal roofing, not the guardrail tag.
    vec2 q=uv*vec2(.52,.50);
    vec3 metal=houseDetail(q,5);
    float grime=texture(grit,vec2(uv.x*1.5,uv.y*.27)+P.xy*.013).g;
    c=C*(.73+.55*metal.g)*(.85+.22*grime);
    float rust=smoothstep(.57,.81,grime)*smoothstep(.17,.45,.51-metal.g);
    c=mix(c,vec3(.285,.218,.146)*(.80+.45*metal.g),rust*.35);
    n=houseRelief(n,P,q,metal,.19);
    float glint=.055+.15*pow(1.-abs(dot(normalize(ray),n)),4.);
    vec3 reflected=tourLandscape(reflect(normalize(ray),n));
    c=mix(c,reflected,glint);
   }else if(tag==25){
    // Genuine recessed panes: Fresnel reflection, finer grime at the sill,
    // mostly dark glass at normal incidence rather than pasted sky mirror.
    float angle=1.-abs(dot(normalize(ray),normalize(n)));
    vec3 refl=tourLandscape(reflect(normalize(ray),normalize(n)));
    float streak=texture(grit,uv*vec2(2.8,.39)+P.xy*.03).r;
    float fog=smoothstep(.47,.77,streak)*(1.-smoothstep(.0,1.35,uv.y));
    c=mix(C*.70,refl,.14+.53*pow(angle,3.0))*(.90+.15*streak);
    c=mix(c,vec3(.35,.36,.32),fog*.08);
   }else if(tag==26){
    // Timber trim and joinery preserve their light accent colours but have
    // worn fibres and slight dirt at edges; no flat plastic-white.
    vec2 q=uv*vec2(1.12,.84);
    vec3 sampleWood=houseDetail(q,0);
    float grain=texture(grit,uv*.63+P.xy*.025).r;
    c=C*(.78+.42*sampleWood.g)*(.92+.14*grain);
    n=houseRelief(n,P,q,sampleWood,.14);
