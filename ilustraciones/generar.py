# Genera ilustraciones con la API de Gemini (sin el chat: sin tope diario y en tanda).
#
# Usa el mismo texto base, las mismas hojas de referencia y las mismas escenas
# que INSTRUCCIONES.md. Por cada escena guarda varias opciones en
# nuevas/pruebas-api/ y arma una hoja para elegir. La elegida se pasa a
# nuevas/generadas/ y de ahí la publica publicar.py, como siempre.
#
# La clave va en .env.local:  GEMINI_API_KEY=...
# (opcional) GEMINI_MODELO=nombre-del-modelo   — si no, usa el modelo de imagen "flash" que encuentre.
#
# Uso:
#   python3 ilustraciones/generar.py --modelos               # lista los modelos de imagen de tu cuenta
#   python3 ilustraciones/generar.py futbol vacuna           # genera esas escenas ("vacuna" = nene y nena)
#   python3 ilustraciones/generar.py --faltan 10             # las próximas 10 que faltan
#   python3 ilustraciones/generar.py futbol --seco           # muestra qué mandaría, sin gastar
#   python3 ilustraciones/generar.py --elegir futbol 2       # pasa la opción 2 a generadas/
#   python3 ilustraciones/generar.py dormir --estilo estilo-2  # usa referencias/estilo-2/ (base.txt + sus imágenes)
#   (--opciones N cambia cuántas opciones por escena; por defecto 2)

import argparse, base64, io, json, os, re, shutil, sys, time, urllib.error, urllib.request

from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
NUEVAS = os.path.join(AQUI, "nuevas")
GENERADAS = os.path.join(NUEVAS, "generadas")
PRUEBAS = os.path.join(NUEVAS, "pruebas-api")
REFERENCIAS = [os.path.join(NUEVAS, "referencias", f) for f in ("ref-personajes.jpg", "ref-objetos.jpg")]
API = "https://generativelanguage.googleapis.com/v1beta"

MISMO_PERSONAJE = ("Igual a la imagen adjunta del nene, misma pose, objetos y encuadre: "
                   "reemplazá al nene por LA NENA de las referencias (colitas bajas, vestido, piernas sin "
                   "pantalón, zapatillas azul marino). Hay UNA sola nena en la imagen; el nene ya no está.")


# ---------- datos de INSTRUCCIONES.md ----------

def leer_instrucciones():
    md = open(os.path.join(NUEVAS, "INSTRUCCIONES.md"), encoding="utf-8").read()
    base = re.search(r"### 2\. Texto base\s*```\n(.*?)```", md, re.S).group(1).strip()
    escenas, hechas = {}, set()
    for l in md.split("## Escenas", 1)[1].splitlines():
        m = re.match(r"\|\s*([^|]*)\|\s*`([^`]+)`\s*\|[^|]*\|\s*(ESCENA:[^|]+)\|", l)
        if m:
            escenas[m.group(2)] = m.group(3).strip()
            if "✅" in m.group(1):
                hechas.add(m.group(2))
    return base, escenas, hechas


def expandir(pedidos, escenas):
    """'vacuna' → vacuna-nino, vacuna-nina. Siempre el nene antes que la nena."""
    ids = []
    for p in pedidos:
        if p in escenas:
            ids.append(p)
        elif f"{p}-nino" in escenas:
            ids += [f"{p}-nino", f"{p}-nina"]
        else:
            sys.exit(f"No encuentro la escena «{p}» en INSTRUCCIONES.md")
    vistos, orden = set(), []
    for i in ids:
        if i not in vistos:
            vistos.add(i); orden.append(i)
    return orden


# ---------- API ----------

def clave():
    k = os.environ.get("GEMINI_API_KEY")
    if not k:
        env = os.path.join(RAIZ, ".env.local")
        if os.path.exists(env):
            for l in open(env, encoding="utf-8"):
                if l.startswith("GEMINI_API_KEY="):
                    k = l.split("=", 1)[1].strip().strip('"').strip("'")
    if not k:
        sys.exit("Falta GEMINI_API_KEY en .env.local (ver INSTRUCCIONES.md, sección 9).")
    return k


def pedir(metodo, ruta, cuerpo=None):
    req = urllib.request.Request(
        f"{API}/{ruta}", method=metodo,
        data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
        headers={"x-goog-api-key": clave(), "Content-Type": "application/json"},
    )
    for intento in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            detalle = e.read().decode(errors="replace")[:500]
            if e.code in (429, 500, 503) and intento < 3:   # límite o servidor ocupado: esperar y reintentar
                espera = 20 * (intento + 1)
                print(f"  · {e.code}, reintento en {espera}s")
                time.sleep(espera)
                continue
            sys.exit(f"Error {e.code} de la API: {detalle}")


