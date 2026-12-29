// ── Slévání modelů ───────────────────────────────────────────────────────────
import * as THREE from 'three'
import { min, max } from './math.js'
import { toon, flat, add, ball, orb, thin } from './shapes.js'

// Slije skupinu do pár sítí: barvy přejdou do vrcholů (dole tmavší, nahoře světlejší), takže stovky dílků stojí jen pár vykreslení.
export const BAKED = [toon('#ffffff', { vertexColors: true }), thin('#ffffff', { vertexColors: true }), flat('#ffffff', { vertexColors: true })]
export const GHOST = BAKED.map(m => Object.assign(m.clone(), { transparent: true, opacity: .32, userData: { outlineParameters: { visible: false } } })) // strom, za kterým stojí hráč
export function bake(g) {
  g.updateMatrixWorld(true)
  const back = g.matrixWorld.clone().invert(), bins = [[], [], []], keep = [], M = new THREE.Matrix4(), N = new THREE.Matrix3(), q = new THREE.Vector3(), c = new THREE.Color()
  g.traverseVisible(m => {
    if (!m.isMesh) return
    const mat = m.material
    if (m.geometry === ball && max(...m.scale.toArray()) < .3) m.geometry = orb // malým věcem stačí hrubší koule
    if (mat.map || mat.transparent) keep.push(m)
    else bins[mat.isMeshBasicMaterial ? 2 : mat.userData.outlineParameters?.visible === false ? 1 : 0].push(m)
  })
  const out = new THREE.Group()
  bins.forEach((bin, kind) => {
    if (!bin.length) return
    const size = f => bin.reduce((n, m) => n + f(m.geometry), 0), n = size(g => g.attributes.position.count)
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = new Uint32Array(size(g => (g.index ?? g.attributes.position).count))
    let v = 0, k = 0
    for (const m of bin) {
      const { position: P, normal: Q, color: C } = m.geometry.attributes, I = m.geometry.index, depth = m.material.userData.shade ?? .13, start = v
      M.multiplyMatrices(back, m.matrixWorld); N.getNormalMatrix(M)
      let lo = Infinity, hi = -Infinity
      for (let i = 0; i < P.count; i++, v++) {
        q.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, v * 3)
        lo = min(lo, q.y); hi = max(hi, q.y)
        q.fromBufferAttribute(Q, i).applyMatrix3(N).normalize().toArray(nor, v * 3)
      }
      for (let i = 0; i < P.count; i++) {
        const o = (start + i) * 3, t = kind === 2 ? 1 : 1 - depth + depth * 1.5 * (pos[o + 1] - lo) / max(hi - lo, .01)
        c.copy(m.material.color)
        if (C && m.material.vertexColors) { c.r *= C.getX(i); c.g *= C.getY(i); c.b *= C.getZ(i) }
        col[o] = c.r * t; col[o + 1] = c.g * t; col[o + 2] = c.b * (t * .8 + .2) // stín do studena
      }
      for (let i = 0; i < (I ?? P).count; i++) idx[k++] = start + (I ? I.getX(i) : i)
    }
    const geo = new THREE.BufferGeometry()
    for (const [name, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(name, new THREE.BufferAttribute(a, 3))
    geo.setIndex(new THREE.BufferAttribute(idx, 1))
    const m = add(out, geo, BAKED[kind])
    m.castShadow = kind === 0
    m.userData.kind = kind
  })
  for (const m of keep) { M.multiplyMatrices(back, m.matrixWorld).decompose(m.position, m.quaternion, m.scale); out.add(m) }
  g.clear()
  g.add(...out.children)
  return g
}
