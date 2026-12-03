/**
 * Contenido editable de la landing.
 *
 * Fuente: data/buas_servicios.json (servicios y portfolio verificados) +
 * HTML de referencia. Todo lo marcado con `// VERIFICAR` es una suposición
 * razonable o un dato inventado para la maqueta: revísalo antes de publicar.
 */

export type Service = {
  id: string
  name: string
  short: string
  claim: string
  from: string
  time: string
  idealIf: string
  items: string[]
  glyph: string
  color: string
}

export const services: Service[] = [
  {
    id: 'estrategia',
    name: 'Estrategia',
    short: 'Estrategia de marca',
    claim: 'Para cuando no sabes si necesitas un logo o una terapia de grupo.',
    from: '2.000 €',
    time: '3–6 semanas',
    idealIf: 'Vas a lanzar, crecer o cambiar de rumbo y no quieres improvisar.',
    items: ['Auditoría de marca', 'Estrategia de negocio', 'Propuesta de valor', 'Arquitectura de marca', 'Personalidad y territorios', 'Workshops estratégicos', 'Hoja de ruta'],
    glyph: '◎',
    color: '#E9E2D3',
  },
  {
    id: 'branding',
    name: 'Branding',
    short: 'Branding e identidad',
    claim: 'Un logo suelto es un ingrediente. Nosotros cocinamos el plato entero.',
    from: '3.000 €',
    time: '6–10 semanas',
    idealIf: 'Tu marca ya no se parece a lo que eres (o nunca se pareció).',
    items: ['Naming', 'Voz y tono', 'Eslogan y mensajes', 'Manifiesto', 'Logotipo e identificadores', 'Código visual', 'Restyling', 'Manual de identidad'],
    glyph: '✳',
    color: '#2A3FF5',
  },
  {
    id: 'web',
    name: 'Web',
    short: 'Web & digital',
    claim: 'Primero decidimos para qué sirve. Después la hacemos bonita. 6 Awwwards lo avalan.',
    from: '3.000 €',
    time: '6–12 semanas',
    idealIf: 'Tu web es un folleto caro que no vende, no posiciona o da vergüenza enseñar.',
    items: ['Web corporativa', 'Landing y one page', 'Tienda online', 'UX y UI', 'Desarrollo a medida', 'Automatización e IA', 'Mantenimiento'],
    glyph: '⌘',
    color: '#C9D6FF',
  },
  {
    id: 'packaging',
    name: 'Packaging',
    short: 'Packaging',
    claim: 'Lo diseñamos y lo producimos. De 500 cajas a una tirada industrial.',
    from: '2.000 €',
    time: '4–10 semanas',
    idealIf: 'Tu producto es mejor que el de al lado, pero en el lineal no lo parece.',
    items: ['Envases y botellas', 'Cajas y etiquetas', 'Ediciones especiales', 'Expositores y PLV', 'Acabados especiales', 'Pruebas y maquetas', 'Producción'],
    glyph: '▣',
    color: '#FFC21A',
  },
  {
    id: 'campanas',
    name: 'Campañas',
    short: 'Campañas y contenido',
    claim: 'Una marca bien hecha que nadie ve es un secreto muy caro.',
    from: '2.000 €',
    time: 'Según campaña',
    idealIf: 'Lanzas algo, abres algo o necesitas que se hable de ti (bien).',
    items: ['Campañas creativas', 'Exterior y gran formato', 'Eventos y activaciones', 'Redes y contenido', 'Foto y audiovisual', 'Motion y vídeo con IA'],
    glyph: '◐',
    color: '#9FE3B4',
  },
]

export type Case = {
  id: string
  client: string
  title: string
  year: string
  tags: string[]
  award?: string
  cover: { bg: string; fg: string; accent: string; kind: 'sphere' | 'stack' | 'dots' | 'repeat' | 'outline' | 'shout'; word: string }
  challenge: string
  did: string
  result: string
}

