# Deja en formato una ilustración generada en ChatGPT/Gemini (fondo blanco) para usarla como ficha.
#   python3 formatear.py                               (todo lo que haya en generadas/)
#   python3 formatear.py generadas/futbol.png "FÚTBOL"  (una sola)
# Salidas en listas/:
#   futbol.png        1000x1000, fondo transparente, dibujo centrado (igual que las del pack base)
#   futbol-ficha.png  600x600, fondo blanco, con la etiqueta abajo en KG Primary Penmanship
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

AQUI = os.path.dirname(os.path.abspath(__file__))
KG = os.path.join(AQUI, "..", "..", "public", "fonts", "KGPrimaryPenmanship.ttf")
COLOR_ETIQUETA = (98, 60, 52)

def quitar_fondo(im):
    """Vuelve transparente el blanco que toca los bordes; el blanco dentro del dibujo se conserva."""
    rgb = np.array(im.convert("RGB")).astype(float)
    fondo = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0)
    d = np.sqrt(((rgb - fondo) ** 2).sum(-1))
    casi = d < 26
    lab, _ = ndi.label(casi)
    borde = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); borde = borde[borde > 0]
    afuera = np.isin(lab, borde)
    # borde suave: cerca del fondo, la opacidad depende de cuánto se parece el píxel al fondo
    cerca = ndi.binary_dilation(afuera, iterations=3)
    alpha = np.where(afuera, 0.0, 1.0)
    alpha = np.where(cerca & ~afuera, np.clip(d / 60, 0.25, 1), alpha)
    # quita motas sueltas (ruido de compresión)
    l2, n = ndi.label(alpha > 0.5)
    if n > 1:
        area = ndi.sum(alpha > 0.5, l2, np.arange(1, n + 1))
        chicos = np.where(area < 40)[0] + 1
        alpha[np.isin(l2, chicos)] = 0
    out = np.dstack([rgb, alpha * 255]).round().astype(np.uint8)
    return Image.fromarray(out)

def centrar(im, lado=1000, margen=40):
    caja = im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    if not caja: raise SystemExit("La imagen quedó vacía: ¿el fondo era blanco liso?")
    im = im.crop(caja)
    k = (lado - 2 * margen) / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    lienzo = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    lienzo.alpha_composite(im, ((lado - im.width) // 2, (lado - im.height) // 2))
    return lienzo

def ficha(im, texto, lado=600):
    f = Image.new("RGBA", (lado, lado), (255, 255, 255, 255))
    alto = int(lado * 0.74)
    d = im.resize((alto, alto), Image.LANCZOS)
    f.alpha_composite(d, ((lado - alto) // 2, int(lado * 0.04)))
    size = int(lado * 0.105)
    font = ImageFont.truetype(KG, size)
    while size > 10 and font.getlength(texto) > lado * 0.9:
        size -= 1; font = ImageFont.truetype(KG, size)
    ImageDraw.Draw(f).text((lado / 2, lado * 0.93), texto, font=font, fill=COLOR_ETIQUETA + (255,), anchor="ms")
    return f.convert("RGB")

def procesar(origen, texto):
    nombre = os.path.splitext(os.path.basename(origen))[0]
    os.makedirs(os.path.join(AQUI, "listas"), exist_ok=True)
    limpio = centrar(quitar_fondo(Image.open(origen)))
    limpio.save(os.path.join(AQUI, "listas", f"{nombre}.png"))
    ficha(limpio, texto.upper()).save(os.path.join(AQUI, "listas", f"{nombre}-ficha.png"))
    print("listo:", f"listas/{nombre}.png")

if __name__ == "__main__":
    import json
    etiquetas = json.load(open(os.path.join(AQUI, "etiquetas.json")))
    if len(sys.argv) >= 3:            # una sola: archivo + etiqueta
        procesar(sys.argv[1], sys.argv[2])
    else:                             # todas las de generadas/, con la etiqueta de etiquetas.json
        carpeta = os.path.join(AQUI, "generadas")
        archivos = sorted(x for x in os.listdir(carpeta) if x.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
        if not archivos: raise SystemExit("No hay imágenes en generadas/.")
        for x in archivos:
            nombre = os.path.splitext(x)[0]
            if nombre not in etiquetas:
                print(f"SALTEADA {x}: el nombre no coincide con ningún id de la tabla."); continue
            procesar(os.path.join(carpeta, x), etiquetas[nombre])
