from pathlib import Path
import sys
source=Path(__file__).with_name('regional-architecture.js').read_text()
for f in sys.argv[1:]:
 p=Path(f);s=p.read_text()
 if 'function regionalHouseAsset(' in s:continue
 old="function assetName(o,assets){const names=Object.keys(assets||{});if(o.kind==='house'){const desert=o.biome==='desert'||o.biome==='canyon';const selected=names.filter(n=>desert?/^desert_(adobe|stepped|oasis|roadside|canyon|terracotta)/.test(n):!n.startsWith('desert_')&&!n.startsWith('prop_'));return selected[o.variant%Math.max(1,selected.length)];}return o.asset;}"
 assert s.count(old)==1,('assetName anchor',p)
 s=s.replace(old,source+"\nfunction assetName(o,assets,world){return o.kind==='house'?regionalHouseAsset(o,assets,world):o.asset;}")
 old='const n=assetName(o,assets),a=assets[n];'
 assert s.count(old)==1,('feature anchor',p)
 s=s.replace(old,'const n=assetName(o,assets,world),a=assets[n];')
 p.write_text(s);print('Regional architecture selection installed',p)