export const cases: Case[] = [
  {
    id: 'sfera',
    client: 'Sfera Legal',
    title: 'Un despacho que no parece un despacho',
    year: '2024',
    tags: ['Web', 'Branding'],
    award: 'Awwwards HM',
    cover: { bg: '#10213A', fg: '#EEEAE2', accent: '#7FA7FF', kind: 'sphere', word: 'Sfera' },
    challenge: 'Un sector donde todas las webs son la misma foto de un mazo y una balanza.',
    did: 'Identidad y web junto a achos! Barcelona: un sistema sobrio, tipográfico y con movimiento que transmite rigor sin rigidez.',
    result: 'Honorable Mention en Awwwards 2024 y una web que por fin genera contactos cualificados.', // VERIFICAR resultado
  },
  {
    id: 'guernica',
    client: 'Visit Guernica',
    title: 'Turismo cultural sin postal',
    year: '2023',
    tags: ['Branding', 'Web'],
    award: 'Awwwards HM',
    cover: { bg: '#24412B', fg: '#F2EBDD', accent: '#E9C46A', kind: 'stack', word: 'Gernika' },
    challenge: 'Contar una ciudad cargada de historia sin caer en el folclore ni en el tópico.',
    did: 'Identidad de destino y web turística con una narrativa editorial: la ciudad contada por sí misma.',
    result: 'Honorable Mention en Awwwards 2023.',
  },
  {
    id: 'jumo',
    client: 'Jumo · Cítricos Cox',
    title: '16 variedades, un solo sistema',
    year: '2019',
    tags: ['Naming', 'Packaging'],
    cover: { bg: '#FFC21A', fg: '#1B1405', accent: '#2A3FF5', kind: 'dots', word: 'jumo' },
    challenge: 'Lanzar una gama de zumos con 16 variedades sin que el lineal pareciera un arcoíris sin orden.',
    did: 'Naming, identidad y un packaging modular que escala variedad a variedad sin rediseñar nada.',
    result: 'Un sistema que crece solo: cada nuevo sabor se resuelve en horas, no en semanas.', // VERIFICAR
  },
  {
    id: 'ewe',
    client: 'Ewe Nation',
    title: 'Una marca de moda con tribu propia',
    year: '2024',
    tags: ['Web', 'Branding'],
    award: 'Awwwards HM',
    cover: { bg: '#D8D1FF', fg: '#17122E', accent: '#FF4417', kind: 'outline', word: 'EWE' },
    challenge: 'Convertir una comunidad en marca sin perder la actitud que la hizo crecer.',
    did: 'Identidad y web e-commerce con lenguaje propio, pensada para vender y para pertenecer.',
    result: 'Honorable Mention en Awwwards 2024.',
  },
  {
    id: 'chichi',
    client: 'Chi-Chi',
    title: 'Snacks con actitud',
    year: '2023',
    tags: ['Branding', 'Packaging'],
    cover: { bg: '#FF5FA2', fg: '#2A0715', accent: '#FFE14D', kind: 'repeat', word: 'CHI·CHI' },
    challenge: 'Destacar en el pasillo más ruidoso del súper.',
    did: 'Sistema visual expansivo y packaging de reto: un envase que la gente cambia de sitio en el súper.',
    result: 'Una marca reconocible a tres metros del lineal.', // VERIFICAR
  },
  {
    id: 'brut',
    client: 'Brut! Festival',
    title: 'Un festival que grita (con criterio)',
    year: '2024',
    tags: ['Branding', 'Campaña'],
    cover: { bg: '#0D0D0B', fg: '#FF4417', accent: '#EEEAE2', kind: 'shout', word: 'BRUT!' },
    challenge: 'Dar identidad a un evento cultural nuevo con presupuesto de evento cultural nuevo.',
    did: 'Branding para BLANC! y campaña de lanzamiento en exterior, redes y activación.',
    result: 'Una identidad que el público se llevó puesta, literal.', // VERIFICAR
  },
]

export const steps = [
  { n: '01', name: 'Diagnóstico', time: 'Semanas 1–2', text: 'Entendemos el problema real, no el que viene escrito en el briefing. Contexto, competencia y oportunidad.', out: ['Workshop con dirección', 'Auditoría de marca', 'Mapa competitivo'] },
  { n: '02', name: 'Sistema', time: 'Semanas 3–6', text: 'Definimos estrategia, naming, narrativa, identidad y reglas. Un documento operativo, no un PDF decorativo.', out: ['Plataforma de marca', 'Identidad visual y verbal', 'Manual vivo'] },
  { n: '03', name: 'Traducción', time: 'Semanas 6–10', text: 'Bajamos la marca a packaging, web, campañas y puntos de contacto. Donde se juegan las decisiones.', out: ['Web o e-commerce', 'Packaging producido', 'Kit de campaña'] },
  { n: '04', name: 'Activación', time: 'Continuo', text: 'Lanzamos, acompañamos y medimos. Si algo no funciona, lo cambiamos. Sin dramas.', out: ['Lanzamiento', 'Métricas y ajustes', 'Mentoría por horas'] },
]

