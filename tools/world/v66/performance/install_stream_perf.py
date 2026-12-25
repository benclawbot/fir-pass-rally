#!/usr/bin/env python3
"""Exact typed foliage stream packing and redundant VAO state removal."""
from pathlib import Path
import sys,re
def rep(s,a,b):
 if s.count(a)!=1:raise ValueError('Expected unique anchor '+a[:120]+' count '+str(s.count(a)))
 return s.replace(a,b)
def patch(s):
 if 'function foliagePush12(' in s:return s
 mat=re.search(r' const plantStreams=\{groups:Array.from\(\{length:(\d+)\},\(\)=>\[\]\),crowns:\[\],brush:\[\],blades:\[\],cpu:new Float32Array\(32768\),allocation:0\};',s)
 if not mat:raise ValueError('Plant stream schema changed; verify new instance attributes')
 a=mat.group(0);groupCount=mat.group(1)
 b=""" // Exact reusable Float32 streams. Every value was already converted
 // to Float32 at upload; perform that conversion once at append time,
 // then copy typed rows instead of boxing/unboxing thousands of Numbers.
 function foliageReserve(s,n){let at=s.length,need=at+n;if(need>s.data.length){let size=s.data.length;while(size<need)size*=2;const d=new Float32Array(size);d.set(s.data.subarray(0,at));s.data=d;}s.length=need;return at;}
 function foliagePush12(a,b,c,d,e,f,g,h,i,j,k,l){let o=foliageReserve(this,12),v=this.data;
  v[o]=a;v[o+1]=b;v[o+2]=c;v[o+3]=d;v[o+4]=e;v[o+5]=f;v[o+6]=g;v[o+7]=h;v[o+8]=i;v[o+9]=j;v[o+10]=k;v[o+11]=l;}
 function foliagePush16(a,b,c,d,e,f,g,h,i,j,k,l,m,n,p,q){let o=foliageReserve(this,16),v=this.data;
  v[o]=a;v[o+1]=b;v[o+2]=c;v[o+3]=d;v[o+4]=e;v[o+5]=f;v[o+6]=g;v[o+7]=h;v[o+8]=i;v[o+9]=j;v[o+10]=k;v[o+11]=l;v[o+12]=m;v[o+13]=n;v[o+14]=p;v[o+15]=q;}
 const stream=n=>({length:0,data:new Float32Array(n===12?256:1024),push:n===12?foliagePush12:foliagePush16});
 const configuredPlantVAOs=new Set;
 const plantStreams={groups:Array.from({length:26},()=>stream(12)),crowns:stream(16),brush:stream(16),blades:stream(16),cpu:new Float32Array(32768),allocation:0};"""
 s=rep(s,a,b.replace("length:26","length:"+groupCount))
 s=rep(s,'if(a.length)cpu.set(a,at);','if(a.length)cpu.set(a.data.subarray(0,a.length),at);')
 s=rep(s,' const attributes=(n,stride,base)=>{for(let k=0;k<n;k++){gl.enableVertexAttribArray(5+k);gl.vertexAttribPointer(5+k,4,gl.FLOAT,false,stride,base+k*16);gl.vertexAttribDivisor(5+k,1);}};',""" const attributes=(vao,n,stride,base)=>{const fresh=!configuredPlantVAOs.has(vao);for(let k=0;k<n;k++){if(fresh)gl.enableVertexAttribArray(5+k);gl.vertexAttribPointer(5+k,4,gl.FLOAT,false,stride,base+k*16);if(fresh)gl.vertexAttribDivisor(5+k,1);}if(fresh)configuredPlantVAOs.add(vao);};""")
 s=rep(s,'attributes(4,64,offsets[i]);','attributes(cfg.cardVAO,4,64,offsets[i]);')
 s=rep(s,'attributes(3,48,offsets[i+3]);','attributes(cfg.plantVAO,3,48,offsets[i+3]);')
 return s
for v in sys.argv[1:]:
 p=Path(v);s=p.read_text();n=patch(s)
 if n!=s:p.write_text(n);print('Updated',p)
