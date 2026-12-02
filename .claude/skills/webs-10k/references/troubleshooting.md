# Solución de problemas: síntoma → causa → arreglo

Cada entrada pasó en una construcción real. Mira aquí antes de inventarte un diagnóstico. Cuando le expliques un problema al usuario, hazlo en español y en una frase sencilla.

## Generación

| Síntoma | Causa | Arreglo |
|---|---|---|
| El generador sugiere un preset en lugar de generar | Relacionó tu prompt con un estilo de la casa | Recházalo y vuelve a intentarlo con tu prompt literal; tu plano diseñado gana a un estilo de la casa |
| Aparece un logo o una marca real en la imagen generada | La IA coló una marca registrada | Arréglalo con una edición de imagen barata antes de animar; nunca animes un fotograma con una marca registrada |
| La transformación "parece dos vídeos distintos" | La trayectoria se rompió en el cambio | Un vector sin cortes durante la transición (mismo rumbo, posición y velocidad), o mejor, elige un concepto de un solo sujeto |
| El sujeto parece congelado o sin vida | El prompt lo estabilizó de más para proteger el camino | Fija el camino, libera el cuerpo: trayectoria rígida pero pide movimiento natural en el sujeto y vida ambiental en la escena |
| Un cruce de frontera (entrar en el agua, atravesar un cristal) parece falso | El paso fue demasiado limpio | Escribe en el prompt el momento físico de la lente: salpicadura, gotas en la lente, un instante de desenfoque |
| El producto de la cabecera parece un relleno | Objeto genérico sin marca a distancia | Aplica la marca con edición de imagen antes de animar, o escribe el final para que acabe lo bastante cerca como para que el diseño lo sostenga |
| Tres vídeos fallidos con un mismo concepto | Problema de concepto, no de prompt | Deja de retocar el prompt y cambia de concepto; las leyes predicen qué conceptos salen a la primera |
| El plano es bueno pero el final no reposa (el sujeto vuelve a moverse cerca del final) | El modelo se pasó de la llegada compuesta y siguió animando | No repitas primero. Recorta el bruto en el último fotograma estable y codifica para scroll en una pasada (receta en `ffmpeg-recipes.md`); la página funciona con progreso, no con segundos, así que un clip más corto no cuesta nada |
| El recorrido encadenado da fallos en una unión de segmentos | Los parámetros de codificación no eran idénticos, o el vector de movimiento se rompió entre segmentos | Recodifica cada segmento con exactamente el mismo comando de scroll y vuelve a unir; si el propio movimiento salta, el prompt del siguiente segmento no continuó el rumbo y la velocidad del anterior |
| Un corte visible donde se juntan dos segmentos encadenados, aunque el movimiento continúa | Cada generación reimagina la textura fina desde su fotograma inicial, así que una unión de reposo a reposo sobre textura concreta (tejido, grano, piel) se ve como un corte | La próxima vez, planifica cada costura dentro del movimiento o de un momento de renovación de textura (la ley de la costura en `prompt-laws.md`); para la cadena que ya tienes, usa la unión con fundido de `ffmpeg-recipes.md` |
| Un trabajo vuelve marcado como nsfw en un plano abstracto inocente | El filtro de seguridad malinterpretó lenguaje sensorial abstracto (formas brillantes, líquido que fluye alrededor de una forma) | Comprueba primero el saldo: los trabajos marcados no se cobran. Después repite con el mismo fotograma inicial y el prompt reescrito con palabras sencillas de fotografía comercial de producto: nombra el producto pronto, describe objetos y no sensaciones, mantén el mismo diseño de plano |

## La cabecera con scroll

