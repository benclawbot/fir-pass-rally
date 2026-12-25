"""Cache exact Open World contact heights for repeated mesh/wheel/spray samples."""
from pathlib import Path
import sys
for f in sys.argv[1:]:
 p=Path(f);s=p.read_text();a='function driveHeight(world,x,z){'
 if '/* EXACT_CONTACT_V64 */' in s:continue
 assert s.count(a)==1
 s=s.replace(a,'''/* EXACT_CONTACT_V64 */const contactMemoV64=new WeakMap;
function driveHeight(world,x,z){
 let m=contactMemoV64.get(world);if(!m){m={rows:new Map,n:0,x:NaN,z:NaN,y:0};contactMemoV64.set(world,m);}
 if(m.x===x&&m.z===z)return m.y;
 let row=m.rows.get(x),v=row?.get(z);if(v===undefined){v=driveHeightRawV64(world,x,z);if(m.n>=32768){m.rows.clear();m.n=0;row=undefined;}if(!row){row=new Map;m.rows.set(x,row);}row.set(z,v);m.n++;}
 m.x=x;m.z=z;m.y=v;return v;
}
function driveHeightRawV64(world,x,z){''',1)
 p.write_text(s);print('exact contact height cache installed',p)
