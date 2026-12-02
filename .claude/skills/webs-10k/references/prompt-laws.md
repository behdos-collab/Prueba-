# Las leyes del vídeo de cabecera y cómo construir los prompts

Diseña cada plano con estas leyes ANTES de generar. Predicen qué conceptos salen bien a la primera y cuáles queman créditos. Cada una salió de una construcción real que funcionó gracias a ella o falló por no tenerla.

Los prompts para el generador pueden escribirse en inglés, que es lo que mejor entienden los modelos. Al usuario se le describen siempre en español.

## Las doce leyes

1. **El movimiento coincide con el scroll.** Bajar con el scroll tiene que sentirse como bajar, abrirse o llegar: un vertido, un descenso, un despiece, una aproximación. Pregúntate de cada concepto: "cuando el visitante baja, ¿este movimiento se siente como bajar?". Un sujeto que sube volando mientras el visitante baja lucha contra la página y siempre pierde.

2. **Un sujeto, un movimiento continuo, sin cortes.** Un único sujeto recorre un único viaje. No le pidas al vídeo con IA que convierta una cosa en otra distinta: las transformaciones entre dos sujetos son el plano más difícil del vídeo con IA y queman dinero. Si el usuario insiste en una, esconde el cambio dentro de un destello o una nube, mantén una trayectoria sin cortes (mismo rumbo, misma posición, misma velocidad a los dos lados del cambio) y cuenta con repeticiones.

3. **Fija el camino, libera el cuerpo.** La trayectoria es rígida, pero el sujeto sobre ella tiene que seguir vivo: movimiento natural, ondulación, pequeños ajustes. La escena también necesita vida: vapor que flota, nubes que pasan, luz que cambia. Nunca estabilices un plano congelando al sujeto. Un sujeto congelado en un camino limpio se lee como vídeo muerto.

4. **Planifica primero el final.** El último fotograma es donde la página se queda en reposo, así que escríbelo en el prompt de forma explícita como una llegada compuesta y satisfactoria: la taza asentada sobre la barra, el producto montado, el destino alcanzado. Un final torpe hace una web torpe. Si el final es un escaparate de producto, compónlo con margen generoso arriba y abajo de todo el producto: la cabecera de la web queda encima de la parte superior del encuadre, y el recorte de tipo cover se come los bordes en pantallas más anchas o más bajas. Un producto con la parte de arriba cortada parece un accidente; apretado contra la navegación parece recargado. La alternativa que esquiva el problema del todo: un final de textura a sangre sin nada que recortar es seguro para el texto en cualquier pantalla. Verifícalo mirando el fotograma final con la cabecera simulada encima, en una ventana ancha y en una baja, antes de aprobarlo.

5. **Elige sujetos que perdonan.** Líquidos, niebla, vapor, luz, tela y siluetas lejanas se renderizan de maravilla. Cualquier cosa cuya anatomía exacta todo el mundo conoce de cerca (mandos, teclados, manos, animales conocidos en detalle) enseña sus errores al instante. Mantén el detalle arriesgado lejos, simple y en movimiento.

6. **Prefiere un eje de movimiento vertical.** Un viaje recto de arriba abajo coincide uno a uno con el eje del scroll, así que la revelación se mueve con la página en las dos direcciones. No es obligatorio, pero cuando dos conceptos están igualados, quédate con el vertical.

7. **Compón para la maquetación.** Decide durante el diseño del concepto dónde está la acción en el encuadre y deja espacio vacío intencionado para los textos y la historia de la página. El carril de la acción queda libre; las palabras lo flanquean.

8. **Vende los cruces de frontera.** Cuando la cámara atraviesa una superficie (entra en el agua, pasa por niebla, atraviesa un cristal), escribe en el prompt el momento físico de la lente: una salpicadura, gotas en la lente, un instante de desenfoque. Un paso limpio por una frontera parece falso; el desorden es el realismo.

9. **Si la cabecera muestra un producto, ponle marca o encuádralo cerca.** Un objeto genérico sin marca a distancia parece un relleno. O aplicas la marca con edición de imagen antes de animar, o escribes el final para que acabe lo bastante cerca como para que el diseño del objeto lo sostenga.

