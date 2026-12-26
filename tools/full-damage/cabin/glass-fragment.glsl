// Laminated windshield stress cracks: thin dark core and angled bright rim.
// All coordinates are local to the existing windshield, not screen UV.
float rwGlassSegment(vec2 p,vec2 a,vec2 b){
 vec2 d=b-a,u=p-a;
 return length(u-d*clamp(dot(u,d)/max(1.e-6,dot(d,d)),0.,1.));
}
float rwGlassLines(vec2 p){
 const vec2 a=vec2(.621,.185);
 float d=rwGlassSegment(p,a,vec2(.568,.229));
 d=min(d,rwGlassSegment(p,vec2(.568,.229),vec2(.514,.243)));
 d=min(d,rwGlassSegment(p,vec2(.514,.243),vec2(.447,.296)));
 d=min(d,rwGlassSegment(p,vec2(.447,.296),vec2(.390,.321)));
 d=min(d,rwGlassSegment(p,vec2(.447,.296),vec2(.438,.350)));
 d=min(d,rwGlassSegment(p,vec2(.438,.350),vec2(.411,.385)));
 d=min(d,rwGlassSegment(p,vec2(.535,.237),vec2(.499,.190)));
 d=min(d,rwGlassSegment(p,a,vec2(.648,.252)));
 d=min(d,rwGlassSegment(p,vec2(.648,.252),vec2(.666,.317)));
 d=min(d,rwGlassSegment(p,vec2(.666,.317),vec2(.626,.371)));
 d=min(d,rwGlassSegment(p,vec2(.666,.317),vec2(.706,.352)));
 d=min(d,rwGlassSegment(p,a,vec2(.674,.202)));
 d=min(d,rwGlassSegment(p,vec2(.674,.202),vec2(.724,.173)));
 d=min(d,rwGlassSegment(p,a,vec2(.607,.131)));
 d=min(d,rwGlassSegment(p,vec2(.607,.131),vec2(.565,.063)));
 d=min(d,rwGlassSegment(p,a,vec2(.562,.154)));
 d=min(d,rwGlassSegment(p,vec2(.562,.154),vec2(.512,.117)));
 d=min(d,rwGlassSegment(p,vec2(.512,.117),vec2(.442,.103)));
 d=min(d,rwGlassSegment(p,vec2(.512,.117),vec2(.484,.065)));
 d=min(d,rwGlassSegment(p,a,vec2(.667,.142)));
 d=min(d,rwGlassSegment(p,vec2(.667,.142),vec2(.699,.081)));
 // Irregular short connected inner cracks, not a printed concentric ring.
 d=min(d,rwGlassSegment(p,vec2(.598,.204),vec2(.621,.217)));
 d=min(d,rwGlassSegment(p,vec2(.621,.217),vec2(.649,.207)));
 d=min(d,rwGlassSegment(p,vec2(.649,.207),vec2(.643,.159)));
 d=min(d,rwGlassSegment(p,vec2(.643,.159),vec2(.607,.161)));
 return d;
}
