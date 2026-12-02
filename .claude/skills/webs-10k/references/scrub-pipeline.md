# La cabecera con scroll y el estándar de ingeniería

Este es el estándar probado para la cabecera cuyo vídeo avanza con el scroll y para el suelo de calidad que la rodea. Úsalo entero, siempre. Cada regla o creó el acabado o evitó un fallo que llegó a publicarse y se detectó.

## La estructura de la cabecera

Una cabecera alta y fijada que contiene un escenario sticky a pantalla completa. El progreso del scroll a través de la zona fijada va de 0 a 1, y ese progreso controla el tiempo del vídeo. La página se asienta justo cuando el vídeo llega a su final compuesto en reposo, y ahí empieza la web de verdad.

**Dimensiona la cabecera en distancia de scroll (vh), no en segundos.** Un plano único de 6 segundos del Nivel 1 quiere unos 400vh de cabecera. Un recorrido encadenado de 18 segundos necesita unos 1000vh, para que cada momento tenga sitio. Quedarse corto en un recorrido largo hace que cada texto pase volando por muy bien ajustadas que estén las bandas; los números de ritmo están en la sección de bandas de texto de abajo.

## Descarga el vídeo como Blob (la regla del Range)

Muchos servidores no tienen soporte de descargas parciales (HTTP Range) y no avisan. Sin él, cada salto se queda en cero y el scroll no mueve el vídeo en la web en vivo, mientras que en local funciona perfecto. Descarga el archivo entero como Blob (el vídeo completo guardado en memoria) y reproduce la URL del objeto; funciona en todas partes.

Para un clip pequeño (menos de unos 8 MB) basta la forma simple:

```js
const res = await fetch('assets/hero-scrub.mp4');
const blob = await res.blob();
video.src = URL.createObjectURL(blob);
```

Pon el póster desde JavaScript al mismo tiempo, dentro de la misma ruta de código que decide si cargar el vídeo. Así, los móviles y los visitantes con movimiento reducido, que reciben la cabecera fija, nunca descargan ninguno de los dos archivos.

### El Blob por streaming con anillo de carga (cualquier vídeo de más de unos 8 MB)

Un `await fetch().blob()` a secas con un vídeo encadenado grande congela en silencio la primera impresión de la página: no pasa nada visible hasta que llega el archivo entero. Por encima de unos 8 MB, descárgalo por streaming. La página se puede usar al instante, primero se ve el póster, un anillo de progreso honesto se llena mientras llega el Blob, y la página está completa aunque el vídeo nunca llegue.

El elemento de vídeo se publica con `preload="none"` y sin `src`. El anillo es un círculo SVG de radio 20 (circunferencia de unos 126), controlado por una variable CSS:

```html
<video id="hero" preload="none" muted playsinline aria-hidden="true" tabindex="-1"></video>
<svg class="ring" viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="3"
          stroke-dasharray="126" style="stroke-dashoffset:var(--ld,126)"/>
</svg>
```

```js
const VIDEO_URL = 'assets/hero-scrub.mp4';
const VIDEO_BYTES = 14476000;   // pon el tamaño real en bytes: la alternativa cuando falta Content-Length
const ring = document.querySelector('.ring');
const posterLayer = document.querySelector('.poster');

// 1. El póster gana la carrera del ancho de banda a propósito: píntalo primero,
//    y empieza la descarga del blob solo cuando el póster haya cargado (o fallado).
posterLayer.style.backgroundImage = "url('assets/hero-poster.jpg')";
let started = false;
function startBlobFetch() {
  if (started) return;
  started = true;
  loadHeroBlob().catch(failVideo);
}
const posterImg = new Image();
posterImg.onload = startBlobFetch;
posterImg.onerror = startBlobFetch;
posterImg.src = 'assets/hero-poster.jpg';
setTimeout(startBlobFetch, 4000);   // seguridad: un póster colgado nunca bloquea el vídeo para siempre

async function loadHeroBlob() {
  const ctrl = new AbortController();
  let watchdog = setTimeout(() => ctrl.abort(), 20000);
  // priority:'low' hace que el blob ceda ante los recursos críticos
  const res = await fetch(VIDEO_URL, { priority: 'low', signal: ctrl.signal });
  const total = Number(res.headers.get('Content-Length')) || VIDEO_BYTES;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0, lastRing = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    clearTimeout(watchdog);                        // se rearma con cada trozo:
    watchdog = setTimeout(() => ctrl.abort(), 20000);   // 20 s sin progreso cancelan la descarga
    chunks.push(value);
    got += value.length;
    const frac = Math.min(1, got / total);
    const now = performance.now();
    if (now - lastRing > 100 || frac === 1) {      // limitado a 100 ms, pero la escritura final
      lastRing = now;                              // siempre se hace para que el anillo se complete
      ring.style.setProperty('--ld', Math.round(126 * (1 - frac)));
    }
  }
  clearTimeout(watchdog);
  ring.style.setProperty('--ld', 0);
  video.src = URL.createObjectURL(new Blob(chunks));
  video.load();
  video.addEventListener('canplay', () => {
    requestSeek(heroProgress() * video.duration);  // aterriza en la posición actual del scroll
    stage.classList.add('video-ready');            // el CSS funde el vídeo sobre el póster
  }, { once: true });
}

function failVideo() {
  ring.replaceWith(makeScrollChevron());  // una indicación honesta de scroll, nunca un anillo atascado
  stage.classList.add('video-failed');    // las imágenes fijas de reserva llevan todo el recorrido
}
```

El temporizador de vigilancia importa: sin él, una descarga colgada congela el anillo para siempre, que es peor que no tener anillo. Con él, 20 segundos parados cancelan la descarga y se pasa a las imágenes fijas de reserva, y la web simplemente funciona como web de imágenes.

