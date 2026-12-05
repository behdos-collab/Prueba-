import './style.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { services, cases, steps, faqs, formOptions, vibes } from './content'

gsap.registerPlugin(ScrollTrigger, SplitText)

const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
const pad = (n: number, l = 2) => String(n).padStart(l, '0')
const ALIAS = ['Reconocimiento', 'El plan', 'El golpe', 'El botín']

/* ---------------------------------------------------------------- scroll */
const lenis = new Lenis({ duration: 1.1, smoothWheel: !reduced })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop()

/* ---------------------------------------------------------------- render */
function render() {
  $('[data-svc]').innerHTML = services.map((s, i) => `
    <li class="si">
      <button class="si__row" type="button" aria-expanded="false" data-cursor="${s.from}">
        <span class="si__i">(${pad(i + 1)})</span>
        <span class="si__name" aria-label="${s.name}"><span class="si__a">${s.name}</span><span class="si__b">${s.name}</span></span>
        <span class="si__meta"><b>Desde ${s.from}</b><span>${s.time}</span></span>
        <span class="si__plus" aria-hidden="true">+</span>
      </button>
      <div class="si__panel"><div><div class="si__body">
        <div class="si__claim">${s.claim}<p class="si__ideal"><b>Ideal si:</b> ${s.idealIf}</p></div>
        <ul class="si__items">${s.items.map((t) => `<li>${t}</li>`).join('')}</ul>
        <div class="si__cta"><a href="#contacto" class="tag tag--solid tag--sm" data-preselect="${s.id}"><span class="tag__no">Nº${pad(i + 1)}</span><span class="tag__txt" data-scramble>Lo quiero</span><span class="tag__arr">→</span></a></div>
      </div></div></div>
    </li>`).join('')

  $('[data-exp]').innerHTML = cases.map((c, i) => `
    <li class="ex"><a href="#exp-${c.id}" data-exp-id="${c.id}" data-cursor="Abrir expediente">
      <span class="ex__no">Exp. ${pad(i + 1, 3)}</span>
      <span class="ex__name">${c.client.split(' ·')[0]}</span>
      <span class="ex__title">${c.title}</span>
      <span class="ex__meta">${c.award ? `<b>★ ${c.award}</b>` : ''}<span>${c.tags.join(' · ')}</span><span>${c.year}</span></span>
    </a></li>`).join('')

  $('[data-plan]').innerHTML = steps.map((s, i) => `
    <li class="ps" data-i="${i}">
      <div class="ps__top u"><span>Fase ${s.n}</span><span>${s.time}</span></div>
      <h3 class="ps__name">${s.name}</h3>
      <p class="ps__alias">alias «${ALIAS[i]}»</p>
      <p class="ps__text">${s.text}</p>
      <ul class="ps__out">${s.out.map((o) => `<li>${o}</li>`).join('')}</ul>
    </li>`).join('')

  $('[data-faq]').innerHTML = faqs.map((f, i) => `
    <div class="fq"><button class="fq__q" type="button" aria-expanded="false"><small>P.${pad(i + 1)}</small><span class="fq__t">${f.q}</span><i>+</i></button>
    <div class="fq__a"><div><p>${f.a}</p></div></div></div>`).join('')

  const groups = formOptions as Record<string, { value: string; label: string }[]>
  $$('[data-group]').forEach((g) => {
    const name = g.dataset.group!, multi = g.hasAttribute('data-multi')
    g.innerHTML = groups[name].map((o) => `<label class="chip"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${o.value}" data-label="${o.label}" /><span>${o.label}</span></label>`).join('')
  })

  $('[data-vibes]').innerHTML = vibes.map((v, i) => `<button type="button" class="vb" role="tab" data-vibe="${i}" aria-selected="${i === 0}">${v.label}</button>`).join('')
  $('[data-ruler]').innerHTML = [200, 190, 180, 170, 160, 150, 140].map((v, i) => `<i data-v="${v}" class="${v % 20 === 0 ? 'major' : ''}" style="top:${6 + i * 14}%"></i>`).join('')

  // marquesinas: duplicar contenido para bucle
  $$('[data-mq] .mq__t').forEach((t) => (t.innerHTML = t.innerHTML.repeat(4)))
  $$('[data-year]').forEach((e) => (e.textContent = String(new Date().getFullYear())))
}

