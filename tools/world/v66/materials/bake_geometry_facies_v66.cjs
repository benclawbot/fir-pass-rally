/* Deterministic watershed from the released world's natural elevation.
   This is a surface-material proxy only; no new collision/elevation. */
'use strict';
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const src=fs.readFileSync(process.argv[2],'utf8'),ctx={console,Math,TextDecoder,URLSearchParams,location:{search:'?mode=world'},matchMedia:()=>({matches:false}),innerWidth:640,innerHeight:360,devicePixelRatio:1,addEventListener(){}};vm.createContext(ctx);vm.runInContext(src.slice(0,src.indexOf('var Cn='))+';globalThis.W=RallyWorld.get();})();',ctx);
const w=ctx.W,spacing=64,b=w.bounds,origin=[Math.floor(b.minX/spacing)*spacing-2*spacing,Math.floor(b.minZ/spacing)*spacing-2*spacing],NX=Math.ceil((b.maxX-origin[0])/spacing)+3,NZ=Math.ceil((b.maxZ-origin[1])/spacing)+3,M=NX*NZ,H=new Float32Array(M),S=new Float32Array(M);
const id=(i,j)=>Math.max(0,Math.min(NZ-1,j))*NX+Math.max(0,Math.min(NX-1,i)),cl=x=>Math.max(0,Math.min(1,x)),sm=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u);};
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)H[id(i,j)]=w.terrainHeight(origin[0]+i*spacing,origin[1]+j*spacing);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let k=id(i,j);S[k]=(.5*H[k]+.125*(H[id(i-1,j)]+H[id(i+1,j)]+H[id(i,j-1)]+H[id(i,j+1)]));}
const order=[...S.keys()].sort((a,b)=>S[b]-S[a]),acc=new Float64Array(M).fill(1),slopes=new Float32Array(M),relief=new Float32Array(M),curv=new Float32Array(M),dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
for(const k of order){let i=k%NX,j=(k/NX)|0,sum=0,links=[];for(const [dx,dz] of dirs){let a=i+dx,b=j+dz;if(a<0||a>=NX||b<0||b>=NZ)continue;let n=id(a,b),grade=(S[k]-S[n])/(spacing*Math.hypot(dx,dz));if(grade<=.00001)continue;let q=Math.pow(grade,1.5);sum+=q;links.push([n,q]);}if(sum>0)for(const [n,q] of links)acc[n]+=acc[k]*q/sum;
 slopes[k]=Math.hypot((H[id(i+1,j)]-H[id(i-1,j)])/(2*spacing),(H[id(i,j+1)]-H[id(i,j-1)])/(2*spacing));
 curv[k]=(S[id(i-1,j)]+S[id(i+1,j)]+S[id(i,j-1)]+S[id(i,j+1)])*.25-S[k];let avg=0,n=0;for(let dz=-3;dz<=3;dz+=2)for(let dx=-3;dx<=3;dx+=2){avg+=S[id(i+dx,j+dz)];n++;}relief[k]=avg/n-S[k];
}
const values=new Uint8Array(M*2),raw=new Float32Array(M*4),stats={samples:M,heightMin:Infinity,heightMax:-Infinity,moistureSum:0,runoffSum:0,rockSum:0,depositionSum:0};
for(let k=0;k<M;k++){
 const slope=slopes[k],ridge=sm(-.35,8.0,-relief[k]),valley=sm(-.7,9.0,relief[k]),basin=sm(-.2,2.7,curv[k]),A=acc[k],twi=Math.log((A+1)/(slope+.065)),a=sm(.7,4.4,Math.log(A+1));
 const wet=cl(.12+.48*sm(2.0,6.6,twi)+.27*valley+.15*basin-.27*ridge-.24*sm(.19,.69,slope));
 const flow=cl((.14+.86*a)*(.43+.37*valley+.20*basin)*(1-.27*sm(.32,.88,slope)));
 const rock=cl((.075+.64*sm(.10,.78,slope)+.36*ridge+.14*sm(.05,2.4,-curv[k]))*(1-.54*wet));
 const depos=cl(.035+.58*wet+.27*flow+.24*valley-.29*sm(.12,.68,slope));
 raw.set([wet,flow,rock,depos],k*4);stats.heightMin=Math.min(stats.heightMin,H[k]);stats.heightMax=Math.max(stats.heightMax,H[k]);
}
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
 const k=id(i,j),v=[];for(let m=0;m<4;m++){let n=.72*raw[k*4+m]+.07*(raw[id(i-1,j)*4+m]+raw[id(i+1,j)*4+m]+raw[id(i,j-1)*4+m]+raw[id(i,j+1)*4+m]);v.push(Math.round(cl(n)*15));}
 values[k*2]=(v[0]<<4)|v[1];values[k*2+1]=(v[2]<<4)|v[3];stats.moistureSum+=v[0]/15;stats.runoffSum+=v[1]/15;stats.rockSum+=v[2]/15;stats.depositionSum+=v[3]/15;
}
const output={origin,spacing,NX,NZ,sourceSHA256:crypto.createHash('sha256').update(src).digest('hex'),encoding:'two bytes per cell; 4-bit normalized wetness/runoff/exposure/deposition, bilinear interpolation',method:'MFD flow on smoothed actual V66 terrainHeight including new geometry relief/slope; visual-only proxy',stats,data:Buffer.from(values).toString('base64')};
fs.writeFileSync(process.argv[3],JSON.stringify(output));console.log(JSON.stringify({...stats,bytes:values.length,NX,NZ}));
