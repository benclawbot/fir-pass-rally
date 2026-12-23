"""Add the tour to V6 or compatible later audio/reflection revisions. Does not touch cockpit packs.
Keep stage hooks narrowly anchored to avoid overwriting unrelated fixes. Then run install_atomic_cockpit.py.
"""
import json,sys,re
from pathlib import Path
r=Path(__file__).resolve().parents[1];f=r/'dist/rally.js';html=r/'dist/index.html';src=r/'tools/stages'
s=f.read_text();h=html.read_text();manifest=json.loads((r/'dist/assets/stage-tour/manifest.json').read_text());assert len(manifest)==7
road=json.loads((r/'dist/assets/course.json').read_text())['road'][50:1901:18];xx=[row[0]for row in road];yy=[-row[1]for row in road]
sx=max(xx)-min(xx);sy=max(yy)-min(yy);scale=min(102/max(1,sx),47/max(1,sy));route=' '.join(f'{(x-min(xx))*scale+60-sx*scale/2:.1f},{(y-min(yy))*scale+29-sy*scale/2:.1f}'for x,y in zip(xx,yy))
def replace(main,old,new):
 assert main.count(old)==1, ('anchor occurrence',old[:150],main.count(old));return main.replace(old,new)
data=(src/'runtime.js').read_text().replace('__STAGE_LIST__',json.dumps(manifest,separators=(',',':'),ensure_ascii=False)).replace('__FIR_PATH__',route)
textures=json.loads((r/'dist/assets/scenery/manifest.json').read_text(encoding='utf-8'))
materials='\n'.join((src/name).read_text(encoding='utf-8') for name in ('lighting.js','groundcover.js','road.js','materials.js','optics.js'))
materials=materials.replace('__SCENERY_TEXTURES__',json.dumps(textures,separators=(',',':')))
materials=materials.replace('__BUILDINGS__',(src/'buildings.glsl').read_text(encoding='utf-8'))
car=r/'tools/car'
vehicle='\n'.join((car/name).read_text(encoding='utf-8') for name in ('chase.js','finish.js','marks.js','trail.js'))
vehicle=replace(vehicle,'__WORKS_CAR__',(car/'current.json').read_text(encoding='utf-8').strip())
data=replace(data,'__ENVIRONMENT__',materials+'\n'+vehicle)
if '/* TOUR_MODULE */' in s:s=s[:s.index('/* TOUR_MODULE */')]+data.join(['/* TOUR_MODULE */\n','/* END_TOUR_MODULE */'])+s[s.index('/* END_TOUR_MODULE */')+len('/* END_TOUR_MODULE */'):]
else:
 s=replace(s,'function ie(r,e){','/* TOUR_MODULE */\n'+data+'/* END_TOUR_MODULE */function ie(r,e){')
 s=replace(s,'let e=0,t={};\n if(globalThis.BUNDLE){','let e=0,t={},selected=RallyStage.active();\n if(globalThis.BUNDLE){')
 s=replace(s,'const rest=Ri.filter(n=>!["cabin.raw","indices.raw","cabin.json"].includes(n)),total=rest.length+1;',
 '''const custom=selected.id!=="fir-pass",rest=Ri.filter(n=>!["cabin.raw","indices.raw","cabin.json"].includes(n)&&(!custom||!RallyStage.files.has(n))),total=rest.length+1+(custom?1:0);
  if(custom){Object.assign(t,await RallyStage.fetchPack(selected));r(++e/total)}''')
 s=replace(s,'return t;\n}function Hs','if(globalThis.BUNDLE&&selected.id!=="fir-pass")Object.assign(t,await RallyStage.fetchPack(selected));return t;\n}function Hs')
 s=replace(s,'h=(x,L,E)=>{let R=t.createProgram();','h=(x,L,E)=>{E=RallyStage.shade(x,E,e["course.json"]?.stage);let R=t.createProgram();')
 s=replace(s,'let At=new Tn;','let At=e["course.json"]?.stage?.rain===false?RallyStage.dryRain:new Tn;')
 s=replace(s,'t.bufferSubData(w,0,L),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,L.length/8)','L.length&&(t.bufferSubData(w,0,L),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,L.length/8))')
 # Preserve Fir Pass distances, values and render order. The custom course can show the opposite hillside.
 orig='for(let[N,z,Z,de]of Ct)Math.abs(N-x.s)<P&&t.drawElements(t.TRIANGLES,'
 assert s.count(orig)==2;s=s.replace(orig,'for(let row of Ct)if(RallyStage.inSight(row,x,P)){let[N,z,Z,de]=row;t.drawElements(t.TRIANGLES,')
 s=replace(s,'t.UNSIGNED_INT,z*6)}A(u);','t.UNSIGNED_INT,z*6)}}A(u);')
 s=replace(s,'t.UNSIGNED_INT,(z+Z)*6);A(f)','t.UNSIGNED_INT,(z+Z)*6)}A(f)')
 s=replace(s,'let l=ie(this.c,this.d),c=_e(this.vel),','let stageTyre=this.c.stage?RallyStage.surface(this.c.stage,this.d):null,grip=stageTyre?.grip??1;let l=ie(this.c,this.d),c=_e(this.vel),')
 s=replace(s,'*(1-.25*h),g=.21+c*c*.00219+n*13.8+s*8.4+h*','*(1-.25*h)*(this.c.stage?.id?(1-.32*(1-grip)):1),g=.21+c*c*.00219+n*13.8*grip+s*8.4*grip+h*')
 s=replace(s,'U=(15.8-h*7-s*6.5)/ge(2,c);','U=(15.8-h*7-s*6.5)*grip/ ge(2,c);')
 s=replace(s,'let J=12.5-6.3*h-4.7*s,X=-(.019+.072*h+.2*s)*','let J=(12.5-6.3*h-4.7*s)*grip,X=-(.019+.12*(1-grip)+.072*h+.2*s)*')
 s=replace(s,'cl(this,r),this.d>=this.c.length','cl(this,r),this.c.stage&&(RallyStage.suspension(this,r),this.rough+=stageTyre.rough*kt(1,c/15)*(.0028*Ae(this.d*2.89)+.002*Ne(this.d*4.12))),this.d>=this.c.length')
 s=replace(s,'reset(e=!1){Object.assign(this,yi()),','reset(e=!1){this.airWorld=null,this.airV=0,this.air=0,this.bump=0,Object.assign(this,yi()),')
 s=replace(s,'os(){if(this.demo||this.done)return!1;','os(){if(this.demo||this.done)return!1;this.airWorld=null;this.airV=0;this.air=0;this.bump=0;')
 s=replace(s,'o*this.lat+p+this.heave+this.rough','o*this.lat+p+this.heave+this.rough+(this.air||0)-(this.bump||0)')
 s=replace(s,'{angle:Yt,extension:Ke,rate:Zt}=nt(u),','{angle:Yt,extension:Ke,rate:Zt}=this.c.stage?.rain===false?{angle:-1.169,extension:.13,rate:0}:nt(u),')
 s=replace(s,'this.steer=o.wheel,this.yaw=ne(s[3]','this.steer=this.c.stage?Y((ie(this.c,this.d+3)[3]-ie(this.c,this.d-3)[3])*.485*this.vel,-.99,.99):o.wheel,this.yaw=ne(s[3]')
 s=replace(s,'ambient:y?.light??.26+.81*M,','ambient:this.c.stage?((this.c.stage.typ==="alp"?.37:.20)+(this.c.stage.typ==="alp"?.18:.82)*M):(y?.light??.26+.81*M),')
 s=replace(s,'function Vl(){let r="firPass.v1",e=0;','function Vl(){let r=T.c.stage?"firPass.tour.v1."+T.c.stage.id:"firPass.v1",e=0;')
 s=replace(s,'(T.d/1e3).toFixed(2)+" / 1.85 km"','(T.d/1e3).toFixed(2)+" / "+(T.c.length/1e3).toFixed(2)+" km"')
 s=replace(s,'function Hl(){','/* TOUR_UI */\n'+(src/'selector.js').read_text()+'/* END_TOUR_UI */function Hl(){')
 s=replace(s,'Et=Hs(V("road"),r),Hl(),Ce(),','Et=Hs(V("road"),r),Hl(),stageUI(),Ce(),')
 s=replace(s,'function Zs(){let r=fe.has','function Zs(){if(!V("stage-tour").hidden)return{turn:0,gas:0,brake:0,slide:0,back:0,auto:Be};let r=fe.has')
 s=replace(s,'async function Gl(){let r=await Vs','async function Gl(){let selectedStage=RallyStage.active();if(selectedStage.id!=="fir-pass"){Ui("#boot h1").textContent=selectedStage.name;Ui("#boot .stamp").textContent=selectedStage.event.toUpperCase()}let r=await Vs')
 s=replace(s,'grip=stageTyre?.grip??1;let l=','grip=stageTyre?.grip??1,contact=this.airborne?Math.max(.035,.67-(this.air||0)*7):1;let l=')
 s=replace(s,'*(this.c.stage?.id?(1-.32*(1-grip)):1),g=.21+c*c*.00219+n*13.8*grip+s*8.4*grip+h*','*(this.c.stage?Math.pow(grip,.62)*contact:1),g=.21+c*c*.00219+(1-grip)*(.22+c*.009)+n*13.8*grip*contact+s*8.4*grip*contact+h*')
 s=replace(s,'1-yt(-(9-s*4.9-h*2.6)*r)','1-yt(-(9-s*4.9-h*2.6)*r*(.50+.50*grip)*contact)')
 s=replace(s,'this.airWorld=null,this.airV=0,this.air=0,this.bump=0,','this.airWorld=null,this.airV=0,this.air=0,this.bump=0,this.airborne=false,this.airTrim=0,this.lastLanding=0,')
 s=replace(s,'this.airWorld=null;this.airV=0;this.air=0;this.bump=0;','this.airWorld=null;this.airV=0;this.air=0;this.bump=0;this.airborne=false;this.airTrim=0;this.lastLanding=0;')
 s=replace(s,'m=h+this.grade+this.pitch*.62+g*.6','m=h+this.grade+this.pitch*.62+g*.6+(this.airTrim||0)')