export const faqs = [
  { q: '¿Cuánto cuesta trabajar con BUAS?', a: 'Proyectos concretos desde 2.000 €. Un proyecto integral (estrategia + identidad + web o packaging) suele moverse entre 8.500 € y 25.000 €. Tras la primera llamada te enviamos una propuesta cerrada, sin letra pequeña.' },
  { q: '¿Cuánto se tarda?', a: 'Una identidad completa, entre 6 y 10 semanas. Una web, entre 6 y 12. Si tienes una fecha que no se mueve (una apertura, una feria), dínoslo el primer día y planificamos hacia atrás.' },
  { q: '¿Solo trabajáis con empresas de Murcia?', a: 'Para nada. Estamos en Murcia, pero trabajamos con clientes de Barcelona, País Vasco, Comunidad Valenciana y Madrid. Las videollamadas existen y el AVE también.' },
  { q: '¿Con quién voy a hablar durante el proyecto?', a: 'Con los dos socios. Siempre. Quien te hace las preguntas es quien diseña la respuesta. Sin account managers ni intermediarios.' },
  { q: 'Solo necesito una web (o un packaging). ¿Os vale?', a: 'Sí. Aunque si vemos que el problema está en otro sitio te lo vamos a decir. Es más barato oírlo ahora que descubrirlo después del lanzamiento.' },
  { q: '¿Qué pasa después de enviar el formulario?', a: 'En menos de 24h laborables te escribe un socio para agendar una llamada de 30 minutos. En 5 días hábiles tienes una propuesta con alcance, plazos y precio.' },
]

export const formOptions = {
  services: services.map((s) => ({ value: s.id, label: s.short })).concat([{ value: 'nose', label: 'Aún no lo sé' }]),
  budget: [
    { value: '<5k', label: 'Menos de 5.000 €' },
    { value: '5-10k', label: '5.000 – 10.000 €' },
    { value: '10-25k', label: '10.000 – 25.000 €' },
    { value: '+25k', label: 'Más de 25.000 €' },
    { value: '?', label: 'Ni idea, orientadme' },
  ],
  when: [
    { value: 'ayer', label: 'Para ayer' },
    { value: '1-3m', label: 'En 1–3 meses' },
    { value: '3-6m', label: 'En 3–6 meses' },
    { value: 'sin-prisa', label: 'Sin prisa, explorando' },
  ],
}

export const contact = {
  email: 'hola@buas.es',
  phone: '931 205 387', // VERIFICAR (dato del HTML de referencia)
}

/**
 * Fotos del equipo para el módulo "Elige tu vibe".
 * Coloca los archivos en /web/public/team/ con estos nombres. Si falta alguno,
 * se muestra la ilustración de los encapuchados en su lugar.
 */
export const vibes = [
  { id: 'rodaje', label: 'Rodaje', caption: 'Modo rodaje — golf, chándal y cero complejos', src: '/team/buas-golf.jpg', bg: '#C9BFB0', alt: 'Los dos socios de BUAS en chándal retro con pasamontañas azul y gris y palos de golf' },
  { id: 'reunion', label: 'Reunión', caption: 'Modo reunión — traje, abrigo y alfombra persa', src: '/team/buas-traje.jpg', bg: '#E2BF94', alt: 'Los dos socios de BUAS con abrigo y traje y pasamontañas azul y gris' },
  { id: 'retrato', label: 'Retrato', caption: 'Modo retrato — blanco, negro y mirada de propuesta cerrada', src: '/team/buas-retrato.jpg', bg: '#0d0d0b', alt: 'Retrato en blanco y negro de los dos socios de BUAS con pasamontañas negro y gris' },
  { id: 'domingo', label: 'Domingo', caption: 'Modo domingo — tenis en tierra batida, cuarto set', src: '/team/buas-tenis.jpg', bg: '#D9824F', alt: 'Los dos socios de BUAS en chándales brillantes azul y amarillo con raquetas en una pista de tenis' },
]