Lo que compra este patrón: incluso un recorrido encadenado de una docena de MB llega tranquilamente por streaming detrás del anillo durante unos segundos, mientras la página ya se puede usar casi al instante.

## Interpola el tiempo mostrado (un bucle rAF que descansa)

Nunca escribas la posición del scroll directamente en `currentTime`; acércate a ella con suavidad. El bucle tiene que quedarse quieto cuando converge y cuando la cabecera está fuera de pantalla. Los bucles que corren sin parar desde la carga gastan batería y delatan una construcción de aficionado.

```js
let target = 0;      // 0..1, lo fija el manejador del scroll
let shown = 0;       // lo que estamos mostrando
let rafId = null;
let lastTick = 0;

function tick(now) {
  const dt = Math.min(100, now - (lastTick || now));   // ms desde el último fotograma, con tope
  lastTick = now;
  const k = 0.16;    // suavizado por fotograma a 60fps; punto de partida, ajústalo a ojo haciendo scroll
  shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
  if (Math.abs(target - shown) < 0.0005) {
    shown = target;
    rafId = null;
    lastTick = 0;                     // convergido: descansa
  } else {
    rafId = requestAnimationFrame(tick);
  }
  requestSeek(shown * video.duration);
  updateCaptions(shown);
}

function onScroll() {
  target = heroProgress();            // 0..1 a través de la cabecera fijada
  if (rafId === null && heroOnScreen) rafId = requestAnimationFrame(tick);
}
```

La línea de `Math.pow` es la que hace que la sensación no dependa de la tasa de refresco: el exponente normaliza el suavizado a una referencia de 60fps, así que cualquier pantalla converge a la misma velocidad. Una constante por fotograma simple (`shown += (target - shown) * 0.18`) converge el doble de rápido en una pantalla de 120Hz que en una de 60Hz, y la web se siente distinta en cada máquina.

Controla `heroOnScreen` con un IntersectionObserver para que el bucle nunca corra mientras la cabecera ya ha quedado atrás.

## Controla los saltos (el patrón a prueba de bloqueos)

Nunca escribas `currentTime` mientras un salto anterior sigue en curso. Los saltos sin controlar se acumulan, y esa es la diferencia entre suave y a tirones en Chrome. Quédate solo con el objetivo más reciente, lanza exactamente un salto más cuando termine el actual, y reinicia la marca de ocupado si hay error para que el control nunca se bloquee:

```js
let seekBusy = false;
let pendingTime = null;

function requestSeek(t) {
  if (!video.duration) return;
  if (seekBusy) { pendingTime = t; return; }   // agrupa: quédate solo con el más reciente
  seekBusy = true;
  video.currentTime = t;
}

video.addEventListener('seeked', () => {
  seekBusy = false;
  if (pendingTime !== null) {
    const t = pendingTime;
    pendingTime = null;
    requestSeek(t);                            // exactamente un salto más
  }
});

video.addEventListener('error', () => {        // la salida del bloqueo
  seekBusy = false;
  pendingTime = null;
});
```

Bajo estrés, este patrón da una finalización por salto y cero solapamientos. Si el scroll sigue sintiéndose áspero con el control puesto, el intervalo de fotogramas clave del vídeo es demasiado largo: recodifica con `-g 8` (ver `ffmpeg-recipes.md`).

## Escribe en el DOM solo cuando algo cambia

Las escrituras en el DOM en cada fotograma son la otra mitad de los tirones. Controla todo por diferencia:

- Textos, velos y clases de estado: calcula el estado deseado, compáralo con un valor guardado y toca el DOM solo cuando sea distinto. Nunca cambies una clase en cada fotograma.
- Cualquier texto que se actualiza con el scroll (contadores, lecturas de profundidad, etiquetas de progreso): limítalo a unos 10Hz Y escribe solo cuando el texto haya cambiado de verdad.

```js
let lastLabel = '';
let lastLabelAt = 0;

function updateLabel(text, now) {
  if (now - lastLabelAt < 100) return;   // ~10Hz
  if (text === lastLabel) return;        // solo si cambia
  lastLabel = text;
  lastLabelAt = now;
  labelEl.textContent = text;
}
```

Promociona el vídeo a su propia capa de compositor (`will-change: transform` o `transform: translateZ(0)` en el elemento de vídeo) para que sus repintados nunca arrastren al resto de la página.

## El patrón de bandas de texto (con ritmo en distancia de scroll)

Cada texto ocupa una banda de progreso del scroll, por ejemplo `[0.12, 0.30]`. Los textos viven en el espacio vacío del vídeo, planificado ya en la fase de concepto, y el carril de la acción queda libre. Nada salta.

Marca el ritmo de cada banda en vh (alturas de pantalla de scroll), nunca en segundos, porque una web con scroll se lee a golpes. El estándar:

- **Cada momento tiene una meseta totalmente visible de unos 80 a 130vh**, con rampas suavizadas de unos 20vh en cada borde. Son puntos de partida, validados por la prueba de los golpes de scroll de abajo. La meseta es la mayor parte de la banda; las rampas son el remate.
- **Calcula las rampas en unidades de progreso.** Para una banda `[a, b]`: `const f = Math.min(0.02, (b - a) / 3)`. En un rango de scroll de 900vh (rango de scroll = altura de la cabecera menos los 100vh de la pantalla), 0.02 de progreso son 18vh.
- **La opacidad** usa smoothstep en los dos bordes:

```js
const smoothstep = (p, e0, e1) => {
  const t = Math.min(1, Math.max(0, (p - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const f = Math.min(0.02, (b - a) / 3);
const opacity = smoothstep(p, a, a + f) * (1 - smoothstep(p, b - f, b));
```

