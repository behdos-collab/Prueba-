import { gsap } from 'gsap'
import { $ } from './env'

/** Precarga: contador 0→100 ligado a fuentes + recursos críticos. Breve a propósito (<1.8s). */
export function runLoader(): Promise<void> {
  const html = document.documentElement
  const el = document.querySelector<HTMLElement>('.loader')
  if (!el || html.classList.contains('is-returning') || html.classList.contains('reduced')) {
    el?.remove()
    return Promise.resolve()
  }
  sessionStorage.setItem('buas:seen', '1')
  const count = $('[data-count]', el)
  const marks = el.querySelectorAll('.loader__mark')
  const state = { v: 0 }
  const ready = Promise.all([document.fonts.ready, new Promise((r) => setTimeout(r, 900))])

  return new Promise((resolve) => {
    gsap.from(marks, { y: 60, opacity: 0, rotate: (i) => (i ? 20 : -20), duration: 0.8, ease: 'back.out(2)', stagger: 0.08 })
    const tick = gsap.to(state, {
      v: 86, duration: 1, ease: 'power2.out',
      onUpdate: () => (count.textContent = String(Math.round(state.v))),
    })
    ready.then(() => {
      tick.kill()
      const tl = gsap.timeline({ onComplete: () => { el.remove(); resolve() } })
      tl.to(state, { v: 100, duration: 0.35, ease: 'power1.out', onUpdate: () => (count.textContent = String(Math.round(state.v))) })
        .to(marks[0], { x: '1.2em', duration: 0.45, ease: 'expo.in' }, '+=0.05')
        .to(marks[1], { x: '-1.2em', duration: 0.45, ease: 'expo.in' }, '<')
        .to(count, { scale: 0, duration: 0.4, ease: 'expo.in' }, '<')
        .to('.loader__wipe', { scaleY: 1, duration: 0.6, ease: 'expo.inOut' }, '-=0.1')
        .set(el.querySelectorAll('.loader__inner, .loader__line'), { opacity: 0 })
        .to('.loader__wipe', { scaleY: 0, transformOrigin: 'top', duration: 0.7, ease: 'expo.inOut' })
        .to(el, { backgroundColor: 'transparent', duration: 0.01 }, '<')
      // dispara la entrada del hero un poco antes de terminar
      tl.call(() => resolve(), [], '-=0.55')
    })
  })
}
