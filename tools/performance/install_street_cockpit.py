#!/usr/bin/env python3
"""Street cars receive the existing shared rally-spec cockpit, not fictional OEM interiors.
Usage: python3 street-cockpit-patch.py dist/rally.js (after resident-car hot swap).
"""
from pathlib import Path
import os,sys
target=Path(sys.argv[1]);s=target.read_text()
if "/* RALLY_STREET_COCKPIT_V75 */" in s:
 print("Street cockpit already installed");sys.exit()
def sub(a,b):
 global s
 if s.count(a)!=1:raise ValueError(f"Expected one anchor, found {s.count(a)}: {a[:120]}")
 s=s.replace(a,b,1)
assert "RALLY_RESIDENT_CAR_SWITCH_V75" in s
sub('let activeCockpitVariant=null;','''/* RALLY_STREET_COCKPIT_V75 */
const streetCockpit=id=>id==="bmw"||id==="ferrari";
let activeCockpitVariant=null;''')
# The existing standard FIRCOCK6 rig and its validated instrument mounts,
# gloves, wheel, peddles, camera, materials and dynamic instrumentation.
# Neither BMW nor Ferrari is fitted with a false OEM interior.
sub('const cabinRigOffsets={works:', 'const cabinRigOffsets={shared:[0,0,0,0],works:')
sub('const cabinPodFit=Object.freeze({i20:', 'const cabinPodFit=Object.freeze({shared:[0,0,0],i20:')
sub('function cabinView(assets){','function cabinView(assets,id=RallyStage.sedan.id){')
sub(' if(!variant){activeCockpitVariant=null;return {indices:kept.subarray(0,count),groups};}', ''' if(!variant){
  activeCockpitVariant=null;
  if(streetCockpit(id)){
   const mount=inspectCabinMount(v,src);
   if(mount){
    // The polished shared dash factory can work with the unaltered stock
    // mounts. Clone before synthesis: the canonical base is reused on swaps.
    const shared=rallyReferenceCabin({vertices:new Float32Array(v),indices:kept.subarray(0,count),groups},v,"shared",mount);
    activeCockpitVariant="shared";return shared;
   }
  }
  return {indices:kept.subarray(0,count),groups};
 }''')
sub('"cabin.variant":assets.variant});','"cabin.variant":assets.variant},spec.id);')
sub('   if((id==="bmw"||id==="ferrari")&&typeof ze==="boolean"){ze="chase";Xs()}\n','')
sub('u.searchParams.set("car",id);if(id==="bmw"||id==="ferrari")u.searchParams.set("view","chase");','u.searchParams.set("car",id);')
sub('if(["bmw","ferrari"].includes(RallyStage.sedan.id)&&ze!=="roof")ze="chase";','')
sub('ze=["bmw","ferrari"].includes(RallyStage.sedan.id)?(ze==="roof"?"chase":"roof"):(ze==="chase"?true:ze===true?false:ze===false?"roof":"chase");','ze=ze==="chase"?true:ze===true?false:ze===false?"roof":"chase";')
sub('const car=activeCockpitVariant,gear=x.gear<0?', 'const car=activeCockpitVariant==="shared"?RallyStage.sedan.id:activeCockpitVariant,gear=x.gear<0?')
sub('car==="gr"?"RALLY1  /  GR":"PEGASUS  /  A3",12,23','car==="gr"?"RALLY1  /  GR":car==="bmw"?"RALLY SPEC / M4":car==="ferrari"?"RALLY SPEC / HYBRID":car==="works"?"RALLY / 22B":"PEGASUS  /  A3",12,23')
sub('A fast road coupe with measured turn-in.','A fast road coupe with measured turn-in. Shared rally cockpit.')
sub('High-performance road car with sharp response.','High-performance road car with sharp response. Shared rally cockpit.')
# A hot swap invalidates Fi; the new instrument must paint immediately even if
# the car is paused and the low-optics path would otherwise defer the display.
sub('if(!lowOptics||cut||je?.chase||Bn%3===0)Js(x);','if(!Fi||!lowOptics||cut||je?.chase||Bn%3===0)Js(x);')
# Camera adjustments and four views use the same pipeline as all other cars.
# Only exterior vehicle appearance uses those cars' paint/model shaders.
temp=target.with_suffix(".street-cockpit.tmp");temp.write_text(s);os.replace(temp,target)
print("Installed shared rally cockpit",target)
