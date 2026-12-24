"""Prepare the actual production physics and authorized sample-only engine
for native browser sprint/gear-change measurements; no new audio generation."""
from pathlib import Path
import json,shutil,sys
root=Path(__file__).resolve().parents[2]
out=Path(sys.argv[1]).resolve()
if out.exists() and any(out.iterdir()):raise SystemExit('Use an empty QA directory')
dest=out/'dist'
(dest/'assets').mkdir(parents=True)
(out/'.openai').mkdir()
(out/'.openai'/'hosting.json').write_text(json.dumps({'static':{'directory':'dist'}}))
s=(root/'dist/rally.js').read_text()
prefix=s[:s.index(';function Es(r,e,t)')]
a='/* RECORDED_DRIVETRAIN */';b='/* END_RECORDED_DRIVETRAIN */'
module=s[s.index(a):s.index(b)]
# Each physics scope receives the corresponding car query exactly as runtime.
js='const qaByCar={}; function setupQA(location,capture){\n'+prefix+';capture({Sn,Mt,RallyStage,rallyRawRPM});})();\n}\n'
js+="for(const id of ['works','a3','gr','i20']) setupQA({search:'?car='+id},q=>qaByCar[id]=q);\n"
(dest/'audio.js').write_text(js+module)
shutil.copy(root/'tools/audio/rev-browser-qa.html',dest/'index.html')
shutil.copytree(root/'dist/assets/recorded-engine',dest/'assets/recorded-engine')
shutil.copy(root/'dist/assets/course.json',dest/'course.json')
print(dest/'index.html')
