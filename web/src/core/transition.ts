import { gsap } from 'gsap'

/**
 * Transición entre páginas (MPA): cortina doble azul + tinta con el nombre del destino.
 * Salida: intercepta enlaces internos a otras páginas (.html o rutas) y anima antes de navegar.
 * Entrada: si llegamos desde una transición, la cortina empieza cubriendo y se retira.
 * En navegadores con View Transitions cross-document, el navegador hace el resto.
 */
const KEY = 'buas:transition'

function curtain() {
  let c = document.querySelector<HTMLElement>('.curtain')
  if (!c) {
    c = document.createElement('div')
    c.className = 'curtain'
    c.setAttribute('aria-hidden', 'true')
    c.innerHTML = '<div class="curtain__panel"></div><div class="curtain__panel curtain__panel--2"></div><p class="curtain__label"></p>'
    document.body.appendChild(c)
  }
  return c
}

export function initTransitions() {
  const c = curtain()
  const [p1, p2] = c.querySelectorAll<HTMLElement>('.curtain__panel')
  const label = c.querySelector<HTMLElement>('.curtain__label')!

  // ENTRADA
  const incoming = sessionStorage.getItem(KEY)
  if (incoming) {
    sessionStorage.removeItem(KEY)
    label.innerHTML = incoming
    gsap.set(p2, { yPercent: 0 })
    gsap.set(label, { opacity: 1 })
    document.documentElement.classList.remove('is-entering')
    gsap.timeline({ delay: 0.15 })
      .to(label, { yPercent: -40, opacity: 0, duration: 0.5, ease: 'power3.in' })
      .to(p2, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.2')
  }

  // SALIDA
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-transition]')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return
    e.preventDefault()
    const name = a.dataset.transition || 'BUAS<em>!</em>'
    label.innerHTML = name
    sessionStorage.setItem(KEY, name)
    gsap.timeline({ onComplete: () => { location.href = a.href } })
      .set([p1, p2], { yPercent: 100 })
      .to(p1, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' })
      .to(p2, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' }, '-=0.5')
      .fromTo(label, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, '-=0.3')
  })

  // bfcache: si el usuario vuelve atrás, la cortina no debe quedarse puesta
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) gsap.set([p1, p2], { yPercent: 100 }), gsap.set(label, { opacity: 0 }) })
}
