// ── Yuzu tržiště ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now } from '../state.js'
import { sin, cos, abs, PI, min, floor } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, puff } from '../core/shapes.js'
import { WOOD, DARKWOOD, PLANK, YUZU, ORANGE, LEAF } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { spot, signpost } from '../ui/spots.js'
import { actor } from '../actors.js'
import { HOODIES, capybara } from '../models/capybara.js'
import { tree, bush } from '../models/plants.js'
import { lantern, paper, crate, barrel, fence, garland, duck } from '../models/things.js'
import { waterMesh } from './ground.js'
import { solid, ticks, shades, put, block } from './place.js'
import { openBag } from '../shop/shop.js'

function stall(x, z, turn, stripe, text, slot, goods) {
  const g = put(x, z, turn)
  add(g, box(3.7, .95, 1), WOOD, 0, .5, 0)
  for (let i = 0; i < 9; i++) add(g, box(.36, .8, .06), i % 2 ? '#c78a57' : PLANK, -1.64 + i * .41, .5, .52)
  for (const y of [.12, .92]) add(g, box(3.8, .1, 1.1), DARKWOOD, 0, y, 0)
  add(g, box(4.1, .12, 1.36), '#e0b17c', 0, 1.06, .03)
  add(g, slab((u, v) => [(u - .5) * 3.4, -v * (.42 + .1 * abs(sin(u * PI * 6))), .03 * sin(u * 30)], 48, 3, .03, () => stripe), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), 0, .98, .62) // ubrus
  for (const a of [-1.9, 1.9]) for (const [b, h] of [[-.95, 3.35], [.72, 2.75]]) add(g, rod(.07, .085, h, 8), DARKWOOD, a, h / 2, b)
  add(g, box(3.7, .09, .4), PLANK, 0, 1.95, -.85); add(g, box(3.8, 1.5, .08), '#a66b41', 0, 1.6, -1)
  // markýza: prověšená látka s obloučky
  const awning = slab((u, v) => { const k = min(1, v / .84); return [(u - .5) * 4.5, 3.42 - k * .78 - .1 * sin(k * PI) - (v > .84 ? (v - .84) * 2.6 * (.35 + .65 * abs(sin(u * PI * 8))) : 0), -1.15 + k * 2.4 + (v > .84 ? .03 : 0)] }, 96, 18, .05, u => floor(u * 7.999) % 2 ? '#fff8ea' : stripe)
  add(g, awning, toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }))
  paper(g, -2.1, 2.2, 1.25, .8, '#ffd98a'); paper(g, 2.1, 2.2, 1.25, .8, '#ffd98a')
  goods(g)
  for (const a of [-1.5, 0, 1.5]) solid.push({ x: x + a * cos(turn), z: z - a * sin(turn), r: 1.05 })
  for (const a of [-1.2, 1.2]) shades.push({ x: x + a * cos(turn), z: z - a * sin(turn), r: 2, k: .95 })
  spot(text, x + sin(turn) * 2.2, z + cos(turn) * 2.2, [x, 4.2, z], { run: () => openBag(slot) })
}
export function buildMarket() {
  const X = 27
  stall(X - 7.2, -5.4, .5, '#ff9a4d', 'Klobouky a brýle', 'hat', g => {
    const straw = '#f0cd7c'
    add(g, rod(.42, .44, .05, 28), straw, -1.25, 1.16, .2); add(g, rod(.2, .25, .24, 22), straw, -1.25, 1.28, .2); add(g, rod(.25, .26, .07, 22), '#c8463f', -1.25, 1.22, .2)
    add(g, new THREE.SphereGeometry(1, 24, 12, 0, 2 * PI, 0, PI / 2), '#3f8f8a', -.35, 1.14, .15, [.32, .36, .32]); add(g, ball, '#fff1d6', -.35, 1.53, .15, [.1, .1, .1]); add(g, new THREE.TorusGeometry(.31, .06, 8, 24).rotateX(PI / 2), '#fff1d6', -.35, 1.17, .15)
    add(g, rod(.27, .24, .16, 20), '#ffcb3d', .5, 1.22, .15); for (let i = 0; i < 6; i++) add(g, cone, '#ffcb3d', .5 + sin(i * PI / 3) * .22, 1.37, .15 + cos(i * PI / 3) * .22, [.07, .18, .07])
    for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(.13, .025, 6, 20), '#2b2b38', 1.35 + s * .15, 1.3, .3)
    for (const [x, c] of [[-1.3, '#ffa3bd'], [-.5, '#8fb4f2'], [.3, '#f0cd7c'], [1.2, '#9ccb74']]) { add(g, ball, c, x, 2.1, -.82, [.24, .2, .22]); add(g, rod(.32, .33, .04, 20), c, x, 2.02, -.82) }
  })
  stall(X, -7.6, 0, '#58b9b4', 'Oblečení', 'body', g => {
    Object.values(HOODIES).forEach((c, i) => { for (let j = 0; j < 2 + i % 2; j++) add(g, box(.56, .14, .62), c, -1.45 + i * .7, 1.2 + j * .15, .15) })
    add(g, rod(.03, .03, 3.4, 6).rotateZ(PI / 2), DARKWOOD, 0, 2.72, -.75)
    Object.values(HOODIES).forEach((c, i) => { const h = group(g, -1.3 + i * .65, 2.3, -.72); add(h, puff, c, 0, 0, 0, [.24, .33, .12]); for (const s of [-1, 1]) add(h, ball, c, s * .24, -.02, 0, [.08, .24, .08]).rotation.z = s * .35 })
  })
  stall(X + 7.2, -5.4, -.5, '#f58fa6', 'Mazlíčci', 'pet', g => {
    for (const [x, s] of [[-1.25, .72], [-.45, .85], [.4, .72]]) duck(g, x, 1.12, .2, s)
    for (let i = 0; i < 9; i++) add(g, horn([[1 + i % 3 * .22, 1.12, .05 + (i / 3 | 0) * .2], [1.05 + i % 3 * .2, 1.24, .1 + (i / 3 | 0) * .2], [.95 + i % 3 * .22, 1.2, .2 + (i / 3 | 0) * .18]], .04, .03, 5), '#ecc972')
    for (const [x, c] of [[-1.2, '#ffd84a'], [-.3, '#bfe4ee'], [.6, '#ffd84a'], [1.3, '#ffc4d3']]) add(g, ball, c, x, 2.13, -.82, [.17, .15, .2])
  })

  // Kašna se sochou kapybary
  const F = { x: X, z: 1.4 }, g = put(F.x, F.z)
  add(g, rod(2, 2.15, .3, 40), '#b3ada4', 0, .12, 0); add(g, rod(1.8, 1.9, .42, 40), '#c6beb2', 0, .42, 0)
  add(g, new THREE.TorusGeometry(1.76, .15, 10, 48).rotateX(PI / 2), '#d6cfc3', 0, .64, 0)
  for (let i = 0; i < 16; i++) { const a = i * PI / 8; add(g, box(.05, .34, .05), thin('#9f988e'), sin(a) * 1.88, .42, cos(a) * 1.88) }
  waterMesh(new THREE.CircleGeometry(1.66, 40), .6, '1.1 + .9 * sin(length(p - vec2(27., 1.4)) * 5. - time * 2.4) * .3', ['#9fe6ea', '#7ad3df', '#6cc7d8', '#e6fcff'], .8).position.set(F.x, .6, F.z)
  add(g, rod(.52, .7, .7, 24), '#c6beb2', 0, .75, 0); add(g, rod(.62, .56, .12, 24), '#d6cfc3', 0, 1.14, 0)
  const statue = capybara(), grey = toon('#cfc8bc'), line = flat('#7f786e')
  statue.wear({ hat: 'tangerine', face: 'none', body: 'none', pet: 'none' }); statue.animate(1, 0)
  statue.root.traverse(m => { if (m.isMesh && !['#ff9a2e', '#4f9a45'].includes('#' + m.material.color.getHexString())) m.material = m.material.isMeshBasicMaterial ? line : grey })
  statue.root.position.y = 1.2; statue.root.scale.setScalar(.8); g.add(statue.root)
  const jets = Array.from({ length: 30 }, () => add(scene, bead, flat('#e6fcff'), 0, 0, 0, [.055, .075, .055]))
  ticks.push(() => jets.forEach((j, i) => { const a = (i % 6) * PI / 3 + .5, k = (now * .8 + (i / 6 | 0) / 5 + i % 6 * .07) % 1; j.position.set(F.x + cos(a) * (.6 + k * .75), 1.15 + 1.5 * k - 2.1 * k * k, F.z + sin(a) * (.6 + k * .75)) }))
  const floats = [[-1.1, .5], [1.15, .6], [.5, -1.2], [-.8, -1], [.1, 1.3]].map(([x, z]) => { const y = group(scene, F.x + x, .62, F.z + z); add(y, ball, YUZU, 0, 0, 0, [.17, .16, .17]); add(y, bead, LEAF, .03, .15, 0, [.09, .025, .05]); return bake(y) })
  ticks.push(() => floats.forEach((m, i) => { m.position.y = .62 + sin(now * 1.6 + i * 1.7) * .035 }))
  block(F.x, F.z, 2.05, .7)

  for (const [x, z] of [[X - 7.8, 4.4], [X + 8.4, 3.8]]) { const p = put(x, z); add(p, rod(.1, .15, 4.3, 10), DARKWOOD, 0, 2.1, 0); add(p, ball, '#ffcb5c', 0, 4.3, 0, [.17, .17, .17]); add(p, rod(.34, .4, .3, 12), '#b3ada4', 0, .12, 0); block(x, z, .35) }
  garland([X - 7.8, 4.1, 4.4], [X - 7, 3.3, -1], [X - 3, 4.1, -6.7]); garland([X + 8.4, 4.1, 3.8], [X + 7, 3.3, -1], [X + 3, 4.1, -6.7])
  garland([X - 7.8, 4.1, 4.4], [X - 4, 3.5, 5.6], [X, 3.2, 6.6], [X + 4, 3.5, 5.7], [X + 8.4, 4.1, 3.8])
  for (const [x, z, f] of [[-9.6, -3.4], [-4, -5.9], [3.5, -6.6, ORANGE], [9.9, -3.2], [9.2, -2.3, ORANGE]]) crate(X + x, z, f)
  for (const [x, z, c] of [[-3.4, -7.4, '#ff9a2e'], [3.2, -7.8], [10.6, -4.3], [-10.4, -2.6, '#ffdc45']]) barrel(X + x, z, c)
  { // vozík s ovocem a pytle
    const c = put(X + 8.9, 1.2, -.7)
    add(c, box(1.9, .14, 1.1), PLANK, 0, .72, 0); for (const s of [-1, 1]) { add(c, box(1.9, .34, .08), WOOD, 0, .92, s * .55); add(c, box(.08, .34, 1.1), WOOD, s * .95, .92, 0); add(c, new THREE.TorusGeometry(.42, .06, 8, 26), DARKWOOD, -.3, .42, s * .64); for (let i = 0; i < 4; i++) add(c, box(.8, .06, .05), WOOD, -.3, .42, s * .64).rotation.z = i * PI / 4 }
    add(c, rod(.045, .045, 1.3, 6).rotateZ(PI / 2), DARKWOOD, 1.5, .7, .4); add(c, rod(.045, .045, 1.3, 6).rotateZ(PI / 2), DARKWOOD, 1.5, .7, -.4)
    for (let i = 0; i < 20; i++) add(c, ball, i % 3 ? ORANGE : YUZU, (i % 5 - 2) * .34, .98 + (i > 14 ? .22 : 0), (floor(i / 5) % 3 - 1) * .32, [.19, .18, .19])
    block(X + 8.9, 1.2, 1)
  }
  for (const [x, z, s, k] of [[-10.4, -7.6, 1.1, 'yuzu'], [11.4, -7.6, 1.1, 'yuzu'], [-3.6, -10.8, 1.15, 'orange'], [4, -10.9, 1.2, 'yuzu'], [12.4, 3.4, .95, 'orange']]) tree(X + x, z, s, k)
  for (const [x, z] of [[-6.6, 7.2], [6.6, 7.4], [11.8, -.8]]) lantern(X + x, z)
  signpost(X - 9, 2.6, [-1, 'Náměstí', 'square'])
  fence([X - 4.5, 9], [X, 9.6], [X + 4.6, 9]); fence([X + 9.4, 7], [X + 11.6, 5.2])
  for (const [x, z] of [[-3, 9.9], [2.6, 10.1], [9.8, 6.2], [12.6, -4.6], [-7.8, 8.6]]) bush(X + x, z, .85)

  actor('Slamka', X - 4.7, -5, { zone: 'market', hat: 'straw', body: 'green', fur: '#cf9258', still: true, turn: .1 })
  actor('Nitka', X + 2.6, -5.9, { zone: 'market', face: 'glasses', body: 'red', fur: '#e2a566', still: true, turn: -.2 })
  actor('Kačka', X + 9.9, -4.9, { zone: 'market', hat: 'flower', body: 'blue', pet: 'duck', fur: '#b87c4a', still: true, turn: -.5 })
  actor('Loudal', X - 3, 5, { zone: 'market', hat: 'beanie', body: 'purple', fur: '#c98a50' })
  actor('Drobek', X + 4.6, 1, { zone: 'market', hat: 'tangerine', fur: '#dba06a' })
}
