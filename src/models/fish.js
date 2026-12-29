// ── Úlovky ───────────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { sin, cos, abs, PI, lerp } from '../core/math.js'
import { toon, flat, add, ball, cone, box, rod, bead, thin, horn, sphere } from '../core/shapes.js'
import { INK } from '../core/colors.js'

// Ryba leží podél osy x hlavou k +x, střed má v nule. Kreslí se do skupiny g, slije a vyfotí se sama.
// Oko a tvář jsou jen na bližší straně: druhá není nikdy vidět a na kartičce by vykukovala zpoza hlavy.
const peepers = (g, x, y, z, s = 1) => { add(g, ball, '#fffdf5', x, y, z, [.1 * s, .105 * s, .05 * s]); add(g, ball, flat(INK), x + .015 * s, y, z + .03 * s, [.066 * s, .076 * s, .035 * s]); add(g, bead, flat('#ffffff'), x + .035 * s, y + .032 * s, z + .06 * s, [.024 * s, .028 * s, .01 * s]) }
const blush = (g, x, y, z, s = 1) => add(g, bead, flat('#ff9b8e'), x, y, z, [.055 * s, .032 * s, .012])
const tail = (g, c, x, s = 1) => { for (const k of [-1, 1]) add(g, cone, c, x - .13 * s, k * .11 * s, 0, [.14 * s, .36 * s, .045 * s]).rotation.z = -PI / 2 - k * .75 }
const ring = (g, c, x, [l, h, w], thick = .045) => { const r = (1 - (x / l) ** 2) ** .5; add(g, ball, c, x, 0, 0, [thick, h * r * 1.05, w * r * 1.07]) } // proužek kolem těla
function finny(g, skin, fins, [l, h, w], belly = '#fff6e6') { // obyčejná ryba
  add(g, ball, skin, 0, 0, 0, [l, h, w]); add(g, ball, belly, .02, -h * .28, 0, [l * .87, h * .75, w * .97])
  tail(g, fins, -l * .88, h * 2.7)
  add(g, ball, fins, -.05, h * .9, 0, [l * .42, h * .42, .035]).rotation.z = .16
  add(g, ball, fins, -l * .28, -h * .95, 0, [l * .2, h * .34, .03]).rotation.z = -.4
  for (const k of [-1, 1]) add(g, ball, fins, .02, -h * .28, k * w * 1.03, [.14, .075, .03]).rotation.set(0, k * .35, .5)
  peepers(g, l * .6, h * .2, w * .76, h * 3.4); blush(g, l * .55, -h * .24, w * .86, h * 3)
  add(g, ball, flat(INK), l * .97, -h * .14, 0, [.02, .022, w * .22])
}
export const FISH_LOOK = {
  perch(g) { const s = [.5, .27, .17]; finny(g, '#a5c95a', '#ff8a4a', s, '#f7efb4'); for (const x of [-.27, -.09, .09]) ring(g, '#5f8f3f', x, [s[0], s[1], s[2]], .035); add(g, ball, '#f7efb4', .02, -.13, 0, [.42, .165, .176]) },
  crucian(g) { finny(g, '#f0bd4c', '#e08a35', [.46, .33, .19], '#fbe6a6'); for (const [x, y] of [[-.2, .1], [-.05, .15], [-.12, -.02], [.05, .03], [-.26, -.04]]) for (const k of [-1, 1]) add(g, bead, thin('#fbd987'), x, y, k * .178, [.045, .035, .02]) },
  tadpole(g) {
    const skin = '#6b7896'
    add(g, ball, skin, .12, 0, 0, [.34, .3, .29]); add(g, ball, '#dfe6f0', .16, -.09, 0, [.28, .21, .27])
    add(g, horn([[-.15, 0, 0], [-.42, .06, 0], [-.68, -.05, 0], [-.88, .07, 0]], .17, .025, 14), skin); add(g, ball, '#8d99b5', -.55, .02, 0, [.3, .15, .025])
    for (const k of [-1, 1]) add(g, ball, skin, -.06, -.26, k * .17, [.07, .1, .06])
    peepers(g, .28, .07, .22, 1.35); blush(g, .33, -.07, .225, 1.1); add(g, horn([[.44, -.05, -.07], [.465, -.075, 0], [.44, -.05, .07]], .012, .012, 6), flat(INK))
  },
  koi(g) {
    finny(g, '#fff4e6', '#ffb48a', [.6, .24, .19])
    for (const [x, y, a, b] of [[.33, .14, .17, .11], [-.02, .14, .2, .12], [-.36, .07, .13, .12]]) add(g, ball, '#ff7a3d', x, y, 0, [a, b, .178])
    for (const k of [-1, 1]) add(g, horn([[.55, -.05, k * .06], [.64, -.12, k * .1], [.62, -.2, k * .13]], .014, .006, 6), '#ff9d6e')
  },
  catfish(g) {
    const skin = '#7f8fa8'
    add(g, ball, skin, -.12, 0, 0, [.58, .2, .17]); add(g, ball, skin, .27, -.01, 0, [.32, .24, .27]); add(g, ball, '#e9edf0', .25, -.1, 0, [.3, .16, .25]); add(g, ball, '#e9edf0', -.1, -.08, 0, [.45, .13, .15])
    tail(g, '#66748f', -.62, .55); add(g, ball, '#66748f', -.08, .2, 0, [.12, .13, .03]).rotation.z = .4
    for (const k of [-1, 1]) { add(g, horn([[.5, .02, k * .13], [.62, .14, k * .24], [.56, .1, k * .42], [.62, .18, k * .52]], .022, .008, 10), '#66748f'); add(g, horn([[.52, -.1, k * .08], [.62, -.2, k * .1], [.58, -.3, k * .14]], .016, .007, 8), '#66748f'); add(g, ball, '#66748f', .05, -.15, k * .24, [.13, .05, .07]) }
    peepers(g, .4, .09, .225, .85); blush(g, .42, -.05, .24); add(g, horn([[.54, -.05, -.13], [.6, -.08, 0], [.54, -.05, .13]], .013, .013, 8), flat(INK))
  },
  axolotl(g) {
    const skin = '#ffb9cb', gill = '#f2698f'
    add(g, ball, skin, -.08, -.03, 0, [.4, .16, .16]); add(g, horn([[-.35, -.02, 0], [-.62, .04, 0], [-.85, -.02, 0]], .12, .03, 10), skin); add(g, ball, '#ffd3de', -.62, .07, 0, [.32, .13, .025])
    add(g, ball, skin, .32, .03, 0, [.24, .21, .27])
    for (const k of [-1, 1]) {
      for (const [a, y] of [[.95, .15], [1.45, .05], [2, -.05]]) { const x = .2 - .1 * sin(a), h = .3; add(g, horn([[.2, y, k * .22], [x - .04, y + h * .5 * cos(a - .9), k * .38], [x - .14, y + h * cos(a - .6), k * .46]], .035, .02, 6), gill); for (const t of [.45, .8]) add(g, ball, gill, .2 - .16 * t - .02, y + h * t * cos(a - .7), k * (.22 + .24 * t), [.045, .055, .05]) }
      for (const x of [.12, -.3]) add(g, horn([[x, -.1, k * .12], [x + .05, -.19, k * .2], [x + .1, -.23, k * .2]], .045, .035, 5), skin)
      add(g, ball, flat(INK), .45, .06, k * .19, [.035, .045, .035]); add(g, bead, flat('#ffffff'), .475, .08, k * .205, [.014, .016, .012])
    }
    blush(g, .45, -.02, .215, .9); add(g, horn([[.52, .0, -.1], [.555, -.03, 0], [.52, .0, .1]], .012, .012, 8), flat(INK))
  },
  eel(g) {
    const way = [[-.8, .1, 0], [-.55, -.1, 0], [-.25, .1, 0], [.05, -.08, 0], [.32, .05, 0], [.55, .04, 0]], c = new THREE.CatmullRomCurve3(way.map(p => new THREE.Vector3(...p)))
    add(g, horn(way, .05, .15, 40), '#4d64a8'); add(g, ball, '#4d64a8', .58, .04, 0, [.2, .16, .16]); add(g, ball, '#a9c4ea', .6, -.03, 0, [.17, .1, .145])
    for (let i = 1; i < 8; i++) { const p = c.getPointAt(i / 8.6), r = lerp(.05, .15, i / 8.6); for (const k of [-1, 1]) add(g, bead, flat('#8ff7e2'), p.x, p.y + .01, k * r * .97, [r * .42, r * .42, .012]) }
    for (const t of [.25, .45, .65]) { const p = c.getPointAt(t); add(g, ball, '#7f97d6', p.x, p.y + lerp(.05, .15, t), 0, [.12, .05, .02]) }
    peepers(g, .66, .09, .125, .75); blush(g, .67, -.01, .145, .8); add(g, horn([[.74, -.01, -.08], [.775, -.03, 0], [.74, -.01, .08]], .011, .011, 6), flat(INK))
  },
  sardine(g) { finny(g, '#6aa9dc', '#4f86c0', [.52, .18, .13], '#eef4f7'); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) add(g, bead, thin('#3f6fa8'), .12 - i * .13, .045, k * .127, [.028, .028, .012]) },
  clown(g) { const s = [.46, .28, .19]; finny(g, '#ff8a35', '#ffab4a', s, '#ff9d4d'); for (const [x, t] of [[.16, .06], [-.12, .06], [-.36, .04]]) { ring(g, flat(INK), x, s, t + .018); ring(g, '#fffdf5', x, [s[0], s[1] * 1.02, s[2] * 1.03], t) } },
  shrimp(g) {
    const skin = '#ff9d84', deep = '#f0745f'
    for (let i = 0; i < 7; i++) { const a = .5 + i * .42, r = .3 - i * .004, s = 1 - i * .1; add(g, ball, i % 2 ? deep : skin, .02 + cos(a) * r, -.1 + sin(a) * r, 0, [.15 * s, .17 * s, .15 * s]) }
    for (const k of [-1, 0, 1]) add(g, ball, deep, -.33 - abs(k) * .02, -.32, k * .09, [.05, .13, .05]).rotation.set(k * .4, 0, -.3)
    add(g, ball, skin, .36, .07, 0, [.2, .15, .15]); add(g, cone, deep, .56, .13, 0, [.03, .18, .03]).rotation.z = -1.3
    for (const k of [-1, 1]) { add(g, horn([[.5, .08, k * .06], [.72, .3, k * .12], [.62, .52, k * .2]], .013, .006, 10), deep); for (let i = 0; i < 3; i++) add(g, horn([[.3 - i * .11, -.02, k * .08], [.33 - i * .11, -.15, k * .13], [.28 - i * .11, -.24, k * .13]], .02, .01, 5), deep) }
    peepers(g, .44, .13, .125, .8); blush(g, .44, .02, .14, .8)
  },
  puffer(g) {
    add(g, ball, '#f7c948', 0, 0, 0, [.42, .39, .38]); add(g, ball, '#fff6e6', .02, -.09, 0, [.4, .31, .37])
    for (const p of sphere(34)) if (p.x < .62 && p.y > -.75) { const m = add(g, cone, p.y > -.1 ? '#e59a2c' : '#f0dcb8', p.x * .44, p.y * .41, p.z * .4, [.035, .13, .035]); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p) }
    tail(g, '#e59a2c', -.38, .5); for (const k of [-1, 1]) add(g, ball, '#e59a2c', -.03, -.02, k * .42, [.1, .12, .035]).rotation.y = k * .5
    peepers(g, .27, .11, .275, 1.25); blush(g, .32, -.06, .245, 1.2); add(g, new THREE.TorusGeometry(.045, .02, 8, 16).rotateY(PI / 2), '#e07a5a', .415, -.06, 0)
  },
  octopus(g) {
    const skin = '#c58be0', deep = '#a869c9'
    add(g, ball, skin, 0, .16, 0, [.33, .35, .32])
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2, x = cos(a), z = sin(a); add(g, horn([[x * .16, -.08, z * .16], [x * .33, -.24, z * .33], [x * .46, -.33, z * .46], [x * .52, -.22, z * .52]], .085, .035, 9), i % 2 ? skin : '#b87ad6'); add(g, bead, thin('#f5d9ff'), x * .4, -.33, z * .4, [.03, .02, .03]) }
    for (const [x, y, z] of [[-.15, .43, .1], [.02, .49, -.08], [.12, .43, .13]]) add(g, bead, thin(deep), x, y, z, [.05, .025, .05])
    for (const s of [-1, 1]) { add(g, ball, '#fffdf5', s * .13 + .06, .16, .285, [.085, .095, .05]); add(g, ball, flat(INK), s * .13 + .065, .16, .32, [.055, .068, .03]); add(g, bead, flat('#ffffff'), s * .13 + .085, .19, .347, [.02, .024, .01]); add(g, bead, flat('#ff9b8e'), s * .22 + .06, .06, .275, [.045, .027, .015]) }
    add(g, new THREE.TorusGeometry(.035, .015, 8, 14), flat(INK), .065, .045, .315)
  },
  seahorse(g) {
    const skin = '#ffc24d', deep = '#f09335'
    add(g, horn([[.05, .4, 0], [-.1, .22, 0], [.02, -.02, 0], [-.04, -.27, 0], [-.2, -.42, 0], [-.3, -.3, 0], [-.21, -.24, 0]], .13, .035, 34), skin); add(g, ball, skin, .02, .02, 0, [.18, .24, .15])
    for (let i = 0; i < 5; i++) add(g, ball, '#fff0c4', .115 - abs(i - 1.5) * .02, .16 - i * .085, 0, [.075, .032, .11])
    add(g, ball, skin, .1, .43, 0, [.17, .15, .14]); add(g, horn([[.2, .4, 0], [.33, .36, 0], [.42, .36, 0]], .065, .05, 8), skin); add(g, ball, deep, .43, .36, 0, [.03, .055, .055])
    for (let i = 0; i < 4; i++) add(g, cone, deep, .16 - i * .09, .6 - i * i * .02, 0, [.035, .13, .035]).rotation.z = -.2 + i * .3
    for (let i = 0; i < 4; i++) add(g, ball, deep, -.17 - (i % 3 ? .01 : -.02), .13 - i * .07, 0, [.1 - i * .012, .035, .02]).rotation.z = -.3 + i * .15
    peepers(g, .16, .46, .115, .85); blush(g, .2, .37, .11, .8)
  },
  jelly(g) {
    const skin = toon('#b9a4f5', { emissive: '#6b4fd0', emissiveIntensity: .25 })
    add(g, new THREE.SphereGeometry(1, 30, 14, 0, 2 * PI, 0, PI / 2), skin, 0, .02, 0, [.4, .4, .4]); add(g, ball, '#d9ccff', 0, .02, 0, [.39, .07, .39])
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; add(g, ball, skin, cos(a) * .36, .01, sin(a) * .36, [.085, .07, .085]) }
    for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3, x = cos(a) * .2, z = sin(a) * .2, w = i % 2 ? .07 : -.07; add(g, horn([[x, 0, z], [x + w, -.18, z], [x - w, -.36, z], [x + w * .6, -.55 - i % 3 * .05, z]], .045, .015, 14), i % 2 ? '#e7a7f0' : '#cdbdfb') }
    for (const p of sphere(26)) if (p.y > .35 && p.z < .75) add(g, bead, flat('#9ffbe9'), p.x * .395, p.y * .395 + .02, p.z * .395, [.03, .03, .03])
    for (const s of [-1, 1]) { add(g, ball, flat(INK), s * .13, .13, .365, [.04, .055, .03]); add(g, bead, flat('#ffffff'), s * .13 + .012, .155, .39, [.015, .018, .01]); add(g, bead, flat('#ff9bc4'), s * .21, .07, .34, [.045, .026, .015]) }
    add(g, horn([[-.05, .085, .385], [0, .06, .392], [.05, .085, .385]], .011, .011, 8), flat(INK))
  },
  boot(g) {
    const rubber = '#5fae62'
    add(g, rod(.2, .18, .58, 24), rubber, -.12, .16, 0); add(g, ball, rubber, -.08, -.18, 0, [.24, .19, .19]); add(g, ball, rubber, .16, -.22, 0, [.26, .16, .185])
    add(g, new THREE.TorusGeometry(.2, .035, 8, 24).rotateX(PI / 2), '#fff6e6', -.12, .45, 0); add(g, rod(.18, .18, .02, 20), '#355f3c', -.12, .45, 0)
    add(g, ball, '#fff6e6', .06, -.36, 0, [.38, .05, .2]); add(g, box(.03, .22, .1), '#fff6e6', -.325, .28, 0)
    add(g, horn([[.0, .46, .12], [.12, .5, .18], [.16, .3, .22], [.11, .12, .2]], .035, .015, 12), '#3f8f5a'); add(g, ball, '#3f8f5a', .13, .16, .215, [.06, .09, .02])
    for (const [x, y] of [[-.02, .02], [-.2, -.02], [-.1, .24]]) add(g, bead, flat('#a6e6f0'), x, y, .19, [.022, .035, .012])
  },
  mikan(g) {
    const peel = '#ff9a2e', leaf = '#5fb04f'
    add(g, ball, peel, 0, 0, 0, [.42, .37, .34]); add(g, ball, '#ffc46b', .03, -.12, 0, [.35, .24, .315])
    for (const [x, y] of [[-.2, .14], [-.06, .24], [-.13, .02], [.06, .1], [-.27, -.02]]) for (const k of [-1, 1]) add(g, bead, thin('#ffc061'), x, y, k * .34 * (1 - (x / .42) ** 2 - (y / .37) ** 2) ** .5, [.022, .022, .012])
    add(g, rod(.02, .03, .1, 6), '#7b4a32', -.03, .4, 0); add(g, ball, leaf, .1, .45, 0, [.16, .035, .08]).rotation.z = .35; add(g, ball, leaf, -.15, .44, .02, [.13, .03, .07]).rotation.z = -.4
    for (const k of [-1, 1]) { add(g, ball, leaf, -.5, k * .13, 0, [.19, .095, .03]).rotation.z = -k * .65; add(g, ball, leaf, -.02, -.08, k * .36, [.14, .075, .03]).rotation.set(0, k * .4, .5) }
    peepers(g, .25, .08, .255, 1.15); blush(g, .3, -.08, .235, 1.1); add(g, horn([[.4, -.06, -.06], [.425, -.085, 0], [.4, -.06, .06]], .012, .012, 6), flat(INK))
    for (const [x, y, s] of [[.42, .36, 1], [-.42, .33, .7], [.5, -.24, .6]]) for (const t of [0, PI / 2]) add(g, ball, flat('#fff0a0'), x, y, .1, [.075 * s, .016 * s, .016 * s]).rotation.z = t
  },
}
