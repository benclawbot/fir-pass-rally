"""V40 source contracts and optional matched V39 / vehicle-only V40 GLES proof.
Run from repo root; see docs/v40-qa/vehicle-lighting.md for capture commands.
No GPUs, audio or generated images are faked by this test.
"""
from pathlib import Path
import argparse, json
from hashlib import sha256

def within(s,a,b):
    return s.split(a,1)[1].split(b,1)[0]
root=Path(__file__).resolve().parents[1]
s=(root/'dist/rally.js').read_text()
base=(root/'dist/rally-4f36479338f6db62.js').read_text()
finish=(root/'tools/car/finish.js').read_text().strip()
helper=(root/'tools/materials/cabin_illumination.glsl').read_text().strip()
assert s.count(finish)==1 and s.count(helper)==1
assert within(base,'const vehicleVS=','function vehicleFS')==within(s,'const vehicleVS=','function vehicleFS')
assert within(base,'var Ps=','var Ls=')==within(s,'var Ps=','var Ls=')
assert (root/'tools/materials/cabin_wear.glsl').read_text().strip() in s
assert 'float gate=isHood?1.:lights(keyLocal' in helper and 'shelter(wp,wn)' in helper
assert 'textureLod(oldProbe,at,4.)' in helper and 'textureLod(probe,at,4.)' in helper
assert 'if(cabinNight)fill=' in helper
assert 'filteredLobe(rough,n)' in finish and 'bodyHemisphere(normalize' in finish
assert 'vec3(.008,.014,.038)*albedo' not in finish
assert 'if(tag!=5&&tag!=6)' in s and 'float(index)<lighting.y?' in s
print('PASS: shader templates, UV/animation/vertex source, V37 wear, sun/shadow/probe paths, night and emissive rules.')
p=argparse.ArgumentParser();p.add_argument('--frames',type=Path);p.add_argument('--json',type=Path)
opt=p.parse_args()
if opt.frames:
    import numpy as np
    from PIL import Image
    results=[]
    for car in ['works','a3','gr','i20']:
        for seat in ['chase','driver']:
            prefixes=[opt.frames/f'{v}-{car}-{seat}' for v in ['v39','v40']]
            traces=[json.loads(Path(str(pre)+'.json').read_text()) for pre in prefixes]
            assert [traces[0][x] for x in ('width','height','eye','d','aspect','car','stage')]==[traces[1][x] for x in ('width','height','eye','d','aspect','car','stage')]
            assert [c for c in traces[0]['commands'] if c[0].startswith('draw')]==[c for c in traces[1]['commands'] if c[0].startswith('draw')]
            assert sha256(Path(str(prefixes[0])+'.bin').read_bytes()).digest()==sha256(Path(str(prefixes[1])+'.bin').read_bytes()).digest()
            worlds=[Path(str(pre)+'-normal-environment.png').read_bytes() for pre in prefixes]
            assert worlds[0]==worlds[1],'world probe drifted in the isolated vehicle pass'
            ims=[np.array(Image.open(str(pre)+'-normal-scene.png').convert('RGB')).astype(float) for pre in prefixes]
            a,b=ims; delta=np.abs(a-b); mask=delta.max(2)>3
            assert mask.sum()>600 and traces[1]['stage']=={'works':'vargasen','a3':'fir-pass','gr':'fafe','i20':'turini-entrevaux'}[car]
            if seat=='chase': assert delta[:100].max()==0,'exterior skyline/terrain changed in isolated car pass'
            else:
                # Central upper windscreen is outside the cabin, including on
                # snow/night; the optics are deliberately not part of this test.
                assert delta[100:150,500:555].max()==0
                if car=='i20':
                    assert b[mask].mean()<a[mask].mean()*.48,'night cabin still washed out'
                    # Fixed backlit glyph pixels on the i20's dash at this pose.
                    display=a[341:381,600:698].max(2)>125
                    assert display.sum()>8 and delta[341:381,600:698][display].mean()<1
            row=dict(car=car,view=seat,stage=traces[1]['stage'],station_m=traces[1]['d'],size=[traces[1]['width'],traces[1]['height']],shared_draws=sum(c[0].startswith('draw') for c in traces[1]['commands']),changed_pct=round(100*float(mask.mean()),2),changed_RGB_mean_v39=round(float(a[mask].mean()),1),changed_RGB_mean_v40=round(float(b[mask].mean()),1))
            results.append(row)
    print('PASS: 8 matched native V39/V40 frame pairs; identical pose, draw commands, and vertex/index/uniform buffer bytes; changed body/cabin pixels and preserved stage sky, screen, and glass view.')
    if opt.json: opt.json.write_text(json.dumps(results,indent=2)+'\n')