/* ---------------------------------------------------------------- frames */
function sequence(canvas: HTMLCanvasElement, path: (i: number) => string, count: number) {
  const ctx = canvas.getContext('2d')!
  const imgs: (HTMLImageElement | undefined)[] = new Array(count)
  let current = 0
  const load = (i: number) => imgs[i] ? Promise.resolve() : new Promise<void>((res) => {
    const im = new Image()
    im.onload = () => { imgs[i] = im; if (Math.abs(i - current) < 4) draw(current); res() }
    im.onerror = () => res()
    im.src = path(i + 1)
  })
  const nearest = (i: number) => { for (let d = 0; d < count; d++) { if (imgs[i - d]) return imgs[i - d]; if (imgs[i + d]) return imgs[i + d] } }
  function draw(i: number) {
    current = i
    const im = nearest(i)
    if (!im) return
    const dpr = Math.min(devicePixelRatio, 2)
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    const r = Math.max(w / im.naturalWidth, h / im.naturalHeight)
    ctx.drawImage(im, (w - im.naturalWidth * r) / 2, (h - im.naturalHeight * r) / 2, im.naturalWidth * r, im.naturalHeight * r)
  }
  const ready = load(0).then(() => draw(0))
  ready.then(async () => { for (const step of [8, 2, 1]) { const b: Promise<void>[] = []; for (let i = 0; i < count; i += step) b.push(load(i)); await Promise.all(b) } })
  return { ready, draw, set: (p: number) => draw(Math.round(gsap.utils.clamp(0, 1, p) * (count - 1))) }
}

/* ---------------------------------------------------------------- scramble */
const GL = '!#$%&*+-=?ABCDEFGHJKLMNPRSTUVWXYZ'
function scramble(el: HTMLElement) {
  if (reduced || el.dataset.busy || el.childElementCount) return
  const text = el.dataset.text ?? (el.dataset.text = el.textContent ?? '')
  el.dataset.busy = '1'
  let f = 0
  const total = Math.min(20, text.length * 2)
  const tick = () => {
    f++
    el.textContent = [...text].map((c, i) => (c === ' ' || i < (f / total) * text.length ? c : GL[(Math.random() * GL.length) | 0])).join('')
    if (f < total) requestAnimationFrame(tick)
    else { el.textContent = text; delete el.dataset.busy }
  }
  tick()
}
document.addEventListener('mouseover', (e) => {
  const host = (e.target as HTMLElement).closest<HTMLElement>('a, button')
  if (!host || host.contains(e.relatedTarget as Node)) return
  const t = host.matches('[data-scramble]') ? host : host.querySelector<HTMLElement>('[data-scramble]')
  if (t) scramble(t)
})

/* ---------------------------------------------------------------- cursor (target-lock) */
function initCursor() {
  if (!fine || reduced) return
  root.classList.add('has-cur')
  const cur = $('.cur'), dot = $('.cur__dot', cur), box = $('.cur__box', cur), label = $('.cur__label', cur)
  let target: HTMLElement | null = null
  const p = { x: innerWidth / 2, y: innerHeight / 2 }
  const dx = gsap.quickTo(dot, 'x', { duration: 0.15 }), dy = gsap.quickTo(dot, 'y', { duration: 0.15 })
  addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; dx(p.x); dy(p.y) })
  document.addEventListener('mouseover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('a, button, label.chip, [data-cursor]')
    target = t
    const lab = t?.closest<HTMLElement>('[data-cursor]')
    cur.classList.toggle('is-label', !!lab)
    if (lab) label.textContent = lab.dataset.cursor!
  })
  gsap.ticker.add(() => {
    let x = p.x - 14, y = p.y - 14, w = 28, h = 28
    if (target && target.isConnected && !target.matches('[data-cursor]:not(a):not(button)')) {
      const r = target.getBoundingClientRect()
      if (r.width < 700 && r.height < 300) { x = r.left - 6; y = r.top - 6; w = r.width + 12; h = r.height + 12 }
    }
    gsap.to(box, { x, y, width: w, height: h, duration: 0.25, ease: 'power3', overwrite: true })
  })
}

