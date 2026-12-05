import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './style.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { services, cases, steps, faqs, formOptions, vibes } from '../../src/content'

gsap.registerPlugin(ScrollTrigger, SplitText)

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[]
const pad = (n: number, l = 2) => String(n).padStart(l, '0')

/* ------------------------------------------------------------------ scroll */
const lenis = new Lenis({ duration: 1.15, smoothWheel: !reduced })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop()

/* ------------------------------------------------------------------ render */
function render() {
  $('[data-services]').innerHTML = services.map((s, i) => `
    <li class="svc__item" data-svc="${s.id}">
      <button class="svc__row" type="button" aria-expanded="false" data-cursor="Abrir">
        <span class="svc__n">${pad(i + 1)}</span>
        <span class="svc__name"><span class="svc__glyph"></span><span class="scr">${s.name}</span></span>
        <span class="svc__price"><b>desde ${s.from}</b><span>${s.time}</span></span>
      </button>
      <div class="svc__panel"><div><div class="svc__body">
        <p class="svc__claim">${s.claim}<small>Ideal si: ${s.idealIf}</small></p>
        <ul class="svc__items">${s.items.map((t) => `<li>${t}</li>`).join('')}</ul>
        <div class="svc__cta"><a href="#contacto" class="btn" data-preselect="${s.id}"><span class="btn__n">${pad(i + 1)}</span><span class="btn__t" data-scramble>Lo quiero</span><span class="btn__a">→</span></a></div>
      </div></div></div>
    </li>`).join('')

  $('[data-cases]').innerHTML = cases.map((c, i) => `
    <li class="caserow">
      <a href="#exp-${c.id}" data-cursor="Abrir expediente">
        <span class="caserow__meta"><span>Exp. ${pad(i + 1, 3)}</span><span>${c.tags.join(', ')}</span></span>
        <span class="caserow__name">${c.client.split(' ·')[0]}<span class="caserow__box">${c.year}</span></span>
        <span class="caserow__right">${c.award ?? c.year}</span>
        <span class="caserow__stamp">RESUELTO</span>
      </a>
    </li>`).join('')

  $('[data-plan]').innerHTML = steps.map((s) => `
    <li class="plan__item" data-step="${s.n}">
      <header><span>Fase ${s.n}</span><span>${s.time}</span></header>
      <h3>${s.name}<small>Lo que te llevas: ${s.out.join(' · ')}</small></h3>
      <p>${s.text}</p>
    </li>`).join('')

  $('[data-faq]').innerHTML = faqs.map((f, i) => `
    <li class="faq__item">
      <button class="faq__q" type="button" aria-expanded="false"><span>${pad(i + 1)}</span><b>${f.q}</b><i>+</i></button>
      <div class="faq__a"><div><p>${f.a}</p></div></div>
    </li>`).join('')

  const groups = formOptions as Record<string, { value: string; label: string }[]>
  $$('[data-group]').forEach((g) => {
    const name = g.dataset.group!
    const multi = g.hasAttribute('data-multi')
    g.innerHTML = groups[name].map((o) => `<label class="opt"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${o.value}" data-label="${o.label}" /><span>${o.label}</span></label>`).join('')
  })

  $('[data-vibes]').innerHTML = vibes.map((v, i) => `<button type="button" data-vibe="${i}" aria-pressed="${i === 0}">${v.label}</button>`).join(', ')

  const scale = $('[data-scale]')
  scale.innerHTML = [200, 190, 180, 170, 160, 150].map((h, i) => `<div style="top:${8 + i * 16}%">${h}</div>`).join('')

  const y = String(new Date().getFullYear())
  $$('[data-year]').forEach((e) => (e.textContent = y))
}

