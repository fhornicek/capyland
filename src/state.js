// ── Společný stav ────────────────────────────────────────────────────────────
// Společný stav hry. Číst ho může každý soubor přímo (import { me } from './state.js'), ale JavaScript nedovolí přepsat
// proměnnou z jiného souboru. Mění se proto jen tady přes set({ aim: null }).
export let now = 0, me = null // čas hry v sekundách, postava hráče
export let aim = null, held = null // kam ukazuje myš (stojící kapybara se tam dívá) a držený prst nebo tlačítko
export let zone = null // část ostrova, kde hráč je
export let mini = null, run = null // otevřená minihra (null = ostrov), rozehraná hra
export let den = null, inHome = false, building = false // nora (staví se při prvním vstupu), jsme doma, zařizuje se
export let cast = null // nahozeno (null = nerybaří)
export function set(o) {
  ({ now = now, me = me, aim = aim, held = held, zone = zone, mini = mini, run = run, den = den, inHome = inHome, building = building, cast = cast } = o)
}

export const keys = new Set() // držené šipky
export const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }
