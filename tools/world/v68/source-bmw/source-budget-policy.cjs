"use strict";
// The ceiling is the prior desktop maximum: 12 cars x largest V67 near mesh.
const CAP=[585420,348072],RESERVE=[97570,58012];
function planSourceBudget(cars,previous=null,opts={}){
 const now=opts.now??0,enter=opts.enter??76,exit=opts.exit??90,minPromote=opts.minPromote??45,hold=opts.hold??.65,donorEnter=opts.donorEnter??58,donorExit=opts.donorExit??52;
 const items=cars.map(c=>({...c,current:c.base}));const totals=()=>items.reduce((a,c)=>[a[0]+c.current.tri,a[1]+c.current.vert],[0,0]);
 const base=totals(),oldSeen=new Set(previous?.shown||[]),oldDonors=new Set(previous?.donors||[]);
 const fit=(a,b)=>a[0]<=b[0]&&a[1]<=b[1];
 if(!fit(base,CAP))throw Error("V67 baseline exceeds fixed traffic ceiling");
 const out=(focus=null,donors=[],reason="baseline")=>({focus,donors,shown:items.map(c=>c.id),switched:focus!==previous?.focus?now:(previous?.switched??now),items:items.map(c=>({id:c.id,model:c.current.name,tri:c.current.tri,vert:c.current.vert})),base,total:totals(),cap:CAP.slice(),reason});
 if(opts.small||opts.disabled||!items.length)return out(null,[],"mobile/baseline");
 const safe=(c)=>c.onScreen===false||(c.distance>=minPromote&&(!Number.isFinite(c.screenFraction)||c.screenFraction<=.14)),canChange=(c)=>!oldSeen.has(c.id)||c.moving;
 let focus=items.find(c=>c.id===previous?.focus&&c.close);
 // Keep close-quality for already-visible focus until far enough or off-screen, even if smoothness guard changes.
 if(focus&&(focus.distance>exit||(!opts.headroom&&safe(focus)&&canChange(focus))))focus=null;
 if(focus&&opts.headroom&&focus.distance>=58&&safe(focus)&&canChange(focus)&&now-(previous?.switched??-1e9)>=hold){
  const other=items.filter(c=>c.id!==focus.id&&c.close&&c.distance<=enter&&c.distance<focus.distance-7&&(!oldSeen.has(c.id)||(safe(c)&&canChange(c))));
  other.sort((a,b)=>a.distance-b.distance);if(other.length)focus=other[0];
 }
 if(!focus&&opts.headroom&&now-(previous?.switched??-1e9)>=hold){
  const candidates=items.filter(c=>c.close&&c.distance<=enter&&(!oldSeen.has(c.id)||(safe(c)&&canChange(c))));
  candidates.sort((a,b)=>(a.onScreen===false)-(b.onScreen===false)||a.distance-b.distance||a.id-b.id);focus=candidates[0];
 }
 if(!focus)return out(null,[],"not ready or late visible upgrade blocked");
 const retained=focus.id===previous?.focus,limit=retained?CAP:CAP.map((x,i)=>x-RESERVE[i]);
 focus.current=focus.close;
 const donors=items.filter(c=>c.id!==focus.id&&c.base.name==="near"&&c.far&&c.far.tri<=c.base.tri&&c.far.vert<=c.base.vert&&(c.onScreen===false||c.distance>=(oldDonors.has(c.id)?donorExit:donorEnter))&&(oldDonors.has(c.id)||canChange(c))).sort((a,b)=>(oldDonors.has(b.id)-oldDonors.has(a.id))||(a.onScreen===false?-1:0)-(b.onScreen===false?-1:0)||b.distance-a.distance||a.id-b.id);
 const taken=[];
 for(const c of donors){if(fit(totals(),limit))break;c.current=c.far;taken.push(c.id);}
 if(!fit(totals(),limit)){for(const c of items)c.current=c.base;return out(null,[],"hard cap fallback");}
 const result=out(focus.id,taken,"source focus");if(!fit(result.total,CAP)||result.items.filter(c=>c.model==="close").length>1)throw Error("traffic source budget invariant");
 return result;
}
if(typeof module!=="undefined")module.exports={planSourceBudget,CAP,RESERVE};
