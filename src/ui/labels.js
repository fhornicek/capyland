// ── Popisky ve světě ─────────────────────────────────────────────────────────
import * as THREE from 'three'
import { me, zone, mini, den, inHome, set } from '../state.js'
import { abs, min, max } from '../core/math.js'
import { camera } from '../core/render.js'
import { $ } from './dom.js'
import { focus } from './view.js'
import { SIZE, zoneAt } from '../island/shape.js'

const v = new THREE.Vector3()
const eye = () => mini?.stage.camera ?? (inHome ? den.camera : camera)
export function toScreen(el, x, y, z) {
  v.set(x, y, z).project(eye())
  el.style.left = (v.x + 1) / 2 * innerWidth + 'px'
  el.style.top = (1 - v.y) / 2 * innerHeight + 'px'
}
export function inside(x, el) { // posune střed tak, aby prvek nepřečuhoval z okna
  const half = el.offsetWidth / 2 + 6
  return min(innerWidth - half, max(half, x))
}
export function label(a) {
  const away = a.gone || !inHome && abs(a.p.x - focus.x) > camera.right + 2
  if (a.el.hidden !== away) a.el.hidden = away
  if (away) return
  toScreen(a.el, a.p.x, a.p.y + 2.6 * SIZE, a.p.z)
  const bubble = a.el.firstChild, x = parseFloat(a.el.style.left)
  if (!bubble.hidden) bubble.style.setProperty('--shift', inside(x, bubble) - x + 'px')
  v.copy(a.p).setY(max(a.p.y, -.1) - .12).project(eye())
  a.el.lastChild.style.top = (1 - v.y) / 2 * innerHeight - parseFloat(a.el.style.top) + 'px'
}
export function pop(text, x, y, z, big, kind = '') { // vyskočí „+1“ nebo hláška
  const el = document.createElement('div')
  el.className = `pop ${big ? 'big' : ''} ${kind}`
  el.textContent = text
  document.body.append(el)
  toScreen(el, x, y, z)
  el.style.left = inside(parseFloat(el.style.left), el) + 'px'
  setTimeout(() => el.remove(), big ? 1500 : 800)
}
let hidePlace = 0
export function arrive() { // název části ostrova, když do ní hráč vejde
  const here = zoneAt(me.p.x)
  if (zone !== here) { set({ zone: here }); announce(here.name) }
}
export function announce(name) {
  const el = $('place')
  el.textContent = name
  el.hidden = false
  clearTimeout(hidePlace)
  hidePlace = setTimeout(() => { el.hidden = true }, 2600)
}
