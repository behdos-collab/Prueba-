Crea una web de una sola página en español para **Diván**, un gabinete de **psicólogos de empresa**. Parece una consulta de terapia, pero es una consultoría estratégica de negocio, marca y equipo para grandes empresas, CEOs, comités y equipos de marketing.

**Idea central:** una pastilla te quita el dolor de cabeza, pero mañana vuelve. Diván no receta pastillas (logo nuevo, más anuncios, otra agencia, un descuento). Hace terapia a largo plazo: escuchar, diagnosticar, tratar el fondo y acompañar.

**Reglas:**
- Vende problemas y preguntas habituales de empresa, nunca servicios.
- No ofrezcas packaging, naming, identidad, logos ni webs; solo aparecen como pastillas que no funcionan.
- No reveles qué consultora hay detrás.
- Lenguaje clínico: consulta, síntoma, diagnóstico, tratamiento, alta, recaída, secreto profesional.
- Tono cercano, seguro y con ironía fina. Sin rayas largas.

**Diseño:**
- Editorial y calmado. Claro: crema #FAF8F5, tinta #2D3A2E, salvia #3D5A3E. Modo oscuro: #141A15, texto #ECEFE6, acento #A7C2A5.
- Titulares en Fraunces con remate en cursiva; texto en Hanken Grotesk 300.
- Animaciones suaves al hacer scroll, respetando el movimiento reducido.
- Pensada para móvil, sin scroll lateral, con menú hamburguesa.

**Secciones:**
1. **Barra fija:** enlaces Síntomas, Especialidades, Método y Preguntas; logo «Diván» centrado; botón «Pedir consulta». Transparente arriba y crema al hacer scroll.
2. **Cabecera a pantalla completa:**
   - Vídeo en bucle de un lago en niebla con un banco, bajo un velo crema.
   - Píldora «Consulta online · informe en 4 minutos».
   - H1: «Siéntate. Cuéntanos qué le pasa *a tu empresa.*»
   - Subtítulo: «Psicólogos de empresa para directivos, comités y equipos. Aquí no recetamos pastillas: tratamos lo que hay debajo del dolor de cabeza.»
   - Fila «Motivos de consulta frecuentes»: No crecemos · Solo vendemos por precio · El equipo no rema · Sin rumbo · Nadie nos distingue.
3. **Filosofía**, «Una pastilla te quita el dolor de cabeza. *Mañana vuelve.*», en dos columnas:
   - «Lo que te recetan»: logo nuevo, anuncios, web nueva, otra agencia, descuento.
   - «Lo que hacemos aquí»: entender el negocio, poner nombre al problema, tratamiento con hoja de ruta, acompañar a dirección, seguimiento.
4. **Cuadro clínico:**
   - 10 fichas (TX-01 a TX-10): Estancamiento crónico, Dependencia del descuento, Amnesia de propósito, Disonancia directiva, Síndrome del fundador, Impostor premium, Invisibilidad crónica, Hiperactividad táctica, Crisis de madurez, Vértigo de expansión.
   - Cada ficha abre un panel con síntoma, causa, pastilla habitual y tratamiento de fondo, y el botón «Me pasa», que marca ese síntoma en la consulta.
5. **Especialidades**, «Tres consultas, *un mismo paciente*»:
   - Negocio («Crecer no es lo mismo que engordar»): escalabilidad, crecimiento, internacionalización, financiación.
   - Marca («La marca no es lo que dices de ti, es lo que el mercado cree que eres»): posicionamiento, propuesta de valor, diferenciación.
   - Equipo («Montar una empresa y dirigirla son dos oficios distintos»): cultura, liderazgo, roles, comité.
   - Cada área lleva tres frases de cliente entre comillas.
   - Formatos de terapia:
     - Individual: un proyecto.
     - De grupo: talleres.
     - De pareja: socios y familias empresarias.
     - Terapeuta de cabecera: estratega por cuota, sin permanencia.
6. **Método:** Anamnesis, Diagnóstico (2 a 4 semanas), Tratamiento (a medida) y Seguimiento («el alta llega cuando el problema deja de volver»).
7. **Frases de primera sesión:** cintas de citas en movimiento. Ejemplo: «Crecemos, pero no sabemos explicar por qué nos compran.»
8. **Consulta online:**
   - Asistente de 6 pasos con progreso y validación: rol, tamaño, síntomas, duración, pastillas ya probadas («Nada todavía» desmarca el resto) y relato libre.
   - Genera un informe preliminar: referencia, cuadro observado, intensidad de 1 a 5 y nota del gabinete.
   - Después, formulario de cita (nombre, cargo, empresa, email, teléfono y privacidad) que envía a un endpoint configurable. Sin endpoint, avisa de que es un prototipo.
9. **Pacientes habituales:** CEO, marketing, comités y fundadores. Bloque de secreto profesional.
10. **Preguntas «Antes de tumbarte»:** ¿Sois psicólogos? («Sí, de empresas»), ¿Quién hay detrás?, ¿Recetáis algo?, ¿Cuánto dura?, ¿Qué pasa con lo que escribo?
11. **Cierre y pie:**
    - «El dolor de cabeza *es solo el síntoma.*» con botón a la consulta.
    - Pie: «Diván · Psicología de empresa».

**Técnica:**
- Un único HTML sin dependencias, solo Google Fonts.
- El contenido va en arrays de JS.
- Accesible: el panel se cierra con Escape, con la X y tocando el fondo; contraste AA.
