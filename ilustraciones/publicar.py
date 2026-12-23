# Publica en el sitio las ilustraciones generadas con Gemini.
#   python3 ilustraciones/publicar.py
#
# 1. Formatea lo que haya en nuevas/generadas/ (fondo transparente, centrado).
# 2. Copia cada ilustración a public/icons/v2/ (con etiqueta) y public/icons/v2/sin/ (sin etiqueta).
# 3. En las que tienen al nene o a la nena, genera capas transparentes para cambiar el
#    color de pelo, el color de ropa y agregar anteojos o audífono: public/icons/v2/capas/.
#    La silla de ruedas cambia la pose: es otra ilustración, {escena}-{genero}-silla
#    (se hacen con silla.py; ver nuevas/INSTRUCCIONES.md), que se publica igual que las demás.
#    El sitio apila base + capas; no recolorea nada en vivo.
# 4. Escribe public/icons/v2/manifiesto.json (qué hay publicado) y revision-capas.png (para revisar).
#
# El sitio solo usa este set si NEXT_PUBLIC_ILUSTRACIONES_V2=1 (.env.local). Si una
# ilustración no está publicada, se sigue viendo la actual.
import json, math, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, "nuevas"))
import variantes
from variantes import mascara, recolorear
import formatear

LISTAS = os.path.join(AQUI, "nuevas", "listas")
GENERADAS = os.path.join(AQUI, "nuevas", "generadas")
V2 = os.path.join(RAIZ, "public", "icons", "v2")
MANIFIESTO = os.path.join(V2, "manifiesto.json")

# Colores del personaje fijo (los del texto base de Gemini) y las opciones del customizer.
# Las claves tienen que coincidir con lib/personaje.ts.
PIEL = (245, 203, 170)
PELO_BASE = (114, 67, 36)
ROPA_BASE = {"nino": (82, 146, 123), "nina": (204, 88, 62)}
# Tonos de piel (la clara es el dibujo original). Van en toda escena donde se ve
# piel, también la de la familia: si no, el nene y su mamá quedarían distintos.
TONOS_PIEL = {"triguena": (226, 172, 126), "morena": (184, 126, 84), "oscura": (150, 100, 70)}
# Cajas (x0, y0, x1, y1) con cosas del color de la piel que no son piel.
NO_PIEL = {
    "disfraz-nino": [(370, 470, 640, 830)], "disfraz-nina": [(370, 470, 640, 830)],   # la panza del dragón
    "levantarse-nino": [(0, 470, 1000, 1000), (560, 0, 1000, 190)], "levantarse-nina": [(0, 470, 1000, 1000), (560, 0, 1000, 190)],
    "luces": [(0, 0, 640, 1000)],
    # Con silla de ruedas: la panza del dragón y la madera de las camas.
    "disfraz-nino-silla": [(435, 450, 605, 640)], "disfraz-nina-silla": [(435, 450, 598, 640)],
    "levantarse-nino-silla": [(200, 352, 330, 500), (592, 345, 720, 500), (0, 500, 1000, 1000)],
    "levantarse-nina-silla": [(250, 330, 310, 520), (0, 500, 1000, 1000)],
    "dormir-nino-silla": [(0, 640, 1000, 1000)], "dormir-nina-silla": [(0, 640, 1000, 1000)],
}
FAMILIA = ("mamallega", "papallega", "papamamallegan", "busca-mama", "busca-papa", "busca-abuelos", "guarde", "abuelos",
           "tios", "padrinos", "primos", "almuerzo-familiar", "mama-viaja", "papa-viaja", "manos", "orar", "luces")
PELO = {"negro": (58, 56, 58), "rubio": (217, 179, 130), "pelirrojo": (212, 118, 66)}          # castaño = original
ROPA = {"celeste": (165, 205, 222), "coral": (204, 88, 62), "verde": (82, 146, 123),
        "amarillo": (250, 212, 120), "lila": (184, 164, 218)}
ROPA_ORIGINAL = {"nino": "verde", "nina": "coral"}
MARCO = (92, 70, 62)
AUDIFONO = (127, 179, 213)
# Accesorios que se dibujan solos encima (los otros son ilustraciones aparte).
ACC_CAPA = ("anteojos", "audifono")
ACC_VARIANTE = ("silla",)

