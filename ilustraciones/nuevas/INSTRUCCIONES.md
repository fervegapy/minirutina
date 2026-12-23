# Ilustraciones a generar: Rutinas, Recompensas y Tablero Semanal

Lista completa para rehacer todas las ilustraciones desde cero con Gemini, con un solo estilo y los mismos dos personajes (el nene y la nena) en los tres productos.

## Resumen

| Producto | Actividades | Imágenes a generar |
|---|---|---|
| Tablero de Rutinas | 33 | 45 |
| Personaje (selector niño o niña) | 2 | 2 |
| Tablero Semanal | 122 | 126 |
| **Total necesario** | | **173** |
| Tablero de Recompensas (opcional) | 6 | 6 |

Ya hechas: **6** (marcadas con ✅ en las tablas). Faltan **167**.

## Reglas de la lista

- **👦👧 Nene y nena:** toda escena donde aparece el chico se genera dos veces, con el personaje fijo del texto base. Regla para cualquier ficha futura: si aparece el chico, van siempre las dos versiones.
- **👤 Otras personas** (mamá, papá, abuelos, maestra): una sola versión, porque no muestran al chico.
- **El resto** son objetos o lugares y sirven igual para todos.
- **Ir al cole** e **Ir a la guarde** están en la tabla de Rutinas y se usan también en el Tablero Semanal.
- **Cepillarse** aparece dos veces en el sitio (mañana y noche) con la misma ilustración: se genera una sola.
- **Recompensas es opcional:** sus dibujos (estrellas, corazón, tilde, sol, luna) no tienen personajes y los actuales ya combinan. Los carteles *¡Lo lograste!* y *comienza aquí* no se generan con Gemini porque son texto, y el texto le sale con errores.

## Cómo generar para que salga bien

### 1. Prepará la skill una sola vez

1. En Gemini, entrá a *Customize → Skills → Create* y creá una skill. Nombre: `Ilustrador Minirutina`.
2. En las instrucciones, pegá el **texto base** de abajo.
3. Si deja subir archivos, subí `referencias/ref-objetos.jpg` y `referencias/ref-personajes.jpg`.
4. Guardala. Desde ahí, cada ilustración es un mensaje de una línea: `ESCENA: ...`

Si la skill no acepta archivos, adjuntá las dos hojas de referencia en el primer mensaje de cada chat.

### 2. Texto base

```
Vas a ilustrar fichas para un tablero infantil. Adjunto hojas con ilustraciones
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
pose, objetos y encuadre: solo cambia el personaje.
```

### 3. Probá con 5 antes de hacer todas

Generá primero estas cinco, que cubren los casos distintos: **Fútbol** (objetos), **Casa de mamá** (edificio), **Cumpleaños** (comida), **Abuelos** (personas) y **Vacuna en nene y en nena** (para ver que el personaje sale igual). Esta prueba ya se hizo y salió bien; quedó ajustado el texto base para edificios, adornos y brillos.

### 4. Reglas que evitan los fallos típicos

- **Una escena por mensaje.** Si pedís varias juntas, mezcla los estilos o las pone todas en una imagen.
- **Chat nuevo cada 8 a 10 imágenes.** En chats largos el estilo se va corriendo.
- **Copiá la escena tal cual.** Están escritas cortas a propósito: cuanto más detalle, más recargada sale.
- **No pidas la etiqueta.** El texto lo pone el script con la tipografía del tablero; el que genera Gemini sale con errores.
- **Si una sale mal, no la corrijas más de dos veces:** pedila de nuevo desde cero.
- **Nene y nena, en el mismo chat y seguidas.** Generá primero el nene; para la nena escribí la escena de la tabla y agregá: *igual a la imagen anterior, misma pose y encuadre, solo cambia el personaje*.
- **Descargá en tamaño completo**, no captura de pantalla.

### 5. Lista de control (antes de aceptar cada imagen)

- [ ] Parece del mismo set que las hojas de referencia (textura, paleta, trazo).
- [ ] Fondo blanco liso, sin sombra ni piso.
- [ ] No tiene texto, letras, números ni marcas.
- [ ] Se entiende qué es achicada a 3 cm (así va impresa la ficha).
- [ ] Un motivo central; nada suelto lejos del dibujo.
- [ ] Sin contorno negro grueso ni degradados.
- [ ] Si lleva al chico: el nene y la nena son los del texto base, y las dos versiones coinciden en pose y encuadre.

### 6. Correcciones (en el mismo chat)

| Problema | Qué escribir |
|---|---|
| Muy saturada o brillante | Hacela con colores más apagados y pastel, como la referencia, y con la textura de crayón más visible. |
| Tiene contorno negro | Sacá el contorno negro. Usá líneas finas blancas o un tono más oscuro del mismo color. |
| Tiene sombra o piso | Sacá la sombra y el piso. Fondo blanco puro. |
| Tiene texto | Sacá todo el texto y las letras. |
| Muy recargada | Simplificala: menos objetos, formas más grandes y redondeadas. |
| Quedó chica en la imagen | Hacé el dibujo más grande, que ocupe casi todo el cuadro. |

