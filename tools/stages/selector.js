/* Real in-game event selection. Links are shareable and a reload releases the old
   renderer/audio context before allocating the next one on memory-limited phones. */
function stageUI(){
 const current=RallyStage.active(),catalog=RallyStage.all,menu=V("stage-tour"),list=V("stage-list"),choose=V("stage-confirm");
 let picked=current,wasPaused=false,returnTo=null;
 const stageNumber=it=>"SS "+String(catalog.indexOf(it)+1).padStart(2,"0"),dist=it=>(it.length/1000).toFixed(2)+" km";
 const urlFor=it=>{const u=new URL(location.href);if(it.id==="fir-pass")u.searchParams.delete("stage");else u.searchParams.set("stage",it.id);return u.href};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function map(it,large){let ends=it.path.split(" "),first=ends[0].split(","),last=ends[ends.length-1].split(",");
  return '<svg viewBox="0 0 120 58" '+(large?'role="img" aria-label="Schematic of the playable route"':'aria-hidden="true"')+'><polyline points="'+it.path+'" fill="none" stroke="currentColor" stroke-width="'+(large?'1.8':'2.1')+'" stroke-linecap="round" stroke-linejoin="round"/><circle fill="#131719" stroke="#efc95f" stroke-width="1.1" cx="'+first[0]+'" cy="'+first[1]+'" r="2.4"/><circle fill="#efc95f" stroke="none" cx="'+last[0]+'" cy="'+last[1]+'" r="2.2"/></svg>'}
 function select(it){picked=it;for(let b of list.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.id===it.id));
  V("stage-map").innerHTML=map(it,true);V("stage-ranking").textContent=stageNumber(it)+"   /   "+dist(it);V("stage-region").textContent=it.event;V("stage-title").textContent=it.name;V("stage-summary").textContent=it.summary;V("stage-surface").textContent=it.surface+"  ·  "+it.condition;
  const pb=(()=>{try{return Number(localStorage.getItem(it.id==="fir-pass"?"firPass.v1":"firPass.tour.v1."+it.id))||0}catch{return 0}})();
  V("stage-pb").textContent=pb?"Personal best  "+Di(pb):"No stage time yet";choose.textContent=it.id===current.id?"Return to stage":"Load stage  →";
 }
 function close(){menu.hidden=true;if(!wasPaused&&Se&&!T.done)rt(false);returnTo?.focus?.()}
 function open(e){returnTo=e?.currentTarget;wasPaused=Se;if(!T.done&&!Se)rt(true);menu.hidden=false;select(current);V("stage-back").focus()}
 list.innerHTML=catalog.map(it=>'<button type="button" data-id="'+it.id+'" aria-pressed="false"><span class="route-thumb">'+map(it,false)+'</span><span><small>'+stageNumber(it)+' · '+esc(it.country)+'</small><b>'+esc(it.name)+'</b><em>'+esc(it.surface)+' · '+dist(it)+'</em></span></button>').join("");
 list.onclick=e=>{const b=e.target.closest("button");if(b)select(RallyStage.find(b.dataset.id))};
 for(let name of ["stage-open","stage-pause","stage-finish"])V(name).onclick=open;
 V("stage-back").onclick=close;choose.onclick=()=>picked.id===current.id?close():location.assign(urlFor(picked));
 menu.addEventListener("keydown",e=>{
   if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return}
   if(e.key==="Tab"){let f=Array.from(menu.querySelectorAll('button:not([disabled])')),first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
   e.stopPropagation()
 });
 if(current.id!=="fir-pass"){document.title=current.name+" • Fir Pass Rally";Ui(".brand b").textContent=current.name;Ui(".brand .mono").textContent=stageNumber(current)+"  /  "+dist(current).toUpperCase();Ui("#menu .stamp").textContent=stageNumber(current)+"  /  "+current.name;Ui("#finish .stamp").textContent=current.name+"  /  FINISH";V("road").setAttribute("aria-label",current.name+" 3D rally stage")}
}