if 'E.stageAim&&x.chassis' not in s:
 s=replace(s,'E.localEye&&t.uniform4fv(E.localEye,x.local)','E.stageAim&&x.chassis&&t.uniform4f(E.stageAim,x.chassis[4],x.chassis[5],x.chassis[6],1),E.localEye&&t.uniform4fv(E.localEye,x.local)')
if '/* TOUR_UI */' in s:s=s[:s.index('/* TOUR_UI */')]+'/* TOUR_UI */\n'+(src/'selector.js').read_text()+'/* END_TOUR_UI */'+s[s.index('/* END_TOUR_UI */')+len('/* END_TOUR_UI */'):]
if '<!-- STAGE_TOUR -->' not in h:
 h=replace(h,'</style></head>','/* STAGE_TOUR_CSS */\n'+(src/'selector.css').read_text()+'/* END_STAGE_TOUR_CSS */</style></head>')
 h=replace(h,'<button class="primary" id="drive">','<div class="stage-actions"><button class="primary" id="drive">')
 h=replace(h,'m-6-6 6 6-6 6"/></svg></button></div>','m-6-6 6 6-6 6"/></svg></button><button id="stage-open">STAGES</button></div></div>')
 h=replace(h,'id="watch">Replay film</button></div>','id="watch">Replay film</button><button class="secondary" id="stage-pause">Stages</button></div>')
 h=replace(h,'id="replay">Replay film</button></div>','id="replay">Replay film</button><button class="secondary" id="stage-finish">Stages</button></div>')
 h=replace(h,'<script src="rally-','<!-- STAGE_TOUR -->'+(src/'selector.html').read_text()+'<!-- END_STAGE_TOUR --><script src="rally-')
else:
 h=h[:h.index('/* STAGE_TOUR_CSS */')]+'/* STAGE_TOUR_CSS */\n'+(src/'selector.css').read_text()+'/* END_STAGE_TOUR_CSS */'+h[h.index('/* END_STAGE_TOUR_CSS */')+len('/* END_STAGE_TOUR_CSS */'):]
 h=h[:h.index('<!-- STAGE_TOUR -->')]+'<!-- STAGE_TOUR -->'+(src/'selector.html').read_text()+'<!-- END_STAGE_TOUR -->'+h[h.index('<!-- END_STAGE_TOUR -->')+len('<!-- END_STAGE_TOUR -->'):]
f.write_text(s,encoding='utf-8',newline='\n');html.write_text(h,encoding='utf-8',newline='\n');print('Tour code and selector installed; hash the runtime with tools/install_atomic_cockpit.py.')