| Síntoma | Causa | Arreglo |
|---|---|---|
| El scroll no mueve el vídeo en la web en vivo pero sí en local | El servidor no tiene soporte de descargas parciales (Range), así que los saltos se quedan en cero | Descarga el vídeo como Blob y reproduce la URL del objeto (ver `scrub-pipeline.md`); funciona en todas partes |
| El scroll va a tirones al principio y al final de la cabecera, peor en Chrome | Saltos sin controlar que se acumulan más escrituras en el DOM en cada fotograma | Control de saltos y escrituras solo cuando cambian (ver `scrub-pipeline.md`) |
| Sigue a tirones después de controlar saltos y escrituras | El intervalo de fotogramas clave del vídeo es demasiado largo | Recodifica con `-g 8 -keyint_min 8` (ver `ffmpeg-recipes.md`) |
| El vídeo se congela para siempre a mitad del scroll | La marca de salto ocupado se bloqueó (un salto dio error y nunca lanzó `seeked`) | Reinicia la marca y borra el objetivo pendiente en el manejador `error` del vídeo; el patrón a prueba de bloqueos está en `scrub-pipeline.md` |
| Los móviles descargan el vídeo o el póster que nunca muestran | Póster puesto en el HTML, o la carga del vídeo fuera del control de cabecera fija | Pon el póster con JavaScript dentro de la misma ruta controlada que carga el vídeo |
| La cabecera fija aparece en el ordenador, o el vídeo carga en móviles | Las cinco condiciones no coinciden entre CSS y JS | Haz que las cinco media queries coincidan EXACTAMENTE en los dos (ver `scrub-pipeline.md`) |
| La página se rompe cuando el vídeo no carga | No hay ruta de error | Oculta el vídeo muerto sobre el fondo del póster en `error`; la página tiene que estar completa sin el vídeo |
| Las capturas de la web muestran el póster o un escenario vacío donde debería estar el vídeo, pero la web funciona en un navegador real | La capa de compositor promocionada del vídeo no aparece en las capturas de navegadores integrados | Verifica el comportamiento a través del DOM en lugar de los píxeles: comprueba las variables `--k` de las bandas, las opacidades y transforms de las palabras y `currentTime` en varias posiciones de scroll, o míralo en una ventana de navegador real. Una captura vacía de una capa promocionada no es una web rota |
| La página parece totalmente muerta en la vista previa: el póster nunca aparece, todas las bandas de texto a opacidad 0, el vídeo nunca salta, y el panel dice que está oculto | Un panel de vista previa oculto o no mostrado deja de componer, así que `requestAnimationFrame` nunca se dispara. Todo en la cabecera depende de ese bucle, así que el DOM también se congela. El consejo de la fila de arriba no sirve aquí, porque el propio DOM está congelado | Deja de usar el panel y controla el Chrome instalado en el equipo en modo headless; la receta completa está justo debajo de esta tabla |
| La cabecera se queda vacía (sin póster, sin textos) al girar el dispositivo o cambiar el tamaño de la ventana | JS decidió fija o scroll una sola vez al cargar mientras las condiciones CSS seguían vivas | Activa y desactiva el scroll desde listeners de cambio en las cinco condiciones; el patrón está en `scrub-pipeline.md` |
| Al hacer doble clic en `index.html` se ve la cabecera fija y el vídeo nunca carga | Los navegadores bloquean `fetch` en las URL file://, así que el cargador de Blob recurre a la alternativa a propósito | Ese estado es la alternativa diseñada y tiene que verse completo. Para la vista previa completa con scroll, sirve la carpeta con un comando de una línea (`npx http-server`, `python -m http.server`) y abre localhost; el servidor en vivo sirve el scroll con normalidad |

### La receta de Chrome headless (cuando el panel de vista previa está muerto)

Cuando el propio panel de vista previa está oculto o roto, verifica con el Chrome instalado en el equipo, controlado en modo headless (sin ventana) por el protocolo DevTools (el canal de control remoto que trae todo Chrome). No necesita instalar nada ni paquetes:

1. Lanza Chrome con `--headless=new --disable-gpu --remote-debugging-port=9222 --user-data-dir=<una carpeta temporal> --hide-scrollbars`.
2. Desde Node (la versión 22 y posteriores traen un WebSocket global, así que no hace falta ninguna dependencia): haz GET a `http://127.0.0.1:9222/json/list`, coge el `webSocketDebuggerUrl` del objetivo y conéctate.
3. Por ese socket, controla la página con comandos del protocolo: `Page.navigate`, `Page.captureScreenshot`, `Runtime.evaluate`, `Emulation.setDeviceMetricsOverride`, `Emulation.setTouchEmulationEnabled`, `Emulation.setEmulatedMedia`, `Network.setBlockedURLs` e `Input.dispatchMouseEvent`.

