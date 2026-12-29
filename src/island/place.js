// ── Stavění na ostrově ───────────────────────────────────────────────────────
import * as THREE from 'three'
import { hypot, floor, lerp, rnd } from '../core/math.js'
import { scene } from '../core/render.js'
import { group } from '../core/shapes.js'
import { bake } from '../core/bake.js'
import { read, floorAt } from './shape.js'

export const solid = [], ticks = [], shades = [] // překážky, co se hýbe, měkké stíny na zemi

export const chunks = new Map() // nehybné kulisy po pásech ostrova, na konci se slijí
let into = null // kam staví put(), když se zrovna skládá model()
export function put(x, z, turn = 0, s = 1, y = into ? 0 : floorAt(x, z)) {
  const key = floor(x / 14)
  if (!into && !chunks.has(key)) chunks.set(key, group(scene))
  const g = group(into ?? chunks.get(key), x, y, z)
  g.rotation.y = turn
  g.scale.setScalar(s)
  return g
}
export const block = (x, z, r, shade = 1) => { solid.push({ x, z, r }); if (shade) shades.push({ x, z, r: r * 1.25, k: shade }) }
export function model(build) { // věci z ostrova (strom, keř, lucerna…) jako samostatný model pro minihry, klonuje se
  const g = into = new THREE.Group(), n = solid.length
  build(g)
  into = null
  solid.length = n // překážky patří jen na ostrov
  return bake(g)
}
export const roomy = (x, z, r = .4) => !solid.some(o => hypot(x - o.x, z - o.z) < o.r + r)
export const grassy = (x, z, m = .5) => read('land', x, z) > 1.5 + m && read('path', x, z) < -m && read('paved', x, z) < -m && read('pool', x, z) < -1 - m && read('sand', x, z) < -m
export const sandy = (x, z, m = .5) => read('land', x, z) > .8 + m && read('sand', x, z) > m
export function scatter(n, ok, fn, [x0, x1, z0, z1] = [-41, 42, -11.5, 11]) {
  for (let i = 0, tries = 0; i < n && tries < n * 40; tries++) {
    const x = lerp(x0, x1, rnd()), z = lerp(z0, z1, rnd())
    if (ok(x, z)) fn(x, z, i++)
  }
}
