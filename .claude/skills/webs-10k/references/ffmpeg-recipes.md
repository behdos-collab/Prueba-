# Recetas de ffmpeg

Comandos exactos para cada paso del procesado. Estos parámetros son valores por defecto probados; el intervalo de fotogramas clave en concreto es la diferencia entre un scroll suave y uno a tirones.

## Disciplina de carpetas

Primero, la carpeta del proyecto: crea una carpeta con nombre para la web (el nombre de la marca funciona bien) en un sitio acordado con el usuario, con `index.html` y `assets/` dentro, y dile al usuario dónde está. Las generaciones en bruto y las copias de revisión viven FUERA de esa carpeta que se publica (por ejemplo en `review/` al lado de la carpeta del proyecto, o un nivel por encima). En `assets/` solo entran archivos procesados. Nada en la carpeta que se publica que no deba subirse, nunca.

## La codificación para scroll (la que más importa)

Recodifica el vídeo en bruto aprobado con un intervalo de fotogramas clave corto, o el scroll irá a tirones, porque el navegador solo puede saltar con precisión a fotogramas clave:

```
ffmpeg -i raw.mp4 -c:v libx264 -crf 18 -preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an assets/hero-scrub.mp4
```

- `-g 8 -keyint_min 8`: un fotograma clave cada 8 fotogramas, para que cada posición del scroll salte limpia.
- `-crf 18`: calidad visualmente limpia.
- `-movflags +faststart`: los metadatos van al principio para que la reproducción y el uso como Blob empiecen enseguida.
- `-an`: quita el audio; un vídeo de scroll nunca lo necesita.
- Apunta a unos 4 a 8 MB para un clip de 6 segundos a 1080p. Si queda muy por encima, sube `-crf` hacia 20 a 22 y vuelve a revisar la calidad.

### La bifurcación de compresión según el tipo de vídeo

Los vídeos se dividen en dos familias, y se comprimen de formas opuestas:

**El detalle cargado esconde los artefactos.** Un vídeo que llena el encuadre de detalle (partículas, tela o textura a pantalla completa) esconde los artefactos de compresión dentro del detalle, así que el crf puede apretar fuerte. El detalle cargado a pantalla completa aguanta crf 25 a 26 con un reescalado a unos 1700px de ancho (`-vf scale=1728:-2`); son puntos de partida, no objetivos. La textura a pantalla completa es el vídeo más denso de todos y puede necesitar un ancho menor o un crf todavía más alto.

**Los degradados suaves son lo contrario.** Hacen bandas en lugar de esconder (las bandas son escalones visibles en lo que debería ser una rampa de color suave). Si aprietas el crf en un clip con muchos degradados, los fotogramas tranquilos son los primeros en romperse, así que revisa en concreto los fotogramas de degradado tranquilos.

**El método es siempre el mismo:** empieza por los puntos de partida de arriba, cambia UNA variable cada vez (primero el crf, después el ancho) y mira los peores fotogramas haciendo scroll, no pausando. Artefactos que sobreviven a un fotograma congelado desaparecen en movimiento en un vídeo cargado. Ajusta el tamaño más o menos en proporción a la duración: un clip de 6 segundos quiere aproximadamente un tercio del tamaño de uno de 18. Reescala antes de sacrificar densidad de fotogramas clave, y deja idénticos todos los demás parámetros de scroll (`-preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an`).

## El recorte de cola (cuando la opinión en el control es "termínalo antes")

El arreglo de final más barato no es repetir. Cuando un plano va bien hasta que el sujeto vuelve a moverse cerca del final, corta el vídeo en bruto en el último fotograma estable. La página relaciona el scroll con el progreso, no con los segundos, así que un clip más corto no cuesta nada en ningún otro sitio. Extrae fotogramas candidatos alrededor del segundo objetivo, elige el que mejor reposa (márgenes, cara, composición), y recorta y codifica para scroll en una sola pasada:

```
ffmpeg -i raw.mp4 -t 4.3 -c:v libx264 -crf 18 -preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an assets/hero-scrub.mp4
```

Vuelve a sacar el póster y el fotograma final después, y vuelve a verificar el nuevo final con la cabecera simulada encima, porque el fotograma recortado es ahora la composición en reposo de la página. Recurre a una repetición a precio completo solo cuando no existe ningún fotograma estable.

## La comprobación del final en reposo (objetiva, un comando)

Que el final de verdad quede en reposo no tiene por qué ser una cuestión de opinión. Mide el movimiento por fotograma: compara cada fotograma con el anterior y lee el brillo medio de la diferencia, que es una curva de movimiento:

```
ffmpeg -i raw.mp4 -vf "tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null -
```

Cada fotograma imprime una línea `YAVG`; cuanto más alta, más ha cambiado desde el anterior. Lee la cola de la curva: una llegada sube y vuelve a bajar cerca de su nivel inicial; una deriva se queda alta hasta el final. Un comando sustituye al ojo, y decide si hace falta el recorte de cola de arriba.

## Póster (primer fotograma) y fotograma final

```
ffmpeg -i assets/hero-scrub.mp4 -frames:v 1 -q:v 2 assets/hero-poster.jpg
ffmpeg -sseof -0.1 -i assets/hero-scrub.mp4 -update 1 -frames:v 1 -q:v 2 assets/hero-ending.jpg
```

El fotograma final es una pieza de diseño gratis y perfectamente de marca. Reutilízalo en una sección de abajo.

## Extracción de fotogramas para revisar (antes del control del vídeo)

Saca los fotogramas de inicio, mitad y final del vídeo EN BRUTO y míralos tú: anatomía, transiciones, si el final de verdad reposa. Para un clip de 6 segundos:

