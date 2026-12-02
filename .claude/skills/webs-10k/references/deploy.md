# Publicar: el flujo

De la carpeta a la web en vivo con un comando. El orden importa, porque las etiquetas og necesitan la URL en vivo antes de crear el zip.

## La charla de costes honestos (en la configuración, y otra vez antes de gastar)

Se habla de dinero ANTES de que el dinero se mueva, siempre:

- Una imagen de cabecera cuesta unos 2 créditos con los valores por defecto probados.
- Un vídeo de cabecera cuesta aproximadamente entre 10 y 55 créditos según el modelo de vídeo elegido; consulta antes las cifras exactas. El conector ofrece varios modelos de vídeo, y los dos extremos de ese rango son de primer nivel a día de hoy. La elección, y cómo presentarla con honestidad, está en la sección de consulta de costes de `prompt-laws.md`.
- El precio exacto de cada generación se puede consultar GRATIS antes de gastar con `get_cost: true`. Consulta todo antes: planos sueltos, imágenes de apoyo y cadenas enteras; la comparación de modelos está en la sección de consulta de costes de `prompt-laws.md`. Presenta el total con palabras sencillas antes de generar.
- Empieza con la prueba gratuita de Higgsfield. Da para construir una primera web de recorrido único, con una repetición incluida, y una primera web real se ha publicado solo con créditos de prueba. Un modelo de vídeo más barato estira la prueba todavía más, de un plano a varios. Se pasa a un plan de pago cuando se construyen más webs o se va a lo grande; consulta los planes actuales en https://higgsfield.ai en lugar de fiarte de un número escrito aquí. Dilo todo claro para que el usuario pueda planificar.
- Si el usuario eligió en la Fase 1 otra vía para generar (otro generador, o generarlo él por su cuenta, o sus propias fotos), adapta estos puntos a esa vía y no hables de créditos de Higgsfield.
- El hosting va aparte: una web estática funciona en casi cualquier hosting, y servicios como Netlify, Vercel, Cloudflare Pages o GitHub Pages tienen planes gratuitos que bastan para empezar. Consulta los precios actuales del que elija el usuario en lugar de fiarte de un número escrito aquí. Publicar y volver a publicar no cuesta nada.

## Paso 0: Conectar el destino (solo la primera vez)

Si el destino elegido en la Fase 10 ya responde (un conector, una CLI con sesión iniciada o un repositorio con permiso de escritura), salta al Paso 1 sin decir nada sobre la instalación. Si no, ayuda al usuario a conectarlo con lo mínimo: la CLI oficial del servicio, el conector que ya tenga o el acceso a su servidor. Las cuentas y las credenciales las crea y las introduce él. Confirma con una lectura inofensiva que el acceso funciona antes de publicar nada. Si el usuario solo quiere la carpeta, sáltate este paso y el 3: entrégale el zip del Paso 2.

## Paso 1: Decide la dirección y después actualiza las etiquetas og

Primero, ¿dónde va a vivir la web? Mira antes de preguntar: si el destino lo permite, lista los dominios de la cuenta. Si uno pertenece claramente a esta marca (el nombre coincide con la web que acabas de construir), propónlo por su nombre y pregunta: "Veo [el dominio] en tu cuenta. ¿Quieres la web ahí, o primero en una dirección temporal gratuita?" Nunca des por hecha la coincidencia, aunque sea obvia; el dominio es suyo y la decisión también. Un dominio registrado hace unos minutos puede tardar un poco en aparecer: si el dominio que el usuario acaba de comprar todavía no está en la lista, espera un minuto y vuelve a listar antes de preguntar. Si ningún dominio de la cuenta encaja, pregunta si tiene uno en mente o quiere el subdominio temporal gratuito. Un subdominio temporal es una opción real, no una peor: le deja ver la web en vivo hoy y conectar un dominio después.

Después actualiza las etiquetas. `og:image` y `og:url` necesitan URL absolutas. Busca el comentario `<!-- DEPLOY STEP -->` que dejaste al construir y actualiza las dos con la URL en vivo elegida. Si vas por la dirección temporal, crea primero la web en el destino y genera el subdominio gratuito, para que la dirección exista. Haz todo esto ANTES de comprimir, o la página publicada llevará etiquetas de vista previa muertas.

Actualiza con la herramienta de edición, nunca con un comando de una línea en la terminal. Un buscar y reemplazar por script puede leer el archivo UTF-8 con la codificación equivocada y estropear todos los caracteres especiales de la página (en español, las tildes, la ñ, los signos ¿ y ¡). La recuperación, si pasa de todos modos, está en `troubleshooting.md`.

## Paso 2: Comprime el CONTENIDO, no la carpeta

El nivel superior del zip debe ser `index.html` directamente, con `assets/` al lado. Si comprimes la carpeta del proyecto, todo queda un nivel más abajo y la web en vivo muestra una lista de directorios o un 404.

