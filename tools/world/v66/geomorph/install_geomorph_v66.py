#!/usr/bin/env python3
"""Apply the deterministic shared geomorphological field to V65 geography.
Run on tools/world/geography.js and final dist/rally.js, then rebuild the exact
geometry worker from final integrated runtime. Idempotent, no new meshes."""
from pathlib import Path
import sys
FIELD=r'''// WORLD_GEOMORPH_V66 — continuous relief on the shared physical terrain.
 // A slow, warped structural field defines sandstone tablelands; unequal
 // scarp bands expose layered beds while narrow incisions divide their rims.
 // Dunes use an asymmetric periodic cross-section, not random bumps.
 function geomorphV66(x,z,m=biomeMix(x,z)){
  const a=m.canyon,d=m.desert,h=m.snow+m.alpine,f=m.forest+m.meadow;
  let out=0;
  if(a>0){
   const wx=x+310*(n(x,z,1550,401)-.5),wz=z+260*(n(x,z,1730,402)-.5);
   const q=n(wx*.92+wz*.16,wz*1.05-wx*.12,1280,403);
   // Three beds with different thickness and resistance; the thin intermediate
   // bench separates scarp bands. Domain warping keeps the canyon walls organic.
   const strata=64*step(.34,.42,q)+87*step(.475,.535,q)+52*step(.635,.72,q)-75;
   const drainage=Math.abs(2*n(wx*.8+wz*.18,wz*1.15,535,404)-1);
   const slot=1-step(.035,.23,drainage);
   const tributary=1-step(.04,.25,Math.abs(2*n(wx,wz,235,405)-1));
   const cut=(31+32*step(.36,.75,q))*slot*(.78+.22*n(wx,wz,410,406));
   const apron=13*(n(wx,wz,175,407)-.5)*step(.20,.57,q);
   // Isolated mesas and eroded buttes, rather than a world-wide road trench.
   // Each massive form remains strictly within its 1.45km geology cell so
   // no discontinuous cell edge or expensive neighboring-cell search exists.
   const size=1450,ix=Math.floor(wx/size),iz=Math.floor(wz/size);
   const cx=(ix+.5)*size+170*(hash(ix,iz,seed+440)-.5),
         cz=(iz+.5)*size+170*(hash(ix,iz,seed+441)-.5);
   const angle=hash(ix,iz,seed+442)*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
   const xx=wx-cx,zz=wz-cz,rx=280+155*hash(ix,iz,seed+443),rz=190+150*hash(ix,iz,seed+444);
   const r=Math.hypot((xx*c+zz*s)/rx,(zz*c-xx*s)/rz)+.085*(2*n(wx,wz,185,445)-1);
   const mesa=(24*(1-step(.73,1.13,r))+56*(1-step(.61,.81,r))+33*(1-step(.42,.62,r)))*(.63+.37*hash(ix,iz,seed+446));
   out+=a*(.32*strata+.84*mesa-.62*cut-8*tributary*step(.27,.68,q)+apron);
  }
  if(d>0){
   const wx=x+90*(n(x,z,1100,411)-.5),wz=z+160*(n(x,z,1300,412)-.5);
   const phase=wx/430+wz/1040+1.7*n(x,z,2400,413);
   const t=phase-Math.floor(phase),crest=.76+.055*(2*n(x,z,1700,414)-1);
   // Broad windward flank, short lee flank; continuous zero slope at crest/trough.
   const shape=t<crest?step(0,crest,t):1-step(crest,1,t);
   const field=step(.22,.62,n(x,z,1850,415));
   out+=d*((33+21*field)*(shape-.46)+9*(n(wx,wz,310,416)-.5));
  }
  if(h>0){
   const wx=x+190*(n(x,z,1150,421)-.5),wz=z+220*(n(x,z,1280,422)-.5);
   const ridge=1-Math.abs(2*n(wx*.78+wz*.28,wz*1.35-wx*.19,720,423)-1);
   const channel=1-step(.028,.24,Math.abs(2*n(wx,wz,385,424)-1));
   const gully=1-step(.035,.22,Math.abs(2*n(wx,wz,170,425)-1));
   out+=h*(64*(ridge**2.5-.33)-39*channel-10*gully*step(.30,.80,ridge));
  }
  if(f>0){
   const valley=1-step(.03,.24,Math.abs(2*n(x,z,810,431)-1));
   out+=f*(-17*valley+12*(n(x,z,510,432)-.5));
  }
  return out;
 }
 '''
anchor='function terrainHeight(x,z,r=undefined,h=undefined){'
# Road and lake baseline remain immutable. Applying structural landforms after
# the broad engineering cut/fill avoids the counter-intuitive flattening when
# additional raw relief expands the old 1km carve envelope. The displacement
# is zero around the entire pavement, junctions, shoulders and lake banks.
MASK=r"""function geomorphMaskedV66(x,z,l,r,reach){
  if(l.water)return 0;
  const d=l.signedDistance,bank=step(Math.max(120,l.bankWidth+40),Math.max(410,l.bankWidth+245),d);
  if(bank<=0)return 0;
  // Reuse the existing nearest-road lookup. Only when its radius is too
  // short and it missed, cover the full 128m fade band exactly once.
  if(!r&&reach<135)r=nearestRoad(x,z,135);
  const verge=r?step(34,128,r.distance):1;
  return verge>0?.76*bank*verge*geomorphV66(x,z):0;
 }
 """
for arg in sys.argv[1:]:
 p=Path(arg); s=p.read_text()
 if 'WORLD_GEOMORPH_V66' in s:print('already installed',p);continue
 assert s.count(anchor)==1,(p,s.count(anchor))
 start=s.index(anchor); end=s.index('return carved}',start)+len('return carved}')
 old=s[start:end]
 new=old.replace('if(!r)return h;', 'if(!r)return h+geomorphMaskedV66(x,z,lake,r,reach);').replace('return carved}', 'return carved+geomorphMaskedV66(x,z,lake,r,reach)}')
 assert old!=new and 'geomorphMaskedV66' in new
 s=s[:start]+FIELD+MASK+new+s[end:]
 p.write_text(s);print('installed geometry',p)
