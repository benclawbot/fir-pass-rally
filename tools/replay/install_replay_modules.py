"""Resynchronize the replay implementation embedded in the shipped runtime.
The entry hooks in dist/rally.js remain authoritative; this installer replaces
only the two marked modules and does not hash, publish or alter other shaders.
"""
from pathlib import Path
root=Path(__file__).resolve().parents[2]
out=root/"dist/rally.js"
src=out.read_text()
for marker,name in [("PLAYER_RUN_TAPE","run_tape.js"),("PLAYER_REPLAY_UI","ui.js")]:
    start=f"/* {marker} */\n"; end=f"/* END_{marker} */"
    if src.count(start)!=1 or src.count(end)!=1:
        raise SystemExit(f"Missing or repeated replay module {marker}")
    a=src.index(start)+len(start); b=src.index(end,a)
    src=src[:a]+(root/"tools/replay"/name).read_text()+src[b:]
out.write_text(src)