La primera banda se salta la entrada suavizada y la última se salta la salida, para que el recorrido empiece y termine con el texto ya asentado.

- **El progreso de montaje del texto** (la variable `--k` con la que funciona la coreografía de abajo) se asienta unos 20vh dentro de la banda, dejando la larga meseta totalmente asentada:

```js
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const k = clamp((p - a) / (ramp || Math.min(0.025, (b - a) * 0.35)), 0, 1);
```

`ramp` es la sustitución opcional `data-ramp` de la banda, descrita en la sección de coreografía. Aplícalo todo con escrituras controladas por diferencia, como cualquier otro toque del DOM ligado al scroll.

**La prueba de los golpes de scroll (cómo se valida un mapa de momentos):** simula pasos de rueda de 120px (un golpe normal), 240px y 360px (un doble golpe agresivo). Cada momento tiene que seguir siendo legible durante 5 a 6 golpes normales, y ningún momento se puede saltar ni siquiera con pasos de 360px. Arrastrar despacio no demuestra nada; los visitantes reales dan golpes. Si un texto falla la prueba, júntalo con un vecino. Nunca encojas las rampas para meter a presión un momento que falla.

La herramienta es un pequeño bucle que se ejecuta en la página con la herramienta de navegador (o pegado en la consola), un tamaño de paso por ejecución:

```js
// flick(120, 12), después flick(240, 8), después flick(360, 6). Empieza desde arriba en cada ejecución.
async function flick(step, count) {
  for (let i = 0; i < count; i++) {
    window.scrollBy(0, step);
    await new Promise(r => setTimeout(r, 400));   // una pausa entre golpes, como un lector real
    const bands = [...document.querySelectorAll('.band')]
      .map((b, n) => n + ':' + getComputedStyle(b).opacity);
    console.log('y=' + Math.round(scrollY), bands.join('  '));
  }
}
```

Lee las opacidades registradas entre pasos. Una banda que nunca llega a opacidad completa en la ejecución de 360px es un momento que se puede saltar. Una banda que mantiene la opacidad completa durante menos de 5 pasos seguidos de 120px es demasiado corta para leerse.

## El sistema de legibilidad (texto sobre vídeo en movimiento)

Ley 10 de `prompt-laws.md`: un vídeo en movimiento detrás del texto es un fondo que no controlas fotograma a fotograma. Cada banda de texto de la cabecera lleva las cuatro capas de abajo, y después pasa la auditoría.

**1. El velo base global.** Un oscurecimiento radial suave (un velo es una capa oscura translúcida) sobre todo el vídeo, siempre activo, para que ningún fotograma quede nunca a pelo detrás de la página:

```css
.scrim{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 120% 90% at 50% 45%,rgba(10,10,18,0) 35%,rgba(10,10,18,.62) 100%)}
```

**2. El velo por banda.** El `::before` de cada banda lleva un velo radial que sigue la opacidad de la banda controlada por JS y se oscurece con la variable de progreso `--k` de la banda, así que el vídeo se oscurece justo mientras el texto de esa banda está visible y en ningún otro momento. Oscurecer, nunca aplanar: el degradado se apaga al 76 por ciento para que las esquinas sigan vivas. La forma que funciona:

```css
.band::before{content:"";position:absolute;inset:-4%;pointer-events:none;opacity:calc(.25 + .75*var(--k,1));background:radial-gradient(ellipse 74% 62% at 50% 50%,rgba(5,5,10,.66) 0%,rgba(5,5,10,.44) 46%,rgba(5,5,10,0) 76%)}
```

Ajusta el alfa máximo de cada banda contra los fotogramas reales de esa banda. El rango probado: 0.62 para momentos tranquilos hasta 0.72 para el gancho. Estos alfas máximos son también las constantes que hay que tocar cuando el usuario pide que el vídeo se vea más luminoso.

**La variante de dos lados para composiciones con la acción en el centro.** El radial centrado único de arriba supone que el sujeto está descentrado y el texto a un lado. Cuando el sujeto está centrado y hay columnas de texto a LOS DOS lados (una petición natural), nunca estires un velo por el medio. Usa dos: un pseudoelemento anclado en la columna izquierda y otro en la derecha, cada uno una elipse centrada en su columna, dejando el carril central totalmente libre para que el sujeto siga luminoso. La banda de asentamiento, donde las columnas convergen, lleva en su lugar una única elipse centrada arriba. Esta variante no es un apaño: una construcción real midió un contraste de 7,17 a 1 en el peor píxel con ella.

**3. El token de sombra de texto.** Tres capas (un borde ajustado, un brillo medio, una caída amplia), aplicado a cada banda de la cabecera y desactivado en los botones, donde una etiqueta con sombra parece sucia:

```css
:root{--tshadow:0 1px 2px rgba(5,5,10,.95),0 3px 12px rgba(5,5,10,.78),0 10px 44px rgba(5,5,10,.8)}
.band{text-shadow:var(--tshadow)}
.band .btn{text-shadow:none}
```

**4. El velo de chip para texto pequeño.** Las líneas tipo HUD, lecturas y etiquetas pequeñas sobre el vídeo no llevan el radial grande. Llevan un chip, una pequeña pastilla de fondo desenfocada:

```css
.chip{background:rgba(8,8,15,.55);border:1px solid rgba(96,96,126,.3);border-radius:10px;backdrop-filter:blur(10px);text-shadow:0 1px 3px rgba(5,5,10,.85)}
```

**La auditoría del peor fotograma (lo que hace honesto al sistema).** Extrae los fotogramas de cada banda, muestrea con canvas los píxeles bajo la zona del texto CON el velo aplicado y exige un contraste en el peor píxel de al menos 3,5:1 en cada banda. Las bandas bien ajustadas quedan holgadamente por encima de ese suelo. Ajusta los alfas de los velos contra el peor fotograma, nunca contra la media. El fotograma medio miente; el peor fotograma es en el que un visitante estará a mitad de lectura.