```
ffmpeg -ss 0 -i raw.mp4 -frames:v 1 -q:v 2 review/frame-start.jpg
ffmpeg -ss 3 -i raw.mp4 -frames:v 1 -q:v 2 review/frame-mid.jpg
ffmpeg -sseof -0.1 -i raw.mp4 -update 1 -frames:v 1 -q:v 2 review/frame-end.jpg
```

## El fotograma para encadenar (calidad completa, nunca calidad de revisión)

El fotograma que pasa a ser el `start_image` del siguiente segmento tiene que ser un PNG a calidad completa. Los jpg `-q:v 2` de arriba son solo para tus ojos; encadenar a partir de uno mete compresión en todos los segmentos siguientes:

```
ffmpeg -sseof -0.1 -i seg.mp4 -update 1 -frames:v 1 -q:v 1 final.png
```

Este PNG es el que subes con `media_upload` y `media_confirm` (el puente está explicado en `prompt-laws.md`), y el id confirmado pasa a ser el `start_image` del siguiente segmento.

## Unión de segmentos (recorridos encadenados del Nivel 2)

**Preferido: une los brutos y codifica exactamente una vez.** Mete los segmentos EN BRUTO en un único filtro y aplica la codificación para scroll una sola vez al resultado unido. Una sola codificación significa que las uniones no pueden desencajar, porque no hay nada que encajar:

```
ffmpeg -i seg1-raw.mp4 -i seg2-raw.mp4 -i seg3-raw.mp4 -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 25 -preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an assets/hero-scrub.mp4
```

Ajusta `-crf` según la bifurcación de compresión de arriba: 18 como punto de partida normal, valores más duros (más un reescalado) para vídeo cargado de partículas o texturas, más suaves para vídeo con muchos degradados. El `-crf 25` del ejemplo es el valor para vídeo cargado.

**Alternativa cuando no hay brutos:** codifica cada segmento con parámetros IDÉNTICOS (la codificación para scroll de arriba: mismo códec, resolución, fotogramas por segundo, formato de píxel, `-g 8`), y después únelos sin pérdida con el demuxer concat:

`concat-list.txt`:
```
file 'seg1-scrub.mp4'
file 'seg2-scrub.mp4'
file 'seg3-scrub.mp4'
```

```
ffmpeg -f concat -safe 0 -i concat-list.txt -c copy assets/hero-scrub.mp4
```

Si una unión con el demuxer da fallos al reproducir, los parámetros de los segmentos no eran de verdad idénticos: vuelve a codificar cada segmento desde su bruto con exactamente el mismo comando y vuelve a unir. No tapes una unión con fallos recodificando el archivo unido a menor calidad. Y si todavía tienes los brutos, usa la vía de una sola codificación; hace imposible todo este fallo.

## El rescate con fundido (cuando se nota una unión encadenada)

Cuando una cadena ya generada muestra un corte visible en una unión aunque el movimiento continúe (normalmente, textura reimaginada en la costura; la ley de la costura está en `prompt-laws.md`), sustituye la unión directa por un fundido corto en cada unión con `xfade`. Un cuarto de segundo es el punto de partida probado. Un visitante haciendo scroll lo lee como que la superficie cambia, no como un corte.

El offset es la duración de la primera entrada menos la duración del fundido. Dos segmentos de 6 segundos con un fundido de 0.25 segundos:

```
ffmpeg -i seg1-raw.mp4 -i seg2-raw.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.25:offset=5.75[v]" -map "[v]" -c:v libx264 -crf 18 -preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an assets/hero-scrub.mp4
```

Para tres segmentos, encadena los xfade. Cada offset posterior es la duración unida hasta ese momento menos el fundido (6 + 6 - 0.25 - 0.25 = 11.5):

```
ffmpeg -i seg1-raw.mp4 -i seg2-raw.mp4 -i seg3-raw.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.25:offset=5.75[a];[a][2:v]xfade=transition=fade:duration=0.25:offset=11.5[v]" -map "[v]" -c:v libx264 -crf 18 -preset slow -g 8 -keyint_min 8 -pix_fmt yuv420p -movflags +faststart -an assets/hero-scrub.mp4
```

Ajusta `-crf` y cualquier reescalado según la bifurcación de compresión de arriba. Sigue siendo una sola codificación, así que las uniones no pueden desencajar. Cada fundido recorta el total en su duración; la página no lo nota, porque todo funciona con progreso, no con segundos. Verifícalo haciendo scroll adelante y atrás sobre cada unión, no viéndolo a velocidad normal. Una web con scroll se lee a velocidad de scroll, y ahí es donde una costura se nota o desaparece.

## Tamaño de las imágenes para web

Reescala las imágenes de apoyo a unos 1920px de ancho con UNA pasada de compresión limpia. Muchos servidores recomprimen las imágenes por su cuenta, así que sube grande y limpio y deja que la pasada del servidor sea el único paso con pérdida (los vídeos pasan por los servidores sin tocarse):

```
ffmpeg -i raw-still.png -vf scale=1920:-2 -q:v 2 assets/section-name.jpg
```

`-q:v 2` es una calidad JPEG casi transparente. `-2` mantiene la altura par, que algunos codificadores exigen. Las capturas de pantalla y otras imágenes de interfaz con bordes nítidos se quedan en PNG o WebP sin pérdida; la pasada JPEG es para imágenes fotográficas.

## Verifica después de cada codificación

Reproduce o extrae fotogramas del resultado antes de usarlo. Un fallo silencioso de codificación detectado ahora es gratis; detectado después de publicar, es volver a publicar.
