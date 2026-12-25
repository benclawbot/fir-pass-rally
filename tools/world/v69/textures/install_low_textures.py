"""Apply a hash-addressed Low image-tier resolver in V68/V69 asset load path."""
import argparse,json,re
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('manifest',type=Path);p.add_argument('input',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
m=json.loads(a.manifest.read_text());s=a.input.read_text()
if 'LOW_TEXTURE_TIER_V69' in s:raise SystemExit('Already installed; avoid duplicate loader.')
def repl(old,new):
 global s
 assert s.count(old)==1,(old[:100],s.count(old));s=s.replace(old,new,1)
entries={x['source']:{'file':x['file'],'size':x['size']} for x in m['maps']}
aliases={'forest.webp':'forest-d76636a6ebdb21ad.webp','boughs.webp':'boughs-b541578563e352e7.webp','bark.jpg':'bark-c8bed663ed7c398c.webp'}
for alias,real in aliases.items():entries[alias]=entries[real]
assert not any(x in entries for x in m['protected'])
prefix='''// LOW_TEXTURE_TIER_V69: selected before image fetch/decode/upload; originals
// remain authoritative for every other preset. Asset keys/cache/UVs unchanged.
const lowTextureTierV69=Object.freeze('''+json.dumps(entries,separators=(',',':'))+''');
function lowTextureEntryV69(r){return globalThis.GraphicsSettings?.level?.()===0?lowTextureTierV69[r]||null:null;}
'''
repl('async function ks(r){if(globalThis.BUNDLE&&BUNDLE[r]!=null){let t=atob(BUNDLE[r]),n=new Uint8Array(t.length);for(let i=0;i<t.length;i++)n[i]=t.charCodeAt(i);return delete BUNDLE[r],new Response(n)}',prefix+'''async function ks(r){
const tier=lowTextureEntryV69(r),key=globalThis.BUNDLE&&tier&&BUNDLE[tier.file]!=null?tier.file:r;
if(globalThis.BUNDLE&&BUNDLE[key]!=null){let t=atob(BUNDLE[key]),n=new Uint8Array(t.length);for(let i=0;i<t.length;i++)n[i]=t.charCodeAt(i);return delete BUNDLE[key],new Response(n)}''')
repl('let e=await fetch("assets/"+(leaves[r]||r)+(leaves[r]?"":"?b=5"));','const original=leaves[r]||r,small=lowTextureEntryV69(original),chosen=small?.file||original;let e=await fetch("assets/"+chosen+(small||leaves[r]?"":"?b=5"));')
# Standalone bundled old snapshots may contain only full image bytes; resize
# on decode rather than upload both images. Normal public Site never fetches
# the high asset for the Low preset.
repl('let e=await ks(r);return r.endsWith(".json")?e.json():createImageBitmap(await e.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"})',
'''let e=await ks(r);if(r.endsWith(".json"))return e.json();
 const opts={premultiplyAlpha:"none",colorSpaceConversion:"none"},tier=globalThis.BUNDLE&&lowTextureEntryV69(r);
 if(tier){opts.resizeWidth=tier.size[0];opts.resizeHeight=tier.size[1];opts.resizeQuality="high";}
 return createImageBitmap(await e.blob(),opts)''')
a.output.write_text(s)
print('Low-only mapped source paths:',len(m['maps']),'aliases:',len(aliases))
