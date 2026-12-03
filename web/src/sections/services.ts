import { gsap } from 'gsap'
import { services } from '../content'
import { $, finePointer } from '../core/env'
import { preselect } from './form'

export function renderServices() {
  const list = $('[data-services]')
  list.innerHTML = services.map((s, i) => `
    <li class="svc__item" data-svc="${s.id}">
      <button class="svc__row" type="button" aria-expanded="false" aria-controls="svc-${s.id}">
        <span class="svc__n mono">0${i + 1}</span>
        <span class="svc__name">${s.name}</span>
        <span class="svc__meta mono"><b>Desde ${s.from}</b><span>${s.time}</span></span>
        <span class="svc__plus" aria-hidden="true">+</span>
      </button>
      <div class="svc__panel" id="svc-${s.id}" role="region"><div>
        <div class="svc__body">
          <div class="svc__claim">${s.claim}<p class="svc__ideal"><b>Ideal si…</b> ${s.idealIf}</p></div>
          <ul class="svc__list">${s.items.map((t) => `<li>${t}</li>`).join('')}</ul>
          <div class="svc__cta">
            <a href="#contacto" class="btn btn--acc" data-preselect="${s.id}" data-magnetic="0.2"><span class="btn__roll" data-text="Quiero esto">Quiero esto</span><span class="btn__arrow">→</span></a>
            <span class="mono" style="opacity:.6">Propuesta en 5 días</span>
          </div>
        </div>
      </div></div>
    </li>`).join('')
}

export function initServices() {
  const items = document.querySelectorAll<HTMLElement>('.svc__item')
  items.forEach((it) => {
    const btn = it.querySelector<HTMLButtonElement>('.svc__row')!
    btn.addEventListener('click', () => {
      const open = !it.classList.contains('is-open')
      items.forEach((o) => { o.classList.remove('is-open'); o.querySelector('.svc__row')!.setAttribute('aria-expanded', 'false') })
      it.classList.toggle('is-open', open)
      btn.setAttribute('aria-expanded', String(open))
      if (open) gsap.from(it.querySelectorAll('.svc__list li'), { y: 14, opacity: 0, stagger: 0.035, duration: 0.6, ease: 'expo.out', delay: 0.15 })
    })
  })

  // Cualquier CTA con data-preselect marca el servicio en el formulario
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-preselect]')
    if (a && a.dataset.preselect) preselect(a.dataset.preselect)
  })

  // Preview flotante que sigue al cursor
  if (!finePointer) return
  const prev = $('[data-svc-preview]')
  const inner = $('.svc-preview__inner', prev)
  const xTo = gsap.quickTo(prev, 'left', { duration: 0.6, ease: 'power3' })
  const yTo = gsap.quickTo(prev, 'top', { duration: 0.6, ease: 'power3' })
  let lastX = 0
  const list = $('[data-services]')
  list.addEventListener('pointermove', (e) => {
    xTo(e.clientX + 150); yTo(e.clientY)
    prev.style.setProperty('--rot', `${gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.8)}deg`)
    lastX = e.clientX
  })
  items.forEach((it, i) => {
    const s = services[i]
    it.querySelector('.svc__row')!.addEventListener('pointerenter', () => {
      inner.style.background = s.color
      inner.style.color = s.id === 'branding' ? '#fff' : '#0d0d0b'
      inner.innerHTML = `<span class="glyph">${s.glyph}</span><span class="tag"><span>${s.short}</span><span>0${i + 1}</span></span>`
      prev.classList.add('is-on')
    })
  })
  list.addEventListener('pointerleave', () => prev.classList.remove('is-on'))
}
