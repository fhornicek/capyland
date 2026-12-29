// ── Řeka s mostem a alej ─────────────────────────────────────────────────────
import * as THREE from 'three'
import { now } from '../state.js'
import { sin, cos, abs, PI, min, max, sign, rnd } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, rock, textMat } from '../core/shapes.js'
import { WOOD, DARKWOOD, PLANK } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { spot } from '../ui/spots.js'
import { tree, boulder } from '../models/plants.js'
import { paper, fence, smoke, sliceMat } from '../models/things.js'
import { flowerAt } from '../models/furniture.js'
import { SEA, BRIDGE, CASCADE, RIVER, read, deck, floorAt } from './shape.js'
import { rgb, world, GLSL } from './ground.js'
import { solid, ticks, put, block, scatter } from './place.js'
import { goHome } from '../home/den.js'

export function buildRiver() {
  { // vodopád
    const top = 3.4, m = new THREE.ShaderMaterial({ uniforms: world, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vUv; ${GLSL}
        void main() {
          float n = noise(vec2(vUv.x * 9., vUv.y * 5. + time * 2.6)), e = abs(vUv.x - .5) * 2. + (noise(vec2(vUv.y * 7. + time * 2.6, 3.)) - .5) * .16;
          vec3 c = mix(${rgb('#7fd8e6')}, ${rgb('#b5eef2')}, smoothstep(.42, .5, n)); c = mix(c, vec3(1.), max(smoothstep(.66, .72, n), smoothstep(.8, .86, e)));
          c = mix(c, vec3(1.), smoothstep(.2, .05, vUv.y + n * .12));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` }), geo = new THREE.PlaneGeometry(2.3, 1, 12, 30), p = geo.attributes.position
    m.userData.outlineParameters = { visible: false }
    for (let i = 0; i < p.count; i++) { // nahoře teče rovně, pak přepadne přes hranu
      const t = .5 - p.getY(i), k = max(0, (t - .3) / .7)
      p.setXYZ(i, p.getX(i) * (1 + .25 * k), t < .3 ? top : top - k ** 1.35 * (top - SEA + .1), t < .3 ? -16.6 + t * 9 : -13.9 + sin(k * PI / 2) * 1.35)
    }
    geo.computeVertexNormals()
    add(scene, geo, m, CASCADE.x).castShadow = false
    smoke(10, CASCADE.x, SEA - .1, CASCADE.z + .75, { r: 1.3, rise: .8, size: .2, grow: .3, alpha: .75, speed: .5 })
    for (const s of [-1, 1]) for (const [x, y, z, r] of [[1.7, 3.1, -14.1, .75], [1.75, 2, -13.5, .7], [1.9, .8, -12.9, .75], [2.1, -.2, -12.2, .6]]) boulder(CASCADE.x + s * x, z, r, true, y - .2)
  }
  { // obloukový most
    const { x, z, half, wide } = BRIDGE, red = '#d9564b', g = put(x, z, 0, 1, 0), at = u => deck(x + u * half * .999, z)
    for (let i = 0; i < 17; i++) { const u = (i + .5) / 17 * 2 - 1, m = add(g, box(half * 2 / 17 - .04, .13, wide * 2), i % 2 ? PLANK : '#c8935d', u * half, at(u) - .06, 0); m.rotation.z = Math.atan2(at(min(1, u + .05)) - at(max(-1, u - .05)), .1 * half) }
    for (const s of [-1, 1]) {
      const rail = h => Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * half * 1.02, at(u) + h, s * (wide - .02)] })
      add(g, horn(rail(-.16), .13, .13, 26), '#b8443c'); add(g, horn(rail(.82), .085, .085, 26), red); add(g, horn(rail(.45), .045, .045, 26), red)
      for (let i = 0; i < 7; i++) { const u = i / 3 - 1; add(g, rod(.09, .1, 1.05, 10), red, u * half, at(u) + .4, s * (wide - .02)); add(g, ball, '#ffcb5c', u * half, at(u) + 1, s * (wide - .02), [.13, .15, .13]) }
      for (let i = 0; i <= 14; i++) solid.push({ x: x + (i / 7 - 1) * half, z: z + s * wide, r: .1 })
    }
  }
  const wet = (x, z) => x > -17 && x < -8 && read('land', x, z) < -.75 && abs(z - BRIDGE.z) > 2.4
  scatter(16, (x, z) => wet(x, z) && z < 7, (x, z, i) => { // lekníny
    const g = put(x, z, rnd() * 6, .8 + rnd() * .6, SEA + .03)
    add(g, new THREE.CylinderGeometry(.34, .32, .04, 20, 1, false, .3, 5.7), i % 2 ? '#5fb35a' : '#78c463')
    if (i % 3 === 0) for (let j = 0; j < 8; j++) { const p = add(g, bead, j % 2 ? '#ffd3e0' : '#ff9fbd', cos(j * .785) * .1, .12, sin(j * .785) * .1, [.05, .12, .05]); p.rotation.set(sin(j * .785) * .7, 0, -cos(j * .785) * .7) }
  }, [-16, -9, -10, 8])
  scatter(26, (x, z) => { const d = read('land', x, z); return d > -.45 && d < .35 && abs(z - BRIDGE.z) > 2.5 && x < -8 && x > -17 }, (x, z, i) => { // rákosí a kameny na břehu
    if (i % 2) return boulder(x, z, .25 + rnd() * .35, rnd() < .6)
    const g = put(x, z)
    for (let j = 0; j < 7; j++) { const h = .7 + rnd() * .7, a = rnd() * 6; add(g, cone, thin(j % 2 ? '#6fae4e' : '#8cc761'), cos(a) * .16, h / 2, sin(a) * .16, [.05, h, .05]).rotation.set(sin(a) * .15, 0, -cos(a) * .15); if (j % 3 === 0) add(g, bead, '#8a5a3c', cos(a) * .19, h * .95, sin(a) * .19, [.055, .17, .055]) }
  }, [-17, -8, -11, 9])
  const koi = [0, 1, 2, 3].map(i => { // kapři
    const g = group(scene), a = i % 2 ? '#fff4e6' : '#ff8a4a'
    add(g, ball, a, 0, 0, 0, [.19, .12, .46]); add(g, ball, i % 2 ? '#ff7f45' : '#fff4e6', 0, .045, .1, [.15, .09, .18]); add(g, bead, a, 0, 0, -.55, [.05, .12, .2])
    return bake(g)
  }), stream = new THREE.CatmullRomCurve3(RIVER), q = new THREE.Vector3()
  ticks.push(() => koi.forEach((k, i) => { const t = .12 + .6 * (.5 + .5 * sin(now * .05 * (1 + i * .13) + i * 1.9)), dir = sign(cos(now * .05 * (1 + i * .13) + i * 1.9)); stream.getPointAt(t, k.position); stream.getTangentAt(t, q); k.position.x += sin(now * .4 + i * 2) * .5; k.position.y = SEA - .04; k.rotation.y = Math.atan2(q.x * dir, q.z * dir) + sin(now * 5 + i) * .15 }))

  // Sakurová alej a brána na tržiště
  for (const [x, z, s] of [[11.6, 4, .95], [14.6, 6.4, 1], [15.1, -10.2, 1.05], [17.2, -8, .9]]) tree(x, z, s, 'sakura')
  const turn = .72, g = put(15.6, -.55, turn, 1.12, .05), red = '#de5a4c'
  for (const x of [-2, 2]) { add(g, rod(.19, .24, 4.2, 14), red, x, 2, 0); add(g, rod(.3, .33, .5, 14), '#5b5560', x, .15, 0); block(15.6 + x * 1.12 * cos(turn), -.55 - x * 1.12 * sin(turn), .32) }
  add(g, slab((u, v) => { const q = 2 * u - 1; return [q * 3, .32 * abs(q) ** 2.4, (v - .5) * .62] }, 26, 3, .3), red, 0, 4.35, 0)
  add(g, slab((u, v) => { const q = 2 * u - 1; return [q * 3.2, .36 * abs(q) ** 2.4, (v - .5) * .85] }, 26, 3, .13), '#4b4753', 0, 4.5, 0)
  add(g, box(4.9, .26, .28), red, 0, 3.35, 0); add(g, box(.5, .7, .2), '#ffcb5c', 0, 3.75, 0)
  add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.8, 3.1], [-.9, 2.78], [0, 3], [.9, 2.78], [1.8, 3.1]].map(([a, b]) => new THREE.Vector3(a, b, .1))), 40, .07, 8), '#f0dca8')
  for (const x of [-.9, 0, .9]) { const k = group(g, x, x ? 2.55 : 2.8, .1); for (const y of [0, -.15]) add(k, box(.16, .13, .03), '#fffdf5', y ? .05 : 0, y, 0) }
  fence([10.9, 2.3], [14.2, 1.7])
  buildBurrow(12.6, -7)
}
function buildBurrow(x, z) { // hráčova nora: travnatý kopeček s dveřmi jako plátek mandarinky, vede do Domova
  const g = put(x, z), h = (a, b) => 2.75 * max(0, 1 - (a * a + b * b)) ** .5
  add(g, slab((u, v) => { const a = u * 2 * PI, r = (1 - v) * (1 + .04 * sin(a * 5)); return [cos(a) * r * 2.7, h(cos(a) * r, sin(a) * r) + .05 * sin(a * 7) * v * (1 - v) - .1, sin(a) * r * 2.1] }, 60, 16, .02, (u, v) => (sin(u * 41) + cos(v * 17 + u * 19)) > .5 ? '#93d063' : '#7cc057'), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }))
  const f = group(g, 0, 1.25, 2.05); f.rotation.x = -.08
  add(f, rod(1.42, 1.5, 1.3, 40).rotateX(PI / 2), '#c48e60', 0, 0, -.45); add(f, new THREE.TorusGeometry(1.2, .15, 12, 44), WOOD, 0, 0, .22)
  add(f, new THREE.CircleGeometry(1.14, 44), sliceMat(), 0, 0, .22); add(f, ball, '#ffcb5c', .74, -.05, .3, [.1, .1, .1])
  for (let i = 0; i < 13; i++) { const a = -.35 + i / 12 * (PI + .7), s = .23 + i % 3 * .04; add(f, rock, ['#b9b5ae', '#a7a5a3', '#c6beb2'][i % 3], cos(a) * 1.5, sin(a) * 1.5, .16, [s, s * .85, s]) }
  add(f, box(1.9, .55, .12), WOOD, 0, 1.78, .3); add(f, new THREE.PlaneGeometry(1.74, .42), textMat('DOMOV', '#fff6e6', 256, 62, 48), 0, 1.78, .37)
  for (const s of [-1, 1]) paper(g, s * 1.78, 1.35, 2.05, .8, '#ff9d6b')
  add(g, box(1.9, .16, .7), '#c0b9ad', 0, .06, 2.7)
  add(g, rod(.3, .36, 1, 14), '#b9b5ae', -1.15, 2.6, -.6); add(g, new THREE.TorusGeometry(.32, .08, 8, 20).rotateX(PI / 2), '#a5a29d', -1.15, 3.1, -.6)
  smoke(5, x - 1.15, floorAt(x, z) + 3.2, z - .6, { r: .08, rise: 2.2, size: .2, grow: .45, alpha: .55, speed: .13 })
  for (const [a, b, c] of [[1.5, .55, '#ffffff'], [1.2, .1, '#ffd84a'], [-1.75, .5, '#ff9fbd'], [.5, -.3, '#ffffff'], [1.9, .1, '#ff9fbd'], [-.4, .1, '#ffd84a']]) flowerAt(g, a, h(a / 2.7, b / 2.1) - .04, b, c)
  { const p = group(g, 2.5, 0, 2.3) // schránka na dopisy
    add(p, rod(.06, .08, 1.1, 8), DARKWOOD, 0, .5, 0); add(p, box(.5, .4, .6), '#ef6f5e', 0, 1.2, 0); add(p, rod(.25, .25, .6, 20).rotateX(PI / 2), '#ef6f5e', 0, 1.4, 0); add(p, box(.3, .05, .02), flat('#4b2318'), 0, 1.36, .31); add(p, box(.05, .3, .16), '#ffcb5c', .29, 1.5, .1)
    block(x + 2.5, z + 2.3, .3) }
  block(x, z - .2, 2.1); solid.push({ x: x - 1.5, z: z + .7, r: 1.2 }, { x: x + 1.5, z: z + .7, r: 1.2 })
  spot('Domů', x, z + 3, [x, 4.2, z + 2], { run: goHome })
}