/* ------------------------------------------------------------------ frames */
function sequence(canvas: HTMLCanvasElement, path: (i: number) => string, count: number, onFirst?: () => void) {
  const ctx = canvas.getContext('2d')!
  const imgs: (HTMLImageElement | undefined)[] = new Array(count)
  let current = 0
  const load = (i: number) => {
    if (imgs[i]) return Promise.resolve()
    return new Promise<void>((res) => {
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => { imgs[i] = im; if (i === current) draw(i); res() }
      im.onerror = () => res()
      im.src = path(i + 1)
    })
  }
  const nearest = (i: number) => {
    for (let d = 0; d < count; d++) {
      if (imgs[i - d]) return imgs[i - d]
      if (imgs[i + d]) return imgs[i + d]
    }
  }
  function draw(i: number) {
    current = i
    const im = nearest(i)
    if (!im) return
    const dpr = Math.min(devicePixelRatio, 2)
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    const r = Math.max(w / im.naturalWidth, h / im.naturalHeight)
    const dw = im.naturalWidth * r, dh = im.naturalHeight * r
    ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh)
  }
  // carga progresiva: 1 de cada 8, luego 1 de cada 2, luego todo
  const ready = load(0).then(() => { draw(0); onFirst?.() })
  ready.then(async () => {
    for (const step of [8, 2, 1]) {
      const batch: Promise<void>[] = []
      for (let i = 0; i < count; i += step) batch.push(load(i))
      await Promise.all(batch)
    }
  })
  return { draw, ready, set: (p: number) => draw(Math.round(gsap.utils.clamp(0, 1, p) * (count - 1))) }
}

/* ------------------------------------------------------------------ scramble */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=/<>'
function scramble(el: HTMLElement) {
  if (reduced || el.dataset.busy) return
  const tgt = el.childElementCount ? null : el
  if (!tgt) return
  const text = el.dataset.text ?? (el.dataset.text = el.textContent ?? '')
  el.dataset.busy = '1'
  let f = 0
  const total = Math.min(18, text.length * 2)
  const tick = () => {
    f++
    el.textContent = [...text].map((c, i) => (c === ' ' || i < (f / total) * text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
    if (f < total) requestAnimationFrame(tick)
    else { el.textContent = text; delete el.dataset.busy }
  }
  tick()
}
function initScramble() {
  document.addEventListener('mouseover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-scramble]')
    if (t && !t.contains(e.relatedTarget as Node)) scramble(t)
    const svc = (e.target as HTMLElement).closest('.svc__row')
    if (svc && !svc.contains(e.relatedTarget as Node)) scramble($('.scr', svc))
  })
}

/* ------------------------------------------------------------------ cursor */
function initCursor() {
  if (!fine || reduced) return
  document.documentElement.classList.add('has-cursor')
  const c = $('.cursor'), label = $('.cursor__label', c)
  const xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' })
  const yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' })
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY) })
  document.addEventListener('mouseover', (e) => {
    const t = e.target as HTMLElement
    const lab = t.closest<HTMLElement>('[data-cursor]')
    c.classList.toggle('is-label', !!lab)
    if (lab) label.textContent = lab.dataset.cursor!
    c.classList.toggle('is-hover', !lab && !!t.closest('a, button, label'))
  })
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35)
    })
    el.addEventListener('pointerleave', () => { x(0); y(0) })
  })
}

/* ------------------------------------------------------------------ preloader */
function preloader(ready: Promise<unknown>) {
  const pre = $('.pre')
  if (reduced) { pre.remove(); return Promise.resolve() }
  const n = $('[data-count]'), line = $('[data-pre-line]')
  const o = { v: 0 }
  return new Promise<void>((done) => {
    const tl = gsap.timeline()
    tl.to(o, { v: 82, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { n.textContent = pad(Math.round(o.v)); gsap.set(line, { scaleX: o.v / 100 }) } })
    Promise.all([ready, document.fonts.ready, new Promise((r) => tl.eventCallback('onComplete', r))]).then(() => {
      gsap.timeline({ onComplete: () => { pre.remove(); done() } })
        .to(o, { v: 100, duration: 0.5, ease: 'power2.out', onUpdate: () => { n.textContent = pad(Math.round(o.v)); gsap.set(line, { scaleX: o.v / 100 }) } })
        .to('.shutter i', { scaleY: 1, duration: 0.6, ease: 'expo.inOut' })
        .set(pre, { backgroundColor: 'transparent' })
        .set('.pre > :not(.shutter)', { autoAlpha: 0 })
        .to('.shutter i:first-child', { yPercent: -101, duration: 0.9, ease: 'expo.inOut' }, '+=0.05')
        .to('.shutter i:last-child', { yPercent: 101, duration: 0.9, ease: 'expo.inOut' }, '<')
    })
  })
}

