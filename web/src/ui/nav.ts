import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { $, $$ } from '../core/env'
import { stopScroll, startScroll } from '../core/scroll'

export function initNav() {
  const nav = $('[data-nav]')
  let last = 0
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll()
      nav.classList.toggle('is-scrolled', y > 40)
      const menuOpen = document.documentElement.classList.contains('menu-open')
      if (!menuOpen && y > 400 && y > last + 2) nav.classList.add('is-hidden')
      if (y < last - 2 || y < 400) nav.classList.remove('is-hidden')
      last = y
    },
  })

  // Contador de capítulo: "03 / 10 — Servicios"
  const counter = document.querySelector<HTMLElement>('[data-chapter]')
  const chapters = $$('[data-chapter-name]')
  if (counter) {
    chapters.forEach((sec, i) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (s) => {
          if (!s.isActive) return
          counter.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${String(chapters.length).padStart(2, '0')} — ${sec.dataset.chapterName}`
        },
      })
    })
  }

  // Logo: el punto del "!" salta al pasar por encima
  const logo = $('[data-logo]')
  logo.addEventListener('pointerenter', () => {
    gsap.timeline()
      .to(logo.querySelector('.bang-dot'), { y: -18, duration: 0.28, ease: 'power2.out' })
      .to(logo.querySelector('.bang-dot'), { y: 0, duration: 0.7, ease: 'bounce.out' })
      .to(logo.querySelector('.bang-stem'), { scaleY: 0.72, duration: 0.12, yoyo: true, repeat: 1 }, '-=0.72')
  })

  // Menú móvil
  const btn = $('[data-menu-toggle]')
  const menu = $('[data-menu]')
  const links = $$('[data-menu-link]', menu)
  const open = () => {
    menu.hidden = false
    btn.setAttribute('aria-expanded', 'true')
    document.documentElement.classList.add('menu-open')
    stopScroll()
    gsap.timeline()
      .to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
      .from(links, { yPercent: 100, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'expo.out' }, '-=0.35')
  }
  const close = () => {
    btn.setAttribute('aria-expanded', 'false')
    document.documentElement.classList.remove('menu-open')
    startScroll()
    gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut', onComplete: () => { menu.hidden = true } })
  }
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()))
  links.forEach((l) => l.addEventListener('click', close))
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) close() })
}

/** CTA fijo en móvil: aparece tras el hero, se esconde al llegar a contacto */
export function initStickyCta() {
  const cta = document.querySelector<HTMLElement>('[data-sticky-cta]')
  const contact = document.getElementById('contacto')
  if (!cta || !contact) return
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: () => {
      const r = contact.getBoundingClientRect()
      const inContact = r.top < innerHeight && r.bottom > 0
      cta.classList.toggle('is-visible', scrollY > innerHeight * 0.9 && !inContact)
    },
  })
}
