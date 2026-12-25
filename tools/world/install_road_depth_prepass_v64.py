"""Optional desktop-only, World main pass. Given original GL_LESS colour order,
pre-fill road depth two D24 units BEHIND the actual surface; the original
nearest surface and equal-depth winner remain unchanged. All road materials,
lighting, terrain, foliage, mirrors and WRC stay as before. No mobile tiler
assumption. Run only after validating your target hardware/case."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
policy=Path(__file__).with_name("road_depth_policy_v64.cjs").read_text().replace("if(typeof module!=='undefined')module.exports=createWorldRoadDepthPolicyV64;", "")
def rep(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:110]);s=s.replace(a,b)
if 'function drawRoadDepthV64(' in s:raise SystemExit('already installed')
anchor=' function draw(program,matrix,pass){'
module=''' function drawRoadDepthV64(program,matrix){
  const stage=typeof RallyStage!=='undefined'?RallyStage:null,planes=stage?.landscapePlanes(matrix,new Float64Array(24),5),roads=[];
  for(const t of tiles.values()){const m=t.road;if(m&&visible(t,matrix,0)&&(!planes||stage.insideLandscape(m.bounds,planes)))roads.push(m);}
  if(!roads.length)return;
  // Only the World main framebuffer reaches here. WebGL's POLYGON_OFFSET_FILL
  // enum, positive 2 D24 steps: conservative depth BEHIND real road colour.
  // The road mesh contains only opaque tags 50–58. No alpha foliage/house
  // silhouettes, reflected scene, or depth-only stage shader participates.
  bind(program,matrix,0);gl.drawBuffers([gl.NONE]);gl.enable(0x8037);gl.polygonOffset(0,2);
  for(const m of roads){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.count,m.indexType??gl.UNSIGNED_INT,0);}
  gl.disable(0x8037);gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
 }
'''
rep(anchor,module+anchor)
rep('return{prepare,draw,drawPlants,stats,colliders:', 'return{prepare,draw,drawRoadDepthV64,drawPlants,stats,colliders:')
rep('const RallyWorldLightingV63=',policy+'\nconst RallyWorldLightingV63=')
rep('const worldRender=worldMode?', 'const roadDepthPolicyV64=worldMode?createWorldRoadDepthPolicyV64(t,!o,location.search):null;const worldRoadDepthV64=roadDepthPolicyV64?h("World opaque road depth",Ci,`#version 300 es\nprecision highp float;void main(){}`):null;\nconst worldRender=worldMode?')
rep('if(worldRender){lakeRender.uniforms([u,f,b],E,x);worldRender.draw(u,L,E);', 'if(worldRender){lakeRender.uniforms([u,f,b],E,x);const depthTrial=E===0&&worldRoadDepthV64?roadDepthPolicyV64.begin():null;if(depthTrial?.enabled)worldRender.drawRoadDepthV64(worldRoadDepthV64,L);worldRender.draw(u,L,E);if(depthTrial){roadDepthPolicyV64.end(depthTrial);worldRender.stats.roadDepth=roadDepthPolicyV64.status;}')
p.write_text(s);print('Desktop World opaque-road depth prepass installed:',p)
