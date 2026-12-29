// ── Kamera a velikost okna ───────────────────────────────────────────────────
import * as THREE from 'three'
import { me, mini, den, inHome, cast } from '../state.js'
import { sin, cos, abs, max, clamp } from '../core/math.js'
import { outline, VIEW, camera, sun, SUN } from '../core/render.js'
import { $ } from './dom.js'

export const focus = new THREE.Vector3(NaN)
let lift = 0, bar = 0 // o kolik víc kamera sjede dolů, když lišta zabírá velkou část okna, a výška lišty
export function follow(dt) { // kamera a slunce jedou s hráčem, na krajích ostrova se zastaví
  const edge = max(0, 47 - camera.right)
  let x = clamp(me.p.x, -edge, edge), z = max(clamp(me.p.z - 1.2, -5, lift - .6), me.p.z - 9.5), k = isNaN(focus.x) ? 1 : 1 - Math.exp(-dt * 5)
  const peg = cast?.peg, zoom = peg ? 1.4 : 1 // při rybaření kamera popojede blíž, ať je vidět kapybara i splávek
  if (peg) { // mezi cedulku s úlovkem nahoře a lištu se vejde ryba nad hlavou i splávek
    const top = innerWidth <= 600 ? 210 : innerHeight <= 480 ? 50 : 140, unit = innerHeight / camera.top / 2 * zoom
    x = (peg.seat.x + peg.x) / 2; z = peg.seat.z - ((top - bar) / 2 / unit + .75) / sin(VIEW.tilt)
  }
  if (abs(camera.zoom - zoom) > .001) { camera.zoom += (zoom - camera.zoom) * k; camera.updateProjectionMatrix() }
  if (k === 1) focus.set(x, 0, z)
  focus.x += (x - focus.x) * k; focus.z += (z - focus.z) * k
  camera.position.set(focus.x, sin(VIEW.tilt) * 60, focus.z + cos(VIEW.tilt) * 60)
  camera.updateMatrixWorld()
  sun.target.position.set(Math.round(focus.x / 3) * 3, 0, Math.round(focus.z / 3) * 3) // po skocích, ať se stíny nechvějí
  sun.position.copy(sun.target.position).add(SUN)
}
export function resize() {
  outline.setSize(innerWidth, innerHeight)
  const k = max(VIEW.w / innerWidth, VIEW.h / innerHeight) / 2
  camera.right = innerWidth * k; camera.left = -camera.right
  camera.top = innerHeight * k; camera.bottom = -camera.top
  camera.updateProjectionMatrix()
  mini?.stage.fit(innerWidth / innerHeight)
  if (inHome) den.fit()
  bar = $('chat').offsetHeight + 14
  lift = max(0, bar * k * 2 - camera.top * .24) / sin(VIEW.tilt)
}
