// ── Klikací cedulky ──────────────────────────────────────────────────────────
import * as THREE from 'three'
import { me } from '../state.js'
import { sin, cos, abs } from '../core/math.js'
import { camera } from '../core/render.js'
import { add, ball, rod, bead, rock, textMat } from '../core/shapes.js'
import { DARKWOOD, PLANK, ORANGE, LEAF } from '../core/colors.js'
import { focus } from './view.js'
import { toScreen } from './labels.js'
import { walkTo, travel } from '../movement.js'
import { put, block } from '../island/place.js'

export const spots = []
// Klikací cedulka ve světě. Kapybara dojde na [x, z] a pak se spustí run; exit = dovede ji po cestě do jiné části ostrova.
export function spot(text, x, z, label, act) {
  const el = document.createElement('button'), s = { x, z, label, el, ...act }
  el.type = 'button'
  el.className = act.exit ? 'spot exit' : 'spot'
  el.textContent = text
  el.onclick = e => { // po kliknutí myší patří Enter zase chatu
    if (e.detail) el.blur()
    if (act.exit) travel(act.exit)
    else { walkTo(new THREE.Vector3(x, 0, z)); me.goal = s }
  }
  document.body.append(el)
  spots.push(s)
  return s
}
export function signpost(x, z, ...boards) { // rozcestník; prkna jsou i tlačítka, která kapybaru dovedou po cestě
  const g = put(x, z)
  add(g, rod(.1, .14, 1.55 + boards.length * .6, 10), DARKWOOD, 0, .75 + boards.length * .3, 0)
  add(g, ball, ORANGE, 0, 1.6 + boards.length * .6, 0, [.2, .18, .2]); add(g, bead, LEAF, .07, 1.79 + boards.length * .6, 0, [.11, .03, .06])
  for (let i = 0; i < 4; i++) add(g, rock, '#b9b5ae', cos(i * 1.6) * .28, .05, sin(i * 1.6) * .28, [.17, .13, .17])
  boards.forEach(([side, text, to], i) => {
    const y = 1.6 + (boards.length - 1 - i) * .65, s = new THREE.Shape([[-.85, -.27], [.85, -.27], [1.2, 0], [.85, .27], [-.85, .27]].map(([a, b]) => new THREE.Vector2(a * side, b)))
    add(g, new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }), PLANK, side * .3, y, .06)
    add(g, new THREE.PlaneGeometry(1.6, .47), textMat(text, '#d2a06c', 256, 75, 58), side * .32, y, .19)
    spot(text, 0, 0, [x + side * .4, y - .3 + g.position.y, z + .2], { exit: to })
  })
  block(x, z, .35)
}
export function placeSpots() {
  for (const s of spots) {
    const away = abs(s.label[0] - focus.x) > camera.right + 1
    if (s.el.hidden !== away) s.el.hidden = away
    if (!away) toScreen(s.el, ...s.label)
  }
}
