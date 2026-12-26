// Bake sky visibility and single-bounce diffuse irradiance from the terrain horizon.
const fs=require('fs'),src=fs.readFileSync('dist/rally.js','utf8');
const geo=src.slice(src.indexOf('(function(root,factory){const api=factory();if(typeof module'),src.indexOf('var RallyWorldAssets='));
const world=Function('module',geo+';return module.exports.create(61)')({exports:{}});
const w=251,h=142,stride=128,grid=new Float32Array(w*h),out=Buffer.alloc(w*h*4);
for(let j=0;j<h;j++)for(let i=0;i<w;i++)grid[i+j*w]=world.terrainHeight(i*stride-16000,j*stride-9000);
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const id=i+j*w,x=i*stride-16000,z=j*stride-9000;
 let blocked=0,bounce=[0,0,0];
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6;
  let slope=0,hit=0;
  for(let d=1;d<=18;d++){
   const u=Math.round(d*Math.cos(a)),v=Math.round(d*Math.sin(a));
   if(i+u<0||i+u>=w||j+v<0||j+v>=h)break;
   const s=(grid[id+u+v*w]-grid[id])/(stride*Math.hypot(u,v));
   if(s>slope){slope=s;hit=d}
  }
  const solid=slope/Math.sqrt(1+slope*slope)/12;
  blocked+=solid;
  const b=world.biomeMix(x+hit*stride*Math.cos(a),z+hit*stride*Math.sin(a));
  const albedo=[.19+.45*b.snow+.17*b.desert,.23+.48*b.snow+.08*b.desert,.12+.66*b.snow];
  for(let n=0;n<3;n++)bounce[n]+=solid*albedo[n];
 }
 for(let n=0;n<3;n++)out[id*4+n]=Math.round(255*(1-blocked+bounce[n]));
 out[id*4+3]=Math.max(0,Math.min(255,Math.round((grid[id]+256)/6)));
}
const pattern=/const terrainLight=decodeRallyBytes\("[A-Za-z0-9+/=]+"\);/;
if(!pattern.test(src))throw Error('Terrain light field missing');
const result=src.replace(pattern,'const terrainLight=decodeRallyBytes("'+out.toString('base64')+'");');
if(result===src)console.log('Terrain lighting is current.');
else if(process.argv.includes('--write'))fs.writeFileSync('dist/rally.js',result);
else throw Error('Lighting field out of date. Regenerate with --write and refresh the hashed entry.');
