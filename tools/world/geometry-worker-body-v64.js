/* Exact runtime-derived mesh worker. Double precision until the existing
   main-thread makeMesh does its one original Float32 conversion. */
(function(root){
'use strict';const fingerprint='__GEOMETRY_FINGERPRINT_V64__';let world=null;
root.onmessage=e=>{const msg=e.data;try{
 if(msg.type==='init'){world=root.WorldGeography.create(msg.seed);root.postMessage({type:'ready',fingerprint});return;}
 if(msg.type!=='tile'||!world)throw Error('geometry worker not initialized');
 const terrain=root.WorldRender.makeTerrain(world,msg.ix,msg.iz,msg.detail,true),road=root.WorldRender.makeRoad(world,msg.ix,msg.iz);
 const a=Float64Array.from(terrain),b=Float64Array.from(road),c=Float64Array.from(road.transition||[]);
 root.postMessage({type:'result',id:msg.id,terrain:a,gridN:terrain.gridN,road:b,transition:c},[a.buffer,b.buffer,c.buffer]);
 }catch(error){root.postMessage({type:'error',message:String(error?.message||error)});}
};
})(globalThis);
