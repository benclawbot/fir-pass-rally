/* Global, regional tree mesh kit. Keep the original group IDs, fixed WRC
   root/physics/selection data, canopy cards and all non-tree geometry. */
var RallyNaturalTrees=(()=>{
 'use strict';
 const DEFAULT=Object.freeze([0,14,1,2,15,3,4,16,5,6]);
 const COLD=Object.freeze([7,7,8,7,8,7,8,7,7,8]);
 const MEDIT=Object.freeze([9,9,10,9,10,11,12,13,11,12]);
 const FIRST=19,EXTRA=Object.freeze([7,8,9,10,11,12,13]);
 const enabled=typeof location==='undefined'||!new URLSearchParams(location.search).has('legacyNaturalTrees');
 let data=null;
 function bytes(){
  if(typeof atob==='function'){const b=atob(NATURAL_TREE_DATA),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
  if(typeof Buffer!=='undefined')return Uint8Array.from(Buffer.from(NATURAL_TREE_DATA,'base64'));
  // The native GL recorder's controlled VM does not provide atob/Buffer.
  const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',s=NATURAL_TREE_DATA,d=new Uint8Array(s.length*3/4-(s.endsWith('==')?2:s.endsWith('=')?1:0));let bi=0;
  for(let i=0;i<s.length;i+=4){const x=(a.indexOf(s[i])<<18)|(a.indexOf(s[i+1])<<12)|(Math.max(0,a.indexOf(s[i+2]))<<6)|Math.max(0,a.indexOf(s[i+3]));if(bi<d.length)d[bi++]=(x>>16)&255;if(bi<d.length)d[bi++]=(x>>8)&255;if(bi<d.length)d[bi++]=x&255}return d;
 }
 function decode(){
  if(data)return data;
  const m=NATURAL_TREE_META,z=bytes();
  if(m.schema!==1||z.byteLength!==m.vertices*24||m.models.length!==17)throw new Error('Regional tree pack metadata mismatch');
  const a=new Float32Array(m.vertices*12),v=new DataView(z.buffer,z.byteOffset,z.byteLength);
  for(let i=0;i<a.length;i++)a[i]=v.getInt16(i*2,true)/m.scale[i%12];
  for(let i=0;i<a.length;i+=12){const d=Math.hypot(a[i+3],a[i+4],a[i+5])||1;a[i+3]/=d;a[i+4]/=d;a[i+5]/=d}
  return data=a;
 }
 function variant(typ,g){
  if(g<0||g>=10)return -1;
  if(typ==='swe'||typ==='alp')return COLD[g];
  if(typ==='por'||typ==='sar')return MEDIT[g];
  // Birch/aspen/rowan are common in Nordic summer; avoid oak-heavy
  // Northern groups while retaining identical authored root transforms.
  if(typ==='fin'&&g===8)return 16;
  return DEFAULT[g];
 }
 function cardGroup(typ,g){
  if(!enabled||g<0||g>=10)return g;
  // Reuse the original photographic cells and exact original card
  // dimensions. Only regional mismatches select another existing cell.
  if(typ==='swe'||typ==='alp')return g<5?g:COLD[g]===8?2:0;
  if(typ==='por'||typ==='sar')return g<5?MEDIT[g]===10?2:4:MEDIT[g]===13?7:8;
  if(typ==='fin'&&g===8)return 7;
  return g;
 }
 function model(id,height,radius){
  const m=NATURAL_TREE_META.models[id],all=decode(),a=all.slice(m.first*12,(m.first+m.count)*12);
  // Mediterranean/snow short species can inhabit legacy broadleaf slots;
  // fit to the old dimensions without stretching narrow trees wider.
  let h=0,r=0;for(let i=0;i<a.length;i+=12){h=Math.max(h,a[i+2]);r=Math.max(r,Math.hypot(a[i],a[i+1]))}
  const sy=Math.min(1,height/Math.max(.01,h)),sx=Math.min(1,radius/Math.max(.01,r));
  if(sy<.999999||sx<.999999)for(let i=0;i<a.length;i+=12){
   a[i]*=sx;a[i+1]*=sx;a[i+2]*=sy;
   let nx=a[i+3]/sx,ny=a[i+4]/sx,nz=a[i+5]/sy,d=Math.hypot(nx,ny,nz)||1;a[i+3]=nx/d;a[i+4]=ny/d;a[i+5]=nz/d;
  }
  return {a,compact:m.compact,extra:m.count-m.compact};
 }
 function build(old,stage,worldMode){
  if(!enabled||!old?.data||!Array.isArray(old.meta)||old.meta.length!==FIRST)return old;
  const orig=new Float32Array(old.data),meta=[],pieces=[];let offset=0;
  for(let g=0;g<old.meta.length;g++){
   const row=old.meta[g],H=row[3],R=row[4];let n,extra,a;
   if(g<10){const q=model(variant(worldMode?'world':stage,g),H,R);a=q.a;n=q.compact;extra=q.extra}
   else{n=row[1];extra=row[2];a=orig.subarray(row[0]*12,(row[0]+n+extra)*12)}
   pieces.push(a);meta.push([offset,n,extra,H,R,g<10?n:row[5]??n]);offset+=n+extra;
  }
  if(worldMode)for(let i=0;i<EXTRA.length;i++){
   const id=EXTRA[i],H=id<=10?17:10.9,R=id<=10?3.8:4.95,q=model(id,H,R);
   // World mesh draw uses only compact vertices; retain WRC fine data in
   // the VBO to keep schema and portable family representation identical.
   pieces.push(q.a);meta.push([offset,q.compact,q.extra,H,R,q.compact]);offset+=q.compact+q.extra;
  }
  const full=new Float32Array(offset*12);let n=0;for(const a of pieces){full.set(a,n);n+=a.length}
  return {data:full.buffer,meta};
 }
 function nearGroup(g,biome){
  if(!enabled||g<0||g>=10)return g;
  if(biome==='snow')return COLD[g]===8?FIRST+1:FIRST;
  // Dry World terrain normally uses native cacti/scrub assets and no
  // tall canopy roots. If one is authored later, it gets Mediterranean
  // drought-adapted representation, not a lush temperate oak.
  if(biome==='desert'||biome==='canyon')return FIRST+EXTRA.indexOf(MEDIT[g]);
  return g;
 }
 function cardFrost(biome){return enabled&&biome==='snow'?2:1}
 function shader(name,vert,frag,typ,worldMode){
  if(!enabled)return [vert,frag];
  if(name==='Foliage'||name==='Canopy depth'){
   // Tag 48 is the cold leaf material. It follows the exact original photo
   // atlas alpha, geometry, UV mirroring, scatter and shadow path. Only its
   // colour changes before the established PBR illumination/fog.
   vert=vert.replace(/\btag==3\b/g,'(tag==3||tag==48)');
   frag=frag.replace(/\btag==3\b/g,'(tag==3||tag==48)');
   if(name==='Foliage'&&typ!=='swe'){
    const anchor='vec3 normal=';
    if(frag.includes(anchor))frag=frag.replace(anchor,'if(tag==48){float sf=textureLod(grit,P.xy*.31+P.z*.083,1.).g;float f=smoothstep(.12,.49,dot(c,vec3(.26,.60,.14))+.17*max(n.z,0.)+.20*(sf-.5));c=mix(c,vec3(.76,.82,.88)*(.90+.17*sf),f*.77);}\n '+anchor);
   } else if(name==='Foliage'&&typ==='swe'){
    // Native same-geometry Vargasen 812m replay: the dense new needles
    // needed a restrained supplemental frost lift to match the old atlas.
    const anchor='vec3 normal=';
    if(frag.includes(anchor))frag=frag.replace(anchor,'if(tag==48){float sf=textureLod(grit,P.xy*.31+P.z*.083,1.).g;float up=max(n.z,0.);float f=smoothstep(.07,.33,dot(c,vec3(.26,.60,.14))+.23*up+.16*(sf-.5));float amount=.46*f+.13*smoothstep(.57,.89,sf)*sqrt(up);vec3 cap=vec3(.74,.81,.87)*(.89+.17*sf);c=mix(c,max(c,cap),amount);}\n '+anchor);
   }
  }
  if(name==='Forest edge'&&(worldMode||typ==='alp')){
   // Existing tint.w was unused for tree cards (still used as tuft atlas
   // index); value 2 marks a cold crown. Reuse identical photographs,
   // UVs, cutout alpha, bounds and instance attribute layout.
   if(vert.includes('int index=int(bounds.w);')&&frag.includes('float shadow=sceneryVisibility')){
    vert=vert.replace('void main(){','flat out float naturalFrost;\nvoid main(){').replace('int index=int(bounds.w);','int index=int(bounds.w); naturalFrost=(index<10&&tint.w>1.5)?1.:0.;');
    frag=frag.replace('void main(){','flat in float naturalFrost;\nvoid main(){').replace('float shadow=sceneryVisibility','if(naturalFrost>.5){float sf=textureLod(grit,P.xy*.31+P.z*.083,1.).g;float f=smoothstep(.12,.49,dot(c,vec3(.26,.60,.14))+.17*max(n.z,0.)+.20*(sf-.5));c=mix(c,vec3(.76,.82,.88)*(.90+.17*sf),f*.77);}\n float shadow=sceneryVisibility');
   }
  }
  return [vert,frag];
 }
 return Object.freeze({build,nearGroup,cardGroup,cardFrost,shader,variant,decode,FIRST,COUNT:EXTRA.length,enabled});
})();
globalThis.RallyNaturalTrees=RallyNaturalTrees;
