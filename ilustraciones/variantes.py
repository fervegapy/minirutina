# Prueba de personalización por código (sin IA): color de pelo, color de ropa y anteojos.
#   python3 variantes.py   -> prueba/*.png y prueba/hoja-NN.png
# Cada ilustración se describe una sola vez en CONFIG (dónde está el pelo, la prenda y los ojos);
# después cualquier color sale automáticamente y siempre igual.
import os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

PELO = {"negro": (58, 56, 58), "castaño": (122, 84, 64), "rubio": (250, 210, 118), "pelirrojo": (212, 118, 66)}
ROPA = {"coral": (240, 122, 104), "verde": (146, 196, 160), "lila": (184, 164, 218)}
MARCO = (92, 70, 62)

CONFIG = {
    "13": dict(nombre="Leer",
        pelo=dict(base=(64, 64, 62), tol=45, seeds=[(500, 150), (200, 300), (820, 320)]),
        ropa=dict(base=(255, 130, 92), tol=38, box=(230, 690, 850, 960)),
        ojos=((430, 332), (597, 332)), lente=(66, 60)),
    "11": dict(nombre="Bloques",
        pelo=dict(base=(255, 214, 124), tol=24, box=(520, 20, 960, 335), cerrar=7, proteger=[(255, 196, 158), (240, 170, 130)], linea=(255, 172, 100)),
        ropa=dict(base=(160, 207, 222), tol=38, box=(570, 400, 905, 665)),
        ojos=((614, 312), (727, 330)), lente=(50, 50)),
    "23": dict(nombre="Abrigo",
        pelo=dict(base=(171, 120, 103), tol=34, box=(110, 0, 575, 610), cerrar=6, proteger=[(248, 200, 162), (222, 160, 120)], linea=(148, 100, 78)),
        ropa=dict(base=(255, 216, 125), tol=30, box=(225, 250, 800, 765), cerrar=5, proteger=[(248, 200, 162), (245, 222, 196)], linea=(255, 196, 98)),
        ojos=((358, 256), (500, 225)), lente=[(56, 56), (40, 54)]),
}

def dist(rgb, c):
    return np.sqrt(((rgb - np.array(c, float)) ** 2).sum(-1))

def mascara(rgb, alpha, r):
    """Peso 0..1 de cuánto pertenece cada píxel a la zona (pelo o prenda)."""
    d = dist(rgb, r["base"])
    duro = (d < r["tol"]) & (alpha > 20)
    lab, n = ndi.label(duro)
    keep = np.zeros(n + 1, bool)
    for (x, y) in r.get("seeds", []):
        if lab[y, x]: keep[lab[y, x]] = True
    if "box" in r:
        x0, y0, x1, y1 = r["box"]
        idx = np.arange(1, n + 1)
        area = ndi.sum(duro, lab, idx)
        cen = ndi.center_of_mass(duro, lab, idx)
        for i, a, (cy, cx) in zip(idx, area, cen):
            if a > 60 and x0 <= cx <= x1 and y0 <= cy <= y1: keep[i] = True
    zona = keep[lab]
    if r.get("cerrar"):  # incluye las líneas finas dibujadas dentro (mechones, costuras)
        k = r["cerrar"]
        yy, xx = np.ogrid[-k:k + 1, -k:k + 1]
        cerr = ndi.binary_closing(zona, structure=(xx * xx + yy * yy <= k * k), iterations=1)
        extra = cerr & ~zona & (alpha > 20)
        for c in r.get("proteger", []):
            extra &= dist(rgb, c) > 34
        extra &= rgb.mean(-1) < 235  # no pisar brillos blancos
        zona = zona | extra
        peso_extra = extra
    else:
        peso_extra = np.zeros_like(zona)
    if "linea" in r:  # el trazo de contorno (un tono más oscuro del mismo color) también cambia
        cand = (dist(rgb, r["linea"]) < 30) & (alpha > 20)
        l2, _ = ndi.label(cand | zona)          # solo los trazos que tocan la zona
        toca = np.unique(l2[zona]); toca = toca[toca > 0]
        lin = cand & np.isin(l2, toca) & ndi.binary_dilation(zona, iterations=45)
        zona = zona | lin
        peso_extra = peso_extra | lin
    # borde suave: en un anillo de 2 px el peso cae según qué tan parecido es el color
    anillo = ndi.binary_dilation(zona, iterations=2) & ~zona & (alpha > 0)
    suave = np.clip(1 - (d - r["tol"] * 0.6) / (r["tol"] * 0.9), 0, 1)
    w = np.where(zona, np.clip(1 - (d - r["tol"] * 0.75) / (r["tol"] * 0.5), 0.55, 1), 0.0)
    w = np.where(peso_extra, 1.0, w)
    w = np.where(anillo, suave * 0.9, w)
    return ndi.gaussian_filter(w, 0.6)