# Correcciones a mano por ilustración, cuando la detección automática falla:
#   "agua-nino": {"ojos": ((430, 332), (597, 332)), "sin": ["anteojos"]}
AJUSTES = {
    # El disfraz tapa la ropa y las orejas.
    "disfraz-nino": {"sin": ["ropa", "audifono"]}, "disfraz-nina": {"sin": ["ropa", "audifono"], "encadenar": 170},
    "festejo-nina": {"encadenar": 110}, "levantarse-nina": {"encadenar": 90}, "levantarse-nino": {"fuera": [(0, 495, 370, 1000), (635, 495, 1000, 1000), (0, 518, 1000, 1000)]},
    # "fuera": cajas (x0, y0, x1, y1) que no son ropa aunque tengan su color (pelota, bloques).
    "amigos-nina": {"fuera": [(385, 240, 660, 560)]}, "ordenar-nino": {"fuera": [(480, 380, 1000, 1000)]},
    "ordenar-nina": {"fuera": [(480, 380, 1000, 1000)]},
    # Las mismas escenas con silla de ruedas.
    "disfraz-nino-silla": {"sin": ["ropa", "audifono"]}, "disfraz-nina-silla": {"sin": ["ropa", "audifono"], "encadenar": 170},
    "levantarse-nino-silla": {"fuera": [(0, 488, 372, 1000), (546, 488, 1000, 1000), (0, 497, 1000, 1000)]},
    "levantarse-nina-silla": {"encadenar": 90}, "amigos-nina-silla": {"fuera": [(400, 280, 665, 565)]},
}

LUM = np.array([0.299, 0.587, 0.114])
def oscuro(c, k=0.84): return tuple(int(v * k) for v in c)
_ROPAS = [tuple(c) for c in ROPA_BASE.values()]
_ROPAS_OSCURAS = [oscuro(c) for c in _ROPAS]
def dist(rgb, c):
    """Para la ropa pesa más el tono que la luz: agarra las sombras del vestido y
    separa el verde de la remera del azul del pantalón. Para el resto, distancia común."""
    if tuple(c) not in _ROPAS + _ROPAS_OSCURAS: return variantes.dist_rgb(rgb, c)
    peso = 0.3 if tuple(c) in _ROPAS_OSCURAS else 0.45
    c = np.array(c, float); l, lc = rgb @ LUM, float(c @ LUM)
    cr = (rgb - l[..., None]) * np.clip(lc / np.maximum(l, 30), 0.6, 1.8)[..., None] - (c - lc)
    return np.sqrt((peso * (l - lc)) ** 2 + 1.4 * (cr ** 2).sum(-1))
variantes.dist_rgb = variantes.dist
variantes.dist = dist

def partes(nombre):
    if nombre == "dia-nino": return nombre, None, None      # Día del Niño: no es la versión nene de nada
    """("agua", "nino", "silla") para "agua-nino-silla"; ("agua", "nino", None) para "agua-nino"."""
    p = nombre.split("-")
    acc = p.pop() if len(p) > 1 and p[-1] in ACC_VARIANTE else None
    gen = p.pop() if p and p[-1] in ("nino", "nina") else None
    return "-".join(p), gen, acc

def genero_de(nombre):
    return partes(nombre)[1] if nombre not in ("nino", "nina") else nombre

