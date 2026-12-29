// ── Pomerančová pláž ─────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now } from '../state.js'
import { sin, cos, abs, PI, min, max, floor, rnd, any } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, puff, rock, textMat } from '../core/shapes.js'
import { INK, WOOD, DARKWOOD, PLANK, ORANGE } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { spot, signpost } from '../ui/spots.js'
import { actor, sitDown } from '../actors.js'
import { palm } from '../models/plants.js'
import { paper, crate, bucket, smoke, parasol } from '../models/things.js'
import { SEA, PIER, read, floorAt } from './shape.js'
import { solid, ticks, shades, put, block, roomy, sandy, scatter } from './place.js'
import { buoy } from '../games/stage.js'
import { enter } from '../games/games.js'

export function buildBeach() {
  for (const [x, z, s, l] of [[-39.2, -5.4, 1.05, .7], [-33.4, -9.6, 1.15, -.5], [-24.2, -10.2, 1.1, .6], [-16.4, -9.4, 1, -.6], [-39.6, 2.6, .9, .7], [-17.4, 6.4, .95, .6]]) palm(x, z, s, l)

  // Táborák
  const F = { x: -35.4, z: -3 }, y0 = floorAt(F.x, F.z), g = put(F.x, F.z)
  for (let i = 0; i < 10; i++) add(g, rock, any(['#a9a7a4', '#bdb8b0', '#96949a']), cos(i * .628) * .95, .1, sin(i * .628) * .95, [.27, .22, .25])
  add(g, rod(.72, .8, .08, 24), '#6b5a52', 0, .03, 0)
  for (const a of [0, 1.05, 2.1]) add(g, rod(.1, .12, 1.3, 10), DARKWOOD, 0, .22, 0).rotation.set(PI / 2 - .2, 0, a, 'YXZ')
  const flames = [['#ff7a2e', .5, 1.5], ['#ffb03a', .36, 1.1], ['#ffe27a', .2, .7]].map(([c, r, h]) => add(scene, puff, flat(c), F.x, y0, F.z + .5 - r, [r, h, r]))
  ticks.push(() => flames.forEach((m, i) => { const k = 1 + sin(now * 9 + i * 2) * .1 + sin(now * 14 + i) * .06, h = [1.5, 1.1, .7][i] * k; m.scale.y = h * .55; m.position.y = y0 + .25 + h * .4; m.rotation.y = now * 2 + i }))
  smoke(6, F.x, y0 + 1.5, F.z, { r: .15, rise: 2.8, size: .1, grow: .3, alpha: .3 })
  block(F.x, F.z, 1.05, .6)
  const logs = [{ x: F.x, z: F.z - 2.5, y: .36, turn: 0 }, { x: F.x - 2.5, z: F.z + .1, y: .36, turn: PI / 2 }, { x: F.x + 2.5, z: F.z + .1, y: .36, turn: -PI / 2 }]
  for (const s of logs) {
    s.y += floorAt(s.x, s.z)
    const l = put(s.x, s.z, s.turn); add(l, rod(.31, .33, 1.9, 16).rotateZ(PI / 2), '#96613f', 0, .28, 0)
    for (const e of [-1, 1]) for (const [r, c] of [[.27, '#e3b57f'], [.17, '#cf9a63'], [.07, '#e3b57f']]) add(l, rod(r, r, .02 + (.3 - r) * .06, 14).rotateZ(PI / 2), thin(c), e * .955, .28, 0)
    block(s.x, s.z, .6)
  }
  spot('Sednout k ohni', F.x + 2.5, F.z + 1.6, [F.x + 2.5, 1.7, F.z], { run: () => sitDown(logs) })

  // Lehátka pod plátkem pomeranče
  const beds = [{ x: -21.4, z: -5.4, y: .32, turn: -.12, lean: -.75 }, { x: -18.2, z: -5, y: .32, turn: -.12, lean: -.75 }]
  beds.forEach((s, i) => {
    s.y += floorAt(s.x, s.z)
    const g = put(s.x, s.z, s.turn), soft = i ? '#6fc3c0' : '#f58fa6', cloth = l => slab((u, v) => [(u - .5) * 1.3, .03 * sin(u * PI), v * l], 24, 4, .1, u => floor(u * 5.99) % 2 ? '#fff6e6' : soft), mat = toon('#ffffff', { vertexColors: true })
    for (let j = 0; j < 6; j++) add(g, box(1.5, .1, .3), PLANK, 0, .38, -.4 + j * .37)
    add(g, cloth(2.1), mat, 0, .54, -.45)
    const rest = group(g, 0, .45, -.55); rest.rotation.x = -.75
    add(rest, box(1.5, 1.7, .12), PLANK, 0, .8, -.08); add(rest, cloth(1.6).rotateX(-PI / 2), mat, 0, 0, .1); add(rest, puff, '#fffdf5', 0, 1.35, .16, [.42, .2, .12])
    for (const a of [-.62, .62]) for (const b of [-.3, 1.45]) add(g, box(.12, .4, .12), '#96613f', a, .2, b)
    block(s.x, s.z + .3, .95)
  })
  parasol(-19.8, -7.4)
  { const t = put(-19.8, -4.7); add(t, rod(.42, .42, .07, 20), PLANK, 0, .52, 0); add(t, rod(.06, .1, .5, 8), DARKWOOD, 0, .26, 0); add(t, rod(.13, .1, .28, 14), '#ffc04d', 0, .7, 0); add(t, rod(.015, .015, .4, 5), '#ef5f59', .05, .92, 0).rotation.z = -.3; add(t, new THREE.TorusGeometry(.1, .035, 6, 16), ORANGE, .14, .87, 0); block(-19.8, -4.7, .4) }
  spot('Lehnout si', -21.6, -2.6, [-21.6, 2.1, -5.4], { run: () => sitDown(beds) })

  // Stánek kapitána
  { const g = put(-27, -7.4)
    add(g, box(3, 1, .9), WOOD, 0, .5, 0); for (let i = 0; i < 12; i++) add(g, rod(.11, .11, 1, 8), i % 2 ? '#e2bd7c' : '#d3a963', -1.4 + i * .255, .5, .5)
    add(g, box(3.3, .12, 1.25), PLANK, 0, 1.06, .05)
    for (const a of [-1.45, 1.45]) for (const b of [-.55, .5]) add(g, rod(.08, .1, 2.8, 8), DARKWOOD, a, 1.4, b)
    const straw = slab((u, v) => [(u - .5) * (2.6 + v * 1.9), .95 * (1 - v) ** 1.2 - .1 * ((u * 26) % 1) * v, v * 1.5], 104, 6, .1, (u, v) => ((u * 26) % 1 < .3 ? '#cfa053' : v > .8 ? '#f0d08a' : '#e4bd6d')), mat = toon('#ffffff', { vertexColors: true })
    for (const t of [0, PI]) add(g, straw, mat, 0, 2.65, 0).rotation.y = t
    add(g, new THREE.PlaneGeometry(1.7, .5), textMat('YUZU', '#fff6e6', 256, 76, 62, '#e8842a'), 0, 2.55, 1.62); add(g, box(1.85, .62, .1), WOOD, 0, 2.55, 1.55)
    for (const [x, c] of [[-1.05, '#ffdc45'], [-.65, '#ff9a2e'], [.95, '#8fd9e3']]) { add(g, rod(.13, .1, .3, 12), c, x, 1.27, .2); add(g, rod(.012, .012, .4, 4), '#ffffff', x + .04, 1.45, .2).rotation.z = -.2 }
    for (const a of [-1, 0, 1]) solid.push({ x: -27 + a, z: -7.4, r: .95 })
    shades.push({ x: -27, z: -7, r: 2.4, k: .9 }) }
  crate(-29.6, -6.2); crate(-24.4, -6.3, ORANGE)
  actor('Kapitán Citron', -27, -5.4, { zone: 'beach', hat: 'straw', face: 'shades', body: 'yellow', fur: '#c98a50', still: true })
  spot('Kapybaří věž', -27, -3.4, [-27, 3.7, -5.4], { run: () => enter('tower') })

  // Půjčovna kruhů u řeky
  { const x = -16, z = -4.4, g = put(x, z, .25)
    for (const s of [-1, 1]) add(g, rod(.09, .11, 2.5, 8), DARKWOOD, s * 1.05, 1.25, 0)
    add(g, box(2.5, .62, .12), WOOD, 0, 2.25, .06); add(g, new THREE.PlaneGeometry(2.36, .5), textMat('SJEZD ŘEKY', '#ffe3b0', 512, 108, 76), 0, 2.25, .13)
    buoy(g, -.42, .95, .22, .72).rotation.x = PI / 2 - .12; buoy(g, .55, .88, .42, .66, '#58b9b4').rotation.x = PI / 2 - .2
    for (let i = 0; i < 3; i++) buoy(g, 1.75, .2 + i * .36, .5, .62, ['#f58fa6', ORANGE, '#58b9b4'][i])
    block(x, z, .95); solid.push({ x: x + 1.8, z, r: .6 }) }
  spot('Sjet řeku', -15.7, -2.4, [-15.9, 3.1, -4.4], { run: () => enter('river') })

  // Molo s loďkou
  { const len = PIER.z1 - PIER.z0, g = put(PIER.x, PIER.z0, 0, 1, 0)
    for (let i = 0; i < len / .42; i++) add(g, box(2.6 + rnd() * .14, .12, .37), any([PLANK, '#c8935d', '#dcae7c']), 0, .06, .2 + i * .42)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = .4 + i * 2.05; add(g, rod(.13, .15, 2.4, 10), DARKWOOD, s * 1.3, -.5, z); add(g, ball, '#fff6e6', s * 1.3, .72, z, [.15, .08, .15]); if (i < 4) add(g, horn([[s * 1.3, .55, z], [s * 1.3, .3, z + 1], [s * 1.3, .55, z + 2.05]], .035, .035, 10), '#e8d3a8') }
    paper(g, 1.3, 1.45, len - .2, .9, '#ffe6a3'); add(g, rod(.04, .05, 1.4, 6), DARKWOOD, 1.3, 1.1, len - .45)
    const boat = group(scene, PIER.x + 3.4, SEA, PIER.z0 + 5.4), hull = new THREE.SphereGeometry(1, 28, 10, 0, 2 * PI, PI / 2, PI / 2)
    add(boat, hull, '#ef6f5e', 0, .42, 0, [.95, .8, 1.9]); add(boat, new THREE.TorusGeometry(1, .07, 8, 40).rotateX(PI / 2), '#fff6e6', 0, .42, 0, [.95, 1, 1.9]); add(boat, rod(.9, .9, .06, 28), PLANK, 0, .3, 0, [1, 1, 1.95])
    for (const z of [-.6, .5]) add(boat, box(1.6, .1, .36), WOOD, 0, .45, z)
    add(boat, rod(.05, .06, 2.9, 8), DARKWOOD, 0, 1.8, -.1)
    add(boat, slab((u, v) => [.05 + .3 * sin(u * PI) * v, 2.2 - 2.2 * v, u * v * 1.35], 10, 12, .04, (u, v) => (v * 5) % 2 < 1 ? '#fff8ea' : '#ffb347'), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), 0, .95, -.05)
    bake(boat); boat.rotation.y = .5
    ticks.push(() => { boat.position.y = SEA + sin(now * 1.1) * .06; boat.rotation.z = sin(now * .9) * .05; boat.rotation.x = sin(now * .7) * .03 }) }

  for (const [x, z, c, r] of [[-31.2, -8.2, '#ff9a4d', .12], [-30.2, -8.6, '#6fc3c0', -.08]]) { // surfy
    const g = put(x, z); g.rotation.z = r
    add(g, ball, c, 0, 1.5, 0, [.48, 1.65, .1]); add(g, ball, '#fff6e6', 0, 1.5, .05, [.1, 1.5, .07]); for (const y of [.8, 2.2]) add(g, ball, '#fff6e6', 0, y, .05, [.4, .08, .065])
    block(x, z, .45)
  }
  { const g = put(-20.4, 4.4), s = '#ecc286' // hrad z písku
    add(g, rock, s, 0, 0, 0, [1.4, .22, 1.1])
    for (const [x, z, h, r] of [[0, -.2, 1.1, .36], [-.7, .2, .7, .27], [.68, .15, .8, .27], [-.05, .5, .45, .3]]) { add(g, rod(r * .86, r, h, 16), s, x, h / 2 + .05, z); for (let i = 0; i < 6; i++) add(g, box(.12, .12, .1), s, x + sin(i * 1.05) * r * .78, h + .1, z + cos(i * 1.05) * r * .78).rotation.y = i * 1.05 }
    add(g, rod(.015, .015, .5, 4), DARKWOOD, 0, 1.45, -.2); add(g, cone, '#ef5f59', .13, 1.6, -.2, [.09, .28, .03]).rotation.z = -PI / 2
    add(g, box(.2, .26, .05), thin('#a8784c'), -.05, .2, .8); bucket(g, 1.5, 0, .5, .9)
    block(-20.4, 4.4, 1) }
  { const g = put(-31, 4.8); [0, 1, 2, 3, 4, 5].forEach(i => add(g, new THREE.SphereGeometry(.42, 6, 14, i * PI / 3, PI / 3), ['#ef6f5e', '#fff8ea', '#ffc04d', '#fff8ea', '#58b9b4', '#fff8ea'][i], 0, .4, 0)); g.rotation.set(.5, .4, .3); block(-31, 4.8, .42) } // balon
  scatter(34, (x, z) => sandy(x, z, 0) && roomy(x, z, .2) && read('path', x, z) < 0, (x, z, i) => { // mušle, hvězdice, kamínky
    const g = put(x, z, rnd() * 6), c = any(['#ff9fb5', '#fff2df', '#ffb36b', '#e9c3e0'])
    if (i % 3 === 0) { for (let j = 0; j < 5; j++) { const a = j * 1.257; add(g, bead, '#ff8f6b', cos(a) * .15, .05, sin(a) * .15, [.15, .05, .07]).rotation.y = -a } add(g, bead, thin('#ffc2a3'), 0, .09, 0, [.06, .03, .06]) }
    else if (i % 3 === 1) for (let j = -2; j <= 2; j++) add(g, bead, c, sin(j * .38) * .12, .05, -cos(j * .38) * .12, [.045, .05, .14]).rotation.y = -j * .38
    else for (let j = 0; j < 3; j++) add(g, rock, any(['#d9cdbb', '#c2b7a6', '#e8dfd0']), (rnd() - .5) * .5, .03, (rnd() - .5) * .5, [.09, .06, .08])
  }, [-41, -15, -9, 8])
  for (const [x, z, w] of [[-30, 6.6, 2.5], [-22.5, 7, 1.8]]) { // krabi
    const g = group(scene, x, 0, z), red = '#f2694f'
    add(g, ball, red, 0, .2, 0, [.27, .17, .2])
    for (const s of [-1, 1]) { add(g, rod(.02, .02, .16, 5), red, s * .09, .38, .08); add(g, ball, flat(INK), s * .09, .47, .09, [.045, .05, .045]); add(g, ball, red, s * .37, .28, .14, [.11, .12, .08]); add(g, cone, red, s * .4, .4, .14, [.05, .14, .04]); for (let i = 0; i < 3; i++) add(g, rod(.02, .03, .2, 5), red, s * .29, .08, -.1 + i * .1).rotation.z = s * .9 }
    bake(g)
    ticks.push(() => { const t = now * .5 + x, s = max(-1, min(1, sin(t) * 1.8)); g.position.x = x + s * w; g.position.y = floorAt(g.position.x, z) + (abs(s) < 1 ? abs(sin(now * 16)) * .05 : 0) })
  }

  signpost(-17.2, -1.5, [1, 'Náměstí', 'square'])
  Object.assign(actor('Uhlík', logs[0].x, logs[0].z, { zone: 'beach', hat: 'beanie', body: 'red', fur: '#b87c4a', still: true }), { seat: logs[0] })
  Object.assign(actor('Vlnka', logs[1].x, logs[1].z, { zone: 'beach', hat: 'flower', body: 'swim', fur: '#e2a566', still: true }), { seat: logs[1] })
  Object.assign(actor('Lenoch', beds[1].x, beds[1].z, { zone: 'beach', face: 'shades', body: 'swim', fur: '#d79a62', still: true }), { seat: beds[1] })
  actor('Mušle', -23, 1.4, { zone: 'beach', body: 'swim', hat: 'straw', pet: 'duck', fur: '#cf9258' })
}