def recolorear(rgb, w, base, target):
    """Cambia el color conservando la textura: la diferencia de luz respecto del color base se mantiene."""
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    lb = float(np.array(base) @ np.array([0.299, 0.587, 0.114]))
    lt = float(np.array(target) @ np.array([0.299, 0.587, 0.114]))
    dl = lum - lb
    gan = np.where(dl < 0, 0.75 if lt > 110 else 0.45, 0.9 if lt > 110 else 0.7)
    nuevo = np.clip(np.array(target, float)[None, None, :] + (dl * gan)[..., None], 0, 255)
    return rgb * (1 - w[..., None]) + nuevo * w[..., None]

def anteojos(im, ojos, lente):
    S = 4
    (ax, ay), (bx, by) = ojos
    ang = math.degrees(math.atan2(by - ay, bx - ax))
    lentes = lente if isinstance(lente, list) else [lente, lente]
    capa = Image.new("RGBA", (im.width * S, im.height * S), (0, 0, 0, 0))
    for (cx, cy), (rx, ry) in zip(ojos, lentes):
        t = Image.new("RGBA", ((rx * 2 + 40) * S, (ry * 2 + 40) * S), (0, 0, 0, 0))
        d = ImageDraw.Draw(t)
        box = [20 * S, 20 * S, (rx * 2 + 20) * S, (ry * 2 + 20) * S]
        d.rounded_rectangle(box, radius=int(min(rx, ry) * 0.82 * S), fill=(255, 255, 255, 46), outline=MARCO + (255,), width=9 * S)
        t = t.rotate(-ang, resample=Image.BICUBIC)
        capa.alpha_composite(t, (int(cx * S - t.width / 2), int(cy * S - t.height / 2)))
    d = ImageDraw.Draw(capa)
    ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    ra, rb = lentes[0][0], lentes[1][0]
    p0 = ((ax + ux * (ra - 2)) * S, (ay + uy * (ra - 2) - 6) * S)
    p1 = ((bx - ux * (rb - 2)) * S, (by - uy * (rb - 2) - 6) * S)
    d.line([p0, p1], fill=MARCO + (255,), width=9 * S)
    capa = capa.resize(im.size, Image.LANCZOS)
    # solo sobre el dibujo: no se sale de la figura
    a = np.array(capa); a[..., 3] = (a[..., 3] * (np.array(im)[..., 3] > 30)).astype(np.uint8)
    out = im.copy(); out.alpha_composite(Image.fromarray(a)); return out

def variante(key, pelo=None, ropa=None, lentes=False):
    c = CONFIG[key]
    im = Image.open(f"rgba/{key}.png").convert("RGBA")
    arr = np.array(im).astype(float); rgb, alpha = arr[..., :3], arr[..., 3]
    orig = rgb.copy()
    if pelo: rgb = recolorear(rgb, mascara(orig, alpha, c["pelo"]), c["pelo"]["base"], PELO[pelo])
    if ropa: rgb = recolorear(rgb, mascara(orig, alpha, c["ropa"]), c["ropa"]["base"], ROPA[ropa])
    out = Image.fromarray(np.dstack([rgb, alpha]).round().astype(np.uint8))
    return anteojos(out, c["ojos"], c["lente"]) if lentes else out

def hoja(key):
    os.makedirs("prueba", exist_ok=True)
    celdas = [("Original", {})] + [(f"Pelo {p}", dict(pelo=p)) for p in PELO] + \
             [(f"Ropa {r}", dict(ropa=r)) for r in ROPA] + [("Anteojos", dict(lentes=True)),
              ("Todo junto", dict(pelo="pelirrojo", ropa="verde", lentes=True))]
    T, cols, pad, lab = 420, 5, 16, 44
    W, H = cols * T + pad * 2, 2 * (T + lab) + pad * 2
    sh = Image.new("RGB", (W, H), (250, 246, 231)); d = ImageDraw.Draw(sh)
    try: f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 26)
    except Exception: f = ImageFont.load_default()
    for i, (t, kw) in enumerate(celdas):
        im = variante(key, **kw)
        im.save(f"prueba/{key}-{t.lower().replace(' ', '-')}.png")
        th = im.resize((T - 20, T - 20), Image.LANCZOS)
        x, y = pad + (i % cols) * T, pad + (i // cols) * (T + lab)
        d.rounded_rectangle([x + 4, y + 4, x + T - 4, y + T + lab - 6], 18, fill="white", outline=(229, 231, 235))
        sh.paste(th, (x + 10, y + 10), th)
        d.text((x + T / 2, y + T + 8), t, fill=(34, 36, 78), font=f, anchor="mm")
    sh.save(f"prueba/hoja-{key}.png")

if __name__ == "__main__":
    for k in CONFIG: hoja(k)
    print("ok")
