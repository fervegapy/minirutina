# Fuente única de las escenas: genera INSTRUCCIONES.md y etiquetas.json.
#   python3 escenas.py
# N = el chico es protagonista: sale en versión nene y nena. P = lleva otras personas (adjuntar también ref-personajes.jpg). pack = ya hay una parecida en el pack del PDF.
import json, os
G = {}
def g(titulo): G[titulo] = []; return G[titulo].append
r = g("Tablero de Rutinas")
r(("levantarse", "Levantarse", "{N} sentado en la cama desperezándose con los brazos arriba, con un sol y un despertador al lado.", "N"))
r(("cama", "Hacer la cama", "Una cama de madera tendida y prolija, con almohada y acolchado azul con lunas.", ""))
r(("ir_bano", "Ir al baño", "Un inodoro con carita sonriente y un rollo de papel higiénico al lado.", ""))
r(("bano", "Bañarse", "Una bañera con espuma, una ducha con cortina y un patito de goma.", ""))
r(("cepillarse", "Cepillarse", "Un cepillo de dientes con pasta junto a un tubo de pasta dental.", ""))
r(("peinarse", "Peinarse", "{N} de pie peinándose con un cepillo de pelo.", "N"))
r(("vestirse", "Vestirse", "{N} de pie poniéndose una campera amarilla, con un brazo ya en la manga.", "N"))
r(("zapatos", "Ponerse los zapatos", "{N} sentado en el piso atándose los cordones de una zapatilla.", "N"))
r(("desayunar", "Desayunar", "Un bol de cereal con cuchara y un vaso de leche al lado.", ""))
r(("manos", "Lavarse las manos", "Dos manos de niño con espuma bajo el chorro de una canilla.", ""))
r(("agua", "Tomar agua", "{N} de medio cuerpo tomando agua de un vaso, con una botella de agua al lado.", "N"))
r(("remedios", "Tomar remedios", "Un frasco de jarabe con una cuchara medidora y un frasco de vitaminas.", ""))
r(("ordenar", "Ordenar las cosas", "{N} sentado en el piso guardando bloques de colores en una caja de juguetes.", "N"))
r(("calendario", "Revisar calendario", "Un calendario de pared de hojas, con un sol dibujado en la hoja, sin números.", ""))
r(("mochila", "Preparar mochila", "Una mochila escolar cerrada, de pie, con bolsillo adelante.", ""))
r(("leer", "Leer", "Dos libros apilados y un libro abierto adelante.", ""))
r(("orar", "Orar", "Dos manos de niño juntas en oración, con un corazón chico abajo.", ""))
r(("guarde", "Ir a la guarde", "Una maestra joven sentada en el piso junto a dos nenes chiquitos que juegan con bloques.", "P"))
r(("cole", "Ir al cole", "Un edificio de escuela de ladrillo con reloj arriba de la puerta y una bandera.", ""))
r(("mamallega", "Mamá llega a casa", "Una mamá sonriente entrando por la puerta de casa con una cartera al hombro.", "P"))
r(("papallega", "Papá llega a casa", "Un papá sonriente entrando por la puerta de casa con una mochila al hombro.", "P"))
r(("papamamallegan", "Llegan papá y mamá", "Una mamá y un papá sonrientes entrando juntos por la puerta de casa.", "P"))
r(("cena", "Cena", "Un plato de fideos con un tenedor y un cuchillo a los costados.", ""))
r(("cara", "Lavarse la cara", "{N} de pie frente a un lavatorio, lavándose la cara con las dos manos.", "N"))
r(("pijama", "Poner pijama", "Un pijama amarillo a cuadros doblado: camisa y pantalón corto.", ""))
r(("leche", "Tomar leche", "Un vaso alto lleno de leche.", ""))
r(("calma", "Relajarse y respirar", "{N} acostado boca arriba sobre una alfombra, con los ojos cerrados y las manos sobre la panza, tranquilo.", "N"))
r(("cuento", "Leer un cuento", "{N} acostado en la cama, tapado, escuchando un cuento que le lee su mamá sentada al lado con un libro abierto.", "N"))
r(("cancion", "Cantar una canción", "{N} de pie cantando con los brazos arriba y la boca abierta, con notas musicales alrededor.", "N"))
r(("charla", "Conversar", "{N} sentado en el piso, sonriendo, con un globo de diálogo vacío al lado.", "N"))
r(("preparar", "Preparar mis cosas", "Una mochila abierta con ropa doblada y un cuaderno asomando.", ""))
r(("luces", "Apagamos las luces", "Una lámpara colgante encendida y una mano apagando un interruptor de pared.", ""))
r(("dormir", "Dormir", "{N} dormido en su cama, tapado con un acolchado a cuadros, con una luna y estrellas arriba.", "N"))
c = g("Personaje (selector niño o niña)")
c(("nino", "Niño", "Solo la cabeza de EL NENE, de frente, sonriendo, sin cuello ni cuerpo.", ""))
c(("nina", "Niña", "Solo la cabeza de LA NENA, de frente, sonriendo, sin cuello ni cuerpo.", ""))
k = g("Tablero de Recompensas (opcional)")
k(("estrella", "", "Una estrella amarilla de cinco puntas redondeadas, lisa, sin cara.", ""))
k(("brillante", "", "Una estrella amarilla de cinco puntas redondeadas con carita: dos ojitos, sonrisa y mejillas rosadas.", ""))
k(("corazon", "", "Un corazón coral, liso, pintado con trazo de crayón.", ""))
k(("check", "", "Un tilde de verificación grueso, verde salvia, pintado con trazo de crayón.", ""))
k(("manana-left", "", "Un sol amarillo redondo con rayos cortos alrededor, sin cara.", ""))
k(("noche-left", "", "Una luna creciente amarilla sobre una nube blanca, con tres estrellas chicas.", ""))

