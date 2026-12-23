# Fotos realistas de los tableros, sin imprimirlos: Gemini arma la escena usando el
# tablero real como referencia. Revisar siempre que el tablero salga igual al de verdad.
#   GEMINI_MODELO=gemini-nano-banana-3 python3 ilustraciones/fotos_producto.py CARPETA_REFS SALIDA id [id...]
import base64, io, os, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import generar as g

COMUN = """Fotografía de producto real, no una ilustración ni un render. Adjunto el diseño EXACTO del producto impreso.
Reproducí el tablero tal cual: mismo texto con la misma ortografía, mismos dibujos, colores, proporciones y disposición. No inventes, no agregues ni cambies nada del diseño.
Material: cartulina gruesa de 300 g con laminado mate, bordes rectos, sin marco, sin brillo de vidrio. Se nota apenas el espesor del papel y una sombra suave de contacto.
Luz natural de ventana, suave, colores fieles y limpios, blancos neutros. Cámara réflex, 50 mm, foco en el tablero. Casa de familia real, prolija y cálida, con pocos objetos.
Sin caras de personas, sin logos ni textos fuera del tablero, sin marcas de agua. Formato cuadrado.
ESCENA: """
FICHAS_SEMANA = """Las fichas son cuadradas, blancas, de puntas redondeadas y de cartulina, pegadas con velcro, con un poco de espesor y sombra. La flecha roja que dice «HOY» es otra pieza suelta de cartulina, pegada en el martes, debajo de la palabra «Martes», y apunta a la derecha. Lunes a viernes van de un color y sábado y domingo en verde. """
E = {
 "rutinas-1": (["rutinas-uso"], "El tablero está pegado en la pared clara de la habitación de un chico, a su altura, de frente y apenas en ángulo. Las tres primeras solapas de la izquierda están levantadas y muestran el tilde con «listo»; donde estaban se ve la pared. Las otras cuatro cuelgan. Abajo asoma el borde de una cama con acolchado y un peluche. El tablero ocupa la mayor parte de la foto y se ve entero."),
 "rutinas-2": (["rutinas-dia", "rutinas-noche"], "Los dos tableros (el de día y el de noche) apoyados uno debajo del otro, apenas girados, sobre una mesa de madera clara, vistos desde arriba. Al costado, unos lápices de colores y una taza chica. Los dos se ven enteros."),
 "rutinas-3": (["rutinas-uso"], "Primer plano, apenas en ángulo, del tablero pegado en la pared. Se ve la mitad izquierda grande. Las tres primeras solapas están levantadas: son blancas y muestran el tilde con «listo»; debajo de ellas NO hay cartulina, se ve directamente la pared color crema. Las demás solapas verde claro cuelgan libres, como tiras separadas. La mano de un niño de unos 5 años toma desde abajo la punta de la cuarta solapa, donde está el circulito, y empieza a doblarla hacia arriba. Fondo de habitación desenfocado."),
 "recompensas-1": (["recompensas-uso"], "El tablero de recompensas está pegado en la puerta blanca de una heladera, visto de frente y entero. Los primeros pasos tienen fichas redondas blancas con una estrella amarilla, de cartulina, pegadas con velcro y apenas levantadas del tablero. Al costado se desenfoca una cocina luminosa."),
 "recompensas-2": (["recompensas-uso"], "El tablero de recompensas sobre un escritorio de madera clara, visto desde arriba y apenas girado, entero. Alrededor hay cuatro fichas redondas blancas sueltas con una estrella amarilla y una planta chica en una esquina."),
 "recompensas-3": (["recompensas-uso"], "Primer plano en ángulo del tablero: la mano de un niño de unos 5 años apoya una ficha redonda blanca con una estrella amarilla sobre el paso 7. Se ven las fichas anteriores ya puestas, con el espesor de la cartulina."),
 "semana-1": (["semana-sofia"], FICHAS_SEMANA + "El tablero semanal, grande (tamaño A3, vertical), pegado en la pared clara de una cocina, de frente y entero, ocupando casi toda la altura de la foto. Es una sola pared continua, sin esquinas ni cortes; abajo a la derecha asoman una mesa de madera y una silla, desenfocadas."),
 "semana-2": (["semana-tomas"], FICHAS_SEMANA + "Primer plano en ángulo del tablero semanal pegado en la pared: la mano de un adulto pega la ficha de Fútbol en la fila del miércoles. Fondo de cocina desenfocado."),
 "semana-3": (["semana-mia"], FICHAS_SEMANA + "El tablero semanal apoyado sobre una mesa de madera clara, visto desde arriba y apenas girado, entero. Al lado, sin tapar el tablero, un sobrecito de papel kraft con algunas fichas cuadradas de puntas redondeadas asomando."),
}
# Las de la home, en los otros idiomas.
for _l in ("en", "pt"):
    E[f"rutinas-1-{_l}"] = ([f"rutinas-uso-{_l}"], E["rutinas-1"][1].replace("con «listo»", "con su palabra"))
    E[f"recompensas-1-{_l}"] = ([f"recompensas-uso-{_l}"], E["recompensas-1"][1])

def parte(ruta):
    im = Image.open(ruta).convert("RGB"); im.thumbnail((1600, 1600)); b = io.BytesIO(); im.save(b, "JPEG", quality=93)
    return {"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(b.getvalue()).decode()}}

def una(t):
    refs, sal, modelo, i = t; r, esc = E[i]; t0 = time.time()
    im = g.imagen_de(g.pedir("POST", f"models/{modelo}:generateContent", {
        "contents": [{"role": "user", "parts": [parte(f"{refs}/{x}.png") for x in r] + [{"text": COMUN + esc}]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "1:1", "imageSize": "2K"}}}))
    if im: im.save(f"{sal}/{i}.png")
    print(i, "ok" if im else "FALTA", f"{time.time() - t0:.0f}s", flush=True)

if __name__ == "__main__":
    refs, sal, *ids = sys.argv[1:]; m = g.elegir_modelo()
    with ThreadPoolExecutor(4) as ex: list(ex.map(una, [(refs, sal, m, i) for i in ids]))
