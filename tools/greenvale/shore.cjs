// Keep terrain generation identical in the main renderer and worker.
function stitch(source){
 function patch(a,b){if(source.split(a).length!==2)throw Error('Shore anchor '+a);source=source.replace(a,()=>b)}
 patch('const outer=[0,.5,1.5,3,6,12,22,36,52,76,108]', 'const outer=[0,.5,1.5,3,6,9,12,15,18,22,26,30]')
 patch('radialMetres<42.', 'radialMetres<12.')
 patch('const actual=world.terrainHeight(x,z),w=smooth(80,108,d),coarse=w>0?rootLattice(world,x,z):actual,height=d===0?l.level+.020:lerp(Math.max(l.level+.018,actual),coarse,w)+.018*(1-w);',`// The analytical cut ends at 12m. Sink the rest of the bank into
  // BOTH terrain LODs so a high lake can never roof over a lower road.
  const actual=world.terrainHeight(x,z),w=smooth(12,30,d);
  const fine=w?globalThis.WorldRender.lattice(world,x,z,8):actual;
  const buried=w?Math.min(fine,rootLattice(world,x,z))-.55:actual;
  const height=d===0?l.level+.020:lerp(Math.max(l.level+.018,actual)+.018,buried,w);`)
 patch('let preserve=step(0,12,dryRoadDist),dry=Math.max(carved,lake.lake.level+Math.min(1.5,d*.035));carved=lerp(carved,dry,preserve)',`let preserve=step(0,24,dryRoadDist)*(1-step(12,Math.max(35,lake.bankWidth),d)),dry=Math.max(carved,lake.lake.level+Math.min(1.5,d*.035));carved=lerp(carved,dry,preserve)`)
 return source
}
module.exports=stitch