**El método preferido, cuando hay un navegador controlable** (la vía de Chrome headless de `troubleshooting.md`): inyecta `visibility: hidden` en los spans de texto divididos, haz una captura de la página compuesta real en esa posición de scroll y busca el píxel más claro dentro de la caja del texto. Esto mide cada capa de velo y la caída radial exactamente como las ve el visitante, y es conservador, porque ocultar las letras también quita su sombra. El procedimiento de fotograma más cálculo de abajo es la alternativa cuando no se puede controlar ningún navegador.

El procedimiento, en concreto:

1. Convierte el rango de cada banda a tiempo de vídeo (`tiempo = progreso * duración`) y extrae tres o cuatro fotogramas a lo largo de él con ffmpeg: `ffmpeg -ss <t> -i assets/hero-scrub.mp4 -frames:v 1 review/band2-a.png`.
2. Para cada fotograma, compón el velo de la banda con su alfa máximo sobre la zona del texto y busca el peor píxel. Para texto claro es el píxel más claro que sobrevive. Este fragmento hace todo el paso:

```js
// auditFrame('audit/band2-a.png', {x:420,y:300,w:600,h:200}, 0.66, [244,242,236])
// zone es la caja en píxeles del texto en el fotograma, alpha es el máximo del velo de la banda, textColor es RGB
async function auditFrame(src, zone, scrimAlpha, textColor) {
  const img = await createImageBitmap(await (await fetch(src)).blob());
  const c = new OffscreenCanvas(img.width, img.height).getContext('2d');
  c.drawImage(img, 0, 0);
  const d = c.getImageData(zone.x, zone.y, zone.w, zone.h).data;
  const lum = ([r, g, b]) => {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const scrim = [5, 5, 10];                      // el color base del velo
  let worst = 0;
  for (let i = 0; i < d.length; i += 4) {
    const px = [0, 1, 2].map(j => d[i + j] * (1 - scrimAlpha) + scrim[j] * scrimAlpha);
    worst = Math.max(worst, lum(px));            // el píxel más claro, el peor caso para texto claro
  }
  const lt = lum(textColor);
  const hi = Math.max(lt, worst), lo = Math.min(lt, worst);
  return (hi + 0.05) / (lo + 0.05);              // tiene que ser al menos 3.5
}
```

Ejecútalo con la herramienta de navegador sobre la página en vista previa. Si se bloquea cargar desde `review/`, copia los fotogramas a `assets/audit/` para la auditoría y borra esa carpeta antes de comprimir nada.

3. La proporción de cada banda tiene que ser de al menos 3,5:1. Una banda que falla recibe un alfa máximo más profundo en su velo, y se vuelve a auditar contra el mismo peor fotograma.

## Coreografía del texto (una personalidad de entrada por momento)

**El principio del eco:** cada momento de la cabecera tiene su propia entrada, y la entrada hace eco de lo que está haciendo el vídeo en ese momento. Las palabras bajan flotando mientras algo cae. Una palabra entra de golpe cuando llega un impacto. Las letras se dispersan y se juntan mientras se reúne la tinta. La entrada y el vídeo se leen como un único acontecimiento, y eso es lo que hace que la página se sienta dirigida en lugar de decorada.

La ingeniería es la parte fija, para todas las entradas, incluidas las que inventes: todos los efectos son solo `transform` y `opacity`, controlados por el scroll con la propiedad personalizada `--k` de la banda (progreso de montaje de 0 a 1, escrito por el bucle y controlado por diferencia a 0.008 para que las bandas convergidas no cuesten nada), y totalmente reversibles (al subir se desmontan; la rampa de carga única de la banda uno es la única excepción diseñada).

**La primera banda abre asentada, letras incluidas.** El patrón de bandas de arriba ya se salta la entrada de opacidad de la banda uno, pero eso solo no basta: con el scroll a cero, la `--k` de la banda sigue a 0, así que sus letras están sin montar y la cabecera abre con vídeo sin palabras hasta que el usuario hace scroll. Dale a la banda uno una rampa de montaje única, basada en tiempo, al cargar, que luego pasa el control al scroll: controla su entrada con `k = max(scrollK, loadK)`, donde `loadK` va suavemente de 0 a 1 en los primeros instantes después de que aparezca la página. Cuando `loadK` llega a 1, el max mantiene montada la banda uno, que es lo correcto para el momento de apertura: no hay nada por encima a lo que volver con el scroll. Todas las bandas posteriores siguen controladas solo por el scroll y son reversibles.

**La división, una sola vez al cargar.** Divide el texto de los titulares en spans de palabra y de letra en JS con un generador pseudoaleatorio con semilla, para que los desplazamientos "aleatorios" sean idénticos en cada carga:

```js
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
```

Envuelve un span visualmente oculto con la frase completa para los lectores de pantalla, más una copia visual `aria-hidden="true"` hecha de spans de palabra `.w` que contienen spans de letra `.c`. Asigna a cada span sus propiedades personalizadas (`--th`, `--jx`, `--jy`, `--jr`) con el generador con semilla al dividir.

**El menú (ejemplos trabajados, cada uno con el momento del vídeo del que hace eco):**

**(a) Dispersión.** Cada letra llega volando desde desplazamientos aleatorios con semilla; hace eco de tinta que se reúne, partículas que se juntan, restos que se asientan. Cada `.c` recibe `--th` (un umbral aleatorio, de 0 a 0.55) y valores de desplazamiento `--jx`/`--jy`/`--jr`:

