import { gsap } from 'gsap'
import { finePointer } from '../core/env'

/** Cursor doble (punto + anillo) con estados: hover, etiqueta contextual (data-cursor) y press. */
export function initCursor() {
  if (!finePointer) return
  const el = document.querySelector<HTMLElement>('.cursor')!
  const dot = el.querySelector<HTMLElement>('.cursor__dot')!
  const ring = el.querySelector<HTMLElement>('.cursor__ring')!
  const label = el.querySelector<HTMLElement>('.cursor__label')!
  document.documentElement.classList.add('has-cursor')

  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 })
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08 })
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' })
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' })
  addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY) }, { passive: true })
  addEventListener('pointerdown', () => el.classList.add('is-down'))
  addEventListener('pointerup', () => el.classList.remove('is-down'))
  document.addEventListener('mouseleave', () => gsap.to(el, { opacity: 0, duration: 0.2 }))
  document.addEventListener('mouseenter', () => gsap.to(el, { opacity: 1, duration: 0.2 }))

  document.addEventListener('pointerover', (e) => {
    const t = e.target as HTMLElement
    const lab = t.closest<HTMLElement>('[data-cursor]')
    if (lab) {
      label.textContent = lab.dataset.cursor!
      el.classList.add('is-label')
      el.classList.remove('is-hover')
      return
    }
    el.classList.remove('is-label')
    el.classList.toggle('is-hover', !!t.closest('a, button, label, [data-sticker], input, textarea'))
  })
}