### 7. Guardar y dejar en formato

1. Guardá cada imagen en `ilustraciones/nuevas/generadas/` con el **id** de la tabla como nombre: `futbol.png`, `casa-mama.png`.
2. Cuando tengas una tanda, corré esto. Procesa todo lo que haya en la carpeta y le pone la etiqueta sola:

```bash
python3 /Users/fervega/MiniRutina/ilustraciones/publicar.py
```

Las deja en formato, las publica en el sitio local y genera las capas de pelo, ropa, anteojos y audífono. Recargá la página para verlas. Revisá `ilustraciones/revision-capas.png` para ver cómo quedaron las variantes.

### 8. Accesorios del personaje

El cliente puede elegir anteojos, audífono, yeso o silla de ruedas (uno o varios).

- **Anteojos y audífono** no se generan: `publicar.py` los dibuja solos sobre cada escena con el nene o la nena.
- **Silla de ruedas y yeso** cambian la pose, así que son otra imagen. No hace falta hacerlas todas de entrada: generá las de un pedido cuando llegue (el admin lo marca con ⚠️) y confirmalas por WhatsApp. Se acumulan para los pedidos siguientes.

Para cada escena 👦👧 del pedido, en el mismo chat donde está la imagen base (o adjuntándola), escribí la escena de la tabla y agregá al final:

| Accesorio | Nombre del archivo | Qué agregar al mensaje |
|---|---|---|
| Silla de ruedas | `{id}-nino-silla`, `{id}-nina-silla` | Igual a la imagen anterior, mismo estilo y encuadre, pero el personaje usa silla de ruedas: si está de pie o sentado, va sentado en una silla de ruedas manual liviana, azul grisácea; si está acostado, la silla queda al lado. Todo lo demás igual. |
| Yeso | `{id}-nino-yeso`, `{id}-nina-yeso` | Igual a la imagen anterior, misma pose y encuadre, pero el personaje tiene un yeso blanco en el antebrazo izquierdo, sin cabestrillo. Todo lo demás igual. |

Se publican con el mismo comando. Si el cliente eligió silla de ruedas y esa escena todavía no tiene versión con silla, se ve la escena común.

## Escenas

✅ ya está hecha · 👦👧 va en versión nene y nena · 👤 lleva otras personas

