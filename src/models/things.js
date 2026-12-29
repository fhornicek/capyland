// ── Věci ─────────────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now } from '../state.js'
import { sin, cos, abs, PI, hypot, max, floor, lerp, rnd } from '../core/math.js'
import { scene } from '../core/render.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, rock } from '../core/shapes.js'
import { INK, WOOD, DARKWOOD, PLANK, YUZU, ORANGE, LEAF, GLOW } from '../core/colors.js'
import { solid, ticks, shades, put, block } from '../island/place.js'

export function lantern(x, z) {
  const g = put(x, z)
  add(g, rod(.16, .2, .18, 8), '#a7a5a3', 0, .08, 0)
  add(g, rod(.07, .09, 1.9, 8), DARKWOOD, 0, 1, 0)
  add(g, box(.7, .08, .1), DARKWOOD, .2, 1.95, 0)
  paper(g, .45, 1.6, 0, .85, '#fff1c9')
  add(g, cone, '#5f7f8c', 0, 2.08, 0, [.2, .2, .2])
  block(x, z, .28, .9)
}
export function paper(g, x, y, z, s, color) { // papírový lampion
  const k = group(g, x, y, z); k.scale.setScalar(s)
  add(k, ball, toon(color, { emissive: color, emissiveIntensity: .35 }), 0, 0, 0, [.26, .3, .26])
  for (const h of [-.15, 0, .15]) add(k, new THREE.TorusGeometry((1 - (h / .3) ** 2) ** .5 * .262, .012, 5, 20).rotateX(PI / 2), thin('#d98a4e'), 0, h, 0)
  for (const h of [-.29, .29]) add(k, rod(.12, .12, .07, 10), DARKWOOD, 0, h, 0)
  add(k, rod(.012, .012, .22, 4), thin('#d94f45'), 0, -.42, 0)
}
export function stoneLantern(x, z, s = 1) {
  const g = put(x, z, .2, s), a = '#b9b5ae', b = '#a5a29d'
  for (const [w, h, y, c] of [[.62, .16, .08, b], [.26, .7, .5, a], [.56, .13, .9, b], [.4, .34, 1.13, a]]) add(g, box(w, h, w), c, 0, y, 0)
  for (const t of [0, PI / 2]) { const f = group(g, 0, 1.13, 0); f.rotation.y = t; add(f, box(.2, .2, .42), GLOW) }
  add(g, rod(.12, .56, .26, 4).rotateY(PI / 4), b, 0, 1.43, 0)
  add(g, ball, a, 0, 1.62, 0, [.1, .12, .1])
  add(g, rock, thin('#8db267'), -.12, 1.5, .08, [.24, .07, .2])
  block(x, z, .42 * s)
}
export function crate(x, z, fruit = YUZU, turn = rnd() - .5, y) {
  const g = put(x, z, turn, 1, y)
  add(g, box(1.16, .56, .86), '#a66b41', 0, .34, 0)
  for (const h of [.16, .36, .56]) for (const s of [-1, 1]) { add(g, box(1.26, .14, .07), PLANK, 0, h, s * .45); add(g, box(.07, .14, .9), PLANK, s * .6, h, 0) }
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, box(.1, .66, .1), WOOD, a * .58, .35, b * .44)
  for (let i = 0; i < 14; i++) { const top = i > 9, a = top ? (i - 10) % 2 * .4 - .2 : i % 4 * .3 - .44 + (i > 7 ? .25 : 0), b = top ? floor((i - 10) / 2) * .3 - .15 : floor(i / 4) * .3 - .28; add(g, ball, fruit, a, top ? .86 : .66, b, [.18, .165, .18]); if (i % 3 === 0) add(g, bead, LEAF, a + .05, top ? 1.02 : .82, b, [.09, .025, .05]) }
  if (y === undefined) block(x, z, .72)
}
export function barrel(x, z, fill = '#8fd9e3') {
  const g = put(x, z)
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; add(g, box(.23, .86, .08), i % 2 ? WOOD : '#c98a57', sin(a) * .38, .43, cos(a) * .38).rotation.y = a }
  for (const y of [.18, .68]) add(g, new THREE.TorusGeometry(.43, .035, 6, 24).rotateX(PI / 2), '#8b8f98', 0, y, 0)
  add(g, rod(.37, .37, .05, 20), fill, 0, .78, 0)
  block(x, z, .48)
}
export function bucket(g, x, y, z, s = 1) {
  const k = group(g, x, y, z); k.scale.setScalar(s)
  add(k, rod(.24, .2, .28, 14), '#dba873', 0, .14, 0); add(k, rod(.2, .2, .02, 14), '#a66b41', 0, .28, 0)
  for (const h of [.07, .21]) add(k, new THREE.TorusGeometry(.225, .018, 5, 18).rotateX(PI / 2), '#a66b41', 0, h, 0)
}
export function fence(...points) {
  points.slice(1).forEach(([x1, z1], i) => {
    const [x0, z0] = points[i], len = hypot(x1 - x0, z1 - z0), n = max(1, Math.round(len / 1.1)), turn = -Math.atan2(z1 - z0, x1 - x0)
    for (let j = 0; j <= n; j++) {
      const x = lerp(x0, x1, j / n), z = lerp(z0, z1, j / n), g = put(x, z, turn)
      add(g, rod(.085, .1, .8, 8), WOOD, 0, .38, 0); add(g, ball, PLANK, 0, .8, 0, [.11, .08, .11])
      if (j < n) for (const y of [.32, .6]) add(g, box(len / n, .1, .07), PLANK, len / n / 2, y, 0)
      solid.push({ x, z, r: .15 }, { x: lerp(x0, x1, (j + .5) / n), z: lerp(z0, z1, (j + .5) / n), r: .15 })
    }
  })
}
export function garland(...points) { // lampiony na provázku mezi body [x, y, z]
  const line = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), n = Math.round(line.getLength() / 1.05), g = put(points[0][0], points[0][2], 0, 1, 0), o = g.position
  add(g, new THREE.TubeGeometry(line, 50, .022, 5), flat('#4b2318')).position.set(-o.x, 0, -o.z)
  for (let i = 1; i < n; i++) { const p = line.getPointAt(i / n); paper(g, p.x - o.x, p.y - .3, p.z - o.z, .72, ['#ffe6a3', '#ffb36b', '#ffc4d3', '#fff6e0'][i % 4]) }
}
export function duck(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z), yellow = toon('#ffd84a'), beak = toon('#ff8a2a')
  g.scale.setScalar(s)
  add(g, ball, yellow, 0, .27, 0, [.31, .25, .37])
  add(g, cone, yellow, 0, .4, -.36, [.13, .24, .1]).rotation.x = -.8
  add(g, ball, yellow, 0, .64, .17, [.23, .22, .22])
  add(g, ball, beak, 0, .6, .41, [.12, .05, .12])
  for (const i of [-1, 1]) {
    add(g, ball, yellow, i * .29, .3, -.03, [.07, .14, .22])
    add(g, ball, flat(INK), i * .1, .7, .355, [.032, .042, .02])
  }
  return g
}
export function smoke(n, x, y, z, { r = .3, rise = 3, size = .22, grow = .5, alpha = .24, speed = .16, parent = scene, beat = ticks } = {}) { // pára a kouř
  const list = Array.from({ length: n }, () => add(parent, ball, flat('#ffffff', { transparent: true, depthWrite: false })))
  beat.push(() => list.forEach((s, i) => {
    const k = (now * speed + i / n) % 1, a = i * 2.4 + k, q = r * (.2 + i % 4 * .27)
    s.position.set(x + cos(a) * q + k * k * rise * .12, y + k * rise, z + sin(a) * q)
    s.scale.setScalar(size + k * grow)
    s.material.opacity = alpha * sin(k * PI)
  }))
  for (const s of list) { s.renderOrder = 2; s.raycast = () => {} } // klikne se skrz páru
}
export function roof(g, w, d, h, y, color = '#5b8aa3', lift = .4) { // prohnutá tašková střecha
  const dim = new THREE.Color(color).multiplyScalar(.72), lit = new THREE.Color(color).lerp(new THREE.Color('#bfe0ea'), .22), base = new THREE.Color(color)
  const half = slab((u, v) => { const q = 2 * u - 1; return [q * w / 2 * (1 + .05 * v), h * (1 - v) ** 1.45 + lift * abs(q) ** 3 * v + .05 * abs(sin(u * w * PI * 1.35)), v * d / 2] }, 110, 24, .16,
    (u, v) => { const row = (v * 6) % 1; return row > .82 ? dim : row < .2 ? lit : base })
  const mat = toon('#ffffff', { vertexColors: true })
  for (const t of [0, PI]) add(g, half, mat, 0, y, 0).rotation.y = t
  add(g, horn([[-w / 2 - .1, h + .2, 0], [-w / 4, h + .08, 0], [w / 4, h + .08, 0], [w / 2 + .1, h + .2, 0]], .15, .15, 24), '#476f86', 0, y, 0)
  for (const s of [-1, 1]) add(g, ball, '#ffcb5c', s * (w / 2 + .1), y + h + .26, 0, [.17, .2, .17])
  for (const s of [-1, 1]) add(g, new THREE.ExtrudeGeometry(new THREE.Shape([[-d / 2 * .72, .1], [d / 2 * .72, .1], [.2, h * .92], [-.2, h * .92]].map(p => new THREE.Vector2(...p))), { depth: .1, bevelEnabled: false }).rotateY(PI / 2), '#fff0d2', s * w * .42, y, 0)
}
export function shoji(g, x, y, z, w, h) { // svítící okno s mřížkou
  add(g, box(w, h, .06), flat('#ffe3a0'), x, y, z)
  for (const s of [-1, 1]) { add(g, box(.09, h + .1, .12), DARKWOOD, x + s * w / 2, y, z + .02); add(g, box(w + .1, .09, .12), DARKWOOD, x, y + s * h / 2, z + .02) }
  for (const s of [-1, 0, 1]) add(g, box(.04, h, .09), thin(WOOD), x + s * w / 4, y, z + .02)
  for (const s of [-1, 1]) add(g, box(w, .04, .09), thin(WOOD), x, y + s * h / 6, z + .02)
}