/* ------------------------------------------------------------------ hero */
function initHero() {
  const hero = $('[data-hero]'), frame = $('[data-hero-frame]')
  const seq = sequence($('[data-hero-canvas]'), (i) => `./hero/f${pad(i, 3)}.webp`, 145)
  const titleWords = $$('.hero__title .w, .hero__title .sup-box, .hero__title .ast')
  const intro = gsap.timeline({ paused: true })
    .from(frame, { clipPath: 'inset(50% 0 50% 0)', duration: 1.3, ease: 'expo.inOut' })
    .from(titleWords, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, '-=0.6')
    .from('.hero .tag, .hero__foot > *', { autoAlpha: 0, y: 12, duration: 0.8, ease: 'power3.out', stagger: 0.05 }, '-=0.9')

  const outro = $$('[data-hero-outro] p')
  outro.forEach((p) => (p.innerHTML = `<span>${p.innerHTML}</span>`))
  gsap.set($$('[data-hero-outro] p > span'), { yPercent: 110 })

  const mm = gsap.matchMedia()
  mm.add({ d: '(min-width: 761px)', m: '(max-width: 760px)' }, (ctx) => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (s) => seq.set(s.progress * 1.05) } })
    tl.to(frame, { top: 0, width: '100vw', height: '100svh', aspectRatio: 'auto', duration: 1, ease: 'power2.inOut' }, 0.15)
      .to('.hero__title', { yPercent: ctx.conditions!.d ? -30 : -15, autoAlpha: 0, duration: 0.6 }, 0.25)
      .to('.hero .tag, .hero__foot', { autoAlpha: 0, duration: 0.3 }, 0.15)
      .to('.hero__rec', { autoAlpha: 0, duration: 0.2 }, 1)
      .to($$('[data-hero-outro] p > span'), { yPercent: 0, stagger: 0.25, duration: 0.5, ease: 'power3.out' }, 1.2)
      .to('[data-hero-outro]', { autoAlpha: 0, duration: 0.4 }, 2.4)
      .to(frame, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'power2.in' }, 2.5)
  })
  addEventListener('resize', () => seq.draw(0))
  return { seq, intro }
}

/* ------------------------------------------------------------------ text reveals */
function initReveals() {
  $$('[data-lines]').forEach((el) => {
    const st = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' })
    gsap.from(st.lines, { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 82%' } })
  })
  // filetes que se dibujan
  $$('.list-head, .svc__item, .caserow, .record__list li, .faq__item, .plan__item').forEach((el) => {
    el.style.borderBottomColor = 'transparent'
    const rule = document.createElement('i')
    rule.style.cssText = 'position:absolute;left:0;right:0;bottom:-1px;height:1px;background:currentColor;transform-origin:left;transform:scaleX(0);pointer-events:none'
    el.style.position ||= 'relative'
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    el.appendChild(rule)
    gsap.to(rule, { scaleX: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
  })
  // censura que se retira
  $$('[data-redact]').forEach((el) => {
    gsap.fromTo(el, { '--r': 1 }, { '--r': 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 70%', end: 'top 35%', scrub: true } })
    el.addEventListener('mouseenter', () => gsap.to(el, { '--r': 0, duration: 0.5, ease: 'power3' }))
  })
  $$('[data-inline]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 75%', onEnter: () => el.classList.add('is-in') }))
  // contadores
  $$('[data-counter]').forEach((el) => {
    const to = +el.dataset.counter!
    const o = { v: 0 }
    gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => (el.textContent = String(Math.round(o.v))) })
  })
  // nombres de expedientes: entran por máscara
  $$('.caserow__name, .svc__name').forEach((el) => {
    gsap.from(el, { clipPath: 'inset(0 0 100% 0)', y: 40, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } })
  })
}

/* ------------------------------------------------------------------ tigre */
function initTiger() {
  const sec = $('[data-tiger]')
  const seq = sequence($('[data-tiger-canvas]'), (i) => `./seq/f${pad(i, 3)}.webp`, 121)
  const deg = $('[data-tiger-deg]')
  const lines = $$('[data-tiger-line]')
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: (s) => { seq.set(s.progress); deg.textContent = pad(Math.round(s.progress * 360), 3) } } })
  lines.forEach((l, i) => {
    tl.fromTo(l, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, i * 1.2 + 0.2)
    if (i < lines.length - 1) tl.to(l, { autoAlpha: 0, y: -40, duration: 0.5 }, i * 1.2 + 1)
  })
  tl.to({}, { duration: 0.6 })
}

