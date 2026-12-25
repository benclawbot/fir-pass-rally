#!/usr/bin/env python3
"""Use Rally World as the application name; Fir Pass remains a stage name."""
from pathlib import Path
import argparse
ap=argparse.ArgumentParser();ap.add_argument('runtime',type=Path);a=ap.parse_args()
s=a.runtime.read_text()
old='async function Gl(){let selectedStage=RallyStage.active();if(RallyWorld.enabled()){Ui("#boot h1").textContent="Rally World";Ui("#boot .stamp").textContent="OPEN WORLD";V("message").textContent="Generating world…"}else if(selectedStage.id!=="fir-pass"){Ui("#boot h1").textContent=selectedStage.name;Ui("#boot .stamp").textContent=selectedStage.event.toUpperCase()}'
new='async function Gl(){let selectedStage=RallyStage.active();Ui("#boot h1").textContent="Rally World";if(RallyWorld.enabled()){Ui("#boot .stamp").textContent="OPEN WORLD";V("message").textContent="Generating world…"}else if(new URLSearchParams(location.search).has("stage")){Ui("#boot .stamp").textContent="WRC STAGES  /  "+selectedStage.name.toUpperCase();V("message").textContent="Loading stage…"}else{Ui("#boot .stamp").textContent="OPEN WORLD  /  WRC STAGES";V("message").textContent="Loading Rally World…"}'
assert s.count(old)==1,'boot hook changed';s=s.replace(old,new,1)
old='Ui(".brand b").textContent=current.name;Ui(".brand .mono").textContent=stageNumber(current)+"  /  "+dist(current).toUpperCase();'
new='Ui(".brand b").textContent="Rally World";Ui(".brand .mono").textContent=stageNumber(current)+"  /  "+current.name.toUpperCase()+"  /  "+dist(current).toUpperCase();'
assert s.count(old)==1,'brand hook changed';s=s.replace(old,new,1)
a.runtime.write_text(s)
