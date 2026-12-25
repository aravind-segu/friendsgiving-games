import sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]
main = ["Crush","Pitch","Draft","Spring","Seal","Trunk","Jam","Shadow","Toast","Date"]
spares = ["Bolt","Crane","Scale","Pupil","Organ","Bank","Squash","Mercury","Ruler","Match"]
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W, H = 1080, 1920
CRAN, GOLD, CREAM = (142,27,46), (242,179,61), (255,244,224)
def page(top, word, sub):
    im = Image.new("RGB", (W, H), CRAN); d = ImageDraw.Draw(im)
    d.rectangle([30,30,W-30,H-30], outline=GOLD, width=12)
    def c(t, y, size, fill):
        f = ImageFont.truetype(F, size)
        while d.textlength(t, font=f) > W-140: size -= 8; f = ImageFont.truetype(F, size)
        d.text(((W-d.textlength(t, font=f))/2, y), t, font=f, fill=fill)
    c(top, 180, 70, GOLD); c(word, 820, 230, CREAM); c(sub, 1650, 50, GOLD)
    return im
pages = [page("THE FRIENDSGIVING GAMES", "PASSWORD", "swipe for the words →")]
pages += [page(f"WORD {i+1} OF {len(main)}", w.upper(), "one-word clues only!") for i, w in enumerate(main)]
pages += [page(f"SPARE {i+1}", w.upper(), "backup word") for i, w in enumerate(spares)]
pages[0].save(out, save_all=True, append_images=pages[1:], resolution=150)
print(len(pages), "pages")
