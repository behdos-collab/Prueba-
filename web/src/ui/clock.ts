/** Reloj de Murcia + estado abierto/cerrado (L–V 9:30–18:00) */
export function initClock() {
  const els = document.querySelectorAll<HTMLElement>('[data-clock]')
  const state = document.querySelectorAll<HTMLElement>('[data-open-state]')
  const fmt = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hour12: false,
  })
  const tick = () => {
    const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]))
    els.forEach((e) => (e.textContent = `${parts.hour}:${parts.minute}:${parts.second}`))
    const h = +parts.hour + +parts.minute / 60
    const weekend = /s[aá]b|dom/i.test(parts.weekday)
    const open = !weekend && h >= 9.5 && h < 18
    const msg = open ? 'Estudio abierto · te cogemos el teléfono' : weekend ? 'Finde · leemos el email igual' : 'Cerrado · respondemos a primera hora'
    state.forEach((s) => (s.textContent = msg))
  }
  tick()
  setInterval(tick, 1000)
  document.querySelectorAll('[data-year]').forEach((e) => (e.textContent = String(new Date().getFullYear())))
}
