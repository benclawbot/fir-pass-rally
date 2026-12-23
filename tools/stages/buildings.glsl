   }else if(tag==22||tag==27){
    // Painted timber boards, antialiased seams and wood grain.
    float width=tag==27?.16:.188;vec2 q=vec2(uv.x/width,uv.y);
    float id=floor(q.x),ed=min(fract(q.x),1.-fract(q.x)),aa=max(.004,fwidth(q.x)*.45);
    float seam=1.-smoothstep(max(0.,.022-aa),.055+aa,ed);
    float lip=(1.-smoothstep(.04,.16,fract(q.x)))*.11*(1.-seam);
    float grain=texture(bark,vec2(uv.x*2.6,uv.y*.21)+vec2(id*.071,.13)).r;
    float weather=texture(grit,uv*vec2(.91,.46)).g;
    float shift=.86+.26*fract(sin(id*127.21)*43758.54);
    c=C*shift*(.76+.39*grain+.20*weather)*(1.-.39*seam+lip);
    c*=.82+.18*abs(n.z)+.15*n.x;
    if(tag==27&&uv.x>10.)c=C*(.75+.18*weather+.31*texture(bark,uv.yx*vec2(1.251,.17)).r);
    else if(tag==27)c*=.88+.12*smoothstep(.15,.35,abs(uv.y-.82));
   }else if(tag==23||tag==28){
    // Staggered masonry with mortar, beveled faces, flecked stone and stains.
    vec2 q=uv/vec2(tag==28?.37:.43,tag==28?.235:.26);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 id=floor(q),f=fract(q);
    float rand=fract(sin(dot(id,vec2(44.73,91.19)))*43758.54);
    vec2 edge=min(f,1.-f);
    float mortar=1.-smoothstep(.035,.078+max(fwidth(q.x),fwidth(q.y))*.36,min(edge.x,edge.y));
    float bevel=.8+.2*smoothstep(.035,.15,min(edge.x,edge.y));
    vec3 gritTex=texture(grit,uv*1.92+vec2(rand,.12)).rgb;vec3 stain=texture(soil,uv*.72).rgb;
    vec3 stone=C*(.72+.44*rand+.30*gritTex.r+.20*stain.g)*bevel;
    vec3 mortarColor=mix(C,vec3(.57,.54,.47),.54)*(.74+.17*gritTex.g);
    c=mix(stone,mortarColor,mortar);c*=.89+.17*abs(n.z)+.12*n.x;
    c*=1.-.14*smoothstep(.5,.79,stain.b)*(1.-smoothstep(.25,1.5,uv.y));
   }else if(tag==24){
    // Overlapping tile/slate courses with staggered joints and weathering.
    vec2 q=uv/vec2(.33,.265);q.x+=.5*mod(floor(q.y),2.);
    vec2 fr=fract(q),id=floor(q);float rnd=fract(sin(dot(id,vec2(37.12,93.07)))*43758.54);
    float cross=(1.-smoothstep(.018,.065+fwidth(q.x)*.35,min(fr.x,1.-fr.x)));
    float course=(1.-smoothstep(.025,.092+fwidth(q.y)*.35,fr.y));
    float curved=.89+.18*sin(fr.x*3.14159);
    float grain=texture(grit,uv*.89+vec2(rnd,.15)).r;
    c=C*(.72+.33*rnd+.33*grain)*curved*(1.-.33*max(cross,course))*(.85+.21*abs(n.z)+.10*n.x);
   }else if(tag==25){
    // Directional glass reflection, plus real geometry panes and trim.
    vec3 refl=tourLandscape(reflect(normalize(ray),normalize(n)));
    float streak=texture(grit,uv*vec2(1.1,.27)).r;
    float pane=smoothstep(.15,.82,fract(uv.y*.9));
    c=mix(C*.72,refl,.28+.30*pane)*(.93+.14*streak);
   }else if(tag==26){
    float grain=texture(bark,uv*vec2(.6,.23)).r;c=C*(.83+.27*grain)*(.93+.12*abs(n.z)+.10*n.x);
