// ── Stavebnice miniher ───────────────────────────────────────────────────────
import * as THREE from 'three'
import { mini, run } from '../state.js'
import { PI, random, min, max } from '../core/math.js'
import { hemi, sun, SUN } from '../core/render.js'
import { flat, add, group, box, orb, thin, textMat } from '../core/shapes.js'
import { WOOD, ORANGE } from '../core/colors.js'
import { tone } from '../core/sound.js'
import { pop } from '../ui/labels.js'

// Stavebnice miniher
export function newStage(sky) {
  const stage = new THREE.Scene(), light = sun.clone()
  stage.background = new THREE.Color(sky)
  stage.add(hemi.clone(), light, light.target)
  return { stage, lightAt(x, y, z) { light.target.position.set(Math.round(x / 3) * 3, Math.round(y / 3) * 3, Math.round(z / 3) * 3); light.position.copy(light.target.position).add(SUN) } }
}
export function buoy(parent, x, y, z, s = 1, color = ORANGE) { // plavací kruh
  const g = group(parent, x, y, z)
  g.scale.setScalar(s)
  add(g, new THREE.TorusGeometry(.78, .3, 14, 40).rotateX(PI / 2), color)
  for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(.78, .31, 14, 8, .45).rotateX(PI / 2).rotateY(i * PI / 2), thin('#fff6e6'))
  return g
}
export function board(text, w = 3.4) { // cedule s výkonem soupeře
  const g = new THREE.Group()
  add(g, box(w, 1, .14), WOOD, 0, 2.1, 0)
  add(g, new THREE.PlaneGeometry(w - .16, .84), textMat(text, '#ffe3b0', 512, 128, 74), 0, 2.1, .08)
  return g
}
export function sparks(parent) { // kapky a jiskry
  const list = Array.from({ length: 40 }, () => ({ m: add(parent, orb, flat('#ffffff')), v: new THREE.Vector3(), t: 0 }))
  let next = 0
  return {
    burst(x, y, z, n, color = '#ffffff', power = 4, size = 1) {
      for (let i = 0; i < n; i++) {
        const p = list[next++ % list.length]
        p.m.position.set(x, y, z)
        p.m.material.color.set(color)
        p.v.set((random() - .5) * power * 1.7, power * (.5 + random() * .8), (random() - .5) * power * 1.2)
        p.t = .75; p.size = size * .15
      }
    },
    step(dt) {
      for (const p of list) {
        p.t -= dt
        p.m.visible = p.t > 0
        p.v.y -= 15 * dt
        p.m.position.addScaledVector(p.v, dt)
        p.m.scale.setScalar(max(.001, (p.size ?? 0) * min(1, p.t * 3)))
      }
    },
  }
}
// Co minihry volají samy
export function hurt() {
  tone(220, 70, .3, 'sawtooth')
  if (--run.lives > 0) return
  run.state = 'over'
  run.wait = mini.stage.ending ?? 1.4
}
export function gain(n, x, y, z) { run.yuzu += n; pop(`+${n}`, x, y, z); tone(n > 1 ? 880 : 700, n > 1 ? 1500 : 1050, .1) }
