"""Apply the controlled Open World asphalt-only finish. Idempotent, no repo writes unless targeted."""
from pathlib import Path
import sys
body=(Path(__file__).parent/'shaders/paved-wear-v63.glsl').read_text().rstrip()+'\n'
for arg in sys.argv[1:]:
 p=Path(arg);s=p.read_text();marker='// ROAD_FACIES_V63:';begin='if(!verge&&code<=1){\n';end='}else if(!verge&&code>=2&&code<=4){'
 if s.count(marker)!=1:raise ValueError(f'{p}: not the verified road-layer source')
 a=s.index(begin,s.index(marker))+len(begin);b=s.index(end,a)
 if not ('// Older asphalt' in s[a:b] or 'PAVED_FACIES_V63_2' in s[a:b]):raise ValueError('unknown source; no write')
 p.write_text(s[:a]+body+s[b:]);print(p)
