# Retoca una imagen con Gemini (edición, no generación desde cero) y le aviva el color.
# Uso: python3 ilustraciones/retocar.py "<instrucción>" origen.png destino.png [origen2 destino2 ...]
# Lo usamos para sacar los cachetes rosados de las referencias del estilo 2.
import sys
import generar as g
from PIL import Image

INSTRUCCION_BASE = ("Devolvé EXACTAMENTE la misma ilustración adjunta: mismo dibujo, misma pose, "
                    "mismo encuadre, mismos colores y mismo estilo. Fondo blanco liso. "
                    "Único cambio: ")

def main():
    cambio, pares = sys.argv[1], sys.argv[2:]
    g.REFERENCIAS = []
    modelo = g.elegir_modelo()
    for src, dst in zip(pares[::2], pares[1::2]):
        im = g.generar_una(modelo, INSTRUCCION_BASE + cambio, "", [src], "")
        if im:
            im.save(dst); print("  ok", dst.split("/")[-1])

if __name__ == "__main__":
    main()
