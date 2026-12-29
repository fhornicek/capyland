// ── Stavebnice: tvary a materiály ────────────────────────────────────────────
import * as THREE from 'three'
import { sin, cos, abs, PI, max, sign, floor, lerp, smoothstep, noise } from './math.js'

const ramp = new THREE.DataTexture(new Uint8Array([90, 185, 255]), 3, 1, THREE.RedFormat)
ramp.needsUpdate = true
export const toon = (color, o) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...o })
export const flat = (color, o) => {
  const m = new THREE.MeshBasicMaterial({ color, ...o })
  m.userData.outlineParameters = { visible: false }
  return m
}
export const thin = (color, o) => { const m = toon(color, o); m.userData.outlineParameters = { visible: false }; return m } // stínované, ale bez kontury

export const PAINT = toon('#ffffff', { vertexColors: true }) // barvy nese sám tvar
export function add(parent, geo, mat, x = 0, y = 0, z = 0, scale) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat)
  m.position.set(x, y, z)
  if (scale) m.scale.set(...scale)
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial
  parent.add(m)
  return m
}
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
export const ball = new THREE.SphereGeometry(1, 24, 18)
export const cone = new THREE.ConeGeometry(1, 1, 12)
export const orb = new THREE.SphereGeometry(1, 16, 11), bead = new THREE.SphereGeometry(1, 9, 7), chip = new THREE.CircleGeometry(1, 6)
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
export const rod = (top, bottom, h, n = 16) => new THREE.CylinderGeometry(top, bottom, h, n)
export const tube = (pts, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), 40, r, 8, closed)

// Hladké těleso z průřezů [z, y, šířka, výška, hranatost] – z toho je celá kapybara.
export function loft(rings, { back = 2.4, front = 2.4, taper = 0, paint } = {}) {
  const seg = 48, steps = 44, pos = [], col = [], idx = []
  const A = new THREE.CatmullRomCurve3(rings.map(r => new THREE.Vector3(r[0], r[1], r[2])), false, 'catmullrom')
  const B = new THREE.CatmullRomCurve3(rings.map(r => new THREE.Vector3(r[3], r[4] ?? 2, 0)), false, 'catmullrom')
  for (let s = 0; s <= steps; s++) {
    const t = (1 - cos(PI * s / steps)) / 2, a = A.getPoint(t), b = B.getPoint(t)
    const p = t < .5 ? back : front, cap = max(0, 1 - abs(2 * t - 1) ** p) ** (1 / p)
    for (let j = 0; j < seg; j++) {
      const c = cos(2 * PI * j / seg), n = sin(2 * PI * j / seg), e = 2 / b.y
      const v = [sign(c) * abs(c) ** e * a.z * cap * (1 - taper * n), a.y + sign(n) * abs(n) ** e * b.x * cap, a.x]
      pos.push(...v)
      if (paint) col.push(...paint(...v).toArray())
      if (s < steps) {
        const k = (j + 1) % seg, o = s * seg
        idx.push(o + j, o + k, o + seg + k, o + j, o + seg + k, o + seg + j)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  if (paint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export const upright = (rings, o) => loft(rings, o).rotateX(-PI / 2) // osa z → nahoru

export function horn(pts, r0, r1, seg = 14) { // zužující se trubka: kmeny a větve
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, 9), p = g.attributes.position, q = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    const k = floor(i / 10) / seg, o = c.getPointAt(k)
    q.fromBufferAttribute(p, i).sub(o).multiplyScalar(lerp(r0, r1, k)).add(o)
    p.setXYZ(i, q.x, q.y, q.z)
  }
  return g
}
export function slab(at, nu, nv, thick = .06, paint) { // ohnutá deska z funkce (u, v) → [x, y, z]: střechy, látky, listy; u míří doprava, v k nám
  const pos = [], col = [], idx = [], row = nv + 1, low = (nu + 1) * row, quad = (a, b, c, d) => idx.push(a, b, c, a, c, d)
  for (const k of [0, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const [x, y, z] = at(i / nu, j / nv)
    pos.push(x, y - k * thick, z)
    if (paint) col.push(...new THREE.Color(paint(i / nu, j / nv)).toArray())
  }
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const a = i * row + j
    if (i < nu && j < nv) { quad(a, a + 1, a + row + 1, a + row); quad(low + a, low + a + row, low + a + row + 1, low + a + 1) }
    if (i < nu && !j) quad(a, a + row, low + a + row, low + a)
    if (i < nu && j === nv) quad(a, low + a, low + a + row, a + row)
    if (j < nv && !i) quad(a, low + a, low + a + 1, a + 1)
    if (j < nv && i === nu) quad(a, a + 1, low + a + 1, low + a)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  if (paint) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export const sphere = n => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = (1 - y * y) ** .5, a = i * 2.39996; return new THREE.Vector3(cos(a) * r, y, sin(a) * r) })
export const puff = (() => { // nadýchaná koule: koruny, keře, obláčky
  const W = 26, H = 16, g = new THREE.SphereGeometry(1, W, H), p = g.attributes.position, tips = sphere(18), q = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i)
    q.multiplyScalar(.88 + .16 * smoothstep(max(...tips.map(t => t.dot(q))), .8, 1))
    p.setXYZ(i, q.x, q.y, q.z)
  }
  g.computeVertexNormals()
  for (let j = 0, n = g.attributes.normal; j <= H; j++) { // zahladí šev koule
    const a = j * (W + 1), b = a + W
    q.fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize()
    n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z)
  }
  return g
})()
export const rock = (() => { const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .84 + .3 * noise(x * 1.7 + 5, z * 1.7 + y * 2 + 5); p.setXYZ(i, x * k, y * k, z * k) }
  g.computeVertexNormals()
  return g })()

export function textMat(text, bg, w = 256, h = 128, size = 76, ink = '#4b2318') {
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d')
  const map = new THREE.CanvasTexture(cv), font = `800 ${size}px "Grandstander Variable", ui-rounded, sans-serif`
  map.colorSpace = THREE.SRGBColorSpace
  const paint = () => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h)
    c.fillStyle = ink; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + size * .07)
    map.needsUpdate = true
  }
  paint()
  document.fonts.load(font, text).then(paint, () => {}) // plátno na webové písmo samo nepočká
  return thin('#ffffff', { map })
}
