// ── Kamarádi na ostrově ──────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me, mini, inHome, keys, DIR } from '../state.js'
import { sin, cos, hypot, random, max } from '../core/math.js'
import { outfit } from '../core/save.js'
import { actors, actor, say } from '../actors.js'
import { walkTo } from '../movement.js'
import { SEA } from '../island/shape.js'
import { ticks } from '../island/place.js'
import { makeRod } from '../fishing/gear.js'
import { config } from './config.js'

// Zbytek hry o síti neví: share() pozoruje mou kapybaru a pošle, co se změnilo. Neposílá se poloha v každém snímku,
// ale kam kdo jde (at: kde byl a kam míří), a chůzi si každý dopočítá sám stejným step() jako svoji.
// Mávnutí a zprávy mají pořadové číslo n, aby šlo poznat dvě stejné po sobě.
// ponytail: hráči si věří navzájem, pravidla databáze hlídají jen tvar dat a cizí záznamy. Před veřejným spuštěním server.
export const online = !!config
export const net = { state: 'off', code: '', name: '' } // off → joining → on ⇄ lost, nebo fail
export const friends = new Map() // id záznamu → postava
let changed = () => {}
export const onNet = f => { changed = f }
const status = state => { net.state = state; changed() }

const EVERY = .15, AHEAD = 2.2 // jak často posílat; při chůzi šipkami se míří kousek před kapybaru, ať u ostatních nezastavuje
const round = v => Math.round(v * 100) / 100
let send = null, wait = 0, last = null, until = 0, quiet = 0

function record() { // co o mně mají ostatní vědět
  if (inHome) { until = me.until; quiet = me.quiet; return { ...last, seat: null, fishing: null, busy: 'home' } } // v noře má jiné souřadnice
  let { x, z } = me.target ?? me.p, dx = 0, dz = 0
  if (!mini) for (const k of keys) { dx += DIR[k][0]; dz += DIR[k][1] }
  if (dx || dz) { x += dx / hypot(dx, dz) * AHEAD; z += dz / hypot(dx, dz) * AHEAD }
  const old = last?.at, r = { name: net.name, look: { ...outfit }, busy: mini ? 'game' : null, fishing: me.fishing || null, do: last?.do ?? null, say: last?.say ?? null }
  r.at = old && hypot(x - old.tx, z - old.tz) < .25 ? old : { x: round(me.p.x), z: round(me.p.z), tx: round(x), tz: round(z) }
  r.seat = me.seat ? { x: me.seat.x, y: me.seat.y, z: me.seat.z, turn: me.seat.turn ?? 0, lean: me.seat.lean ?? 0 } : null
  if (me.emote && me.until !== until) { until = me.until; r.do = { k: me.emote, n: (r.do?.n ?? 0) + 1 } }
  if (now < me.quiet && me.quiet !== quiet) { quiet = me.quiet; r.say = { t: me.el.firstChild.textContent, n: (r.say?.n ?? 0) + 1 } }
  return r
}
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
export function share(dt) { // volá se každý snímek, i v noře a v minihře
  if (net.state !== 'on' || (wait -= dt) > 0) return
  wait = EVERY
  const r = record(), diff = {}
  for (const k in r) if (!same(r[k], last[k])) diff[k] = r[k]
  last = r
  if (Object.keys(diff).length) send(diff)
}

function show(a, p, fresh) { // promítne záznam do postavy
  const old = a.data ?? {}, differs = k => !same(p[k], old[k])
  a.data = p
  a.el.lastChild.textContent = p.busy === 'game' ? p.name + ' (hraje)' : p.name
  if (differs('look') || differs('busy')) {
    a.wear(p.look)
    a.gone = p.busy === 'home'
    a.root.visible = !a.gone
    if (a.gone) a.pet.visible = false
  }
  if (differs('at')) {
    const { x, z, tx, tz } = p.at
    if (fresh || hypot(a.p.x - x, a.p.z - z) > 4) { a.p.x = fresh ? tx : x; a.p.z = fresh ? tz : z; a.pet.position.set(a.p.x + 1, a.p.y, a.p.z + .5) } // moc se opozdil
    const turn = a.root.rotation.y, dx = tx - a.p.x, dz = tz - a.p.z, past = tx === x && tz === z && hypot(dx, dz) < 1 && dx * sin(turn) + dz * cos(turn) < 0 // zastavil a tady už ho o krůček přešla: nevracet
    a.target = fresh || past ? null : new THREE.Vector3(tx, 0, tz)
    a.route = []; a.stuck = 0
  }
  if (differs('at') || differs('seat')) { a.seat = p.seat ?? null; if (a.seat) a.target = null }
  a.fishing = !!p.fishing
  if (fresh) return // co udělal a řekl, než jsem přišel, už neplatí
  if (p.do && differs('do')) { a.emote = p.do.k; a.until = now + 2.6 }
  if (p.say && differs('say')) say(a, p.say.t)
}
const on = {
  join(id, p) {
    if (friends.has(id)) return on.change(id, p)
    const a = actor(p.name, p.at.tx, p.at.tz, { friend: true })
    friends.set(id, a)
    show(a, p, true)
    changed()
  },
  change(id, p) { const a = friends.get(id); if (!a) return; const { name } = a.data; show(a, p); if (p.name !== name) changed() },
  leave(id) {
    const a = friends.get(id)
    if (!a) return
    friends.delete(id)
    actors.splice(actors.indexOf(a), 1)
    a.rod?.drop()
    a.el.remove()
    for (const g of [a.root, a.pet]) { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }) }
    changed()
  },
  line(up) { status(up ? 'on' : net.state === 'joining' ? 'joining' : 'lost') },
  fail(e) { console.warn('Spojení s ostrovem:', e); status('fail') },
}
export async function join(code, name) {
  if (send || net.state === 'joining') return
  Object.assign(net, { code, name })
  status('joining')
  try {
    const { connect } = await import('./db.js') // Firebase se stáhne, až když je potřeba
    send = await connect(code, () => last = record(), on)
    if (!me.target && !me.seat && hypot(me.p.x, me.p.z - 4.5) < .1) walkTo(new THREE.Vector3(random() * 6 - 3, 0, 4 + random() * 3)) // ať nestojí všichni na jednom místě
  } catch (e) { on.fail(e) }
}

ticks.push(() => { // kdo rybaří, drží prut a splávek se mu houpe na vodě
  for (const a of friends.values()) {
    if (!a.fishing || !a.seat) { a.rod?.show(false); continue }
    a.rod ??= makeRod(a)
    a.rod.show(true)
    const { x, z, turn } = a.seat
    a.rod.pose(.95 + sin(now * .9 + x) * .03, .2, x + sin(turn) * 4.6, SEA + sin(now * 1.7) * .03 - max(0, sin(now * .7 + x) - .93) * 2, z + cos(turn) * 4.6, .45)
  }
})
