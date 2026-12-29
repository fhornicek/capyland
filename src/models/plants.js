// ── Rostliny a kameny ────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me } from '../state.js'
import { sin, cos, abs, PI, min, rnd, any } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, add, group, ball, rod, bead, chip, thin, horn, slab, sphere, puff, rock } from '../core/shapes.js'
import { PETALS, LEAVES, YUZU, ORANGE, LEAF } from '../core/colors.js'
import { BAKED, GHOST, bake } from '../core/bake.js'
import { read, floorAt } from '../island/shape.js'
import { solid, ticks, shades, put, block } from '../island/place.js'

const leafy = color => { const m = toon(color); m.userData.shade = .3; return m }
export function crown(g, clumps, colors, flecks) { // koruna ze shluků, posetá světlejšími lístky
  const mats = colors.map(leafy), light = thin(flecks), z = new THREE.Vector3(0, 0, 1), dirs = sphere(46)
  clumps.forEach(([x, y, d, r], i) => {
    const m = add(g, puff, mats[i % mats.length], x, y, d, [r, r * .9, r])
    m.rotation.y = i * 1.7
    for (const n of dirs) if (n.y > -.15 && n.z > -.25 && rnd() < .42) {
      const f = add(g, chip, light, x + n.x * r * 1.02, y + n.y * r * .93, d + n.z * r * 1.02, [.05 + rnd() * .04, .085, 1])
      f.quaternion.setFromUnitVectors(z, n); f.rotateZ(rnd() * 6)
    }
  })
}
const CROWN = [[0, 3.1, 0, 1.2], [1.02, 2.75, .25, .85], [-1.0, 2.8, .3, .9], [.35, 2.55, .85, .78], [-.5, 3.75, .1, .82], [.55, 3.7, -.15, .74], [-.35, 2.6, -.8, .85], [.1, 4.15, .1, .52]]
export const blossoms = [] // sakury, ze kterých padají okvětní lístky
export function tree(x, z, s = 1, kind = 'leaf', still = false) {
  const g = still ? put(x, z, 0, s) : group(scene, x, floorAt(x, z) - .05, z), k = still ? g : group(g), turn = rnd() * 6
  if (!still) g.scale.setScalar(s)
  const bark = kind === 'sakura' ? '#8d5b4c' : '#9a6741', bend = (rnd() - .5) * .5
  add(k, horn([[0, -.1, 0], [bend * .5, .8, 0], [bend * .2, 1.6, .05], [0, 2.6, 0]], .3, .17), bark)
  add(k, horn([[bend * .3, 1.3, 0], [.5, 1.9, .1], [.95, 2.5, .2]], .13, .07, 8), bark)
  add(k, horn([[bend * .3, 1.5, 0], [-.45, 2, .1], [-.9, 2.6, .25]], .12, .06, 8), bark)
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + turn; add(k, horn([[cos(a) * .12, .22, sin(a) * .12], [cos(a) * .32, .06, sin(a) * .32], [cos(a) * .55, -.06, sin(a) * .55]], .13, .04, 5), bark) }
  const clumps = CROWN.map(([a, b, c, r]) => [a + (rnd() - .5) * .3, b + (rnd() - .5) * .25, c, r * (.92 + rnd() * .16)])
  crown(k, clumps, kind === 'sakura' ? PETALS : kind === 'yuzu' ? LEAVES : ['#7fc65c', '#6db750', '#98d56c'], kind === 'sakura' ? '#fff0f5' : '#b5e58a')
  if (kind === 'yuzu' || kind === 'orange') for (const [a, b, c] of [[.5, 3.2, 1.2], [-.55, 3.6, .95], [1.45, 2.6, .95], [-1.2, 2.5, 1.15], [.05, 2.7, 1.62], [.95, 3.5, .62], [-1.55, 3.1, .75], [.1, 4.0, .62]]) {
    add(k, ball, kind === 'yuzu' ? YUZU : ORANGE, a, b, c, [.18, .17, .18])
    add(k, bead, LEAF, a + .06, b + .18, c, [.11, .03, .06])
  }
  if (kind === 'sakura') {
    blossoms.push([x, z, s])
    for (let i = 0; i < 26; i++) { // opadané lístky
      const a = rnd() * 6.3, r = rnd() ** .6 * 2.3 * s, u = x + cos(a) * r, w = z + sin(a) * r
      if (read('land', u, w) > .5) add(put(u, w, a), chip, thin(any(PETALS)), 0, .035, 0, [.07, .1, 1]).rotation.x = -PI / 2
    }
  }
  if (!still) { bake(k); const o = x + z; ticks.push(() => {
    k.rotation.z = sin(now * .9 + o) * .012 + sin(now * 2.1 + o) * .005
    const mats = abs(me.p.x - x) < 2.3 * s && me.p.z < z - .3 && me.p.z > z - 8 * s ? GHOST : BAKED
    for (const m of k.children) m.material = mats[m.userData.kind]
  }) }
  solid.push({ x, z, r: .55 * s })
  shades.push({ x, z, r: 1.9 * s, k: .8 })
}
export function palm(x, z, s, lean) {
  const g = group(scene, x, floorAt(x, z) - .05, z), at = k => [lean * (k * .3 + k * k), 4.3 * k, 0]
  g.scale.setScalar(s)
  for (let i = 0; i < 11; i++) { // kmen z prstenců
    const k = i / 10.5, [a, b] = at(k), m = add(g, rod(.27 - k * .1, .2 - k * .07, .5, 12), i % 2 ? '#b9835a' : '#a8734c', a, b + .15, 0)
    m.rotation.z = -lean * (.3 + 2 * k) / 4.3
  }
  const [tx, ty] = at(1), top = group(g, tx, ty + .15, 0), frond = slab((u, v) => { // list s vykousaným okrajem
    const w = .5 * sin(PI * min(1, u ** .75 + .06)) * (1 - .45 * ((u * 9) % 1)), q = 2 * v - 1
    return [u * 2.15, .55 * sin(u * 2.1) - u * u * 1.35 - abs(q) * w * .45, q * w]
  }, 45, 4, .035, (u, v) => abs(v - .5) < .1 ? '#a9e07d' : u > .7 ? '#6cc062' : '#4fa953'), mat = toon('#ffffff', { vertexColors: true })
  for (let i = 0; i < 10; i++) { const m = add(top, frond, mat, 0, i % 2 * .1, 0, i % 2 ? [.82, .9, .9] : undefined); m.rotation.set(0, i * PI / 5 + .25, i % 2 ? .28 : 0, 'YXZ') }
  for (let i = 0; i < 4; i++) add(top, ball, ORANGE, cos(i * 1.6 + .6) * .27, -.2, sin(i * 1.6 + .6) * .27, [.21, .2, .21])
  bake(top)
  const trunk = group(g); for (const m of g.children.filter(m => m.isMesh)) trunk.add(m)
  bake(trunk)
  ticks.push(() => { top.rotation.z = sin(now * 1.1 + x) * .03; top.rotation.x = sin(now * .8 + z) * .025 })
  solid.push({ x, z, r: .45 })
  shades.push({ x, z, r: 1.1, k: .8 })
}
export function bush(x, z, s = 1, kind = rnd() < .5 ? 'green' : 'hydrangea') {
  const g = put(x, z, rnd() * .6 - .3, s), list = [[0, .42, 0, .6], [.55, .34, .1, .45], [-.55, .32, .12, .44], [.1, .3, .42, .42]]
  crown(g, list, kind === 'green' ? ['#6fbb55', '#61ab4b', '#84cb65'] : ['#5fa44f', '#6bb158'], kind === 'green' ? '#b5e58a' : '#8fce74')
  if (kind === 'hydrangea') {
    const c = any([['#8fb4f2', '#c9dcff'], ['#b79cf0', '#e2d5ff'], ['#f59fc0', '#ffd9e6']])
    for (const [a, b, d] of [[.02, .86, .38], [.6, .66, .42], [-.6, .64, .42], [.28, .52, .78], [-.25, .5, .72], [.88, .4, .32], [-.9, .38, .3]]) {
      add(g, puff, c[0], a, b, d, [.21, .18, .21])
      for (let i = 0; i < 5; i++) add(g, chip, thin(c[1]), a + cos(i * 2.4) * .12, b + .1 + sin(i * 2.4) * .08, d + .17, [.035, .035, 1])
    }
  }
  block(x, z, .55 * s, .9)
}
export function flower(x, z, color, kind = 'daisy') {
  const g = put(x, z, rnd() * 6, .8 + rnd() * .5), h = .22 + rnd() * .14, stem = thin('#57a045'), petal = toon(color)
  add(g, rod(.018, .022, h, 5), stem, 0, h / 2, 0)
  for (const s of [-1, 1]) add(g, bead, stem, s * .08, .06, 0, [.09, .02, .04]).rotation.z = s * .5
  if (kind === 'tulip') { add(g, bead, petal, 0, h + .07, 0, [.085, .12, .085]); for (const i of [0, 1, 2]) add(g, bead, petal, cos(i * 2.1) * .045, h + .13, sin(i * 2.1) * .045, [.045, .09, .045]) }
  else {
    const head = group(g, 0, h, 0); head.rotation.x = .35
    for (let i = 0; i < 6; i++) add(head, bead, petal, cos(i * 1.047) * .1, .02, sin(i * 1.047) * .1, [.075, .03, .075])
    add(head, bead, color === '#ffd84a' ? '#e8953a' : '#ffd35c', 0, .05, 0, [.06, .045, .06])
  }
}
export function boulder(x, z, s, moss = rnd() < .5, y) {
  const g = put(x, z, rnd() * 6, s, y)
  add(g, rock, any(['#b9b5ae', '#a7a5a3', '#c6beb2', '#9c9ba0']), 0, .22, 0, [1, .68, .85])
  if (moss) add(g, rock, thin('#8db267'), -.03, .43, 0, [.78, .5, .66])
}
export function bamboo(x, z, s = 1) {
  const g = put(x, z, 0, s), h = 3.6 + rnd() * 1.6, lean = (rnd() - .5) * .5, color = any(['#86bf5a', '#74b04f', '#9acb6a'])
  for (let i = 0; i < 7; i++) { const m = add(g, rod(.075, .085, h / 7 - .03, 8), color, lean * (i / 7) ** 2, (i + .5) * h / 7, 0); add(g, rod(.1, .1, .05, 8), '#5f9442', m.position.x, i * h / 7, 0) }
  const leaf = thin('#6fb650'), light = thin('#a6d975')
  for (let i = 0; i < 22; i++) { const y = h * (.45 + rnd() * .6), a = rnd() * 6.3, m = add(g, bead, i % 3 ? leaf : light, lean * (y / h) ** 2 + cos(a) * .3, y, sin(a) * .25, [.3, .03, .065]); m.rotation.set(0, -a, -.5, 'YXZ') }
  solid.push({ x, z, r: .2 })
}