/* ---------------------------------------------------------------- loader */
function loader(ready: Promise<unknown>) {
  const el = $('.loader')
  if (reduced) { el.remove(); return Promise.resolve() }
  const n = $('[data-count]'), bar = $('[data-loader-bar]'), msg = $('[data-loader-msg]')
  const msgs = ['Reuniendo pruebas…', 'Interrogando al tigre…', 'Ajustando pasamontañas…', 'Abriendo expediente…']
  const o = { v: 0 }
  const upd = () => { n.textContent = pad(Math.round(o.v), 3); gsap.set(bar, { scaleX: o.v / 100 }); msg.textContent = msgs[Math.min(3, Math.floor(o.v / 26))] }
  return new Promise<void>((done) => {
    const tl = gsap.to(o, { v: 80, duration: 1.5, ease: 'power2.inOut', onUpdate: upd })
    Promise.all([ready, document.fonts.ready, tl.then()]).then(() => {
      gsap.timeline({ onComplete: () => { done() } })
        .to(o, { v: 100, duration: 0.45, onUpdate: upd })
        .to('.shutter i', { scaleY: 1, duration: 0.55, ease: 'expo.inOut' })
        .add(() => el.remove())
        .to('.shutter i:first-child', { yPercent: -101, duration: 0.9, ease: 'expo.inOut' }, '+=0.05')
        .to('.shutter i:last-child', { yPercent: 101, duration: 0.9, ease: 'expo.inOut' }, '<')
    })
  })
}

/* ---------------------------------------------------------------- hero */
function initHero() {
  const hero = $('[data-hero]')
  const seq = sequence($('[data-hero-cv]'), (i) => `./hero/f${pad(i, 3)}.webp`, 145)
  const lines = $$('[data-ln]'), fades = $$('[data-ph1-fade]')
  gsap.set(lines, { yPercent: 105 })
  gsap.set(fades, { autoAlpha: 0, y: 14 })
  const intro = gsap.timeline({ paused: true })
    .to(lines, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1 })
    .to(fades, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, '-=0.9')
  const ph2spans = $$('.ph2__t span')
  gsap.set(ph2spans, { yPercent: 60, autoAlpha: 0 })
  const tc = $('[data-tc]'), ph3 = $('[data-ph3]')
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (s) => {
        seq.set(s.progress)
        const sec = s.progress * 6
        tc.textContent = `00:0${Math.floor(sec)}:${pad(Math.floor((sec % 1) * 24))}`
        ph3.classList.toggle('is-live', s.progress > 0.8)
      },
    },
  })
  tl.to('[data-ph1] .hero__h1', { yPercent: -40, autoAlpha: 0, duration: 1 }, 0)
    .to('[data-ph1] .hero__meta, [data-ph1] .hero__bot, [data-hint]', { autoAlpha: 0, duration: 0.6 }, 0)
    .to('[data-ph2]', { opacity: 1, duration: 0.3 }, 0.9)
    .to(ph2spans, { yPercent: 0, autoAlpha: 1, stagger: 0.35, duration: 0.6, ease: 'power3.out' }, 1.1)
    .to('[data-ph2]', { opacity: 0, duration: 0.5 }, 2.8)
    .to('[data-ph3]', { opacity: 1, duration: 0.5 }, 3.3)
    .fromTo('.ph3__t span', { yPercent: 80 }, { yPercent: 0, stagger: 0.15, duration: 0.6, ease: 'power3.out' }, 3.3)
    .to('.hero__shade', { opacity: 1.6, duration: 1 }, 3)
    .to({}, { duration: 0.6 })
  addEventListener('resize', () => seq.set(tl.scrollTrigger?.progress ?? 0))
  return { seq, intro }
}

