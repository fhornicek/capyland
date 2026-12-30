// ── Celý ostrov ──────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { hypot, min, max, floor, smoothstep } from '../core/math.js'
import { bake } from '../core/bake.js'
import { SEA, AREA, COLS, ROWS, layers } from './shape.js'
import { world, pack, groundMesh, waterMesh } from './ground.js'
import { shades, chunks } from './place.js'
import { buildSquare } from './square.js'
import { buildRiver } from './river.js'
import { buildMarket } from './market.js'
import { buildBeach } from './beach.js'
import { buildNature } from './nature.js'
import { buildFishing } from '../fishing/fishing.js'

export async function buildIsland() {
  for (const build of [buildSquare, buildRiver, buildMarket, buildBeach, buildNature, buildFishing]) { await new Promise(r => setTimeout(r)); build() } // mezi částmi se prohlížeč nadechne, ať se rozběhne načítací video
  for (const g of chunks.values()) bake(g)
  for (const { x, z, r, k } of shades) { // měkké stíny pod věcmi se zapečou do země
    const a = (r + .8) / AREA.w * COLS, ci = (x - AREA.x) / AREA.w * COLS, cj = (z - AREA.z) / AREA.d * ROWS
    for (let j = max(0, floor(cj - a)); j < min(ROWS, cj + a); j++) for (let i = max(0, floor(ci - a)); i < min(COLS, ci + a); i++) {
      const o = j * COLS + i, d = hypot(i + .5 - ci, j + .5 - cj) / COLS * AREA.w
      layers.shade[o] = max(layers.shade[o], k * .75 * smoothstep(r + .7 - d, 0, r * .6 + .7))
    }
  }
  world.fieldA.value = pack('land', 'path', 'paved', 'sand')
  world.fieldB.value = pack('height', 'pool', 'shade', 'shade')
  groundMesh()
  waterMesh(new THREE.PlaneGeometry(260, 170), SEA, '-texture2D(fieldA, place(p)).r', ['#8fe6df', '#5fcfda', '#46b3d3', '#d6fbf5'], .5)
}
