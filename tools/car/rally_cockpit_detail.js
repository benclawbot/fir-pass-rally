// Reference-inspired rally cabin instrumentation. Fixed geometry only: the
// original moving steering wheel, hand rig, wiper and live dash are untouched.
function rallyReferenceCabin(mesh,baseVertices,profile){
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
  const ring=(p,k)=>p.map((x,j)=>x+r*(u[j]*Math.cos(k*2*Math.PI/N)+v[j]*Math.sin(k*2*Math.PI/N)));
  for(let k=0;k<N;k++)quad([ring(a,k),ring(a,k+1),ring(b,k+1),ring(b,k)],col,tag);
  for(const [p,dir] of [[a,-1],[b,1]]){let k=add(p,d.map(x=>x*dir),col,tag);for(let j=0;j<N;j++){let i=add(ring(p,j),d.map(x=>x*dir),col,tag),l=add(ring(p,j+1),d.map(x=>x*dir),col,tag);ix.push(k,dir===1?i:l,dir===1?l:i)}}
 };
 const carbon=[.075,.083,.09],rubber=[.04,.045,.05],steel=[.44,.45,.46],black=[.023,.027,.030],paint=[.14,.145,.153],white=[.80,.80,.75],red=[.73,.035,.025];
 const rhd=profile==="works", passenger=rhd?-1:1, x0=rhd?-.53:.38,py=rhd?1.11:1.05,pz=-.515;
 // Dashboard-fastened electrical panel with fasteners, metal toggles, fuses
 // and coloured status lenses. Hardware is mesh, never a flat painted decal.
 shell(x0,py+.020,pz,.51,.060,.16,paint,15,.012);
 shell(x0,py-.014,pz,.505,.018,.154,carbon,17,.009);
 const screw=(x,y,z)=>{tube([x,y+.002,z],[x,y-.003,z],.0048,steel,11,12);box(x,y-.004,z,.006,.001,.0015,black,12)};
 for(const dx of [-.232,.232])for(const dz of [-.061,.061])screw(x0+dx,py-.025,pz+dz);
 for(let j=0;j<10;j++){
  const x=x0-.203+j*.045,z=pz+.041,y=py-.025;
  tube([x,y+.002,z],[x,y-.006,z],.009,steel,11);
  tube([x,y-.006,z],[x,y-.018,z+.008],.0038,steel,11);
  box(x,y-.001,z+.019,.019,.002,.0025,white,5);
  const c=j===0?[.04,.45,.23]:j===1?[.04,.27,.59]:j===2?red:[.095,.105,.112];
  box(x,y-.007,pz-.032,.029,.012,.034,c,j<3?1:12);
  if(j===3||j===4)tube([x,y,pz+.008],[x,y-.005,pz+.008],.004,red,5,12);
  else box(x,y-.013,pz-.032,.019,.002,.003,[.37,.39,.41],5);
 }
 // Independently mounted intercom/trip meter on passenger side above panel.
 const mx=x0+passenger*.13,mz=-.431,my=py+.025;
 box(mx,my+.029,mz,.126,.07,.072,rubber,12);
 box(mx,my-.01,mz,.083,.005,.045,[.14,.28,.49],5);
 for(let j=0;j<4;j++){const gx=mx-.025+j*.016;box(gx,my-.014,mz+.004,.007,.002,.021,[.52,.69,.78],5)}
 for(const dx of [-.052,.052])for(const dz of [-.020,.020])box(mx+dx,my-.014,mz+dz,.011,.004,.012,[.45,.48,.50],12);
 // Small onboard camera at the passenger-side A-pillar, supported by a metal
 // bracket. It looks forward; the cockpit sees the rubber rear housing.
 const cx=rhd?-.88:.62,cy=.99,cz=-.135;
 tube([cx+passenger*.045,cy+.11,cz-.17],[cx,cy+.025,cz-.035],.013,paint,16);
 box(cx,cy,cz,.090,.058,.056,rubber,12);
 box(cx,cy-.031,cz,.066,.004,.039,[.043,.053,.061],12);
 tube([cx+passenger*.033,cy-.032,cz+.014],[cx+passenger*.033,cy-.035,cz+.014],.004,[.03,.25,.55],5);
 tube([cx-passenger*.018,cy+.028,cz+.001],[cx-passenger*.018,cy+.039,cz+.001],.018,black,12,20);
 // Compact dual roof intercom duct, recessed sockets and molded housing.
 const ox=-.12,oy=.64,oz=rhd?.195:.238;
 shell(ox,oy+.05,oz,.222,.15,.080,paint,15,.016);
 for(const dx of [-.057,.057]){
  tube([ox+dx,oy-.030,oz-.004],[ox+dx,oy-.042,oz-.004],.037,paint,15,24);
  tube([ox+dx,oy-.043,oz-.004],[ox+dx,oy-.045,oz-.004],.030,black,12,24);
  for(let j=-1;j<=1;j++)box(ox+dx,oy-.047,oz-.004+j*.012,.044,.005,.0024,rubber,12);
 }
 // Two small round auxiliary dials in their own centre fascia, legible
 // metallic bezels, etched ticks and painted pointers, no fake active telemetry.
 if(!rhd){
  const gx=-.065,gy=.946,gz=-.463;
  shell(gx,gy+.014,gz,.158,.048,.068,carbon,17,.008);
  for(const dx of [-.040,.040]){
   const x=gx+dx;
   tube([x,gy-.013,gz],[x,gy-.018,gz],.028,steel,11,24);
   tube([x,gy-.019,gz],[x,gy-.021,gz],.024,black,12,24);
   for(let j=0;j<9;j++){const a=-2.35+j*.59;box(x+.019*Math.sin(a),gy-.023,gz+.019*Math.cos(a),.002,.002,.004,white,5)}
   tube([x,gy-.024,gz],[x+.012,gy-.026,gz+.012],.0018,red,5,8);
   tube([x,gy-.024,gz],[x,gy-.027,gz],.004,steel,11,12);
  }
 }
 // A pair of painted competition cage tubes follows the existing pillars.
 // Endpoints stay outside the central glass and preserve the wiper envelope.
 for(const x of [-.96,.70]){
  const sign=x<0?-1:1;
  tube([x+sign*.015,.93,-.31],[x-sign*.17,.68,.255],.023,paint,16,14);
  tube([x-sign*.17,.68,.255],[x-sign*.045,.30,.29],.023,paint,16,14);
 }
 const full=new Float32Array(V.length+vertices.length);full.set(V);full.set(vertices,V.length);
 const groups=mesh.groups.slice(),out=new Uint32Array(mesh.indices.length+ix.length);
 out.set(mesh.indices.subarray(0,groups[0]));const offset=V.length/16;
 ix.forEach((j,k)=>out[groups[0]+k]=offset+j);
 out.set(mesh.indices.subarray(groups[0]),groups[0]+ix.length);groups[0]+=ix.length;
 return {vertices:full,indices:out,groups,referenceDetail:{vertices:vertices.length/16,indices:ix.length}};
}
