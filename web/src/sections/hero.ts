import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { $$, finePointer, reduced, clamp } from '../core/env'
import { initHeroGL } from './heroGL'

gsap.registerPlugin(SplitText)

let chars: HTMLElement[] = []

export function prepareHero() {
  const hero = document.querySelector<HTMLElement>('.hero')!
  const split = new SplitText(hero.querySelectorAll('[data-split], [data-split-serif]'), { type: 'chars', charsClass: 'char' })
  chars = split.chars as HTMLElement[]
  // máscara por línea para la entrada
  hero.querySelectorAll<HTMLElement>('.hero__line').forEach((l) => (l.style.overflow = 'clip'))
  if (!reduced) gsap.set(chars, { yPercent: 115, '--w': 62 })
  initHeroGL(hero.querySelector('[data-hero-gl]')!)
}

/** Entrada del hero tras la precarga */
export function playHero() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
  if (reduced) { gsap.set('[data-hero-fade]', { opacity: 1 }); return tl }
  tl.to(chars, { yPercent: 0, duration: 1.3, stagger: 0.028 })
    .to(chars, { '--w': 88, duration: 1.6, stagger: 0.028, ease: 'power3.inOut' }, 0.15)
    .fromTo('[data-hero-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.5)
    .from('.hero .sticker', { scale: 0, rotate: -40, duration: 1, ease: 'back.out(2)', stagger: 0.12 }, 0.9)
    .add(() => document.querySelector('.hero')!.classList.add('is-ready'))
  // Línea de la palabra "¡buas!" se subraya a mano
  tl.call(() => {
    const p = document.querySelectorAll<SVGPathElement>('.hero__scribble [data-draw]')
    gsap.to(p, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
  }, [], 1.1)
  initProximity()
  initHeroScroll()
  return tl
}

/** Microinteracción firma: las letras se ensanchan (eje wdth) y engordan cerca del cursor */
function initProximity() {
  if (!finePointer || reduced) return
  const hero = document.querySelector<HTMLElement>('.hero')!
  const sans = chars.filter((c) => !c.closest('em'))
  const serif = chars.filter((c) => c.closest('em'))
  let mx = -9999, my = -9999, raf = 0
  const state = sans.map(() => ({ w: 88 }))
  hero.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(update) })
  hero.addEventListener('pointerleave', () => { mx = my = -9999; if (!raf) raf = requestAnimationFrame(update) })
  function update() {
    raf = 0
    if (!hero.classList.contains('is-ready')) return
    let moving = false
    sans.forEach((c, i) => {
      const r = c.getBoundingClientRect()
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
      const k = clamp(1 - d / 340, 0, 1)
      const target = 88 + k * k * 37
      state[i].w += (target - state[i].w) * 0.18
      if (Math.abs(target - state[i].w) > 0.3) moving = true
      c.style.setProperty('--w', state[i].w.toFixed(1))
      c.style.fontWeight = String(Math.round(800 + k * 100))
    })
    serif.forEach((c) => {
      const r = c.getBoundingClientRect()
      const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2)
      const k = clamp(1 - Math.hypot(dx, dy) / 260, 0, 1)
      gsap.to(c, { y: -k * 22, rotate: dx * -0.04 * k, duration: 0.5, ease: 'power3.out', overwrite: 'auto' })
    })
    if (moving) raf = requestAnimationFrame(update)
  }
}

/** Al hacer scroll el titular se separa y se aleja (parallax por líneas) */
function initHeroScroll() {
  if (reduced) return
  const lines = $$('.hero__line')
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to(lines[0], { xPercent: -8, ease: 'none' }, 0)
    .to(lines[1], { xPercent: 6, ease: 'none' }, 0)
    .to('.hero__title', { yPercent: 30, opacity: 0.2, ease: 'none' }, 0)
    .to('.hero__gl', { yPercent: 20, ease: 'none' }, 0)
}