/* ---------------------------------------------------------------- marquesinas */
function initMarquees() {
  $$('[data-mq]').forEach((mq) => {
    const t = $('.mq__t', mq)
    const base = parseFloat(mq.dataset.speed ?? '1')
    let x = 0, dir = -1
    gsap.ticker.add(() => {
      const v = (lenis.velocity ?? 0)
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1
      x += dir * (0.6 + Math.min(Math.abs(v) * 0.4, 12)) * base
      const w = t.scrollWidth / 4
      if (x < -w) x += w
      if (x > 0) x -= w
      gsap.set(t, { x, skewX: gsap.utils.clamp(-8, 8, -v * 0.3) })
    })
  })
}

/* ---------------------------------------------------------------- manifiesto + reveals */
function initReveals() {
  const mani = $('[data-mani]')
  const st = SplitText.create(mani, { type: 'words', wordsClass: 'w' })
  gsap.to(st.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: mani, start: 'top 75%', end: 'bottom 45%', scrub: true } })
  const red = $('[data-red]')
  gsap.fromTo(red, { '--r': 0 }, { '--r': 1, ease: 'none', scrollTrigger: { trigger: red, start: 'top 55%', end: 'top 35%', scrub: true } })
  red.addEventListener('mouseenter', () => gsap.to(red, { '--r': 0, duration: 0.4 }))
  red.addEventListener('mouseleave', () => gsap.to(red, { '--r': 1, duration: 0.6, delay: 0.4 }))

  $$('.h2').forEach((h) => {
    const s = SplitText.create(h, { type: 'lines', mask: 'lines' })
    gsap.from(s.lines, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%' } })
  })
  $$('.row-lbl').forEach((r) => gsap.from(r, { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } }))
  $$('.ex, .si').forEach((r) => gsap.from(r, { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 94%' } }))
  $$('[data-count-to]').forEach((el) => {
    const o = { v: 0 }, to = +el.dataset.countTo!
    gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: () => (el.textContent = String(Math.round(o.v))) })
  })
  // marca del footer: la exclamación se tambalea al entrar
  gsap.fromTo('[data-ft-brand] b', { rotate: -30 }, { rotate: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)', scrollTrigger: { trigger: '[data-ft-brand]', start: 'top 90%' } })
  gsap.from('[data-ft-brand]', { yPercent: 40, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '[data-ft-brand]', start: 'top 98%' } })
}

/* ---------------------------------------------------------------- tigre */
function initTiger() {
  const sec = $('[data-tiger]')
  const seq = sequence($('[data-tiger-cv]'), (i) => `./seq/f${pad(i, 3)}.webp`, 121)
  const deg = $('[data-deg]'), bar = $('[data-tbar]'), ls = $$('[data-tl]')
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: (s) => { seq.set(s.progress); deg.textContent = pad(Math.round(s.progress * 360), 3); gsap.set(bar, { scaleX: s.progress }) } } })
  ls.forEach((l, i) => {
    tl.fromTo(l, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.5 }, i * 1.3 + 0.2)
    if (i < ls.length - 1) tl.to(l, { autoAlpha: 0, y: -60, duration: 0.5 }, i * 1.3 + 1.1)
  })
  tl.to({}, { duration: 0.5 })
}

/* ---------------------------------------------------------------- acordeones */
function initAccordions() {
  const toggle = (item: HTMLElement, btn: HTMLElement, sel: string) => {
    const open = !item.classList.contains('is-open')
    $$(sel + '.is-open').forEach((o) => { o.classList.remove('is-open'); o.querySelector('button')!.setAttribute('aria-expanded', 'false') })
    item.classList.toggle('is-open', open)
    btn.setAttribute('aria-expanded', String(open))
    setTimeout(() => ScrollTrigger.refresh(), 850)
  }
  $$('.si').forEach((it) => { const b = $('.si__row', it); b.addEventListener('click', () => toggle(it, b, '.si')) })
  $$('.fq').forEach((it) => { const b = $('.fq__q', it); b.addEventListener('click', () => toggle(it, b, '.fq')) })
}