10. **El texto sobre vídeo se gana su legibilidad.** Un vídeo en movimiento detrás del texto es un fondo que no controlas fotograma a fotograma. Así que cada banda de texto lleva un sistema de legibilidad: un velo local (un degradado oscuro suave detrás de las palabras) que se oscurece solo mientras esa banda está activa, una sombra de texto de verdad y una comprobación de contraste contra el PEOR fotograma de esa banda, nunca contra la media. Coloca cada banda en la zona más tranquila de sus fotogramas. Si una línea no se lee de un vistazo en el momento más cargado de su banda, falla. El sistema que funciona, con código y la auditoría, está en `scrub-pipeline.md`.

11. **Marca el ritmo del texto en distancia de scroll, no en segundos.** Una web con scroll se lee a golpes, no se reproduce a 24 fotogramas por segundo. Da a cada texto una meseta larga totalmente visible (la mayor parte de su banda, suficiente para aguantar varios golpes normales de scroll) con rampas suavizadas cortas en los bordes, para que nadie vea un texto aparecer y desaparecer entre dos golpes y nadie tenga que pararse en seco para leer una línea. Prueba el mapa de momentos haciendo scroll a golpes como un visitante real, no arrastrando despacio. Los números exactos y la prueba de los golpes de scroll están en `scrub-pipeline.md`.

12. **Las protecciones fijas:** escribe "no text, no logos, no lettering anywhere" en cada prompt de imagen y de vídeo. Rechaza las sugerencias de presets del generador cuando tienes un plano diseñado. Y nunca construyas la web alrededor de un vídeo que el usuario no ha aprobado: preparar el esqueleto en silencio mientras se renderiza está bien, pero no se enseña ni se termina nada hasta que el vídeo pase su control.

## Cómo construir los prompts

### Plantilla del fotograma inicial (imagen, 16:9, 2k, unos 2 créditos)

Compón la imagen como el primer fotograma del movimiento: el sujeto colocado para que el viaje pueda empezar.

```
[SUBJECT] at [POSITION IN FRAME], composed as the first moment of a motion
that will [ONE-SENTENCE JOURNEY]. [LIGHTING: source, direction, mood].
[PALETTE: the three to five brand colors described as materials and light,
not hex codes]. [ATMOSPHERE: the ambient life the scene carries]. Intentional
negative space at [WHERE THE CAPTIONS WILL LIVE]. Cinematic, photorealistic,
16:9. No text, no logos, no lettering anywhere.
```

(Traducción de los huecos: SUBJECT = el sujeto; POSITION IN FRAME = su posición en el encuadre; ONE-SENTENCE JOURNEY = el viaje en una frase; LIGHTING = fuente, dirección y ambiente de la luz; PALETTE = los colores de la marca descritos como materiales y luz, no como códigos hex; ATMOSPHERE = la vida ambiental de la escena; WHERE THE CAPTIONS WILL LIVE = dónde vivirán los textos.)

**La trampa de cómo pedir el espacio vacío: nunca lo describas como oscuridad o vacío.** Cuando reserves sitio para los textos, describe la escena como un único mundo continuo que llena el encuadre de borde a borde, con la zona tranquila como parte de ese mundo: sombra suave, profundidad que se aleja, una superficie lisa. Pide "generous empty darkness left and right" y el modelo pinta paneles laterales negros literales, lo que cuesta una repetición. Describirlo de borde a borde sale bien a la primera.

La misma trampa tiene un caso de simetría. Cuando la composición necesita un sujeto centrado, "centered" no basta. Di que el sujeto divide el encuadre por la mitad, justo en el centro, a la misma distancia del borde izquierdo que del derecho. Describe las dos mitades con un tratamiento idéntico y prohíbe explícitamente objetos, piezas de máquinas y brillos fuertes a cualquiera de los lados. Una construcción real necesitó tres intentos hasta que esta forma de decirlo funcionó.

Si el usuario aporta una foto real del producto, esa foto puede ser el fotograma inicial. Revisa antes su resolución y su composición, y confirma que el espacio vacío funciona para la maquetación.

