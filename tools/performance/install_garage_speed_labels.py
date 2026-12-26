#!/usr/bin/env python3
"""Optional garage disclosure. Does not change the street cockpit/fitting text."""
from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
assert '/* VEHICLE_SPEED_ENVELOPES */' in s
before="+'<small>'+tag+'</small><strong>'+name+'</strong><span>'+desc+'</span>';"
after="""+'<small>'+tag+'</small><strong>'+name+'</strong><span>'+desc+'</span><span>'+rallyDriveProfiles[id].ref+' km/h '+({works:'test reference',a3:'concept estimate',gr:'theoretical',i20:'setup estimate',bmw:'factory limiter',ferrari:'production reference'}[id])+' · '+(rallyDriveProfiles[id].gears.length-1)+'-speed</span>';"""
assert s.count(before)==1,'original garage template changed'
p.write_text(s.replace(before,after))
