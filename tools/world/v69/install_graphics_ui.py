from pathlib import Path
R=Path(__file__).resolve().parents[3];p=R/'dist/rally.js';s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a));s=s.replace(a,b,1)
profile=(Path(__file__).parent/'graphics-settings.js').read_text().split("if(typeof module!=='undefined'")[0]
rep('// V47: output stays at device-pixel resolution; render scale is a separate',profile+'\n// V47: output stays at device-pixel resolution; render scale is a separate')
rep('hdr=!!t.getExtension("EXT_color_buffer_float"),terrain=', 'hdr=!!t.getExtension("EXT_color_buffer_float"),graphicsConfigured=(GraphicsSettings.configure(o,s,worldMode),true),terrain=')
rep('preferSharp=new URLSearchParams(location.search).get("graphics")==="sharp",resolution=rallyResolutionStep(null,0,o,s,preferSharp),On=resolution.scale','preferSharp=new URLSearchParams(location.search).get("graphics")==="sharp",resolution=perfFixedWorld?rallyResolutionStep(null,0,o,s,preferSharp):GraphicsSettings.initial(),On=resolution.scale')
rep('let b=rallyPixelBudget(innerWidth,innerHeight,devicePixelRatio,s,o,a,On);','let b=perfFixedWorld?rallyPixelBudget(innerWidth,innerHeight,devicePixelRatio,s,o,a,On):GraphicsSettings.budget(innerWidth,innerHeight,devicePixelRatio,a,On);')
rep('const next=rallyResolutionStep(resolution,ms,o,s,preferSharp),changed=next.msaa!==resolution.msaa;', 'const next=GraphicsSettings.step(resolution,ms,!globalThis.document?.hidden),changed=next.msaa!==resolution.msaa;')
rep('renderScale:On,msaa:resolution.msaa?', 'renderScale:On,graphics:GraphicsSettings.requested(),graphicsLevel:GraphicsSettings.effectiveLabel(),msaa:resolution.msaa?')
# User facing settings, exact independent from gearbox AUTO. Quality needs a
# renderer reinitialisation (specialised shaders), so apply clearly reloads.
ui='''/* GRAPHICS_SETTINGS_UI_V69 */
let graphicsSelection=GraphicsSettings.requested(),graphicsReturnFocus=null;
const graphicsChoices=["auto","low","medium","high","ultra"];
function syncGraphicsButtons(){
 const key=GraphicsSettings.requested(),label=GraphicsSettings.label(),suffix=key==="auto"?" ("+GraphicsSettings.effectiveLabel()+")":"";
 V("graphics-main").textContent="Graphics: "+label+suffix;V("graphics-pause").textContent="Graphics: "+label+suffix;
}
function syncGraphicsPanel(){
 for(const key of graphicsChoices)V("graphics-"+key).setAttribute("aria-pressed",String(graphicsSelection===key));
 const active=GraphicsSettings.requested(),running=T&&!T.demo&&!T.done,world=!!T?.c?.world;
 V("graphics-current").textContent="Current: "+GraphicsSettings.label()+(active==="auto"?" · "+GraphicsSettings.effectiveLabel():"");
 V("graphics-apply").textContent=graphicsSelection===active?"Done":running?(world?"Apply & reload":"Apply & restart stage"):"Apply";
 V("graphics-note").textContent=running?(world?"Changing graphics reloads the world at the nearest road to your current position. Your car and camera choice stay saved.":"Changing graphics restarts the timed stage. Cancel to keep your current run."):"Changes are saved for future drives. The renderer reloads to apply shader and geometry settings.";
}
function graphicsOpen(){
 if(!V("graphics-panel").hidden)return;
 graphicsReturnFocus=document.activeElement;graphicsSelection=GraphicsSettings.requested();
 V("graphics-panel").hidden=false;syncGraphicsPanel();clearPadFocus();V("graphics-"+graphicsSelection).focus?.();
}
function graphicsClose(){
 V("graphics-panel").hidden=true;clearPadFocus();graphicsReturnFocus?.focus?.({preventScroll:true});graphicsReturnFocus=null;
}
function graphicsApply(){
 const key=GraphicsSettings.choose(graphicsSelection);if(!key||key===GraphicsSettings.requested()){graphicsClose();return;}
 try{localStorage.setItem(GraphicsSettings.storageKey,key)}catch{}
 const url=new URL(location.href);url.searchParams.set("graphics",key);
 if(T?.c?.world&&!T.demo){
  const p=T.c.pose;url.searchParams.set("mode","world");url.searchParams.delete("stage");url.searchParams.set("start","1");
  if(Number.isFinite(p?.x)&&Number.isFinite(p?.y)){url.searchParams.set("x",p.x.toFixed(3));url.searchParams.set("z",p.y.toFixed(3));}
  url.searchParams.set("car",RallyStage.sedan.id);url.searchParams.set("view",cameraName());
 }else if(T&&!T.demo&&!T.done){url.searchParams.set("start","1");}
 location.assign(url.href);
}
function graphicsPanelKey(event){
 if(V("graphics-panel").hidden)return false;
 if(event.code==="Escape"){event.preventDefault();graphicsClose();return true;}
 return true; // native button activation and Tab navigation stay intact.
}
function installGraphicsUI(){
 V("graphics-main").onclick=graphicsOpen;V("graphics-pause").onclick=graphicsOpen;
 for(const key of graphicsChoices)V("graphics-"+key).onclick=()=>{graphicsSelection=key;syncGraphicsPanel()};
 V("graphics-cancel").onclick=graphicsClose;V("graphics-apply").onclick=graphicsApply;syncGraphicsButtons();
}
/* END_GRAPHICS_SETTINGS_UI_V69 */
'''
rep('function Hl(){for(let[r,e]of Object.entries',ui+'\nfunction Hl(){for(let[r,e]of Object.entries')
rep('installReplayUI();installCameraPanel();installHandlingSettings();','installReplayUI();installCameraPanel();installHandlingSettings();installGraphicsUI();')
rep('if(WorldMenu.key(r)||handlingSettingsKey(r)||cameraPanelKey(r)||replayKey(r))return;','if(graphicsPanelKey(r)||WorldMenu.key(r)||handlingSettingsKey(r)||cameraPanelKey(r)||replayKey(r))return;')
rep('function padMenuScope(){\n if(V("garage")?.open)', 'function padMenuScope(){\n if(!V("graphics-panel").hidden)return "graphics";\n if(V("garage")?.open)')
rep('function padMenuItems(scope){\n if(scope==="garage")','function padMenuItems(scope){\n if(scope==="graphics")return [...graphicsChoices.map(k=>V("graphics-"+k)),V("graphics-apply"),V("graphics-cancel")];\n if(scope==="garage")')
rep('"stage-open","garage-open","install-app","mode"', '"stage-open","garage-open","graphics-main","install-app","mode"')
rep('"mode-pause","brake-assist","vibration","steering-sensitivity"','"mode-pause","brake-assist","vibration","graphics-pause","steering-sensitivity"')
rep('if(cameraPanelOpen&&edges[1]&&','if(scope==="graphics"&&edges[1]){graphicsClose();return true;}\n if(cameraPanelOpen&&edges[1]&&')
# FPS readout includes exact effective profile and internal rendered pixels.
rep('function tick(now,active){','function tick(now,active,renderer){')
rep("if(box)box.textContent=fps.toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';","if(box){const q=renderer?.stats;box.textContent=fps.toFixed(1)+' FPS · '+ms.toFixed(1)+' ms';if(q?.renderWidth&&q?.renderHeight){box.textContent+='\\n'+(q.graphics==='auto'?'AUTO / ':'')+(q.graphicsLevel||'').toUpperCase()+' · '+q.renderWidth+'×'+q.renderHeight;box.style.whiteSpace='pre-line';box.style.textAlign='center';}}")
rep('RallyFPSIndicator.tick(r,replay.playing);','RallyFPSIndicator.tick(r,replay.playing,Et);')
rep('RallyFPSIndicator.tick(r,!Se&&!T.done&&!T.demo&&!V("garage").open)','RallyFPSIndicator.tick(r,!Se&&!T.done&&!T.demo&&!V("garage").open,Et)')
p.write_text(s)
p=R/'dist/index.html';s=p.read_text()
rep('<button class="secondary" id="garage-open">CARS</button>','<button class="secondary" id="garage-open">CARS</button><button class="secondary" id="graphics-main" type="button">Graphics: Auto</button>')
rep('<button class="secondary" id="vibration" title="Full / Low / Off road feedback; compatible controller or phone">Vibration: Full</button>','<button class="secondary" id="vibration" title="Full / Low / Off road feedback; compatible controller or phone">Vibration: Full</button><button class="secondary" id="graphics-pause" type="button">Graphics: Auto</button>')
markup='''<section id="graphics-panel" role="dialog" aria-modal="true" aria-labelledby="graphics-title" hidden>
  <div class="graphics-card">
    <div class="graphics-heading"><div><p class="stamp">RALLY WORLD / DISPLAY</p><h2 id="graphics-title">Graphics quality</h2></div><span id="graphics-current"></span></div>
    <div class="graphics-choices">
      <button id="graphics-auto" type="button" aria-pressed="true"><strong>Auto</strong><small>Adaptive resolution · phone: 30 FPS target · desktop: 60</small></button>
      <button id="graphics-low" type="button" aria-pressed="false"><strong>Low</strong><small>Fastest · simplified effects and distant detail</small></button>
      <button id="graphics-medium" type="button" aria-pressed="false"><strong>Medium</strong><small>Reduced resolution · full scenery and effects</small></button>
      <button id="graphics-high" type="button" aria-pressed="false"><strong>High</strong><small>Original game detail and reflections</small></button>
      <button id="graphics-ultra" type="button" aria-pressed="false"><strong>Ultra</strong><small>Maximum resolution and supported antialiasing</small></button>
    </div>
    <p id="graphics-note"></p><div class="graphics-actions"><button id="graphics-cancel" type="button">Cancel</button><button id="graphics-apply" type="button">Apply</button></div>
  </div>
</section>
'''
rep('<dialog id="garage" aria-labelledby="garage-title">',markup+'<dialog id="garage" aria-labelledby="garage-title">')
css='''#graphics-main{height:32px;padding:0 12px;background:#101619d9;border:1px solid #ffffff55;border-radius:5px;font:700 11px var(--mono)}
#graphics-panel{position:fixed;inset:0;z-index:50;background:#02070bdc;display:grid;place-items:center;padding:12px;pointer-events:auto}
#graphics-panel *{touch-action:pan-y}
.graphics-card{background:#141d22;border:1px solid #70808470;border-radius:14px;width:min(680px,96vw);max-height:calc(100dvh - 24px);overflow:auto;padding:clamp(13px,2.5vw,24px);box-shadow:0 22px 70px #0008}
.graphics-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
.graphics-heading p{margin:0;color:#ffdb77}.graphics-heading h2{margin:3px 0;font-size:clamp(21px,4vw,31px)}#graphics-current{font:700 12px var(--mono);color:var(--gold);text-align:right}
.graphics-choices{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.graphics-choices button{display:grid;text-align:left;justify-content:start;gap:3px;border:1px solid #ffffff28;border-radius:7px;background:#1c272e;padding:9px 12px;min-height:56px}
.graphics-choices button:first-child{grid-column:1/-1}.graphics-choices button[aria-pressed=true]{border-color:#ffd255;background:#4e421a;color:#fff7df}
.graphics-choices strong{font-size:15px}.graphics-choices small{font-size:12px;color:#e4e6de;line-height:1.25}
#graphics-note{font-size:13px;color:#c0cbd0;margin:10px 0}.graphics-actions{display:flex;gap:8px;justify-content:flex-end}
.graphics-actions button{min-height:42px;padding:0 15px;border:1px solid #fff3;border-radius:6px;background:#26343b;font-weight:bold}
#graphics-apply{background:var(--gold);color:#15191b;border:0}
@media(max-height:500px) and (orientation:landscape){.graphics-card{padding:11px 16px}.graphics-heading{margin-bottom:5px}.graphics-choices{grid-template-columns:repeat(3,1fr);gap:5px}.graphics-choices button:first-child{grid-column:auto}.graphics-choices button{min-height:48px;padding:5px 8px}#graphics-note{margin:5px 0}.graphics-actions button{min-height:34px}}
'''
rep('</style></head>',css+'\n</style></head>')
p.write_text(s)
print('Installed V69 GraphicsSettings and accessible preset picker.')