def modelos_imagen():
    datos = pedir("GET", "models?pageSize=200")
    return [m["name"].split("/", 1)[1] for m in datos.get("models", [])
            if "image" in m["name"] and "generateContent" in m.get("supportedGenerationMethods", [])]


def elegir_modelo():
    if os.environ.get("GEMINI_MODELO"):
        return os.environ["GEMINI_MODELO"]
    env = os.path.join(RAIZ, ".env.local")
    if os.path.exists(env):
        for l in open(env, encoding="utf-8"):
            if l.startswith("GEMINI_MODELO="):
                return l.split("=", 1)[1].strip().strip('"').strip("'")
    ms = modelos_imagen()
    flash = ([m for m in ms if "flash" in m and "lite" not in m and "preview" not in m]
             or [m for m in ms if "flash" in m] or ms)
    if not flash:
        sys.exit("Tu cuenta no tiene modelos de imagen habilitados.")
    return sorted(flash)[-1]


def parte_imagen(ruta):
    # Achicada a 1024 px y en JPEG sobre blanco: las referencias de 2048 px con
    # transparencia pesan 4 MB cada una y superan el límite del pedido.
    im = Image.open(ruta).convert("RGBA")
    fondo = Image.new("RGBA", im.size, "white"); fondo.alpha_composite(im)
    im = fondo.convert("RGB"); im.thumbnail((1024, 1024))
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=90)
    return {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(buf.getvalue()).decode()}}


def cuerpo_de(base, escena, extra_imgs, extra_txt):
    # La hoja de accesorios solo va si la escena los pide: tiene muchas figuras chicas y confunde.
    pide = re.search(r"silla de ruedas|muletas|yeso|audífono|anteojos", escena, re.I)
    refs = [r for r in REFERENCIAS if pide or not os.path.basename(r).startswith("accesorios")]
    # Cada escena recibe solo a su personaje: con los dos juntos, Gemini tiende a dibujar dos chicos.
    if "EL NENE" in escena and "LA NENA" not in escena:
        refs = [r for r in refs if not os.path.basename(r).startswith("nena-")]
    elif "LA NENA" in escena and "EL NENE" not in escena:
        refs = [r for r in refs if not os.path.basename(r).startswith("nene-")]
    # Escenas solo de objetos: sin referencias de personas, para que no aparezca nadie de más.
    if not re.search(r"EL NENE|LA NENA|niñ|nene|mamá|papá|maestra|mujer|abuel|tía|tío|padrin|madrina", escena, re.I):
        refs = [r for r in refs if not re.match(r"nen[ea]-|mama|papa", os.path.basename(r))]
    partes = [{"text": base}] + [parte_imagen(r) for r in refs] + [parte_imagen(r) for r in extra_imgs]
    # Lo esencial del estilo se repite al final: después de tantas imágenes, el texto base pesa poco.
    rec = os.path.join(os.path.dirname(REFERENCIAS[0]), "recordatorio.txt") if REFERENCIAS else ""
    recordatorio = "\n\n" + open(rec, encoding="utf-8").read().strip() if os.path.exists(rec) else ""
    partes.append({"text": escena + (f"\n{extra_txt}" if extra_txt else "") + recordatorio})
    return {
        "contents": [{"role": "user", "parts": partes}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "1:1"}},
    }


def generar_una(modelo, base, escena, extra_imgs, extra_txt):
    return imagen_de(pedir("POST", f"models/{modelo}:generateContent", cuerpo_de(base, escena, extra_imgs, extra_txt)))


def imagen_de(r):
    for c in r.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            d = p.get("inlineData") or p.get("inline_data")
            if d:
                return Image.open(io.BytesIO(base64.b64decode(d["data"]))).convert("RGB")
    motivo = (r.get("candidates") or [{}])[0].get("finishReason") or r.get("promptFeedback")
    print(f"  · no devolvió imagen ({motivo})")
    return None


# ---------- modo diferido (la mitad de precio, hasta 24 h) ----------

