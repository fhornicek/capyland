// ── Rybaření: prut a voda ────────────────────────────────────────────────────
import * as THREE from 'three'
import { me } from '../state.js'
import { PI, lerp } from '../core/math.js'
import { scene } from '../core/render.js'
import { flat, add, group, ball, cone, rod } from '../core/shapes.js'
import { DARKWOOD } from '../core/colors.js'
import { SEA } from '../island/shape.js'
import { sparks } from '../games/stage.js'

export function makeRod(a) { // prut do tlapek, vlasec a splávek
  const hand = group(a.root, 0, .9, .5), line = flat('#fffdf5'), float = group(scene), joints = [], tip = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), pale = new THREE.Color('#fffdf5'), red = new THREE.Color('#ff3b30')
  add(hand, rod(.05, .06, .5, 10), '#ef5f59', 0, -.02, 0); add(hand, rod(.1, .1, .09, 14).rotateZ(PI / 2), '#ffcb5c', .08, .12, .02)
  let end = group(hand, 0, .2, 0)
  for (let i = 0; i < 6; i++) { joints.push(end); add(end, rod(.034 - i * .004, .038 - i * .004, .4, 8), i % 2 ? '#a8703f' : '#dba873', 0, .2, 0); end = group(end, 0, .4, 0) }
  add(float, ball, '#fffdf5', 0, .02, 0, [.15, .15, .15]); add(float, new THREE.SphereGeometry(1, 20, 8, 0, 2 * PI, 0, PI / 2), '#ef5f59', 0, .03, 0, [.158, .158, .158]); add(float, rod(.02, .02, .22, 6), DARKWOOD, 0, .25, 0)
  const threads = Array.from({ length: 9 }, () => { const m = add(scene, rod(1, 1, 1, 5), line); m.raycast = () => {}; return m })
  return { tip, float,
    show(on) { for (const m of [hand, float, ...threads]) m.visible = on },
    drop() { for (const m of [hand, float, ...threads]) m.removeFromParent() },
    pose(tilt, bend, x, y, z, sag = .5, strain = 0) { // sklon a ohnutí prutu, kde je splávek, jak moc je vlasec prověšený a napnutý
      hand.rotation.x = tilt
      for (const j of joints) j.rotation.x = bend / joints.length
      end.getWorldPosition(tip)
      float.position.set(x, y, z)
      line.color.lerpColors(pale, red, strain)
      from.copy(tip)
      threads.forEach((m, i) => {
        const k = (i + 1) / threads.length
        to.set(lerp(tip.x, x, k), lerp(tip.y, y + .34, k) - sag * 4 * k * (1 - k), lerp(tip.z, z, k))
        way.subVectors(to, from)
        const len = way.length()
        m.position.addVectors(from, to).multiplyScalar(.5)
        m.quaternion.setFromUnitVectors(up, way.divideScalar(len || 1))
        m.scale.set(.014, len, .014)
        from.copy(to)
      })
    } }
}
export function makeTackle() { // prut a co je vidět na vodě: kapky, kruhy a stín ryby
  const shadow = group(scene), dim = flat('#1d5672', { transparent: true, opacity: .5 }), rings = Array.from({ length: 6 }, () => { const m = add(scene, new THREE.RingGeometry(.84, 1, 32).rotateX(-PI / 2), flat('#ffffff', { transparent: true })); m.userData.t = 9; return m })
  add(shadow, ball, dim, 0, 0, 0, [.17, .004, .4]); add(shadow, cone, dim, 0, 0, -.46, [.16, .3, .004]).rotation.x = PI / 2
  for (const m of [...rings, ...shadow.children]) { m.renderOrder = 2; m.raycast = () => {} }
  let next = 0
  return { rod: makeRod(me), drops: sparks(scene), shadow,
    ripple(x, z, size = 1) { const m = rings[next++ % rings.length]; m.position.set(x, SEA + .03, z); m.userData.t = 0; m.userData.size = size },
    step(dt) {
      this.drops.step(dt)
      for (const m of rings) { const t = m.userData.t += dt; m.visible = t < 1; m.scale.setScalar(.12 + t * .85 * (m.userData.size ?? 1)); m.material.opacity = (1 - t) * .85 }
    } }
}