/* ---------------------------------------------------------------- expedientes */
function initCases() {
  const stamp = $('[data-stamp]')
  if (fine) {
    const sx = gsap.quickTo(stamp, 'left', { duration: 0.4, ease: 'power3' }), sy = gsap.quickTo(stamp, 'top', { duration: 0.4, ease: 'power3' })
    addEventListener('pointermove', (e) => { sx(e.clientX + 120); sy(e.clientY) })
    $$('.ex a').forEach((a) => {
      a.addEventListener('mouseenter', () => { stamp.classList.remove('is-on'); void stamp.offsetWidth; stamp.classList.add('is-on') })
      a.addEventListener('mouseleave', () => stamp.classList.remove('is-on'))
    })
  }
  const dossier = $('[data-dossier]'), panel = $('.dossier__panel', dossier), bg = $('.dossier__bg', dossier), body = $('[data-dossier-body]')
  let open = false, lastFocus: HTMLElement | null = null
  const fill = (id: string) => {
    const i = cases.findIndex((c) => c.id === id), c = cases[i], next = cases[(i + 1) % cases.length]
    body.innerHTML = `
      <div class="ds__top u"><span>Expediente ${pad(i + 1, 3)}</span><span>${c.year} · ${c.tags.join(' · ')}</span></div>
      <span class="ds__stamp">Caso<br/>cerrado</span>
      <h2 class="ds__name" id="dossier-title">${c.client.split(' ·')[0]}</h2>
      <p class="ds__title">${c.title}</p>
      <div class="ds__evidence u">Prueba fotográfica pendiente<br/>Sustituir por imágenes reales del proyecto</div>
      <dl class="ds__grid">
        <div><dt class="u">El delito</dt><dd>${c.challenge}</dd></div>
        <div><dt class="u">El golpe</dt><dd>${c.did}</dd></div>
        <div><dt class="u">El botín</dt><dd>${c.result}</dd></div>
        ${c.award ? `<div><dt class="u">Condecoración</dt><dd>${c.award}</dd></div>` : ''}
      </dl>
      <div class="ds__cta">
        <a href="#contacto" class="tag tag--solid" data-dossier-go><span class="tag__no">Nº01</span><span class="tag__txt" data-scramble>Quiero algo así</span><span class="tag__arr">→</span></a>
        <a href="#exp-${next.id}" class="tag"><span class="tag__no">→</span><span class="tag__txt" data-scramble>Siguiente: ${next.client.split(' ·')[0]}</span></a>
      </div>`
    panel.scrollTop = 0
  }
  const show = (id: string) => {
    fill(id)
    if (open) { gsap.fromTo(body, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: 'expo.out' }); return }
    open = true; lastFocus = document.activeElement as HTMLElement
    dossier.hidden = false; lenis.stop()
    gsap.timeline()
      .to(bg, { opacity: 1, duration: 0.5 })
      .fromTo(panel, { xPercent: 100 }, { xPercent: 0, x: 0, duration: 0.9, ease: 'expo.out' }, 0)
      .from('.ds__stamp', { scale: 2, autoAlpha: 0, rotate: -40, duration: 0.6, ease: 'back.out(2)' }, 0.5)
      .add(() => panel.focus())
  }
  const hide = (thenHash = '') => {
    if (!open) return
    open = false
    gsap.timeline({ onComplete: () => { dossier.hidden = true; lenis.start(); lastFocus?.focus?.(); if (thenHash) { const el = document.getElementById(thenHash); if (el) lenis.scrollTo(el, { offset: -20 }) } } })
      .to(panel, { xPercent: 100, duration: 0.7, ease: 'expo.in' })
      .to(bg, { opacity: 0, duration: 0.4 }, 0.2)
    if (location.hash.startsWith('#exp-')) history.replaceState(null, '', '#expedientes')
  }
  const route = () => {
    const m = location.hash.match(/^#exp-(\w+)/)
    if (m && cases.some((c) => c.id === m[1])) show(m[1])
    else if (open) hide()
  }
  addEventListener('hashchange', route)
  $$('[data-dossier-close]').forEach((b) => b.addEventListener('click', () => hide()))
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide() })
  body.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-dossier-go]')) { e.preventDefault(); hide('contacto') } })
  return route
}

