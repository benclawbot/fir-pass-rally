"""Prepare the standalone native browser launch test without publishing it.

Run from repository root: python tools/audio/prepare_launch_browser_qa.py /absolute/qa-directory
The output serves the actual current runtime's physics and recorded-engine classes,
the uploaded WAVs and the existing effects worklet. No soundtrack or other media.
Serve the resulting dist directory with a supported preview or local static development server.
"""
from pathlib import Path
import json, re, shutil, sys
root=Path(__file__).resolve().parents[2]
out=Path(sys.argv[1]).resolve()
if out.exists() and any(out.iterdir()):
    raise SystemExit("Use an empty QA directory")
dest=out/'dist'
(dest/'assets').mkdir(parents=True,exist_ok=True)
(out/'.openai').mkdir()
(out/'.openai'/'hosting.json').write_text(json.dumps({"static":{"directory":"dist"}}))
src=(root/'dist'/'rally.js').read_text()
a=src[:src.index(';function Es(r,e,t)')]+';globalThis.qa={Sn,RallyStage};})();'
b=src[src.index('function rallyStageTyres('):src.index('var Cn=',src.index('class RallyNativeAudio{'))]
(dest/'audio.js').write_text(a+'\nconst RallyStage=qa.RallyStage;\n'+b+'\nconst sound=new Rn();')
shutil.copy(root/'tools'/'audio'/'launch-browser-qa.html',dest/'index.html')
shutil.copytree(root/'dist'/'assets'/'recorded-engine',dest/'assets'/'recorded-engine')
for name in set(re.findall(r'rally-audio-[a-f0-9]{16}\.js',b)):
    shutil.copy(root/'dist'/'assets'/name,dest/'assets'/name)
shutil.copy(root/'dist'/'assets'/'course.json',dest/'course.json')
print(dest/'index.html')
