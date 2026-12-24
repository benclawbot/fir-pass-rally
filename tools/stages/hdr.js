// V43: half-float linear radiance in all scene colours and world probes.
// Masks, asset textures and depth keep their original format. Texture
// alpha is never transformed (probe distance, opacity and coverage).
// With no EXT_color_buffer_float, use the established RGBA8 path instead.
const rallyHdrTargets=new Set(["outsideTex","mirrorTex","probe","oldProbe","probeScratch","cabinProbe","frameTex","wiperTex"]);
const rallyHdrLayers=new Set(["Forest floor","Foliage","Asphalt","Clouds","Cockpit","Static cabin reflection","Windscreen","Forest edge","Works paint","Tyre trail","Tyre impressions"]);
function rallyHdrShader(name,src,enabled){
 if(!enabled||(!rallyHdrLayers.has(name)&&name!=="Lens"&&name!=="Chase lens"))return src;
 src=src.replace("#version 300 es","#version 300 es\n#define RALLY_HDR 1");
 if(name==="Lens"||name==="Chase lens"){
  // The final image samples and filters actual scene-linear light, including
  // over-white values. Resolve exposure and SDR shoulder only once.
  const a=src.indexOf("vec3 photoGrade("),b=src.indexOf("\nfloat hash(",a);
  if(a<0||b<a)throw Error("HDR output shader changed");
  src=src.slice(0,a)+`vec3 photoGrade(vec3 rgb,float gain){
   vec3 c=max(rgb,vec3(0.))*pow(gain,2.2);
   float peak=max(c.r,max(c.g,c.b));
   if(peak>.68){
     float shoulder=.68+.32*(1.-exp(-(peak-.68)/.32));
     c*=shoulder/max(peak,.0001);
   }
   return pow(c,vec3(1./2.2));
  }\n`+src.slice(b);
  // Only over-bright radiance contributes to the optical halo.
  src=src.replaceAll("glow-.715","glow-.92").replaceAll("wide-.738","wide-1.12")
    .replaceAll("halo-.72","halo-.92").replaceAll("wide-.74","wide-1.12");
  return src;
 }
 // The existing material artists' functions use display-shaped working
 // colours. Decode only samples of linear intermediate textures at their
 // read site, then encode their output. Texture assets remain untouched.
 // Two generic 'tex' sampler parameters are used only for the two world
 // probe lookup functions in Works paint and Cockpit.
 const generic=name==="Works paint"||name==="Cockpit"?"|tex":"";
 const targets="outsideTex|mirrorTex|probe|oldProbe|probeScratch|cabinProbe|frameTex|wiperTex"+generic;
 const samples=new RegExp("\\btexture(Lod)?\\(\\s*("+targets+")\\b","g");
 src=src.replace(samples,(_,lod,sampler)=>(lod?"rallyReadLod(":"rallyRead(")+sampler);
 const helper=`
 vec4 rallyDecode(vec4 v){return vec4(pow(max(v.rgb,vec3(0.)),vec3(1./2.2)),v.a);}
 vec4 rallyRead(sampler2D s,vec2 uv){return rallyDecode(texture(s,uv));}
 vec4 rallyRead(sampler2D s,vec2 uv,float bias){return rallyDecode(texture(s,uv,bias));}
 vec4 rallyReadLod(sampler2D s,vec2 uv,float lod){return rallyDecode(textureLod(s,uv,lod));}
 `;
 src=src.replace("precision highp float;","precision highp float;\n"+helper);
 if(!src.includes("void main()"))throw Error("HDR layer has no entrance: "+name);
 return src.replace("void main()","void rallyLayer()")+
  "\nvoid main(){rallyLayer();pixel.rgb=pow(max(pixel.rgb,vec3(0.)),vec3(2.2));}\n";
}
