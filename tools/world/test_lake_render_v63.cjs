'use strict';
const assert=require('assert/strict'),G=require('./geography.js'),L=require('./lake.js'),R=require('./render.js'),w=G.create(61);
let lakes=0,vertices=0,triangles=0,bytes=0,maxAreaError=0,maxBoundaryError=0;
for(const l of w.lakes){const g=L.build(w,l,true),v=g.vertices,n=l.shoreline.length;assert.equal(g.count,n);assert(v.length%20===0&&v.every(Number.isFinite));assert(g.water.every(i=>i<v.length/20)&&g.land.every(i=>i<v.length/20));let area=0;
 for(let i=0;i<n;i++){const o=i*20,p=l.shoreline[i];maxBoundaryError=Math.max(maxBoundaryError,Math.hypot(v[o]-p.x,v[o+1]-p.z));assert(Math.abs(v[o+2]-l.level-.014)<.0002);assert(v[o+11]===59);}
 for(let i=0;i<g.water.length;i+=3){const a=g.water[i]*20,b=g.water[i+1]*20,c=g.water[i+2]*20;area+=Math.abs((v[b]-v[a])*(v[c+1]-v[a+1])-(v[b+1]-v[a+1])*(v[c]-v[a]))*.5;}
 const error=Math.abs(area-l.area)/Math.max(l.area,1);maxAreaError=Math.max(maxAreaError,error);assert(error<.0005);
 for(const i of g.land){assert(v[i*20+11]===2);assert(v[i*20+16]===0);}
 lakes++;vertices+=v.length/20;triangles+=(g.water.length+g.land.length)/3;bytes+=v.byteLength+g.water.byteLength+g.land.byteLength;
}
assert(maxBoundaryError<.002);
const m=[2,1,3,0,0,6,2,1,4,0,8,2,3,5,7,1],p=[1.7,-8.1,4.2,1],level=3.5,mm=L.reflectedMatrix(m,level),mul=(a,b)=>[0,1,2,3].map(i=>a[i]*b[0]+a[i+4]*b[1]+a[i+8]*b[2]+a[i+12]*b[3]);
assert.deepEqual(mul(mm,p).map(v=>Math.round(v*1e9)),mul(m,[p[0],p[1],2*level-p[2],1]).map(v=>Math.round(v*1e9)));
// Defensive shader contract: a missing/zero uniform array may never  punch
// terrain holes. Actual native combined-trace replay independently tests it.
const stub='void main(){if(tag==2){c=C;}else if(tag>=50&&tag<=58){c=C;}else if(tag==59){c=C;}else if(tag==22||tag==27){c=C;}}';
const fragment=L.shade('Forest floor',stub);
assert(fragment.includes('if(a.z<=1.||a.w<=1.||dot(b.xy,b.xy)<.5)continue;'),'zero lake-array guard missing');
assert(fragment.includes('vec3 bottom=lakeBed(bed,C.b)')&&fragment.includes('vec3 bank=lakeBed(P.xy,st)'), 'bank and bed must share substrate');
console.log(JSON.stringify({lakes,vertices,triangles,totalImmutableBytes:bytes,maxAreaError,maxBoundaryError,reflection:'horizontal matrix exact'},null,2));
