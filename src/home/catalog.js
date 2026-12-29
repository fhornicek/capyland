// ── Domov: co se dá koupit ───────────────────────────────────────────────────
import { PI, min } from '../core/math.js'

// Pokoj je mřížka 12 × 8 polí. w, d = kolik polí věc zabere. Nová věc = řádek sem a model pod stejným klíčem ve FURN_LOOK (u stěn a podlah v PATTERNS).
export const ROOM = { w: 12, d: 8 }, DOOR = { x: 0, z: 0, w: 3, d: 1 } // místo u dveří zůstává volné
export const TABS = { sit: 'Posezení', deco: 'Věci', rug: 'Koberce', wall: 'Na zeď', paper: 'Stěny', floor: 'Podlaha' }
export const FURN = {
  // seat = kam si kapybara sedne nebo lehne, od středu věci
  nest: { name: 'Slaměné hnízdo', tab: 'sit', price: 25, w: 2, d: 2, seat: { x: 0, y: .12, z: .05 } },
  cushion: { name: 'Polštářek', tab: 'sit', price: 12, w: 1, d: 1, seat: { x: 0, y: .1, z: 0 } },
  tubchair: { name: 'Křeslo ze sudu', tab: 'sit', price: 45, w: 2, d: 2, seat: { x: 0, y: .42, z: .1 } },
  futon: { name: 'Futon', tab: 'sit', price: 60, w: 2, d: 3, seat: { x: 0, y: .62, z: .8, lean: -1.02 } },
  hammock: { name: 'Houpací síť', tab: 'sit', price: 90, w: 4, d: 2, seat: { x: 1.05, y: 1.12, z: 0, turn: PI / 2, lean: -1.2 } },
  spring: { name: 'Horký pramen', tab: 'sit', price: 150, w: 4, d: 3 }, // koupání řeší makeDen()
  table: { name: 'Čajový stolek', tab: 'deco', price: 35, w: 2, d: 2 },
  kotatsu: { name: 'Kotatsu', tab: 'deco', price: 80, w: 3, d: 2 },
  shelf: { name: 'Knihovna', tab: 'deco', price: 55, w: 2, d: 1 },
  lamp: { name: 'Papírová lampa', tab: 'deco', price: 20, w: 1, d: 1 },
  crate: { name: 'Bedýnka mandarinek', tab: 'deco', price: 15, w: 1, d: 1 },
  barrel: { name: 'Sud', tab: 'deco', price: 15, w: 1, d: 1 },
  melon: { name: 'Meloun', tab: 'deco', price: 10, w: 1, d: 1 },
  hydrangea: { name: 'Hortenzie', tab: 'deco', price: 18, w: 1, d: 1 },
  bamboo: { name: 'Bambus', tab: 'deco', price: 28, w: 1, d: 1 },
  bonsai: { name: 'Bonsaj', tab: 'deco', price: 40, w: 1, d: 1 },
  petbed: { name: 'Pelíšek', tab: 'deco', price: 25, w: 1, d: 1 },
  gramophone: { name: 'Gramofon', tab: 'deco', price: 70, w: 1, d: 1 },
  aquarium: { name: 'Akvárium', tab: 'deco', price: 95, w: 2, d: 1 },
  bigduck: { name: 'Obří kačenka', tab: 'deco', price: 120, w: 2, d: 2 },
  statue: { name: 'Zlatá kapybara', tab: 'deco', price: 300, w: 1, d: 1 },
  stripes: { name: 'Pruhovaný koberec', tab: 'rug', price: 20, w: 3, d: 2 },
  slice: { name: 'Mandarinkový koberec', tab: 'rug', price: 35, w: 3, d: 3 },
  blossom: { name: 'Sakurový koberec', tab: 'rug', price: 35, w: 3, d: 3 },
  window: { name: 'Kulaté okno', tab: 'wall', price: 40, w: 2 },
  noren: { name: 'Závěs noren', tab: 'wall', price: 22, w: 2 },
  scroll: { name: 'Svitek', tab: 'wall', price: 25, w: 1 },
  towels: { name: 'Ručníky', tab: 'wall', price: 18, w: 2 },
  garland: { name: 'Lampionky', tab: 'wall', price: 45, w: 4 },
  medals: { name: 'Tabule medailí', tab: 'wall', price: 30, w: 2 },
  clay: { name: 'Hlína', tab: 'paper', price: 0 },
  boards: { name: 'Prkna', tab: 'paper', price: 40 },
  yuzuwall: { name: 'Yuzu', tab: 'paper', price: 60 },
  waves: { name: 'Vlnky', tab: 'paper', price: 60 },
  petals: { name: 'Sakury', tab: 'paper', price: 60 },
  planks: { name: 'Dřevo', tab: 'floor', price: 0 },
  tatami: { name: 'Tatami', tab: 'floor', price: 50 },
  tiles: { name: 'Dlaždice', tab: 'floor', price: 50 },
  checker: { name: 'Šachovnice', tab: 'floor', price: 50 },
  moss: { name: 'Mech', tab: 'floor', price: 80 },
}
const START = { v: 1, have: { clay: 1, planks: 1 }, paper: 'clay', floor: 'planks', put: [] } // nora je na začátku prázdná
const GIFTS = ['nest', 'cushion', 'lamp', 'stripes', 'window'] // ponytail: první verze je dávala zadarmo; ze starých uložených her se jednou odeberou, před vydáním smazat
export function area(e) { // pole, která věc zabírá; otočená o čtvrt otáčky má strany prohozené
  const { w, d = 1 } = FURN[e.id]
  return e.r % 2 ? { x: e.x, z: e.z, w: d, d: w } : { x: e.x, z: e.z, w, d }
}
export function fits(list, e) { // vejde se věc do pokoje a nestojí v ničem jiném?
  const a = area(e), hit = b => a.x < b.x + b.w && b.x < a.x + a.w && a.z < b.z + b.d && b.z < a.z + a.d, layer = id => ({ rug: 1, wall: 2 })[FURN[id].tab] ?? 0, mine = layer(e.id)
  if (a.x < 0 || a.z < 0 || a.x + a.w > ROOM.w || a.z + a.d > ROOM.d) return false
  if (mine === 2 ? a.x < DOOR.w : !mine && hit(DOOR)) return false
  return !list.some(o => o !== e && layer(o.id) === mine && hit(area(o))) // koberec smí ležet pod nábytkem
}
export function cleanHome(raw) { // z uložené hry vezme jen to, co dává smysl
  if (!Array.isArray(raw?.put)) return structuredClone(START)
  const h = structuredClone(START)
  for (const id in FURN) {
    const n = raw.have?.[id] - (raw.v !== 1 && GIFTS.includes(id))
    if (Number.isSafeInteger(n) && n > 0) h.have[id] = min(n, 99)
  }
  for (const e of raw.put) {
    if (!Object.hasOwn(FURN, e?.id) || !FURN[e.id].w || ![e.x, e.z, e.r].every(Number.isSafeInteger)) continue
    const one = FURN[e.id].tab === 'wall' ? { id: e.id, x: e.x, z: 0, r: 0 } : { id: e.id, x: e.x, z: e.z, r: e.r & 3 }
    if (fits(h.put, one) && h.put.filter(o => o.id === e.id).length < (h.have[e.id] ?? 0)) h.put.push(one)
  }
  for (const tab of ['paper', 'floor']) if (Object.hasOwn(FURN, raw[tab]) && FURN[raw[tab]].tab === tab && h.have[raw[tab]]) h[tab] = raw[tab]
  return h
}
