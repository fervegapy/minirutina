# Publica en el sitio las ilustraciones generadas con Gemini.
#   python3 ilustraciones/publicar.py
#
# 1. Formatea lo que haya en nuevas/generadas/ (fondo transparente, centrado).
# 2. Copia cada ilustración a public/icons/v2/ (con etiqueta) y public/icons/v2/sin/ (sin etiqueta).
# 3. En las que tienen al nene o a la nena, genera capas transparentes para cambiar el
#    color de pelo, el color de ropa y agregar anteojos o audífono: public/icons/v2/capas/.
#    Silla de ruedas y yeso cambian la pose: son otra ilustración, {escena}-{genero}-silla
#    o -yeso (ver nuevas/INSTRUCCIONES.md), que se publica igual que las demás.
#    El sitio apila base + capas; no recolorea nada en vivo.
# 4. Escribe public/icons/v2/manifiesto.json (qué hay publicado) y revision-capas.png (para revisar).
#
# El sitio solo usa este set si NEXT_PUBLIC_ILUSTRACIONES_V2=1 (.env.local). Si una
# ilustración no está publicada, se sigue viendo la actual.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI); sys.path.insert(0, os.path.join(AQUI, "nuevas"))
from variantes import dist, mascara, recolorear
import formatear

LISTAS = os.path.join(AQUI, "nuevas", "listas")
GENERADAS = os.path.join(AQUI, "nuevas", "generadas")
V2 = os.path.join(RAIZ, "public", "icons", "v2")
MANIFIESTO = os.path.join(V2, "manifiesto.json")

# Colores del personaje fijo (los del texto base de Gemini) y las opciones del customizer.
# Las claves tienen que coincidir con lib/personaje.ts.
PIEL = (242, 192, 155)
PELO_BASE = (135, 85, 65)
ROPA_BASE = {"nino": (165, 205, 222), "nina": (242, 128, 92)}
PELO = {"negro": (58, 56, 58), "rubio": (217, 179, 130), "pelirrojo": (212, 118, 66)}          # castaño = original
ROPA = {"celeste": (165, 205, 222), "coral": (242, 128, 92), "verde": (146, 196, 160),
        "amarillo": (250, 212, 120), "lila": (184, 164, 218)}
ROPA_ORIGINAL = {"nino": "celeste", "nina": "coral"}
MARCO = (92, 70, 62)
AUDIFONO = (127, 179, 213)
# Accesorios que se dibujan solos encima (los otros son ilustraciones aparte).
ACC_CAPA = ("anteojos", "audifono")
ACC_VARIANTE = ("silla", "yeso")

# Correcciones a mano por ilustración, cuando la detección automática falla:
#   "agua-nino": {"ojos": ((430, 332), (597, 332)), "sin": ["anteojos"]}
AJUSTES = {}

def partes(nombre):
    """("agua", "nino", "silla") para "agua-nino-silla"; ("agua", "nino", None) para "agua-nino"."""
    p = nombre.split("-")
    acc = p.pop() if len(p) > 1 and p[-1] in ACC_VARIANTE else None
    gen = p.pop() if p and p[-1] in ("nino", "nina") else None
    return "-".join(p), gen, acc

def genero_de(nombre):
    return partes(nombre)[1] if nombre not in ("nino", "nina") else nombre