/* ------------------------------------------------------------------ servicios */
function initServices() {
  $$('.svc__item').forEach((it) => {
    const b = $('.svc__row', it)
    b.addEventListener('click', () => {
      const open = !it.classList.contains('is-open')
      $$('.svc__item.is-open').forEach((o) => { o.classList.remove('is-open'); $('.svc__row', o).setAttribute('aria-expanded', 'false') })
      it.classList.toggle('is-open', open)
      b.setAttribute('aria-expanded', String(open))
      setTimeout(() => ScrollTrigger.refresh(), 850)
    })
  })
  $$('.faq__item').forEach((it) => {
    const b = $('.faq__q', it)
    b.addEventListener('click', () => {
      const open = it.classList.toggle('is-open')
      b.setAttribute('aria-expanded', String(open))
      setTimeout(() => ScrollTrigger.refresh(), 750)
    })
  })
}

/* ------------------------------------------------------------------ equipo */
function initTeam() {
  const stage = $('[data-team-stage]'), cap = $('[data-vibe-caption]'), cnt = $('[data-vibe-count]')
  const flash = $('.lineup .flash')
  const fallback = './hero/f145.webp'
  stage.innerHTML = vibes.map((v, i) => `<img src=".${v.src}" alt="${v.alt}" loading="lazy" data-i="${i}" />`).join('')
  const imgs = $$<HTMLImageElement>('img', stage)
  imgs.forEach((im, i) => {
    im.onerror = () => {
      im.onerror = null
      im.classList.add('is-fallback')
      im.src = i % 2 ? './hero/f060.webp' : fallback
      im.style.objectPosition = `${30 + i * 15}% 40%`
    }
  })
  let cur = -1
  const show = (i: number) => {
    if (i === cur) return
    const prev = imgs[cur]
    cur = i
    const im = imgs[i]
    stage.appendChild(im)
    gsap.fromTo(im, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: reduced ? 0 : 1, ease: 'expo.inOut', onComplete: () => prev && gsap.set(prev, { clipPath: 'inset(100% 0 0 0)' }) })
    gsap.fromTo(im, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'expo.out' })
    cap.textContent = vibes[i].caption.split(' — ')[0]
    cnt.textContent = `${pad(i + 1)}/${pad(vibes.length)}`
    $$('[data-vibe]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.vibe! === i)))
  }
  show(0)
  $$('[data-vibe]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.vibe!)))
  $('[data-vibe-shuffle]').addEventListener('click', () => {
    let n = cur
    while (n === cur) n = (Math.random() * vibes.length) | 0
    show(n)
  })
  $('[data-lineup]').addEventListener('click', () => {
    gsap.fromTo(flash, { opacity: 0.95 }, { opacity: 0, duration: 0.8, ease: 'power2.out' })
    show((cur + 1) % vibes.length)
  })
  gsap.from('.lineup__scale div', { scaleX: 0, transformOrigin: 'left', stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '[data-lineup]', start: 'top 75%' } })
}

