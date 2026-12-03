import { gsap } from 'gsap'
import { formOptions, contact } from '../content'
import { $, $$, reduced } from '../core/env'
import { scrollTo } from '../core/scroll'

/**
 * Formulario de captación en 4 pasos + frase que se escribe sola + recordatorio
 * si el usuario lo deja a medias. Envío:
 *  - VITE_FORM_ENDPOINT (Formspree, Make, n8n, Netlify Forms…) → POST JSON
 *  - si no hay endpoint → abre el cliente de correo con todo redactado
 */
const ENDPOINT = (import.meta as any).env?.VITE_FORM_ENDPOINT as string | undefined
const data = { services: [] as string[], budget: '', when: '' }
let step = 1
let touched = false
let sent = false

const labelOf = (group: keyof typeof formOptions, v: string) => formOptions[group].find((o) => o.value === v)?.label ?? v

export function renderForm() {
  ;(['services', 'budget', 'when'] as const).forEach((g) => {
    const box = $(`[data-group="${g}"]`)
    const multi = box.hasAttribute('data-multi')
    box.innerHTML = formOptions[g].map((o) => `
      <label class="chip"><input type="${multi ? 'checkbox' : 'radio'}" name="${g}" value="${o.value}" /><span>${o.label}</span></label>`).join('')
  })
}

export function preselect(id: string) {
  const input = document.querySelector<HTMLInputElement>(`[data-group="services"] input[value="${id}"]`)
  if (!input) return
  if (!input.checked) { input.checked = true; input.dispatchEvent(new Event('change', { bubbles: true })) }
  goTo(1)
}

function updateSentence() {
  const f = $<HTMLFormElement>('[data-form]')
  const set = (k: string, v: string, fallback: string) => {
    const el = document.querySelector<HTMLElement>(`[data-s="${k}"]`)!
    const next = v || fallback
    if (el.textContent !== next) { el.textContent = next; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash') }
    el.classList.toggle('is-empty', !v)
  }
  const svc = data.services.map((s) => labelOf('services', s).toLowerCase())
  const svcText = svc.length > 1 ? `${svc.slice(0, -1).join(', ')} y ${svc.at(-1)}` : svc[0] || ''
  set('services', svcText, 'ayuda')
  set('budget', data.budget ? labelOf('budget', data.budget).toLowerCase() : '', 'aún por ver')
  set('when', data.when ? labelOf('when', data.when).toLowerCase() : '', 'cuanto antes')
  set('name', (f.elements.namedItem('name') as HTMLInputElement).value.trim(), 'alguien con prisa')
  set('company', (f.elements.namedItem('company') as HTMLInputElement).value.trim(), 'una empresa genial')
}

function goTo(n: number) {
  const steps = $$('[data-step]')
  const cur = steps.find((s) => !s.hidden)
  const next = document.querySelector<HTMLElement>(`[data-step="${n}"]`)!
  if (cur === next) return
  const dir = n > step ? 1 : -1
  step = n
  const swap = () => {
    steps.forEach((s) => (s.hidden = s !== next))
    if (!reduced) gsap.fromTo(next, { x: 40 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'expo.out' })
    next.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
  }
  if (cur && !reduced) gsap.to(cur, { x: -40 * dir, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: swap })
  else swap()
  $('[data-step-now]').textContent = String(n)
  ;($('[data-progress]') as HTMLElement).style.width = `${n * 25}%`
  $('[data-prev]').hidden = n === 1
  const nextBtn = $('[data-next]')
  const label = n === 4 ? 'Enviar y dar el golpe' : 'Siguiente'
  const roll = nextBtn.querySelector<HTMLElement>('.btn__roll')!
  roll.textContent = label
  roll.dataset.text = label
  error('')
}

function error(msg: string) { $('[data-error]').textContent = msg }

function validate(n: number): boolean {
  const f = $<HTMLFormElement>('[data-form]')
  if (n === 1 && !data.services.length) return error('Marca al menos una opción (vale “Aún no lo sé”).'), false
  if (n === 2 && !data.budget) return error('Elige una horquilla. Es orientativa, de verdad.'), false
  if (n === 3 && !data.when) return error('¿Para cuándo lo necesitas?'), false
  if (n === 4) {
    let ok = true
    ;['name', 'email'].forEach((k) => {
      const i = f.elements.namedItem(k) as HTMLInputElement
      const bad = !i.value.trim() || (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value))
      i.closest('.field')!.classList.toggle('is-invalid', bad)
      if (bad) ok = false
    })
    if (!ok) return error('Necesitamos tu nombre y un email válido para responderte.'), false
    if (!(f.elements.namedItem('privacy') as HTMLInputElement).checked) return error('Acepta la política de privacidad para poder escribirte.'), false
  }
  error('')
  return true
}

