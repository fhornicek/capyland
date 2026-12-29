// ── Počty, šum a náhoda ──────────────────────────────────────────────────────
import * as THREE from 'three'

export const { sin, cos, abs, PI, hypot, random, min, max, sign } = Math
export const { floor } = Math, { clamp, lerp, smoothstep } = THREE.MathUtils

export const hash = (x, z) => { const s = sin(x * 127.1 + z * 311.7) * 43758.5453; return s - floor(s) }
export function noise(x, z) {
  const i = floor(x), j = floor(z), u = smoothstep(x - i, 0, 1), v = smoothstep(z - j, 0, 1)
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
export const blend = (a, b, k) => max(a, b) + max(k - abs(a - b), 0) ** 2 / k / 4 // plynulé spojení dvou tvarů
export const dice = n => () => (n = n * 16807 % 2147483647) / 2147483647 // náhoda, která se dá zopakovat
export const rnd = dice(11) // stejný ostrov pro všechny
export const any = list => list[rnd() * list.length | 0]