Cuando el sujeto es una persona real (el dueño, el chef, el artesano), su foto entra como imagen de referencia en lugar de fotograma inicial: genera el fotograma inicial con un modelo que acepte referencias de personaje, repite en el prompt sus rasgos reconocibles (pelo, gafas, ropa) y revisa el parecido igual que revisas las marcas registradas. El parecido es un detalle de coherencia de marca; una cara que casi se parece hace fallar toda la web. Y una regla firme antes de generar cualquier cara: usa solo una foto del propio usuario o de una persona que haya aceptado aparecer en la web. Si la foto es de otra persona, para y pregunta antes de generar.

### Plantilla del vídeo (imagen a vídeo, 1080p, 6 segundos, modo estándar, sin audio; unos 54 créditos en el modelo más caro, mucho menos en uno de precio medio)

```
One continuous shot, no cuts. [SUBJECT] [VERB OF THE JOURNEY: pours, descends,
approaches, assembles] from [START STATE] to [END STATE] along [THE EXPLICIT
TRAJECTORY: straight down the center of frame, a slow forward push, etc].
The [SUBJECT] stays alive throughout: [SMALL NATURAL MOTION: ripple, sway,
micro-adjustments]. The scene stays alive: [AMBIENT LIFE: drifting steam,
shifting light, streaking cloud]. [IF A BOUNDARY IS CROSSED: the physical
lens moment, e.g. a splash and droplets on the lens with a beat of blur].
The shot ends at rest: [THE COMPOSED FINAL FRAME, fully described: what sits
where, what the light does, why it feels arrived]. No text or lettering
anywhere.
```

(Traducción de los huecos: VERB OF THE JOURNEY = el verbo del viaje: se vierte, desciende, se acerca, se monta; START STATE / END STATE = estado inicial y final; THE EXPLICIT TRAJECTORY = la trayectoria explícita; SMALL NATURAL MOTION = el pequeño movimiento natural del sujeto; AMBIENT LIFE = la vida ambiental; IF A BOUNDARY IS CROSSED = si se cruza una frontera, el momento físico de la lente; THE COMPOSED FINAL FRAME = el fotograma final compuesto, descrito por completo.)

Genera a 1080p, no a 4K. La versión web se recodifica y se comprime de todas formas, y el 4K solo multiplica el coste.

## La receta de encadenado (Nivel 2: un recorrido de scroll de 15 a 20 segundos)

Un viaje largo hecho de segmentos de 6 segundos que se unen sin que se note:

1. Genera el segmento 1 a partir del fotograma inicial. Pásale a él solo la revisión completa y el ⛔ CONTROL DEL VÍDEO.
2. Extrae con ffmpeg el último fotograma del segmento aprobado como PNG a calidad completa (el comando exacto está en `ffmpeg-recipes.md`; los jpg de revisión no valen para encadenar).
3. Sube ese PNG a Higgsfield. Este es el puente de un archivo local a un `start_image`, y tiene tres pasos: llama a `media_upload`, que devuelve una URL PUT prefirmada (una dirección de subida temporal). Después haz un PUT de los bytes del PNG a esa URL, por ejemplo `curl -X PUT --upload-file final.png "<url-prefirmada>"`. Después llama a `media_confirm` para registrar la subida. El id del archivo confirmado es lo que pasas como `start_image` en la llamada de imagen a vídeo del siguiente segmento. (Si la vía elegida en la Fase 1 es otro generador, usa su forma equivalente de subir una imagen inicial.)
4. Escribe el prompt del siguiente segmento para que el movimiento CONTINÚE: mismo rumbo, misma velocidad, misma luz, retomando exactamente donde se quedó el segmento anterior. La unión solo es invisible si el vector de movimiento nunca se rompe. Un caso especial que sale a menudo: cuando un segmento termina en un fotograma casi vacío o casi negro (por ejemplo, un único punto de luz), el prompt del siguiente segmento tiene que describir explícitamente lo que crece a partir de ese fotograma. Haz eso y la unión desaparece.
5. Pasa el control de cada segmento por separado. Un segmento rechazado es una repetición barata, no rehacer todo el viaje.
6. Une los segmentos aprobados en un solo archivo con la unión de una sola codificación de `ffmpeg-recipes.md`: mete los segmentos EN BRUTO en un único filtro y codifica exactamente una vez con los ajustes para scroll. Una sola codificación significa que las uniones no pueden desencajar. La alternativa, cuando no hay archivos en bruto, es codificar cada segmento con ajustes IDÉNTICOS y unirlos con el demuxer concat; los parámetros idénticos son lo que mantiene invisibles las uniones por esa vía, y los parámetros distintos dan fallos en cada unión.
7. El archivo unido es el único vídeo con scroll que usa la página. La página nunca sabe que eran segmentos.

