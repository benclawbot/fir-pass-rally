const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const dir=process.env.DIST||path.join(__dirname,'../../dist')
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
const entry=html.match(/src="(rally-[a-f0-9]{16}\.js)"/)[1]
const bundle=fs.readFileSync(path.join(dir,entry),'utf8')
assert.equal(entry,'rally-'+require('node:crypto').createHash('sha256').update(bundle).digest('hex').slice(0,16)+'.js')
const filename=bundle.match(/world-geometry-worker-[a-f0-9]{16}\.js/)[0]
const worker=fs.readFileSync(path.join(dir,filename),'utf8')
assert(worker.includes(bundle.match(/const fingerprint='([a-f0-9]{64})'/)[1]))
new Function('module',worker)(undefined)
const w=WorldGeography.create(61),r=WorldRender
let stored=new Map()
const event=new Function('location','localStorage',fs.readFileSync(path.join(__dirname,'sprint.js'),'utf8')+'; return Greenvale')({search:'?mode=world&event=greenvale'},{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)})
const p=event.spawn(w),car={c:{world:w}}
function step(a,b,dt){event.tick(car,{x:a.x,y:a.z},b.x,b.z,dt)}
event.reset()
const line=w.edges[310].points
step(line[40],line[30],1)
assert.equal(event.state.next,0)
step(line[70],line[75],1)
assert.equal(event.state.next,0)
for(let i=31;i<line.length;i++)step(line[i-1],line[i],(line[i].distance-line[i-1].distance)/30)
assert.equal(event.state.next,10)
assert(Math.abs(event.state.elapsed-1540/30)<.0001)
assert(event.state.record&&stored.size===1)
const last=event.state.best
event.reset()
assert(event.state.best===last&&event.state.next===0)
for(let i=31;i<line.length;i++)step(line[i-1],line[i],(line[i].distance-line[i-1].distance)/20)
assert(!event.state.record&&event.state.best===last)
console.log('Event gates, reverse and out-of-order rejection, elapsed time, restart and record persistence passed.')
let shore=0,triangles=0,minClearance=Infinity
for(const l of w.lakes){
 const g=WorldLake.build(w,l,false),v=g.vertices
 assert(v.every(Number.isFinite))
 const n=g.count,first=g.land[0]
 for(let i=0;i<n;i++){
  const j=(first+i)*20,a=i*20
  assert.equal(v[j],v[a]);assert.equal(v[j+1],v[a+1])
  assert(Math.abs(v[j+2]-v[a+2])<.01)
  const k=v.length-20*n+20*i
  const near=w.nearestRoad(v[k],v[k+1],64)
  if(near)minClearance=Math.min(minClearance,near.distance-near.width*.5)
  assert(v[k+2]<Math.min(r.lattice(w,v[k],v[k+1]),r.lattice(w,v[k],v[k+1],32))-.4)
  shore++
 }
 for(const idx of g.land)assert(idx*20<v.length)
 triangles+=g.land.length/3
}
assert(minClearance>3.6)
console.log({lakes:w.lakes.length,shore,triangles,minClearance})
let matches=0
for(let d of [8,32])for(let x=-7;x<-2;x++)for(let z=-3;z<1;z++){
 const a=r.makeTerrain(w,x,z,d,true),b=r.makeTerrain(w,x+1,z,d,true),c=r.makeTerrain(w,x,z+1,d,true),n=a.gridN
 for(let i=0;i<n;i++)for(const k of [0,1,2,12]){
  assert.equal(a[(i*n+n-1)*13+k],b[(i*n)*13+k]);assert.equal(a[((n-1)*n+i)*13+k],c[i*13+k]);matches+=2
 }
}
console.log('Shared border components checked:',matches)
let road=0,worst=-Infinity
for(let e of w.edges)for(let pt of e.points){
 const overlap=r.lattice(w,pt.x,pt.z)-.065-pt.y-.055
 worst=Math.max(worst,overlap);road++
}
assert(worst<0)
console.log({road,worst})
const solve=new Function(fs.readFileSync(path.join(__dirname,'router.js'),'utf8')+';return rallyRoute')()
const reverse=solve(w,line[36],line[31])
assert(Math.abs(reverse.length-(line[36].distance-line[31].distance))<.05)
assert.equal(solve(w,line[36],line[36]).length,0)
const across=solve(w,{x:-1397,z:-139.5},{x:5392.827,z:-742.484})
assert(across.length>8000&&across.length<8200&&across.time>0)
for(let i=1;i<across.points.length;i++){const a=across.points[i-1],b=across.points[i];assert(w.nearestRoad((a.x+b.x)/2,(a.z+b.z)/2).distance<.001)}
// A 160 m paved detour is faster than 100 m of minor snow road.
const points=[[-5,0],[0,0],[100,0],[105,0],[50,Math.sqrt(3900)]].map(([x,z])=>({x,z,links:[]}))
const edges=[]
for(const [a,b] of [[0,1],[1,2],[2,3],[1,4],[4,2]]){
 const u=points[a],v=points[b],length=Math.hypot(u.x-v.x,u.z-v.z),paved=a!==1||b!==2
 u.links.push(edges.length);v.links.push(edges.length)
 edges.push({a,b,length,major:paved,surface:paved?'tarmac':'snow',points:[{...u,distance:0},{...v,distance:length}]})
}
const graph={nodes:points,edges,nearestRoad(x,z){const edgeId=x<0?0:2;return {x,z,edgeId,edge:edges[edgeId],distanceAlong:x<0?0:5}}}
const detour=solve(graph,points[0],points[3])
assert(Math.abs(detour.length-170)<.001)
assert(Math.abs(detour.time-6.12)<.001)
console.log('GPS same point, reverse, fastest detour and real route continuity passed.',across.length,across.time)


