// ── Postavy ──────────────────────────────────────────────────────────────────
import { now, me } from './state.js'
import { random, hypot } from './core/math.js'
import { scene } from './core/render.js'
import { capybara } from './models/capybara.js'
import { SIZE, ZONES, floorAt } from './island/shape.js'

export const actors = []
export function actor(name, x, z, { fur, hat = 'none', face = 'none', body = 'none', pet = 'none', npc = true, friend = false, still = friend, turn = 0, zone } = {}) { // friend = skutečný hráč, vede ho net.js
  const c = capybara(fur), el = document.createElement('div')
  el.className = friend ? 'tag friend' : npc ? 'tag' : 'tag mine'
  el.append(document.createElement('p'), document.createElement('b'))
  el.firstChild.hidden = true
  el.lastChild.textContent = name
  document.body.append(el)
  c.wear({ hat, face, body, pet })
  c.root.position.set(x, floorAt(x, z), z)
  c.root.rotation.set(0, turn, 0, 'YXZ')
  c.root.scale.setScalar(SIZE)
  c.pet.position.set(x + 1, 0, z + .5)
  scene.add(c.root, c.pet)
  const a = { ...c, p: c.root.position, el, npc, friend, still, zone: ZONES[zone], seat: null, route: [], target: null, wait: 1 + random() * 4, emote: null, until: 0, quiet: 0, stuck: 0 }
  actors.push(a)
  return a
}
export function say(a, text) { // textContent, ne innerHTML – zprávy píšou lidé
  a.el.firstChild.textContent = text
  a.el.firstChild.hidden = false
  a.quiet = now + 4.5
}
export const emote = (a, kind) => { a.emote = kind; a.until = now + 2.6; a.target = null }
export const taken = s => actors.some(a => a !== me && a.seat && hypot(a.seat.x - s.x, a.seat.z - s.z) < .3) // sedí tam už někdo?
export function sitDown(seats) { me.seat = seats.find(s => !taken(s)) ?? null }
