# Une cada imagen del PDF con su máscara de transparencia -> rgba/NN.png, y arma una hoja índice.
import os, subprocess, sys
from PIL import Image, ImageDraw
PDF = sys.argv[1]
os.makedirs("rgba", exist_ok=True)
rows = [l.split() for l in subprocess.check_output(["pdfimages", "-list", PDF], text=True).splitlines()[2:]]
out = []
i = 0
while i < len(rows):
    num, typ = int(rows[i][1]), rows[i][2]
    if typ == "image":
        im = Image.open(f"base/img-{num:03d}.png").convert("RGB")
        if i + 1 < len(rows) and rows[i + 1][2] == "smask":
            m = Image.open(f"base/img-{int(rows[i+1][1]):03d}.png").convert("L")
            im.putalpha(m); i += 1
        else:
            im = im.convert("RGBA")
        name = f"rgba/{len(out):02d}.png"; im.save(name); out.append(name)
    i += 1
T = 220; cols = 7
sheet = Image.new("RGB", (cols * T, ((len(out) + cols - 1) // cols) * T), "white")
d = ImageDraw.Draw(sheet)
for k, n in enumerate(out):
    im = Image.open(n); im.thumbnail((T - 10, T - 10))
    x, y = (k % cols) * T, (k // cols) * T
    sheet.paste(im, (x + 5, y + 5), im); d.text((x + 6, y + 4), f"{k:02d}", fill="red")
sheet.save("indice.png"); print(len(out))
