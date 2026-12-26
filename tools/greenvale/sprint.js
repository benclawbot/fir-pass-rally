// Greenvale Sprint. All coordinates use the existing seeded road and contact data.
const Greenvale=(()=>{
 const active=typeof location!=='undefined'&&new URLSearchParams(location.search).get('mode')==='world'&&new URLSearchParams(location.search).get('event')==='greenvale';
 const distances=[205,390,570,755,940,1090,1245,1410,1580,1745];
 const key='rallyWorld.greenvale.310.v1';
 let route,owner,elapsed=0,next=0,best=0,record=false,element,summary='';
 function gates(world){
   if(owner===world)return route;
   const points=world.edges[310].points;
   route=distances.map(m=>{
     const i=points.findIndex(p=>p.distance>=m),a=points[i-1],b=points[i],k=(m-a.distance)/(b.distance-a.distance);
     const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
     return {x:a.x+dx*k,z:a.z+dz*k,fx:dx/len,fz:dz/len};
   });
   owner=world;return route;
 }
 function spawn(world){
   gates(world);
   const p=world.edges[310].points[30],a=route[0];
   return {...world.spawn(p.x,p.z),heading:Math.atan2(a.x-p.x,a.z-p.z)};
 }
 function reset(){
   next=0;elapsed=0;record=false;summary='';
   try{best=Number(localStorage.getItem(key))||0}catch{}
 }
 function tick(car,old,x,z,dt){
   if(next>=distances.length)return;
   const g=gates(car.c.world)[next];
   const a=(old.x-g.x)*g.fx+(old.y-g.z)*g.fz,b=(x-g.x)*g.fx+(z-g.z)*g.fz;
   if(next>0)elapsed+=dt;
   if(a>0||b<=0||b<=a)return;
   const f=-a/(b-a);
   const across=(old.x+(x-old.x)*f-g.x)*g.fz-(old.y+(z-old.y)*f-g.z)*g.fx;
   if(Math.abs(across)>5.05)return;
   if(!next)elapsed=dt*(1-f);
   if(++next===distances.length){
     elapsed-=dt*(1-f);record=!best||elapsed<best;
     if(record){best=elapsed;try{localStorage.setItem(key,String(elapsed))}catch{}}
   }
 }
 function hud(car){
   if(!element){
     element=document.createElement('div');element.id='greenvale-split';
     element.style.cssText='position:fixed;top:max(6%,48px);left:50%;transform:translateX(-50%);background:#0b1b22dc;border-left:4px solid #ff862e;padding:8px 14px;color:white;font:700 clamp(11px,1.2vw,16px) monospace;white-space:nowrap;pointer-events:none;text-align:center;line-height:1.55;letter-spacing:.04em;z-index:3';
     document.getElementById('hud').appendChild(element);
   }
   element.hidden=Se||!In;
   const p=car.c.pose,g=route[next],d=g?Math.round(Math.hypot(g.x-p.x,g.z-p.y)):0;
   const bearing=g?Math.atan2(g.x-p.x,g.z-p.y)-p.heading:0,delta=Math.atan2(Math.sin(bearing),Math.cos(bearing));
   const arrow=Math.abs(delta)>1.9?'TURN BACK':delta<-.22?'↖':delta>.22?'↗':'↑';
   const medal=elapsed<=60?'GOLD':elapsed<=75?'SILVER':elapsed<=95?'BRONZE':'FINISH';
   const top=next===0?'GREENVALE  /  1.54 KM':g?'GREENVALE  /  '+next+' OF '+distances.length:medal+'  /  '+Di(elapsed);
   const bottom=!next?'Cross the arch to start':g?arrow+'  '+d+' m   ·   '+Di(elapsed):(record?'New best':'Best '+Di(best))+'   ·   R to retry';
   if(summary===top+bottom)return;
   summary=top+bottom;
   element.innerHTML='<span style="color:#ffcd68">'+top+'</span><br>'+bottom;
 }
 // Each structural part is a six-faced solid. Local X points across the road.
 function geometry(w,ix,iz,out,quad,height){
   if(!active)return;
   const cream=[.99,.96,.81],ember=[1,.32,.056],ink=[.048,.107,.145],aqua=[.10,.86,.79];
   const uv=[[0,0],[1,0],[1,1],[0,1]];
   gates(w).forEach((g,j)=>{
     if(Math.floor(g.x/256)!==ix||Math.floor(g.z/256)!==iz)return;
     const arch=j===0||j===distances.length-1;
     const base=height(w,g.x,g.z),accent=arch?ember:aqua;
     const point=(x,y,z)=>[g.x+x*g.fz+z*g.fx,g.z-x*g.fx+z*g.fz,base+y];
     function box(x,y,z,width,h,d,color,slant=0){
       const v=[];
       for(const u of [-1,1])for(const r of [-1,1])for(const f of [-1,1])v.push(point(x+u*width/2+r*slant*.5,y+r*h/2,z+f*d/2));
       for(const ids of [[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6],[0,1,3,2],[4,6,7,5]])quad(out,ids.map(i=>v[i]),color,uv,40);
     }
     for(const side of [-1,1]){
       const x=5.32*side,foot=point(x,0,0),floor=height(w,foot[0],foot[1])-base-.35;
       const h=arch?5.3:3.65;
       box(x,(floor+h)/2,0,.52,h-floor,.48,ink);
       box(x,floor+.56,0,.82,1.12,.76,ink);
       box(x,1.21,0,.58,.16,.55,cream);
       box(x,h-.61,0,.64,1.37,.56,accent);
       for(let i=0;i<3;i++)box(x,1.63+i*.32,-.255,.46,.15,.04,accent,-side*.22);
       if(arch){
         for(let i=0;i<3;i++){
           const lateral=(7.6+i*1.35)*side,p=point(lateral,0,1+i*2),y=height(w,p[0],p[1])-base;
           box(lateral,y+2.44,1+i*2,.082,5.16,.082,ink);
           box(lateral+side*.34,y+3.6,1+i*2,.68,2.64,.07,i===1?cream:ember,side*.14);
           box(lateral+side*.34,y+3.09,1+i*2-.05,.64,.16,.035,ink,side*.16);
         }
       }
     }
     if(!arch)return;
     box(0,5.10,0,11.35,1.38,.65,ink);box(0,4.46,0,11.36,.13,.68,ember);
     for(let s of [-1,1])for(let i=0;i<4;i++)box(s*(3.12+.55*i),5.14,-.344,.31,.96,.036,i===3?cream:ember,.39);
     const font={S:'111100111001111',T:'111010010010010',A:'010101111101101',R:'110101110101101',F:'111100110100100',I:'111010010010111',N:'101111111111101',H:'101101111101101'};
     const word=j?'FINISH':'START',pitch=.184;
     [...word].forEach((letter,k)=>[...font[letter]].forEach((v,i)=>{
       if(v==='1')box(((k-(word.length-1)/2)*4+i%3-1)*pitch,5.14+(2-Math.floor(i/3))*pitch,-.36,pitch*.99,pitch*.99,.048,cream);
     }));
   });
 }
 return {active,spawn,tick,hud,geometry,reset,get state(){return {next,elapsed,record,best}}};
})();