Excluye las carpetas de revisión, los vídeos en bruto y cualquier cosa que no deba subirse. Si los archivos en bruto se guardaron fuera de la carpeta que se publica, como se indica, el zip es simplemente el contenido de la carpeta tal cual.

Ejemplo en Mac/Linux (contenido, no carpeta), ejecutado dentro de la carpeta del proyecto:

```
zip -r ../web.zip index.html assets
```

Ejemplo en Windows PowerShell:

```
Compress-Archive -Path .\index.html, .\assets -DestinationPath ..\web.zip -Force
```

Deja el zip también fuera de la carpeta que se publica.

## Paso 3: Crea la web y publícala

1. Si la web todavía no existe en el destino, créala en la dirección elegida en el Paso 1. Si el dominio es del usuario, explícale en palabras sencillas qué registro DNS tiene que apuntar, o hazlo tú si el destino lo gestiona.
2. Sube el contenido con la herramienta del destino (CLI, conector, push al repositorio o subida del zip).
3. Las subidas grandes están bien: una publicación con un vídeo de cabecera tarda unos segundos por cada pocos MB. No es instantáneo, y es normal.

## Paso 4: Verifica tú la web en vivo (antes de decirle al usuario que está hecha)

- La página carga por HTTPS con un 200.
- La URL del vídeo responde (pídela directamente).
- La consola del navegador está limpia en la URL en vivo.
- Recorre la cabecera con el scroll en la web en vivo: la descarga como Blob debería hacer que los saltos funcionen incluso en servidores sin soporte de Range, pero confírmalo.

**Un dominio propio recién estrenado necesita un rato para asentarse.** Que el dominio se apunte es rápido, pero el certificado HTTPS (el candado) puede tardar unos minutos en emitirse en un dominio que nunca ha servido una web, y a veces más. Si el navegador muestra un aviso de seguridad justo después de la primera publicación, es el certificado que todavía se está emitiendo, no una web rota. Díselo claro al usuario, espera unos minutos y vuelve a comprobar antes de dar la web por terminada. Los subdominios temporales ya vienen con el candado funcionando.

## Paso 5: Las cifras de velocidad (mide y después enseña)

Justo después de la verificación en vivo, mide la web en vivo y apunta los números. Son la prueba de que la web es rápida, y el usuario los va a necesitar. Mide sobre la URL en vivo:

- **El peso total de la página sin contar el vídeo.** Una construcción sana se queda en decenas de KB.
- **El tiempo de carga de la página.** Una construcción sana carga en bastante menos de un segundo.
- **El tamaño del vídeo y lo que tarda en llegar detrás del anillo de carga.** Un plano único llega en unos segundos con una conexión normal; un recorrido encadenado tarda más. Todo ello mientras la página ya se puede usar del todo.

**Cómo medir, en concreto.** Dos opciones listas para usar:

- Tiempos con curl sobre la URL en vivo: `curl -s -o /dev/null -w "TTFB %{time_starttransfer}s, total %{time_total}s, %{size_download} bytes\n" https://la-url-en-vivo/` (en Windows usa `curl.exe`, y `-o NUL` también funciona). Ejecútalo contra la página y contra la URL del vídeo para tener tamaños y tiempos.
- O abre la URL en vivo con la herramienta de navegador y lee los tiempos de navegación: `performance.getEntriesByType('navigation')[0].loadEventEnd` para el tiempo de carga, y `performance.getEntriesByType('resource')` para el `transferSize` de cada archivo.

Solo mediciones reales. Nunca presentes una estimación como si fuera una medición.

Presenta los números al usuario junto con el argumento de estructura, porque juntos responden a la objeción número uno de las webs cinematográficas ("bonita, pero seguro que lenta, seguro que con un servidor malo"): estas webs son archivos estáticos. Sin framework, sin paso de compilación, sin código de servidor, así que no hay servidor que pueda ser malo. El vídeo llega por streaming detrás de un póster y un anillo de progreso honesto, y las pantallas pequeñas nunca descargan la versión pesada. Apunta los números para que el usuario pueda citárselos a su propio cliente.

## Paso 6: La prueba del usuario en sus dispositivos

Dale al usuario el enlace en vivo y pídele que pruebe la web en el ordenador Y en su móvil, con su conexión real, no solo en localhost. Pídele que revise el scroll al principio y al final de la cabecera en concreto, en Chrome, que es donde primero se notan los tirones. Sus ojos y sus aparatos detectan lo que las auditorías no pueden.

## Paso 7: Iterar es barato

Cambia los archivos, vuelve a comprimir, vuelve a publicar. Un comando. No tengas miedo a las rondas de pulido; el bucle no cuesta más que un minuto. Vuelve a verificar la página en vivo después de cada publicación (una caché antigua puede mostrar la versión anterior; fuerza la recarga o comprueba un texto que sepas que ha cambiado).
