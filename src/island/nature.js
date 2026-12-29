// ── Porost a okolí ───────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now } from '../state.js'
import { sin, cos, abs, PI, noise, rnd, any } from '../core/math.js'
import { scene } from '../core/render.js'
import { flat, add, group, rod, bead, chip, thin } from '../core/shapes.js'
import { INK, PETALS } from '../core/colors.js'
import { blossoms, tree, bush, flower, boulder } from '../models/plants.js'
import { SEA, CASCADE, ridge, read } from './shape.js'
import { world } from './ground.js'
import { ticks, put, roomy, grassy, scatter } from './place.js'

export function buildNature() {
  scatter(46, (x, z) => z < ridge(x) - 1.2 && read('land', x, z) > 1.6 && abs(x - CASCADE.x) > 3.4, (x, z) => { // les na kopcích
    if (x > 3 && x < 8 && z > -13.6) return
    tree(x, z, .8 + rnd() * .45, any(x < -16 ? ['leaf', 'orange'] : x > 16 ? ['yuzu', 'leaf', 'orange'] : ['sakura', 'leaf', 'leaf']), true)
  }, [-42, 42, -19, -12.5])
  scatter(30, (x, z) => grassy(x, z, .7) && roomy(x, z, 1), (x, z) => bush(x, z, .65 + rnd() * .35), [-41, 42, -12, 10.5])
  scatter(20, (x, z) => { const d = read('land', x, z); return d > -1.2 && d < .3 && (x > -8 || x < -39) && z > -9 && roomy(x, z, .6) }, (x, z) => boulder(x, z, .28 + rnd() * .5))
  for (const [x, z, s] of [[-45.5, 7, 1.5], [-46.4, 6, 1], [46.4, 5, 1.6], [45.4, 6.2, .9], [16, 13.6, 1.3], [17.2, 14.2, .8], [-6, 14, 1.1]]) boulder(x, z, s, true, SEA - .25 * s)
  scatter(34, (x, z) => grassy(x, z, .25) && roomy(x, z, .35), (x, z, i) => { // záhonky divokých kytek
    const color = any(['#ffffff', '#ffd84a', '#ff9fbd', '#c5a6f5', '#ff8f6b']), kind = i % 3 ? 'daisy' : 'tulip'
    for (let j = 0; j < 6; j++) { const u = x + (rnd() - .5) * 1.7, w = z + (rnd() - .5) * 1.3; if (grassy(u, w, 0) && roomy(u, w, 0)) flower(u, w, color, kind) }
  })
  scatter(12, (x, z) => grassy(x, z, .2) && roomy(x, z, .2), (x, z) => { // houby
    const g = put(x, z, 0, .7 + rnd() * .5)
    for (const [a, b, s] of [[0, 0, 1], [.26, .1, .65]]) { add(g, rod(.06 * s, .08 * s, .26 * s, 8), '#fff2df', a, .13 * s, b); add(g, new THREE.SphereGeometry(1, 16, 8, 0, 2 * PI, 0, PI / 2), '#ee6352', a, .22 * s, b, [.2 * s, .17 * s, .2 * s]); for (let i = 0; i < 4; i++) add(g, chip, thin('#fff6e6'), a + cos(i * 1.6) * .1 * s, .345 * s, b + sin(i * 1.6) * .1 * s, [.035 * s, .035 * s, 1]).rotation.x = -1.1 }
  })

  // Tráva: trsy stébel, které se vlní ve větru
  const blades = [], tint = []
  for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .05 + i % 3 * .035, x = cos(a) * r, z = sin(a) * r, h = .2 + i * 7 % 5 * .035, lx = cos(a) * .1; blades.push(x - .03, 0, z, x + .03, 0, z, x + lx, h, z + .03); tint.push(.66, .84, .5, .66, .84, .5, 1.05, 1.05, .85) }
  const tuft = new THREE.BufferGeometry()
  tuft.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); tuft.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3))
  tuft.setAttribute('normal', new THREE.Float32BufferAttribute(blades.map((_, i) => i % 3 === 1 ? 1 : 0), 3))
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), spotsOfGrass = []
  mat.userData.outlineParameters = { visible: false }
  mat.onBeforeCompile = s => { s.uniforms.time = world.time; s.vertexShader = 'uniform float time;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gust = sin(time * 1.7 + instanceMatrix[3].x * .55 + instanceMatrix[3].z * .35) + .4 * sin(time * 4.1 + instanceMatrix[3].x * 2.); transformed.x += gust * position.y * .22;') }
  scatter(5200, (x, z) => read('land', x, z) > 1.35 && read('path', x, z) < -.12 && read('paved', x, z) < 0 && read('pool', x, z) < -.75 && read('sand', x, z) < -.7 && z > ridge(x) - 5 && noise(x * .45, z * .45) + rnd() * .4 > .52, (x, z) => spotsOfGrass.push([x, z]), [-41, 42, -16, 11])
  const lawn = new THREE.InstancedMesh(tuft, mat, spotsOfGrass.length), o = new THREE.Object3D(), c = new THREE.Color()
  spotsOfGrass.forEach(([x, z], i) => { o.position.set(x, read('height', x, z) - .01, z); o.rotation.y = rnd() * 6; o.scale.setScalar(.8 + rnd() * .75); o.updateMatrix(); lawn.setMatrixAt(i, o.matrix); lawn.setColorAt(i, c.set(any(['#a8dc6c', '#93cf60', '#b9e67e']))) })
  lawn.receiveShadow = true; lawn.frustumCulled = false
  scene.add(lawn)

  // Padající okvětní lístky a motýli
  const petals = blossoms.flatMap(b => Array.from({ length: 6 }, (_, i) => { const m = add(scene, chip, flat(any(PETALS), { side: THREE.DoubleSide }), 0, 0, 0, [.07, .1, 1]); m.castShadow = false; return [m, b, i / 6 + b[0] * .37] }))
  ticks.push(() => { for (const [m, [x, z, s], o] of petals) { const k = (now * .11 + o) % 1, a = o * 40; m.position.set(x + cos(a) * 1.5 * s + k * 1.6 + sin(now + a) * .3, 3.4 * s * (1 - k) + .05, z + sin(a) * 1.3 * s + .5); m.rotation.set(now * 1.3 + a, a, now + a) } })
  const flock = [[-7.5, 5.5, '#ffd84a'], [6, 7.2, '#ffffff'], [9.6, 1.2, '#8fb4f2'], [13, 3.2, '#ff9fbd'], [19, 8, '#ffd84a'], [37.5, 1, '#c5a6f5']].map(([x, z, color], i) => {
    const g = group(scene), wings = [-1, 1].map(s => { const w = group(g); for (const [a, b, r] of [[.13, .05, .13], [.1, -.08, .09]]) add(w, chip, flat(color, { side: THREE.DoubleSide }), s * a, 0, b, [r, r * .9, 1]).rotation.x = -PI / 2; return w })
    add(g, bead, flat(INK), 0, 0, 0, [.018, .018, .1])
    return { g, wings, x, z, i }
  })
  ticks.push(() => { for (const { g, wings, x, z, i } of flock) { const t = now * .5 + i * 9; g.position.set(x + sin(t) * 1.8, 1.3 + sin(t * 2.3) * .4, z + sin(t * 1.7) * 1.1); g.rotation.y = Math.atan2(cos(t) * 1.8, cos(t * 1.7) * 1.87); wings.forEach((w, s) => { w.rotation.z = (s ? 1 : -1) * (.3 + .8 * abs(sin(now * 11 + i))) }) } })
}