/* ------------------------------------------------------------------ plan */
function initPlan() {
  const num = $('[data-plan-num]')
  $$('.plan__item').forEach((it) => {
    ScrollTrigger.create({
      trigger: it, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => {
        if (!s.isActive) return
        const n = it.dataset.step!
        if (num.textContent === n) return
        gsap.timeline().to(num, { yPercent: -20, autoAlpha: 0, duration: 0.25, ease: 'power2.in' })
          .add(() => (num.textContent = n)).fromTo(num, { yPercent: 20, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' })
      },
    })
  })
}

/* ------------------------------------------------------------------ formulario */
function initForm() {
  const form = $<HTMLFormElement>('[data-form]')
  const err = $('[data-err]'), done = $('[data-done]')
  const sent = (k: string, v: string) => {
    const b = $(`[data-s="${k}"]`)
    const val = v.trim() || '—'
    if (b.textContent === val) return
    b.textContent = val
    b.classList.toggle('on', val !== '—')
    if (!reduced) gsap.fromTo(b, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' })
  }
  const labels = (name: string) => $$<HTMLInputElement>(`input[name="${name}"]:checked`, form).map((i) => i.dataset.label!.toLowerCase())
  const sync = () => {
    sent('name', (form.elements.namedItem('name') as HTMLInputElement).value)
    sent('company', (form.elements.namedItem('company') as HTMLInputElement).value)
    const s = labels('services')
    sent('services', s.length > 1 ? s.slice(0, -1).join(', ') + ' y ' + s.at(-1) : s[0] ?? '')
    sent('budget', labels('budget')[0] ?? '')
    sent('when', labels('when')[0] ?? '')
  }
  form.addEventListener('input', sync)
  form.addEventListener('change', sync)
  // preselección desde CTAs
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-preselect]')
    if (!a || !a.dataset.preselect) return
    const inp = form.querySelector<HTMLInputElement>(`input[name="services"][value="${a.dataset.preselect}"]`)
    if (inp) { inp.checked = true; sync() }
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    $$('.field', form).forEach((f) => f.classList.remove('bad'))
    const name = form.elements.namedItem('name') as HTMLInputElement
    const email = form.elements.namedItem('email') as HTMLInputElement
    const missing: string[] = []
    if (!labels('services').length) missing.push('qué necesitas')
    if (!name.value.trim()) { missing.push('tu nombre'); name.closest('.field')!.classList.add('bad') }
    if (!/^\S+@\S+\.\S+$/.test(email.value)) { missing.push('un email válido'); email.closest('.field')!.classList.add('bad') }
    if (missing.length) {
      err.textContent = `Nos falta ${missing.join(', ')}.`
      gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' })
      return
    }
    err.textContent = ''
    $$('.form__q, .form__end', form).forEach((q) => gsap.to(q, { autoAlpha: 0.25, duration: 0.4 }))
    done.hidden = false
    gsap.from(done, { y: 30, autoAlpha: 0, duration: 0.8, ease: 'expo.out' })
    lenis.scrollTo(done, { offset: -120 })
    ScrollTrigger.refresh()
  })
  const copy = async (text: string, btn: HTMLElement) => {
    const t = $('.btn__t', btn) ?? btn
    const old = t.textContent
    try { await navigator.clipboard.writeText(text); t.textContent = 'Copiado ✓' } catch { t.textContent = text }
    setTimeout(() => (t.textContent = old), 1800)
  }
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy!, b)))
  $('[data-copy-msg]').addEventListener('click', (e) => copy($('.sentence__text').textContent!.replace(/\s+/g, ' ').trim(), e.currentTarget as HTMLElement))
}

/* ------------------------------------------------------------------ vista de caso */
function initCase() {
  const view = $('[data-case]'), inner = $('[data-case-inner]'), cur = $('.curtain'), curT = $('[data-curtain-t]')
  const bars = $$('i', cur)
  let lastY = 0
  const curtain = (label: string, mid: () => void) => {
    if (reduced) { mid(); return }
    curT.textContent = label
    gsap.timeline()
      .set(bars, { scaleY: 0, yPercent: 0 })
      .to(bars, { scaleY: 1, duration: 0.6, ease: 'expo.inOut' })
      .to(curT, { opacity: 1, duration: 0.2 }, '-=0.15')
      .add(mid)
      .to(curT, { opacity: 0, duration: 0.2 }, '+=0.25')
      .to(bars[0], { yPercent: -101, duration: 0.8, ease: 'expo.inOut' })
      .to(bars[1], { yPercent: 101, duration: 0.8, ease: 'expo.inOut' }, '<')
  }
  const fill = (id: string) => {
    const i = cases.findIndex((c) => c.id === id)
    const c = cases[i]
    const next = cases[(i + 1) % cases.length]
    inner.innerHTML = `
      <div class="case__top"><span>Expediente ${pad(i + 1, 3)} — ${c.client}</span><a href="#expedientes" data-scramble data-close>Cerrar ✕</a></div>
      <h2 class="case__title">${c.client.split(' ·')[0]}<em>.</em></h2>
      <p class="case__sub">${c.title}</p>
      <dl class="case__facts">
        <div><dt>Año</dt><dd>${c.year}</dd></div>
        <div><dt>Disciplinas</dt><dd>${c.tags.join(', ')}</dd></div>
        <div><dt>Reconocimiento</dt><dd>${c.award ?? '—'}</dd></div>
        <div><dt>Estado</dt><dd>Resuelto</dd></div>
      </dl>
      <div class="case__ph">Imágenes del proyecto pendientes — sustituir por material real</div>
      <div class="case__body">
        <div><h3>El problema</h3><p>${c.challenge}</p></div>
        <div><h3>Lo que hicimos</h3><p>${c.did}</p></div>
        <div><h3>El resultado</h3><p>${c.result}</p></div>
      </div>
      <div class="case__actions"><a href="#contacto" class="btn" data-close-to="contacto"><span class="btn__n">Nº 01</span><span class="btn__t">Quiero algo así</span><span class="btn__a">→</span></a></div>
      <a class="case__next" href="#exp-${next.id}"><small>Siguiente expediente</small><span>${next.client.split(' ·')[0]} →</span></a>`
    view.scrollTop = 0
  }
  const route = () => {
    const m = location.hash.match(/^#exp-(\w+)/)
    if (m && cases.some((c) => c.id === m[1])) {
      const c = cases.find((x) => x.id === m[1])!
      if (view.hidden) lastY = scrollY
      curtain(c.client.split(' ·')[0], () => { fill(m[1]); view.hidden = false; lenis.stop(); document.body.style.overflow = 'hidden' })
    } else if (!view.hidden) {
      const target = location.hash.slice(1)
      curtain('Archivado', () => {
        view.hidden = true; document.body.style.overflow = ''; lenis.start()
        const el = target ? document.getElementById(target) : null
        if (el) lenis.scrollTo(el, { immediate: true, offset: -40 })
        else lenis.scrollTo(lastY, { immediate: true })
      })
    }
  }
  addEventListener('hashchange', route)
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !view.hidden) location.hash = 'expedientes' })
  return route
}

