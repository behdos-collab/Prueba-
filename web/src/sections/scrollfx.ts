import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { $, $$, reduced, isMobile } from '../core/env'
import { lenis } from '../core/scroll'

/* ---------- REEL: el vídeo del pasillo se abre hasta pantalla completa ---------- */
export function initReel() {
  const sec = document.querySelector<HTMLElement>('[data-reel]')
  if (!sec) return
  const frame = $('[data-reel-frame]', sec)
  const video = $<HTMLVideoElement>('[data-reel-video]', sec)
  const title = $$('.reel__title > span', sec)
  // vídeo: solo se reproduce en pantalla (ahorra batería/datos)
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { video.play().catch(() => {}) } else video.pause() }, { threshold: 0.05 }).observe(sec)
  if (reduced) {
    gsap.set(frame, { '--ct': '0%', '--cs': '0%', '--cb': '0%', '--cr': '0px' })
    gsap.set([title, '[data-reel-kicker]'], { opacity: 1 })
    return
  }
  title.forEach((s) => { s.innerHTML = `<span class="inner">${s.innerHTML}</span>` })
  const inners = $$('.reel__title .inner', sec)
  gsap.set(inners, { yPercent: 110 })
  const startInset = isMobile() ? { ct: '22%', cs: '8%', cb: '22%' } : { ct: '28%', cs: '30%', cb: '28%' }
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    .fromTo(frame, { '--ct': startInset.ct, '--cs': startInset.cs, '--cb': startInset.cb, '--cr': '28px' },
      { '--ct': '0%', '--cs': '0%', '--cb': '0%', '--cr': '0px', ease: 'power2.inOut', duration: 1 })
    .fromTo(video, { '--vs': 1.35 }, { '--vs': 1, ease: 'none', duration: 1 }, 0)
    .to(frame, { '--so': 1, duration: 0.4 }, 0.6)
    .to(inners, { yPercent: 0, stagger: 0.12, duration: 0.5, ease: 'expo.out' }, 0.75)
    .to('[data-reel-kicker]', { opacity: 1, duration: 0.3 }, 0.8)
    .to({}, { duration: 0.6 })
}

/* ---------- MARQUEES con velocidad ligada al scroll ---------- */
export function initMarquees() {
  $$('[data-marquee]').forEach((m) => {
    const track = $('.marquee__track', m)
    track.innerHTML += track.innerHTML // duplicado para loop infinito
    const speed = parseFloat(m.dataset.speed || '1')
    let x = 0, dir = -1, visible = false
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(m)
    gsap.ticker.add((_, dt) => {
      if (!visible || reduced) return
      const v = lenis ? lenis.velocity : 0
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1
      x += dir * (0.045 * speed + Math.abs(v) * 0.012) * dt
      const half = track.scrollWidth / 2
      if (x <= -half) x += half
      if (x > 0) x -= half
      track.style.transform = `translate3d(${x}px,0,0) skewX(${gsap.utils.clamp(-8, 8, -v * 0.15)}deg)`
    })
  })
}

/* ---------- MANIFIESTO: palabras que se encienden con el scroll ---------- */
export function initManifesto() {
  const el = document.querySelector<HTMLElement>('[data-words]')
  if (!el) return
  const split = new SplitText(el, { type: 'words', wordsClass: 'word' })
  if (reduced) { gsap.set(split.words, { opacity: 1 }); return }
  gsap.to(split.words, {
    opacity: 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: true },
  })
  gsap.from('.manifesto .pill', { scale: 0, rotate: -30, ease: 'back.out(2)', duration: 0.8, stagger: 0.2, scrollTrigger: { trigger: el, start: 'top 70%' } })
}

