import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reduced } from './env'

gsap.registerPlugin(ScrollTrigger)

export let lenis: Lenis | null = null

export function initScroll() {
  if (reduced) return
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.4 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis!.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function scrollTo(target: string | HTMLElement | number, offset = 0) {
  if (lenis) lenis.scrollTo(target as any, { offset, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (typeof el === 'number') window.scrollTo({ top: el })
    else el && (el as HTMLElement).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }
}

export const stopScroll = () => lenis?.stop()
export const startScroll = () => lenis?.start()

/** Enlaces internos (#ancla) con scroll suave + offset de la nav */
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')!
    if (id.length < 2 && id !== '#') return
    e.preventDefault()
    scrollTo(id === '#' || id === '#top' ? 0 : id, id === '#contacto' ? -40 : 0)
  })
}

/** Cambia el tema global (fondo del body) según la sección visible: transición estilo editorial */
export function initThemes() {
  const html = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  const colors: Record<string, string> = { light: '#EEEAE2', dark: '#0D0D0B', black: '#020202', acc: '#2A3FF5' }
  document.querySelectorAll<HTMLElement>('[data-theme-section]').forEach((sec) => {
    const theme = sec.dataset.themeSection!
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return
        html.dataset.theme = theme
        meta?.setAttribute('content', colors[theme])
      },
    })
  })
}