Un detalle: `Emulation.setTouchEmulationEnabled` rechaza un `maxTouchPoints` de 0. Envía siempre 5 y controla el comportamiento con el valor `enabled`.

Además de para rescates, esta vía hace posibles las comprobaciones de autoprueba de verdad (emulación táctil real, cambios de media en vivo, bloqueo de URL, pulsaciones reales de ratón); están en la lista de `scrub-pipeline.md`.

## La página

| Síntoma | Causa | Arreglo |
|---|---|---|
| Una animación de entrada nunca se reproduce, el elemento simplemente aparece | Una regla posterior ganó en la cascada al estado inicial de la animación | Prefija los estados inicial y final con la clase del contenedor (`.card .part`, `.card.in .part`) y demuestra que cada entrada se reproduce |
| Los hover del 2.º y 3.er elemento de una cuadrícula escalonada responden tarde incluso después de terminar la entrada | La regla de limpieza que pone a cero el `transition-delay` escalonado tiene menos especificidad que las reglas nth-child que retira (`:nth-child` cuenta como una clase), así que nunca se aplica | Haz que el selector de limpieza iguale o supere a las reglas de retraso (repite el nth-child) o pon `!important` en el retraso `0s`, y demuéstralo pasando el ratón por los hermanos posteriores |
| Un estilo controlado por el scroll deja de responder después de su entrada | `animation-fill-mode: forwards` lo anula para siempre | Animación de entrada en el padre, estilo dinámico en un hijo |
| Una animación de fondo en bucle parpadea o salta al empezar | Retraso positivo | Retrasos negativos (como `-1.2s`) para que cada bucle esté a mitad de ciclo en el primer pintado |
| Se cortan los rabos de las letras (g, y, p) | Texto con máscara o recorte sin margen | Padding en em con márgenes negativos iguales en la máscara (ver `scrub-pipeline.md`) |
| La página se puede arrastrar o desplazar hacia los lados | Solo `overflow-x: hidden`, o una decoración que sobresale del borde | `overflow-x: clip` en `html` Y en `body`, con `hidden` primero como alternativa |
| Los hover empiezan a saltar después de que se ejecute un script | JavaScript sobrescribió `el.style.transition` | Activa una clase que declare la transición combinada completa |
| Un elemento en móvil queda fuera de la pantalla con el movimiento reducido activado | Un `transform: none !important` general borró su transform de posición | Vuelve a aplicar los transforms de posición por punto de ruptura dentro del bloque de movimiento reducido |
| Una marquesina muestra un hueco en el punto del bucle | La pista es más corta que la pantalla más ancha admitida | Duplica elementos hasta que cada pista supere unos 2560px |
| Las animaciones siguen funcionando con la pestaña oculta o la sección fuera de pantalla | Bucles sin control | Limita las reglas de animación a una clase que active un IntersectionObserver; en `visibilitychange` activa una clase en body con `body.paused *, body.paused *::before, body.paused *::after { animation-play-state: paused !important }`; los bucles rAF descansan al converger |
| Una pausa escrita en un contenedor nunca pausa las animaciones de dentro | `animation-play-state` no es una propiedad heredada, así que un valor en un padre (o `inherit` en una regla anidada) nunca llega a los elementos anidados ni a los pseudoelementos | El patrón de la clase en body de arriba; llega directamente a cada elemento y pseudoelemento |

## Publicación