export function sliceMat() { // plátek pomeranče na slunečník
  const cv = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), c = cv.getContext('2d')
  const circle = (r, color) => { c.fillStyle = color; c.beginPath(); c.arc(128, 128, r, 0, 2 * PI); c.fill() }
  circle(128, '#ff9a2e'); circle(110, '#fff1d6')
  c.fillStyle = '#ffb14a'; c.strokeStyle = '#ffb14a'; c.lineWidth = 8; c.lineJoin = 'round'
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 2 * PI, w = .24
    c.beginPath(); c.moveTo(128 + cos(a) * 20, 128 + sin(a) * 20); c.arc(128, 128, 94, a - w, a + w); c.closePath(); c.fill(); c.stroke()
  }
  const map = new THREE.CanvasTexture(cv)
  map.colorSpace = THREE.SRGBColorSpace
  return toon('#ffffff', { map })
}
export function parasol(x, z) {
  const g = put(x, z), top = new THREE.CircleGeometry(2, 48).rotateX(-PI / 2), p = top.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, .55 * (1 - hypot(p.getX(i), p.getZ(i)) / 2))
  top.computeVertexNormals()
  add(g, rod(.07, .07, 3.4, 10), '#fff6e6', 0, 1.7, 0)
  const lid = group(g, 0, 3.2, 0)
  lid.rotation.x = .25
  add(lid, top, sliceMat())
  add(lid, new THREE.TorusGeometry(2, .07, 8, 48).rotateX(PI / 2), ORANGE); add(lid, ball, ORANGE, 0, .6, 0, [.12, .12, .12])
  solid.push({ x, z, r: .3 }); shades.push({ x, z: z + .3, r: 2.2, k: .6 })
}