```css
.c{--kc:clamp(0,(var(--k,0) - var(--th,0))*2.6,1);opacity:var(--kc);
   transform:translate(calc((1 - var(--kc))*var(--jx,0px)),calc((1 - var(--kc))*var(--jy,0px)))
             rotate(calc((1 - var(--kc))*var(--jr,0deg)))}
```

**(b) Alineación en rejilla.** Las letras se deslizan en horizontal hasta su sitio en orden de lectura. El mismo CSS que la dispersión con desplazamiento solo horizontal, pero el umbral es ordenado en lugar de aleatorio: `--th: charIndex / total * spread + rng() * 0.06`, así el valor spread controla cuánto dura el escalonado.

**(c) De desenfocado a nítido.** La entrada para el momento tranquilo; hace eco de la niebla que se despeja o del enfoque que llega. Dos copias del texto apiladas y fundidas solo con opacidad. La copia suave lleva un `filter: blur(10px)` ESTÁTICO; nunca animes `filter` en sí, no es amigable con el compositor. La copia nítida aparece con `--k` y la suave desaparece.

**(d) Golpe de palabra con rebote.** Hace eco de un impacto. Un salto a nivel de palabra (`--kc`) y un asentamiento más lento (`--ks`); la palabra se escala por encima de 1 y vuelve con suavidad:

```css
.w{--kc:clamp(0,(var(--k,0) - var(--th,0))*3,1);
   --ks:clamp(0,(var(--k,0) - var(--th,0) - var(--sd,.1))*var(--ss,3.2),1);
   opacity:var(--kc);
   transform:scale(calc(0.6 + (0.4 + var(--ov,.12))*var(--kc) - var(--ov,.12)*var(--ks)))}
.w.em{--ov:0.24;--sd:0.16;--ss:2.6}
```

Las palabras destacadas (`.em`) reciben el rebote mayor con el asentamiento más tardío y lento, así que se quedan un instante más en el rebote.

**(e) Subida palabra a palabra hasta un asentamiento escalonado.** La entrada de final probada, que acompaña la llegada del vídeo al reposo. Las palabras del titular suben en orden de lectura (`--th` por palabra), después aparece el subtítulo con `--ks: clamp(0, (var(--k) - 0.66) * 4, 1)`, y después la fila de la llamada a la acción con `--kb: clamp(0, (var(--k) - 0.78) * 5, 1)`. Tres llegadas, una banda.

**(f) Caída suave.** Hace eco de una caída o un vertido. Cada palabra empieza por encima de su sitio y baja flotando hasta él:

```css
.w{--kc:clamp(0,(var(--k,0) - var(--th,0))*2.8,1);opacity:var(--kc);
   transform:translateY(calc((1 - var(--kc))*-24px))}
```

**(g) Acercamiento desde el fondo.** Hace eco de un túnel o un avance. La línea empieza un poco pequeña y crece hasta su sitio como si se acercara a la cámara: `transform: scale(calc(0.82 + 0.18 * var(--kc)))` con la opacidad siguiendo a `--kc`. Pon debajo una copia suave con desenfoque estático (el patrón de desenfocado a nítido) cuando el acercamiento también deba enfocar.

**(h) Mitades que se separan.** Hace eco de pliegues que se abren o cortinas que se apartan. Divide el titular en dos mitades; cada una empieza atraída hacia la línea central y se desliza hacia fuera hasta reposar a medida que sube `--kc`, con signos de `--jx` opuestos en cada mitad.

**(i) Trenzado.** Hace eco de hilos que se cruzan o hebras que se entrelazan. Las letras llegan alternando desde arriba y desde abajo: el CSS de dispersión con desplazamiento solo vertical y signos de `--jy` alternos según el índice de la letra.

**Este menú son ejemplos, no una lista cerrada.** Inventar una entrada nueva que encaje con este vídeo es el trabajo. Coge el momento sobre el que está la banda, pregúntate qué está haciendo físicamente el vídeo y construye la entrada que hace lo mismo con las palabras. Cada invención mantiene la parte fija: solo transform y opacity, controlada por la `--k` de la banda, totalmente reversible al subir (la rampa de carga única de la banda uno es la única excepción diseñada).

**El patrón de control (ajusta un momento sin tocar las matemáticas de las bandas):** cada banda acepta dos atributos HTML opcionales. `data-ramp` sustituye la ventana de montaje por defecto (la predeterminada es `Math.min(0.025, bandLength * 0.35)` de progreso; `data-ramp="0.036"` alarga el montaje un 50 por ciento más o menos). `data-spread` fija la dispersión del escalonado de letras en las entradas de dispersión y rejilla. La sensación de cualquier momento se ajusta desde su HTML, y el bucle de control nunca cambia.

## El control de la cabecera fija (cinco condiciones, en CSS Y en JS)

Algunos visitantes reciben una cabecera de imagen fija compuesta en lugar del vídeo con scroll. Las cinco condiciones, que tienen que coincidir EXACTAMENTE en las media queries de CSS y en la decisión de JavaScript, o un lado carga archivos que el otro esconde:

1. Móviles: `(max-width: 720px)`
2. Tablets en vertical: `(orientation: portrait) and (max-width: 1024px)`
3. Puntero grueso en vertical: `(orientation: portrait) and (pointer: coarse)`
4. Móviles en horizontal: `(orientation: landscape) and (pointer: coarse) and (max-height: 560px)` (un móvil en horizontal pasa cualquier comprobación de ancho pero no tiene sitio para el recorrido)
5. Movimiento reducido: `(prefers-reduced-motion: reduce)`

**La condición se decide en vivo, no una sola vez al cargar.** Las media queries de CSS se reevalúan en cada giro, cambio de tamaño o cambio de preferencia. Una comprobación única en JS deja una cabecera vacía de varias pantallas en cuanto una tablet gira de vertical a horizontal, una ventana ajustada se maximiza por encima de 720px o se desactiva el movimiento reducido a mitad de sesión: el CSS muestra el escenario del scroll, pero en el lado de JS no existen ni póster, ni vídeo, ni listener de scroll. Conecta el evento de cambio de las cinco condiciones a una función que active y desactive el scroll:

```js
const GATES = [
  '(max-width: 720px)',
  '(orientation: portrait) and (max-width: 1024px)',
  '(orientation: portrait) and (pointer: coarse)',
  '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
  '(prefers-reduced-motion: reduce)'
];
let scrubOn = false;
function enableScrub(){
  if (scrubOn) return; scrubOn = true;
  initHeroOnce();                       // envuelve el pintado del póster y el flujo startBlobFetch del cargador de Blob de arriba en una función que solo se ejecuta una vez; esta llamada es esa función
  addEventListener('scroll', onScroll, {passive:true});
  bands.forEach(b => { b.op = -1; b.k = -1 });   // reinicia las cachés para que se reescriban los estilos fijados antiguos
  unpinFinalStates();                   // deshace lo que aplicó pinToFinalStates, para que líneas, contadores y pulsaciones vuelvan a depender del scroll
  updateCaptions(heroProgress());
  onScroll();                           // vuelve a llevar el vídeo a la posición actual del scroll; sin esto el fotograma se queda antiguo hasta que el usuario hace scroll
}
function disableScrub(){
  if (!scrubOn) return; scrubOn = false;
  removeEventListener('scroll', onScroll);
  if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null }
}
function applyHeroMode(){
  if (GATES.some(q => matchMedia(q).matches)) disableScrub();
  else enableScrub();
}
const MQLS = GATES.map(q => matchMedia(q));   // mantén referenciadas las listas de queries; las no referenciadas han perdido sus listeners en navegadores antiguos
MQLS.forEach(m => m.addEventListener('change', applyHeroMode));
applyHeroMode();
```

Las cinco cadenas tienen que ser idénticas carácter a carácter en los dos sitios, y el póster y la descarga del Blob siguen viviendo SOLO dentro de la ruta controlada.

Una protección relacionada para pantallas capaces del scroll que simplemente son bajas (una ventana de escritorio poco alta, no un móvil): mantén el scroll pero oculta los pequeños elementos superpuestos controlados por el scroll que tenga la página (indicaciones, lecturas, marquesinas), que no tienen sitio. Un ejemplo con los nombres de clase de una construcción; usa los tuyos:

```css
@media (max-height:560px){.cue,.hud,.feed{display:none}}
```

La cabecera fija es una maquetación diseñada, no una disculpa: el póster o el fotograma final compuesto con los textos visibles. La decisión sobre el móvil se toma a conciencia en cada proyecto. La cabecera fija es la opción por defecto. Plantéate un scroll de vídeo recortado para móvil solo cuando se cumplan las tres cosas: el vídeo codificado es pequeño (menos de unos 8 MB), la composición se sigue leyendo recortada a vertical (el carril de la acción sobrevive al recorte) y el resultado se ha verificado en un móvil real. Si falla cualquiera de las tres, publica la cabecera fija con orgullo.

## Completa sin el vídeo

La página tiene que estar completa y bonita aunque el vídeo nunca cargue. Conecta el evento `error` del vídeo para ocultar el elemento de vídeo muerto sobre el fondo del póster. Cada texto, cada sección y la llamada a la acción tienen que funcionar con una imagen fija detrás. Prueba este estado a propósito renombrando el archivo de vídeo y cargando la página.

## El sistema de movimiento alrededor de la cabecera

- **Nada salta.** Cada aparición, hover y cambio de estado se suaviza. Define dos curvas de suavizado como tokens y úsalas en todas partes. Incluso la propia página entra con suavidad.
- **Las entradas son coreografía.** Un IntersectionObserver añade una clase `.in`; los hijos llegan en secuencia con pasos de escalonado de 60 a 150 ms. Los estados inicial y final de las entradas tienen que ir prefijados con la clase del contenedor (`.card .part`, `.card.in .part`) para ganar en la cascada; si no, una regla posterior puede cancelar la animación sin avisar. Y cuando termina la entrada, RETIRA los retrasos del escalonado: la regla de limpieza que pone a cero `transition-delay` tiene que igualar o superar la especificidad de las reglas nth-child que retira (`:nth-child` cuenta como una clase), o nunca se aplica y cada hover de los hermanos posteriores va con retraso para siempre. Demuestra la retirada pasando el ratón por el segundo y el tercer elemento después de la entrada.
- **Nunca pongas un estilo dinámico en un elemento que también tiene una animación de entrada `forwards`.** El valor final de la animación gana para siempre. Entrada en el padre, estilo dinámico en un hijo.
- **Un elemento vivo por sección**, casi imperceptible, después de su entrada: un ciclo lento o un pulso de brillo suave, de cuatro segundos o más. Da retrasos negativos a las animaciones en bucle (como `-1.2s`) para que estén a mitad de ciclo en el primer pintado. Páusalas fuera de pantalla limitando las reglas de animación a una clase que activa un IntersectionObserver, y pausa todo en pestañas ocultas con una clase en body. `animation-play-state` no es una propiedad heredada, así que ponerla en un contenedor nunca llega a los elementos anidados ni a los pseudoelementos. El patrón que no falla: `body.paused *, body.paused *::before, body.paused *::after { animation-play-state: paused !important }`, activado en `visibilitychange`.
- **Un momento interactivo diseñado por web.** Diseñado, no decorativo; la forma probada tiene su propia sección más abajo.
- **Anima solo `transform` y `opacity`.** Para los pulsos de brillo, pon la sombra en un pseudoelemento a plena intensidad y anima su opacidad.
- **El texto con máscara necesita sitio para los rabos de las letras:** cualquier revelado con `overflow: hidden` lleva padding y margen negativo en em para que la g, la y y la p no pierdan los rabos.
- **Nunca sobrescribas `el.style.transition` en JavaScript.** Activa una clase que declare la transición combinada completa.