| Síntoma | Causa | Arreglo |
|---|---|---|
| La web en vivo muestra una lista de directorios o un 404 | El zip contiene la carpeta del proyecto, no su contenido | Vuelve a comprimir con `index.html` en el nivel superior del zip |
| Las imágenes se ven blandas en la web en vivo pero nítidas en local | El servidor reescala y recomprime las imágenes | Sube más grande y limpio (unos 1920px de ancho, una pasada de alta calidad) para que la pasada del servidor sea el único paso con pérdida |
| Las vistas previas de enlaces no muestran imagen o muestran una URL equivocada | Las etiquetas og siguen con el marcador | Actualiza `og:image` y `og:url` con la URL absoluta en vivo en el comentario `<!-- DEPLOY STEP -->`, vuelve a comprimir y a publicar |
| La web en vivo sigue mostrando la versión anterior después de volver a publicar | Caché | Fuerza la recarga, o compruébalo con un texto que sepas que ha cambiado |
| Aparecen vídeos en bruto o archivos de revisión en la web en vivo | Estaban dentro de la carpeta que se publica al comprimir | Guarda los brutos y las copias de revisión FUERA de la carpeta que se publica, siempre |
| Los caracteres especiales se convierten en símbolos raros después de un buscar y reemplazar por script (las tildes, la ñ, ¿, ¡, flechas y ordinales se estropean) | Un comando de terminal leyó el archivo UTF-8 con la codificación equivocada y escribió el daño de vuelta | Nunca modifiques archivos de la web con lectura y escritura simples de terminal: usa la herramienta de edición para el cambio de og y cualquier cambio de texto, o lee y escribe con UTF-8 explícito. Recuperación si ya ha pasado: lee el archivo dañado como UTF-8, codifica ese texto a bytes Windows-1252, decodifica esos bytes como UTF-8, guarda como UTF-8, verifica los caracteres y vuelve a publicar |

## Configuración

| Síntoma | Causa | Arreglo |
|---|---|---|
| La web se ve congelada o rota en el panel de vista previa lateral de la app | El panel integrado tiene problemas con las webs de vídeo con scroll | Abre el enlace de localhost en un navegador de verdad; esa es la vista previa real |
| Faltan las herramientas de Higgsfield justo después de conectar | Un conector recién añadido a veces solo se carga al siguiente arranque de la app | Cierra Claude Code del todo, vuelve a abrirlo, entra en el mismo chat y verifica otra vez |
| El conector de Higgsfield dice que necesita autenticación | El inicio de sesión no se completó al añadirlo | Termínalo en el panel de conectores: el navegador se abre en Higgsfield para autorizar una vez, y vuelve a verificar con una consulta de saldo |
| Las herramientas de Higgsfield están pero las llamadas fallan | Conector añadido pero sin autorizar, o sin créditos | Repite el inicio de sesión; verifica con una consulta de saldo, que debería devolver números reales |
| El usuario no tiene cuenta de Higgsfield | Es nuevo en Higgsfield | Que cree la cuenta en https://higgsfield.ai , espera a que cree la cuenta y sigue con la conexión del conector de la Fase 1 |
| El usuario no quiere conectar Higgsfield | Prefiere otra vía | Ofrece las otras opciones de la Fase 1 (otro generador conectado, generarlo él con tus prompts, o sus propias fotos y vídeos) y respeta su elección |
| El usuario dice que un paso de configuración está hecho pero el siguiente falla | Se tomó "hecho" como verificación | Nunca lo es; vuelve a comprobar el sistema tú después de cada paso antes de avanzar |
| ffmpeg o Node.js no se instalan en un Mac | Homebrew no está instalado, así que los comandos brew no pueden ejecutarse, y la seguridad de macOS suele bloquear un binario descargado | Pide al usuario que instale primero Homebrew: el único comando de brew.sh, pegado en Terminal, que le pedirá la contraseña del Mac. Después vuelve a ejecutar las instalaciones y verifica |
| Claude se salta la lista de configuración y va directo a preguntas de marca o diseño | La skill no se leyó entera | Lee SKILL.md y todas las referencias de arriba abajo, y empieza otra vez en la Fase 1. La lista de comprobación es siempre lo primero que ve el usuario |
| Todas las llamadas al hosting se cuelgan en una sesión larga y no para de abrirse una pestaña de inicio de sesión | El conector de hosting perdió su sesión a mitad de la sesión, así que cada llamada espera en silencio un nuevo inicio de sesión | Completa el inicio de sesión una vez en la pestaña que se abre. Si la ventana emergente falla, un reinicio completo de la app más un inicio de sesión lo arregla. Los archivos y la web en vivo nunca se ven afectados |

**La regla de los dos bloqueos (la regla del subsistema, para cualquier herramienta):** un segundo bloqueo seguido en la misma herramienta o subsistema significa que está caído. Deja de reintentar, dilo en voz alta y reinicia. Nunca hagas una tercera llamada a un subsistema colgado. Esto es distinto de un renderizado lento: un trabajo que informa de su progreso está funcionando, tarde lo que tarde; una llamada que se cuelga sin ninguna respuesta es la que cubre esta regla.
