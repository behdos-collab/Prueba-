import { gsap } from 'gsap'
import { finePointer } from '../core/env'

/** Botones magnéticos + relleno circular que nace desde el punto de entrada del puntero */
export function initMagnetic(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('.btn').forEach((b) => {
    b.addEventListener('pointerenter', (e) => {
      const r = b.getBoundingClientRect()
      b.style.setProperty('--mx', `${e.clientX - r.left}px`)
      b.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
  })
  if (!finePointer) return
  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const s = parseFloat(el.dataset.magnetic || '') || 0.32
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * s)
      yTo((e.clientY - (r.top + r.height / 2)) * s)
    })
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0) })
  })
}