def detectar_ojos(rgb, alpha, piel):
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    lab, n = ndi.label((lum < 80) & (alpha > 200))
    cand = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = int((lab[sl] == i).sum())
        if not (120 <= area <= 3200) or not (0.6 <= w / h <= 1.7) or area / (w * h) < 0.55: continue
        y0, y1, x0, x1 = max(sl[0].start - 8, 0), sl[0].stop + 8, max(sl[1].start - 8, 0), sl[1].stop + 8
        if piel[y0:y1, x0:x1].mean() < 0.45: continue           # tiene que estar rodeado de piel
        cand.append(((sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2, area))
    mejor = None
    for a in cand:
        for b in cand:
            dx, dy = b[0] - a[0], abs(b[1] - a[1])
            if 60 <= dx <= 480 and dy < 0.35 * dx and max(a[2], b[2]) / min(a[2], b[2]) < 2.2:
                if mejor is None or a[2] + b[2] > mejor[2]: mejor = ((a[0], a[1]), (b[0], b[1]), a[2] + b[2])
    return (mejor[0], mejor[1]) if mejor else None

def semillas(rgb, alpha, base, tol, cerca, area_min, excluir=None, encadenar=0):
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
        mas = (area > area_min) & (ndi.maximum(zona, lab, idx) > 0)
        if excluir is not None: mas &= ndi.mean(excluir, lab, idx) < 0.5
        ok |= mas
    out = []
    for i in idx[ok]:
        ys, xs = np.nonzero(lab == i); out.append((int(xs[0]), int(ys[0])))
    return out

def oscuro(c, k=0.84): return tuple(int(v * k) for v in c)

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
    xs = np.nonzero(cara[y])[0]
    if not len(xs): return None
    x = int(xs.min())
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
    ImageDraw.Draw(capa).rounded_rectangle([(x - w * 0.55) * S, (y - h * 0.75) * S, (x + w * 0.45) * S, (y + h * 0.25) * S],
                                           radius=int(w * 0.5 * S), fill=AUDIFONO + (255,), outline=MARCO + (255,), width=max(3, int(dx * 0.025)) * S)
    return capa.resize(im.size, Image.LANCZOS)

def capas_de(nombre, im):
    """Devuelve {clave: capa RGBA 1000x1000} para pelo-*, ropa-*, anteojos y audifono."""
    gen = genero_de(nombre); aj = AJUSTES.get(nombre, {}); sin = aj.get("sin", [])
    arr = np.array(im).astype(float); rgb, alpha = arr[..., :3], arr[..., 3]
    piel = (dist(rgb, PIEL) < 48) & (alpha > 100)
    ojos = aj.get("ojos") or detectar_ojos(rgb, alpha, piel)
    # la cara: la mancha de piel que contiene los ojos; si no hay ojos, la más grande
    lab, n = ndi.label(piel)
    if not n: return {}
    if ojos: cara = lab == lab[int(ojos[0][1]) + 30 if int(ojos[0][1]) + 30 < lab.shape[0] else int(ojos[0][1]), int(ojos[0][0])]
    else: cara = None
    if cara is None or not cara.any() or lab[cara][0] == 0:
        cara = lab == (1 + int(np.argmax(ndi.sum(piel, lab, np.arange(1, n + 1)))))
    out = {}
    if "pelo" not in sin:
        s = semillas(rgb, alpha, PELO_BASE, 40, ndi.binary_dilation(cara, iterations=14), 300, encadenar=45)
        if s:
            w = mascara(rgb, alpha, dict(base=PELO_BASE, tol=40, seeds=s, cerrar=5, proteger=[PIEL], linea=oscuro(PELO_BASE)))
            for k, c in PELO.items(): out[f"pelo-{k}"] = capa_color(rgb, alpha, w, PELO_BASE, c)
    if "ropa" not in sin:
        base = ROPA_BASE[gen]
        s = semillas(rgb, alpha, base, 38, ndi.binary_dilation(piel, iterations=14), 1500, excluir=ndi.binary_fill_holes(cara))
        if s:
            w = mascara(rgb, alpha, dict(base=base, tol=38, seeds=s, cerrar=4, proteger=[PIEL], linea=oscuro(base)))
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

def main():
    etiquetas = json.load(open(os.path.join(AQUI, "nuevas", "etiquetas.json")))
    # Etiqueta en inglés y portugués, por id del sitio (sale de ACTIVIDADES en lib/i18n/compra.ts).
    traducciones = json.load(open(os.path.join(AQUI, "nuevas", "traducciones.json")))
    os.makedirs(LISTAS, exist_ok=True)
    # 1. formatear lo nuevo de generadas/
    for x in sorted(os.listdir(GENERADAS)) if os.path.isdir(GENERADAS) else []:
        nombre, ext = os.path.splitext(x)
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".webp"): continue
        if nombre not in etiquetas: print(f"SALTEADA {x}: el nombre no coincide con ningún id de la tabla."); continue
        destino = os.path.join(LISTAS, f"{nombre}.png")
        if not os.path.exists(destino) or os.path.getmtime(destino) < os.path.getmtime(os.path.join(GENERADAS, x)):
            formatear.procesar(os.path.join(GENERADAS, x), etiquetas[nombre])
    # 2-3. publicar
    for d in ("", "sin", "capas", "sin/capas", "en", "pt"): os.makedirs(os.path.join(V2, d), exist_ok=True)
    manifiesto, revision = {}, []
    for x in sorted(os.listdir(LISTAS)):
        nombre = x[:-4]
        if not x.endswith(".png") or nombre.endswith("-ficha") or not etiquetas.get(nombre): continue
        im = Image.open(os.path.join(LISTAS, x)).convert("RGBA")
        formatear.ficha(im, etiquetas[nombre]).save(os.path.join(V2, f"{nombre}.png"), optimize=True)
        im.resize((SIN, SIN), Image.LANCZOS).save(os.path.join(V2, "sin", f"{nombre}.png"), optimize=True)
        info = {}
        # Fichas en inglés y portugués: mismo dibujo, otra etiqueta. Las capas
        # del personaje son las mismas (el dibujo está en el mismo lugar).
        base = partes(nombre)[0] or nombre
        tr = traducciones.get(base, {})
        for idioma in ("en", "pt"):
            if tr.get(idioma):
                formatear.ficha(im, tr[idioma].upper()).save(os.path.join(V2, idioma, f"{nombre}.png"), optimize=True)
        if tr: info["idiomas"] = sorted(tr)
        if genero_de(nombre):
            capas = capas_de(nombre, im)
            for k, capa in capas.items():
                a_ficha(capa).save(os.path.join(V2, "capas", f"{nombre}.{k}.png"), optimize=True)
                capa.resize((SIN, SIN), Image.LANCZOS).save(os.path.join(V2, "sin", "capas", f"{nombre}.{k}.png"), optimize=True)
            info |= {"pelo": sorted(k[5:] for k in capas if k.startswith("pelo-")),
                    "ropa": sorted(k[5:] for k in capas if k.startswith("ropa-")),
                    "accesorios": [a for a in ACC_CAPA if a in capas]}
            revision.append((nombre, im, capas))
            chequeo = (("pelo", info["pelo"]), ("ropa", info["ropa"])) + tuple((a, a in info["accesorios"]) for a in ACC_CAPA)
            faltan = [n for n, ok in chequeo if not ok]
            print(f"{nombre}: capas de {', '.join(n for n, _ in chequeo if n not in faltan) or 'nada'}"
                  + (f"  ·  SIN {', '.join(faltan)}" if faltan else ""))
        manifiesto[nombre] = info
    # El sitio lo lee al cargar la página (no va dentro del código), así que
    # publicar y recargar alcanza: no hace falta reiniciar el servidor.
    json.dump(manifiesto, open(MANIFIESTO, "w"), ensure_ascii=False, indent=1, sort_keys=True)
    # 4. hoja de revisión
    if revision:
        T = 240; cols = 1 + len(PELO) + 2 + len(ACC_CAPA) + 1
        sh = Image.new("RGB", (cols * T, len(revision) * T), "white")
        for r, (nombre, im, capas) in enumerate(revision):
            def comp(*ks):
                o = im.copy()
                for k in ks:
                    if k in capas: o.alpha_composite(capas[k])
                return o.resize((T, T), Image.LANCZOS)
            ropas = [k for k in capas if k.startswith("ropa-")][:2]
            celdas = [comp()] + [comp(f"pelo-{k}") for k in PELO] + [comp(k) for k in ropas] + [Image.new("RGBA", (T, T))] * (2 - len(ropas)) \
                     + [comp(a) for a in ACC_CAPA] + [comp("pelo-rubio", (ropas or [""])[0], *ACC_CAPA)]
            for c, t in enumerate(celdas): sh.paste(t, (c * T, r * T), t)
            ImageDraw.Draw(sh).text((6, r * T + 4), nombre, fill="red")
        sh.save(os.path.join(AQUI, "revision-capas.png"))
    con = sum(1 for v in manifiesto.values() if v.get("pelo"))
    print(f"\nPublicadas: {len(manifiesto)} ilustraciones ({con} con personaje). Revisá ilustraciones/revision-capas.png")

if __name__ == "__main__":
    main()
