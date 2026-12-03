/**
 * Sistema de ilustración BUAS — trazo a mano, tinta + azul pasamontañas.
 * Todas las ilustraciones son SVG en línea: pesan casi nada, escalan y se
 * pueden "dibujar" al entrar en pantalla (stroke-dashoffset).
 * Atributo `data-draw` en los trazos que se animan.
 */

const S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'

export const ill = {
  /** Los dos encapuchados (azul + gris) */
  duo: `<svg viewBox="0 0 260 200" role="img" aria-label="Ilustración de dos personajes con pasamontañas">
    <g transform="rotate(-6 80 110)">
      <path d="M30 170 C22 120 26 60 78 44 C130 30 150 82 142 128 C138 152 132 168 126 176" fill="var(--acc)" stroke="currentColor" stroke-width="3"/>
      <path d="M34 92 C60 84 104 82 136 90 C136 104 132 112 120 114 C96 118 58 118 40 112 C32 106 32 98 34 92 Z" fill="#0d0d0b" ${S} data-draw/>
      <path d="M56 100 h20 M94 100 h24" stroke="#eeeae2" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="86" cy="142" rx="12" ry="8" fill="#3a2a22" stroke="currentColor" stroke-width="3"/>
      <path d="M46 60 C52 56 58 54 64 54 M50 74 c4-2 8-3 12-3" ${S} stroke-opacity=".35" data-draw/>
    </g>
    <g transform="rotate(7 190 116)">
      <path d="M130 178 C124 128 132 74 182 62 C232 52 248 100 240 142 C236 162 232 172 228 180" fill="#8a8a84" stroke="currentColor" stroke-width="3"/>
      <path d="M140 104 C164 98 210 98 236 106 C236 120 230 128 218 128 C196 130 160 130 146 124 C138 118 138 110 140 104 Z" fill="#0d0d0b" ${S}/>
      <circle cx="166" cy="114" r="11" fill="none" stroke="#f2d16b" stroke-width="3.5"/><circle cx="208" cy="114" r="11" fill="none" stroke="#f2d16b" stroke-width="3.5"/><path d="M177 114 h20" stroke="#f2d16b" stroke-width="3"/>
      <circle cx="166" cy="115" r="2.6" fill="#eeeae2"/><circle cx="208" cy="115" r="2.6" fill="#eeeae2"/>
      <path d="M176 152 c6 -6 18 -6 24 0 c-6 8 -18 8 -24 0Z" fill="#3a2a22" stroke="currentColor" stroke-width="3"/>
    </g>
  </svg>`,

  /** Cabeza de tigre (el rival) */
  tiger: `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M22 40 L18 14 L42 28 M98 40 L102 14 L78 28" ${S} data-draw/>
    <path d="M60 22 C30 22 16 46 18 70 C20 96 40 108 60 108 C80 108 100 96 102 70 C104 46 90 22 60 22 Z" ${S} data-draw/>
    <path d="M44 58 l10 4 M76 58 l-10 4 M60 30 v12 M50 32 l4 10 M70 32 l-4 10 M24 62 l12 2 M96 62 l-12 2 M26 78 l12 -2 M94 78 l-12 -2" ${S} data-draw/>
    <path d="M52 80 L60 88 L68 80 Z M60 88 v8 M50 98 c6 4 14 4 20 0" ${S} data-draw/>
  </svg>`,

  arrow: `<svg viewBox="0 0 140 90" aria-hidden="true"><path d="M8 20 C40 4 70 10 74 34 C78 56 44 62 46 44 C48 26 92 30 120 70 M104 70 L121 72 L122 54" ${S} data-draw/></svg>`,

  scribble: `<svg viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"><path d="M262 22 C200 0 60 4 22 38 C-6 64 50 96 150 96 C250 96 296 70 280 40 C268 18 200 10 150 12" ${S} stroke-width="3.5" data-draw/></svg>`,

  underline: `<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C80 6 160 4 296 10 M40 20 C120 14 200 14 260 18" ${S} data-draw/></svg>`,

  bang: `<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 8 C14 30 16 56 20 80" ${S} stroke-width="9" data-draw/><circle cx="20" cy="104" r="8" fill="currentColor"/></svg>`,

  sparkle: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 C32 22 38 28 56 30 C38 32 32 38 30 56 C28 38 22 32 4 30 C22 28 28 22 30 4 Z" fill="currentColor"/></svg>`,

  club: `<svg viewBox="0 0 60 160" aria-hidden="true"><path d="M44 6 L22 136 M22 136 C18 148 30 152 44 148 L48 140 L24 132" ${S} data-draw/></svg>`,

  racket: `<svg viewBox="0 0 90 170" aria-hidden="true"><ellipse cx="45" cy="50" rx="34" ry="44" ${S} data-draw/><path d="M45 94 V160 M24 30 h42 M18 50 h54 M24 70 h42 M35 10 v80 M55 10 v80" ${S} stroke-width="1.6" stroke-opacity=".6"/></svg>`,

  /** Pegatina circular con texto en curva */
  badge: (text: string, center = '!') => `<svg viewBox="0 0 160 160" aria-hidden="true">
    <defs><path id="bc-${text.length}" d="M80 80 m-58 0 a58 58 0 1 1 116 0 a58 58 0 1 1 -116 0"/></defs>
    <circle cx="80" cy="80" r="76" fill="var(--acc)"/>
    <text font-family="JetBrains Mono Variable, monospace" font-size="13" font-weight="600" letter-spacing="3.2" fill="#fff"><textPath href="#bc-${text.length}">${text}</textPath></text>
    <text x="80" y="104" text-anchor="middle" font-family="Instrument Serif, serif" font-style="italic" font-size="72" fill="#fff">${center}</text>
  </svg>`,
}