### Tablero de Rutinas (33 actividades, 45 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
| 👦 | `levantarse-nino` | Levantarse | ESCENA: EL NENE con su remera verde, sentado en la cama, visto de frente, desperezándose con los brazos arriba. Las piernas van tapadas por una frazada celeste. Un sol chico arriba. Sin mesa de luz; la cama entera, sin cortes. |
| 👧 | `levantarse-nina` | Levantarse | ESCENA: LA NENA con su vestido, sentada en la cama, vista de frente, desperezándose con los brazos arriba. Las piernas van tapadas por una frazada celeste. Un sol chico arriba. Sin mesa de luz; la cama entera, sin cortes. |
|  | `cama` | Hacer la cama | ESCENA: Una cama de madera tendida y prolija, con almohada y acolchado azul con lunas. |
|  | `ir_bano` | Ir al baño | ESCENA: Un inodoro con carita sonriente y un rollo de papel higiénico al lado. |
|  | `bano` | Bañarse | ESCENA: Una bañera blanca con espuma, una ducha con cortina celeste y un patito de goma amarillo chico, mucho más chico que la bañera. La bañera es lo más grande y ocupa casi toda la imagen. |
|  | `cepillarse` | Cepillarse | ESCENA: Un cepillo de dientes con pasta junto a un tubo de pasta dental. |
| 👦 | `peinarse-nino` | Peinarse | ESCENA: EL NENE de pie peinándose con un cepillo de pelo. |
| 👧 | `peinarse-nina` | Peinarse | ESCENA: LA NENA de pie peinándose con un cepillo de pelo. |
| 👦 | `vestirse-nino` | Vestirse | ESCENA: EL NENE de pie poniéndose una campera amarilla, con un brazo ya en la manga. |
| 👧 | `vestirse-nina` | Vestirse | ESCENA: LA NENA de pie poniéndose una campera amarilla, con un brazo ya en la manga. |
| 👦 | `zapatos-nino` | Ponerse los zapatos | ESCENA: EL NENE sentado en el piso atándose los cordones de una zapatilla azul marino con cordones blancos. |
| 👧 | `zapatos-nina` | Ponerse los zapatos | ESCENA: LA NENA sentada en el piso atándose los cordones de una zapatilla azul marino con cordones blancos. |
|  | `desayunar` | Desayunar | ESCENA: Un bol de cereal con cuchara y un vaso de leche al lado. |
|  | `manos` | Lavarse las manos | ESCENA: Dos manos de niño con espuma bajo el chorro de una canilla. |
| 👦 | `agua-nino` | Tomar agua | ESCENA: EL NENE de pie, de cuerpo entero, sonriendo, con un vaso de agua en una mano y una botella de agua en la otra. Sin mesa. |
| 👧 | `agua-nina` | Tomar agua | ESCENA: LA NENA de pie, de cuerpo entero, sonriendo, con un vaso de agua en una mano y una botella de agua en la otra. Sin mesa. |
|  | `remedios` | Tomar remedios | ESCENA: Un frasco de jarabe con etiqueta blanca lisa, una cuchara medidora y un frasco de vitaminas con etiqueta lisa con una estrella. Ninguna letra en las etiquetas. |
| 👦 | `ordenar-nino` | Ordenar las cosas | ESCENA: EL NENE sentado en el piso guardando bloques de colores en una caja de juguetes. |
| 👧 | `ordenar-nina` | Ordenar las cosas | ESCENA: LA NENA sentada en el piso guardando bloques de colores en una caja de juguetes. |
|  | `calendario` | Revisar calendario | ESCENA: Un calendario mensual de pared con espiral arriba, visto de frente: encabezado azul liso y una grilla de cuadraditos blancos vacíos, uno con un sol chiquito y otro con una estrella. Sin números ni letras. |
|  | `mochila` | Preparar mochila | ESCENA: Una mochila escolar cerrada, de pie, con bolsillo adelante. |
|  | `leer` | Leer | ESCENA: Dos libros apilados y un libro abierto adelante. Páginas lisas en blanco, sin garabatos. Solo los libros sobre el fondo blanco, sin mesa ni superficie. |
|  | `orar` | Orar | ESCENA: Dos manos de niño juntas en oración, con un corazón chico abajo. |
| 👤 | `guarde` | Ir a la guarde | ESCENA: Una maestra joven sentada en el piso junto a dos nenes chiquitos que juegan con bloques. |
|  | `cole` | Ir al cole | ESCENA: Un edificio de escuela de ladrillo con reloj arriba de la puerta, sin bandera ni mástil. |
| 👤 | `mamallega` | Mamá llega a casa | ESCENA: Una mamá sonriente entrando por la puerta de casa con una cartera al hombro. |
| 👤 | `papallega` | Papá llega a casa | ESCENA: Un papá sonriente entrando por la puerta de casa con una mochila al hombro. |
| 👤 | `papamamallegan` | Llegan papá y mamá | ESCENA: Una mamá y un papá sonrientes entrando juntos por la puerta de casa: una puerta de madera clara abierta con su marco, sin paredes ni fondo. |
|  | `cena` | Cena | ESCENA: Un plato de fideos con un tenedor y un cuchillo a los costados. |
| 👦 | `cara-nino` | Lavarse la cara | ESCENA: EL NENE de pie frente a un lavatorio, lavándose la cara con las dos manos. |
| 👧 | `cara-nina` | Lavarse la cara | ESCENA: LA NENA de pie frente a un lavatorio, lavándose la cara con las dos manos. |
|  | `pijama` | Poner pijama | ESCENA: Un pijama amarillo a cuadros doblado: camisa y pantalón corto. |
|  | `leche` | Tomar leche | ESCENA: Un vaso alto lleno de leche. |
| 👦 | `calma-nino` | Relajarse y respirar | ESCENA: EL NENE acostado boca arriba sobre una alfombra celeste lisa, visto desde arriba, con la cabeza hacia arriba de la imagen y los pies hacia abajo, los ojos cerrados y las manos sobre la panza, tranquilo. |
| 👧 | `calma-nina` | Relajarse y respirar | ESCENA: LA NENA acostada boca arriba sobre una alfombra celeste lisa, vista desde arriba, con la cabeza hacia arriba de la imagen y los pies hacia abajo, los ojos cerrados y las manos sobre la panza, tranquila. |
| 👦 | `cuento-nino` | Leer un cuento | ESCENA: EL NENE acostado en la cama, tapado, escuchando un cuento que le lee su mamá sentada al lado con un libro abierto. Está recostado contra la almohada, con la cabeza derecha y los ojos abiertos, mirando el libro. Las dos figuras enteras, sin cortes; frazada azul. |
| 👧 | `cuento-nina` | Leer un cuento | ESCENA: LA NENA acostada en la cama, tapada, escuchando un cuento que le lee su mamá sentada al lado con un libro abierto. Está recostado contra la almohada, con la cabeza derecha y los ojos abiertos, mirando el libro. Las dos figuras enteras, sin cortes; frazada azul. |
| 👦 | `cancion-nino` | Cantar una canción | ESCENA: EL NENE de pie cantando con los brazos arriba y una sonrisa abierta y contenta, ojos de punto, mirando al frente, con notas musicales azules y amarillas alrededor. |
| 👧 | `cancion-nina` | Cantar una canción | ESCENA: LA NENA de pie cantando con los brazos arriba y una sonrisa abierta y contenta, ojos de punto, mirando al frente, con notas musicales azules y amarillas alrededor. |
| 👦 | `charla-nino` | Conversar | ESCENA: EL NENE sentado en el piso, sonriendo, con un globo de diálogo vacío celeste #A9D3E6 al lado. |
| 👧 | `charla-nina` | Conversar | ESCENA: LA NENA sentada en el piso, sonriendo, con un globo de diálogo vacío celeste #A9D3E6 al lado. |
|  | `preparar` | Preparar mis cosas | ESCENA: Una mochila abierta con ropa doblada y un cuaderno asomando. |
|  | `luces` | Apagamos las luces | ESCENA: Una lámpara colgante encendida y una mano apagando un interruptor de pared. |
| 👦 | `dormir-nino` | Dormir | ESCENA: EL NENE dormido en su cama con una sonrisa chica, tapado con un acolchado a cuadros azules, celestes y amarillos, con una luna y estrellas amarillas arriba. La cama entera, sin cortes. |
| 👧 | `dormir-nina` | Dormir | ESCENA: LA NENA dormida en su cama con una sonrisa chica, tapada con un acolchado a cuadros azules, celestes y amarillos, con una luna y estrellas amarillas arriba. La cama entera, sin cortes. |

