from pathlib import Path
import sys
V_OLD="""vec2 delta=point.xy-eye.xy;
   vec2 side=vec2(delta.y,-delta.x)/max(.01,length(delta));
   P.xy+=norm.x*side;
   P.z+=norm.y;
   N=vec3(0.,0.,1.);"""
V_NEW="""vec2 delta=point.xy-eye.xy;
   vec2 side=vec2(delta.y,-delta.x)/max(.01,length(delta));
   // Use immutable centimetre-scale card anchor. Camera, shadow and
   // reflection passes agree on the same observer's build and clothes.
   uint bits=uint(int(floor(point.x*43.))) * 747796405u ^ uint(int(floor(point.y*47.))) * 1597334677u;
   bits=(bits^(bits>>16u))*2246822519u;
   bits^=bits>>13u;
   fanStyle=vec2(float(bits&65535u),float(bits>>16u))/65535.;
   float yaw=(fract(fanStyle.y*13.21)-.5)*.81;
   side=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*side;
   float build=.88+.24*fanStyle.x;
   float stature=.93+.12*fanStyle.y;
   P.xy+=norm.x*side*build;
   P.z+=norm.y*stature;
   N=vec3(0.,0.,1.);"""
OLD="""c=fan.rgb*C*(.91+.09*smoothstep(.006,.34,1.-fract(uv.y*2.)));"""
NEW="""// Clothing changes are stable per world anchor. The original person's
  // face, hands, camera, boots and marshal safety jacket stay untouched.
  vec2 local=fract(uv*vec2(8.,2.));
  float col=floor(uv.x*8.);
  vec3 wardrobe=fan.rgb;
  if(col<6.9&&fanStyle.x>.19){
   float y=local.y;
   float lum=dot(fan.rgb,vec3(.213,.715,.072));
   float skin=smoothstep(.018,.073,fan.r-fan.g)*smoothstep(.017,.07,fan.g-fan.b)*
    (1.-smoothstep(.10,.23,fan.r-fan.g))*smoothstep(.18,.42,lum);
   float material=smoothstep(.145,.205,y)*(1.-smoothstep(.475,.57,y))*(1.-skin);
   // Jackets retain their folds, specularity, logos and seams rather
   // than a uniform flat colour fill. Common outdoor jacket colours.
   // Discrete neutral/earth/blue outerwear, avoiding impossible violet
   // skin-like dyes. Bright original spectator colours remain in ~19%.
   float hue=fract(fanStyle.y*7.683+fanStyle.x*2.531);
   vec3 dye=hue<.18?vec3(.29,.37,.29):hue<.32?vec3(.50,.33,.18):
    hue<.45?vec3(.18,.30,.39):hue<.59?vec3(.30,.33,.35):
    hue<.72?vec3(.44,.24,.23):hue<.87?vec3(.36,.32,.26):
    vec3(.25,.30,.25);
   float natural=dot(dye,vec3(.213,.715,.072));
   vec3 shaded=dye*clamp(lum/(natural+.024),.15,2.4);
   float adjust=1.-smoothstep(.52,.90,lum)*.32;
   float value=mix(.78,1.08,fract(fanStyle.x*9.2));
   wardrobe=mix(wardrobe,shaded*value,material*.83*adjust);
   // Slight variation in trouser/jean washes, never across the face.
   float jeans=smoothstep(.55,.61,y)*(1.-smoothstep(.88,.95,y));
   wardrobe=mix(wardrobe,wardrobe*mix(vec3(.85,.93,1.11),vec3(1.11,.97,.85),fanStyle.y),jeans*.56);
  }
  c=wardrobe*C*(.91+.09*smoothstep(.006,.34,1.-local.y));"""
# Runtime's standalone source generator has the same shader block.
# Only inject into non-foliage terrain FS; all shadow alpha reads original UVs.
DECL='uniform sampler2D groundMap,shingleMap,rockMap,peopleMap;'
NEW_DECL=DECL+'\n${plants?"":"flat in vec2 fanStyle;"}'
def apply_material(s):
 if 'vec2 local=fract(uv*vec2(8.,2.));' in s:return s
 assert s.count(OLD)==1 and s.count(DECL)==1
 return s.replace(OLD,NEW).replace(DECL,NEW_DECL)
def apply_runtime(s):
 if 'fanStyle=vec2(float(bits&65535u)' in s:return apply_material(s)
 assert s.count(V_OLD)==1
 s=s.replace(V_OLD,V_NEW)
 # Restrict vertex shader declaration to the one with the people position
 # branch. This also yields the same exact billboard in cascade depth passes.
 a=s.index(V_NEW); b=s.rfind('#version 300 es',0,a)
 main=s.index('void main(){',b,a)
 s=s[:main]+'flat out vec2 fanStyle;\n'+s[main:]
 s=apply_material(s)
 return s
if __name__=='__main__':
 for p in map(Path,sys.argv[1:]):
  s=p.read_text();n=apply_material(s) if p.name=='materials.js' else apply_runtime(s)
  if s!=n:p.write_text(n);print('Updated',p)
  else:print('Already installed',p)
