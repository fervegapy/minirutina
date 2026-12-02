# Genera fotos PROVISORIAS del Tablero Semanal (public/productos/semana*.png)
# a partir de las ilustraciones reales. Reemplazar por fotos reales del producto.
from PIL import Image, ImageDraw, ImageFont

ICONOS = "public/icons/"
KG = "public/fonts/KGPrimaryPenmanship.ttf"
try:
    FIG = ImageFont.truetype("public/fonts/Figtree-Bold.woff", 10)
    FIG_PATH = "public/fonts/Figtree-Bold.woff"
except Exception:
    FIG_PATH = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
# Actividades grandes del día (no pasos de rutina). "img:" = ilustración real; el resto, emoji provisorio.
cole = ["img:cole", "🍽️"]
SEMANA = [cole + ["🎨"], cole + ["⚽"], cole + ["🔤", "👵"], cole + ["⚽"], cole + ["🍕"],
          ["🛝", "🍔", "🎬"], ["⛪", "👵", "🍖"]]
EMOJI = ImageFont.truetype("/System/Library/Fonts/Apple Color Emoji.ttc", 160)

def ficha_emoji(e, lado):
    im = Image.new("RGBA", (280, 280), (255, 255, 255, 255))
    ImageDraw.Draw(im).text((140, 140), e, font=EMOJI, embedded_color=True, anchor="mm")
    return im.resize((int(lado), int(lado)))

def mezcla(c, a):  # color de acento mezclado con blanco
    r, g, b = int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16)
    return tuple(int(255 + (x - 255) * a) for x in (r, g, b))

def tablero(nombre, acento, ancho):
    # A3 vertical: 297 × 420
    s = ancho / 297
    W, H = ancho, int(420 * s)
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    for x, y, r in [(55,8,2.8),(80,4,3.2),(108,16,2.2),(163,19,2.5),(222,7,3),(244,21,2.8),(36,50,2),(148,64,2.5),(256,59,2)]:
        d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], fill=(178, 221, 213))
    f_sub = ImageFont.truetype(KG, int(44 * s * 1.33 * 0.35))
    f_nom = ImageFont.truetype(FIG_PATH, int(80 * s * 1.33 * 0.35))
    d.text((W/2, 13*s), "La semana de", font=f_sub, fill=(122, 144, 128), anchor="mt")
    d.text((W/2, 29*s), nombre, font=f_nom, fill=(61, 82, 64), anchor="mt")
    m, rowH, gap, card = 8*s, 43*s, 4*s, 27*s
    f_dia = ImageFont.truetype(FIG_PATH, int(15 * s * 1.33 * 0.35))
    top = 78*s
    for i, dia in enumerate(DIAS):
        y = top + i*(rowH+gap)
        d.rounded_rectangle([m, y, W-m, y+rowH], radius=4*s, fill=mezcla(acento, .45 if i >= 5 else .22))
        d.rounded_rectangle([m+2.5*s, y+(rowH-card*.8)/2, m+36.5*s, y+(rowH+card*.8)/2], radius=3*s, fill="white")
        d.text((m+19.5*s, y+rowH/2), dia, font=f_dia, fill=(61, 82, 64), anchor="mm")
        x0 = m + 40*s
        paso = (W - m - 2.5*s - x0 - card) / 7
        for j in range(8):
            x = x0 + j*paso; yy = y + (rowH-card)/2
            if j < len(SEMANA[i]):
                a = SEMANA[i][j]
                ic = (Image.open(ICONOS + a[4:] + ".png").convert("RGBA").resize((int(card), int(card)))
                      if a.startswith("img:") else ficha_emoji(a, card))
                d.rounded_rectangle([x-1, yy-1, x+card+1, yy+card+1], radius=2.5*s, fill=(220, 220, 220))
                im.paste(ic, (int(x), int(yy)), ic)
            else:
                d.rounded_rectangle([x, yy, x+card, yy+card], radius=2.5*s, fill=mezcla(acento, .1), outline=mezcla(acento, .7))
                c = card*.16
                d.ellipse([x+card/2-c, yy+card/2-c, x+card/2+c, yy+card/2+c], fill="white", outline=(226, 226, 226))
        if i == 2:  # cartel HOY
            d.rounded_rectangle([m+1*s, y+3*s, m+38*s, y+rowH-3*s], radius=3.5*s, fill=(236, 188, 93), outline="white", width=int(s))
            d.text((m+19.5*s, y+rowH/2), "HOY", font=ImageFont.truetype(FIG_PATH, int(22*s*1.33*.35)), fill="white", anchor="mm")
    return im

def foto(nombre, acento, size, fondo, ancho_tablero, archivo):
    bg = Image.new("RGB", size, fondo)
    t = tablero(nombre, acento, ancho_tablero)
    bg.paste(t, ((size[0]-t.width)//2, (size[1]-t.height)//2))
    bg.save("public/productos/" + archivo)
    print(archivo, bg.size)

foto("Sofía", "#a8c8e8", (800, 600), (232, 240, 248), 380, "semana.png")
foto("Sofía", "#a8c8e8", (1000, 1000), (250, 246, 231), 640, "semana-1.png")
foto("Tomás", "#a8c5a0", (1000, 1000), (238, 243, 236), 640, "semana-2.png")
foto("Mía", "#e8b4b8", (1000, 1000), (248, 238, 238), 640, "semana-3.png")