### Personaje (selector niño o niña) (2 actividades, 2 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
|  | `nino` | Niño | ESCENA: Solo la cabeza de EL NENE, de frente, sonriendo, sin cuello ni cuerpo. |
|  | `nina` | Niña | ESCENA: Solo la cabeza de LA NENA, de frente, sonriendo, sin cuello ni cuerpo. |

### Tablero de Recompensas (opcional) (6 actividades, 6 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
|  | `estrella` | (sin etiqueta) | ESCENA: Una estrella amarilla de cinco puntas redondeadas, lisa, sin cara. |
|  | `brillante` | (sin etiqueta) | ESCENA: Una estrella amarilla de cinco puntas redondeadas con carita: dos ojitos y sonrisa chica, sin mejillas. |
|  | `corazon` | (sin etiqueta) | ESCENA: Un corazón coral, liso, pintado con trazo de crayón. |
|  | `check` | (sin etiqueta) | ESCENA: Un tilde de verificación grueso, verde salvia, pintado con trazo de crayón. |
|  | `manana-left` | (sin etiqueta) | ESCENA: Un sol amarillo redondo con rayos cortos alrededor, sin cara. |
|  | `noche-left` | (sin etiqueta) | ESCENA: Una luna creciente amarilla sobre una nube blanca, con tres estrellas chicas. |
| 👦 | `festejo-nino` | (sin etiqueta) | ESCENA: EL NENE festejando, de cuerpo entero y de frente, dando un saltito con los dos pies en el aire, los brazos arriba sosteniendo una estrella amarilla grande sobre la cabeza, con una sonrisa contenta. Sin nada más. |
| 👧 | `festejo-nina` | (sin etiqueta) | ESCENA: LA NENA festejando, de cuerpo entero y de frente, dando un saltito con los dos pies en el aire, los brazos arriba sosteniendo una estrella amarilla grande sobre la cabeza, con una sonrisa contenta. Sin nada más. |
|  | `sol-feliz` | (sin etiqueta) | ESCENA: Un sol amarillo redondo y regordete con carita tierna (dos ojitos de punto separados y una sonrisa chica, sin mejillas) y rayos cortos redondeados, asomando detrás de una nube celeste clara #BFDDF0 mullida que le tapa la parte de abajo. |
|  | `luna-noche` | (sin etiqueta) | ESCENA: Una luna creciente grande y regordeta, gris perla azulado #B4BED2 con dos cráteres suaves apenas más oscuros, lisa, sin cara ni ojos ni gorro, asomando detrás de una nube celeste clara #BFDDF0 mullida que le tapa la punta de abajo, con tres estrellitas amarillas redondeadas cerca. Sin círculo ni cielo de fondo: todo sobre blanco puro. |
| 👦 | `muestra-nino-silla` | (sin etiqueta) | ESCENA: EL NENE sentado en su silla de ruedas infantil, visto de tres cuartos, sonriendo, con una mano apoyada en la rueda. La silla es prolija y simétrica, como en la referencia de accesorios: dos ruedas grandes redondas perfectas con rayos, dos ruedas chicas adelante, respaldo y apoyabrazos azul grisáceo, y los pies apoyados en el apoyapiés. De cuerpo entero, sin nada más. |
| 👧 | `muestra-nina-silla` | (sin etiqueta) | ESCENA: LA NENA sentada en su silla de ruedas infantil, vista de tres cuartos, sonriendo, con una mano apoyada en la rueda. La silla es prolija y simétrica, como en la referencia de accesorios: dos ruedas grandes redondas perfectas con rayos, dos ruedas chicas adelante, respaldo y apoyabrazos azul grisáceo, y los pies apoyados en el apoyapiés. De cuerpo entero, sin nada más. |
| 👦 | `muestra-nino-yeso` | (sin etiqueta) | ESCENA: EL NENE de pie, de cuerpo entero y de frente, sonriendo, con un yeso blanco en el antebrazo izquierdo, del codo a la mano, sostenido por un cabestrillo celeste que pasa por el hombro. El otro brazo al costado. Sin nada más. |
| 👧 | `muestra-nina-yeso` | (sin etiqueta) | ESCENA: LA NENA de pie, de cuerpo entero y de frente, sonriendo, con un yeso blanco en el antebrazo izquierdo, del codo a la mano, sostenido por un cabestrillo celeste que pasa por el hombro. El otro brazo al costado. Sin nada más. |

