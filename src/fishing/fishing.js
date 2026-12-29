// ── Rybaření: hra ────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me, cast, set } from '../state.js'
import { sin, cos, abs, PI, random, min, max, clamp, lerp, smoothstep } from '../core/math.js'
import { scene } from '../core/render.js'
import { add, cone, rod, thin } from '../core/shapes.js'
import { DARKWOOD, PLANK } from '../core/colors.js'
import { save, owned, earn } from '../core/save.js'
import { tone } from '../core/sound.js'
import { $ } from '../ui/dom.js'
import { pop, toScreen } from '../ui/labels.js'
import { spot } from '../ui/spots.js'
import { actor, taken } from '../actors.js'
import { bucket } from '../models/things.js'
import { look, photos } from '../models/look.js'
import { SIZE, SEA, PIER, floorAt } from '../island/shape.js'
import { ticks, put, block } from '../island/place.js'
import { FISH } from './catalog.js'
import { makeRod, makeTackle } from './gear.js'
import { ITEMS } from '../shop/catalog.js'

// Hraje se přímo na ostrově: hráč sedí na místě z PEGS a pořád může psát a mávat. cast je jedno nahození a prochází stavy
// fly (letí splávek) → wait → bite (teď ťuknout) → reel (držet, a když se ryba cuká, povolit) → land (ryba letí z vody) → show → znovu.
const PEGS = Object.fromEntries(Object.entries({ sea: [-34.5, 14.05, -.65], river: [-11.1, 5.6, -.6] }).map(([id, [x, z, turn]]) => [id, { id, seat: { x, z, turn, y: 0 }, x: x + sin(turn) * 4.6, z: z + cos(turn) * 4.6 }])) // x, z = kam dopadne splávek
const ODDS = [10, 5, 2, 1], PAY = [2, 4, 10, 40], FIRST = [5, 10, 20, 50] // podle vzácnosti: jak často bere, kolik yuzu a kolik navíc za nový druh
const dusk = () => { const h = new Date().getHours(); return h >= 18 || h < 8 } // ponytail: hodiny v počítači; až bude na ostrově noc, řídit se podle ní
export const fishText = (id, cm) => FISH[id].unit?.(cm) ?? `${cm} cm`
export let tackle = null, fishPics = null // nádobíčko hráče, obrázky do alba
export function buildFishing() { // až po porostu, ať neposune náhodu; místa u vody jsou vybraná tak, že tam nic neroste
  const { sea, river } = PEGS, g = put(river.seat.x, river.seat.z, river.seat.turn), stump = floorAt(river.seat.x, river.seat.z)
  river.seat.y = stump + .36
  add(g, rod(.44, .52, .5, 18), '#96613f', 0, .22, 0); for (const [r, c] of [[.4, '#e3b57f'], [.26, '#cf9a63'], [.12, '#e3b57f']]) add(g, rod(r, r, .02 + (.45 - r) * .05, 20), thin(c), 0, .47, 0)
  bucket(g, .95, 0, .15, 1.15); add(g, cone, '#ff8a4a', .92, .42, .15, [.12, .26, .04]).rotation.z = PI; add(g, cone, '#6aa9dc', 1.05, .4, .1, [.1, .24, .04]).rotation.z = PI + .4
  block(river.seat.x, river.seat.z, .5)
  spot('Rybařit', sea.seat.x, sea.seat.z - .3, [PIER.x + .5, 1.2, 6.4], { run: () => goFish('sea') })
  spot('Rybařit', river.seat.x + .35, river.seat.z + 1.05, [river.seat.x, 1.9, river.seat.z], { run: () => goFish('river') })

  // Splávek chytá na břehu vedle mola a radí
  const seat = { x: -37.4, y: floorAt(-37.4, 6.7) + .4, z: 6.7, turn: -.3 }, h = put(seat.x, seat.z, seat.turn), a = actor('Splávek', seat.x, seat.z, { zone: 'beach', hat: 'fisher', body: 'green', fur: '#c98a50', still: true })
  add(h, rod(.42, .42, .1, 20), PLANK, 0, .5, 0); for (let i = 0; i < 4; i++) add(h, rod(.05, .06, .46, 8), DARKWOOD, cos(i * PI / 2 + .8) * .3, .25, sin(i * PI / 2 + .8) * .3); bucket(h, -.95, .0, -.1, 1.1)
  Object.assign(a, { seat, fishing: true, lines: ['Pššt, berou.', 'Když se vlasec červená, povol.', 'Medúzy tu svítí až večer.', 'Axolotla jsem viděl v řece.', 'Jednou jsem vytáhl holínku.', 'Prý tu plave ryba jako mandarinka.', 'V řece berou jiné ryby než v moři.'] })
  block(seat.x, seat.z, .5)
  const mine = makeRod(a), x = seat.x + sin(seat.turn) * 4.4, z = seat.z + cos(seat.turn) * 4.4
  ticks.push(() => mine.pose(.95 + sin(now * .9) * .03, .2, x, SEA + sin(now * 1.7) * .03 - max(0, sin(now * .7) - .93) * 2, z, .45))
}