Solo el último segmento necesita el final compuesto en reposo (ley 4). Los segmentos intermedios deben terminar a mitad de movimiento para que el siguiente lo continúe.

**La ley de la costura: la identidad de la textura no se hereda.** Cada generación vuelve a imaginar la textura fina a partir de su fotograma inicial. La posición se mantiene; el tejido, el grano o la piel exactos no. Así que una unión de reposo a reposo sobre una textura muy concreta se ve como un corte aunque el vector de movimiento sea perfecto. Planifica cada costura en el guion para que caiga dentro del movimiento, o dentro de un momento que justifique renovar la textura: un barrido por delante de la lente, un instante de desenfoque, un momento de oscuridad, un cambio de luz. Nunca juntes dos estados de reposo sobre una textura concreta. Si una cadena ya está generada y aun así se ve una costura, el rescate es la unión con fundido de `ffmpeg-recipes.md`.

**Qué mundos encadenan bien:** los mundos abstractos (luz pura, partículas, atmósfera) son los campeones de fiabilidad al encadenar. Sin anatomía que un prompt de continuación pueda estropear, una cadena de tres segmentos puede salir bien a la primera en todos. Cuando un concepto de Nivel 2 está en duda, esto es un buen motivo para ir a lo abstracto.

## Rechazar los presets

A veces el generador relaciona tu prompt con un preset de la casa y te lo ofrece en lugar de generar tu plano. Recházalo y vuelve a intentarlo con tu prompt literal. Tu plano diseñado cumple las leyes y está compuesto para tu maquetación; un preset no hace ninguna de las dos cosas.

## Consultar los costes antes

Antes de CUALQUIER generación, consulta el precio exacto de la llamada exacta que planeas con `get_cost: true`. Es gratis. Dile al usuario cada precio con palabras sencillas antes de gastarlo: el precio del fotograma inicial antes del fotograma ("La imagen inicial cuesta unos 2 créditos, la genero ya"), y después el menú de modelos de vídeo con precios reales cuando el fotograma esté aprobado, antes de gastar ningún crédito de vídeo. Primero el paso barato, después la gran decisión, todos los números reales.

**El modelo de vídeo es una elección real, y la toma el usuario.** El conector ofrece varios modelos de vídeo, y la diferencia de precio con los mismos parámetros (misma duración, misma resolución, mismo modo) se ha medido en torno a cinco a uno entre el modelo más caro y uno de precio medio. Los dos extremos son de primer nivel a día de hoy: las clasificaciones independientes ponen el modelo por defecto probado arriba del todo en calidad general y fidelidad al prompt, y la alternativa de precio medio entre los mejores en física y movimiento cinematográfico. Así que consulta el precio del MISMO plano planeado en los dos o tres mejores modelos de vídeo. Descubre la oferta actual con el catálogo de modelos del conector; `get_cost` es gratis en todos. Después presenta las cifras reales con la comparación honesta: el modelo por defecto probado es con el que se ajustaron estas leyes y da el techo más alto; el de precio medio es legítimo y convierte un saldo pequeño o de prueba de un plano en muchos, lo que hace que el control del vídeo pase de dar miedo a ser una decisión creativa normal. Su dinero, su elección, tomada antes de gastar nada.

Con los valores por defecto probados, una imagen de cabecera cuesta unos 2 créditos y un vídeo de cabecera unos 54, que es lo más alto del rango de vídeo, y una prueba gratuita cubre más o menos una cabecera completa más una repetición, más con un modelo de vídeo más barato. Para un recorrido encadenado, consulta el precio de toda la cadena y presenta el total completo desde el principio, por segmento.