/* ------------------------------------------------------------------ chrome */
function initChrome() {
  const bar = $('[data-progress]'), chapter = $('[data-chapter]'), nav = $('[data-nav]')
  lenis.on('scroll', ({ progress, direction, scroll }: { progress: number; direction: number; scroll: number }) => {
    gsap.set(bar, { scaleX: progress })
    gsap.to(nav, { yPercent: direction > 0 && scroll > 400 ? -110 : 0, duration: 0.5, ease: 'power3', overwrite: 'auto' })
  })
  const secs = $$('[data-chapter-name]')
  secs.forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: 'top 50%', end: 'bottom 50%',
    onToggle: (st) => { if (st.isActive) { chapter.dataset.text = `${pad(i + 1)}/${pad(secs.length)} ${s.dataset.chapterName}`; chapter.textContent = chapter.dataset.text; scramble(chapter) } },
  }))
  // anclas suaves
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')!.slice(1)
    if (id.startsWith('exp-')) return
    if (!$('[data-case]').hidden) return // la ruta se encarga
    const el = id === 'top' ? 0 : document.getElementById(id)
    if (el === null) return
    e.preventDefault()
    lenis.scrollTo(el as HTMLElement | number, { offset: id === 'top' ? 0 : -40, duration: 1.6 })
  })
  // reloj / abierto
  const clock = $('[data-clock]'), open = $('[data-open]')
  const tick = () => {
    const now = new Date()
    const f = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', weekday: 'short' })
    const parts = Object.fromEntries(f.formatToParts(now).map((p) => [p.type, p.value]))
    clock.textContent = `${parts.hour}:${parts.minute}`
    const h = +parts.hour + +parts.minute / 60
    const wk = !['sáb', 'dom'].some((d) => parts.weekday?.startsWith(d))
    open.textContent = wk && h >= 9.5 && h < 18 ? '● Abierto ahora' : '○ Cerrado — te leemos mañana'
  }
  tick(); setInterval(tick, 30000)
  // easter egg: escribe "buas"
  let buf = ''
  addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input, textarea')) return
    buf = (buf + e.key.toLowerCase()).slice(-4)
    if (buf === 'buas') {
      const b = document.createElement('div')
      b.textContent = '¡buas!'
      b.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;z-index:400;font:400 30vw/1 var(--serif);font-style:italic;color:var(--acc);pointer-events:none'
      document.body.appendChild(b)
      gsap.fromTo(b, { scale: 0.6, opacity: 1 }, { scale: 1.2, opacity: 0, duration: 1.4, ease: 'expo.out', onComplete: () => b.remove() })
    }
  })
}

/* ------------------------------------------------------------------ boot */
render()
initScramble()
initCursor()
const { seq, intro } = initHero()
initServices()
initReveals()
initTiger()
initTeam()
initPlan()
initForm()
initChrome()
const route = initCase()
preloader(seq.ready).then(() => {
  lenis.start()
  intro.play()
  ScrollTrigger.refresh()
  if (location.hash.startsWith('#exp-')) route()
})
