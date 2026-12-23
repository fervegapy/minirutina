# Hoja de revisión de una tanda: python3 ilustraciones/hoja_tanda.py salida.jpg columnas id id id ...
import os, sys
from PIL import Image, ImageDraw
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),"nuevas/pruebas-api/estilo-2b")
sal,c,ids=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; T=330
h=Image.new("RGB",(T*c,(T+16)*-(-len(ids)//c)),"white"); d=ImageDraw.Draw(h)
for k,i in enumerate(ids):
    x,y=k%c*T,k//c*(T+16); f=f"{P}/{i}.1.png"; d.text((x+5,y+2),i,fill="red")
    if os.path.exists(f): h.paste(Image.open(f).convert("RGB").resize((T,T)),(x,y+16))
h.save(sal if "/" in sal else f"{P}/{sal}",quality=88)