export const fishPhotos = () => fishPics ??= { ...photos(Object.keys(FISH), look), dark: photos(Object.keys(FISH), look, '#dcbf90') }
export function goFish(id) {
  const peg = PEGS[id]
  if (taken(peg.seat)) return pop('Tady už někdo rybaří', peg.seat.x, peg.seat.y + 3, peg.seat.z, true)
  tackle ??= makeTackle()
  fishPhotos()
  me.seat = peg.seat
  me.fishing = true
  set({ cast: { peg } })
  document.body.classList.add('fishing')
  throwLine()
}
export function stopFish() {
  if (!cast) return
  if (me.seat === cast.peg.seat) me.seat = null
  cast.model?.removeFromParent()
  tackle.rod.show(false)
  tackle.shadow.visible = false
  set({ cast: null })
  me.emote = null
  me.fishing = false
  document.body.classList.remove('fishing')
}
function throwLine() {
  cast.model?.removeFromParent()
  Object.assign(cast, { state: 'fly', t: 0, hold: false, model: null })
  tackle.rod.show(true)
  me.emote = null
  $('prize').hidden = true
  tone(260, 760, .22, 'sine')
}
function lure() { // vybere, co přijde k háčku, a za jak dlouho
  const ids = Object.keys(FISH).filter(id => (FISH[id].at ?? cast.peg.id) === cast.peg.id && (!FISH[id].dusk || dusk()))
  const odds = id => FISH[id].odds ?? ODDS[FISH[id].rare]
  let n = random() * ids.reduce((s, id) => s + odds(id), 0)
  const id = ids.find(id => (n -= odds(id)) < 0) ?? ids[0], [lo, hi] = FISH[id].cm, k = random() ** 1.6 // velcí kusi jsou vzácnější
  Object.assign(cast, { state: 'wait', t: 0, id, k, cm: Math.round(lerp(lo, hi, k)), left: 2 + random() * 3.5, nibbles: random() * 2.6 | 0, dip: 0, nibbled: false, side: random() * 6.3, d: 1, strain: 0, wild: false, mood: 1 })
}
export function pull() { // ťuknutí, prst nebo mezerník
  const c = cast
  c.hold = true
  document.querySelector('.pop.bite')?.remove()
  if (c.state === 'bite') { Object.assign(c, { state: 'reel', t: 0 }); tone(500, 900, .1) }
  else if (c.state === 'wait' && c.dip > 0) { pop('Ještě ne!', c.peg.x, SEA + 1, c.peg.z, true); tone(260, 180, .12); lure() }
  else if (c.state === 'show' && c.t > .6) throwLine()
}
function lose(text) {
  pop(text, tackle.rod.float.position.x, SEA + 1, tackle.rod.float.position.z, true)
  tone(300, 130, .25)
  lure()
}
function award() { // zapíše úlovek a vyplní cedulku
  const { id, cm } = cast, { name, rare } = FISH[id], had = save.fish[id], best = !had || cm > had.cm, n = PAY[rare] + (had ? 0 : FIRST[rare])
  save.fish[id] = { n: (had?.n ?? 0) + 1, cm: max(had?.cm ?? 0, cm) }
  const full = !owned.has('fisher') && Object.keys(FISH).every(f => save.fish[f])
  if (full) owned.add('fisher')
  earn(n) // uloží i album
  const [img, title, size, extra, pay] = $('prize').children
  img.src = fishPics[id]
  title.textContent = name
  size.textContent = fishText(id, cm) + (had && best && !FISH[id].unit ? ', tvůj největší!' : '')
  extra.textContent = full ? `Album je plné! V šatně máš ${ITEMS.hat.fisher.toLowerCase()}.` : had ? '' : ['Nový druh do alba!', 'Nový druh do alba!', 'Vzácný nový druh!', 'To je nejvzácnější ryba ostrova!'][rare]
  extra.hidden = !extra.textContent
  pay.lastChild.textContent = `+${n}`
  cast.rest = full ? 8 : had ? 3 : 4.5
}
export function stepFish(dt) {
  const c = cast, { peg, id } = c, { seat } = peg, { rod, shadow, drops } = tackle, was = c.state
  if (me.seat !== seat) return stopFish() // odešel
  const fight = id ? [0, .45, .75, 1][FISH[id].rare] : 0, float = { x: peg.x, y: SEA + sin(now * 2.2) * .025, z: peg.z }, dx = sin(seat.turn), dz = cos(seat.turn)
  let tilt = .95, bend = .18, sag = .5, near = null // near = [x, z, natočení] stínu ryby
  c.t += dt
  if (was === 'fly') {
    const k = c.t / .85, u = clamp((k - .4) / .6, 0, 1)
    tilt = k < .4 ? lerp(.9, -.35, smoothstep(k, 0, .4)) : lerp(-.35, 1.05, smoothstep(k, .4, .75))
    bend = k < .4 ? -.2 : .5 * (1 - u)
    if (k < .4) c.from = rod.tip.clone()
    const o = c.from ?? rod.tip
    float.x = lerp(o.x, peg.x, u); float.z = lerp(o.z, peg.z, u); float.y = lerp(o.y - .5, SEA, u * u) + sin(u * PI) * 1.1
    sag = .1 + u * .4
    if (k >= 1) { drops.burst(peg.x, SEA, peg.z, 6, '#dff8fb', 2.4, .7); tackle.ripple(peg.x, peg.z, 1.3); tone(420, 170, .1, 'sine'); lure() }
  } else if (was === 'wait') {
    c.left -= dt; c.dip -= dt
    const far = .42 + max(0, c.left - .25) * .85, a = c.side + sin(now * .8) * .25
    if (c.left < 2.4 || c.nibbled) near = [peg.x + cos(a) * far, peg.z + sin(a) * far, Math.atan2(-cos(a), -sin(a))]
    if (c.dip > 0) float.y -= .11 * sin(c.dip / .3 * PI)
    if (c.left < 0) {
      if (c.nibbles-- > 0) { c.dip = .3; c.left = .7 + random() * .9; c.nibbled = true; tackle.ripple(peg.x, peg.z, .6); tone(300, 240, .06, 'sine') }
      else {
        Object.assign(c, { state: 'bite', left: 1.25 - fight * .3, nibbled: false })
        pop('!', peg.x, SEA + .9, peg.z, true, 'bite'); drops.burst(peg.x, SEA, peg.z, 8, '#dff8fb', 3, .8); tone(700, 1500, .16); navigator.vibrate?.(60)
      }
    }
  } else if (was === 'bite') {
    float.y = SEA - .3 + sin(now * 30) * .04; bend = .55; sag = .1
    near = [peg.x, peg.z, c.side]
    if ((c.beat = (c.beat ?? 0) - dt) < 0) { c.beat = .3; tackle.ripple(peg.x, peg.z, 1.1) }
    if ((c.left -= dt) < 0) lose('Utekla ti!')
  } else if (was === 'reel') {
    if ((c.mood -= dt) < 0 && fight) { c.wild = !c.wild; c.mood = c.wild ? .55 + random() * .5 : 1 + random() * (1.2 - fight * .5); if (c.wild) tone(180, 260, .12, 'sawtooth') }
    if (c.hold) { c.d -= dt * (c.wild ? .08 : .52 - fight * .17); c.strain += dt * (c.wild ? .8 + fight * fight * .65 : .2) }
    else { c.d = min(1.15, c.d + dt * (c.wild ? .1 : .02)); c.strain = max(0, c.strain - dt * 1.5) }
    const out = lerp(2, 4.6, c.d), side = sin(now * (c.wild ? 9 : 3)) * (c.wild ? .35 : .12)
    float.x = seat.x + dx * out + dz * side; float.z = seat.z + dz * out - dx * side; float.y = SEA - .3
    tilt = .8 - (c.hold ? .3 : 0); bend = .45 + c.strain * .9 + (c.hold ? .2 : 0); sag = c.hold ? 0 : .15
    near = [float.x, float.z, seat.turn + side * 2]
    if ((c.beat = (c.beat ?? 0) - dt) < 0) { c.beat = c.wild ? .09 : .16; tackle.ripple(float.x, float.z, c.wild ? 1.3 : .7); if (c.wild) drops.burst(float.x, SEA, float.z, 3, '#dff8fb', 3.4, .8); else if (c.hold) tone(520 + (1 - c.d) * 420, 480 + (1 - c.d) * 420, .035, 'square') }
    if (c.strain >= 1) lose('Vlasec praskl!')
    else if (c.d <= 0) {
      Object.assign(c, { state: 'land', t: 0, from: new THREE.Vector3(float.x, SEA, float.z), model: look(id).clone() })
      scene.add(c.model)
      drops.burst(float.x, SEA, float.z, 16, '#dff8fb', 5.5, 1); tackle.ripple(float.x, float.z, 2); tone(300, 1100, .3, 'sine')
      award()
    }
  } else { // land a show: ryba vyletí z vody a kapybara ji drží nad hlavou
    const u = was === 'land' ? min(1, c.t / .7) : 1, m = c.model, s = lerp(1.05, 1.55, c.k)
    m.position.set(lerp(c.from.x, seat.x, u), lerp(SEA, seat.y + 4, u) + sin(u * PI) * 1.6 + (u === 1 ? abs(sin(now * 5)) * .12 : 0), lerp(c.from.z, seat.z + .35, u))
    m.rotation.set(0, u === 1 ? sin(now * 2.4) * .35 : 0, (1 - u) * -7)
    m.scale.setScalar(s)
    if (was === 'land' && u === 1) {
      Object.assign(c, { state: 'show', t: 0 })
      rod.show(false)
      me.emote = 'dance'; me.until = now + 1.8
      $('prize').hidden = false
      const { rare } = FISH[id]
      drops.burst(m.position.x, m.position.y, m.position.z, 8 + rare * 8, ['#ffffff', '#ffe27a', '#ffcb3d', '#ff9a2e'][rare], 4.5, 1)
      for (let i = 0; i < 3 + rare; i++) setTimeout(() => tone(523 * 2 ** ([0, 4, 7, 12, 16, 19][i] / 12), 523 * 2 ** ([0, 4, 7, 12, 16, 19][i] / 12), .22), i * 95)
    }
    if (was === 'show' && c.t > c.rest) throwLine()
  }
  if (was !== 'show') rod.pose(tilt, bend, float.x, float.y, float.z, sag, was === 'reel' ? c.strain : 0)
  shadow.visible = !!near
  if (near) { shadow.position.set(near[0], SEA + .02, near[1]); shadow.rotation.y = near[2] + sin(now * 9) * .18; shadow.scale.setScalar(.8 + fight * .55 + c.k * .5) }
  tackle.step(dt)

  const tip = { wait: 'Počkej, až splávek zmizí pod vodou.', bite: 'Teď! Ťukni!', reel: c.wild ? 'Cuká se, povol!' : 'Drž a navíjej.' }[c.state] ?? ''
  if ($('tip').textContent !== tip) $('tip').textContent = tip
  $('tip').hidden = !tip
  $('strain').hidden = c.state !== 'reel'
  if (c.state === 'reel') {
    toScreen($('strain'), seat.x, seat.y + 2.75 * SIZE, seat.z)
    $('strain').style.setProperty('--k', min(1, c.strain))
    $('strain').classList.toggle('hot', c.wild || c.strain > .6)
  }
}
$('quit').onclick = stopFish