### Colegio y actividades fijas (16 actividades, 17 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
|  | `jardin` | Jardín | ESCENA: Un edificio chico de jardín de infantes con puerta redondeada, una ventana y flores adelante. |
|  | `almuerzo-cole` | Almuerzo en el cole | ESCENA: Una lonchera abierta con un sándwich, una manzana y una botellita de agua. |
|  | `almuerzo-casa` | Almuerzo en casa | ESCENA: Un plato con comida casera (arroz, pollo y verduras), con tenedor y vaso al lado. |
|  | `transporte` | Transporte escolar | ESCENA: Un ómnibus escolar amarillo entero visto de costado, con ventanitas y sus dos ruedas visibles, una adelante y otra atrás. |
|  | `tarea` | Tarea | ESCENA: Un cuaderno abierto con un lápiz y una goma de borrar. |
|  | `siesta` | Siesta | ESCENA: Una almohada con carita dormida y unas zetas flotando. |
| 👦 | `ninera-nino` | Niñera | ESCENA: Una mujer joven sonriente agachada, de la mano de EL NENE. |
| 👧 | `ninera-nina` | Niñera | ESCENA: Una mujer joven sonriente agachada, de la mano de LA NENA. |
| 👤 | `busca-mama` | Me busca mamá | ESCENA: Una mamá sonriente de pie con los brazos abiertos, esperando; a su lado una mochila escolar en el piso. |
| 👤 | `busca-papa` | Me busca papá | ESCENA: Un papá sonriente de pie con los brazos abiertos, esperando; a su lado una mochila escolar en el piso. |
| 👤 | `busca-abuelos` | Me buscan los abuelos | ESCENA: Una abuela y un abuelo sonrientes de pie, saludando con la mano; a su lado una mochila escolar en el piso. |
|  | `turno-tarde` | Turno tarde | ESCENA: Un edificio de escuela chico con un sol bajo de atardecer, anaranjado, a un costado. |
|  | `ed-fisica` | Educación física | ESCENA: Un par de zapatillas deportivas, un silbato y un cono de entrenamiento. |
|  | `biblioteca` | Biblioteca | ESCENA: Una estantería baja llena de libros de colores, con un libro abierto adelante. |
|  | `apoyo` | Apoyo escolar | ESCENA: Un cuaderno con un lápiz y una regla, y una estrella al lado. |
|  | `extension` | Extensión horaria | ESCENA: Un reloj de pared redondo junto a una mochila escolar. |
|  | `juego-libre` | Juego libre | ESCENA: Un oso de peluche junto a una torre de aros apilables de colores. |

