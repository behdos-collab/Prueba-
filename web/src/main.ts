import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './styles/base.css'
import './styles/components.css'
import './styles/sections.css'
import './styles/extras.css'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initScroll, initAnchors, initThemes } from './core/scroll'
import { runLoader } from './core/loader'
import { initTransitions } from './core/transition'
import { initCursor } from './ui/cursor'
import { initMagnetic } from './ui/magnetic'
import { initNav, initStickyCta } from './ui/nav'
import { initClock } from './ui/clock'
import { mountIllustrations, initDraw, initStickers } from './ui/stickers'
import { prepareHero, playHero } from './sections/hero'
import { initReel, initMarquees, initManifesto, initRevealLines, initTiger, initStack, initWhy, initFooter } from './sections/scrollfx'
import { renderServices, initServices } from './sections/services'
import { renderWork, initWork } from './sections/work'
import { renderForm, initForm } from './sections/form'
import { initTeam, initFaq, initCopy, initEasterEgg } from './sections/team'
import { renderSteps } from './sections/steps'

history.scrollRestoration = 'manual'

// 1 · Render de contenido dinámico (antes de medir nada)
renderServices()
renderWork()
renderSteps()
renderForm()
mountIllustrations()

// 2 · Motor de scroll + transiciones
initScroll()
initTransitions()
initAnchors()
prepareHero()

// 3 · Módulos
initCursor()
initMagnetic()
initClock()
initReel()
initMarquees()
initManifesto()
initRevealLines()
initServices()
initTiger()
initWork()
initTeam()
initStack()
initWhy()
initForm()
initFaq()
initCopy()
initFooter()
initEasterEgg()
// los triggers que dependen de posiciones absolutas, después de crear los pins
initNav()
initStickyCta()
initThemes()
ScrollTrigger.sort()
initDraw()
initStickers()

// 4 · Precarga → entrada
runLoader().then(() => {
  playHero()
  ScrollTrigger.refresh()
})

// Recalcular cuando cargan fuentes/imágenes que cambian alturas
document.fonts.ready.then(() => ScrollTrigger.refresh())
addEventListener('load', () => ScrollTrigger.refresh())
gsap.config({ nullTargetWarn: false })