f = g("Colegio y actividades fijas")
f(("jardin", "Jardín", "Un edificio chico de jardín de infantes con puerta redondeada, una ventana y flores adelante.", ""))
f(("almuerzo-cole", "Almuerzo en el cole", "Una lonchera abierta con un sándwich, una manzana y una botellita de agua.", ""))
f(("almuerzo-casa", "Almuerzo en casa", "Un plato con comida casera (arroz, pollo y verduras), con tenedor y vaso al lado.", ""))
f(("transporte", "Transporte escolar", "Un ómnibus escolar amarillo visto de costado, con ventanitas.", ""))
f(("tarea", "Tarea", "Un cuaderno abierto con un lápiz y una goma de borrar.", ""))
f(("siesta", "Siesta", "Una almohada con carita dormida y unas zetas flotando.", "pack"))
f(("ninera", "Niñera", "Una mujer joven sonriente agachada, de la mano de {n}.", "N"))
f(("busca-mama", "Me busca mamá", "Una mamá sonriente de pie con los brazos abiertos, esperando; a su lado una mochila escolar en el piso.", "P"))
f(("busca-papa", "Me busca papá", "Un papá sonriente de pie con los brazos abiertos, esperando; a su lado una mochila escolar en el piso.", "P"))
f(("busca-abuelos", "Me buscan los abuelos", "Una abuela y un abuelo sonrientes de pie, saludando con la mano; a su lado una mochila escolar en el piso.", "P"))
f(("turno-tarde", "Turno tarde", "Un edificio de escuela chico con un sol bajo de atardecer, anaranjado, a un costado.", ""))
f(("ed-fisica", "Educación física", "Un par de zapatillas deportivas, un silbato y un cono de entrenamiento.", ""))
f(("biblioteca", "Biblioteca", "Una estantería baja llena de libros de colores, con un libro abierto adelante.", ""))
f(("apoyo", "Apoyo escolar", "Un cuaderno con un lápiz y una regla, y una estrella al lado.", ""))
f(("extension", "Extensión horaria", "Un reloj de pared redondo junto a una mochila escolar.", ""))
f(("juego-libre", "Juego libre", "Un oso de peluche junto a una torre de aros apilables de colores.", "pack"))
e = g("Actividades extras")
e(("futbol", "Fútbol", "Una pelota de fútbol junto a un par de botines y un arco chico.", ""))
e(("natacion", "Natación", "Unas antiparras de natación, una gorra de baño y un flotador sobre agua celeste.", ""))
e(("danza", "Danza", "Un par de zapatillas de ballet rosadas con cintas y un tutú.", ""))
e(("ingles", "Inglés", "Un libro abierto con un globo de diálogo que tiene adentro un globo terráqueo simple.", ""))
e(("musica", "Música", "Una clave de sol con tres notas musicales de colores sobre un pentagrama ondulado.", "pack"))
e(("arte", "Arte", "Una paleta de pintor con manchas de colores y un pincel.", "pack"))
e(("gimnasia", "Gimnasia", "Una colchoneta, un aro de gimnasia y una cinta ondulada.", ""))
e(("karate", "Karate", "Un uniforme blanco de karate doblado con un cinturón de color atado.", ""))
e(("basquet", "Básquet", "Una pelota de básquet junto a un aro con red.", ""))
e(("tenis", "Tenis", "Una raqueta de tenis con una pelota amarilla.", ""))
e(("particular", "Clase particular", "Una mesa chica con un cuaderno, un lápiz y una lámpara de escritorio.", ""))
e(("terapia", "Terapia", "Dos sillones chicos enfrentados, con una alfombra y una caja de juguetes en el medio.", ""))
e(("voley", "Vóley", "Una pelota de vóley sobre una red de vóley.", ""))
e(("handball", "Handball", "Una pelota de handball chica frente a un arco con red.", ""))
e(("hockey", "Hockey", "Un palo de hockey sobre césped con una bocha y una canillera.", ""))
e(("rugby", "Rugby", "Una pelota ovalada de rugby frente a unos postes en forma de H.", ""))
e(("padel", "Pádel", "Una paleta de pádel (sólida, con agujeritos) y una pelota amarilla.", ""))
e(("patin", "Patín", "Un par de patines de cuatro ruedas con cordones.", ""))
e(("taekwondo", "Taekwondo", "Un uniforme blanco de artes marciales con cuello en V oscuro y un protector de pecho.", ""))
e(("judo", "Judo", "Un uniforme azul de judo doblado con un cinturón, sobre una colchoneta.", ""))
e(("atletismo", "Atletismo", "Un par de zapatillas de correr sobre una pista con carriles y una medalla.", ""))
e(("equitacion", "Equitación", "Un caballo marrón amigable con montura, visto de costado.", ""))
e(("yoga", "Yoga", "Una colchoneta de yoga a medio enrollar con una flor de loto al lado.", ""))
e(("ajedrez", "Ajedrez", "Un tablero de ajedrez chico con un caballo, una torre y un peón.", ""))
e(("robotica", "Robótica", "Un robot de juguete amigable con antena y ruedas.", ""))
e(("computacion", "Computación", "Una computadora portátil abierta con un mouse al lado.", ""))
e(("teatro", "Teatro", "Dos máscaras de teatro sonrientes frente a un telón.", ""))
e(("coro", "Coro", "Un micrófono de pie con tres notas musicales alrededor.", ""))
e(("piano", "Piano", "Un teclado de piano chico con dos notas musicales.", ""))
e(("guitarra", "Guitarra", "Una guitarra acústica chica apoyada, con una nota musical.", ""))
e(("violin", "Violín", "Un violín con su arco.", ""))
e(("bateria", "Batería", "Un tambor con dos palillos y un platillo.", ""))
e(("cocina", "Cocina", "Un gorro de cocinero, un bol con cuchara de madera y un palo de amasar.", ""))
e(("scouts", "Scouts", "Un pañuelo scout con nudo, una brújula y una carpa chica.", ""))
e(("fono", "Fonoaudiología", "Un espejo de mesa redondo, unas tarjetas con dibujos simples y un globo de diálogo.", ""))
e(("psicopedagogia", "Psicopedagogía", "Un rompecabezas de piezas grandes, lápices de colores y un cuaderno.", ""))
e(("terapia-ocupacional", "Terapia ocupacional", "Una pelota grande de ejercicio, unos bloques para encastrar y una plastilina.", ""))
e(("kinesiologia", "Kinesiología", "Una colchoneta, una pelota grande de ejercicio y una banda elástica.", ""))
e(("psicologia", "Psicología", "Un sillón mullido con un almohadón y, al lado, una casita de juguete.", ""))
m = g("Actividades familiares")
m(("abuelos", "Abuelos", "Una abuela y un abuelo sonrientes, de medio cuerpo, uno al lado del otro.", "P"))
m(("casa-papa", "Casa de papá", "Una casa chica de techo azul grisáceo con puerta y dos ventanas.", ""))
m(("casa-mama", "Casa de mamá", "Una casa chica de techo coral con puerta, dos ventanas y una maceta con flores.", ""))
m(("primos", "Primos", "Tres niños de distintas alturas abrazados y sonriendo.", "P"))
m(("iglesia", "Iglesia", "Una iglesia chica con campanario y una cruz arriba.", ""))
m(("asado", "Asado", "Una parrilla con chorizos y carne, con una pinza al lado.", ""))
m(("plaza", "Plaza", "Un tobogán y una hamaca de plaza sobre un manchón de pasto.", ""))
m(("paseo", "Paseo", "Un sendero con dos árboles y un banco.", ""))
m(("comer-afuera", "Comer afuera", "Una mesa de restaurante con mantel, dos platos y una pizza en el medio.", ""))
m(("peli", "Peli en casa", "Un balde de pochoclo y un control remoto sobre una manta.", ""))
m(("dia-casa", "Día en casa", "Un sillón mullido con almohadones y una manta.", ""))
m(("almuerzo-familiar", "Almuerzo familiar", "Una mesa grande con mantel, una fuente de comida en el centro y varios platos alrededor.", ""))
m(("tios", "Tíos", "Una tía y un tío jóvenes y sonrientes, de medio cuerpo, saludando.", "P"))
m(("padrinos", "Padrinos", "Una madrina y un padrino sonrientes, de medio cuerpo, con un regalo chico en las manos.", "P"))
m(("quinta", "Quinta", "Una casa de campo baja con galería, un árbol grande y una hamaca paraguaya.", ""))
m(("campo", "Campo", "Una vaca amigable junto a un cerco de madera y un árbol.", ""))
m(("pileta", "Pileta", "Una pileta inflable redonda con agua, un flotador y una pelota de playa.", "pack"))
m(("parque", "Parque", "Dos árboles grandes, un banco y una pelota sobre el pasto.", ""))
m(("shopping", "Shopping", "Dos bolsas de compras de colores con manijas.", ""))
m(("feria", "Feria", "Un puesto de feria con toldo a rayas y cajones de frutas y verduras.", ""))
m(("heladeria", "Heladería", "Un cucurucho con dos bochas de helado y una cucharita.", ""))
m(("bici", "Andar en bici", "Una bicicleta infantil con canasto y un casco al lado.", ""))
m(("pesca", "Pesca", "Una caña de pescar con un pez colgando y un balde.", ""))
m(("cocinar-juntos", "Cocinar juntos", "Un bol con masa, una cuchara de madera, dos huevos y un delantal.", ""))
m(("juegos-mesa", "Juegos de mesa", "Un tablero de juego con fichas de colores y dos dados.", ""))
m(("noche-pizza", "Noche de pizza", "Una pizza entera en su caja abierta, con una porción separada.", ""))
m(("mascota", "Pasear a la mascota", "Un perro chico y contento con collar y correa.", ""))
m(("ordenar-casa", "Ordenar la casa", "Una escoba, una pala y un canasto con juguetes ordenados.", ""))
o = g("Ocasionales")
o(("cumple", "Cumpleaños", "Una torta de cumpleaños con velitas y dos globos.", ""))
o(("doctor", "Doctor", "Un estetoscopio junto a un maletín de médico.", ""))
o(("dentista", "Dentista", "Una muela con carita sonriente, un cepillo de dientes y un espejito dental.", ""))
o(("sin-clases", "No hay clases", "Una mochila escolar colgada de un perchero, con un sol sonriente al lado.", ""))
o(("feriado", "Feriado", "Un calendario de pared con un día marcado con una estrella, sin números.", ""))
o(("amigos", "Jugar con amigos", "{N} jugando con una pelota junto a otro chico de su edad, los dos sonriendo.", "N"))
o(("visita", "Viene visita", "Una puerta de casa entreabierta con un felpudo y un timbre.", ""))
o(("excursion", "Excursión", "Una mochila con una cantimplora, un gorro y un mapa enrollado.", ""))
o(("cine", "Cine", "Un balde de pochoclo, dos entradas y una claqueta de cine.", ""))
o(("viaje", "Viaje", "Una valija con etiquetas y un avioncito volando arriba.", ""))
o(("super", "Súper", "Un carrito de supermercado con frutas, pan y una caja de leche.", ""))
o(("vacuna", "Vacuna", "{N} de medio cuerpo, sonriendo y mostrando una curita de colores en el brazo.", "N"))
o(("oculista", "Oculista", "Un par de anteojos infantiles junto a un cartel de examen de vista con figuras simples en vez de letras.", ""))
o(("analisis", "Análisis", "Dos tubos de ensayo en una gradilla y una curita.", ""))
o(("peluqueria", "Peluquería", "Una tijera de peluquería, un peine y un espejo de mano.", ""))
o(("veterinario", "Veterinario", "Un gato y un perro chicos junto a un maletín con una huella de pata.", ""))
o(("acto", "Acto escolar", "Un escenario chico con telón abierto, un micrófono de pie y banderines.", ""))
o(("examen", "Examen", "Una hoja con renglones sobre una tabla con clip, un lápiz y una estrella.", ""))
o(("torneo", "Torneo o partido", "Un trofeo dorado con una medalla colgando.", ""))
o(("festival", "Festival o presentación", "Un escenario chico con telón, luces y estrellas.", ""))
o(("disfraz", "Día de disfraz", "{N} con disfraz de dragón verde con capucha, sonriendo.", "N"))
o(("pijamada", "Pijamada", "Dos bolsas de dormir con almohadas, una linterna y una luna.", ""))
o(("campamento", "Campamento", "Una carpa con una fogata chica y dos árboles.", ""))
o(("vacaciones", "Vacaciones", "Una valija abierta con un sombrero, anteojos de sol y ojotas.", ""))
o(("playa", "Playa", "Un balde con pala, un castillo de arena y una sombrilla.", ""))
o(("zoo", "Zoológico", "Un león, una jirafa y un elefante amigables, juntos.", ""))
o(("museo", "Museo", "Un edificio con columnas y escalinata, y un esqueleto de dinosaurio chico al lado.", ""))
o(("obra", "Obra de teatro", "Un escenario con telón rojo abierto y dos títeres.", ""))
o(("circo", "Circo", "Una carpa de circo a rayas con una banderita arriba.", ""))
o(("parque-diversiones", "Parque de diversiones", "Una vuelta al mundo (rueda gigante) con cabinas de colores.", ""))
o(("fiesta", "Fiesta", "Globos, serpentinas, un gorrito de fiesta y una corneta.", ""))
o(("casamiento", "Casamiento", "Una torta de bodas de tres pisos con flores y dos alianzas.", ""))
o(("navidad", "Navidad", "Un árbol de Navidad decorado con una estrella arriba y regalos abajo.", ""))
o(("ano-nuevo", "Año Nuevo", "Fuegos artificiales de colores y un reloj marcando las doce.", ""))
o(("reyes", "Reyes", "Tres coronas de reyes y un par de zapatos con un regalo al lado.", ""))
o(("dia-nino", "Día del Niño", "Un regalo con moño, un globo y un barrilete.", ""))
o(("pascua", "Pascua", "Una canasta con huevos de Pascua decorados y un conejito.", ""))
o(("mama-viaja", "Mamá viaja", "Una mamá sonriente con una valija con ruedas, saludando con la mano.", "P"))
o(("papa-viaja", "Papá viaja", "Un papá sonriente con una valija con ruedas, saludando con la mano.", "P"))

