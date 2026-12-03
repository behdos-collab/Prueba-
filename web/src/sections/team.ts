import { gsap } from 'gsap'
import { vibes, faqs } from '../content'
import { $, reduced } from '../core/env'
import { ill } from '../illustrations'

/* ---------- EQUIPO · "Elige tu vibe" ---------- */
export function initTeam() {
  const opts = document.querySelector<HTMLElement>('[data-vibes]')
  if (!opts) return
  const stage = $('[data-team-stage]')
  const photo = $('[data-team-photo]')
  const caption = $('[data-vibe-caption]')
  const count = $('[data-vibe-count]')
  let current = -1
  let loadedAny = false

  opts.innerHTML = vibes.map((v, i) => `<button type="button" role="tab" class="vibe-btn" aria-selected="false" data-vibe="${i}">${v.label}</button>`).join('')
  stage.innerHTML = vibes.map((v, i) => `<img src="${v.src}" alt="${v.alt}" loading="lazy" decoding="async" data-vibe-img="${i}" />`).join('')
  const imgs = Array.from(stage.querySelectorAll<HTMLImageElement>('img'))
  imgs.forEach((img) => {
    img.addEventListener('error', () => img.classList.add('is-broken'))
    img.addEventListener('load', () => { loadedAny = true; if (+img.dataset.vibeImg! === current) photo.classList.add('has-photo') })
  })

  const show = (i: number) => {
    if (i === current) return
    const prev = imgs[current]
    current = i
    const v = vibes[i]
    opts.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)))
    photo.style.setProperty('--vibe-bg', v.bg)
    caption.textContent = v.caption
    count.textContent = `${String(i + 1).padStart(2, '0')}/${String(vibes.length).padStart(2, '0')}`
    const img = imgs[i]
    const ok = img.complete && img.naturalWidth > 0
    photo.classList.toggle('has-photo', ok || (!img.classList.contains('is-broken') && loadedAny && !img.complete))
    imgs.forEach((im) => im.style.zIndex = im === img ? '2' : im === prev ? '1' : '0')
    if (reduced) { imgs.forEach((im) => im.classList.toggle('is-on', im === img)); return }
    gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.inOut',
      onComplete: () => imgs.forEach((im) => im.classList.toggle('is-on', im === img)),
    })
    // la ilustración de respaldo hace un pequeño "baile" al cambiar
    gsap.fromTo('.team__fallback', { rotate: -4, scale: 0.96 }, { rotate: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1,0.4)' })
  }
  opts.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-vibe]')
    if (b) show(+b.dataset.vibe!)
  })
  $('[data-vibe-shuffle]').addEventListener('click', () => {
    let n = current
    while (n === current) n = Math.floor(Math.random() * vibes.length)
    show(n)
  })
  show(0)
}

/* ---------- FAQ ---------- */
export function initFaq() {
  const box = document.querySelector<HTMLElement>('[data-faq]')
  if (!box) return
  box.innerHTML = faqs.map((f, i) => `
    <div class="faq__item">
      <button class="faq__q" type="button" aria-expanded="false" aria-controls="faq-${i}"><span>${f.q}</span><i class="faq__icon" aria-hidden="true"></i></button>
      <div class="faq__a" id="faq-${i}" role="region"><div><p>${f.a}</p></div></div>
    </div>`).join('')
  box.addEventListener('click', (e) => {
    const q = (e.target as HTMLElement).closest<HTMLButtonElement>('.faq__q')
    if (!q) return
    const item = q.parentElement!
    const open = !item.classList.contains('is-open')
    item.classList.toggle('is-open', open)
    q.setAttribute('aria-expanded', String(open))
  })
  // FAQ estructurada para Google
  const ld = document.createElement('script')
  ld.type = 'application/ld+json'
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
  document.head.appendChild(ld)
}

/* ---------- Copiar email ---------- */
export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => {
    const label = b.querySelector<HTMLElement>('[data-copy-label]')!
    const orig = label.textContent
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy!) } catch { location.href = `mailto:${b.dataset.copy}`; return }
      b.classList.add('is-copied')
      label.textContent = 'Copiado. Ahora pégalo 😉'
      setTimeout(() => { b.classList.remove('is-copied'); label.textContent = orig }, 2200)
    })
  })
}

/* ---------- Easter egg: "No pulsar" → lluvia de encapuchados ---------- */
export function initEasterEgg() {
  const triggers = document.querySelectorAll<HTMLElement>('[data-nopulsar], .footer__bang')
  const msgs = ['Te dijimos que no.', 'Vale, otra vez.', 'Ya eres de la banda.', '¿Damos el golpe juntos?']
  let clicks = 0
  triggers.forEach((t) => t.addEventListener('click', (e) => {
    const label = t.querySelector<HTMLElement>('[data-nopulsar-label]')
    if (label) label.textContent = msgs[Math.min(clicks, msgs.length - 1)]
    clicks++
    if (reduced) return
    const ev = e as MouseEvent
    for (let i = 0; i < 18; i++) {
      const c = document.createElement('div')
      c.className = 'confetti'
      c.innerHTML = i % 3 === 0 ? ill.sparkle : `<span class="balaclava ${i % 2 ? 'balaclava--grey' : 'balaclava--blue'}" style="width:44px;height:54px"></span>`
      c.style.color = i % 2 ? '#2A3FF5' : '#EEEAE2'
      document.body.appendChild(c)
      gsap.set(c, { x: ev.clientX - 22, y: ev.clientY - 22, rotate: gsap.utils.random(-90, 90) })
      gsap.timeline({ onComplete: () => c.remove() })
        .to(c, { x: `+=${gsap.utils.random(-320, 320)}`, duration: 1.8, ease: 'power1.out' }, 0)
        .to(c, { y: `-=${gsap.utils.random(180, 420)}`, duration: 0.7, ease: 'power2.out' }, 0)
        .to(c, { y: innerHeight + 120, duration: 1.1, ease: 'power2.in' }, 0.7)
        .to(c, { rotate: `+=${gsap.utils.random(-360, 360)}`, duration: 1.8 }, 0)
    }
  }))
}
