# El paquete de diseño

El único entregable del Bucle del Director Creativo de la Fase 5. Un documento que recoge cada decisión creativa, escrito completo ANTES de cualquier generación, y que consume la construcción en la Fase 8. Quien lo coja no debería necesitar nada más para construir la página correcta. Se escribe en español.

Lo rigen dos reglas:

- **Cada línea de texto del paquete se publica tal cual.** El paquete es donde se escribe; la construcción es donde se coloca. Las pasadas de construcción colocan exactamente las líneas escritas y nunca las parafrasean.
- **Los números son puntos de partida.** Los rangos de las bandas y los números de las mesetas son puntos de partida etiquetados. La prueba de los golpes de scroll de `scrub-pipeline.md` los valida después, y los rangos se mueven si la prueba lo dice.

El Nivel 1 lleva el mismo paquete, recortado: menos bandas, mismas secciones.

## 1. La premisa de la marca

Un párrafo corto construido sobre UNA palabra o idea real del mundo del tema, y toda la web enseña y vende esa única idea. Cada sección, el momento interactivo y la frase de cierre están a su servicio. Si una sección no sirve a la premisa, no pertenece a la página.

## 2. La paleta como tokens CSS

Sacada del mundo del vídeo, para que la página y el vídeo se lean como un mismo lugar. Antes de generar, el paquete nombra la dirección de la paleta a partir del mundo del guion; los valores exactos de los tokens se cierran a partir del vídeo aprobado, después de su control. Roles con nombre, listos para pegar en la construcción:

```css
:root{
  --canvas:#___;        /* fondo de la página, teñido hacia el etalonaje del vídeo, nunca negro o blanco puro */
  --panel:#___;         /* tarjetas y superficies elevadas */
  --accent:#___;        /* la llamada a la acción y el énfasis puntual */
  --accent-hover:#___;  /* el estado hover del acento */
  --accent-muted:#___;  /* el acento casi imperceptible: bordes, brillos, partículas */
  --text-secondary:#___;
  --text-primary:#___;
}
```

## 3. El trío tipográfico

Una tipografía de titulares fresca, una tipografía de texto tranquila y una monoespaciada para etiquetas pequeñas. Nunca Inter ni Roboto para titulares. Elige tipografías del mundo de la marca en lugar de un recurso habitual. Comprueba que todas tienen los caracteres del español (tildes, ñ, ¿, ¡). Nombra cada tipografía y los pesos exactos que se usan.

## 4. El mapa de bandas

Una tabla, una fila por banda de la cabecera:

| Banda | Rango (punto de partida) | Momento del vídeo | Texto (tal cual) | Entrada |
|---|---|---|---|---|
| 1 | 0.00 a 0.14 | lo que está haciendo el vídeo | "Las palabras exactas." | una entrada con nombre |
| 2 | 0.16 a 0.32 | ... | "..." | ... |

- **Rango:** un punto de partida etiquetado en progreso de scroll, validado después por la prueba de los golpes de scroll.
- **Momento del vídeo:** lo que muestra el vídeo mientras esta banda está activa, para que la maquetación deje libre el carril de la acción.
- **Texto:** las palabras finales exactas, en el registro de la marca.
- **Entrada:** una entrada con nombre por banda, que hace eco del momento del vídeo (el principio del eco de `scrub-pipeline.md`).

## 5. El bloque de texto de la cabecera fija

El texto compuesto para los visitantes que reciben la cabecera fija (móviles, movimiento reducido): titular, subtítulo y llamada a la acción, escritos para sostenerse sobre el póster o el fotograma final sin ningún recorrido detrás.

## 6. El esquema de debajo de la cabecera

Las secciones de después del asentamiento, en orden, cada una con su texto tal cual. Cada sección lleva a UN ancla de llamada a la acción. El esquema incluye:

- El momento interactivo y en qué sección vive.
- Las preguntas frecuentes, que responden a las objeciones reales encontradas en la investigación, con las palabras de los compradores.
- El texto de las citas o testimonios.
- Los textos del formulario: etiquetas, texto de ejemplo, texto del botón y el estado de éxito, más cómo se gestiona el formulario en una web estática (estado de éxito solo con JS, enlace mailto, un servicio de formularios gratuito o ningún formulario; las opciones están en la Fase 8 de la skill).
- El pie de página, con la indicación de marca ficticia cuando la marca es inventada.

## 7. El plan de la capa vectorial

Los elementos SVG que vas a dibujar a mano (motivos, líneas que se dibujan solas, separadores), las partículas casi imperceptibles y dónde vive cada uno en la página. Todo respeta el movimiento reducido: se muestran los estados finales y se paran las animaciones.

## 8. La lista de ingeniería

Nombra el estándar completo para que la construcción no pueda recordarlo a medias: la descarga como Blob con el anillo de carga, la interpolación normalizada por dt, los saltos controlados, las escrituras en el DOM solo cuando cambian, el ritmo de bandas con la prueba de los golpes de scroll, el sistema de legibilidad de cuatro capas, las cinco condiciones de la cabecera fija vivas con listeners de cambio, la web completa sin vídeo y el suelo de calidad, todo en `scrub-pipeline.md`, más el estándar de web animada de arriba abajo de la Fase 8 de la skill.

## 9. La línea del control de textos

Termina el paquete con el control, dicho para que la construcción lo herede: cada línea que ve el visitante de las de arriba se publica tal cual, y la página construida debe pasar el control de búsqueda de la Fase 9 (cero rayas largas, cero palabras de plantilla, más el repaso del texto corrido en busca de señales de IA) antes de que nadie la vea. Los recursos de marca deliberados escritos en este paquete (un trío diseñado, un golpe cortante planeado) son oficio y se quedan; el repaso busca lo que se coló sin invitación.
