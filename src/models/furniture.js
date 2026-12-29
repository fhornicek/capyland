// ── Nábytek, stěny a podlahy ─────────────────────────────────────────────────
import * as THREE from 'three'
import { sin, cos, abs, PI, min, max, floor, smoothstep, rnd, any } from '../core/math.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, puff, rock, PAINT } from '../core/shapes.js'
import { INK, WOOD, DARKWOOD, PLANK, LEAVES, YUZU, ORANGE, LEAF, CREAM } from '../core/colors.js'
import { save } from '../core/save.js'
import { capybara } from './capybara.js'
import { crown, bush, boulder, bamboo } from './plants.js'
import { paper, crate, barrel, duck, sliceMat } from './things.js'
import { waterMesh } from '../island/ground.js'
import { GAMES } from '../games/catalog.js'

export const BATH = .44 // výška hladiny v prameni
const pot = (g, color = '#c9694f', s = 1) => { add(g, rod(.36 * s, .27 * s, .42 * s, 18), color, 0, .21 * s, 0); add(g, new THREE.TorusGeometry(.36 * s, .05 * s, 8, 24).rotateX(PI / 2), color, 0, .42 * s, 0); add(g, rod(.32 * s, .32 * s, .04, 18), '#6b4330', 0, .42 * s, 0) }
export const FURN_LOOK = { // střed věci je v nule, stojí na y = 0 a čelem k +z; věci na zeď mají nulu ve svém středu
  nest(g) {
    add(g, new THREE.TorusGeometry(.72, .27, 12, 36).rotateX(PI / 2), '#dcb060', 0, .2, 0, [1.05, .8, 1]); add(g, rod(.74, .7, .16, 28), '#f0d48c', 0, .1, 0)
    for (let i = 0; i < 54; i++) { const a = rnd() * 6.3, r = .5 + rnd() * .46; add(g, box(.4 + rnd() * .2, .025, .035), thin(any(['#f7e0a0', '#c99a4b', '#eac878'])), cos(a) * r, .2 + .2 * sin((r - .45) / .52 * PI), sin(a) * r).rotation.set(rnd() - .5, -a + 1.57 + (rnd() - .5) * .9, (rnd() - .5) * .5) }
    flowerAt(g, .72, .42, .5, '#ffffff')
  },
  cushion(g) {
    add(g, puff, '#ef6f5e', 0, .15, 0, [.5, .17, .46]); add(g, bead, CREAM, 0, .3, 0, [.05, .03, .05])
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, cone, '#ffcb5c', x * .42, .12, z * .38, [.05, .15, .05]).rotation.set(z * 1.2, 0, -x * 1.2)
  },
  tubchair(g) {
    add(g, rod(.74, .68, .4, 26), '#a66b41', 0, .2, 0)
    for (let i = 0; i < 17; i++) { const a = PI * .82 + i / 16 * PI * 1.36, h = .95 + .3 * sin(i / 16 * PI); add(g, box(.3, h, .1), i % 2 ? WOOD : '#c98a57', cos(a) * .78, h / 2 + .05, sin(a) * .78).rotation.y = PI / 2 - a }
    for (const y of [.18, .56]) add(g, new THREE.TorusGeometry(.83, .035, 6, 40, PI * 1.36).rotateX(PI / 2).rotateY(-PI * .82), '#8b8f98', 0, y, 0)
    add(g, puff, '#6fc3c0', 0, .5, .02, [.68, .17, .66])
  },
  futon(g) {
    for (let i = 0; i < 7; i++) add(g, box(1.86, .12, .36), i % 2 ? PLANK : '#c8935d', 0, .07, -1.2 + i * .4)
    add(g, slab((u, v) => [(u - .5) * 1.68, .36 + .07 * sin(u * PI) ** .5 * sin(v * PI) ** .5, (v - .5) * 2.66], 12, 16, .24), '#fffaf0')
    add(g, puff, '#ffe3ec', 0, .56, -1.02, [.78, .22, .36]); add(g, puff, '#ffffff', 0, .82, -1.06, [.7, .2, .33])
    add(g, slab((u, v) => [(u - .5) * 1.86, .5 + .05 * sin(v * 9) * .4 - .32 * max(0, abs(u - .5) * 2 - .86) / .14, -.42 + v * 1.78], 28, 18, .07, (u, v) => v < .13 ? '#fff6e6' : (floor(u * 9) + floor(v * 9)) % 2 ? '#5b8fd0' : '#7fb0e6'), PAINT)
  },
  hammock(g) {
    for (const s of [-1, 1]) { add(g, rod(.09, .12, 1.9, 10), DARKWOOD, s * 1.78, .95, 0).rotation.z = -s * .1; add(g, box(.3, .1, 1.2), WOOD, s * 1.7, .05, 0); add(g, ball, '#ffcb5c', s * 1.88, 1.92, 0, [.12, .12, .12]); for (const z of [-.55, 0, .55]) add(g, horn([[s * 1.84, 1.72, 0], [s * 1.36, 1.17, z]], .02, .02, 4), '#e8d3a8') }
    add(g, slab((u, v) => { const x = (u - .5) * 2.8, k = 1 - (x / 1.4) ** 2; return [x, 1.16 - .62 * k + .22 * (2 * v - 1) ** 2 * k, (v - .5) * 1.25] }, 36, 10, .05, u => ['#ffb347', '#fff6e6', '#6fc3c0', '#fff6e6'][floor(u * 15.99) % 4]), PAINT)
  },
  spring(g) {
    for (let i = 0; i < 17; i++) { const a = i / 17 * 2 * PI, s = .36 + i * 7 % 5 * .035; boulder(cos(a) * 1.72, sin(a) * 1.24, s, i % 4 === 1, -.03) }
    add(g, new THREE.CircleGeometry(1, 36).rotateX(-PI / 2), thin('#4fa9ab'), 0, .12, 0, [1.66, 1, 1.2])
    add(g, rod(.11, .13, 1.2, 10), '#7fae52', 1.72, 1.2, -1.3); add(g, rod(.08, .1, 1.1, 10), '#93c062', 1.3, 1.62, -1.05).rotation.set(.3, .5, 1.35); add(g, horn([[.86, 1.5, -.8], [.72, 1.2, -.72], [.7, .44, -.7]], .05, .08, 10), flat('#d8fbf6'))
    waterMesh(new THREE.PlaneGeometry(3.6, 2.7), BATH, 'length(vIn.xz / vec2(1.6, 1.13)) > 1. ? -1. : 1.6 * (1.16 - length(vIn.xz / vec2(1.6, 1.13)))', ['#a9efe4', '#86ddd9', '#6fcfd0', '#e9fffa'], .72, g)
  },
  table(g) {
    add(g, rod(.86, .82, .11, 32), WOOD, 0, .52, 0); add(g, rod(.74, .74, .02, 32), PLANK, 0, .585, 0)
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; add(g, rod(.07, .09, .5, 8), DARKWOOD, cos(a) * .56, .25, sin(a) * .56) }
    add(g, ball, '#5f9c94', -.2, .74, -.1, [.21, .17, .21]); add(g, horn([[-.38, .72, -.1], [-.5, .76, -.1], [-.56, .86, -.1]], .05, .03, 6), '#5f9c94'); add(g, bead, '#e8d3a8', -.2, .92, -.1, [.05, .04, .05]); add(g, new THREE.TorusGeometry(.15, .022, 6, 18, PI), DARKWOOD, -.2, .84, -.1)
    for (const [x, z] of [[.26, .18], [.4, -.2]]) { add(g, rod(.1, .075, .13, 14), CREAM, x, .655, z); add(g, rod(.085, .085, .02, 14), '#a5c46a', x, .715, z) }
    for (let i = 0; i < 3; i++) add(g, ball, ['#ffb3c7', '#fff6e6', '#9ccb74'][i], -.18 + i * .14, .66, .42, [.075, .07, .075])
  },
  kotatsu(g) {
    add(g, slab((u, v) => { const x = (u - .5) * 2.8, z = (v - .5) * 1.9, k = max(0, max(abs(x) - .92, abs(z) - .52) / .46), a = Math.atan2(z, x); return [x, .56 - .5 * smoothstep(k, 0, 1) + .03 * sin(a * 14) * k, z] }, 46, 34, .06, (u, v) => { const a = floor(u * 14) % 2, b = floor(v * 10) % 2; return a && b ? '#e2673f' : a || b ? '#f28c4e' : '#ffc983' }), PAINT)
    add(g, box(2, .1, 1.2), WOOD, 0, .63, 0); add(g, box(1.84, .02, 1.04), PLANK, 0, .69, 0)
    add(g, rod(.3, .18, .16, 18), '#7fb7a8', 0, .78, 0)
    for (const [x, y, z] of [[-.13, .9, .06], [.13, .9, .07], [0, .9, -.12], [0, 1.04, .02]]) { add(g, ball, ORANGE, x, y, z, [.12, .11, .12]); add(g, bead, LEAF, x + .02, y + .11, z, [.05, .015, .03]) }
  },
  shelf(g) {
    for (const s of [-1, 1]) add(g, box(.1, 2.2, .62), WOOD, s * .88, 1.1, 0)
    add(g, box(1.8, 2.1, .06), '#8d5b3b', 0, 1.1, -.28); add(g, box(1.96, .1, .7), PLANK, 0, 2.22, 0)
    for (const y of [.12, .82, 1.5]) {
      add(g, box(1.7, .08, .58), PLANK, 0, y, 0)
      for (let x = -.76; x < (y > 1 ? .2 : .66);) { const w = .09 + rnd() * .07, h = .38 + rnd() * .17; add(g, box(w, h, .38), any(['#ef6f5e', '#5b8fd0', '#ffc04d', '#62b56b', '#a37bd0', '#fff6e6']), x + w / 2, y + .04 + h / 2, .04).rotation.z = rnd() < .15 ? .12 : 0; x += w + .015 }
    }
    add(g, rod(.13, .1, .2, 12), '#c9694f', .52, 1.64, .05); add(g, puff, LEAVES[2], .52, 1.86, .05, [.2, .17, .18])
    duck(g, -.45, 2.27, .02, .42); add(g, ball, YUZU, .4, 2.42, 0, [.15, .14, .15]); add(g, bead, LEAF, .44, 2.56, 0, [.08, .02, .04])
  },
  lamp(g) {
    const glow = toon('#fff1c4', { emissive: '#ffdf94', emissiveIntensity: .55 })
    add(g, box(.7, .08, .7), DARKWOOD, 0, .1, 0); add(g, box(.54, 1.14, .54), glow, 0, .72, 0); add(g, box(.68, .08, .68), DARKWOOD, 0, 1.33, 0)
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(.07, 1.3, .07), DARKWOOD, x * .3, .68, z * .3)
    for (const y of [.45, .85]) for (const t of [0, PI / 2]) add(g, box(.58, .03, .57), DARKWOOD, 0, y, 0).rotation.y = t
    add(g, ball, flat('#ffb347'), 0, .7, .272, [.13, .13, .01]); add(g, bead, flat('#4f9a45'), .05, .85, .275, [.06, .02, .01])
  },
  crate() { crate(0, 0, ORANGE, 0) },
  barrel() { barrel(0, 0) },
  melon(g) {
    const rind = new THREE.SphereGeometry(.4, 28, 16)
    add(g, slab((u, v) => [(u - .5) * .96, .1 + .02 * cos(u * 20), (v - .5) * .8], 12, 6, .06), PLANK)
    add(g, rind, '#4f9a45', -.1, .44, -.14, [1, .88, 1]); for (let i = 0; i < 8; i++) { const a = i * PI / 4; add(g, horn([[-.1, .8, -.14], [-.1 + cos(a) * .3, .68, -.14 + sin(a) * .3], [-.1 + cos(a) * .405, .44, -.14 + sin(a) * .405], [-.1 + cos(a) * .28, .18, -.14 + sin(a) * .28]], .025, .03, 10), thin('#2f7338')) }
    const cut = group(g, .2, .13, .3); cut.rotation.set(-.35, -.25, 0)
    add(cut, new THREE.CylinderGeometry(.3, .3, .1, 24, 1, false, -PI / 2, PI).rotateX(PI / 2), '#4f9a45'); add(cut, new THREE.CylinderGeometry(.265, .265, .12, 24, 1, false, -PI / 2, PI).rotateX(PI / 2), '#ff6f61')
    for (const [x, y] of [[-.13, .07], [0, .15], [.13, .07], [0, .04]]) add(cut, bead, flat(INK), x, y, .062, [.016, .026, .008])
  },
  hydrangea(g) { pot(g); bush(0, 0, .56, 'hydrangea'); g.children.at(-1).position.y = .36 },
  bamboo(g) { pot(g, '#5b8aa3'); for (const [x, z] of [[-.14, 0], [.1, .08], [.03, -.13]]) { bamboo(x, z, .5); g.children.at(-1).position.y = .4 } },
  bonsai(g) {
    for (const x of [-.3, .3]) add(g, box(.1, .5, .5), DARKWOOD, x, .25, 0); add(g, box(.86, .08, .62), WOOD, 0, .53, 0)
    add(g, box(.66, .15, .42), '#4f7f9c', 0, .65, 0); add(g, box(.58, .04, .34), thin('#8db267'), 0, .73, 0)
    add(g, horn([[-.12, .72, 0], [.02, .92, .02], [-.1, 1.14, 0], [.1, 1.36, 0]], .08, .045, 10), '#8d5b4c'); add(g, horn([[-.05, 1.06, 0], [-.2, 1.14, .03], [-.32, 1.2, .03]], .04, .025, 6), '#8d5b4c')
    crown(g, [[.1, 1.48, 0, .28], [-.33, 1.27, .04, .2], [.3, 1.2, .05, .19]], ['#5fa44f', '#6fbb55'], '#b5e58a')
  },
  petbed(g) { add(g, new THREE.TorusGeometry(.38, .14, 12, 30).rotateX(PI / 2), '#f59fc0', 0, .14, 0, [1.08, .95, 1]); add(g, puff, CREAM, 0, .1, 0, [.36, .08, .34]); for (let i = 0; i < 8; i++) add(g, bead, flat('#fff0f5'), cos(i * .785) * .42, .27, sin(i * .785) * .39, [.035, .02, .035]) },
  gramophone(g) {
    const brass = toon('#ffc94a')
    for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) add(g, rod(.04, .05, .4, 6), DARKWOOD, x, .2, z)
    add(g, box(.84, .36, .8), WOOD, 0, .56, 0); add(g, box(.9, .06, .86), DARKWOOD, 0, .76, 0); add(g, rod(.3, .3, .03, 28), INK, .04, .81, .08); add(g, rod(.1, .1, .035, 18), '#ef6f5e', .04, .813, .08)
    add(g, horn([[-.3, .8, -.25], [-.32, 1.05, -.3], [-.18, 1.22, -.22]], .04, .05, 8), brass)
    const bell = add(g, new THREE.LatheGeometry([[.05, 0], [.08, .16], [.17, .34], [.34, .5], [.44, .55], [.46, .57], [.33, .53], [.15, .36], [.05, .17]].map(p => new THREE.Vector2(...p)), 24), brass, -.2, 1.18, -.24); bell.rotation.set(.95, 0, -.35)
    add(bell, new THREE.CircleGeometry(.27, 24).rotateX(-PI / 2), '#c98a22', 0, .5, 0); add(bell, new THREE.CircleGeometry(.13, 20).rotateX(-PI / 2), flat('#7a4a16'), 0, .505, 0)
    add(g, horn([[.42, .56, .1], [.56, .56, .1], [.56, .46, .1]], .025, .025, 5), brass)
  },
  aquarium(g) {
    add(g, box(1.84, .62, .8), WOOD, 0, .31, 0); for (const x of [-.45, .45]) { add(g, box(.8, .46, .04), PLANK, x, .32, .4); add(g, bead, '#ffcb5c', x * .35, .34, .44, [.04, .04, .03]) }
    add(g, box(1.7, .12, .66), '#f3d79c', 0, .7, 0); add(g, box(1.7, .9, .05), '#6ec6dc', 0, 1.15, -.3)
    for (const [x, h] of [[-.62, .55], [-.5, .38], [.6, .48]]) add(g, horn([[x, .74, -.1], [x + .07, .74 + h * .5, -.1], [x - .03, .74 + h, -.1]], .045, .012, 8), LEAF)
    add(g, rock, '#a7a5a3', .3, .8, -.08, [.2, .14, .14])
    for (const [x, y, s, c] of [[-.2, 1.25, 1, '#ff8a4a'], [.35, 1.12, -1, '#ffdc45'], [.05, .98, 1, '#ff9fbd']]) { add(g, ball, c, x, y, .08, [.13, .085, .06]); add(g, cone, c, x - s * .17, y, .08, [.07, .12, .03]).rotation.z = -s * PI / 2; add(g, bead, flat(INK), x + s * .07, y + .02, .135, [.016, .02, .01]) }
    add(g, box(1.72, .94, .68), flat('#c9f3f7', { transparent: true, opacity: .3 }), 0, 1.16, 0); for (const y of [.68, 1.64]) add(g, box(1.8, .07, .76), DARKWOOD, 0, y, 0).visible = y < 1; for (const z of [-.36, .36]) add(g, box(1.8, .07, .06), DARKWOOD, 0, 1.64, z); for (const x of [-.88, .88]) add(g, box(.06, .07, .74), DARKWOOD, x, 1.64, 0)
  },
  bigduck(g) { duck(g, 0, 0, .05, 2.3) },
  statue(g) {
    const gold = toon('#ffcb3d'), c = capybara()
    c.wear({ hat: 'tangerine', face: 'none', body: 'none', pet: 'none' }); c.animate(1, 0, { emote: 'sit' })
    c.root.traverse(m => { if (m.isMesh && !m.material.isMeshBasicMaterial) m.material = gold })
    add(g, rod(.44, .5, .22, 24), '#a7a5a3', 0, .11, 0); add(g, rod(.38, .4, .16, 24), '#c6beb2', 0, .3, 0)
    c.root.scale.setScalar(.62); c.root.position.y = .36; g.add(c.root)
  },
  stripes(g) { add(g, slab((u, v) => [(u - .5) * 2.86, .05, (v - .5) * 1.8], 60, 2, .04, u => ['#5b8fd0', '#fff6e6', '#ef8f6e', '#fff6e6'][floor(u * 11.99) % 4]), thin('#ffffff', { vertexColors: true })); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) add(g, box(.1, .02, .035), thin(CREAM), s * 1.46, .03, -.84 + i * .12) },
  slice(g) { const m = sliceMat(); m.userData.outlineParameters = { visible: false }; add(g, rod(1.42, 1.42, .04, 48), thin('#e8842a'), 0, .02, 0); add(g, new THREE.CircleGeometry(1.4, 48).rotateX(-PI / 2), m, 0, .045, 0) },
  blossom(g) {
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 - PI / 2; add(g, rod(.66, .66, .035, 32), thin('#f58fb0'), cos(a) * .76, .02, sin(a) * .76); add(g, rod(.58, .58, .035, 32), thin('#ffc4d6'), cos(a) * .76, .03, sin(a) * .76) }
    add(g, rod(.62, .62, .035, 32), thin('#ffc4d6'), 0, .034, 0); add(g, rod(.27, .27, .035, 24), thin('#ffd35c'), 0, .044, 0)
    for (let i = 0; i < 10; i++) add(g, rod(.045, .045, .03, 8), thin('#ffd35c'), cos(i * .628) * .45, .05, sin(i * .628) * .45)
  },
  window(g) {
    add(g, new THREE.CircleGeometry(.86, 40), flat('#a9e2f2'), 0, 0, .02); add(g, new THREE.CircleGeometry(.86, 40, PI * 1.12, PI * .76), flat('#8ed06d'), 0, 0, .03); add(g, new THREE.CircleGeometry(.5, 30, 0, PI), flat('#74bb58'), .3, -.32, .028)
    for (const [x, y, r] of [[-.3, .3, .15], [-.13, .36, .19], [.06, .3, .14]]) add(g, new THREE.CircleGeometry(r, 20), flat('#ffffff'), x, y, .04)
    add(g, new THREE.CircleGeometry(.13, 20), flat('#ffdc45'), .42, .42, .035)
    add(g, new THREE.TorusGeometry(.9, .12, 12, 44), WOOD, 0, 0, .06); for (const t of [0, PI / 2]) add(g, box(1.76, .07, .07), WOOD, 0, 0, .07).rotation.z = t
    add(g, box(1.5, .1, .34), PLANK, 0, -.94, .16); add(g, rod(.11, .08, .17, 12), '#c9694f', .38, -.8, .18); add(g, puff, LEAVES[2], .38, -.64, .18, [.16, .13, .13])
  },
  noren(g) {
    add(g, rod(.05, .05, 1.95, 10).rotateZ(PI / 2), DARKWOOD, 0, .8, .1)
    for (let i = 0; i < 3; i++) { add(g, slab((u, v) => [-.88 + i * .6 + u * .56, .78 - v * 1.4, .1 + .05 * sin(u * PI * 2 + i) + v * .05], 10, 10, .04, (u, v) => v > .9 ? '#2f5c8f' : '#3f78b5'), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide })) }
    add(g, new THREE.TorusGeometry(.3, .06, 8, 30), flat('#fff6e6'), 0, .1, .2); add(g, new THREE.CircleGeometry(.12, 20), flat('#fff6e6'), 0, .1, .2)
  },
  scroll(g) {
    for (const y of [.86, -.86]) { add(g, rod(.06, .06, .98, 10).rotateZ(PI / 2), DARKWOOD, 0, y, .05); for (const s of [-1, 1]) add(g, ball, '#ffcb5c', s * .5, y, .05, [.07, .08, .08]) }
    add(g, box(.84, 1.7, .03), '#d9a06a', 0, 0, .03); add(g, box(.7, 1.36, .03), '#fffaf0', 0, 0, .045)
    const ink2 = flat('#5a3a2c'); add(g, bead, ink2, .02, -.16, .065, [.24, .17, .01]); add(g, bead, ink2, -.17, .06, .066, [.15, .12, .01]); add(g, bead, ink2, -.1, .19, .066, [.035, .04, .01]); for (const x of [-.12, .16]) add(g, box(.07, .16, .01), ink2, x, -.32, .065)
    add(g, new THREE.CircleGeometry(.13, 20), flat('#ff8a3d'), .16, .42, .064); add(g, box(.12, .12, .01), flat('#d9483b'), .24, -.56, .065)
  },
  towels(g) {
    add(g, box(1.7, .16, .08), WOOD, 0, .62, .04)
    ;['#ffffff', '#ffb3c7', '#8fd9e3'].forEach((c, i) => { const x = -.56 + i * .56; add(g, bead, '#ffcb5c', x, .6, .14, [.045, .045, .06]); add(g, slab((u, v) => [x + (u - .5) * (.2 + .24 * min(1, v * 3)), .6 - v * 1.15, .12 + .04 * sin(u * 9)], 12, 10, .05, (u, v) => v > .74 && v < .84 ? '#ffa63d' : c), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide })) })
  },
  garland(g) {
    const at = x => .75 - .5 * (1 - (x / 1.9) ** 2)
    add(g, horn([-1.9, -1.2, -.6, 0, .6, 1.2, 1.9].map(x => [x, at(x), .14]), .022, .022, 40), '#7b4a32')
    ;[-1.45, -.72, 0, .72, 1.45].forEach((x, i) => paper(g, x, at(x) - .3, .2, .85, ['#ffe6a3', '#ff9d6b', '#ffb3c7', '#ff9d6b', '#ffe6a3'][i]))
    for (const s of [-1, 1]) add(g, bead, '#ffcb5c', s * 1.9, .75, .1, [.06, .06, .08])
  },
  medals(g) { // ukazuje medaile, které hráč opravdu má
    add(g, box(1.84, 1.5, .1), WOOD, 0, 0, .05); add(g, box(1.66, 1.32, .04), '#ffe3b0', 0, 0, .1)
    Object.keys(GAMES).forEach((id, j) => GAMES[id].medals.forEach((n, i) => {
      const got = save.games[id].best >= n, x = -.52 + i * .52, y = .2 - j * .62
      for (const s of [-1, 1]) add(g, box(.1, .3, .02), got ? ['#5b8fd0', '#ef6f5e'][j] : '#d9c194', x + s * .05, y + .2, .13).rotation.z = s * .3
      add(g, rod(.18, .18, .05, 24).rotateX(PI / 2), got ? ['#d99461', '#dfe5ea', '#ffd23f'][i] : '#e4cfa2', x, y - .06, .15)
      if (got) add(g, new THREE.CircleGeometry(.06, 5), flat('#fffdf5'), x, y - .06, .18)
    }))
  },
}
export function flowerAt(g, x, y, z, color) { for (let i = 0; i < 5; i++) add(g, bead, color, x + cos(i * 1.257) * .07, y, z + sin(i * 1.257) * .07, [.055, .025, .055]); add(g, bead, '#ffd35c', x, y + .02, z, [.04, .025, .04]) }

