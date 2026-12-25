from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
root=Path(__file__).resolve().parents[3];qa=root/'qa'
names=[('roadside_bus_shelter','BUS SHELTER'),('roadside_direction_post','COUNTRY SIGNPOST'),('roadside_dry_stone_wall','DRY-STONE WALL'),('roadside_culvert_grate','CULVERT & DRAIN'),('roadside_wooden_bench','ROADSIDE BENCH'),('roadside_mailbox','RURAL MAILBOX'),('village_produce_kiosk','VILLAGE MARKET'),('farm_timber_shed','TIMBER FARM SHED'),('farm_produce_crates','PRODUCE CRATES')]
im=Image.new('RGB',(1800,1350),(20,26,32));d=ImageDraw.Draw(im);font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';reg='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
d.text((26,22),'RALLY WORLD  /  ROADSIDE PROP KIT',font=ImageFont.truetype(font,37),fill=(239,240,230));d.text((28,69),'Nine original game-ready models • Direct geometry previews, not concept art',font=ImageFont.truetype(reg,23),fill=(161,184,185))
for i,(key,title) in enumerate(names):
 x=24+(i%3)*592;y=110+(i//3)*407;p=Image.open(qa/(key+'.png')).convert('RGB');p.thumbnail((576,350));im.paste(p,(x+(576-p.width)//2,y));d.line((x,y+351,x+576,y+351),fill=(58,71,78),width=2);d.text((x+8,y+357),title,font=ImageFont.truetype(font,22),fill=(230,239,230))
im.save(qa/'roadside-props-model-sheet.jpg',quality=92)
