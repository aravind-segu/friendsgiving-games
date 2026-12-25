import sys, os
from PIL import Image, ImageDraw, ImageOps
d, out = sys.argv[1], sys.argv[2]
files = sorted(f for f in os.listdir(d) if f.lower().endswith((".jpg",".jpeg",".png",".webp")))
W, H, cols = 300, 240, 6
rows = (len(files)+cols-1)//cols
sheet = Image.new("RGB", (cols*W, rows*H), "white")
dr = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = ImageOps.fit(Image.open(os.path.join(d,f)).convert("RGB"), (W-10, H-30))
    x, y = (i%cols)*W, (i//cols)*H
    sheet.paste(im, (x+5, y+5)); dr.text((x+8, y+H-22), f, fill="black")
sheet.save(out); print(len(files))
