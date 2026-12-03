import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ill } from '../illustrations'
import { reduced } from '../core/env'

/** Inyecta ilustraciones: data-ill="nombre" | data-ill-badge="texto en curva" */
export function mountIllustrations(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-ill]').forEach((el) => {
    const v = ill[el.dataset.ill as keyof typeof ill]
    if (typeof v === 'string') el.innerHTML = v
  })
  root.querySelectorAll<HTMLElement>('[data-ill-badge]').forEach((el) => {
    el.innerHTML = ill.badge(el.dataset.illBadge!, el.dataset.center || '!')
  })
}

/** Trazos que se dibujan al entrar en pantalla */
export function initDraw() {
  const all = document.querySelectorAll<SVGGeometryElement>('[data-draw]')
  all.forEach((p) => {
    let len = 400
    try { len = Math.ceil(p.getTotalLength()) + 2 } catch { /* noop */ }
    p.style.strokeDasharray = `${len}`
    p.style.strokeDashoffset = reduced ? '0' : `${len}`
  })
  if (reduced) return
  const svgs = new Set<SVGSVGElement>()
  all.forEach((p) => p.ownerSVGElement && svgs.add(p.ownerSVGElement))
  svgs.forEach((svg) => {
    const paths = svg.querySelectorAll('[data-draw]')
    ScrollTrigger.create({
      trigger: svg,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(paths, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.12 }),
    })
  })
}

/** Pegatinas arrastrables con rotación por velocidad y rebote elástico al soltar */
export function initStickers() {
  document.querySelectorAll<HTMLElement>('[data-sticker]').forEach((s) => {
    let sx = 0, sy = 0, ox = 0, oy = 0, lx = 0, dragging = false
    const pos = { x: 0, y: 0 }
    s.addEventListener('pointerdown', (e) => {
      dragging = true
      s.setPointerCapture(e.pointerId)
      s.classList.add('is-dragging')
      sx = e.clientX; sy = e.clientY; ox = pos.x; oy = pos.y; lx = e.clientX
    })
    s.addEventListener('pointermove', (e) => {
      if (!dragging) return
      const vx = e.clientX - lx
      lx = e.clientX
      pos.x = ox + e.clientX - sx
      pos.y = oy + e.clientY - sy
      gsap.set(s, { x: pos.x, y: pos.y, rotation: gsap.utils.clamp(-25, 25, vx * 1.6) })
    })
    const up = () => {
      if (!dragging) return
      dragging = false
      s.classList.remove('is-dragging')
      gsap.to(s, { rotation: 0, duration: 1.2, ease: 'elastic.out(1, 0.3)' })
    }
    s.addEventListener('pointerup', up)
    s.addEventListener('pointercancel', up)
  })
}
