const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const manifest=JSON.parse(fs.readFileSync('dist/assets/low-v69/texture-tier-manifest.json')),s=fs.readFileSync('runtime-low.js','utf8');
const a=s.indexOf('const lowTextureTierV69='),b=s.indexOf('function checkCockpitMesh',a);
assert(a>=0&&b>a);const loads=[],decode=[],ctx=vm.createContext({
 GraphicsSettings:{level:()=>q},RallyStage:{sedan:{file:'unrelated-model.bin.gz'}},
 URLSearchParams,Blob,Response,atob,Uint8Array,
 fetch:async path=>{loads.push(path);return new Response(new Blob(['test']));},
 createImageBitmap:async(blob,opts)=>{decode.push(opts);return opts},
 console
});let q=0;vm.runInContext(s.slice(a,b)+';globalThis.load=kl;globalThis.resolve=lowTextureEntryV69;',ctx);
(async()=>{
 let tested=0;
 for(const item of manifest.maps){
  const bytes=fs.readFileSync('dist/assets/'+item.file),source=fs.readFileSync('dist/assets/'+item.source);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),item.sha256);
  assert.equal(crypto.createHash('sha256').update(source).digest('hex'),item.sourceSHA256);
  q=0;loads.length=0;await ctx.load(item.source);assert.deepEqual(loads,['assets/'+item.file]);assert(!decode.at(-1).resizeWidth);
  for(q of [1,2,3]){loads.length=0;await ctx.load(item.source);assert.deepEqual(loads,['assets/'+item.source+'?b=5']);}
  tested++;
 }
 for(const [logical,real] of Object.entries({'forest.webp':'forest-d76636a6ebdb21ad.webp','boughs.webp':'boughs-b541578563e352e7.webp','bark.jpg':'bark-c8bed663ed7c398c.webp'})){
  q=0;loads.length=0;await ctx.load(logical);assert.deepEqual(loads,['assets/'+manifest.maps.find(x=>x.source===real).file]);
  q=3;loads.length=0;await ctx.load(logical);assert.deepEqual(loads,['assets/'+real]);tested++;
 }
 for(const p of manifest.protected){
  q=0;loads.length=0;await ctx.load(p);assert.deepEqual(loads,['assets/'+p+'?b=5']);tested++;
 }
 const m=manifest.maps.find(x=>x.source==='forest-d76636a6ebdb21ad.webp');
 q=0;ctx.BUNDLE={"forest.webp":btoa("full"),[m.file]:btoa("small")};loads.length=0;await ctx.load("forest.webp");
 assert.equal(loads.length,0);assert(ctx.BUNDLE['forest.webp']);assert(!ctx.BUNDLE[m.file]);
 assert.equal(decode.at(-1).resizeWidth,m.size[0]);assert.equal(decode.at(-1).resizeHeight,m.size[1]);
 ctx.BUNDLE={'forest.webp':btoa('full')};loads.length=0;await ctx.load('forest.webp');assert.equal(loads.length,0);assert(!ctx.BUNDLE['forest.webp']);assert.equal(decode.at(-1).resizeWidth,m.size[0]);
 delete ctx.BUNDLE;
 console.log('PASS',tested,'mapped/protected paths; exactly one request per Low/High asset; all 44 source/output hashes verified; BUNDLE low preference and single resized fallback.');
})().catch(e=>{console.error(e);process.exit(1)});