def mandar_lote(modelo, base, escenas, ids):
    """Sube un JSONL con todos los pedidos y crea el lote. Guarda el nombre en pruebas-api/<estilo>/lotes.txt."""
    lineas = "\n".join(json.dumps({"key": i, "request": cuerpo_de(base, escenas[i], [], "")}) for i in ids).encode()
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/upload/v1beta/files", method="POST",
        data=json.dumps({"file": {"display_name": "ilustraciones"}}).encode(),
        headers={"x-goog-api-key": clave(), "Content-Type": "application/json", "X-Goog-Upload-Protocol": "resumable",
                 "X-Goog-Upload-Command": "start", "X-Goog-Upload-Header-Content-Length": str(len(lineas)),
                 "X-Goog-Upload-Header-Content-Type": "application/jsonl"})
    with urllib.request.urlopen(req, timeout=60) as r:
        destino = r.headers["X-Goog-Upload-URL"]
    req = urllib.request.Request(destino, method="POST", data=lineas,
                                 headers={"X-Goog-Upload-Offset": "0", "X-Goog-Upload-Command": "upload, finalize"})
    with urllib.request.urlopen(req, timeout=300) as r:
        archivo = json.load(r)["file"]["name"]
    lote = pedir("POST", f"models/{modelo}:batchGenerateContent",
                 {"batch": {"display_name": "ilustraciones", "input_config": {"file_name": archivo}}})
    with open(os.path.join(PRUEBAS, "lotes.txt"), "a") as f:
        f.write(lote["name"] + "\n")
    print(f"Lote {lote['name']}: {len(ids)} imágenes ({len(lineas) / 1e6:.0f} MB). Bajalo con --recoger")


def recoger_lote():
    """Estado del último lote; si terminó, guarda las imágenes. Consultar no cuesta."""
    nombre = open(os.path.join(PRUEBAS, "lotes.txt")).read().split()[-1]
    d = pedir("GET", nombre)
    estado = d.get("metadata", {}).get("state") or d.get("state")
    print("Estado:", estado, d.get("metadata", {}).get("batchStats", ""), d.get("error", ""))
    res = d.get("response") or d.get("dest") or {}
    archivo = res.get("responsesFile") or res.get("fileName")
    if not archivo:
        return False
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/download/v1beta/{archivo}:download?alt=media",
                                 headers={"x-goog-api-key": clave()})
    with urllib.request.urlopen(req, timeout=300) as r:
        for l in r.read().decode().splitlines():
            x = json.loads(l)
            img = imagen_de(x["response"]) if x.get("response") else None
            if img:
                img.save(os.path.join(PRUEBAS, f"{x['key']}.1.png"))
            print("  " + x["key"], "ok" if img else f"FALTA {x.get('error', '')}")
    return True


# ---------- hoja para elegir ----------

def hoja(ids, opciones):
    T, pad = 300, 30
    filas = [(i, sorted(f for f in os.listdir(PRUEBAS) if f.startswith(f"{i}.") and f.endswith(".png"))) for i in ids]
    filas = [f for f in filas if f[1]]
    if not filas:
        return None
    cols = max(len(f[1]) for f in filas)
    im = Image.new("RGB", (pad + cols * (T + pad), pad + len(filas) * (T + 2 * pad)), "white")
    d = ImageDraw.Draw(im)
    for y, (i, fs) in enumerate(filas):
        y0 = pad + y * (T + 2 * pad)
        d.text((pad, y0), i, fill="black")
        for x, f in enumerate(fs):
            x0 = pad + x * (T + pad)
            im.paste(Image.open(os.path.join(PRUEBAS, f)).resize((T, T)), (x0, y0 + 16))
            d.text((x0, y0 + T + 20), f"#{f.split('.')[1]}", fill="black")
    ruta = os.path.join(PRUEBAS, "hoja.png")
    im.save(ruta)
    return ruta


