/* RALLY_GENUINE_PANE_CRACK_V3: cosmetic laminated-glass stress fractures.
 * Severity derives from chassis-zone telemetry, not a fabricated glass contact.
 * The existing ray-plane Windscreen shader and its opaque-cabin depth test
 * remain responsible for projection and visibility. */
const RallyCabinGlassDamage=(()=>{
 'use strict';
 const clean=Object.freeze([0,0,0,0]);
 const amount=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
 const smooth=(lo,hi,x)=>{const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u)};
 function uniforms(s){
  if(!s||!(s.mode==='surface'||s.mode==='full'))return clean;
  const cat=s.criticalImpact===true&&amount(s.catastrophicSeverity)>0?s.catastrophicZone:null;
  const severe=zone=>smooth(s.wrecked ? .31 : .43,.86,Math.max(amount(s[zone]),cat===zone?1:0));
  const front=severe('front'),left=Math.max(severe('left'),front*.90),right=Math.max(severe('right'),front*front*.58);
  if(!(left>0||right>0))return clean;
  return [left,right,0,0];
 }
 return Object.freeze({uniforms});
})();
