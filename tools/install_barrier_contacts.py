"""Install the maintainable roadside module into the canonical dependency-free bundle.
Run before generating a new content hash. Never rewrites a shipped historical file.
"""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
script=root/'dist/rally.js'
def one(s,a,b):
    if s.count(a)!=1: raise ValueError('unexpected rally source: '+a)
    return s.replace(a,b)
s=script.read_text()
begin='/* WORLD_BARRIER_CONTACTS */'
end='/* END_WORLD_BARRIER_CONTACTS */'
if begin in s:
    s=s[:s.index(begin)]+s[s.index(end)+len(end):]
s=one(s,'/* END_TOUR_MODULE */','/* END_TOUR_MODULE */'+begin+'\n'+(root/'tools/stages/barrier_contacts.js').read_text()+end)
if 'RallyBarriers.begin(this);ls.call(this,e,t)' not in s:
    s=one(s,'}else ls.call(this,e,t);','}else{RallyBarriers.begin(this);ls.call(this,e,t);}')
if 'if(r.c.roadside)return RallyBarriers.resolve' not in s:
    s=one(s,'function ol(r,e,t){','function ol(r,e,t){if(r.c.roadside)return RallyBarriers.resolve(r,e,t);')
if 'RallyBarriers.prepare(a)' not in s:
    s=one(s,'function prepareBackdrop(a){\n conditionBackdrop(a);','function prepareBackdrop(a){\n conditionBackdrop(a);\n RallyBarriers.prepare(a);')
def hook(old,new):
    global s
    if new not in s:s=one(s,old,new)
hook('if(a["course.json"]&&a["grove.raw"])cineSceneAssets.set(', 'RallyBarriers.finishTerrain(a["course.json"]);\n if(a["course.json"]&&a["grove.raw"])cineSceneAssets.set(')
hook('reset(e=!1){this.airWorld=null,this.airV=0,this.air=0,','reset(e=!1){RallyBarriers.reset(this);this.airWorld=null,this.airV=0,this.air=0,')
hook('return Object.assign(It,cs(It,this.c,this.d,this.yaw,this.lat))','It.propRun=this._propRun||this.replayTimeline?.propRun;return Object.assign(It,cs(It,this.c,this.d,this.yaw,this.lat))')
hook('function q(x,L,E=null){let R=t.createVertexArray();return t.bindVertexArray(R),J(x),X(', 'let earthVBO;function q(x,L,E=null){let R=t.createVertexArray();return t.bindVertexArray(R),x===e["earth.raw"]?(earthVBO=J(x)):J(x),X(')
hook('function js(x){if(x.replayReset)', 'const syncYielding=RallyBarriers.propRenderer(t,earthVBO,e["earth.raw"]);function js(x){syncYielding(x);if(x.replayReset)')
hook('this.course=car.c;this.carId=RallyStage.sedan.id;', 'this.course=car.c;this.propRun=car._propRun;this.carId=RallyStage.sedan.id;')
script.write_text(s)
