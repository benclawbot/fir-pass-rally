/* Real in-game event selection. Only the selected driving pack is loaded after
   confirmation. Index thumbnails and the chosen photo are requested on opening. */
function stageUI(){
 const current=RallyStage.active(),catalog=RallyStage.all,menu=V("stage-tour"),list=V("stage-list"),choose=V("stage-confirm");
 let picked=current,wasPaused=false,returnTo=null,listed=false;
 // First two values are fingerprints of this stage's real V43 renderer capture,
 // never concept art. Fir/Fin/Por/Ita/Alp/Swe/Deu/Wal use start stations
 // 250/440/1580/750/266/875/295/720 m in trace_stage.cjs. Replay capture times
 // are 14.2/6.5/14.2/6.5/chase/14.2/2.3/6.5 s. The final two values give the
 // actual full-stage vertical range (metres) and 65 equally spaced z samples
 // from the physical driving road, normalized to 0–35. No pack fetch for browsing.
 const artwork={
  "fir-pass":["d6be30879d49","3ba420520108",10,"clsjcbdffeddgkjhfeehjjjmrqmhdcgnvzytmiea659eijie82015afjmnmhb8aej"],
  "ouninpohja":["c3e8f5c83ba9","24644df76801",22,"036aemjjkkkijd988a668bliknqtxsqnljkd99bdgjmpwwsqnlihhb876654579cf"],
  "fafe":["c0e0a984802a","0774140eb190",43,"dgikllmnopomkjhgec9865421001368bdgikmpstuwxyzzzzywtqonmlkihgjfeed"],
  "monte-lerno":["84a5e5fd6b3e","e6bb5b3a63c1",46,"47adgiknomkjhfdcbcdfimqtwxywvtqnljhfdc9766789bdeeb741001344579bei"],
  "turini-entrevaux":["a0da510e0301","51ab73fe7f9c",159,"011233445566778899abbcddefghhiijjkklmmnopqqrrssstttuuvvvvwwxxxyyz"],
  "vargasen":["b5a2c09c43a5","ab0fd334ec57",23,"0358bdfgjmpoligda74346789bdgnjkkkjheccdb99begijlortxzxvvtronmkhfd"],
  "panzerplatte":["00c0b4e0bc8e","777ea2a7a126",14,"16bgjlmptvsnifdb95200269diouxxvtrpnkjklmptwxzzxsle96688888abbbcfk"],
  "sweet-lamb":["2553b725d738","3cf5388a3afe",44,"suvwxyyzzyywvuqmjgeca8953222210001235679bdeghijlnqtwxyzzzyxvusqol"]
 };
 const seq=it=>String(catalog.indexOf(it)+1).padStart(2,"0"),stageNumber=it=>"SS "+seq(it),dist=it=>(it.length/1000).toFixed(2)+" km";
 const photo=(it,size)=>artwork[it.id]?"assets/stage-tour/roadbook/"+it.id+"-"+size+"-"+artwork[it.id][size==="scene"?0:1]+".webp":"";
 const urlFor=it=>{const u=new URL(location.href);if(it.id==="fir-pass")u.searchParams.delete("stage");else u.searchParams.set("stage",it.id);return u.href};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function routeTrace(it){
  const p=it.path.trim().split(/\s+/).map(v=>v.split(",").map(Number)).filter(a=>a.length===2&&a.every(Number.isFinite));
  if(p.length<2)return "";
  // Orient start → finish horizontally but preserve the handedness, real bends
  // and aspect ratio. The old fixed 120 × 58 north-up box wasted ~90% of the map.
  const first=p[0],end=p[p.length-1],dx=end[0]-first[0],dy=end[1]-first[1],mag=Math.hypot(dx,dy)||1,c=dx/mag,s=dy/mag;
  const local=p.map(([x,y])=>[(x-first[0])*c+(y-first[1])*s,-(x-first[0])*s+(y-first[1])*c]);
  const xx=local.map(pt=>pt[0]),yy=local.map(pt=>pt[1]),a=Math.min(...xx),b=Math.max(...xx),t=Math.min(...yy),u=Math.max(...yy);
  // Viewbox itself follows the route's true aspect; preserveAspectRatio avoids
  // distorted schematics at every breakpoint. Map panel has a restrained grid.
  const w=320,h=76,z=Math.min((w-24)/Math.max(.01,b-a),(h-17)/Math.max(.01,u-t));
  const pts=local.map(([x,y])=>[(w/2+(x-(a+b)/2)*z).toFixed(2),(h/2+(y-(t+u)/2)*z).toFixed(2)]);
  const q=pts[0],r=pts[pts.length-1],line=pts.map(n=>n.join(",")).join(" ");
  return '<svg viewBox="0 0 320 76" role="img" aria-label="'+esc(it.name)+', playable route from start to finish"><polyline points="'+line+'" fill="none" stroke="#0b1014" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+line+'" fill="none" stroke="#ffd148" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="4.2" fill="#89edbb" stroke="#12171c" stroke-width="1.5"/><rect x="'+(+r[0]-4.3)+'" y="'+(+r[1]-4.3)+'" width="8.6" height="8.6" fill="#f9faf5" stroke="#12171c" stroke-width="1.4"/></svg>';
 }
 function elevation(it){
  const info=artwork[it.id];if(!info)return "";
  const z=Array.from(info[3],s=>parseInt(s,36)),p=z.map((n,i)=>(3+194*i/(z.length-1)).toFixed(1)+","+(56-49*n/35).toFixed(1)).join(" ");
  // Profile axes deliberately differ: x = stage distance, y = local elevation.
  return '<svg viewBox="0 0 200 61" preserveAspectRatio="none" role="img" aria-label="Elevation along '+esc(it.name)+': '+info[2]+' metres of relief"><polygon points="3,60 '+p+' 197,60" fill="#204441" stroke="none"/><polyline points="'+p+'" fill="none" stroke="#8bdec7" stroke-width="2.3" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>';
 }
 function buildIndex(){
  if(listed)return;listed=true;
  V("stage-count").textContent=String(catalog.length).padStart(2,"0")+" stages";
  list.innerHTML=catalog.map(it=>{
   const country=it.id==="fir-pass"?"Original":it.country,img=photo(it,"index");
   return '<button type="button" data-id="'+esc(it.id)+'" aria-pressed="false" tabindex="-1" aria-label="'+esc(stageNumber(it)+', '+it.name+', '+country+'. '+it.surface+', '+dist(it))+'">'+(img?'<img class="rb-thumbnail" width="150" height="92" decoding="async" alt="" src="'+img+'">':'<span class="rb-thumbnail" aria-hidden="true"></span>')+'<span class="rb-row-copy"><small>'+stageNumber(it)+' <span>·</span> '+esc(country)+'</small><b>'+esc(it.name)+'</b></span><i class="rb-row-mark" aria-hidden="true"></i></button>';
  }).join("");
 }
 function select(it){
  picked=it;
  for(const b of list.querySelectorAll("button")){const match=b.dataset.id===it.id;b.setAttribute("aria-pressed",String(match));b.tabIndex=match?0:-1;}
  const staged=it.id===current.id,info=artwork[it.id],hero=V("stage-hero");
  // Sending each image URL only after an intentional preview keeps all seven
  // other full-size images off the network. If unavailable offline all routing,
  // route traces, profiles and actions still work without an image.
  if(hero.dataset.stage!==it.id){hero.dataset.stage=it.id;hero.style.backgroundImage=info?'url("'+photo(it,"scene")+'"),url("'+photo(it,"index")+'")':"none";}
  V("stage-map").innerHTML=routeTrace(it);V("stage-profile").innerHTML=elevation(it);
  V("stage-relief").textContent=info?info[2]+" m range":"";
  V("stage-ranking").textContent=stageNumber(it)+" / "+String(catalog.length).padStart(2,"0");
  V("stage-status").textContent=staged?"Current stage":"Preview";V("stage-status").dataset.loaded=String(staged);
  V("stage-region").textContent=it.event;V("stage-title").textContent=it.name;
  V("stage-distance").textContent=dist(it);V("stage-surface").textContent=it.surface;V("stage-conditions").textContent=it.condition;V("stage-summary").textContent=it.summary;
  const pb=(()=>{try{return Number(localStorage.getItem(it.id==="fir-pass"?"firPass.v1":"firPass.tour.v1."+it.id))||0}catch{return 0}})();
  V("stage-pb").textContent=pb>0?Di(pb):"Not set";choose.textContent=staged?"Return to stage":"Load stage";
 }
 function close(){menu.hidden=true;if(!wasPaused&&Se&&!T.done)rt(false);returnTo?.focus?.()}
 function open(e){
  returnTo=e?.currentTarget;wasPaused=Se;if(!T.done&&!Se)rt(true);
  buildIndex();menu.hidden=false;select(current);V("stage-briefing").scrollTop=0;
  const active=Array.from(list.querySelectorAll("button")).find(b=>b.dataset.id===current.id);
  active?.focus?.({preventScroll:true});active?.scrollIntoView?.({block:"nearest",inline:"nearest"});
 }
 list.onclick=e=>{const b=e.target.closest("button");if(b?.dataset.id){select(RallyStage.find(b.dataset.id));if(document.activeElement!==b)b.focus?.({preventScroll:true});}};
 // Only actual keyboard/controller focus, not mere pointer hover, changes the
 // preview. Clearing an old pad ring prevents two contradictory selections.
 menu.addEventListener("focusin",e=>{
  const b=e.target?.closest?.("button");if(!b)return;
  if(typeof padMenu!=="undefined"&&padMenu.scope==="tour"&&padMenu.focus!==b){padMenu.focus?.removeAttribute?.("data-pad-focus");padMenu.focus=b;}
  if(b.dataset.id&&b.dataset.id!==picked.id)select(RallyStage.find(b.dataset.id));
 });
 for(const name of ["stage-open","stage-pause","stage-finish"])V(name).onclick=open;
 V("stage-back").onclick=close;choose.onclick=()=>picked.id===current.id?close():location.assign(urlFor(picked));
 menu.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
  const here=document.activeElement;
  if(here?.dataset?.id){
   const buttons=Array.from(list.querySelectorAll("button")),at=buttons.indexOf(here);
   const inc=({ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1})[e.key];
   if(inc||e.key==="Home"||e.key==="End"){
    e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?buttons.length-1:(at+inc+buttons.length)%buttons.length,b=buttons[n];
    b.focus({preventScroll:true});if(picked.id!==b.dataset.id)select(RallyStage.find(b.dataset.id));b.scrollIntoView?.({block:"nearest",inline:"nearest"});
   }else if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)choose.focus();}
  }
  if(e.key==="Tab"){const first=V("stage-back"),last=choose;if(e.shiftKey&&here===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&here===last){e.preventDefault();first.focus();}}
  e.stopPropagation();
 });
 if(current.id!=="fir-pass"){document.title=current.name+" • Fir Pass Rally";Ui(".brand b").textContent=current.name;Ui(".brand .mono").textContent=stageNumber(current)+"  /  "+dist(current).toUpperCase();Ui("#menu .stamp").textContent=stageNumber(current)+"  /  "+current.name;Ui("#finish .stamp").textContent=current.name+"  /  FINISH";V("road").setAttribute("aria-label",current.name+" 3D rally stage")}
}