def detectar_ojos(rgb, alpha, piel):
    """El par de ojos que tiene arriba el pelo castaño del nene o la nena (no los de mamá o un amigo)."""
    lab, n = ndi.label((rgb @ LUM < 88) & (alpha > 200))
    cand = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = int((lab[sl] == i).sum())
        if not (50 <= area <= 9000) or not (0.5 <= w / h <= 1.7) or area / (w * h) < 0.55: continue
        g = max(6, w // 3)
        z = piel[max(sl[0].start - g, 0):sl[0].stop + g, max(sl[1].start - g, 0):sl[1].stop + g]
        if z.mean() >= 0.4: cand.append(((sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2, area))
    pelo, mejor = dist(rgb, PELO_BASE) < 34, None
    for a in cand:
        for b in cand:
            dx, dy = b[0] - a[0], abs(b[1] - a[1])
            if not (35 <= dx <= 620 and dy < 0.6 * dx and max(a[2], b[2]) / min(a[2], b[2]) < 2.4): continue
            y, x = (a[1] + b[1]) / 2, (a[0] + b[0]) / 2
            q = pelo[int(max(y - 1.5 * dx, 0)):int(max(y - 0.35 * dx, 0)), int(max(x - dx, 0)):int(x + dx)]
            if q.size == 0 or q.mean() < 0.3: continue
            if mejor is None or a[2] + b[2] > mejor[2]: mejor = ((a[0], a[1]), (b[0], b[1]), a[2] + b[2])
    return (mejor[0], mejor[1]) if mejor else None

def cara_sin_ojos(rgb, piel):
    """Ojos cerrados (dormir, relajarse): la cara es la mancha de piel más rodeada de pelo castaño."""
    lab, n = ndi.label(piel); pelo = dist(rgb, PELO_BASE) < 40; mejor = None
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 1200: continue
        q = (ndi.binary_dilation(m, iterations=16) & pelo).sum()
        if mejor is None or q > mejor[0]: mejor = (q, m)
    return mejor[1] if mejor else None

def semillas(rgb, alpha, base, tol, cerca, area_min, excluir=None, encadenar=0, area_cadena=None):
    """Un punto por cada mancha del color `base` que toca la zona `cerca`.
    `excluir`: zona donde no puede estar (las mejillas, dentro de la cara).
    `encadenar`: suma manchas a esa distancia de las ya elegidas (colitas separadas por la gomita)."""
    duro = (dist(rgb, base) < tol) & (alpha > 20)
    lab, n = ndi.label(duro)
    if not n: return []
    idx = np.arange(1, n + 1)
    area = ndi.sum(duro, lab, idx)
    ok = (area > area_min) & (ndi.maximum(cerca, lab, idx) > 0)
    if excluir is not None: ok &= ndi.mean(excluir, lab, idx) < 0.5
    for _ in range(2 if encadenar else 0):
        zona = ndi.binary_dilation(np.isin(lab, idx[ok]), iterations=encadenar)
        mas = (area > (area_cadena or area_min)) & (ndi.maximum(zona, lab, idx) > 0)
        if excluir is not None: mas &= ndi.mean(excluir, lab, idx) < 0.5
        ok |= mas
    out = []
    for i in idx[ok]:
        ys, xs = np.nonzero(lab == i); out.append((int(xs[0]), int(ys[0])))
    return out

def capa_color(rgb, alpha, w, base, target):
    nuevo = recolorear(rgb, np.ones_like(w), base, target)
    a = (w * alpha).clip(0, 255)
    return Image.fromarray(np.dstack([nuevo, a]).round().astype(np.uint8))

def capa_anteojos(im, ojos):
    S = 4
    (ax, ay), (bx, by) = ojos
    dx = math.hypot(bx - ax, by - ay); ang = math.degrees(math.atan2(by - ay, bx - ax))
    rx, ry = int(dx * 0.40), int(dx * 0.37); grosor = max(6, int(dx * 0.05))
    capa = Image.new("RGBA", (im.width * S, im.height * S), (0, 0, 0, 0))
    for (cx, cy) in ojos:
        t = Image.new("RGBA", ((rx * 2 + 40) * S, (ry * 2 + 40) * S), (0, 0, 0, 0))
        ImageDraw.Draw(t).rounded_rectangle([20 * S, 20 * S, (rx * 2 + 20) * S, (ry * 2 + 20) * S],
                                            radius=int(min(rx, ry) * 0.82 * S), outline=MARCO + (255,), width=grosor * S)
        t = t.rotate(-ang, resample=Image.BICUBIC)
        capa.alpha_composite(t, (int(cx * S - t.width / 2), int(cy * S - t.height / 2)))
    ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    ImageDraw.Draw(capa).line([((ax + ux * (rx - 2)) * S, (ay + uy * (rx - 2) - grosor * 0.6) * S),
                               ((bx - ux * (rx - 2)) * S, (by - uy * (rx - 2) - grosor * 0.6) * S)], fill=MARCO + (255,), width=grosor * S)
    capa = capa.resize(im.size, Image.LANCZOS)
    a = np.array(capa); a[..., 3] = (a[..., 3] * (np.array(im)[..., 3] > 30)).astype(np.uint8)
    return Image.fromarray(a)

def capa_audifono(im, ojos, cara, piel):
    """Un audífono detrás de la oreja izquierda: busca el borde de la oreja (la piel
    que sigue a la izquierda de la cara, a la altura de los ojos) y lo apoya ahí."""
    (ax, ay), (bx, by) = ojos
    dx = math.hypot(bx - ax, by - ay)
    y = int(min(max((ay + by) / 2 + dx * 0.12, 0), cara.shape[0] - 1))
    x = int(ax - dx * 0.35)                            # desde la mejilla, pasando el ojo
    if x < 0 or not piel[y, max(x - 6, 0):x + 7].any(): return None
    # sigue a la izquierda por la oreja, saltando el trazo del contorno (hasta 14 px sin piel)
    hueco = 0
    while x - 1 >= 0 and hueco < 14:
        x -= 1
        if piel[y, x]: hueco = 0
        else: hueco += 1
    x += hueco                                         # último píxel con piel: el borde de la oreja
    w, h = max(14, int(dx * 0.20)), max(30, int(dx * 0.50))
    S = 4
    capa = Image.new("RGBA", (im.width * S, im.height * S), (0, 0, 0, 0))
    ImageDraw.Draw(capa).rounded_rectangle([(x - w * 0.5) * S, (y - h * 0.7) * S, (x + w * 0.3) * S, (y + h * 0.2) * S],
                                           radius=int(w * 0.4 * S), fill=AUDIFONO + (255,), outline=oscuro(AUDIFONO, 0.78) + (255,), width=max(2, int(dx * 0.02)) * S)
    return capa.resize(im.size, Image.LANCZOS)

def capas_piel(im, fuera=()):
    """Multiplica el color, así las líneas de la nariz, las orejas y los dedos se oscurecen con la piel."""
    arr = np.array(im).astype(float); rgb, alpha = arr[..., :3], arr[..., 3]
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    base = variantes.dist_rgb(rgb, PIEL) < 30
    lab, n = ndi.label(base & (alpha > 60))
    if not n: return {}
    base = np.isin(lab, 1 + np.where(ndi.sum(base, lab, np.arange(1, n + 1)) > 90)[0])
    # sombras y líneas dibujadas sobre la piel: más oscuras, del mismo tono, pegadas a ella
    linea = (R > 150) & (R - G > 34) & (R - G < 98) & (G - B > 18) & (G - B < 66) & (alpha > 100)
    zona = base | (linea & ndi.binary_dilation(base, iterations=7))
    anillo = ndi.binary_dilation(zona, iterations=2) & ~zona
    d = variantes.dist_rgb(rgb, PIEL)
    w = np.where(zona, 1.0, np.where(anillo, np.clip(1 - d / 110, 0, 1), 0))
    w = ndi.gaussian_filter(w, 0.6)
    for x0, y0, x1, y1 in fuera: w[y0:y1, x0:x1] = 0
    if w.sum() < 400: return {}
    return {f"piel-{k}": Image.fromarray(np.dstack([np.clip(rgb * np.array(c) / np.array(PIEL), 0, 255), (w * alpha).clip(0, 255)]).round().astype(np.uint8))
            for k, c in TONOS_PIEL.items()}

def capas_de(nombre, im):
    """Devuelve {clave: capa RGBA 1000x1000} para pelo-*, ropa-*, anteojos y audifono."""
    gen = genero_de(nombre); aj = AJUSTES.get(nombre, {}); sin = aj.get("sin", [])
    arr = np.array(im).astype(float); rgb, alpha = arr[..., :3], arr[..., 3]
    piel = (dist(rgb, PIEL) < 48) & (alpha > 100)
    ojos = aj.get("ojos") or detectar_ojos(rgb, alpha, piel)
    # la cara: la mancha de piel que contiene los ojos
    lab, n = ndi.label(piel)
    if not n: return {}
    cara = None
    if ojos:
        (ax, ay), (bx, by) = ojos
        y, x = int((ay + by) / 2), int((ax + bx) / 2)
        cerca = lab[max(y - 8, 0):y + 9, max(x - 8, 0):x + 9]; cerca = cerca[cerca > 0]
        if len(cerca): cara = lab == np.bincount(cerca).argmax()
    if cara is None: cara = cara_sin_ojos(rgb, piel)
    if cara is None: return {}
    # El pelo se busca solo alrededor de la cabeza (una cama o unos zapatos marrones no son pelo)
    # y nunca dentro de la cara (ojos y cejas son casi del mismo marrón).
    yy, xx = np.ogrid[:rgb.shape[0], :rgb.shape[1]]
    if ojos: cx, cy, radio = (ax + bx) / 2, (ay + by) / 2, 2.8 * math.hypot(bx - ax, by - ay)
    else:
        ys, xs = np.nonzero(cara); cx, cy, radio = xs.mean(), ys.mean(), 1.5 * max(np.ptp(xs), np.ptp(ys))
    no_pelo = ndi.binary_fill_holes(cara) | (np.hypot(xx - cx, yy - cy) > radio)
    out = {}
    pelo_w = np.zeros(alpha.shape)
    if "pelo" not in sin:
        s = semillas(rgb, alpha, PELO_BASE, 40, ndi.binary_dilation(cara, iterations=14), 300, excluir=no_pelo, encadenar=aj.get("encadenar", 45))
        if s:
            w = mascara(rgb, alpha, dict(base=PELO_BASE, tol=40, seeds=s, cerrar=5, proteger=[PIEL], linea=oscuro(PELO_BASE)))
            pelo_w = w
            for k, c in PELO.items(): out[f"pelo-{k}"] = capa_color(rgb, alpha, w, PELO_BASE, c)
    if "ropa" not in sin:
        base = ROPA_BASE[gen]
        no_ropa = ndi.binary_fill_holes(cara) | (pelo_w > 0.3)
        for x0, y0, x1, y1 in aj.get("fuera", []): no_ropa[y0:y1, x0:x1] = True
        # area_cadena: también los pedacitos pegados a la prenda (lo que se ve a través de un vaso)
        s = semillas(rgb, alpha, base, 38, ndi.binary_dilation(piel, iterations=14), 1500, excluir=no_ropa, encadenar=22, area_cadena=120)
        if s:
            w = mascara(rgb, alpha, dict(base=base, tol=38, seeds=s, cerrar=4, proteger=[PIEL], linea=oscuro(base)))
            if gen == "nina":                          # la sombra de adentro del vestido: rojo bien oscuro
                R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
                sombra = (R > 95) & (G < 0.46 * R) & (B < 0.42 * R) & (abs(G - B) < 0.16 * R) & (alpha > 100)
                l3, _ = ndi.label(sombra | (w > 0.5)); toca = np.unique(l3[w > 0.5]); toca = toca[toca > 0]
                cerca = ndi.binary_dilation(w > 0.5, iterations=26)
                w = np.maximum(w, ndi.gaussian_filter((sombra & (np.isin(l3, toca) | cerca)).astype(float), 0.6))
            w = np.where(no_ropa, 0, w)
            for k, c in ROPA.items():
                if k != ROPA_ORIGINAL[gen]: out[f"ropa-{k}"] = capa_color(rgb, alpha, w, base, c)
    if ojos and "anteojos" not in sin: out["anteojos"] = capa_anteojos(im, ojos)
    if ojos and "audifono" not in sin:
        c = capa_audifono(im, ojos, cara, piel)
        if c is not None: out["audifono"] = c
    return out

LADO, ALTO, SIN = 600, int(600 * 0.74), 400
def a_ficha(capa):      # misma posición que el dibujo dentro de la ficha con etiqueta
    f = Image.new("RGBA", (LADO, LADO), (0, 0, 0, 0))
    f.alpha_composite(capa.resize((ALTO, ALTO), Image.LANCZOS), ((LADO - ALTO) // 2, int(LADO * 0.04)))
    return f

# Sin etiqueta: stickers y decoraciones (estrella, corazón, sol, luna). Van solo a sin/.
SUELTAS = ("estrella", "brillante", "corazon", "check", "manana-left", "noche-left", "festejo-nino", "festejo-nina", "festejo-nino-silla", "festejo-nina-silla", "sol-feliz", "luna-noche",
           "muestra-nino-silla", "muestra-nina-silla")
LADO_SUELTA = 900          # se imprimen grandes (stickers de 5 cm, el festejo de la meta)

def guardar(im, ruta):
    """PNG de 256 colores: pesa la cuarta parte y en un dibujo plano no se nota."""
    if im.mode == "RGBA": q = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    else: q = im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(ruta, optimize=True)

def info_capas(capas):
    return {"piel": sorted(k[5:] for k in capas if k.startswith("piel-")),
             "pelo": sorted(k[5:] for k in capas if k.startswith("pelo-")),
             "ropa": sorted(k[5:] for k in capas if k.startswith("ropa-")),
             "accesorios": [a for a in ACC_CAPA if a in capas]}

def fila_revision(nombre, im, capas):
    # Fila de la hoja de revisión: original, pelos, dos ropas, accesorios y todo junto.
    T = 240
    ropas = [k for k in capas if k.startswith("ropa-")]
    celdas = [()] + [(f"piel-{k}",) for k in TONOS_PIEL] + [("piel-morena", "pelo-negro"), ("piel-oscura", "pelo-negro", *ropas[:1])] + [(f"pelo-{k}",) for k in PELO] + [(k,) for k in ropas[:2]] + [()] * (2 - len(ropas[:2])) \
             + [("pelo-rubio", *ropas[-1:], *ACC_CAPA)]
    fila = Image.new("RGB", (len(celdas) * T, T), "white")
    for c, ks in enumerate(celdas):
        o = im.copy()
        for k in ks:
            if k in capas: o.alpha_composite(capas[k])
        o = o.resize((T, T), Image.LANCZOS); fila.paste(o, (c * T, 0), o)
    ImageDraw.Draw(fila).text((6, 4), nombre, fill="red")
    return fila

def publicar_una(tarea):
    nombre, origen, etiqueta, tr = tarea
    destino = os.path.join(LISTAS, f"{nombre}.png")
    if origen and (not os.path.exists(destino) or os.path.getmtime(destino) < os.path.getmtime(origen)):
        limpio = formatear.centrar(formatear.quitar_fondo(Image.open(origen)))
        if nombre.startswith("festejo"):   # va sobre fondo de color: también se saca el blanco entre los brazos
            a = np.array(limpio); lab, n = ndi.label((a[..., :3].min(-1) > 243) & (a[..., 3] > 0))
            for i in range(1, n + 1):
                m = lab == i
                if m.sum() > 150: a[ndi.binary_dilation(m, iterations=2)] = 0
            limpio = formatear.centrar(Image.fromarray(a))
        limpio.save(destino)
        if etiqueta: formatear.ficha(limpio, etiqueta.upper()).save(os.path.join(LISTAS, f"{nombre}-ficha.png"))
    im = Image.open(destino).convert("RGBA")
    if not etiqueta:                   # stickers: con aire alrededor, porque se cortan en círculo
        if not nombre.startswith(("festejo", "sol-", "luna-", "muestra-")):
            lienzo = Image.new("RGBA", im.size, (0, 0, 0, 0)); k = int(im.width * 0.8)
            lienzo.alpha_composite(im.resize((k, k), Image.LANCZOS), ((im.width - k) // 2,) * 2); im = lienzo
        guardar(im.resize((LADO_SUELTA, LADO_SUELTA), Image.LANCZOS), os.path.join(V2, "sin", f"{nombre}.png"))
        if not nombre.startswith(("festejo", "muestra-")): return nombre, {}, None
        # El que festeja en Recompensas y los del selector también se personalizan.
        capas = capas_piel(im) | capas_de(nombre, im)
        for k, capa in capas.items():
            guardar(capa.resize((LADO_SUELTA, LADO_SUELTA), Image.LANCZOS), os.path.join(V2, "sin", "capas", f"{nombre}.{k}.png"))
        return nombre, info_capas(capas), fila_revision(nombre, im, capas)
    guardar(im.resize((SIN, SIN), Image.LANCZOS), os.path.join(V2, "sin", f"{nombre}.png"))
    info = {}
    if not etiqueta: return nombre, info, None
    guardar(formatear.ficha(im, etiqueta), os.path.join(V2, f"{nombre}.png"))
    # Fichas en inglés y portugués: mismo dibujo, otra etiqueta. Las capas
    # del personaje son las mismas (el dibujo está en el mismo lugar).
    for idioma in ("en", "pt"):
        if tr.get(idioma):
            guardar(formatear.ficha(im, tr[idioma].upper()), os.path.join(V2, idioma, f"{nombre}.png"))
    if tr: info["idiomas"] = sorted(tr)
    if not genero_de(nombre) and nombre not in FAMILIA: return nombre, info, None
    capas = capas_piel(im, NO_PIEL.get(nombre, ())) | (capas_de(nombre, im) if genero_de(nombre) else {})
    if nombre in ("agua-nino", "agua-nina"):   # el del selector de personaje, que se ve en grande
        guardar(im.resize((LADO_SUELTA, LADO_SUELTA), Image.LANCZOS), os.path.join(V2, "grande", f"{nombre}.png"))
        for k, capa in capas.items():
            guardar(capa.resize((LADO_SUELTA, LADO_SUELTA), Image.LANCZOS), os.path.join(V2, "grande", "capas", f"{nombre}.{k}.png"))
    for k, capa in capas.items():
        a_ficha(capa).save(os.path.join(V2, "capas", f"{nombre}.{k}.png"), optimize=True)
        capa.resize((SIN, SIN), Image.LANCZOS).save(os.path.join(V2, "sin", "capas", f"{nombre}.{k}.png"), optimize=True)
    return nombre, info | info_capas(capas), fila_revision(nombre, im, capas)

def main():
    etiquetas = json.load(open(os.path.join(AQUI, "nuevas", "etiquetas.json")))
    # Etiqueta en inglés y portugués, por id del sitio (sale de ACTIVIDADES en lib/i18n/compra.ts).
    traducciones = json.load(open(os.path.join(AQUI, "nuevas", "traducciones.json")))
    os.makedirs(LISTAS, exist_ok=True)
    for d in ("", "sin", "capas", "sin/capas", "grande", "grande/capas", "en", "pt"): os.makedirs(os.path.join(V2, d), exist_ok=True)
    origenes = {}
    for x in sorted(os.listdir(GENERADAS)) if os.path.isdir(GENERADAS) else []:
        nombre, ext = os.path.splitext(x)
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".webp"): continue
        if nombre not in etiquetas and nombre not in SUELTAS:
            print(f"SALTEADA {x}: el nombre no coincide con ningún id de la tabla."); continue
        origenes[nombre] = os.path.join(GENERADAS, x)
    for x in os.listdir(LISTAS):       # las que ya estaban formateadas
        n = x[:-4]
        if x.endswith(".png") and not n.endswith("-ficha") and (etiquetas.get(n) or n in SUELTAS): origenes.setdefault(n, None)
    tareas = [(n, origenes[n], etiquetas.get(n), traducciones.get(partes(n)[0] or n, {})) for n in sorted(origenes)]
    with Pool(min(6, os.cpu_count() or 2)) as pool: hechas = pool.map(publicar_una, tareas, chunksize=2)
    manifiesto, revision = {}, []
    for nombre, info, fila in hechas:
        manifiesto[nombre] = info
        if fila is None: continue
        revision.append(fila)
        if not genero_de(nombre): continue
        faltan = [n for n in ("pelo", "ropa") if not info[n]] + [a for a in ACC_CAPA if a not in info["accesorios"]]
        if faltan: print(f"{nombre}: SIN {', '.join(faltan)}")
    # El sitio lo lee al cargar la página (no va dentro del código), así que
    # publicar y recargar alcanza: no hace falta reiniciar el servidor.
    json.dump(manifiesto, open(MANIFIESTO, "w"), ensure_ascii=False, indent=1, sort_keys=True)
    # 4. hoja de revisión
    if revision:
        sh = Image.new("RGB", (revision[0].width, 240 * len(revision)), "white")
        for r, fila in enumerate(revision): sh.paste(fila, (0, r * 240))
        sh.save(os.path.join(AQUI, "revision-capas.png"))
    con = sum(1 for v in manifiesto.values() if v.get("pelo"))
    print(f"\nPublicadas: {len(manifiesto)} ilustraciones ({con} con personaje). Revisá ilustraciones/revision-capas.png")

if __name__ == "__main__":
    main()