BASE = '''Vas a ilustrar fichas para un tablero infantil. Adjunto hojas con ilustraciones
de referencia: todo lo que dibujes tiene que parecer hecho por la misma persona
y pertenecer al mismo set.

Cada vez que te escriba "ESCENA: ..." generá UNA sola imagen con esa escena.

Estilo, igual al de la referencia:
- Ilustración infantil dibujada a mano, formas simples y redondeadas.
- Colores planos con textura suave de crayón o gouache seco (granulado fino).
  Sin degradados, sin brillo, sin sombras proyectadas, sin efecto 3D.
- Sin contorno negro. Los detalles se marcan con líneas finas blancas o con un
  tono apenas más oscuro del mismo color.
- Paleta pastel cálida, solo estos tonos y parecidos: amarillo manteca, coral
  anaranjado, celeste suave, verde salvia, azul grisáceo, marrón terracota,
  beige, lila apagado. Nada de colores saturados o fluo.
- Edificios y objetos grandes: vistos de frente, planos, sin perspectiva en
  3D y sin contorno marrón alrededor de cada forma.
- Pocos detalles: sin enredaderas, adornos ni texturas decorativas extra.
- Sin brillos ni reflejos blancos en globos, pelotas o superficies.
- Si un objeto lleva cara, es mínima: dos ojitos y una sonrisa.
- Si hay personas: cabeza grande y redonda, ojos de punto negro, mejillas
  rosadas en círculo, nariz simple, sonrisa de una línea, manos y pies
  simplificados, como en la hoja de personajes.

Composición:
- Un solo motivo central, grande, que ocupe casi toda la imagen. Como mucho
  dos o tres objetos relacionados, pegados entre sí.
- Fondo blanco liso y puro: sin piso, sin marco, sin sombra, sin decoración.
- Formato cuadrado (1:1).
- Sin ningún texto, letra, número, logo ni firma.

Personajes fijos (siempre iguales, no los cambies entre imágenes):
- EL NENE: unos 5 años, pelo castaño corto con flequillo, remera celeste lisa,
  short azul grisáceo, zapatillas blancas.
- LA NENA: unos 5 años, pelo castaño con dos colitas atadas con gomitas
  amarillas, remera coral lisa, calza azul grisáceo, zapatillas blancas.
- Los dos tienen la misma cara, la misma altura y el mismo tono de piel.
- El pelo y la remera van siempre de un solo color plano y parejo, sin
  estampados ni mechas de otro color.
Cuando la escena diga "EL NENE" o "LA NENA", dibujá ese personaje exacto. La
versión nene y la versión nena de una misma escena tienen que ser idénticas en
pose, objetos y encuadre: solo cambia el personaje.'''