## El momento interactivo (la forma probada)

Uno por web, del tema de la web, realizado a mitad del recorrido. La forma que ha funcionado una y otra vez: una acción que refleja la propia historia del producto. Mantener pulsado para que un aroma se asiente. Mantener pulsado para tirar de un hilo y cerrar una costura. El visitante no solo lee la idea de la marca; la realiza.

La mecánica que hace que se sienta diseñado y no un truco:

- El progreso crece mientras el visitante mantiene pulsado.
- Soltar antes de tiempo hace que el progreso baje con suavidad; nunca salta a cero.
- Completarlo ilumina el contenido de la sección en secuencia, para que la acción del visitante consiga algo real.
- Con movimiento reducido se muestra el estado final al instante, sin tener que mantener pulsado.

Mantener pulsado es un ejemplo, no una ley. Cualquier interacción funciona si representa la idea de la marca.

## Desbordamiento y movimiento reducido

- `overflow-x: clip` en `html` Y en `body`, con `hidden` declarado primero como alternativa. Solo `hidden` sigue dejando que el código desplace la página hacia los lados, y un enlace de ancla puede dejar toda la página desplazada.
- El movimiento reducido se respeta POR COMPLETO: elimina animaciones y transiciones en los elementos y en `::before`/`::after`, pon a cero cada `transition-delay`, muestra cada elemento coreografiado en su estado final terminado y vuelve a aplicar los transforms de posición por punto de ruptura (un `transform: none !important` general puede sacar de la pantalla un elemento colocado para móvil). El vídeo no se carga (es una de las cinco condiciones de la cabecera fija).
- El movimiento reducido se respeta EN VIVO, en LAS DOS direcciones. Escucha el evento de cambio de la media query. Al activarse, fija cada elemento dibujado con el scroll en su estado final y para los controles de JS: las líneas que se dibujan solas terminan, los contadores saltan a su objetivo, las interacciones de mantener pulsado se completan. Al desactivarse, vuelve a activar el scroll con la misma función de control que usan las cinco condiciones, para que las cachés se reinicien y los textos se recalculen en lugar de quedarse fijados. Y deshaz todo lo que aplicó pinToFinalStates: quita las clases fijadas o los estilos en línea de las líneas dibujadas, los contadores y las interacciones de mantener pulsado, para que vuelvan a depender del scroll. Reactivar la cabecera dejando fijado el resto de la página es el medio arreglo que parece hecho y no lo está.

```js
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
  if (e.matches) pinToFinalStates();   // líneas dibujadas, contadores en su objetivo, pulsaciones hechas, controles parados
  else applyHeroMode();                // vuelve el movimiento: reactiva el scroll, nunca dejes los estados fijados
});
```

## Dirección de diseño (lo que significa caro)

El suelo de ingeniería evita que la web se rompa. Este listón evita que parezca hecha por una IA:

- **Comprométete con UNA dirección sacada del mundo del tema** y deja que guíe a la vez paleta, tipografía, movimiento e imágenes, para que la página y el vídeo se lean como un único mundo.
- **Inventa un elemento distintivo** único de esta web y gasta ahí el presupuesto de atrevimiento. Todo lo demás se queda tranquilo para que el distintivo se lea. Después comprueba cuánto pesa: si quitaras el distintivo, ¿cambiaría la página de forma notable? Si apenas cambiaría, no es un distintivo. Gasta el presupuesto de atrevimiento en algo cuya ausencia se notaría.
- **Dos secciones seguidas nunca comparten el mismo esqueleto de maquetación.** Si dos vecinas abren las dos con antetítulo, titular y entradilla sobre la misma rejilla, cambia una. Un visitante nunca debería sentir la misma plantilla estampada dos veces seguidas.
- **Prohíbe los estilos que gritan "esto lo ha hecho una IA"**, salvo que el usuario pida uno expresamente: fondo crema con una serif y acento terracota, casi negro con verde ácido, casi negro con un acento ámbar cálido y una serif de alto contraste (el siguiente recurso fácil cuando alguien dice oscuro, rico o cinematográfico), y el brutalismo de bordes finísimos. Una excepción: están prohibidos como recurso por defecto, no como temas. Cuando uno de ellos ES de verdad el mundo material del tema (un taller de cerámica vive de verdad en crema y terracota), gana comprometerse con el mundo del tema. Gánatelo: saca los tonos del propio vídeo, inventa el elemento distintivo y aléjate de la maquetación de plantilla, para que la página se lea como el mundo de esta marca y no como el estilo por defecto. Di la desviación en voz alta.
- **El acento aparece en dosis pequeñas:** la llamada a la acción, los estados de foco y uno o dos momentos de énfasis. Un acento que está en todas partes no es un acento.
- **El fondo nunca es `#000` ni `#fff` puros.** Tíñelo hacia el etalonaje del vídeo.
- **Haz de la página un único ambiente:** una capa de fondo fija detrás de todo (una deriva lenta, grano o un brillo suave en el mundo del vídeo), con un ciclo de 60 segundos o más, para que hacer scroll se sienta como moverse por un lugar en lugar de pasar por secciones apiladas.

## El suelo de calidad (todo, siempre)