async function submit() {
  const f = $<HTMLFormElement>('[data-form]')
  const val = (k: string) => (f.elements.namedItem(k) as HTMLInputElement).value.trim()
  const payload = {
    nombre: val('name'), email: val('email'), empresa: val('company'), mensaje: val('message'),
    servicios: data.services.map((s) => labelOf('services', s)), presupuesto: labelOf('budget', data.budget), plazo: labelOf('when', data.when),
    frase: document.querySelector('.sentence__text')!.textContent!.replace(/\s+/g, ' ').trim(),
    origen: location.href,
  }
  const btn = $<HTMLButtonElement>('[data-next]')
  btn.disabled = true
  try {
    if (ENDPOINT) {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
      if (!r.ok) throw new Error(String(r.status))
    } else {
      const body = `${payload.frase}\n\n${payload.mensaje}\n\n—\nEmail: ${payload.email}\nEmpresa: ${payload.empresa}`
      location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Propuesta · ${payload.empresa || payload.nombre}`)}&body=${encodeURIComponent(body)}`
    }
    sent = true
    ;(window as any).dataLayer?.push({ event: 'lead', ...payload })
    localStorage.removeItem('buas:draft')
    $$('[data-step]').forEach((s) => (s.hidden = s.dataset.step !== 'done'))
    $('[data-nav-buttons]').hidden = true
    ;($('[data-progress]') as HTMLElement).style.width = '100%'
    $('.form__step-count').textContent = '¡Hecho!'
    const done = $('[data-step="done"]')
    done.focus()
    if (!reduced) gsap.from(done.querySelector('.done__big'), { scale: 0.3, rotate: -12, opacity: 0, duration: 1.2, ease: 'elastic.out(1, 0.45)' })
    hideToast()
  } catch {
    error(`No se ha podido enviar. Escríbenos a ${contact.email} o llama al ${contact.phone}.`)
  } finally {
    btn.disabled = false
  }
}

/* --- Recordatorio "tu propuesta sigue a medias" --- */
let toast: HTMLElement | null = null
function showToast() {
  if (sent || toast || !touched) return
  toast = document.createElement('div')
  toast.className = 'toast'
  toast.setAttribute('role', 'status')
  toast.innerHTML = `<span class="toast__ill" aria-hidden="true">✳</span><p><b>Tu golpe está a medias.</b><br/>Te quedan ${5 - step} pasos para tener propuesta.</p><a href="#contacto" class="btn btn--sm btn--acc"><span class="btn__roll" data-text="Terminar">Terminar</span></a><button class="toast__x" aria-label="Cerrar">✕</button>`
  document.body.appendChild(toast)
  toast.querySelector('a')!.addEventListener('click', (e) => { e.preventDefault(); scrollTo('#contacto', -40); hideToast() })
  toast.querySelector('.toast__x')!.addEventListener('click', hideToast)
  gsap.fromTo(toast, { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' })
}
function hideToast() {
  if (!toast) return
  const t = toast
  toast = null
  gsap.to(t, { y: 120, opacity: 0, duration: 0.5, ease: 'expo.in', onComplete: () => t.remove() })
}

export function initForm() {
  const f = $<HTMLFormElement>('[data-form]')
  f.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement
    touched = true
    if (t.name === 'services') {
      data.services = $$<HTMLInputElement>('input[name="services"]:checked', f).map((i) => i.value)
      t.closest('.chip')?.classList.remove('pop'); void (t.closest('.chip') as HTMLElement)?.offsetWidth; t.closest('.chip')?.classList.add('pop')
    }
    if (t.name === 'budget') { data.budget = t.value; setTimeout(() => step === 2 && validate(2) && goTo(3), 380) }
    if (t.name === 'when') { data.when = t.value; setTimeout(() => step === 3 && validate(3) && goTo(4), 380) }
    updateSentence()
  })
  f.addEventListener('input', () => { touched = true; updateSentence() })
  $('[data-next]').addEventListener('click', () => { if (!validate(step)) return gsap.fromTo(f, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' }); step < 4 ? goTo(step + 1) : submit() })
  $('[data-prev]').addEventListener('click', () => step > 1 && goTo(step - 1))
  f.addEventListener('submit', (e) => e.preventDefault())
  f.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') { e.preventDefault(); ($('[data-next]') as HTMLButtonElement).click() }
  })
  updateSentence()

  // toast cuando el usuario empezó el formulario y se aleja de él
  const contactSec = document.getElementById('contacto')!
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) hideToast()
    else if (touched && !sent) {
      setTimeout(() => {
        const r = contactSec.getBoundingClientRect()
        if (!sent && (r.top > innerHeight || r.bottom < 0)) showToast()
      }, 1800)
    }
  }, { threshold: 0.05 }).observe(contactSec)
}
