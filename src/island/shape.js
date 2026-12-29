// ── Ostrov: tvar ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { sin, cos, abs, PI, hypot, min, max, floor, clamp, lerp, smoothstep, noise, blend } from '../core/math.js'

// Jeden souvislý ostrov: pláž, řeka s mostem, náměstí, sakurová alej a tržiště. Tvar popisují vzdálenosti
// (kladné = uvnitř) napočítané jednou do mřížky. Čte z ní terén, shadery země a vody, chůze i rozmístění kytek.
export const SIZE = 1.2, SEA = -.5, SPRING = -.1 // zvětšení kapybar, hladina moře a horkého pramene
export const ZONES = {
  beach: { name: 'Pomerančová pláž', x: -27, z: 0, lines: ['Ten oheň krásně hřeje.', 'Písek mám úplně všude.', 'Kapitán staví věž z kapybar!', 'Pozor na krokodýly v řece.', 'Slyšíš ty vlny?', 'Ještě pět minut…', 'Viděli jste toho kraba?'] },
  square: { name: 'Náměstí s lázněmi', x: 1, z: 2, lines: ['Pohoda.', 'Jdeš do vody?', 'Hezky ti to sluší!', 'Mňam, mandarinka.', 'Dneska nikam nespěchám.', 'Ta voda je akorát.', 'Doma mám houpací síť.', 'Babička prý postavila věž až ke hvězdám.'] },
  market: { name: 'Yuzu tržiště', x: 27, z: 2, lines: ['Čerstvé yuzu!', 'Tahle čepice ti padne.', 'Ty lampiony miluju.', 'Šetřím na korunu.', 'Kačenky dnes jdou na odbyt.', 'Jen se dívám.'] },
}
export const zoneAt = x => x < -12.4 ? ZONES.beach : x < 15 ? ZONES.square : ZONES.market
export const PLAZAS = [[1, 2.6, 3.7], [27, .6, 9]], BRIDGE = { x: -12.4, z: -.5, half: 3.4, wide: 1.6 }, PIER = { x: -34.5, z0: 5.6, z1: 14.5, wide: 1.35 }, CASCADE = { x: -11.2, z: -13 }
const spline = (...pts) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(40)
export const ROAD = spline([-22, 1.2], [-17.5, .5], [-14, -.4], [-10.8, -.5], [-7.5, .3], [-3.5, 2.2], [1, 2.6], [5.5, 1.8], [10, .2], [14, -.5], [18, 0], [24, .6])
const LANES = [spline([12.2, -.3], [12.8, -2.2], [12.6, -5]), spline([1.6, 1.6], [3.4, -1.6], [4, -6]), spline([-1.4, 1.6], [-2.9, -.2], [-3.6, -1.6]), spline([5, 1.9], [7.6, -1.2], [8.8, -2.6])]
export const RIVER = spline([-11.2, -11.6], [-12.6, -7.5], [-11.4, -3.6], [-12.4, -.5], [-13.6, 4], [-12.4, 8.5], [-13, 15])
function toLine(line, x, z) {
  let best = Infinity
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1)
    best = min(best, (a.x + dx * t - x) ** 2 + (a.z + dz * t - z) ** 2)
  }
  return best ** .5
}
export const ridge = x => -11.8 + .9 * sin(x * .23 + .6) // za touhle čárou začínají kopce, tam se nechodí

export const AREA = { x: -54, z: -26, w: 108, d: 52 }, COLS = 540, ROWS = 260
export const layers = Object.fromEntries(['land', 'path', 'paved', 'sand', 'height', 'pool', 'shade'].map(k => [k, new Float32Array(COLS * ROWS)]))
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  const x = AREA.x + (i + .5) / COLS * AREA.w, z = AREA.z + (j + .5) / ROWS * AREA.d, at = j * COLS + i
  const blob = (cx, cz, r) => r - hypot(x - cx, z - cz)
  let land = [[-17, -4, 12.6], [0, -4.6, 15.6], [13, -5, 13], [28, -4, 14.8]].reduce((d, b) => blend(d, blob(...b), 5), blob(-29.5, -3.5, 12.6))
  land += (noise(x * .17 + 40, z * .17) - .5) * 2.6 + (noise(x * .55, z * .55 + 9) - .5) * .8
  if (land > -12) land = min(land, toLine(RIVER, x, z) - 1.35 - .9 * smoothstep(z, 3, 11) - .8 * smoothstep(-z, 8, 11))
  let path = -9, paved = -99
  if (land > -3) {
    path = lerp(-1, 1.3, smoothstep(x, -21, -15)) - toLine(ROAD, x, z)
    for (const lane of LANES) path = max(path, 1 - toLine(lane, x, z))
  }
  for (const p of PLAZAS) paved = max(paved, blob(...p))
  const sand = min(-14.2 - x, z - ridge(x) - 1.6) + (noise(x * .5 + 7, z * .5) - .5) * 2.4
  const pool = blend(blob(-5.5, -5.7, 2.9), blob(-2.9, -4.7, 2.1), 1.2)
  let height
  if (land < 0) height = SEA - min(1.5, -land * .55)
  else {
    height = SEA * (1 - min(1, land / lerp(1.3, 6, smoothstep(sand, -1, 2)))) ** 2
    height += (noise(x * .14 + 3, z * .14) - .42) * .9 * smoothstep(land, 1.5, 6) * smoothstep(-max(path, paved, pool), .2, 3.5)
    const fall = 1 - smoothstep(abs(x - CASCADE.x), 2, 6) // u vodopádu je kopec strmý
    height += smoothstep(ridge(x) - z, 0, lerp(4, 1.3, fall)) * lerp(2.4 + 2.4 * noise(x * .17 + 9, z * .2), 3.9, fall) * smoothstep(land, .2, lerp(4, 1.2, fall))
    if (abs(x - CASCADE.x) < 1.6 && z < CASCADE.z) height -= .5 * smoothstep(1.6 - abs(x - CASCADE.x), 0, .6)
    height = min(height, lerp(height, -1.3, smoothstep(pool, -.15, .9)))
  }
  for (const [k, value] of Object.entries({ land, path, paved, sand, height, pool })) layers[k][at] = value
}
export function read(k, x, z) {
  const u = clamp((x - AREA.x) / AREA.w * COLS - .5, 0, COLS - 1.001), w = clamp((z - AREA.z) / AREA.d * ROWS - .5, 0, ROWS - 1.001), i = floor(u), j = floor(w), a = layers[k], o = j * COLS + i
  return lerp(lerp(a[o], a[o + 1], u - i), lerp(a[o + COLS], a[o + COLS + 1], u - i), w - j)
}
export function deck(x, z) { // most a molo
  const u = (x - BRIDGE.x) / BRIDGE.half
  if (abs(u) < 1 && abs(z - BRIDGE.z) < BRIDGE.wide) return .1 + 1.05 * cos(u * PI / 2)
  if (abs(x - PIER.x) < PIER.wide && z > PIER.z0 && z < PIER.z1) return .12
  return -Infinity
}
export const floorAt = (x, z) => max(read('height', x, z), deck(x, z))
export const surface = (x, z) => read('pool', x, z) > 0 ? SPRING : read('land', x, z) < 0 ? SEA : -Infinity // hladina, pokud tu je voda