/* ---------------------------------------------------------------- equipo */
function initTeam() {
  const wrap = $('[data-team-imgs]'), cap = $('[data-vibe-cap]'), flash = $('[data-flash]')
  wrap.innerHTML = vibes.map((v, i) => `<img src=".${v.src}" alt="${v.alt}" loading="lazy" data-i="${i}" />`).join('')
  const imgs = $$<HTMLImageElement>('img', wrap)
  const fb = ['./hero/f145.webp', './hero/f060.webp', './hero/f100.webp', './hero/f020.webp']
  imgs.forEach((im, i) => { im.onerror = () => { im.onerror = null; im.classList.add('fallback'); im.src = fb[i] } })
  let cur = -1
  const show = (i: number) => {
    if (i === cur) return
    const prev = imgs[cur]; cur = i
    const im = imgs[i]
    wrap.appendChild(im)
    gsap.fromTo(im, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: reduced ? 0 : 0.9, ease: 'expo.inOut', onComplete: () => { prev && gsap.set(prev, { clipPath: 'inset(100% 0 0 0)' }) } })
    gsap.fromTo(im, { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'expo.out' })
    cap.textContent = vibes[i].label
    $$('[data-vibe]').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.vibe! === i)))
  }
  show(0)
  $$('[data-vibe]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.vibe!)))
  $('[data-shuffle]').addEventListener('click', () => { let n = cur; while (n === cur) n = (Math.random() * vibes.length) | 0; show(n) })
  $('.team__fig').addEventListener('click', () => { gsap.fromTo(flash, { opacity: 1 }, { opacity: 0, duration: 0.9, ease: 'power2.out' }); show((cur + 1) % vibes.length) })
  gsap.from('[data-ruler] i', { scaleX: 0, transformOrigin: 'left', stagger: 0.06, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '[data-lineup]', start: 'top 75%' } })
  gsap.from('.team__fig', { yPercent: 12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '[data-lineup]', start: 'top 70%' } })
}

/* ---------------------------------------------------------------- plan */
function initPlan() {
  const n = $('[data-plan-n]'), name = $('[data-plan-name]'), bar = $('[data-plan-bar]')
  ScrollTrigger.create({ trigger: '[data-plan]', start: 'top 60%', end: 'bottom 60%', onUpdate: (s) => gsap.set(bar, { scaleX: s.progress }) })
  $$('.ps').forEach((ps) => ScrollTrigger.create({
    trigger: ps, start: 'top 60%', end: 'bottom 60%',
    onToggle: (s) => {
      if (!s.isActive) return
      const i = +ps.dataset.i!
      if (n.textContent === pad(i + 1)) return
      gsap.timeline().to([n, name], { yPercent: -30, autoAlpha: 0, duration: 0.2, ease: 'power2.in' })
        .add(() => { n.textContent = pad(i + 1); name.textContent = ALIAS[i] })
        .fromTo([n, name], { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 })
    },
  }))
}

