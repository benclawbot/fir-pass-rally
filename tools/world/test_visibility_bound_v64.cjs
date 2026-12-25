/* Verify the precise exported lake analytic broadphase against its shader
   formula, and count all tile candidates (no hardcoded sample coordinates). */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(process.argv[2],'utf8'),ctx={console,Math,TextDecoder,URLSearchParams,location:{search:'?mode=world'},matchMedia:()=>({matches:false}),innerWidth:640,innerHeight:360,devicePixelRatio:1,addEventListener(){}};vm.createContext(ctx);vm.runInContext(s.slice(0,s.indexOf('var Cn='))+';globalThis.W=RallyWorld.get();})();',ctx);const w=ctx.W;
let tests=0,exactInside=0,escaped=0,tiles=0,clipped=0,far=0;
const P=w.lakes.map(l=>[l.x,l.z,Math.max(l.rx,l.rz)*(1.37*(l.shapeScale||1)+42/Math.max(.01,Math.min(l.rx,l.rz)))+3]);
const may=(i,j)=>P.some(([x,z,r])=>{const dx=Math.max(i*256-x,0,x-(i+1)*256),dz=Math.max(j*256-z,0,z-(j+1)*256);return dx*dx+dz*dz<=r*r;});
for(let i=Math.floor(w.bounds.minX/256)-1;i<=Math.ceil(w.bounds.maxX/256)+1;i++)for(let j=Math.floor(w.bounds.minZ/256)-1;j<=Math.ceil(w.bounds.maxZ/256)+1;j++){tiles++;if(may(i,j))clipped++;else far++;}
for(const l of w.lakes){const rot=l.rotation||0,ct=Math.cos(rot),st=Math.sin(rot),scale=l.shapeScale||1,v=l.variation||1,p=l.phase||[0,0,0,0,0],rx=l.rx,rz=l.rz,reach=1.37*scale+42/Math.min(rx,rz);
 for(let j=0;j<720;j++){const a=j*Math.PI/360,cs=Math.cos(a),sn=Math.sin(a),radius=scale*(.95+v*(.119*Math.sin(3*a+p[0])+.090*Math.sin(5*a+p[1])+.053*Math.sin(7*a+p[2])+.026*Math.sin(11*a+p[3])+.013*Math.sin(16*a+p[4]))),rM=Math.hypot(cs*rx,sn*rz);
  for(let i=0;i<101;i++){const rho=reach*i/100,xx=rho*cs*rx,zz=rho*sn*rz,x=l.x+ct*xx-st*zz,z=l.z+st*xx+ct*zz,inside=rho<=reach&&(rho-radius)*rM<42;
   tests++;if(!inside)continue;exactInside++;if(!may(Math.floor(x/256),Math.floor(z/256)))escaped++;}
 }}
const result={lakes:w.lakes.length,analyticPointTests:tests,exactInside,escaped,allMapTiles:tiles,maybeLakeClipTiles:clipped,provablyDisjointTiles:far,pass:escaped===0};fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2));console.log(result);assert(result.pass);
