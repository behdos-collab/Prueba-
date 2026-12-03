import { gsap } from 'gsap'
import { cases, type Case } from '../content'
import { $, reduced } from '../core/env'

/** Póster tipográfico generativo por proyecto (sustituible por foto/vídeo real) */
export function poster(c: Case) {
  const { bg, fg, accent, kind, word } = c.cover
  const vars = `--bg-c:${bg};--fg-c:${fg};--ac-c:${accent}`
  let inner = ''
  switch (kind) {
    case 'sphere': inner = `<i class="poster__ball"></i><span class="poster__word">${word}</span>`; break
    case 'stack': inner = `<div><span class="poster__word">${word}</span><span class="poster__word">${word}</span><span class="poster__word">${word}</span></div>`; break
    case 'dots': {
      const pal = ['#FF4417', '#2A3FF5', '#1B1405', '#FFFFFF', '#3FA34D', '#E23E9B', '#FF9B1A', '#7C4DFF']
      inner = `<div class="poster__grid">${Array.from({ length: 16 }, (_, i) => `<i style="--dot:${pal[(i * 5) % pal.length]}"></i>`).join('')}</div><span class="poster__word">${word}</span>`
      break
    }
    case 'repeat': inner = `<div>${Array.from({ length: 7 }, () => `<span class="poster__word">${word} ${word}</span>`).join('')}</div>`; break
    case 'outline': inner = `<span class="poster__word">${word}</span><span class="poster__word">${word}</span>`; break
    case 'shout': inner = `<span class="poster__word">${word}</span>`; break
  }
  return `<div class="poster poster--${kind}" style="${vars}"><div class="poster__meta"><span>${c.client}</span><span>${c.year}</span></div>${inner}</div>`
}

export function renderWork() {
  const track = $('[data-work-track]')
  track.innerHTML = cases.map((c, i) => `
    <a class="case" href="/caso.html?c=${c.id}" data-transition="${c.client.split(' ·')[0]}<em>.</em>" data-cursor="Ver caso" data-case-index="${i}">
      <div class="case__cover">
        ${c.award ? `<span class="case__award mono">★ ${c.award}</span>` : ''}
        <div class="case__poster">${poster(c)}</div>
      </div>
      <div class="case__info">
        <h3 class="case__client">${c.client}</h3><span class="case__year mono">${c.year}</span>
        <p class="case__title">${c.title}</p>
        <ul class="case__tags mono">${c.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
      </div>
    </a>`).join('') + `
    <a class="case case--cta" href="#contacto" data-preselect="" data-cursor="¡Vamos!">
      <div class="case__cover"><p>¿El próximo<br/>caso es <em class="serif">el tuyo?</em></p></div>
      <div class="case__info"><h3 class="case__client">Tu marca</h3><span class="case__year mono">2027</span><p class="case__title">Pide propuesta en 2 minutos</p></div>
    </a>`
  const total = document.querySelector('[data-work-total]')
  if (total) total.textContent = String(cases.length).padStart(2, '0')
}

/** Scroll horizontal fijado (desktop) con skew por velocidad y contador */
export function initWork() {
  const sec = document.querySelector<HTMLElement>('[data-work]')!
  const track = $('[data-work-track]', sec)
  const progress = document.querySelector('[data-work-progress]')
  const mm = gsap.matchMedia()
  mm.add('(min-width: 901px)', () => {
    if (reduced) return
    const dist = () => track.scrollWidth - innerWidth
    const covers = track.querySelectorAll<HTMLElement>('.case__poster')
    const cards = track.querySelectorAll<HTMLElement>('.case')
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (s) => {
          const n = Math.min(cases.length, Math.floor(s.progress * cases.length) + 1)
          if (progress) progress.textContent = String(n).padStart(2, '0')
          const v = gsap.utils.clamp(-6, 6, s.getVelocity() / -400)
          gsap.to(cards, { skewX: v, duration: 0.5, ease: 'power3', overwrite: 'auto' })
          gsap.to(cards, { skewX: 0, duration: 0.8, ease: 'power3', delay: 0.15, overwrite: false })
        },
      },
    })
    // parallax interno de cada póster
    covers.forEach((c) => gsap.fromTo(c, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: c.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }))
    return () => gsap.set(track, { x: 0 })
  })
}
