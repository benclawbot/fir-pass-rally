"""Private no-extra-pass NPC finish, same camera/LOD/mesh triangle count."""
import sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text()
A=s.index('/* NPC mesh GPU renderer:') if '/* NPC mesh GPU renderer:' in s else s.index('globalThis.RallyWorldTrafficRender=')
B=s.index('return {load,create};',A)
pre=s[:A];frag=s[A:B];post=s[B:]
def rep(a,b):
 global frag
 assert frag.count(a)==1,(a,frag.count(a))
 frag=frag.replace(a,b)
rep('float ndl=max(0.,dot(sun,n)),ndv=max(0.,dot(n,v)),spec=max(0.,dot(n,normalize(sun+v)));', """vec3 hs=sun+v,h=dot(hs,hs)>1e-12?normalize(hs):n;
 float ndl=clamp(dot(sun,n),0.,1.),ndv=clamp(dot(n,v),0.,1.),spec=clamp(dot(n,h),0.,1.);""")
rep('float vh=max(.04,dot(v,normalize(sun+v)));','float vh=clamp(dot(v,h),.04,1.);')
rep('max(.65+rough*3.0,log2(max(1.,px))),.65,4.','max(.45+rough*2.6,log2(max(1.,px))),.45,4.')
rep('float lightness=clamp(dot(C,vec3(.213,.715,.072))/.40,.74,1.22);','float lightness=clamp(dot(C,vec3(.213,.715,.072))/.40,.92,1.13);')
rep('bool painted=part==0,glass=part==2,metal=part==3;', '''bool painted=part==0,glass=part==2,metal=part==3||part==10,blackCoat=part==6,optic=part==8||part==9||part==11||part==13;
 // Original source optical cover: single-draw engine cannot correctly
 // composite clear refractive plastic. Reveal authored lamp assembly
 // head-on; retain thin grazing cover reflections and silhouette.
 if(part==11&&ndv>.24)discard;''')
rep('float rough=painted?mix(.20,.125,wet)+grit*.62:glass?.15:metal?.32:.68;','''float rough=(painted||blackCoat)?mix(.175,.125,wet)+grit*.62:glass?.14:metal?(part==10?.18:.24):optic?.20:part==4?.84:.68;''')
rep('vec3 env=(painted||glass||metal)?environment(dir,rough,fallback):fallback;', 'vec3 env=(painted||glass||metal||blackCoat||optic)?environment(dir,rough,fallback):fallback;')
rep('float F=painted?min(.48,.038+.962*g):glass?min(.85,.044+.956*g):metal?.23+.43*g:.018+.035*g;', '''float F=(painted||blackCoat)?min(.47,.041+.959*g):glass?min(.86,.042+.958*g):metal?(.38+.42*g):optic?min(.73,.052+.948*g):.018+.035*g;''')
rep('vec3 base=color*(fill+sunKey*.94)*(1.-F)*ao*(1.-(painted?.055:0.)*wet);','''float ground=mix(.73,1.,smoothstep(.045,.49,rest.z));
 vec3 base=color*(fill+sunKey*.98)*(1.-F)*ao*ground*(1.-(painted?.055:0.)*wet);
 if(metal)base*=.61;''')
rep('vec3 coat=env*F*(.73+.27*ao)+min(dielectric,1.75)*sunKey*(painted?.47:glass?.65:metal?.43:.045)*mask;', '''vec3 coat=env*F*(.72+.28*ao)+min(dielectric,1.75)*sunKey*((painted||blackCoat)?.78:glass?.65:metal?.60:optic?.49:.045)*mask;''')
rep('if(painted){ // Bound broad sky energy while retaining a finite bright glint.','if(painted||blackCoat){ // Bound broad sky energy while retaining a finite bright glint.')
rep('budget=max(.063,dot(base,vec3(.213,.715,.072))*.93)*(.92+.85*g);','budget=max(.080,dot(base,vec3(.213,.715,.072))*.98)*(.93+.92*g);')
rep('if(glass)base=mix(base*.70,env*.078,.32);\n if(part==9)base+=vec3(.47,.008,.003)*(weather.w>.5?2.1:.38+weather.x*.72);\n if(part==8)base+=vec3(.8,.88,1.)*weather.x*.49;', '''if(glass){base=vec3(.0032)+env*(.14+.12*g);coat*=.74;}
 if(part==11){base=env*.04;coat*=.7;}
 if(part==9)base+=vec3(.50,.012,.005)*(weather.w>.5?2.1:.20+weather.x*.62);
 if(part==8)base+=vec3(.78,.82,.86)*(.085+weather.x*.79);''')
p.write_text(pre+frag+post)