/* ---------- Titulares que entran por líneas ---------- */
export function initRevealLines() {
  if (reduced) return
  $$('[data-reveal-lines]').forEach((h) => {
    const s = new SplitText(h, { type: 'lines', mask: 'lines', linesClass: 'rl' })
    gsap.from(s.lines, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 85%' } })
  })
  $$('.label').forEach((l) => gsap.from(l, { opacity: 0, x: -20, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 90%' } }))
}

/* ---------- TIGRE: secuencia de 121 frames controlada por scroll ---------- */
export function initTiger() {
  const sec = document.querySelector<HTMLElement>('[data-tiger]')
  if (!sec) return
  const canvas = $<HTMLCanvasElement>('[data-tiger-canvas]', sec)
  const ctx = canvas.getContext('2d')!
  const N = 121
  const frames: (HTMLImageElement | null)[] = new Array(N).fill(null)
  const src = (i: number) => `/seq/f${String(i + 1).padStart(3, '0')}.webp`
  let current = 0
  const size = () => { const s = canvas.clientWidth * Math.min(devicePixelRatio, 2); canvas.width = canvas.height = s; draw(current) }
  const draw = (i: number) => {
    // si el frame exacto no ha llegado, usa el más cercano cargado
    let f = frames[i], k = 1
    while (!f && k < N) { f = frames[i - k] || frames[i + k] || null; k++ }
    if (!f) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(f, 0, 0, canvas.width, canvas.height)
  }
  const load = (i: number) => new Promise<void>((res) => {
    if (frames[i]) return res()
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => { frames[i] = img; if (Math.abs(i - current) < 3) draw(current); res() }
    img.onerror = () => res()
    img.src = src(i)
  })
  // Carga progresiva: primero 1 de cada 8, luego 1 de cada 2, luego el resto
  let started = false
  const preload = async () => {
    if (started) return
    started = true
    for (const step of [8, 2, 1]) {
      const batch: Promise<void>[] = []
      for (let i = 0; i < N; i += step) batch.push(load(i))
      await Promise.all(batch)
    }
  }
  ScrollTrigger.create({ trigger: sec, start: 'top 250%', onEnter: preload, once: true })
  addEventListener('resize', size)
  requestAnimationFrame(size)

  const lines = $$('[data-tiger-line]', sec)
  const deg = $('[data-tiger-deg]', sec)
  const bar = $('[data-tiger-bar]', sec)
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.4,
      onUpdate: (s) => {
        const i = Math.round(s.progress * (N - 1))
        if (i !== current) { current = i; draw(i) }
        deg.textContent = String(Math.round(s.progress * 360)).padStart(3, '0')
        bar.style.transform = `scaleX(${s.progress})`
      },
    },
  })
  tl.fromTo(canvas, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.15, ease: 'power2.out' }, 0)
  lines.forEach((l, i) => {
    const at = 0.12 + i * 0.29
    tl.fromTo(l, { opacity: 0, y: 50, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.08 }, at)
    if (i < lines.length - 1) tl.to(l, { opacity: 0, y: -40, filter: 'blur(10px)', duration: 0.08 }, at + 0.2)
  })
  tl.to(canvas, { scale: 1.08, duration: 0.2 }, 0.8)
}

/* ---------- PROCESO: tarjetas apiladas que se encogen ---------- */
export function initStack() {
  const cards = $$('.stack__card')
  if (reduced) return
  cards.forEach((c, i) => {
    if (i === cards.length - 1) return
    gsap.to(c, {
      scale: 0.9 + i * 0.02, filter: 'brightness(0.82)', ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 20%', scrub: true },
    })
  })
}

/* ---------- POR QUÉ: contadores + tilt 3D ---------- */
export function initWhy() {
  $$('[data-counter]').forEach((el) => {
    const to = +el.dataset.counter!
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: to, duration: reduced ? 0 : 1.8, ease: 'expo.out', onUpdate: () => (el.textContent = String(Math.round(o.v))) }) },
    })
  })
  if (!reduced) {
    gsap.from('.bento__item', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.bento', start: 'top 80%' } })
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`
      })
      card.addEventListener('pointerleave', () => (card.style.transform = ''))
    })
  }
}

/* ---------- FOOTER: la marca sube y el "!" es un botón de broma ---------- */
export function initFooter() {
  const brand = document.querySelector<HTMLElement>('[data-footer-brand]')
  if (!brand) return
  if (!reduced) {
    const s = new SplitText(brand.querySelector('span')!, { type: 'chars' })
    gsap.from([...s.chars, brand.querySelector('.footer__bang')], {
      yPercent: 80, opacity: 0, stagger: 0.05, ease: 'expo.out', duration: 1.4,
      scrollTrigger: { trigger: brand, start: 'top 95%' },
    })
  }
}
