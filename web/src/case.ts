import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './styles/base.css'
import './styles/components.css'
import './styles/sections.css'
import './styles/extras.css'

import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { cases } from './content'
import { initScroll } from './core/scroll'
import { initTransitions } from './core/transition'
import { initCursor } from './ui/cursor'
import { initMagnetic } from './ui/magnetic'
import { initClock } from './ui/clock'
import { poster } from './sections/work'
import { reduced } from './core/env'

gsap.registerPlugin(SplitText)

const id = new URLSearchParams(location.search).get('c')
const i = Math.max(0, cases.findIndex((c) => c.id === id))
const c = cases[i]
const next = cases[(i + 1) % cases.length]
document.title = `${c.client} — ${c.title} · BUAS®`

const main = document.querySelector<HTMLElement>('[data-case-page]')!
main.innerHTML = `
  <header class="cp-head">
    <p class="label mono"><span>Caso ${String(i + 1).padStart(2, '0')}/${String(cases.length).padStart(2, '0')}</span> ${c.tags.join(' · ')}</p>
    <h1 class="cp-title" data-cp-title>${c.client}<em class="serif">.</em></h1>
    <p class="cp-sub">${c.title}</p>
    <dl class="cp-meta mono">
      <div><dt>Año</dt><dd>${c.year}</dd></div>
      <div><dt>Servicios</dt><dd>${c.tags.join(', ')}</dd></div>
      ${c.award ? `<div><dt>Reconocimiento</dt><dd>★ ${c.award}</dd></div>` : ''}
      <div><dt>Equipo</dt><dd>Los dos encapuchados</dd></div>
    </dl>
  </header>
  <div class="cp-cover" data-cp-cover><div class="case__poster">${poster(c)}</div></div>
  <section class="cp-body">
    <div class="cp-block"><h2>El reto</h2><p>${c.challenge}</p></div>
    <div class="cp-block"><h2>Qué hicimos</h2><p>${c.did}</p></div>
    <div class="cp-block"><h2>Resultado</h2><p>${c.result}</p></div>
    <p class="cp-note">Galería completa del proyecto: pendiente de subir fotografía y vídeo del caso.</p>
  </section>
  <div class="cp-cta">
    <a href="/#contacto" class="btn btn--acc" data-magnetic data-transition="¿Hablamos<em>?</em>"><span class="btn__roll" data-text="Quiero algo así">Quiero algo así</span><span class="btn__arrow">→</span></a>
    <span class="mono" style="color:var(--muted)">Respuesta en 24h laborables</span>
  </div>
  <a class="cp-next" href="/caso.html?c=${next.id}" data-transition="${next.client.split(' ·')[0]}<em>.</em>" data-cursor="Siguiente">
    <small class="mono">Siguiente caso →</small><span>${next.client}</span>
  </a>`

initScroll()
initTransitions()
initCursor()
initMagnetic()
initClock()

if (!reduced) {
  const s = new SplitText('[data-cp-title]', { type: 'chars', mask: 'chars' })
  gsap.timeline({ delay: 0.35, defaults: { ease: 'expo.out' } })
    .from(s.chars, { yPercent: 110, duration: 1.2, stagger: 0.03 })
    .from('.cp-sub, .cp-meta, .cp-head .label', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.3)
    .from('[data-cp-cover]', { clipPath: 'inset(30% 10% 0% 10% round 24px)', duration: 1.6, ease: 'expo.inOut' }, 0.2)
}