# ---------- main ----------

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("escenas", nargs="*")
    ap.add_argument("--faltan", type=int)
    ap.add_argument("--opciones", type=int, default=2)
    ap.add_argument("--seco", action="store_true")
    ap.add_argument("--modelos", action="store_true")
    ap.add_argument("--elegir", nargs=2, metavar=("ID", "N"))
    ap.add_argument("--paralelo", type=int, default=4, help="cuántas imágenes pedir a la vez")
    ap.add_argument("--lote", action="store_true", help="modo diferido: más barato, tarda hasta 24 h")
    ap.add_argument("--recoger", action="store_true", help="baja el último lote si ya terminó")
    ap.add_argument("--saltear", action="store_true", help="no rehacer las que ya están en pruebas-api")
    ap.add_argument("--estilo", help="carpeta dentro de nuevas/referencias/ con base.txt y las imágenes de referencia")
    a = ap.parse_args()

    global REFERENCIAS, PRUEBAS
    base_estilo = None
    if a.estilo:
        d = os.path.join(NUEVAS, "referencias", a.estilo)
        base_estilo = open(os.path.join(d, "base.txt"), encoding="utf-8").read().strip()
        orden = os.path.join(d, "referencias.txt")   # opcional: qué imágenes y en qué orden
        if os.path.exists(orden):
            REFERENCIAS = [os.path.join(d, l.strip()) for l in open(orden, encoding="utf-8") if l.strip() and not l.startswith("#")]
        else:
            REFERENCIAS = sorted(os.path.join(d, f) for f in os.listdir(d) if f.lower().endswith((".png", ".jpg", ".jpeg")))
        PRUEBAS = os.path.join(PRUEBAS, a.estilo)

    if a.recoger:
        sys.exit(0 if recoger_lote() else 3)

    if a.modelos:
        for m in modelos_imagen():
            print(m)
        return

    if a.elegir:
        i, n = a.elegir
        src = os.path.join(PRUEBAS, f"{i}.{n}.png")
        if not os.path.exists(src):
            sys.exit(f"No existe {src}")
        os.makedirs(GENERADAS, exist_ok=True)
        shutil.copy(src, os.path.join(GENERADAS, f"{i}.png"))
        print(f"Listo: {i}.png en nuevas/generadas/. Corré publicar.py para publicarla.")
        return

    base, escenas, hechas = leer_instrucciones()
    if base_estilo:
        base = base_estilo
    if a.faltan:
        listas = {os.path.splitext(f)[0] for f in os.listdir(GENERADAS)} if os.path.isdir(GENERADAS) else set()
        ids = [i for i in escenas if i not in hechas and i not in listas][: a.faltan]
        if ids and ids[-1].endswith("-nino"):      # no cortar un par nene/nena
            ids.append(ids[-1][:-5] + "-nina")
    else:
        ids = expandir(a.escenas, escenas)
    if not ids:
        sys.exit("Nada para generar. Pasá ids de escenas o --faltan N.")

    if a.seco:
        print(f"Mandaría {len(ids)} escenas × {a.opciones} opciones = {len(ids) * a.opciones} imágenes.")
        print(f"Referencias adjuntas: {', '.join(os.path.basename(r) for r in REFERENCIAS)}")
        print(f"Texto base: {len(base)} caracteres, empieza con «{base[:60]}…»")
        for i in ids:
            extra = " + la imagen del nene" if i.endswith("-nina") and f"{i[:-5]}-nino" in ids else ""
            print(f"  {i}: {escenas[i]}{extra}")
        return

    modelo = elegir_modelo()
    os.makedirs(PRUEBAS, exist_ok=True)
    print(f"Modelo: {modelo} · {len(ids)} escenas × {a.opciones} opciones")
    t0 = time.time()
    if a.lote:
        mandar_lote(modelo, base, escenas, [i for i in ids if not (a.saltear and os.path.exists(os.path.join(PRUEBAS, f"{i}.1.png")))])
        return

    def una(tarea):
        i, n = tarea
        extra_imgs, extra_txt = [], ""
        if i.endswith("-nina"):
            # Misma opción del nene como guía, para que coincidan pose y encuadre.
            nene = os.path.join(PRUEBAS, f"{i[:-5]}-nino.{n}.png")
            if os.path.exists(nene):
                extra_imgs, extra_txt = [nene], MISMO_PERSONAJE
        t = time.time()
        img = generar_una(modelo, base, escenas[i], extra_imgs, extra_txt)
        if img:
            img.save(os.path.join(PRUEBAS, f"{i}.{n}.png"))
        print(f"  {i}.{n}.png  ({time.time() - t:.0f}s)" if img else f"  FALTA {i}.{n}", flush=True)

    tareas = [(i, n) for i in ids for n in range(1, a.opciones + 1)
              if not (a.saltear and os.path.exists(os.path.join(PRUEBAS, f"{i}.{n}.png")))]
    # Primero los nenes y los objetos; después las nenas, que copian la pose del nene.
    with ThreadPoolExecutor(a.paralelo) as ex:
        for nenas in (False, True):
            list(ex.map(una, [t for t in tareas if t[0].endswith("-nina") == nenas]))
    ruta = hoja(ids, a.opciones)
    print(f"Terminado en {time.time() - t0:.0f}s. Hoja para elegir: {ruta}")
    print("Para quedarte con una: python3 ilustraciones/generar.py --elegir <id> <n>")


if __name__ == "__main__":
    main()
