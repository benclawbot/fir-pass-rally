"""Prepare the actual source-only playback classes with their authorized clips
(no synthetic audio or music, no WebGL) for the supported managed preview."""
from pathlib import Path
import json,re,shutil,sys
root=Path(__file__).resolve().parents[2]
out=Path(sys.argv[1]).resolve()
if out.exists() and any(out.iterdir()):raise SystemExit('Use an empty QA directory')
dest=out/'dist'
(dest/'assets').mkdir(parents=True,exist_ok=True)
(out/'.openai').mkdir()
(out/'.openai'/'hosting.json').write_text(json.dumps({'static':{'directory':'dist'}}))
s=(root/'dist/rally.js').read_text()
a='/* RECORDED_DRIVETRAIN */';b='/* END_RECORDED_DRIVETRAIN */'
module=s[s.index(a):s.index(b)]
(dest/'audio.js').write_text(module)
shutil.copy(root/'tools/audio/coast-browser-qa.html',dest/'index.html')
shutil.copytree(root/'dist/assets/recorded-engine',dest/'assets/recorded-engine')
print(dest/'index.html')