/* ---------------------------------------------------------------- formulario */
function initForm() {
  const form = $<HTMLFormElement>('[data-form]')
  const stepsEls = $$<HTMLElement>('.step', form)
  const err = $('[data-err]'), now = $('[data-step-now]'), bar = $('[data-form-bar]')
  const prev = $('[data-prev]'), next = $('[data-next]'), nextNo = $('[data-next-no]'), nextLabel = $('[data-next-label]'), nav = $('[data-form-nav]')
  let step = 1
  const defaults: Record<string, string> = {}
  $$('[data-s]').forEach((b) => { defaults[b.dataset.s!] = b.textContent!; b.classList.add('e') })
  const set = (k: string, v: string) => {
    const b = $(`[data-s="${k}"]`)
    const val = v.trim() || defaults[k]
    if (b.textContent === val) return
    b.textContent = val
    b.classList.toggle('e', !v.trim())
    b.classList.remove('fl'); void b.offsetWidth; b.classList.add('fl')
  }
  const labels = (n: string) => $$<HTMLInputElement>(`input[name="${n}"]:checked`, form).map((i) => i.dataset.label!.toLowerCase())
  const val = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value
  const sync = () => {
    set('name', val('name')); set('company', val('company'))
    const s = labels('services')
    set('services', s.length > 1 ? s.slice(0, -1).join(', ') + ' y ' + s.at(-1) : s[0] ?? '')
    set('budget', labels('budget')[0] ?? ''); set('when', labels('when')[0] ?? '')
  }
  form.addEventListener('input', sync); form.addEventListener('change', sync)
  // avance automático en preguntas de una respuesta
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement
    if (t.type === 'radio' && step < 4) setTimeout(() => go(step + 1), 350)
  })
  const go = (to: number | 'done') => {
    const cur = stepsEls.find((s) => !s.hidden)!
    const nextEl = stepsEls.find((s) => s.dataset.step === String(to))!
    err.textContent = ''
    gsap.to(cur, { autoAlpha: 0, x: -30, duration: 0.25, ease: 'power2.in', onComplete: () => {
      cur.hidden = true; gsap.set(cur, { clearProps: 'all' })
      nextEl.hidden = false
      gsap.fromTo(nextEl, { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'expo.out' })
      if (to === 'done') { nav.hidden = true; nextEl.focus(); gsap.set(bar, { scaleX: 1 }); ScrollTrigger.refresh(); return }
      step = to
      now.textContent = String(to)
      bar.style.transform = `scaleX(${to / 4})`
      prev.hidden = to === 1
      nextNo.textContent = pad(to)
      nextLabel.textContent = to === 4 ? 'Enviar ficha' : 'Siguiente'
      ScrollTrigger.refresh()
    } })
  }
  const validate = () => {
    if (step === 1 && !labels('services').length) return 'Marca al menos una opción (vale «Aún no lo sé»).'
    if (step === 2 && !labels('budget').length) return 'Elige un rango. Sin compromiso.'
    if (step === 3 && !labels('when').length) return '¿Para cuándo lo necesitas?'
    if (step === 4) {
      $$('.f', form).forEach((f) => f.classList.remove('bad'))
      const bad: string[] = []
      if (!val('name').trim()) { bad.push('tu nombre'); (form.elements.namedItem('name') as HTMLElement).closest('.f')!.classList.add('bad') }
      if (!/^\S+@\S+\.\S+$/.test(val('email'))) { bad.push('un email válido'); (form.elements.namedItem('email') as HTMLElement).closest('.f')!.classList.add('bad') }
      if (!(form.elements.namedItem('privacy') as HTMLInputElement).checked) bad.push('aceptar la privacidad')
      if (bad.length) return `Nos falta ${bad.join(', ')}.`
    }
    return ''
  }
  next.addEventListener('click', () => {
    const msg = validate()
    if (msg) { err.textContent = msg; gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); return }
    if (step === 4) { gsap.fromTo('[data-flashfx]', { opacity: 0.9 }, { opacity: 0, duration: 0.9 }); go('done') } else go(step + 1)
  })
  prev.addEventListener('click', () => step > 1 && go(step - 1))
  form.addEventListener('submit', (e) => { e.preventDefault(); next.click() })
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-preselect]')
    if (!a?.dataset.preselect) return
    const inp = form.querySelector<HTMLInputElement>(`input[name="services"][value="${a.dataset.preselect}"]`)
    if (inp) { inp.checked = true; sync() }
  })
  const copy = async (text: string, el: HTMLElement, labelEl: HTMLElement) => {
    const old = labelEl.textContent
    try { await navigator.clipboard.writeText(text); labelEl.textContent = 'Copiado ✓'; el.classList.add('ok') } catch { labelEl.textContent = text }
    setTimeout(() => { labelEl.textContent = old; el.classList.remove('ok') }, 1800)
  }
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy!, b, $('[data-copy-label]', b) ?? b)))
  $('[data-copy-msg]').addEventListener('click', (e) => { const b = e.currentTarget as HTMLElement; copy($('[data-sentence]').textContent!.replace(/\s+/g, ' ').trim(), b, $('.tag__txt', b)) })
}

