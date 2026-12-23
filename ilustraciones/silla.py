# Versiones con silla de ruedas de las escenas con personaje ({escena}-{genero}-silla).
# Parte del dibujo ya aprobado de cada escena y de la muestra de la silla, para que
# cambie solo la pose. Una opción por escena, para cuidar el costo.
#   python3 ilustraciones/silla.py agua-nino vestirse-nina   # esas
#   python3 ilustraciones/silla.py --todas                   # las que falten
import os, sys
from concurrent.futures import ThreadPoolExecutor
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import generar as g

P = os.path.join(g.PRUEBAS, "estilo-2b")
SENTADO = "{Q} está SENTADO/A en su silla de ruedas"
ESCENAS = {
    "agua": SENTADO + ", con el vaso de agua en una mano y la botella en la otra.",
    "amigos": SENTADO + " y juega a la pelota de playa con el otro chico (el mismo de la imagen 1), que está de pie al lado. Una sola silla.",
    "calma": SENTADO + ", de frente, con los ojos cerrados y las manos sobre la panza, tranquilo/a, sobre el mismo círculo celeste liso de fondo.",
    "cancion": SENTADO + ", cantando con los brazos arriba, con las mismas notas musicales alrededor.",
    "cara": SENTADO + " frente a un lavatorio bajo SIN mueble debajo (la silla entra), lavándose la cara con las dos manos. Sin banquito.",
    "charla": SENTADO + ", con el mismo globo de diálogo celeste vacío al lado.",
    "cuento": "{Q} sigue en la cama, igual que en la imagen 1, con la mamá leyendo. Su silla de ruedas, vacía, está estacionada delante de la cama, a los pies, entera y chica.",
    "disfraz": SENTADO + ", con el mismo disfraz de dragón verde con capucha.",
    "dormir": "{Q} sigue durmiendo en la cama, igual que en la imagen 1. Su silla de ruedas, vacía, está estacionada delante de la cama, entera.",
    "festejo": SENTADO + ", de frente, festejando con los brazos arriba y sosteniendo la estrella amarilla grande sobre la cabeza. La silla apoyada, sin saltar.",
    "levantarse": "{Q} sigue sentado/a en la cama desperezándose, igual que en la imagen 1. Su silla de ruedas, vacía, está estacionada al costado de la cama, entera.",
    "ninera": SENTADO + ", y la mujer joven agachada al lado le da la mano.",
    "ordenar": SENTADO + ", guardando bloques de colores en la caja de juguetes, que está sobre una mesita baja de madera clara, a su alcance.",
    "peinarse": SENTADO + ", peinándose con el cepillo de pelo.",
    "vacuna": SENTADO + ", sonriendo y mostrando la curita de colores en el brazo.",
    "vestirse": SENTADO + ", poniéndose la campera amarilla, con un brazo ya en la manga.",
    "zapatos": SENTADO + ", inclinado/a hacia adelante, atándose los cordones de una zapatilla, con ese pie en el apoyapiés.",
}
BASE = """Ilustración infantil para un tablero de rutinas. Te paso dos imágenes:
- Imagen 1: la escena original. Copiá su estilo, sus colores, los objetos y al personaje exactamente (cara, peinado, ropa, tono de piel).
- Imagen 2: el mismo personaje en su silla de ruedas. Usá ESA silla: el mismo diseño y los mismos colores, dos ruedas grandes redondas con rayos, dos ruedas chicas adelante, apoyabrazos y apoyapiés.
Rehacé la escena de la imagen 1 con este cambio: """

def prompt(i):
    e, gen = i.rsplit("-", 1)
    q = "El nene (remera verde, jean)" if gen == "nino" else "La nena (colitas bajas, vestido coral)"
    if e == "disfraz": q = "El nene" if gen == "nino" else "La nena"
    rec = open(os.path.join(g.NUEVAS, "referencias", "estilo-2b", "recordatorio.txt"), encoding="utf-8").read().strip()
    return (BASE + ESCENAS[e].replace("{Q}", q) + "\nLa silla es realista, simétrica y entera; las manos y los pies están bien resueltos. "
            "El personaje se ve cómodo, contento y protagonista. Todo grande, centrado y entero.\n\n" + rec)

def una(i):
    gen = i.rsplit("-", 1)[1]
    imgs = [os.path.join(P, f"{i}.1.png"), os.path.join(P, f"muestra-{gen}-silla.1.png")]
    r = g.pedir("POST", f"models/{MODELO}:generateContent", {
        "contents": [{"role": "user", "parts": [g.parte_imagen(x) for x in imgs] + [{"text": prompt(i)}]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "1:1"}}})
    im = g.imagen_de(r)
    if im: im.save(os.path.join(P, f"{i}-silla.1.png"))
    u = r.get("usageMetadata", {})
    print(i, "ok" if im else "FALTA", u.get("promptTokenCount"), u.get("candidatesTokenCount"), flush=True)

MODELO = g.elegir_modelo()
if __name__ == "__main__":
    ids = sys.argv[1:]
    if ids == ["--todas"]:
        ids = [f"{e}-{x}" for e in ESCENAS for x in ("nino", "nina") if not os.path.exists(os.path.join(P, f"{e}-{x}-silla.1.png"))]
    print(MODELO, len(ids))
    with ThreadPoolExecutor(5) as ex: list(ex.map(una, ids))
