import { steps } from '../content'

export function renderSteps() {
  const box = document.querySelector<HTMLElement>('[data-stack]')
  if (!box) return
  box.innerHTML = steps.map((s, i) => `
    <article class="stack__card" style="--i:${i}">
      <div class="stack__top mono"><span>Fase ${s.n} / 04</span><span>${s.time}</span></div>
      <p class="stack__n" aria-hidden="true">${s.n}</p>
      <div class="stack__body">
        <h3 class="stack__name">${s.name}</h3>
        <p class="stack__text">${s.text}</p>
        <ul class="stack__out mono">${s.out.map((o) => `<li>${o}</li>`).join('')}</ul>
      </div>
    </article>`).join('')
}
