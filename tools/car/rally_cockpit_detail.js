// V57 continuous molded dashboard with physically recessed instruments,
// reusing the tested steering mount, plate, display tags, gloves and geometry.
function rallyReferenceCabin(mesh,baseVertices,profile,mount){
 const vertices=[],ix=[],V=mesh.vertices||baseVertices;
 const add=(p,n,col,tag)=>{let i=vertices.length/16;vertices.push(...p,...n,p[0]*2+p[1]*.6,p[2]*2+p[1]*.3,...col,tag,0,0,.91,.94);return i};
 const norm=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const quad=(p,col,tag=12)=>{const n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),k=vertices.length/16;p.forEach(q=>add(q,n,col,tag));ix.push(k,k+1,k+2,k,k+2,k+3)};
 const box=(x,y,z,w,d,h,col,tag=12)=>{
  const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(a=>[x+a[0]*w/2,y+a[1]*d/2,z+a[2]*h/2]);
  for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])quad(f.map(j=>p[j]),col,tag);
 };
 // Chamfered shell with actual perimeter surfaces and recessed profile.
 const shell=(x,y,z,w,d,h,col,tag=12,bevel=.009)=>{
  const r=Math.min(bevel,w*.22,h*.22),b=Math.min(r,d*.22);
  const ring=(Y,sh)=>{const W=w/2-sh,H=h/2-sh,R=Math.min(r,W*.8,H*.8);return [[-W+R,-H],[W-R,-H],[W,-H+R],[W,H-R],[W-R,H],[-W+R,H],[-W,H-R],[-W,-H+R]].map(([u,v])=>[x+u,Y,z+v])};
  const rows=[ring(y-d/2,b),ring(y-d/2+b,0),ring(y+d/2-b,0),ring(y+d/2,b)];
  for(let j=0;j<3;j++)for(let k=0;k<8;k++)quad([rows[j][k],rows[j+1][k],rows[j+1][(k+1)%8],rows[j][(k+1)%8]],col,tag);
  for(let k=1;k<7;k++){const a=rows[0],b=rows[3];for(const p of [[a[0],a[k],a[k+1]],[b[0],b[k+1],b[k]]]){const n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),i=vertices.length/16;p.forEach(q=>add(q,n,col,tag));ix.push(i,i+1,i+2)}}
 };
 const tube=(a,b,r,col,tag=11,N=12)=>{
  const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1])),v=cross(d,u);
  const normals=Array.from({length:N},(_,k)=>u.map((x,j)=>x*Math.cos(k*2*Math.PI/N)+v[j]*Math.sin(k*2*Math.PI/N)));
  const ring=(p,n)=>p.map((x,j)=>x+r*n[j]);
  const k=vertices.length/16;
  for(const point of [a,b])normals.forEach(n=>add(ring(point,n),n,col,tag));
  for(let j=0;j<N;j++){const n=(j+1)%N;ix.push(k+j,k+n,k+N+n,k+j,k+N+n,k+N+j)}
  for(const [p,dir] of [[a,-1],[b,1]]){
   const n=d.map(x=>x*dir),c=add(p,n,col,tag),f=vertices.length/16;
   normals.forEach(x=>add(ring(p,x),n,col,tag));
   for(let j=0;j<N;j++){const k=f+j,l=f+(j+1)%N;ix.push(c,dir===1?k:l,dir===1?l:k)}
  }
 };
 const carbon=[.21,.22,.238],rubber=[.075,.083,.093],steel=[.62,.63,.65],black=[.03,.033,.035],paint=[.26,.28,.30],white=[.85,.84,.80],red=[.80,.035,.026];
 const rhd=profile==="works", sign=rhd?-1:1, driver=-.518+cabinRigOffsets[profile][0], middle=-.13;
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const bell=(u,r)=>smooth(1-Math.abs(u)/r);
 const panelX=u=>middle+sign*u;
 // One complete static dashboard surface, with curved hood, instrument pocket,
 // recessed passenger shelf and a rolled lower edge. No floating appliqué shroud.
 const lo=-1.00,hi=.725;
 const crossSection=x=>{
  const d=Math.abs(x-driver),h=.142*bell(d,.27),s=bell((x-panelX(.46)),.39),b=.016*Math.pow(Math.abs((x-middle)/.85),2),
   c=bell(d,.235),q=smooth((d-.16)/.16)*s;
  const m=smooth(1-Math.abs(x-panelX(.026))/.155);return [[1.643,-.348],[1.595,-.326],[1.48,-.311+h*.13-b],[1.365,-.307+h*.5-b],
   [1.245,-.306+h-b],[1.159,-.316+h-b],[1.123,-.333+h*.95-b],[1.113,-.355+h*.84-b],
   [1.142+.104*c+.082*q,-.380+h*.74-b],[1.155+.092*c+.108*q,-.406+h*.44-b],
   [1.154+.077*c+.117*q,-.445+h*.18-b],[1.127+.052*c+.080*q,-.475+h*.06-b],
   [1.102+.043*c,-.493-b],[1.098+.032*c,-.539-b],[1.096+.018*c,-.624-b],
   [1.131,-.692-b],[1.17,-.721-b],[1.49,-.738],[1.643,-.674],[1.643,-.348]].map(([y,z],k)=>[x,k>=8&&k<=15?y*(1-.8*m)+1.122*.8*m:y,z+(k>=2&&k<=16?(.104*(1-.90*c)*smooth((k-1)/3)*smooth((17-k)/3)) :0)]);
 };
 const N=80,rows=Array.from({length:N+1},(_,j)=>crossSection(lo+(hi-lo)*j/N)),L=rows[0].length-1,start=vertices.length/16;
 const col=profile==="a3"?[.27,.286,.306]:profile==="gr"?[.235,.25,.27]:profile==="works"?[.25,.263,.275]:[.244,.26,.278];
 for(let j=0;j<=N;j++)for(let k=0;k<L;k++){
  const a=rows[Math.max(0,j-1)][k],b=rows[Math.min(N,j+1)][k],f=rows[j][(k+1)%L],g=rows[j][(k+L-1)%L];
  add(rows[j][k],norm(cross(sub(f,g),sub(b,a))),col,13);
 }
 for(let j=0;j<N;j++)for(let k=0;k<L;k++){
  const a=start+j*L+k,b=start+(j+1)*L+k,c=start+j*L+(k+1)%L,d=start+(j+1)*L+(k+1)%L;
  ix.push(a,c,b,c,d,b);
 }
 // Sealed dash ends close behind real door trims; material finish continuous.
 // Fan uses a point inside the profile rather than a giant overlapping face.
 for(const jj of [0,N]){
  const rr=rows[jj],p=[rr[0][0],1.39,-.51],n=[jj===0?-1:1,0,0],a=add(p,n,col,13);
  for(let k=0;k<L;k++){let i=add(rr[k],n,col,13),j=add(rr[(k+1)%L],n,col,13);ix.push(a,jj===0?j:i,jj===0?i:j)}
 }
 const screw=(x,y,z,r=.0047)=>{tube([x,y+.001,z],[x,y-.003,z],r,steel,11,12);box(x,y-.0035,z,r*1.10,.001,r*.22,black,12)};
 const panel=(x,y,z,w,h,r=.012)=>{
  // 12 mm metal plate sits in molded face; face is flush with dash. Inlaid
  // twill is a distinct surface layer with independently beveled edges.
  shell(x,y+.003,z,w+.008,.015,h+.008,paint,15,r);
  shell(x,y-.006,z,w,.005,h,carbon,17,r*.7);
  const fy=y-.009;
  for(const dx of [-w*.465,w*.465])for(const dz of [-h*.423,h*.423])screw(x+dx,fy,z+dz);
  return fy;
 };
 const toggle=(x,y,z,state=0)=>{
  tube([x,y+.004,z],[x,y-.002,z],.0078,steel,11,14);
  tube([x,y-.003,z],[x,y-.016,z+(state?.007:-.007)],.0034,steel,11,12);
  tube([x,y-.016,z+(state?.007:-.007)],[x,y-.019,z+(state?.008:-.008)],.0043,steel,11,8);
  box(x,y-.002,z+.017,.012,.001,.002,white,5);
 };
 const fuse=(x,y,z,c)=>{
  shell(x,y+.001,z,.025,.012,.019,black,12,.004);
  shell(x,y-.005,z,.020,.009,.014,c,1,.002);
  box(x,y-.010,z,.011,.001,.002,[.5,.53,.56],5);
 };
 const dial=(x,y,z,r,angle)=>{
  tube([x,y+.005,z],[x,y-.010,z],r,steel,11,32);
  tube([x,y-.011,z],[x,y-.012,z],r*.86,black,12,32);
  for(let j=0;j<11;j++){const a=-2.35+j*.47;let sn=Math.sin(a),cs=Math.cos(a);tube([x+r*.65*sn,y-.013,z+r*.65*cs],[x+r*.80*sn,y-.013,z+r*.80*cs],.0008,white,5,6)}
  tube([x,y-.014,z],[x+Math.sin(angle)*r*.68,y-.014,z+Math.cos(angle)*r*.68],.0018,red,5,8);
  tube([x,y-.013,z],[x,y-.017,z],r*.13,steel,11,12);
 };
 // Keep the passenger plate on the *lower* molded fascia; shelf remains visibly
 // recessed above it. Reference has no pair of sticking-out round air vents.
 const px=panelX(.40),pz=-.452,py=panel(px,1.093,pz,.54,.116);
 for(let j=0;j<12;j++){
  let x=px-.235+j*.0426;
  toggle(x,py,pz+.029,j%3===0);
  if(j===0||j===1||j===2){fuse(x,py,pz-.012,j===0?[.04,.57,.28]:j===1?[.035,.30,.74]:red);fuse(x,py,pz-.037,j===0?[.04,.40,.22]:j===1?[.08,.24,.49]:[.50,.055,.045])}
  else{
   shell(x,py-.001,pz-.023,.027,.014,.034,[.045,.052,.060],12,.002);
   box(x,py-.009,pz-.022,.018,.001,.005,[.37,.39,.41],5);
   if(j===4||j===5)tube([x,py,pz+.005],[x,py-.004,pz+.005],.0037,red,5,12);
  }
 }
 // Carbon centre panel, molded flush below dashboard lip. Two round gauges,
 // e-stop, main ignition and a mixed row of switches share one face.
 const mx=panelX(.026),upperY=panel(mx,1.108,-.353,.196,.102,.011),my=panel(mx,1.108,-.493,.196,.159,.014);
 dial(mx-.041,my,-.455,.029,-.84);dial(mx+.041,my,-.455,.029,1.06);
 dial(mx-sign*.047,upperY,-.349,.025,.55);
 tube([mx+sign*.053,upperY+.002,-.348],[mx+sign*.053,upperY-.013,-.348],.016,steel,11,24);
 tube([mx+sign*.053,upperY-.013,-.348],[mx+sign*.053,upperY-.020,-.348],.012,red,1,24);
 for(let j=0;j<4;j++){const x=mx-.052+j*.034;toggle(x,upperY,-.390,j%2)}
 for(let j=0;j<5;j++){const x=mx-.064+j*.032;toggle(x,my,-.530,j%2);if(j===0||j===3)tube([x,my,-.507],[x,my-.004,-.507],.003,red,5,12)}
 // Live rally stopwatch, located in the original auxiliary meter recess.
 const tx=panelX(.52),ty=1.184,tz=-.348;
 shell(tx,ty,tz,.166,.044,.060,black,12,.006);
 shell(tx,ty-.024,tz,.126,.007,.040,[.155,.24,.42],5,.004);
 // Six seven-segment digits and punctuation read MM:SS.hh. Segment tags
 // 60–101 are reserved for this clock; the cabin vertex shader illuminates
 // the correct bars from the same elapsed hundredths used by the race HUD.
 const seg=[[0,.010,.016,.0018],[-.008,.005,.0018,.009],[.008,.005,.0018,.009],[0,0,.016,.0018],[-.008,-.005,.0018,.009],[.008,-.005,.0018,.009],[0,-.010,.016,.0018]];
 for(const [digit,dx] of [-.047,-.030,-.009,.008,.030,.047].entries())for(let k=0;k<7;k++){
  const [a,b,w,h]=seg[k];box(tx+dx+a*.70,ty-.029,tz+b*.91,w*.70,.001,h*.91,[.70,.79,.99],60+digit*7+k);
 }
 for(const dz of [-.004,.004])box(tx-.0195,ty-.029,tz+dz,.0022,.001,.0022,[.70,.79,.99],5);
 box(tx+.019,ty-.029,tz-.009,.0022,.001,.0022,[.70,.79,.99],5);
 for(const side of [-1,1])for(const dz of [-.013,.013])box(tx+side*.072,ty-.026,tz+dz,.010,.004,.010,[.57,.60,.63],12);
 // Real-live digital instrument mesh becomes a flush part of the driver
 // binnacle: all original digit masks, LED tags and display animation retained.
 const fitted=profile==="works"?[.828,0,0]:cabinPodFit[profile],dst=V;
 const old=[-.553+fitted[0],1.255+fitted[1],-.273+fitted[2]];
 const target=[driver,1.177,-.295];
 for(const id of mount.pod){
  const i=id*16;dst[i]+=target[0]-old[0];dst[i+1]+=target[1]-old[1];dst[i+2]+=target[2]-old[2];
 }
 const ibc=[.065,.071,.083];
 shell(driver,target[1]+.041,target[2],.195,.086,.129,ibc,12,.025);
 // Steel instrument bezel side switch bank: subtle bright band rather than
 // a separate screen stand; matches the curved hood and connected fascia.
 const ix0=driver+sign*.125,iy=1.147,iz=-.347;
 for(let j=0;j<3;j++){toggle(ix0+sign*.023,iy,iz-.033*j,j%2);screw(driver-sign*.118,iy,iz-.026*j,.0033)}
 // Aluminum dash demister surrounds follow upper molded surface.
 for(const x of [panelX(.56),panelX(-.44)]){
  shell(x,1.446,-.245,.118,.066,.013,steel,11,.006);
  box(x,1.439,-.238,.092,.044,.006,black,12);
  for(let j=0;j<4;j++)box(x-.032+j*.021,1.439,-.234,.003,.038,.004,paint,12);
 }
 // Camera on the passenger A-pillar. Mount meets the painted pillar with a
 // short bent steel clamp; rubber housing faces windscreen, not the roof.
 const cx=rhd?-.745:.535,cy=1.177,cz=-.132;
 const mountSide=sign;
 tube([cx+mountSide*.135,cy+.128,cz-.155],[cx+mountSide*.038,cy+.020,cz-.036],.012,paint,16,16);
 tube([cx+mountSide*.038,cy+.020,cz-.036],[cx,cy,cz-.022],.009,steel,11,16);
 shell(cx,cy,cz,.084,.055,.055,rubber,12,.008);
 shell(cx,cy-.029,cz,.059,.006,.035,black,12,.004);
 tube([cx+sign*.026,cy-.032,cz+.012],[cx+sign*.026,cy-.034,cz+.012],.003,[.02,.25,.66],5,10);
 // Secondary amber timing box, with its own fixed pillar bracket and cover.
 const ax=cx+sign*.045,ay=cy-.095,az=cz-.116;
 tube([ax+sign*.083,ay+.15,az-.025],[ax,ay+.034,az-.011],.008,paint,16,16);
 shell(ax,ay,az,.089,.048,.069,[.79,.30,.048],15,.007);
 shell(ax,ay-.025,az+.004,.063,.004,.023,black,12,.004);
 for(const dx of [-.033,.033])screw(ax+dx,ay-.028,az-.022,.0028);
 for(let i=0;i<3;i++)box(ax-.021+i*.021,ay-.028,az+.026,.011,.002,.003,[.65,.56,.37],12);
 // Molded header trim follows the sloping roof, making the windshield
 // opening deliberately shallow. Width and end curves physically connect the
 // satin A-pillar triangle; no dark screen-space mask.
 const headerY=[.37,.56,.74,.91,1.053,1.163,1.188];
 const headerZ=[.327,.295,.257,.214,.157,.122,.140];
 const NX=40,hstart=vertices.length/16;
 const hdr=(j,k)=>{const x=-.94+1.66*j/NX,side=Math.pow(Math.abs((x+.11)/.83),3);
   const yy=headerY[k],zz=headerZ[k]+.069*side+.009*Math.cos((x+.13)*19)*Math.sin(k*Math.PI/6);return [x,yy,zz]};
 for(let j=0;j<=NX;j++)for(let k=0;k<headerY.length;k++){
   let a=hdr(Math.max(0,j-1),k),b=hdr(Math.min(NX,j+1),k),u=hdr(j,Math.max(0,k-1)),w=hdr(j,Math.min(headerY.length-1,k+1));
   add(hdr(j,k),norm(cross(sub(b,a),sub(w,u))).map(n=>-n),[.105,.116,.135],16);
 }
 for(let j=0;j<NX;j++)for(let k=0;k<headerY.length-1;k++){const i=hstart+j*headerY.length+k,ii=i+headerY.length;ix.push(i,ii,i+1,ii,ii+1,i+1)}
 // Stamped longitudinal roof ribs and seams, with a rounded light-catching
 // crown rather than an unlit featureless plane. All coordinates are roof-local.
 for(const rib of [-.73,-.49,-.20,.20,.45,.64]){
  const j=Math.round((rib+.94)/1.66*NX);
  for(let k=0;k<5;k++){const a=hdr(j,k),b=hdr(j,k+1);a[2]-=.004;b[2]-=.004;tube(a,b,.007,[.13,.145,.175],16,12)}
 }
 // Narrow glossy rolled edge encases the cross-car roof beam.
 for(let j=0;j<NX;j++)tube(hdr(j,5),hdr(j+1,5),.014,[.18,.20,.23],16,12);
 // Two recessed air outlets in a shallow molded pod, physically intersecting
 // the headliner at its upper surface instead of hanging from a bracket.
 const ox=-.13,oy=.85,oz=.196;
 shell(ox,oy+.036,oz+.018,.216,.13,.085,paint,15,.028);
 for(let side of [-1,1]){
  const x=ox+side*.054;
  tube([x,oy-.023,oz+.004],[x,oy-.032,oz+.004],.034,paint,15,32);
  tube([x,oy-.033,oz+.004],[x,oy-.035,oz+.004],.027,black,12,32);
  for(let j=-1;j<=1;j++)box(x,oy-.037,oz+.004+j*.010,.037,.004,.002,rubber,12);
 }
 tube([ox,oy+.05,oz-.021],[ox,oy+.080,oz-.055],.008,paint,16);
 tube([ox,oy+.080,oz-.052],[ox,oy+.080,oz-.065],.017,steel,11,24);
 // Tucked wiring at the recessed headliner.
 for(const x of [ox-.127,ox+.127]){
  const c=[[x,.72,.28],[x,.85,.248],[x,.94,.205],[x,.98,.190]];
  for(let j=0;j<3;j++)tube(c[j],c[j+1],.0049,rubber,12,12);
 }
 // A-pillars retain their original structure; slender satin tubes and gussets
 // make the tubular cage form readable. Do not cover windscreen or wiper.
 for(const x of [-.965,.697]){
  const side=x<0?-1:1;
  tube([x+side*.018,1.10,-.325],[x-side*.17,.91,.244],.021,paint,16,20);
  tube([x-side*.17,.91,.244],[x-side*.055,.30,.326],.021,paint,16,20);
  tube([x-side*.17,.91,.244],[x-side*.045,1.06,.11],.0125,paint,16,14);
  tube([x-side*.17,.91,.244],[x-side*.23,1.14,.126],.011,paint,16,14);
 }
 // Fixed geometry of the new dashboard replaces old dash, pedestal and flat
 // panels; source pillars, pedals, door trims and original rig indices remain.
 const reserved=new Set([...mount.shaft,...mount.receiver,...mount.pod]),baseCount=baseVertices.length/16;
 const staticKeep=[];
 for(let i=0;i<mesh.groups[0];i+=3){
  let ids=[mesh.indices[i],mesh.indices[i+1],mesh.indices[i+2]];
  if(ids.every(j=>reserved.has(j))){staticKeep.push(...ids);continue}
  let x=0,y=0,z=0,t=dst[ids[0]*16+11];for(const id of ids){x+=dst[id*16]/3;y+=dst[id*16+1]/3;z+=dst[id*16+2]/3}
  // Source door models stay intact. Dash slab, previous fabricated facias and
  // original front controls are fully enclosed/replaced, not layered.
  const dashTrim=y>.86&&y<1.575&&z<-.248&&z>-.775&&x>-.946&&x<.67;
  const overDashScreens=y>1.15&&y<1.36&&z>-.35&&z<-.16&&x>-.73&&x<.36&&ids.some(j=>j>=baseCount);
  if(t===13||dashTrim||overDashScreens)continue;
  staticKeep.push(...ids);
 }
 const staticAdded=ix.length;
 // Reuse the original rotating three-spoke wheel and its real leather rim;
 // a gold-anodized annular front hub with physical centre recess co-rotates
 // in the very same group as the steering spokes, never on the static dash.
 if(!rhd){
  // Broader three-spoke machined center plates fitted inside existing leather
  // hoop, in the original rotating local frame. No hand or rim vertices altered.
  const wheelPoint=(x,r,a)=>[-.518+x,1+a*Math.cos(.237)+r*Math.sin(.237),-.315-a*Math.sin(.237)+r*Math.cos(.237)];
  for(const theta of [Math.PI*.5,-Math.PI*.5,Math.PI]){
   const sn=Math.sin(theta),cs=Math.cos(theta),p=(r,w,e)=>wheelPoint(sn*r+cs*w,cs*r-sn*w,e);
   const outline=[[.018,-.030],[.115,-.022],[.141,-.012],[.141,.012],[.115,.022],[.018,.030]];
   const front=outline.map(([r,w])=>p(r,w,-.021)),back=outline.map(([r,w])=>p(r,w,-.009));
   for(let k=1;k<5;k++){const p=[front[0],front[k],front[k+1]],n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),j=vertices.length/16;p.forEach(v=>add(v,n,[.31,.33,.35],15));ix.push(j,j+1,j+2)}
   for(let k=0;k<6;k++){let j=(k+1)%6;quad([front[k],back[k],back[j],front[j]],[.24,.26,.285],15)}
   for(let k=1;k<5;k++){const p=[back[0],back[k+1],back[k]],n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),j=vertices.length/16;p.forEach(v=>add(v,n,[.21,.23,.25],15));ix.push(j,j+1,j+2)}
  }
  const a=[-.518,1-.031*Math.cos(.237),-.315+.031*Math.sin(.237)];
  const b=[-.518,1-.047*Math.cos(.237),-.315+.047*Math.sin(.237)];
  tube(a,b,.032,[.95,.64,.18],1,36);
  const c=[-.518,1-.048*Math.cos(.237),-.315+.048*Math.sin(.237)];
  const d=[-.518,1-.050*Math.cos(.237),-.315+.050*Math.sin(.237)];
  tube(c,d,.0132,[.13,.125,.11],12,28);
  for(let j=0;j<6;j++){const phi=j*Math.PI/3,x=-.518+.022*Math.sin(phi),y=d[1]+.022*Math.sin(.237)*Math.cos(phi),z=d[2]+.022*Math.cos(.237)*Math.cos(phi);tube([x,y,z],[x,y-.0018,z],.0027,steel,11,10)}
 }
 const full=new Float32Array(dst.length+vertices.length);full.set(dst);full.set(vertices,dst.length);
 const groups=mesh.groups.slice(),out=new Uint32Array(mesh.indices.length-mesh.groups[0]+staticKeep.length+ix.length),offset=dst.length/16;
 out.set(staticKeep);let n=staticKeep.length;
 for(let i=0;i<staticAdded;i++)out[n++]=offset+ix[i];
 groups[0]=n;
 out.set(mesh.indices.subarray(mesh.groups[0],mesh.groups[0]+mesh.groups[1]),n);n+=mesh.groups[1];
 for(let i=staticAdded;i<ix.length;i++)out[n++]=offset+ix[i];
 groups[1]+=ix.length-staticAdded;
 out.set(mesh.indices.subarray(mesh.groups[0]+mesh.groups[1]),n);
 return {vertices:full,indices:out,groups,referenceDetail:{vertices:vertices.length/16,indices:ix.length,staticAdded,removed:mesh.groups[0]-staticKeep.length}};
}
