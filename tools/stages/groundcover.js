// Ground cover uses the actual two triangles of the verge ribbons, including
// the bank angle and the uneven edges of the original Fir Pass mesh. Derive
// it once per load, without extra bytes in each route or physics obstacles.
function groundCover(assets,groups){
 const k=assets["course.json"].stage?.typ||"fir";
 const profile={
  fir:[3.5,.42,[0,1,1,3,3,6,13]],fin:[6.8,.46,[0,0,0,1,2,2,3,4]],
  por:[7.1,.51,[0,0,2,4,4,4,8,9,10,12]],sar:[4.89,.57,[4,4,5,10,11,11,12,12,14,15]],
  ger:[5.3,.364,[0,0,2,4,4,4,5,12]],wal:[7.9,.56,[4,4,4,5,5,6,7,7,13]],
  swe:[.27,.306,[4,5,13]],alp:[1.83,.39,[4,5,6,10,12,13]]
 }[k];
 let state=73597+profile[2].length;
 function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const [density,scale,cells]=profile,q=new Float32Array(assets["earth.raw"]);
 const instances=[];
 for(let i=0;i<q.length;i+=48){
  if(q[i+11]!==2)continue;
  const edge=q[i+6],r=q[i+18];
  if(r<=edge||r>5.2||q[i+31]-q[i+7]>1.1)continue;
  const near=edge<.35, station=q[i+7];
  if(k==="wal"&&station>824&&station<854)continue;
  if(k==="ger"&&station>330&&station<389&&edge<1.35)continue;
  if(k==="por"&&station>730&&station<865&&near)continue;
  const patch=Math.max(.08,.65+.32*Math.sin(station*.231+q[i+1])+.37*Math.sin(q[i]*1.33)+.28*Math.cos(station*.87));
  const num=Math.floor(density*(near?.46:edge<1.4?.72:.527)*patch+rnd());
  for(let j=0;j<num;j++){
   let a=rnd(),b=rnd();
   if(edge+(r-edge)*a<(k==="swe"?.81:k==="sar"||k==="por"?.305:.155))continue;
   // The shared diagonal is vertices 0-2, not a bilinear approximation.
   const weights=a>b?[1-a,a-b,b,0]:[1-b,0,a,b-a];
   const sample=id=>q[i+id]*weights[0]+q[i+12+id]*weights[1]+q[i+24+id]*weights[2]+q[i+36+id]*weights[3];
   const s=sample(7),h=scale*(near?.46:.97)*(.43+1.06*rnd())*(.71+.43*patch);
   const cell=cells[Math.floor(rnd()*cells.length)];
   let v=.72+rnd()*.31;
   const col=k==="wal"?[v*.84,v*.829,v*.791]:k==="fir"?[v*.66,v*.705,v*.71]:[v,v,v];
   const width=h*(.83+.78*rnd()),rot=rnd()*6.283;
   instances.push([sample(0),sample(1),sample(2)-.119*h,s,width*Math.cos(rot),width*Math.sin(rot),h,rnd(),...col,cell]);
  }
 }
 // Make room for land-specific undergrowth while retaining full-size tree
 // trunks and their authored collision positions.
 for(let i=10;i<19;i++){
  const g=groups[i],shrub=i<15;
  const ratio=({fir:.91,fin:.78,por:.64,sar:.712,alp:.68,swe:.47,ger:.61,wal:.41})[k];
  for(let j=0;j<g.length;j+=12){
   const factor=(shrub?ratio:Math.min(1,ratio+.085))*(.88+rnd()*.21);
   // Replace the older broad four-card weeds with distinct isolated plants.
   // Keep the original trunks and the larger shrubs for parallax.
   if(i>=15&&k!=="fir"){
    const height=(.11+Math.pow(rnd(),1.48)*.44)*ratio;
    const size=height*(1.07+.71*rnd()),angle=rnd()*Math.PI*2;
    let v=.79+rnd()*.263;
    if(k==="swe"||k==="alp")v*=.78;
    if(k!=="swe"||rnd()>.82)instances.push([g[j],g[j+1],g[j+2]-.105*height,g[j+3],size*Math.cos(angle),size*Math.sin(angle),height,rnd(),v,v,v,cells[Math.floor(rnd()*cells.length)]]);
   }
   g[j+4]*=factor;g[j+5]*=factor;g[j+6]*=factor;
  }
  if(i>=15&&k!=="fir")groups[i]=new Float32Array(0);
 }
 instances.sort((a,b)=>a[3]-b[3]);
 const out=new Float32Array(instances.length*12);
 for(let i=0;i<instances.length;i++)out.set(instances[i],i*12);
 return out;
}