- Tipografías recortadas a solo los pesos que se usan, con `preconnect`, y con los caracteres del español. Tipografía de titulares con carácter de verdad, tipografía de texto tranquila, monoespaciada para etiquetas pequeñas. Nunca Inter ni Roboto para titulares.
- Dimensiona los bloques de texto en unidades `ch` en el propio elemento de texto, nunca en un contenedor. Un `ch` se calcula con la tipografía que hereda el elemento, no con la de titulares que tiene dentro, así que el tope en `ch` de un contenedor se mide con la tipografía equivocada. Los contenedores llevan `px` o `min()`. Una construcción real limitó un bloque de asentamiento con el `ch` de la tipografía de texto y el titular se partió en tres líneas.
- Contraste real sobre el fondo: calcúlalo, no lo adivines. 4,5:1 para el texto normal, 3:1 para el texto grande y los bordes de interfaz. Los colores de línea fina suelen fallar en los bordes interactivos; dales su propio valor más fuerte.
- Estructura semántica: `<nav>`, `<main id="main" tabindex="-1">`, `<footer>`, un enlace para saltar a `#main`, una jerarquía de titulares real y `aria-hidden="true"` en las decoraciones. `<html lang="es">` cuando la web está en español.
- El vídeo de scroll es decorativo, así que trátalo como tal: `aria-hidden="true"` en el elemento de vídeo, sin atributo `controls`, y fuera del orden de tabulación (`tabindex="-1"` en el vídeo, o `inert` en la capa decorativa del escenario sticky) para que los usuarios de lector de pantalla y de teclado lleguen a los textos y al contenido.
- `:focus-visible` con el color de acento. Zonas táctiles de al menos 44px con `(pointer: coarse)`, añadidas sin cambiar la maquetación: `@media (pointer:coarse){ .btn { min-height:44px; display:inline-flex; align-items:center; justify-content:center } }`. Nunca cambies el tipo de display de un elemento sin volver a declarar su alineación; un `display:inline-flex` a secas alinea a la izquierda las etiquetas de los botones y encoge las filas de ancho completo a su texto.
- `<title>` real, meta description, `theme-color` y un favicon SVG en línea con la marca.
- `og:image` y `og:url` necesitan URL absolutas, que no existen hasta publicar. Deja un comentario bien marcado `<!-- DEPLOY STEP -->` y actualízalas con la URL en vivo al publicar (ver `deploy.md`).
- Las decoraciones nunca chocan con el contenido: los elementos con posición absoluta tienen su espacio reservado y se ocultan en pantallas bajas con una media query de `max-height`.
- Las filas de texto se alinean por la línea base (`align-items: baseline`), no con cajas centradas.

## La lista de autoprueba (antes de enseñarle nada al usuario)

Audita como si quisieras romperla. Demuéstralo, no lo supongas:

1. Haz capturas de la web a tamaño de escritorio y a anchos de móvil (375px de ancho como mínimo; revisa 1280x800, 1440x900, 375x812, 375x667).
2. Prueba cada botón y cada enlace. Envía el formulario y confirma su estado de respuesta.
3. Recorre la cabecera con el scroll arriba, en medio y abajo. Después hazlo rápido. Busca tirones, sobre todo en Chrome.
4. Haz la prueba de los golpes de scroll sobre el mapa de momentos: pasos de rueda de 120px, 240px y 360px. Cada texto legible durante 5 a 6 golpes normales, ningún momento que se pueda saltar a 360px.
5. Haz la auditoría de legibilidad del peor fotograma: el peor píxel de cada banda bajo el texto, con el velo aplicado, a 3,5:1 de contraste o más.
6. Demuestra que cada entrada se reproduce de verdad (el orden de la cascada puede anularlas sin avisar).
7. Intenta desplazar la página hacia los lados: enlaces de ancla, decoraciones anchas, anchos estrechos.
8. Prueba con el movimiento reducido activado: estados finales visibles, sin ninguna petición del vídeo. Después activa el movimiento reducido CON la página abierta, no solo antes de cargarla: cada elemento dibujado con el scroll se fija en su estado final y los controles de JS se paran.
9. Carga la página sin el vídeo: sigue completa sobre el póster.
10. Revisa la consola del navegador a tamaño de escritorio y de móvil: cero errores.
11. Revisa los rabos de las letras (g, y, p) en cada texto con máscara o recorte al 100 por ciento de zoom.
12. **La pasada con ojos nuevos, al final.** Deja la lista y mira la página como un visitante que llega por primera vez sin ningún contexto. ¿Cada elemento tiene su sitio, o algo flota sin explicación? ¿Hay algún elemento paralelo desigual: un paso sin imagen, una tarjeta con un estilo distinto al de sus hermanas? ¿La página se lee como premium y hecha a medida para esta marca, o algún tramo parece relleno? Arregla lo que vea el ojo nuevo antes de que el usuario la vea. Es un acto distinto de auditar, y detecta lo que las auditorías no pueden.

**Cuando hay un navegador controlable, haz las comprobaciones reales, no aproximaciones.** La vía de Chrome headless de `troubleshooting.md` da control total de un navegador real, y cuatro de las comprobaciones de arriba solo se pueden probar de verdad así: la emulación táctil hace que `(pointer: coarse)` coincida de verdad, la única prueba real de tres de las cinco condiciones de la cabecera fija; la emulación de media activa y desactiva `prefers-reduced-motion` en vivo a mitad de sesión, la única prueba real del requisito de las dos direcciones del paso 8; bloquear la URL del vídeo con `Network.setBlockedURLs` prueba la web completa sin vídeo sin renombrar ningún archivo; y una pulsación y liberación reales del ratón, con un intervalo entre ellas, prueban el momento de mantener pulsado como lo hace un visitante.

Si el entorno permite revisores independientes (un segundo agente, otros ojos), apúntalos también a la construcción terminada. La lista demuestra lo que se te ocurrió comprobar; los revisores encuentran lo que no se te ocurrió.

Informa de lo que encontraste y de lo que arreglaste. La última comprobación es del usuario, pero él nunca debería ser quien encuentre tus fallos.
