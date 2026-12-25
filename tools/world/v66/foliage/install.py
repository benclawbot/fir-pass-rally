"""Install a content-addressed CC0 foliage pack into the V65+ shipping renderer, preserving all physics and placements."""
from pathlib import Path
import argparse,hashlib,shutil,re,json
p=argparse.ArgumentParser();p.add_argument('target',type=Path);p.add_argument('--pack',type=Path,default=Path(__file__).resolve().parents[2]/'output');args=p.parse_args()
root=args.target;dist=root/'dist';js=dist/'rally.js';s=js.read_text()
assert 'REGIONAL_NATURAL_TREE_ASSETS' in s
def sub(a,b,src=None):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
def hashed(n,d=''):
 f=args.pack/(n+'.webp'); h=hashlib.sha256(f.read_bytes()).hexdigest()[:16];dst=d+n+'-'+h+'.webp'; (dist/'assets'/dst).parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,dist/'assets'/dst);return dst
files={x:hashed(x,'scenery/' if x=='tufts' else '') for x in ('bark','boughs','forest','tufts')}
sub('const leaves={"boughs.webp":"boughs-dea4e9154d3b3abd.webp","forest.webp":"forest-1a4442b48fcb6e5b.webp"}','const leaves='+json.dumps({"boughs.webp":files['boughs'],"forest.webp":files['forest'],"bark.jpg":files['bark']},separators=(',',':')))
# Preserve the current group for physical dimensions and crown foliage; only the profile pixels change.
sub('index=index*2+int(parity);','int region=int(tint.w+.5);\n if(index<10&&region>=21&&region<=27)index=region-1;\n index=index*2+int(parity);')
sub('vec2(8.,5.);','vec2(8.,7.);')
sub('naturalFrost=(index<10&&tint.w>1.5)?1.:0.;','naturalFrost=(index<10&&((tint.w>1.5&&tint.w<3.)||tint.w==21.||tint.w==22.))?1.:0.;')
# World + WRC share authored identifiers and select the photographed two-axis profile of the same near family.
sub('globalThis.RallyNaturalTrees?.cardFrost(p.biome)??1','globalThis.RallyFoliageV66.profile(g,p.biome,null)')
sub('if(A<10&&e["course.json"]?.stage?.typ==="alp")Pe[P-1]=RallyNaturalTrees.cardFrost("snow");','if(A<10)Pe[P-1]=RallyFoliageV66.profile(A,null,e["course.json"]?.stage?.typ);')
sub('var RallyNaturalTrees=(()=>{','''/* V66 two-axis photographed regional LOD profiles. Group IDs and instance strides unchanged. */
var RallyFoliageV66=globalThis.RallyFoliageV66=Object.freeze({
 profile(g,biome,stage){
 if(g<0||g>=10)return 1;
 const cold=[7,7,8,7,8,7,8,7,7,8],med=[9,9,10,9,10,11,12,13,11,12];
 if(biome==='snow'||stage==='swe'||stage==='alp')return 21+cold[g]-7;
 if(biome==='desert'||biome==='canyon'||stage==='por'||stage==='sar')return 21+med[g]-7;
 return 1;
 }
});
var RallyNaturalTrees=(()=>{''')
# new region slots should never affect legacy canopies fallback when V65 natural trees explicitly disabled
s=s.replace("const cold=[7,7,8,7,8,7,8,7,7,8]","if(typeof location!=='undefined'&&new URLSearchParams(location.search).has('legacyNaturalTrees'))return 1;\n const cold=[7,7,8,7,8,7,8,7,7,8]",1)
old='scenery/tufts-bd35abdda3d6f0.webp';assert old in s;s=s.replace(old,files['tufts'])
js.write_text(s)
# Source modules if present: keep file mapping and profile semantics reproducible.
for f in [root/'tools/stages/runtime.js',root/'tools/world/render.js']:
 if f.exists():
  b=f.read_text();updated=b.replace(old,files['tufts']).replace('globalThis.RallyNaturalTrees?.cardFrost(p.biome)??1','globalThis.RallyFoliageV66?.profile(g,p.biome,null)??1')
  if updated!=b:f.write_text(updated)
print(json.dumps(files,indent=2))
