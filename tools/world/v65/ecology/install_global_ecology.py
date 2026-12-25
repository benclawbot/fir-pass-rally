#!/usr/bin/env python3
"""Install biome-aware global placement and authored-stage soft bank ecology."""
from pathlib import Path
import sys
MODULE=(Path(__file__).resolve().parent/'world-ecology.js').read_text()
def rep(s,a,b):
 if s.count(a)!=1:raise ValueError('Expected unique anchor '+a[:120]+' count '+str(s.count(a)))
 return s.replace(a,b)
def render(s):
 if 'const ecology=globalThis.WorldEcology,middle=' in s:return s
 s=rep(s,' const middle=world.biomeAt((ix+.5)*TILE,(iz+.5)*TILE),budget=', ' const ecology=globalThis.WorldEcology,middle=world.biomeAt((ix+.5)*TILE,(iz+.5)*TILE),budget=ecology?.dryImpossible(world,ix,iz)?0:')
 s=rep(s,'const U=hash(ix,iz,k*3+103);if(globalThis.WorldUnderstory?', "const U=hash(ix,iz,k*3+103);if(ecology&&b!=='desert'&&b!=='canyon')continue;if(globalThis.WorldUnderstory?")
 s=rep(s," if(!options.far&&(middle==='forest'||middle==='meadow'||middle==='alpine'))for(const seg", " if(!ecology&&!options.far&&(middle==='forest'||middle==='meadow'||middle==='alpine'))for(const seg")
 a=' if(!options.far&&globalThis.WorldProps)for(const v of globalThis.WorldProps.candidates'
 s=rep(s,a,''' if(ecology)out=ecology.scatter(world,ix,iz,out,houses(world).houses,{far:!!options.far,shoreClear:(w,x,z,m)=>globalThis.WorldUnderstory?WorldUnderstory.shoreClear(w,x,z,m):!w.lakeAt?.(x,z)?.water,height:(w,x,z)=>lattice(w,x,z)-.055});
'''+a)
 # Preserve same potential full root set in the future viewing footprint.
 # Keep an additional modest warm margin; a deterministic ondraw near
 # completion guard ensures no incomplete population enters the frustum.
 s=rep(s,'(tile?.flora?(small?1960:2370):(small?1720:2120))','(tile?.flora?(small?1990:2400):(small?1775:2180))')
 s=rep(s,'(existing.flora?(small?1960:2370):(small?1720:2120))','(existing.flora?(small?1990:2400):(small?1775:2180))')
 s=rep(s,'const packet=foliageTreePackets(t.features),status=foliageBounds(packet.all,planes);','''const roots=globalThis.WorldEcology&&!t.flora?(t.ecologyTreeRoots??=features(world,t.ix,t.iz,assets,{far:false})):t.features,
    packet=foliageTreePackets(roots),status=foliageBounds(packet.all,planes);''')
 return s
def understory(s):
 if 'if(p.ecoWidth!==undefined)return' in s:return s
 s=rep(s,'function canopy(p,biome){','function canopy(p,biome){\n if(p.ecoWidth!==undefined)return {group:p.group,width:p.ecoWidth,height:p.ecoHeight,tint:1};')
 a='  const key=Math.floor((x-x0)/BLOCK)+8*Math.floor((z-z0)/BLOCK);let q=buckets.get(key);'
 s=rep(s,a,'''  if(globalThis.WorldEcology){const t=WorldEcology.plant(world,x,z,kind,g,w,h,a,shade,tone,phase,mesh,maxRange,ed);if(t===false)return;({kind,g,w,h,a,shade,tone,phase,mesh,maxRange}=t);}
'''+a)
 return s
def stage(s):
 a=s.index('function groundCover(assets,groups){');b=s.index(' return out;\n}',a)+len(' return out;\n}')
 f=s[a:b]
 if 'const ecology=globalThis.WorldEcology,bank=' in f:return s
 f=rep(f,' const instances=[];',' const instances=[];const ecology=globalThis.WorldEcology,bank=ecology?.bank(assets,k,q);')
 f=rep(f,'   const weights=a>b?[1-a,a-b,b,0]:[1-b,0,a,b-a];\n   const sample=id=>q[i+id]*weights[0]+q[i+12+id]*weights[1]+q[i+24+id]*weights[2]+q[i+36+id]*weights[3];',
 '''   const target=bank?bank(i,a,b):{i,a,b},u=target.a,v1=target.b,ii=target.i;
   const weights=u>v1?[1-u,u-v1,v1,0]:[1-v1,0,u,v1-u];
   const sample=id=>q[ii+id]*weights[0]+q[ii+12+id]*weights[1]+q[ii+24+id]*weights[2]+q[ii+36+id]*weights[3];''')
 f=rep(f,'   const width=h*(.83+.78*rnd()),rot=rnd()*6.283;\n   instances.push([sample(0),sample(1),sample(2)-.119*h,s,width*Math.cos(rot),width*Math.sin(rot),h,rnd(),...col,cell]);',
 '''   const width=h*(.83+.78*rnd()),rot=rnd()*6.283,cardPhase=rnd(),x=sample(0),z=sample(1),p=ecology?.stagePlant(k,s,x,z,h,cell,1),height=p?.h??h,scaleFactor=height/Math.max(1.e-6,h),tint=p?.shade??1;
   instances.push([x,z,sample(2)-.119*height,s,width*scaleFactor*Math.cos(rot),width*scaleFactor*Math.sin(rot),height,cardPhase,col[0]*tint,col[1]*tint,col[2]*tint,p?.cell??cell]);''')
 # Preserve original RNG sequence, root count, original tree rows, stage
 # landmark coordinates and original nonblocking root positions. Only
 # soft undergrowth group dimensions/species are modulated by field.
 f=rep(f,'   const factor=(shrub?ratio:Math.min(1,ratio+.085))*(.88+rnd()*.21);',
 '''   const wood=ecology?.stageCover(k,g[j+3],g[j],g[j+1],g[j+2]),factor=(shrub?ratio:Math.min(1,ratio+.085))*(.88+rnd()*.21)*(wood===undefined?1:(shrub?.79+.42*wood:.86+.26*wood));''')
 f=rep(f,'    if(k!=="swe"||rnd()>.82)instances.push([g[j],g[j+1],g[j+2]-.105*height,g[j+3],size*Math.cos(angle),size*Math.sin(angle),height,rnd(),v,v,v,cells[Math.floor(rnd()*cells.length)]]);',
 '''    if(k!=="swe"||rnd()>.82){const cardPhase=rnd(),cell=cells[Math.floor(rnd()*cells.length)],p=ecology?.stagePlant(k,g[j+3],g[j],g[j+1],height,cell,1),h=p?.h??height,scale=h/Math.max(1.e-6,height),shade=v*(p?.shade??1);instances.push([g[j],g[j+1],g[j+2]-.105*h,g[j+3],size*scale*Math.cos(angle),size*scale*Math.sin(angle),h,cardPhase,shade,shade,shade,p?.cell??cell]);}''')
 return s[:a]+f+s[b:]
def runtime(s):
 if 'WorldEcology=a' not in s:
  marker='/* World-only WRC ecology.'
  s=rep(s,marker,MODULE+'\n'+marker)
 return render(understory(stage(s)))
for v in sys.argv[1:]:
 p=Path(v);s=p.read_text();new=render(s) if p.name=='render.js' else understory(s) if p.name=='understory.js' else stage(s) if p.name=='groundcover.js' else runtime(s)
 if s!=new:p.write_text(new);print('Updated',p)