/* ---------------------------------------------------------------- chrome */
function initChrome() {
  const nav = $('[data-nav]'), prog = $('[data-progress]'), chapter = $('[data-chapter]')
  lenis.on('scroll', ({ scroll, direction, progress }: { scroll: number; direction: number; progress: number }) => {
    gsap.set(prog, { scaleX: progress })
    nav.classList.toggle('is-scrolled', scroll > 40)
    nav.classList.toggle('is-hidden', direction > 0 && scroll > 600 && !menuOpen)
  })
  // temas por sección
  $$('[data-theme-section]').forEach((s) => ScrollTrigger.create({
    trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: (st) => { if (st.isActive) root.dataset.theme = s.dataset.themeSection },
  }))
  const secs = $$('[data-chapter-name]')
  secs.forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: (st) => {
      if (!st.isActive) return
      chapter.innerHTML = `<b>${pad(i + 1)}</b>/${pad(secs.length)} ${s.dataset.chapterName}`
      gsap.fromTo(chapter, { yPercent: 50, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4 })
      $$('.nav__links a').forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + s.id))
    },
  }))
  // menú móvil
  let menuOpen = false
  const menu = $('[data-menu]'), btn = $('[data-menu-btn]')
  const setMenu = (o: boolean) => {
    menuOpen = o
    btn.setAttribute('aria-expanded', String(o))
    $('span', btn).textContent = o ? 'Cerrar' : 'Menú'
    if (o) { menu.hidden = false; lenis.stop(); gsap.to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' }); gsap.from('[data-menu-link]', { yPercent: 100, autoAlpha: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out', delay: 0.3 }) }
    else gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut', onComplete: () => { menu.hidden = true; lenis.start() } })
  }
  btn.addEventListener('click', () => setMenu(!menuOpen))
  // anclas suaves
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')!.slice(1)
    if (id.startsWith('exp-') || a.closest('[data-dossier]')) return
    const el = id === 'top' ? 0 : document.getElementById(id)
    if (el === null) return
    e.preventDefault()
    if (menuOpen) setMenu(false)
    setTimeout(() => lenis.scrollTo(el as HTMLElement | number, { duration: 1.6 }), menuOpen ? 600 : 0)
  })
  // reloj y estado
  const tick = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(new Date()).map((p) => [p.type, p.value]))
    $$('[data-clock]').forEach((c) => (c.textContent = `${parts.hour}:${parts.minute}`))
    const h = +parts.hour + +parts.minute / 60
    const wk = !['sáb', 'dom'].some((d) => parts.weekday?.startsWith(d))
    $('[data-open]').textContent = wk && h >= 9.5 && h < 18 ? 'abierto ahora' : 'cerrado, te leemos mañana'
  }
  tick(); setInterval(tick, 30000)
  // botón "No pulsar"
  let presses = 0
  const np = $('[data-nopulsar]')
  const replies = ['¿Qué te hemos dicho?', 'En serio, no.', 'Vale, tú ganas.', 'No pulsar']
  np.addEventListener('click', () => {
    np.textContent = replies[Math.min(presses, 3)]
    presses = presses >= 3 ? 0 : presses + 1
    gsap.fromTo('[data-flashfx]', { opacity: 1 }, { opacity: 0, duration: 0.8 })
    gsap.fromTo('[data-ft-brand] b', { rotate: 0 }, { rotate: 360, duration: 1, ease: 'expo.out' })
  })
}

/* ---------------------------------------------------------------- boot */
render()
initCursor()
const { seq, intro } = initHero()
initMarquees()
initReveals()
initTiger()
initAccordions()
const route = initCases()
initTeam()
initPlan()
initForm()
initChrome()
loader(seq.ready).then(() => {
  lenis.start()
  intro.play()
  ScrollTrigger.refresh()
  if (location.hash.startsWith('#exp-')) route()
})
