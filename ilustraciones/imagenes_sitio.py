# Arma las imágenes del sitio (public/home) con las ilustraciones y los tableros actuales.
#   python3 ilustraciones/imagenes_sitio.py CARPETA
# CARPETA tiene los tableros en PNG: h-rut-{es,en,pt}-1/2.png y h-rec-{es,en,pt}-1.png,
# que salen de generateBuffer(..., "imprenta") pasados a 170 ppp.
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
sys.path[:0] = [AQUI, os.path.join(AQUI, "nuevas")]
import publicar as p
S, HOME = sys.argv[1], os.path.join(RAIZ, "public", "home", "2b")   # carpeta nueva por tanda: con el mismo nombre queda la vieja en caché
LISTAS = os.path.join(AQUI, "nuevas", "listas")

def dibujo(id, *capas):
    im = Image.open(os.path.join(LISTAS, f"{id}.png")).convert("RGBA")
    if capas:
        c = p.capas_piel(im, p.NO_PIEL.get(id, ())) | p.capas_de(id, im)
        for k in capas: im.alpha_composite(c[k])
    return im

def sticker(nombre, im, tam, borde=9):
    """El dibujo con borde blanco, como una calcomanía, en el mismo tamaño de siempre."""
    w, h = tam; im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox())
    k = min((w - 2 * borde - 2) / im.width, (h - 2 * borde - 2) / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    o = Image.new("RGBA", tam, (0, 0, 0, 0)); o.alpha_composite(im, ((w - im.width) // 2, (h - im.height) // 2))
    if borde:
        a = np.array(o)[..., 3] > 60
        a = ndi.binary_fill_holes(ndi.binary_closing(np.pad(a, 20), iterations=6))[20:-20, 20:-20]
        m = np.clip(borde - ndi.distance_transform_edt(~a) + 0.5, 0, 1)
        b = np.zeros((h, w, 4), np.uint8); b[..., :3] = 255; b[..., 3] = (m * 255).astype(np.uint8)
        b = Image.fromarray(b); b.alpha_composite(o); o = b
    o.save(os.path.join(HOME, f"{nombre}.webp"), quality=90, method=6)

for nombre, im, tam in [
    ("agua", dibujo("agua-nina", "piel-morena", "pelo-negro", "ropa-amarillo"), (525, 550)),
    ("cepillarse", dibujo("cepillarse"), (426, 359)), ("cuento", dibujo("cuento-nina", "piel-triguena", "pelo-negro", "ropa-verde"), (426, 400)),
    ("desayunar", dibujo("desayunar"), (426, 386)), ("dormir", dibujo("dormir-nina", "pelo-rubio"), (388, 415)),
    ("levantarse", dibujo("levantarse-nino"), (550, 510)), ("mochila", dibujo("mochila"), (398, 426))]: sticker(nombre, im, tam)
sticker("festejo", dibujo("festejo-nina"), (420, 760)); sticker("perdidos", dibujo("excursion"), (560, 560)); sticker("respirar", dibujo("calma-nino"), (560, 560))
sticker("sol", dibujo("sol-feliz"), (220, 216), 0); sticker("luna", dibujo("luna-noche"), (220, 178), 0)

def solapas(frente, dorso, n):
    """El tablero con las primeras n solapas levantadas. Donde estaban, queda transparente."""
    W, H = frente.size; Y = round(140.5 / 210 * H); col = W / 7
    m = frente.convert("RGBA")
    for i in range(n):
        x0, x1 = round(i * col), round((i + 1) * col); j = 6 - i
        c = dorso.crop((round(j * col), Y, round(j * col) + x1 - x0, H)).rotate(180).convert("RGBA")
        m.paste((0, 0, 0, 0), (x0, Y, x1, H)); m.paste(c, (x0, Y - c.height))
        if i: m.paste((222, 224, 230, 255), (x0, Y - c.height, x0 + 2, Y))
    return m

PASOS = [(35, 80), (82, 74), (129, 80), (174, 96), (150, 137), (103, 131)]   # lib/recorridos.ts, tablero de 10
def con_stickers(tablero, estrella, pasos=PASOS, d=40):
    k = tablero.width / 210; m = tablero.convert("RGBA"); D = round(d * k)
    c = Image.new("RGBA", (D * 4, D * 4), (0, 0, 0, 0))
    from PIL import ImageDraw
    ImageDraw.Draw(c).ellipse((4, 4, D * 4 - 4, D * 4 - 4), fill="white", outline=(214, 218, 226), width=6)
    c = c.resize((D, D), Image.LANCZOS); e = estrella.resize((D, D), Image.LANCZOS); c.alpha_composite(e)
    for i, (x, y) in enumerate(pasos):
        r = c.rotate([-8, 5, -3, 9, -6, 4][i % 6], Image.BICUBIC); m.alpha_composite(r, (round(x * k - D / 2), round(y * k - D / 2)))
    return m

if __name__ == "__main__":
    estrella = Image.open(os.path.join(RAIZ, "public/icons/v2/sin/estrella.png")).convert("RGBA")
    for l in ("es", "en", "pt"):
        a, b = (Image.open(f"{S}/h-rut-{l}-{n}.png") for n in (1, 2))
        a.convert("RGB").resize((1400, 990), Image.LANCZOS).save(f"{HOME}/dia-{l}.webp", quality=88, method=6)
        solapas(a, b, 3).resize((1800, 1273), Image.LANCZOS).save(f"{HOME}/progreso-{l}.webp", quality=88, method=6)
        con_stickers(Image.open(f"{S}/h-rec-{l}-1.png"), estrella).convert("RGB").resize((1000, 1414), Image.LANCZOS).save(f"{HOME}/recompensas-{l}.webp", quality=88, method=6)
