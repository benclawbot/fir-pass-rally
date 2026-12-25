 // ROAD_SEAM_BRIDGE_V63: ordinary through-nodes have no apron. Keep both
 // ORIGINAL source ribbons and bridge their real end cross-sections. A wider
 // arm can sit lower at its corners even when the centre/tangents match.
 // A short overlap slopes the join: no hidden gap, vertical face or new route.
 for(const node of seamNodeTilesV63(world).get(tileKey(ix,iz))||[]){
  const arm=(id)=>{const e=world.edges[id],first=e.a===node.id,pts=e.points,base=first?pts[0]:pts[pts.length-1],
   next=first?pts[1]:pts[pts.length-2],next2=first?pts[2]||next:pts[pts.length-3]||next,
   ux=next.x-base.x,uz=next.z-base.z,len=Math.hypot(ux,uz)||1,d=Math.min(.83,len*.40),
   dx=ux/len,dz=uz/len,t=d/len,n0=[-dz,dx],span=Math.hypot(next2.x-base.x,next2.z-base.z)||len,
   n1=[-(next2.z-base.z)/span,(next2.x-base.x)/span],w=e.width*.5,
   station=first?d:e.length-d,wm=normalizeWeights(world.roadTransition?.(e,station)?.weights,e.surface);
   return {e,first,base,next,d,t,dx,dz,n0,n1,w,wm,station};},
   A=arm(node.links[0]),B=arm(node.links[1]),flip=A.n0[0]*B.n0[0]+A.n0[1]*B.n0[1]>=0?1:-1;
  if(A.dx*B.dx+A.dz*B.dz>-.90)continue; // acute/degenerate turns already use real aprons
  const at=(a,frac,shoulder,side,flip)=>{const offset=(a.w*frac+shoulder)*side*flip,l=Math.abs(offset),t=a.t,q=a.base,p=a.next,sgn=offset<0?-1:1;
   // Match the physical endpoints of the ACTUAL triangles. For the drivable
   // halves the GPU interpolates centre-to-edge (not re-queried point height).
   const section=(s,n)=>{const v=(off)=>{const k=clamp((Math.abs(off)-a.w)/SHOULDER,0,1);return driveHeight(world,s.x+n[0]*off,s.z+n[1]*off)+lerp(.020,.014,k);};
    if(l<=a.w+.000001)return lerp(v(0),v(sgn*a.w),clamp(l/a.w,0,1));
    const k=clamp((l-a.w)/(SHOULDER/6),0,6),low=Math.floor(k),high=Math.min(6,low+1);return lerp(v(sgn*(a.w+low*SHOULDER/6)),v(sgn*(a.w+high*SHOULDER/6)),k-low);};
   return [lerp(q.x+a.n0[0]*offset,p.x+a.n1[0]*offset,t),lerp(q.z+a.n0[1]*offset,p.z+a.n1[1]*offset,t),lerp(section(q,a.n0),section(p,a.n1),t)-.006];};
  const tag=roadTag[A.e.width>=B.e.width?A.e.surface:B.e.surface]||50,cl=world.biomeMix(node.x,node.z),cold=cl.snow||0,arid=(cl.desert||0)+(cl.canyon||0);
  for(const side of [-1,1]){
   let prev=[0,0];
   for(const end of [[.50,0],[1,0],...[1,2,3,4,5,6].map(i=>[1,i*SHOULDER/6])]){
    const verge=end[1]>0,ts=verge?(tag===55||tag===56?58:57):tag,
     loA=at(A,...prev,side,1),hiA=at(A,...end,side,1),loB=at(B,...prev,side,flip),hiB=at(B,...end,side,flip),
     pts=[loA,loB,hiB,hiA],uv=[[side*(prev[0]+prev[1]/A.w),0],[side*(prev[0]+prev[1]/B.w),A.d+B.d],[side*(end[0]+end[1]/B.w),A.d+B.d],[side*(end[0]+end[1]/A.w),0]],
     cols=verge?[[A.w,arid,cold],[B.w,arid,cold],[B.w,arid,cold],[A.w,arid,cold]]:[[-A.w,0,0],[-B.w,0,0],[-B.w,0,0],[-A.w,0,0]],
     weights=[A.wm,B.wm,B.wm,A.wm];
    if(normal(pts[0],pts[1],pts[2])[2]<0){pts.reverse();uv.reverse();cols.reverse();weights.reverse();}
    quad(out,pts,cols,uv,ts,pts.map(p=>lattice(world,p[0],p[1],COARSE)+.25-p[2]));for(const wt of weights)out.transition.push(...wt);prev=end;
   }
  }
 }
