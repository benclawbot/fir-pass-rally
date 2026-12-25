"""Surgical open-world-only seasonal banks; retain terrain topology, physics and climate data.
Targets: tools/world/render.js and dist/rally.js. Safe to repeat after lake/material/sky installs."""
from pathlib import Path
import sys
old='function biomeUV(world,x,z){const m=world.biomeMix(x,z);return [m.alpine||0,m.canyon||0];}'
new='''// WINTER_ROAD_BANK_V63: in cold terrain canyon and roadside snow occupy
// disjoint signs of the existing secondary UV; no larger mesh or new texture.
const roadWinterCellsV63=new WeakMap;
function mayBeWinterRoadV63(world,x,z){const u=Math.floor(x/64),v=Math.floor(z/64),k=u+':'+v;let c=roadWinterCellsV63.get(world);if(!c){c=new Map;roadWinterCellsV63.set(world,c);}if(c.has(k))return c.get(k);const a=world.querySegments(u*64-36,v*64-36,(u+1)*64+36,(v+1)*64+36).some(t=>t.edge.surface==='snow'||t.edge.surface==='ice');if(c.size>=6144)c.delete(c.keys().next().value);c.set(k,a);return a;}
function biomeUV(world,x,z,m=world.biomeMix(x,z)){const alpine=m.alpine||0,canyon=m.canyon||0,climate=m.snow||0;
 if(canyon>.015||climate+.96*alpine<.13||!mayBeWinterRoadV63(world,x,z))return [alpine,canyon];
 const r=world.nearestRoad(x,z,35);if(!r)return [alpine,canyon];
 const edge=Math.max(0,r.distance-r.width*.5),alt=clamp((r.y-300)/380,0,1),reach=9.5+8.5*alt+5.2*climate;
 if(edge>reach+3.7)return [alpine,canyon];
 const blend=world.roadTransition?.(r.edge,r.distanceAlong)?.weights||{[r.surface||r.edge.surface]:1},
 winter=clamp((blend.snow||0)+.84*(blend.ice||0),0,1);
 if(winter<.002)return [alpine,canyon];
 const u=clamp((edge-2.7)/reach,0,1),fall=1.-u*u*(3.-2.*u);
 const strength=winter*fall*clamp(.30+.43*alpine+.58*climate+.26*alt,0,1);
 return [alpine,strength>.0002?-strength:canyon];}'''
# Write browser-compatible JavaScript numbers (not GLSL syntax).
new=new.replace('1.-u*u*(3.-2.*u)','1-u*u*(3-2*u)')
ca='const col=(v,p)=>{const m=world.biomeMix(v[0],v[1]);return [width,(m.desert||0)+(m.canyon||0),m.snow||0];};'
cb='''const col=(v,p)=>{const m=world.biomeMix(v[0],v[1]),pw=p===q?wq:wp,s=(pw[5]||0)+.84*(pw[6]||0),cold=clamp((m.snow||0)+.91*(m.alpine||0),0,1),alt=clamp((p.y-300)/380,0,1);return [width,(m.desert||0)+(m.canyon||0),Math.max(m.snow||0,s*(.42+.32*cold+.095*alt)*clamp((cold-.07)/.25,0,1))];};'''
sA='float mass=f.x,hummock=f.y,landPatch=f.z,tuft=f.w;'
sB=sA+'''
// WINTER_ROAD_BANK_V63_FRAG. Melt reveals clumps instead of colouring the
// whole verge pale green. The camera sees settled islands a few metres off
// the road, then the genuine local vegetation, with cold-facing shelter.
float ploughBand=clamp(-uv.y,0.,1.);
if(ploughBand>.0002){
 float contour=.51+.35*(landPatch-.5)+.29*(tuft-.5)+.23*(hummock-.5)+.08*(mass-.5);
 float powderPatch=landCover(ploughBand,clamp(contour-.11,.12,.81),clamp(contour+.13,.31,.96),aa);
 float tuftCover=mix(tuft,worldNoise(landTurn*q*.54+warp*.48+vec2(12.8,-6.1)),nearDetail*.70);
 float exposedTufts=smoothstep(.46,.77,tuftCover)*(.28+.14*(1.-ploughBand));
 float snowy=powderPatch*clamp(.824+.09*dot(n.xy,vec2(.66,.75))-exposedTufts,.42,.91);
 snow=1.-(1.-snow)*(1.-snowy);
 temperate=max(0.,1.-snow-arid);
}'''
def swap(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError('Unknown target; refusing write: '+a[:100])
 return s.replace(a,b,1)
for arg in sys.argv[1:]:
 p=Path(arg);s=p.read_text();s=swap(s,old,new);s=swap(s,ca,cb);s=swap(s,sA,sB)
 s=swap(s,'function colour(world,x,z){const m=world.biomeMix(x,z);return [m.snow||0,','function colour(world,x,z,m=world.biomeMix(x,z)){return [m.snow||0,')
 s=swap(s,'grid.push({x,z,y,m,c:colour(world,x,z),u:biomeUV(world,x,z)});','const climateMixV63=world.biomeMix(x,z);grid.push({x,z,y,m,c:colour(world,x,z,climateMixV63),u:biomeUV(world,x,z,climateMixV63)});')
 s=swap(s,'highSnow/max(.0001,temperate+arid));','clamp(highSnow/max(.0001,temperate+arid),0.,1.));')
 p.write_text(s);print(p)
