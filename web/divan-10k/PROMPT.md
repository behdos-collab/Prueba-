# Prompt · Diván, psicólogos de empresa

Crea una web de una sola página, en español, para **Diván**, un gabinete de **psicólogos de empresa**. Por fuera parece una consulta de terapia. Por dentro es una consultoría estratégica de negocio, marca y equipo para grandes empresas, CEOs, comités de dirección y equipos de marketing.

La idea central es esta: **una pastilla te quita el dolor de cabeza, pero mañana vuelve.** Diván no receta pastillas (logos nuevos, más anuncios, otra agencia, un descuento). Hace terapia a largo plazo: escuchar, diagnosticar, tratar el fondo y acompañar.

**Reglas de contenido:**
- La web vende **problemas y preguntas habituales de las empresas**, nunca servicios ni entregables.
- No menciones packaging, naming, identidad visual, logos ni webs como oferta. Solo pueden aparecer como «pastillas» que no funcionan.
- No reveles qué consultora hay detrás. El cliente lo descubre en la primera sesión.
- Referencia de oferta: una consultoría de escalabilidad para empresas con tres áreas (negocio, marca y cultura/equipo) y con formatos de proyecto, talleres y estratega por cuota. Todo contado con lenguaje clínico: consulta, síntoma, diagnóstico, tratamiento, alta, recaída, paciente, secreto profesional.
- El tono es cercano, seguro y con ironía fina. Nada de jerga de agencia.
- No uses rayas largas (—).

### Diseño
- Tono editorial y calmado: crema, verde salvia y tinta verde oscura.
- Tokens de color:
  - Modo claro: `--paper:#FAF8F5`, `--paper-2:#F5F3EF`, `--card:#FFF`, `--ink:#2D3A2E`, `--ink-2:#5E6A5F`, `--line:#DCD8CE`, `--sage:#3D5A3E`.
  - Modo oscuro: `#141A15`, `#1A211B`, `#1F2720`, `#ECEFE6`, `#A9B3A6`, `#334034`, `#A7C2A5`.
- Tipografía:
  - Titulares en **Fraunces** (300 y 400, con cursiva para el remate de cada titular).
  - Texto en **Helvetica Neue / Hanken Grotesk**, peso 300.
  - Ancho máximo de 1240 px y radios de 18 a 22 px.
- Animaciones suaves al entrar en pantalla. Con movimiento reducido no se anima nada y no hay vídeo.
- Pensada para móvil, sin scroll horizontal. Menú hamburguesa por debajo de 1100 px, con capa a pantalla completa.

### Estructura (en este orden)
1. **Barra fija:**
   - Enlaces a la izquierda: Síntomas, Especialidades, Método, Preguntas.
   - Logo «Diván» centrado, con un icono de diván de línea.
   - Botón «Pedir consulta» a la derecha.
   - Es transparente arriba y pasa a crema al hacer scroll.
2. **Cabecera a pantalla completa:**
   - Vídeo en bucle de un paisaje sereno (lago, banco, árboles en niebla) con velo crema degradado arriba.
   - Píldora «Consulta online · informe en 4 minutos →».
   - H1: «Siéntate. Cuéntanos qué le pasa *a tu empresa.*»
   - Subtítulo: «Psicólogos de empresa para directivos, comités y equipos. Aquí no recetamos pastillas: tratamos lo que hay debajo del dolor de cabeza.»
   - Fila «Motivos de consulta frecuentes», cada motivo en una tipografía distinta: No crecemos · Solo vendemos por precio · El equipo no rema · Sin rumbo · Nadie nos distingue.
3. **Filosofía**, con el título «Una pastilla te quita el dolor de cabeza. *Mañana vuelve.*» Dos columnas:
   - «Lo que te recetan»: un logo nuevo, más anuncios, una web nueva cada tres años, otra agencia u otro director de marketing, un descuento para cerrar el trimestre.
   - «Lo que hacemos aquí»: entender el negocio, poner nombre al problema, tratamiento con hoja de ruta, acompañar a dirección, seguimiento «porque las recaídas existen».
   - Cierre: «Si buscas un presupuesto para un logo, una web y redes sociales, quizá antes te convenga tumbarte un rato.»
