'use strict';
// Pure experimental planner only, NOT wired into production renderer.
// Same-frame budget is the existing distance LOD selection. Higher
// nearest-car quality is permitted only using actual donor savings.
// Initial/newly-visible or moving handoffs + separate enter/exit bands
// reduce switches; actual moving visual no-pop has NOT been verified.
function plan(cars,previous=null,opts={}){
 const enter=opts.enter??10,exit=opts.exit??14,donorEnter=opts.donorEnter??45,donorExit=opts.donorExit??39,hold=opts.hold??.55,now=opts.now??0;
 const items=cars.map(c=>({...c,current:c.base}));
 const total=(arr)=>arr.reduce((s,c)=>[s[0]+c.current.tri,s[1]+c.current.vert],[0,0]);
 const base=total(items),oldSeen=new Set(previous?.shown||[]),oldDonors=new Set(previous?.donors||[]);
 const finish=(focus=null,donors=[])=>({focus,donors,shown:items.map(c=>c.id),switched:(focus!==previous?.focus)?now:(previous?.switched??now),items:items.map(c=>({id:c.id,model:c.current.name,tri:c.current.tri,vert:c.current.vert})),base,total:total(items)});
 if(opts.small||opts.disabled||!items.length)return finish();
 const eligible=items.filter(c=>c.close&&c.base.name==='near'&&c.distance<=(c.id===previous?.focus?exit:enter));
 eligible.sort((a,b)=>(a.id===previous?.focus?-1:b.id===previous?.focus?1:a.distance-b.distance));
 let focus=eligible[0];if(!focus)return finish();
 // No visible parked-car upgrade: do not replace stable model in the
 // middle of a stationary camera inspection. First appearance or motion.
 if(focus.id!==previous?.focus&&oldSeen.has(focus.id)&&(!focus.moving||now-(previous?.switched??-1e9)<hold))return finish();
 const donors=items.filter(c=>c.id!==focus.id&&c.base.name==='near'&&c.far&&c.distance>=(oldDonors.has(c.id)?donorExit:donorEnter));
 donors.sort((a,b)=>(oldDonors.has(a.id)&&!oldDonors.has(b.id)?-1:!oldDonors.has(a.id)&&oldDonors.has(b.id)?1:b.distance-a.distance));
 const delta=[focus.close.tri-focus.base.tri,focus.close.vert-focus.base.vert];let saved=[0,0],chosen=[];
 for(const c of donors){if(c.base.tri<c.far.tri||c.base.vert<c.far.vert)continue;
  // Donor already demoted is stable, otherwise never downgrade a
  // stationary visible donor; require actual camera/car movement.
  if(!oldDonors.has(c.id)&&oldSeen.has(c.id)&&!c.moving)continue;
  chosen.push(c);saved[0]+=c.base.tri-c.far.tri;saved[1]+=c.base.vert-c.far.vert;
  if(saved[0]>=delta[0]&&saved[1]>=delta[1])break;
 }
 if(saved[0]<delta[0]||saved[1]<delta[1])return finish();
 focus.current=focus.close;for(const c of chosen)c.current=c.far;
 const result=finish(focus.id,chosen.map(c=>c.id));if(result.total[0]>base[0]||result.total[1]>base[1])throw Error('strict same-frame budget exceeded');
 return result;
}
module.exports={plan};
