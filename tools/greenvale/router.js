// Travel-time Dijkstra with virtual points on the start and destination edges.
// Partial links matter even on the same road or on a loop around one junction.
function rallyRoute(w,from,to){
 const a=w.nearestRoad(from.x,from.z),b=w.nearestRoad(to.x,to.z);
 if(!a||!b)return null;
 const seconds=(e,d)=>Math.abs(d)*3.6/((e.surface==='tarmac'?100:e.surface==='gravel'?72:e.surface==='snow'?54:59)*(e.major?1:.83));
 const n=w.nodes.length,cost=new Float64Array(n).fill(Infinity),seen=new Uint8Array(n),prev=[];
 const leg=(e,start,end)=>({e,start,end});
 function relax(i,v,source,segment){if(v<cost[i]){cost[i]=v;prev[i]={source,segment}}}
 for(const [i,d] of [[a.edge.a,0],[a.edge.b,a.edge.length]])relax(i,seconds(a.edge,d-a.distanceAlong),-1,leg(a.edge,a.distanceAlong,d));
 let time=Infinity,legs=[];
 if(a.edgeId===b.edgeId){time=seconds(a.edge,b.distanceAlong-a.distanceAlong);legs=[leg(a.edge,a.distanceAlong,b.distanceAlong)]}
 for(;;){
  let i=-1,least=time;for(let j=0;j<n;j++)if(!seen[j]&&cost[j]<least){i=j;least=cost[j]}
  if(i<0)break;
  seen[i]=1;
  for(const [j,d] of [[b.edge.a,0],[b.edge.b,b.edge.length]])if(j===i){
   const end=least+seconds(b.edge,b.distanceAlong-d);
   if(end<time){time=end;legs=[leg(b.edge,d,b.distanceAlong)];for(let k=i;k>=0;k=prev[k].source)legs.unshift(prev[k].segment)}
  }
  for(const id of w.nodes[i].links){
   const e=w.edges[id],forward=e.a===i;
   relax(forward?e.b:e.a,least+seconds(e,e.length),i,leg(e,forward?0:e.length,forward?e.length:0))
  }
 }
 if(!Number.isFinite(time))return null;
 let length=0;const points=[],turns=[];
 function push(p){const q=points.at(-1);if(q){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<.005)return;length+=d}points.push({x:p.x,z:p.z,m:length})}
 push(a)
 for(const {e,start,end} of legs){
  const forward=start<end;if(Math.abs(end-start)<.005)continue;
  const pts=forward?e.points:e.points.slice().reverse();
  if(points.length>1)turns.push(points.length-1);
  for(const p of pts)if(p.distance>Math.min(start,end)&&p.distance<Math.max(start,end))push(p);
  if(end===0||end===e.length)push(pts.at(-1));
 }
 push(b)
 const cues=[]
 for(const i of turns){
  const p=points[i],u=points[Math.max(0,i-5)],v=points[Math.min(points.length-1,i+5)];
  const d=Math.atan2(v.x-p.x,v.z-p.z)-Math.atan2(p.x-u.x,p.z-u.z),k=Math.atan2(Math.sin(d),Math.cos(d));
  if(Math.abs(k)>.37)cues.push({m:p.m,text:Math.abs(k)>2.48?'Turn around':k>0?'Right':'Left'})
 }
 return {points,length,time,cues,finish:{x:b.x,z:b.z},start:{x:a.x,z:a.z}}
}
