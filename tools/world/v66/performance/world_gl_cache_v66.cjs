/* Exact state elision in the private Open World WebGL context. GL locations
   are stable through a linked program; only skip exact identical writes to
   same active program. No changed texture/lighting/pass/lens values. */
function RallyWorldGLCacheV66(gl,canvas){
 const native={},installed=[],cache=new Map();let active;const stats={uniformCalls:0,uniformSkipped:0,programCalls:0,programSkipped:0};
 function wrap(name,fn){const orig=gl[name];if(typeof orig!=='function')return;const descriptor=Object.getOwnPropertyDescriptor(gl,name);Object.defineProperty(gl,name,{configurable:true,writable:true,value:fn(orig.bind(gl))});native[name]=descriptor;installed.push(name);}
 function exact(a,b){return Object.is(a,b);}
 function save(loc,kind,a,b,c,d){stats.uniformCalls++;let rec=cache.get(loc);if(rec&&rec.program===active&&rec.kind===kind&&exact(rec.a,a)&&exact(rec.b,b)&&exact(rec.c,c)&&exact(rec.d,d)){stats.uniformSkipped++;return false;}if(!rec)cache.set(loc,rec={});rec.program=active;rec.kind=kind;rec.a=a;rec.b=b;rec.c=c;rec.d=d;return true;}
 function saveArray(loc,kind,data){stats.uniformCalls++;if(!data||typeof data.length!=='number'){cache.delete(loc);return true;}let rec=cache.get(loc),match=rec&&rec.program===active&&rec.kind===kind&&rec.array?.length===data.length;if(match){const a=rec.array;let same=true;for(let i=0;i<a.length;i++)if(!exact(a[i],data[i])){same=false;break;}if(same){stats.uniformSkipped++;return false;}}if(!rec)cache.set(loc,rec={});rec.program=active;rec.kind=kind;let a=rec.array;if(!a||a.length!==data.length)a=rec.array=new Float64Array(data.length);for(let i=0;i<a.length;i++)a[i]=data[i];return true;}
 try{
  wrap('useProgram',call=>function(p){stats.programCalls++;if(p===active){stats.programSkipped++;return;}call(p);active=p;});
  wrap('linkProgram',call=>function(...v){cache.clear();return call(...v);});
  wrap('uniform1i',call=>function(loc,a){if(loc===null||save(loc,1,a))return loc===null?undefined:call(loc,a);});
  wrap('uniform3f',call=>function(loc,a,b,c){if(loc===null||save(loc,2,a,b,c))return loc===null?undefined:call(loc,a,b,c);});
  wrap('uniform4f',call=>function(loc,a,b,c,d){if(loc===null||save(loc,3,a,b,c,d))return loc===null?undefined:call(loc,a,b,c,d);});
  for(const [name,kind] of [['uniform3fv',4],['uniform4fv',5]])wrap(name,call=>function(loc,data){if(loc===null)return;if(arguments.length!==2){cache.delete(loc);return call(...arguments);}if(saveArray(loc,kind,data))return call(loc,data);});
  wrap('uniformMatrix4fv',call=>function(loc,transpose,data){if(loc===null)return;if(arguments.length!==3||transpose){cache.delete(loc);return call(...arguments);}if(saveArray(loc,6,data))return call(loc,transpose,data);});
  // Any setter not covered above must invalidate a previous cached record
  // for that location even if another subsystem starts using it later.
  for(const name of ['uniform1f','uniform2f','uniform2i','uniform3i','uniform4i','uniform1fv','uniform2fv','uniform1iv','uniform2iv','uniform3iv','uniform4iv','uniform1ui','uniform2ui','uniform3ui','uniform4ui','uniform1uiv','uniform2uiv','uniform3uiv','uniform4uiv','uniformMatrix2fv','uniformMatrix3fv','uniformMatrix2x3fv','uniformMatrix2x4fv','uniformMatrix3x2fv','uniformMatrix3x4fv','uniformMatrix4x2fv','uniformMatrix4x3fv'])wrap(name,call=>function(loc,...args){cache.delete(loc);return call(loc,...args);});
 }catch(_){for(const name of installed.reverse()){const d=native[name];if(d)Object.defineProperty(gl,name,d);else delete gl[name];}return null;}
 canvas?.addEventListener?.('webglcontextrestored',()=>{cache.clear();active=undefined;});
 return stats;
}
if(typeof module!=='undefined')module.exports=RallyWorldGLCacheV66;