4. **Cuadro clínico**, con el título «Trastornos que vemos a diario en consulta»:
   - 10 fichas clicables (TX-01 a TX-10).
   - Cada una abre un panel lateral con cuatro apartados: síntoma, lo que suele haber debajo, pastilla habitual y tratamiento de fondo. El panel tiene el botón «Me pasa. Empezar consulta →», que marca ese síntoma en la consulta.
   - Fichas:
     - Estancamiento crónico
     - Dependencia del descuento
     - Amnesia de propósito
     - Disonancia directiva
     - Síndrome del fundador
     - Síndrome del impostor premium
     - Invisibilidad crónica
     - Hiperactividad táctica
     - Crisis de madurez
     - Vértigo de expansión
5. **Especialidades**, con el título «Tres consultas, *un mismo paciente*»:
   - Tres tarjetas, cada una con su lema, tres frases de cliente entre comillas y etiquetas de lo que tratamos:
     - **Negocio**, «Crecer no es lo mismo que engordar». Etiquetas: modelo de negocio, escalabilidad, plan de crecimiento, internacionalización, financiación, hoja de ruta.
     - **Marca**, «La marca no es lo que dices de ti. Es lo que el mercado cree que eres». Etiquetas: posicionamiento, propuesta de valor, diferenciación, cliente y mercado, competencia, relato.
     - **Equipo**, «Montar una empresa y dirigirla son dos oficios distintos». Etiquetas: cultura, liderazgo, organización y roles, alineación del comité, objetivos, relevo.
   - Debajo, **Formatos de terapia**:
     - Terapia individual: un proyecto.
     - Terapia de grupo: talleres de equipo.
     - Terapia de pareja: socios, fundadores y familias empresarias.
     - Terapeuta de cabecera: estratega por cuota trimestral o anual, sin permanencia.
6. **Método**, «Así es una terapia en Diván», en cuatro pasos:
   - Anamnesis (primera sesión).
   - Diagnóstico (2 a 4 semanas).
   - Tratamiento (a medida).
   - Seguimiento (largo plazo; «el alta llega cuando el problema deja de volver»).
7. **Frases que escuchamos en primera sesión:** dos cintas de citas en movimiento continuo. Ejemplo: «Crecemos, pero no sabemos explicar por qué nos compran.», firmada por «Dirección general · industria».
8. **Consulta online**, un asistente en 6 pasos con barra de progreso, botones Anterior y Siguiente, y un error si falta una respuesta:
   - Paso 1: rol.
   - Paso 2: tamaño de la empresa.
   - Paso 3: síntomas (casillas).
   - Paso 4: desde cuándo.
   - Paso 5: pastillas ya probadas. «Nada todavía» desmarca las demás.
   - Paso 6: relato libre.
   - Al terminar genera un **informe preliminar**:
     - Referencia y fecha.
     - Paciente.
     - Cuadro observado, con causa y tratamiento orientativo.
     - Intensidad de 1 a 5.
     - Nota del gabinete según las pastillas probadas y la duración.
   - Después, un formulario de primera sesión (60 minutos, confidencial):
     - Campos: nombre, cargo, empresa, email corporativo y teléfono.
     - Casilla de privacidad.
     - Envío a un endpoint configurable. Sin endpoint, debe decir claramente que es un prototipo.
9. **Para quién: pacientes habituales.**
   - Perfiles: CEO y dirección general; direcciones de marketing; comités y consejos; fundadores y socios.
   - Bloque de **secreto profesional**: «tus competidores nunca sabrán que estuviste aquí».
10. **Preguntas «Antes de tumbarte»**, en acordeón:
    - ¿Sois psicólogos? («Sí, de empresas…»)
    - ¿Quién hay detrás?
    - ¿Recetáis algo?
    - ¿Cuánto dura una terapia?
    - ¿Qué pasa con lo que escribo?
11. **Cierre:** «El dolor de cabeza *es solo el síntoma.*» con el botón «Empezar consulta online →».
12. **Pie:** «Diván · Psicología de empresa · Tratamos negocios, no personas · Consulta confidencial».

### Técnica
- Un único HTML con CSS y JS propios, sin dependencias. Solo Google Fonts.
- El contenido de las fichas, las opciones y las frases va en arrays de JS para editarlo fácil.
- Accesible:
  - Panel con `role="dialog"`, que se cierra con Escape, con la X y tocando el fondo.
  - Foco visible en todos los elementos interactivos.
  - Contraste AA en claro y en oscuro.
