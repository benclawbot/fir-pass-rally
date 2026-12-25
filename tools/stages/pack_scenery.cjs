/* Offline texture packer. Requires sharp and ffmpeg with the Radiance decoder.
   node tools/stages/pack_scenery.cjs <material-cache>
   Inputs, sizes and attribution are documented in SCENERY.md. No game build
   needs this step unless the source maps or texture encoding change. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const sharp=require('sharp'),{createHash}=require('node:crypto');
const cache=path.resolve(process.argv[2]||'material-cache');
const dst=path.resolve(__dirname,'../../dist/assets/scenery');
const skies={fir:['misty_pines',2],fin:['rural_asphalt_road',4],por:['clarens_midday',4],
 sar:['autumn_hill_view',4],alp:['alps_field',2],swe:['horn-koppe_snow',4],
 ger:['belfast_open_field',4],wal:['kloofendal_overcast',4]};
const surfaces={fir:'worn_asphalt',fin:'gravel_road',por:'gravelly_sand',
 sar:'rocky_trail_02',alp:'worn_asphalt',swe:'snow_04',
 ger:'gravel_concrete_02',wal:'brown_mud_rocks_01'};
const terrain={fir:'leaves_forest_ground',fin:'aerial_grass_rock',por:'aerial_grass_rock',
 sar:'dry_ground_rocks',alp:'mossy_rock',swe:'snow_03',ger:'aerial_grass_rock',wal:'aerial_grass_rock'};
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));
const open=(id,kind='Diffuse')=>sharp(path.join(cache,id+'_'+kind+'_1k.jpg'));
const asRaw=(data,width,height=width)=>sharp(data,{raw:{width,height,channels:3}});
const jpg=(img,quality=86)=>img.jpeg({quality,chromaSubsampling:'4:4:4',mozjpeg:true}).toBuffer();
const webp=(img,quality=86)=>img.webp({quality,alphaQuality:89,effort:5}).toBuffer();
const paths={};
async function save(name,data,ext){
 const digest=createHash('sha256').update(data).digest('hex').slice(0,14);
 const file=name+'-'+digest+'.'+ext;
 fs.writeFileSync(path.join(dst,file),data);
 paths[name]='scenery/'+file;
 console.log(file,Math.round(data.length/1024)+' KiB');
 return paths[name];
}
function skyline(id,k){
 // Only keep the elevation range that can be seen from the cockpit.
 // Maintain a full period around the horizon and the true aspect of the sky.
 const width=1024*k,height=width/2;
 const buf=execFileSync('ffmpeg',['-v','error','-i',path.join(cache,id+'_hdri_'+k+'k.hdr'),
  '-pix_fmt','gbrpf32le','-f','rawvideo','-'],{maxBuffer:width*height*12+4096,windowsHide:true});
 const src=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4);
 const N=width*height;
 if(src.length!==3*N)throw Error('Unexpected panorama size '+id);
 const top=height*3/16,rows=height*7/16;
 let energy=0;
 for(let i=N*3/8;i<N*15/32;i+=8)energy+=Math.log(.0001+src[i]);
 const exposure=1.18/Math.exp(energy*256/(3*N));
 const rgb=Buffer.alloc(width*rows*3);
 for(let i=0;i<rgb.length/3;i++){
  const p=top*width+i;
  const y=(.213*src[p+2*N]+.715*src[p]+.072*src[p+N])*exposure;
  // A luminance shoulder retains chroma in clouds without clipping the sun.
  const gain=exposure*(1+.044*y)/(.62+y);
  for(let c=0;c<3;c++)rgb[i*3+c]=clamp(255*Math.pow(Math.max(0,src[p+N*((c+2)%3)]*gain),.46));
 }
 return asRaw(rgb,width,rows);
}
async function surface(id){
 // Assign the most accurately preserved channel to the gravel value. Red
 // and blue hold tangent-space slope. Bake diffuse cavity occlusion here.
 const [normal,ao,grey]=await Promise.all([open(id,'nor_gl').removeAlpha().raw().toBuffer(),
  open(id,'AO').greyscale().raw().toBuffer(),open(id).greyscale().raw().toBuffer()]);
 if(normal.length!==3*grey.length||grey.length!==1024*1024)throw Error(id);
 let avg=0,sq=0;
 for(let i=0;i<grey.length;i++){const v=grey[i]*(.55+.45*ao[i]/255);avg+=v;sq+=v*v}
 avg/=grey.length;
 const scale=31/Math.max(7,Math.sqrt(sq/grey.length-avg*avg));
 for(let i=0;i<grey.length;i++){
  normal[3*i+2]=normal[3*i+1];
  normal[3*i+1]=clamp(128+(grey[i]*(.55+.45*ao[i]/255)-avg)*scale);
 }
 return asRaw(normal,1024);
}
async function fans(){
 // Cell bounds measured from transparent gaps. All people have a common
 // baseline, isolation border and physical aspect ratio.
 const cuts=[[21,235,399,597,783,982,1154,1343,1536],[14,207,406,584,764,973,1154,1351,1536]];
 const layers=[];
 for(let row=0;row<2;row++)for(let col=0;col<8;col++){
  const left=cuts[row][col],width=cuts[row][col+1]-left;
  const figure=await sharp(path.join(cache,'fans.png')).extract({left,top:row*512,width,height:512})
    .resize(144,320,{fit:'contain',background:'#00000000'}).png().toBuffer();
  layers.push({input:figure,left:144*col,top:320*row});
 }
 return sharp({create:{width:1152,height:640,channels:4,background:'#00000000'}}).composite(layers);
}
async function main(){
 fs.mkdirSync(dst,{recursive:true});
 const common={};
 if(fs.existsSync(path.join(cache,'fans.png')))common.peopleMap=await save('fans',await webp(await fans(),89),'webp');
 if(fs.existsSync(path.join(cache,'tufts.png')))common.vergeMap=await save('tufts',await webp(sharp(path.join(cache,'tufts.png')).resize(1024,1024),89),'webp');
 // The packed alpha atlases can also be reused from a clean checkout.
 for(const [uniform,stem] of [['peopleMap','fans'],['vergeMap','tufts']]){
  if(!common[uniform])common[uniform]='scenery/'+fs.readdirSync(dst).find(n=>n.startsWith(stem+'-'));
  if(!fs.existsSync(path.join(dst,path.basename(common[uniform]))))throw Error('Missing '+stem+' atlas');
 }
 common.rockMap=await save('stone',await webp(open('mossy_rock'),89),'webp');
 common.shingleMap=await save('shingle',await webp(open('rock_ground_02'),90),'webp');
 const previous=fs.existsSync(path.join(dst,"manifest.json"))?JSON.parse(fs.readFileSync(path.join(dst,"manifest.json"),"utf8")):null;
 const stages={};
 for(const [key,[pano,size]] of Object.entries(skies)){
  const sky=await save('sky-'+key,await jpg(skyline(pano,size),87),'jpg');
  const road=surfaces[key],soil=terrain[key];
  const scan=paths[road]||await save(road,await jpg(await surface(road),82),'jpg');
  const ground=soil==='mossy_rock'?common.rockMap:paths[soil]||await save(soil,await webp(open(soil),89),'webp');
  stages[key]={skyMap:sky,roadScan:scan,groundMap:ground};
  const radiance=previous?.stages?.[key]?.skyRadiance;
  if(radiance&&fs.existsSync(path.join(dst,path.basename(radiance))))stages[key].skyRadiance=radiance;
 }
 fs.writeFileSync(path.join(dst,'manifest.json'),JSON.stringify({common,stages},null,2)+'\n');
}
main().catch(err=>{console.error(err);process.exitCode=1});