SILLA = ("Igual a la imagen anterior, mismo estilo y encuadre, pero el personaje usa silla de ruedas: si está de pie o sentado, "
         "va sentado en una silla de ruedas manual liviana, azul grisácea; si está acostado, la silla queda al lado. Todo lo demás igual.")
YESO = "Igual a la imagen anterior, misma pose y encuadre, pero el personaje tiene un yeso blanco en el antebrazo izquierdo, sin cabestrillo. Todo lo demás igual."

def md():
    aqui = os.path.dirname(os.path.abspath(__file__))
    hecha = lambda k: os.path.exists(os.path.join(aqui, "listas", f"{k}.png"))
    filas = lambda v: sum(2 if x[3] == "N" else 1 for x in v)
    rut, per, rec = G["Tablero de Rutinas"], G["Personaje (selector niño o niña)"], G["Tablero de Recompensas (opcional)"]
    planner = [x for t, v in G.items() if t not in ("Tablero de Rutinas", "Personaje (selector niño o niña)", "Tablero de Recompensas (opcional)") for x in v]
    total = filas(rut) + filas(per) + filas(planner)
    hechas = sum(1 for v in G.values() for x in v for k in ([f"{x[0]}-nino", f"{x[0]}-nina"] if x[3] == "N" else [x[0]]) if hecha(k))
    L = ["# Ilustraciones a generar: Rutinas, Recompensas y Tablero Semanal", "",
         "Lista completa para rehacer todas las ilustraciones desde cero con Gemini, con un solo estilo y los mismos dos personajes "
         "(el nene y la nena) en los tres productos.", "",
         "## Resumen", "",
         "| Producto | Actividades | Imágenes a generar |", "|---|---|---|",
         f"| Tablero de Rutinas | {len(rut)} | {filas(rut)} |",
         f"| Personaje (selector niño o niña) | {len(per)} | {filas(per)} |",
         f"| Tablero Semanal | {len(planner)} | {filas(planner)} |",
         f"| **Total necesario** | | **{total}** |",
         f"| Tablero de Recompensas (opcional) | {len(rec)} | {filas(rec)} |", "",
         f"Ya hechas: **{hechas}** (marcadas con ✅ en las tablas). Faltan **{total - hechas}**.", "",
         "## Reglas de la lista", "",
         "- **👦👧 Nene y nena:** toda escena donde aparece el chico se genera dos veces, con el personaje fijo del texto base. "
         "Regla para cualquier ficha futura: si aparece el chico, van siempre las dos versiones.",
         "- **👤 Otras personas** (mamá, papá, abuelos, maestra): una sola versión, porque no muestran al chico.",
         "- **El resto** son objetos o lugares y sirven igual para todos.",
         "- **Ir al cole** e **Ir a la guarde** están en la tabla de Rutinas y se usan también en el Tablero Semanal.",
         "- **Cepillarse** aparece dos veces en el sitio (mañana y noche) con la misma ilustración: se genera una sola.",
         "- **Recompensas es opcional:** sus dibujos (estrellas, corazón, tilde, sol, luna) no tienen personajes y los actuales ya combinan. "
         "Los carteles *¡Lo lograste!* y *comienza aquí* no se generan con Gemini porque son texto, y el texto le sale con errores.", "",
         "## Cómo generar para que salga bien", "",
         "### 1. Prepará la skill una sola vez", "",
         "1. En Gemini, entrá a *Customize → Skills → Create* y creá una skill. Nombre: `Ilustrador Minirutina`.",
         "2. En las instrucciones, pegá el **texto base** de abajo.",
         "3. Si deja subir archivos, subí `referencias/ref-objetos.jpg` y `referencias/ref-personajes.jpg`.",
         "4. Guardala. Desde ahí, cada ilustración es un mensaje de una línea: `ESCENA: ...`", "",
         "Si la skill no acepta archivos, adjuntá las dos hojas de referencia en el primer mensaje de cada chat.", "",
         "### 2. Texto base", "", "```", BASE, "```", "",
         "### 3. Probá con 5 antes de hacer todas", "",
         "Generá primero estas cinco, que cubren los casos distintos: **Fútbol** (objetos), **Casa de mamá** (edificio), "
         "**Cumpleaños** (comida), **Abuelos** (personas) y **Vacuna en nene y en nena** (para ver que el personaje sale igual). "
         "Esta prueba ya se hizo y salió bien; quedó ajustado el texto base para edificios, adornos y brillos.", "",
         "### 4. Reglas que evitan los fallos típicos", "",
         "- **Una escena por mensaje.** Si pedís varias juntas, mezcla los estilos o las pone todas en una imagen.",
         "- **Chat nuevo cada 8 a 10 imágenes.** En chats largos el estilo se va corriendo.",
         "- **Copiá la escena tal cual.** Están escritas cortas a propósito: cuanto más detalle, más recargada sale.",
         "- **No pidas la etiqueta.** El texto lo pone el script con la tipografía del tablero; el que genera Gemini sale con errores.",
         "- **Si una sale mal, no la corrijas más de dos veces:** pedila de nuevo desde cero.",
         "- **Nene y nena, en el mismo chat y seguidas.** Generá primero el nene; para la nena escribí la escena de la tabla y agregá: "
         "*igual a la imagen anterior, misma pose y encuadre, solo cambia el personaje*.",
         "- **Descargá en tamaño completo**, no captura de pantalla.", "",
         "### 5. Lista de control (antes de aceptar cada imagen)", "",
         "- [ ] Parece del mismo set que las hojas de referencia (textura, paleta, trazo).",
         "- [ ] Fondo blanco liso, sin sombra ni piso.",
         "- [ ] No tiene texto, letras, números ni marcas.",
         "- [ ] Se entiende qué es achicada a 3 cm (así va impresa la ficha).",
         "- [ ] Un motivo central; nada suelto lejos del dibujo.",
         "- [ ] Sin contorno negro grueso ni degradados.",
         "- [ ] Si lleva al chico: el nene y la nena son los del texto base, y las dos versiones coinciden en pose y encuadre.", "",
         "### 6. Correcciones (en el mismo chat)", "",
         "| Problema | Qué escribir |", "|---|---|",
         "| Muy saturada o brillante | Hacela con colores más apagados y pastel, como la referencia, y con la textura de crayón más visible. |",
         "| Tiene contorno negro | Sacá el contorno negro. Usá líneas finas blancas o un tono más oscuro del mismo color. |",
         "| Tiene sombra o piso | Sacá la sombra y el piso. Fondo blanco puro. |",
         "| Tiene texto | Sacá todo el texto y las letras. |",
         "| Muy recargada | Simplificala: menos objetos, formas más grandes y redondeadas. |",
         "| Quedó chica en la imagen | Hacé el dibujo más grande, que ocupe casi todo el cuadro. |", "",
         "### 7. Guardar y dejar en formato", "",
         "1. Guardá cada imagen en `ilustraciones/nuevas/generadas/` con el **id** de la tabla como nombre: `futbol.png`, `casa-mama.png`.",
         "2. Cuando tengas una tanda, corré esto. Procesa todo lo que haya en la carpeta y le pone la etiqueta sola:", "",
         "```bash", "python3 /Users/fervega/MiniRutina/ilustraciones/publicar.py", "```", "",
         "Las deja en formato, las publica en el sitio local y genera las capas de pelo, ropa, anteojos y audífono. Recargá la página para verlas. Revisá `ilustraciones/revision-capas.png` para ver cómo quedaron las variantes.", "",
         "### 8. Accesorios del personaje", "",
         "El cliente puede elegir anteojos, audífono, yeso o silla de ruedas (uno o varios).", "",
         "- **Anteojos y audífono** no se generan: `publicar.py` los dibuja solos sobre cada escena con el nene o la nena.",
         "- **Silla de ruedas y yeso** cambian la pose, así que son otra imagen. No hace falta hacerlas todas de entrada: "
         "generá las de un pedido cuando llegue (el admin lo marca con ⚠️) y confirmalas por WhatsApp. Se acumulan para los pedidos siguientes.", "",
         "Para cada escena 👦👧 del pedido, en el mismo chat donde está la imagen base (o adjuntándola), escribí la escena de la tabla y agregá al final:", "",
         "| Accesorio | Nombre del archivo | Qué agregar al mensaje |", "|---|---|---|",
         "| Silla de ruedas | `{id}-nino-silla`, `{id}-nina-silla` | " + SILLA + " |",
         "| Yeso | `{id}-nino-yeso`, `{id}-nina-yeso` | " + YESO + " |", "",
         "Se publican con el mismo comando. Si el cliente eligió silla de ruedas y esa escena todavía no tiene versión con silla, se ve la escena común.", "",
         "## Escenas", "",
         "✅ ya está hecha · 👦👧 va en versión nene y nena · 👤 lleva otras personas", ""]
    for titulo, items in G.items():
        L += [f"### {titulo} ({len(items)} actividades, {filas(items)} imágenes)", "", "| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |", "|---|---|---|---|"]
        for i, n, esc, nota in items:
            if nota == "N":
                for suf, quien, fem in (("nino", "EL NENE", False), ("nina", "LA NENA", True)):
                    e2 = esc.replace("{N}", quien).replace("{n}", quien)
                    if fem:
                        for m_, f_ in ((" sentado ", " sentada "), (" acostado ", " acostada "), (" dormido ", " dormida "), (" tapado", " tapada"), (" tranquilo", " tranquila")):
                            e2 = e2.replace(m_, f_)
                    L.append(f"| {'✅ ' if hecha(f'{i}-{suf}') else ''}{'👦' if suf == 'nino' else '👧'} | `{i}-{suf}` | {n} | ESCENA: {e2} |")
                continue
            marca = ("✅ " if hecha(i) else "") + ("👤" if nota == "P" else "")
            L.append(f"| {marca} | `{i}` | {n or '(sin etiqueta)'} | ESCENA: {esc} |")
        L.append("")
    return "\n".join(L)

if __name__ == "__main__":
    aqui = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(aqui, "INSTRUCCIONES.md"), "w").write(md())
    et = {}
    for v in G.values():
        for (i, n, _, nota) in v:
            for k in ([f"{i}-nino", f"{i}-nina"] if nota == "N" else [i]): et[k] = n.upper()
            # Versiones con silla de ruedas o yeso (ver "Accesorios del personaje" en INSTRUCCIONES.md).
            if nota == "N":
                for k in (f"{i}-{gen}-{acc}" for gen in ("nino", "nina") for acc in ("silla", "yeso")): et[k] = n.upper()
    json.dump(et, open(os.path.join(aqui, "etiquetas.json"), "w"), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in G.items()}, sum(len(v) for v in G.values()))
