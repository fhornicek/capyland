// ── Náměstí s lázněmi ────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me } from '../state.js'
import { sin, cos, abs, PI, hypot, rnd } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, flat, add, group, ball, box, rod, bead, horn, slab, textMat } from '../core/shapes.js'
import { WOOD, DARKWOOD, PLANK, LEAVES, YUZU, LEAF } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { outfit, save, owned, earn, dress } from '../core/save.js'
import { spots, spot, signpost } from '../ui/spots.js'
import { actor, say, emote } from '../actors.js'
import { crown, tree, bush, boulder, bamboo } from '../models/plants.js'
import { lantern, paper, stoneLantern, crate, bucket, duck, smoke, roof, shoji } from '../models/things.js'
import { SPRING, read } from './shape.js'
import { waterMesh } from './ground.js'
import { solid, ticks, shades, put, block, roomy } from './place.js'

export function buildSquare() {
  // Horký pramen: kameny po obvodu, pára, plovoucí yuzu a kačenky
  waterMesh(new THREE.PlaneGeometry(13, 10).translate(-4.4, 5.3, 0), SPRING, 'texture2D(fieldB, place(p)).g', ['#a9efe4', '#86ddd9', '#6fcfd0', '#e9fffa'], .62)
  const rim = []
  for (let i = 0; i < 200; i++) { // obchází okraj a po kouscích klade kameny
    const a = i / 200 * 2 * PI
    let r = 1; while (read('pool', -4.4 + cos(a) * r, -5.3 + sin(a) * r) > -.12) r += .05
    const x = -4.4 + cos(a) * r, z = -5.3 + sin(a) * r, last = rim.at(-1)
    if (!last || hypot(x - last[0], z - last[1]) > .78) if (!rim.length || i < 100 || hypot(x - rim[0][0], z - rim[0][1]) > .5) { rim.push([x, z]); boulder(x, z, .42 + rnd() * .2, rnd() < .35, -.12) }
  }
  smoke(16, -4.5, 0, -5.3, { r: 3 })
  const bobs = [[-6.6, -4.3, 0], [-5.9, -7.2, 1], [-2, -5.6, 0], [-3.9, -7, 0], [-4.4, -3.7, 1], [-7.4, -6, 0], [-1.7, -4.2, 0]].map(([x, z, d]) => {
    const g = group(scene, x, 0, z)
    if (d) duck(g, 0, -.1, 0, .62); else { add(g, ball, YUZU, 0, 0, 0, [.17, .16, .17]); add(g, bead, LEAF, .04, .15, 0, [.09, .025, .05]) }
    return bake(g)
  })
  ticks.push(() => bobs.forEach((b, i) => { b.position.y = SPRING + sin(now * 1.5 + i * 2) * .035; b.rotation.y = sin(now * .3 + i) * .8 + i }))
  { // bambusový chrlič a dřevěná paluba s kyblíky
    const g = put(-8.2, -7.6, .5)
    add(g, rod(.1, .12, 1.3, 10), '#7fae52', 0, .6, 0)
    add(g, rod(.09, .09, 1.5, 10), '#93c062', .55, 1.1, 0).rotation.z = 1.25
    add(g, horn([[1.2, .88, 0], [1.42, .6, 0], [1.5, -.1, 0]], .06, .09, 10), flat('#d8fbf6'))
    const d = put(-.2, -5.7, -.12)
    for (let i = 0; i < 7; i++) add(d, box(.36, .12, 2.9), i % 2 ? PLANK : '#c8935d', -.2 + i * .39, .16, 0)
    for (const z of [-1.1, 1.1]) add(d, box(2.8, .1, .14), DARKWOOD, .95, .07, z)
    bucket(d, .1, .22, -.9); bucket(d, .6, .22, -1.05); bucket(d, .34, .5, -.97, .95)
    for (let i = 0; i < 3; i++) add(d, box(.62, .1, .42), ['#ffffff', '#ffd9e3', '#d6f0f5'][i], 1.8, .27 + i * .1, -.85)
    for (const s of [0, .22]) add(d, box(.13, .05, .34), '#d94f45', 1.5 + s, .24, 1) // dřeváky
    solid.push({ x: .1, z: -6.8, r: .5 }, { x: 1.6, z: -6.7, r: .5 })
  }

  // Lázně
  const B = { x: 5.4, z: -9 }, g = put(B.x, B.z, -.16, 1, 0), wall = '#fff3d9'
  add(g, box(7.4, .5, 4.4), '#a9a39a', 0, .15, 0)
  add(g, box(6.6, 2.7, 3.7), wall, 0, 1.7, 0)
  for (const x of [-3.3, -1.25, 1.25, 3.3]) add(g, box(.24, 2.8, .24), WOOD, x, 1.75, 1.86)
  add(g, box(6.8, .7, .1), '#a66b41', 0, .74, 1.88); add(g, box(6.8, .16, .2), DARKWOOD, 0, 1.12, 1.9)
  for (let i = -8; i <= 8; i++) if (abs(i) > 2) add(g, box(.05, .62, .13), DARKWOOD, i * .4, .74, 1.89)
  for (const x of [-2.28, 2.28]) shoji(g, x, 1.9, 1.88, 1.55, 1.2)
  shoji(g, 3.33, 1.9, 0, .06, 1.2)
  add(g, box(2.2, 2.2, .1), '#5f3828', 0, 1.45, 1.86)
  for (let i = 0; i < 4; i++) add(g, slab((u, v) => [(u - .5) * .52, -v * .95, .06 * sin(u * PI * 2 + i) + v * .08], 8, 6, .04, (u, v) => v > .86 ? '#2f5c8f' : '#3f78b5'), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), -.81 + i * .54, 2.5, 2.04)
  add(g, rod(.05, .05, 2.4, 8).rotateZ(PI / 2), DARKWOOD, 0, 2.52, 2.02)
  for (const x of [-.27, .27]) for (const o of [-.1, 0, .1]) add(g, horn([[x + o, 1.95, 2.16], [x + o + .05, 2.05, 2.16], [x + o - .03, 2.15, 2.15], [x + o + .03, 2.25, 2.14]], .018, .018, 6), flat('#fff6e6'))
  add(g, box(4.6, 1.2, 2.2), wall, 0, 4.15, -.2)
  for (const x of [-1.3, 0, 1.3]) shoji(g, x, 4.2, .92, .9, .62)
  roof(g, 8.6, 6.2, 1.15, 2.75); roof(g, 6, 4.2, 1.35, 4.6)
  add(g, box(2.5, .95, .14), WOOD, 0, 3.5, 2.72).rotation.x = -.12
  add(g, new THREE.PlaneGeometry(2.3, .78), textMat('LÁZNĚ', '#fff6e6', 256, 88, 70), 0, 3.5, 2.81).rotation.x = -.12
  for (const x of [-1.75, 1.75]) paper(g, x, 2.42, 2.75, 1.25, '#ff9d6b')
  for (let i = 0; i < 9; i++) add(g, box(.8, .14, 1.3), i % 2 ? PLANK : '#c8935d', -3.2 + i * .8, .3, 2.65)
  for (const [y, z] of [[.2, 3.5], [.08, 3.85]]) add(g, box(2, .16, .4), '#c0b9ad', 0, y, z)
  add(g, box(.8, 1.9, .8), '#a9806a', 2.1, 5.6, -.9); add(g, box(1, .2, 1), '#8a6654', 2.1, 6.55, -.9)
  smoke(7, B.x + 1.9, 6.7, B.z - .6, { r: .1, rise: 2.6, size: .25, grow: .55, alpha: .55, speed: .13 })
  for (const x of [-3.1, 3.1]) { // květináče u vchodu
    add(g, rod(.3, .22, .42, 14), '#c9694f', x, .58, 2.75)
    crown(group(g, x, .72, 2.75), [[0, .3, 0, .38], [.18, .6, 0, .26]], LEAVES, '#b5e58a')
  }
  for (const x of [-3, -1, 1, 3]) for (const z of [-1, 1.4]) solid.push({ x: B.x + x * .987 + z * -.16, z: B.z + x * .16 + z, r: 1.35 })
  for (const x of [-3, 0, 3]) shades.push({ x: B.x + x, z: B.z + 1.6, r: 2.7, k: .9 })
  { // praporek se jménem
    const f = put(1.2, -6.2, -.1)
    add(f, rod(.05, .06, 3.2, 8), DARKWOOD, 0, 1.6, 0); add(f, box(.9, .06, .06), DARKWOOD, .4, 3.1, 0)
    add(f, slab((u, v) => [u * .8, -v * 1.9, sin(v * 5 + u) * .06], 6, 14, .04, (u, v) => v < .08 || v > .92 ? '#fff6e6' : '#ef6f5e'), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), .05, 3.05, 0)
    for (const o of [-.16, 0, .16]) add(f, horn([[.45 + o, 1.9, .1], [.5 + o, 2.1, .1], [.41 + o, 2.3, .1], [.47 + o, 2.5, .1]], .03, .03, 8), flat('#fff6e6'))
    block(1.2, -6.2, .2)
  }

  // Čajový koutek: lavice s červenou látkou a slunečník
  { const g = put(10.1, -3.6, -.35)
    add(g, box(2.3, .14, 1), '#c94d43', 0, .52, 0); add(g, box(2.36, .1, 1.06), WOOD, 0, .42, 0)
    for (const x of [-.95, .95]) for (const z of [-.36, .36]) add(g, box(.13, .4, .13), DARKWOOD, x, .2, z)
    add(g, rod(.3, .3, .05, 18), '#5f3828', .5, .62, .1); add(g, rod(.1, .075, .13, 12), '#7fb7a8', .42, .7, .1); add(g, rod(.1, .075, .13, 12), '#e8d3a8', .62, .7, .02)
    for (let i = 0; i < 3; i++) add(g, ball, ['#ffb3c7', '#fff6e6', '#9ccb74'][i], -.35 + i * .15, .7, .12, [.075, .075, .075])
    add(g, rod(.05, .05, 3.4, 8), DARKWOOD, -.9, 1.6, -.5)
    const lid = group(g, -.7, 3.2, -.3); lid.rotation.set(.16, 0, .1)
    const red = slab((u, v) => { const a = -u * 2 * PI, r = v * 1.75; return [cos(a) * r, .75 * (1 - v ** 1.3) - .06 * v * abs(sin(a * 8)), sin(a) * r] }, 64, 8, .05, (u, v) => v > .55 && v < .68 ? '#fff0dc' : '#d9544a')
    add(lid, red, toon('#ffffff', { vertexColors: true })); add(lid, ball, '#5f3828', 0, .8, 0, [.09, .12, .09])
    block(9.5, -3.9, .75); block(10.7, -3.5, .75)
  }

  signpost(-.2, -1.5, [1, 'Tržiště', 'market'], [-1, 'Pláž', 'beach'])

  for (const [x, z] of [[-6.6, -1.2], [2.7, -4.6], [6.5, -4.9], [-2.6, 5.4], [4.8, 5.2], [8.2, 2.6]]) lantern(x, z)
  stoneLantern(-8.7, -3.4, 1.1); stoneLantern(.5, -8.7)
  for (const [x, z, s, k] of [[-8.6, 3.6, 1, 'sakura'], [8.4, 6.2, .95, 'sakura'], [-5.6, 7.2, .85, 'yuzu'], [10.4, -10.4, 1.05, 'sakura']]) tree(x, z, s, k)
  for (let i = 0; i < 22; i++) { const x = -10.4 + rnd() * 4.8, z = -11.3 + rnd() * 2.3; if (read('land', x, z) > .8 && read('pool', x, z) < -.7 && roomy(x, z, .12)) bamboo(x, z, .9 + rnd() * .3) }
  for (const [x, z] of [[6.4, 5.8], [-3.6, 7], [2.7, 6.8]]) bush(x, z, .85)

  actor('Bubla', 6.6, 2.2, { zone: 'square', body: 'blue', hat: 'straw', fur: '#c98a50' })
  actor('Žvejk', 4.6, -3.8, { zone: 'square', body: 'purple', face: 'glasses', fur: '#d79a62' })
  actor('Mandarína', -6.2, -5.4, { zone: 'square', hat: 'tangerine', fur: '#e2a566', still: true, turn: .5 })
  actor('Pan Klídek', -3, -4.9, { zone: 'square', hat: 'towel', fur: '#b87c4a', still: true, turn: -.2 })
  const granny = actor('Babička Yuzu', 3.6, 4.1, { zone: 'square', hat: 'flower', face: 'glasses', body: 'yellow', fur: '#c79468', still: true, turn: -.7 })
  crate(4.7, 3.5, YUZU, -.4)
  if (!save.gift) {
    const s = spot('Uvítací dárek', 2.2, 4.5, [3.6, 3.9, 4.1], { run() {
      save.gift = true
      owned.add('tangerine')
      outfit.hat = 'tangerine'
      dress()
      earn(10)
      say(granny, 'Vítej! Tady máš mandarinku na hlavu a 10 yuzu na tržiště.')
      emote(me, 'dance')
      s.el.remove()
      spots.splice(spots.indexOf(s), 1)
    } })
  }
}