### Actividades extras (39 actividades, 39 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
| ✅  | `futbol` | Fútbol | ESCENA: Una pelota de fútbol clásica, blanco puro #FFFFFF (no crema) con pentágonos negros #26262B, junto a un par de botines y un arco chico de caños blancos. |
|  | `natacion` | Natación | ESCENA: Unas antiparras de natación, una gorra de baño y un flotador sobre agua celeste. |
|  | `danza` | Danza | ESCENA: Un par de zapatillas de ballet rosadas con cintas y un tutú. |
|  | `ingles` | Inglés | ESCENA: Un libro abierto con un globo de diálogo que tiene adentro un globo terráqueo simple. |
|  | `musica` | Música | ESCENA: Una clave de sol con tres notas musicales de colores sobre un pentagrama ondulado. |
|  | `arte` | Arte | ESCENA: Una paleta de pintor con manchas de colores y un pincel. |
|  | `gimnasia` | Gimnasia | ESCENA: Una colchoneta, un aro de gimnasia y una cinta ondulada. |
|  | `karate` | Karate | ESCENA: Un uniforme blanco de karate doblado con un cinturón de color atado. |
|  | `basquet` | Básquet | ESCENA: Una pelota de básquet junto a un aro con red. |
|  | `tenis` | Tenis | ESCENA: Una raqueta de tenis con una pelota amarilla. |
|  | `particular` | Clase particular | ESCENA: Una mesa chica con un cuaderno, un lápiz y una lámpara de escritorio. |
|  | `terapia` | Terapia | ESCENA: Dos sillones chicos enfrentados, con una alfombra y una caja de juguetes en el medio. |
|  | `voley` | Vóley | ESCENA: Una pelota de vóley blanca, azul y amarilla delante de una red de vóley chica y entera, con sus dos postes. |
|  | `handball` | Handball | ESCENA: Una pelota de handball chica frente a un arco con red. |
|  | `hockey` | Hockey | ESCENA: Un palo de hockey sobre césped con una bocha y una canillera. |
|  | `rugby` | Rugby | ESCENA: Una pelota ovalada de rugby frente a unos postes en forma de H. |
|  | `padel` | Pádel | ESCENA: Una paleta de pádel (sólida, con agujeritos) y una pelota amarilla. |
|  | `patin` | Patín | ESCENA: Un par de patines de cuatro ruedas con cordones. |
|  | `taekwondo` | Taekwondo | ESCENA: Un uniforme blanco de artes marciales con cuello en V oscuro y un protector de pecho. |
|  | `judo` | Judo | ESCENA: Un uniforme azul de judo doblado con un cinturón, sobre una colchoneta. |
|  | `atletismo` | Atletismo | ESCENA: Un par de zapatillas de correr y una medalla dorada con cinta azul. Solo esos objetos sobre blanco, sin pista ni piso. |
|  | `equitacion` | Equitación | ESCENA: Un caballo marrón amigable con montura, visto de costado. |
|  | `yoga` | Yoga | ESCENA: Una colchoneta de yoga a medio enrollar con una flor de loto al lado. |
|  | `ajedrez` | Ajedrez | ESCENA: Un tablero de ajedrez chico con un caballo, una torre y un peón. |
|  | `robotica` | Robótica | ESCENA: Un robot de juguete amigable con antena y ruedas. |
|  | `computacion` | Computación | ESCENA: Una computadora portátil abierta con un mouse al lado. |
|  | `teatro` | Teatro | ESCENA: Dos máscaras de teatro sonrientes frente a un telón. |
|  | `coro` | Coro | ESCENA: Un micrófono de pie con tres notas musicales alrededor. |
|  | `piano` | Piano | ESCENA: Un teclado de piano chico con dos notas musicales. |
|  | `guitarra` | Guitarra | ESCENA: Una guitarra acústica chica apoyada, con una nota musical. |
|  | `violin` | Violín | ESCENA: Un violín con su arco. |
|  | `bateria` | Batería | ESCENA: Un tambor con dos palillos y un platillo. |
|  | `cocina` | Cocina | ESCENA: Un gorro de cocinero, un bol con cuchara de madera y un palo de amasar. |
|  | `scouts` | Scouts | ESCENA: Un pañuelo scout con nudo, una brújula y una carpa chica. |
|  | `fono` | Fonoaudiología | ESCENA: Un espejo de mesa redondo, unas tarjetas con dibujos simples y un globo de diálogo. |
|  | `psicopedagogia` | Psicopedagogía | ESCENA: Un rompecabezas de piezas grandes, lápices de colores y un cuaderno. |
|  | `terapia-ocupacional` | Terapia ocupacional | ESCENA: Una pelota grande de ejercicio, unos bloques para encastrar y una plastilina. |
|  | `kinesiologia` | Kinesiología | ESCENA: Una colchoneta, una pelota grande de ejercicio y una banda elástica. |
|  | `psicologia` | Psicología | ESCENA: Un sillón mullido con un almohadón y, al lado, una casita de juguete. |