// Stěny a podlahy: čtverec 256 × 256, který se opakuje po dvou polích
export const PATTERNS = {
  clay(c) { c.fillStyle = '#ecd0a4'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.strokeStyle = any(['#dcb885', '#f8e6c4', '#cfa873']); c.lineWidth = 2 + rnd() * 2; const x = 12 + rnd() * 226, y = 12 + rnd() * 226, a = rnd() * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 11, y + sin(a) * 11); c.stroke() } },
  boards(c) { for (let i = 0; i < 4; i++) { c.fillStyle = ['#d7a56f', '#cc9862', '#dcad79', '#c8935d'][i]; c.fillRect(i * 64, 0, 64, 256); c.strokeStyle = '#b27d4c'; c.lineWidth = 2.5; for (const x of [18, 33, 48]) { c.beginPath(); for (let y = 0; y <= 256; y += 8) c.lineTo(i * 64 + x + 4 * sin(y / 256 * 2 * PI * (1 + i % 2) + x), y); c.stroke() } c.fillStyle = '#8d5b3b'; c.fillRect(i * 64 - 2, 0, 4, 256) } },
  yuzuwall(c) { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 256, 256); for (const [x, y, k] of [[64, 64, 0], [192, 192, 0], [192, 64, 1], [64, 192, 1]]) { if (k) { c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); continue } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); c.fillStyle = '#ffe88f'; c.beginPath(); c.arc(x - 10, y - 10, 9, 0, 7); c.fill(); c.fillStyle = '#6fae55'; c.beginPath(); c.ellipse(x + 14, y - 36, 18, 8, -.4, 0, 7); c.fill() } },
  waves(c) { for (let j = -1; j < 10; j++) for (let i = -1; i < 5; i++) for (const [r, f] of [[34, '#fff6e6'], [30, '#6fa9d6'], [21, '#fff6e6'], [17, '#8fc1e6'], [9, '#fff6e6']]) { c.fillStyle = f; c.beginPath(); c.arc(i * 64 + (j & 1) * 32 + 32, j * 32 + 32, r, 0, 7); c.fill() } },
  petals(c) { c.fillStyle = '#ffe9ee'; c.fillRect(0, 0, 256, 256); for (const [x, y, r] of [[60, 70, 24], [188, 190, 24], [190, 58, 14], [62, 196, 14]]) { c.fillStyle = r > 20 ? '#ffa9c3' : '#ffc6d7'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + cos(i * 1.257) * r * .72, y + sin(i * 1.257) * r * .72, r * .52, 0, 7); c.fill() } c.fillStyle = '#ffd35c'; c.beginPath(); c.arc(x, y, r * .28, 0, 7); c.fill() } },
  planks(c) { for (let j = 0; j < 4; j++) { for (const [x, w, k] of [[0, 128 + j % 2 * 64, 0], [128 + j % 2 * 64, 128 - j % 2 * 64, 1]]) { c.fillStyle = ['#d6a46e', '#cc985f', '#dfb07c', '#d09d67'][(j * 2 + k * 3) % 4]; c.fillRect(x, j * 64, w, 64) } c.strokeStyle = '#b98350'; c.lineWidth = 2; for (const y of [16, 30, 46]) { c.beginPath(); for (let x = 0; x <= 256; x += 8) c.lineTo(x, j * 64 + y + 3 * sin(x / 256 * 4 * PI + y + j)); c.stroke() } c.fillStyle = '#96643c'; c.fillRect(0, j * 64 - 2, 256, 4); c.fillRect(0, j * 64, 3, 64); c.fillRect(128 + j % 2 * 64, j * 64, 3, 64) } },
  tatami(c) { c.fillStyle = '#cfd79a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#bcc684'; c.lineWidth = 2; for (let y = 3; y < 256; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke() } for (const y of [0, 128]) { c.fillStyle = '#4f7f5a'; c.fillRect(0, y, 256, 9); c.fillRect(0, y + 119, 256, 9); c.fillStyle = '#e4c65c'; for (let x = 8; x < 256; x += 24) { c.fillRect(x, y + 3, 8, 3); c.fillRect(x, y + 122, 8, 3) } } c.fillStyle = '#8f9a5e'; c.fillRect(0, 0, 3, 256) },
  tiles(c) { c.fillStyle = '#f3dfc0'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#d98e68', '#cf8059', '#e09c78', '#d5875f'][(i * 3 + j * 5) % 4]; c.beginPath(); c.roundRect(i * 64 + 4, j * 64 + 4, 56, 56, 10); c.fill(); c.fillStyle = '#ffffff30'; c.beginPath(); c.roundRect(i * 64 + 10, j * 64 + 9, 30, 6, 3); c.fill() } },
  checker(c) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = (i + j) % 2; c.fillStyle = k ? '#ffcf5e' : '#fff3d6'; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = k ? '#f0b63c' : '#f3dfb4'; c.lineWidth = 3; c.strokeRect(i * 64 + 7, j * 64 + 7, 50, 50) } },
  moss(c) { c.fillStyle = '#86c45c'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { c.fillStyle = any(['#97d16b', '#78b551', '#8ecb62']); c.beginPath(); c.ellipse(30 + rnd() * 196, 30 + rnd() * 196, 12 + rnd() * 16, 8 + rnd() * 10, 0, 0, 7); c.fill() } for (let i = 0; i < 60; i++) { c.strokeStyle = any(['#b9e580', '#6aac4b']); c.lineWidth = 3; const x = 8 + rnd() * 240, y = 14 + rnd() * 230; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 10); c.stroke() } for (let i = 0; i < 9; i++) { c.fillStyle = any(['#ffffff', '#ffd84a', '#ffb3c7']); c.beginPath(); c.arc(12 + rnd() * 232, 12 + rnd() * 232, 4.5, 0, 7); c.fill() } },
}
