// ── Uložená hra ──────────────────────────────────────────────────────────────
import { me } from '../state.js'
import { min, clamp } from './math.js'
import { cleanHome } from '../home/catalog.js'
import { FISH } from '../fishing/catalog.js'
import { ITEMS } from '../shop/catalog.js'

// ponytail: jen localStorage, dá se podvádět; peníze a nákupy patří na server, až bude multiplayer.
export const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} } // soukromý režim: jen se neuloží
export const load = key => { try { return JSON.parse(localStorage.getItem(key)) ?? {} } catch { return {} } }
export const outfit = { hat: 'none', face: 'none', body: 'red', pet: 'none' }, save = { yuzu: 0, gift: false, games: { river: { best: 0, day: '', today: 0 }, tower: { best: 0, day: '', today: 0 } }, home: null, fish: {} }, owned = new Set(['none', 'red'])
{ // neznámé nebo poškozené hodnoty se ignorují
  const worn = load('capyland-outfit'), old = load('capyland-save')
  for (const slot in outfit) if (Object.hasOwn(ITEMS[slot], worn[slot])) owned.add(outfit[slot] = worn[slot])
  for (const slot in ITEMS) for (const id in ITEMS[slot]) if (Array.isArray(old.owned) && old.owned.includes(id)) owned.add(id)
  if (Number.isSafeInteger(old.yuzu) && old.yuzu > 0) save.yuzu = old.yuzu
  save.gift = old.gift === true
  save.home = cleanHome(old.home)
  for (const id in FISH) { // album: kolik jich chytil a jak velká byla největší
    const { n, cm } = old.fish?.[id] ?? {}, [lo, hi] = FISH[id].cm
    if ([n, cm].every(Number.isSafeInteger) && n > 0) save.fish[id] = { n: min(n, 9999), cm: clamp(cm, lo, hi) }
  }
  for (const id in save.games) {
    const from = old.games?.[id], to = save.games[id]
    for (const k of ['best', 'today']) if (Number.isSafeInteger(from?.[k]) && from[k] > 0) to[k] = from[k]
    if (/^\d{4}-\d\d-\d\d$/.test(from?.day)) to.day = from.day
  }
}
export const persist = () => store('capyland-save', { ...save, owned: [...owned] })
export const showPurse = () => document.querySelectorAll('.purse b').forEach(b => { b.textContent = save.yuzu })
export function earn(n) { save.yuzu += n; persist(); showPurse() }
export function dress() { me.wear(outfit); store('capyland-outfit', outfit) }