### Actividades familiares (28 actividades, 28 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
| ✅ 👤 | `abuelos` | Abuelos | ESCENA: Una abuela y un abuelo sonrientes, de medio cuerpo, uno al lado del otro. |
|  | `casa-papa` | Casa de papá | ESCENA: Una casa chica de techo azul grisáceo con puerta y dos ventanas. |
| ✅  | `casa-mama` | Casa de mamá | ESCENA: Una casa chica de techo coral con puerta, dos ventanas y una maceta con flores. |
| 👤 | `primos` | Primos | ESCENA: Tres niños de distintas alturas abrazados y sonriendo. |
|  | `iglesia` | Iglesia | ESCENA: Una iglesia chica con campanario y una cruz arriba. |
|  | `asado` | Asado | ESCENA: Una parrilla con chorizos y carne, con una pinza al lado. |
|  | `plaza` | Plaza | ESCENA: Un tobogán y una hamaca de plaza sobre un manchón de pasto. |
|  | `paseo` | Paseo | ESCENA: Un sendero con dos árboles y un banco. |
|  | `comer-afuera` | Comer afuera | ESCENA: Una mesa de restaurante con mantel, dos platos y una pizza en el medio. |
|  | `peli` | Peli en casa | ESCENA: Un balde de pochoclo y un control remoto sobre una manta. |
|  | `dia-casa` | Día en casa | ESCENA: Un sillón mullido con almohadones y una manta. |
|  | `almuerzo-familiar` | Almuerzo familiar | ESCENA: Una mesa grande con mantel, una fuente de comida en el centro y varios platos alrededor. |
| 👤 | `tios` | Tíos | ESCENA: Una tía y un tío jóvenes y sonrientes, de pie, de cuerpo entero, saludando. Distintos de mamá y papá: ella con pelo castaño claro suelto, buzo mostaza y jean; él con pelo castaño claro, buzo gris y jean. |
| 👤 | `padrinos` | Padrinos | ESCENA: Una madrina y un padrino sonrientes, de pie, de cuerpo entero, con un solo regalo chico. Distintos de mamá y papá: ella con pelo negro corto enrulado y vestido celeste; él con pelo negro, anteojos y camisa mostaza. |
|  | `quinta` | Quinta | ESCENA: Una casa de campo baja con galería, un árbol grande y una hamaca paraguaya. |
|  | `campo` | Campo | ESCENA: Una vaca amigable junto a un cerco de madera y un árbol. |
|  | `pileta` | Pileta | ESCENA: Una pileta inflable redonda con agua, un flotador y una pelota de playa. |
|  | `parque` | Parque | ESCENA: Dos árboles grandes, un banco y una pelota sobre el pasto. |
|  | `shopping` | Shopping | ESCENA: Dos bolsas de compras de colores con manijas. |
|  | `feria` | Feria | ESCENA: Un puesto de feria con toldo a rayas y cajones de frutas y verduras. |
|  | `heladeria` | Heladería | ESCENA: Un cucurucho con dos bochas de helado y una cucharita. |
|  | `bici` | Andar en bici | ESCENA: Una bicicleta infantil con canasto y un casco al lado. |
|  | `pesca` | Pesca | ESCENA: Una caña de pescar con un pez colgando y un balde. |
|  | `cocinar-juntos` | Cocinar juntos | ESCENA: Un bol con masa, una cuchara de madera, dos huevos y un delantal. |
|  | `juegos-mesa` | Juegos de mesa | ESCENA: Un tablero de juego con fichas de colores y dos dados. |
|  | `noche-pizza` | Noche de pizza | ESCENA: Una pizza entera en su caja abierta, con una porción separada. |
|  | `mascota` | Pasear a la mascota | ESCENA: Un perro chico y contento con collar y correa. |
|  | `ordenar-casa` | Ordenar la casa | ESCENA: Una escoba, una pala y un canasto con juguetes ordenados. |

### Ocasionales (39 actividades, 42 imágenes)

| | id (nombre del archivo) | Etiqueta | Mensaje para Gemini |
|---|---|---|---|
| ✅  | `cumple` | Cumpleaños | ESCENA: Una torta de cumpleaños con velitas y dos globos. |
|  | `doctor` | Doctor | ESCENA: Un estetoscopio junto a un maletín de médico. |
|  | `dentista` | Dentista | ESCENA: Una muela con carita sonriente, un cepillo de dientes y un espejito dental. |
|  | `sin-clases` | No hay clases | ESCENA: Una mochila escolar colgada de un perchero, con un sol sonriente al lado. |
|  | `feriado` | Feriado | ESCENA: Un calendario mensual de pared con espiral, encabezado amarillo liso y grilla de cuadraditos blancos vacíos, uno marcado con una estrella grande. Sin números ni letras. |
| 👦 | `amigos-nino` | Jugar con amigos | ESCENA: EL NENE jugando con una pelota junto a otro chico de su edad, los dos sonriendo. |
| 👧 | `amigos-nina` | Jugar con amigos | ESCENA: LA NENA jugando con una pelota junto a otro chico de su edad, los dos sonriendo. |
|  | `visita` | Viene visita | ESCENA: Una puerta de casa entreabierta con un felpudo y un timbre. |
|  | `excursion` | Excursión | ESCENA: Una mochila con una cantimplora, un gorro y una brújula. |
|  | `cine` | Cine | ESCENA: Un balde de pochoclo, dos entradas y una claqueta de cine. |
|  | `viaje` | Viaje | ESCENA: Una valija con calcomanías de estrella y sol, sin texto, y un avioncito volando arriba. |
|  | `super` | Súper | ESCENA: Un carrito de supermercado con frutas, pan y una caja de leche. |
| ✅ 👦 | `vacuna-nino` | Vacuna | ESCENA: EL NENE de pie, de cuerpo entero, sonriendo y mostrando una curita de colores en el brazo. |
| ✅ 👧 | `vacuna-nina` | Vacuna | ESCENA: LA NENA de pie, de cuerpo entero, sonriendo y mostrando una curita de colores en el brazo. |
|  | `oculista` | Oculista | ESCENA: Un par de anteojos infantiles junto a un cartel de examen de vista con figuras simples en vez de letras. |
|  | `analisis` | Análisis | ESCENA: Dos tubos de ensayo en una gradilla y una curita. |
|  | `peluqueria` | Peluquería | ESCENA: Una tijera de peluquería, un peine y un espejo de mano. |
|  | `veterinario` | Veterinario | ESCENA: Un gato y un perro chicos junto a un maletín con una huella de pata. |
|  | `acto` | Acto escolar | ESCENA: Un escenario chico con telón abierto, un micrófono de pie y estrellas. |
|  | `examen` | Examen | ESCENA: Una hoja con renglones sobre una tabla con clip, un lápiz y una estrella. |
|  | `torneo` | Torneo o partido | ESCENA: Un trofeo dorado con una medalla colgando. |
|  | `festival` | Festival o presentación | ESCENA: Un escenario chico con telón, luces y estrellas. |
| 👦 | `disfraz-nino` | Día de disfraz | ESCENA: EL NENE con disfraz de dragón verde con capucha, sonriendo. |
| 👧 | `disfraz-nina` | Día de disfraz | ESCENA: LA NENA con disfraz de dragón verde con capucha, sonriendo. |
|  | `pijamada` | Pijamada | ESCENA: Dos bolsas de dormir con almohadas, una linterna y una luna. |
|  | `campamento` | Campamento | ESCENA: Una carpa con una fogata chica y dos árboles. |
|  | `vacaciones` | Vacaciones | ESCENA: Una valija abierta con un sombrero, anteojos de sol y ojotas. |
|  | `playa` | Playa | ESCENA: Un balde con pala, un castillo de arena y una sombrilla. |
|  | `zoo` | Zoológico | ESCENA: Un león, una jirafa y un elefante amigables, juntos. |
|  | `museo` | Museo | ESCENA: Un edificio con columnas y escalinata, y un esqueleto de dinosaurio chico al lado. |
|  | `obra` | Obra de teatro | ESCENA: Un escenario con telón rojo abierto y dos títeres. |
|  | `circo` | Circo | ESCENA: Una carpa de circo a rayas con una estrella en la punta. |
|  | `parque-diversiones` | Parque de diversiones | ESCENA: Una vuelta al mundo (rueda gigante) con cabinas de colores. |
|  | `fiesta` | Fiesta | ESCENA: Globos, serpentinas, un gorrito de fiesta y una corneta. |
|  | `casamiento` | Casamiento | ESCENA: Una torta de bodas de tres pisos con flores y dos alianzas. |
|  | `navidad` | Navidad | ESCENA: Un árbol de Navidad decorado con una estrella arriba y regalos abajo. |
|  | `ano-nuevo` | Año Nuevo | ESCENA: Fuegos artificiales de colores y un reloj marcando las doce. |
|  | `reyes` | Reyes | ESCENA: Tres coronas de reyes y un par de zapatos con un regalo al lado. |
|  | `dia-nino` | Día del Niño | ESCENA: Un regalo con moño, un globo y un barrilete. |
|  | `pascua` | Pascua | ESCENA: Una canasta con huevos de Pascua decorados y un conejito. |
| 👤 | `mama-viaja` | Mamá viaja | ESCENA: Una mamá sonriente con una valija con ruedas, saludando con la mano. |
| 👤 | `papa-viaja` | Papá viaja | ESCENA: Un papá sonriente con una valija con ruedas, saludando con la mano. |

### 9. Generar por API (sin el chat)

Hace lo mismo que el chat, pero en tanda y sin tope diario: manda el texto base, las dos hojas de referencia y la escena, y guarda 2 opciones de cada una.

1. Clave: en [aistudio.google.com](https://aistudio.google.com) → *Get API key* → *Create API key*, y activá la facturación del proyecto (sin facturación, los modelos de imagen tienen un límite muy bajo).
2. Pegala en `.env.local` (nunca en el repo): `GEMINI_API_KEY=...`
3. Probá:

```bash
python3 /Users/fervega/MiniRutina/ilustraciones/generar.py vacuna futbol
```

4. Mirá `ilustraciones/nuevas/pruebas-api/hoja.png` y quedate con la mejor de cada una:

```bash
python3 /Users/fervega/MiniRutina/ilustraciones/generar.py --elegir futbol 2
```

5. Después, `publicar.py` como siempre. Para tandas: `--faltan 20` genera las próximas 20 que faltan.

Para la nena, el script le pasa la imagen del nene de la misma opción, así coinciden pose y encuadre. Con `--seco` muestra qué mandaría sin gastar.

**Estilo actual (2b).** El set completo se generó con `--estilo estilo-2b`: usa `referencias/estilo-2b/` (`base.txt`, `recordatorio.txt` y las imágenes de `referencias.txt`) en lugar del texto base de arriba. Lo más barato es el modelo nuevo en modo diferido (hasta 24 h):

```bash
GEMINI_MODELO=gemini-nano-banana-3 python3 /Users/fervega/MiniRutina/ilustraciones/generar.py futbol cumple --estilo estilo-2b --lote
```

```bash
python3 /Users/fervega/MiniRutina/ilustraciones/generar.py --estilo estilo-2b --recoger
```
