from PIL import Image
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[3]
src=Path(sys.argv[1]) if len(sys.argv)>1 else next((root.parent/'rally-v62/dist/assets/scenery').glob('architecture-detail-*.webp'))
im=Image.open(src);d=root/'qa'/'scan';d.mkdir(parents=True,exist_ok=True)
for i in range(6):
 x=i%3*512;y=i//3*512;im.crop((x+16,y+16,x+496,y+496)).save(d/f'tile-{i}.png')
