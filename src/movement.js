// ── Pohyb ────────────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me, aim, set, keys, DIR } from './state.js'
import { sin, cos, abs, PI, hypot, random, min, max, sign } from './core/math.js'
import { scene, camera } from './core/render.js'
import { flat, add } from './core/shapes.js'
import { say } from './actors.js'
import { ZONES, zoneAt, ROAD, ridge, read, deck, floorAt, surface } from './island/shape.js'
import { solid } from './island/place.js'

export const marker = add(scene, new THREE.RingGeometry(.28, .38, 32).rotateX(-PI / 2), flat('#ffffff', { transparent: true }), 0, .16, 0)
marker.visible = false
function free(v) { // vytlačí bod z překážek a udrží ho na ostrově nebo kousek od břehu
  for (const o of solid) {
    const d = hypot(v.x - o.x, v.z - o.z), r = o.r + .45
    if (d < r) { v.x = o.x + (v.x - o.x) / (d || 1) * r; v.z = o.z + (v.z - o.z) / (d || 1) * r }
  }
  v.z = max(v.z, ridge(v.x) + .5)
  const out = -3 - read('land', v.x, v.z) // dál od břehu už se neplave
  if (out > 0 && deck(v.x, v.z) < 0) {
    const gx = read('land', v.x + .4, v.z) - read('land', v.x - .4, v.z), gz = read('land', v.x, v.z + .4) - read('land', v.x, v.z - .4), g = hypot(gx, gz) || 1
    v.x += gx / g * out; v.z += gz / g * out
  }
  return v
}
export function walkTo(point) {
  if (!point) return
  me.target = free(point)
  me.goal = me.emote = null
  me.route = []
  marker.position.set(point.x, max(floorAt(point.x, point.z), surface(point.x, point.z)) + .1, point.z)
}
export function travel(id) { // po hlavní cestě a přes most do jiné části ostrova
  const to = ZONES[id], dir = sign(to.x - me.p.x), way = ROAD.filter(o => (o.x - me.p.x) * dir > 1 && (to.x - o.x) * dir > 0)
  if (dir < 0) way.reverse()
  walkTo(new THREE.Vector3(...(way[0] ?? new THREE.Vector3(to.x, 0, to.z)).toArray()))
  me.route = way.filter((_, i) => i % 3 === 2).map(o => o.clone())
}

export const pick = new THREE.Raycaster(), level = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
export function ground(e) { // bod na zemi (nebo na hladině) pod kurzorem
  pick.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera)
  const hit = new THREE.Vector3()
  level.constant = 0
  for (let i = 0; i < 5; i++) { pick.ray.intersectPlane(level, hit); level.constant = -max(floorAt(hit.x, hit.z), surface(hit.x, hit.z)) } // terén není rovný, tak se k němu dohledá
  return hit
}

export function face(a, dx, dz, dt) {
  const turn = Math.atan2(dx, dz) - a.root.rotation.y
  a.root.rotation.y += Math.atan2(sin(turn), cos(turn)) * min(1, dt * 11)
}
// ponytail: bez hledání cesty, jen klouzání po překážkách a cesta po bodech ROAD. A* až na ostrově bude bludiště.
export function step(a, dt) {
  let dx = 0, dz = 0
  if (!a.npc) for (const k of keys) { dx += DIR[k][0]; dz += DIR[k][1] }
  if (dx || dz) { a.target = a.emote = a.goal = null; a.route = []; set({ aim: null }) } // po chůzi šipkami kouká dál rovně, dokud se myš nepohne
  else if (a.target) { dx = a.target.x - a.p.x; dz = a.target.z - a.p.z }
  const d = hypot(dx, dz), speed = a.npc && !a.friend ? 3.8 : 6, move = speed * dt // rychlost chůze
  let walking = d > 0
  if (a.target && d <= max(move, a.route.length ? .8 : 0)) { a.target = a.route.shift() ?? null; walking = !!a.target }
  if (walking) {
    a.seat = null
    a.p.x += dx / d * move; a.p.z += dz / d * move
    free(a.p)
    const closer = !a.target || d - hypot(a.target.x - a.p.x, a.target.z - a.p.z) > move * .05
    a.stuck = closer ? 0 : a.stuck + dt
    if (a.stuck > .8) { a.target = a.route.shift() ?? null; a.stuck = 0 } // čas na sklouznutí kolem překážky, pak to vzdá
    face(a, dx, dz, dt)
  } else if (a.seat) {
    a.p.x = a.seat.x; a.p.z = a.seat.z; a.root.rotation.y = a.seat.turn
  } else if (a === me && aim && !a.emote) {
    const to = ground(aim)
    if (hypot(to.x - a.p.x, to.z - a.p.z) > .7) face(a, to.x - a.p.x, to.z - a.p.z, dt)
  }
  if (a.npc && !a.still && !a.target && (a.wait -= dt) < 0) {
    a.wait = 2 + random() * 5
    const t = free(new THREE.Vector3(a.zone.x + random() * 19 - 9.5, 0, a.zone.z + random() * 13 - 7))
    if (read('land', t.x, t.z) > 1.5 && read('pool', t.x, t.z) < -1.2 && zoneAt(t.x) === a.zone) a.target = t
  }
  if (a.npc && !a.friend && now > a.quiet + 6 && random() < dt * .07) { const lines = a.lines ?? a.zone.lines; say(a, lines[random() * lines.length | 0]) }
  if (now > a.until) a.emote = null
  if (now > a.quiet) a.el.firstChild.hidden = true

  const edge = read('pool', a.p.x, a.p.z), base = floorAt(a.p.x, a.p.z), top = surface(a.p.x, a.p.z), afloat = max(base, top - .95), bathing = !a.seat && top - afloat > .5
  const y = a.seat ? a.seat.y : afloat + (abs(edge) < .8 ? .75 * cos(edge / .8 * PI / 2) : 0) + (bathing ? sin(now * 2 + a.p.x) * .03 : 0) // hop přes kameny, na vodě se houpe
  a.p.y += (y - a.p.y) * min(1, dt * 22)
  const lean = a.seat?.lean ?? 0
  a.root.rotation.x += (lean - a.root.rotation.x) * min(1, dt * 12)
  a.animate(dt, now, { walking: walking && speed, emote: a.emote, bathing, sitting: !!a.seat, fishing: a.fishing, lean })

  if (a.pet.visible) { // mazlíček cupitá za páníčkem
    const q = a.pet.position, gx = a.p.x - q.x, gz = a.p.z - q.z, gap = hypot(gx, gz), follow = gap > 1.5
    if (follow) {
      const k = min(1, dt * 4) * (1 - 1.4 / gap)
      q.x += gx * k; q.z += gz * k
      a.pet.rotation.y = Math.atan2(gx, gz)
    }
    const wet = surface(q.x, q.z), dry = floorAt(q.x, q.z)
    q.y += ((wet > dry ? wet - .1 + sin(now * 2) * .04 : dry + (follow ? abs(sin(now * 12)) * .2 : 0)) - q.y) * min(1, dt * 16)
  }
}
