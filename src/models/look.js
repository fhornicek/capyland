// ── Hotové modely a jejich obrázky ───────────────────────────────────────────
import * as THREE from 'three'
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js'
import { renderer, outline } from '../core/render.js'
import { flat, thin } from '../core/shapes.js'
import { resize } from '../ui/view.js'
import { FURN_LOOK, PATTERNS } from './furniture.js'
import { FISH_LOOK } from './fish.js'
import { model } from '../island/place.js'
import { newStage } from '../games/stage.js'
import { ROOM, FURN } from '../home/catalog.js'

export const looks = {} // hotové modely (i ryb) a vzory, staví se až když jsou potřeba
export function look(id) {
  if (!PATTERNS[id]) return looks[id] ??= model(FURN_LOOK[id] ?? FISH_LOOK[id])
  if (looks[id]) return looks[id]
  const cv = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), map = new THREE.CanvasTexture(cv)
  PATTERNS[id](cv.getContext('2d'))
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(ROOM.w / 2, FURN[id].tab === 'floor' ? ROOM.d / 2 : 1.75)
  map.anisotropy = 4
  return looks[id] = thin('#ffffff', { map })
}
export function photos(ids, make, dark) { // vyfotí modely na kartičky hlavním rendererem; stihne to v jednom snímku, takže nic neproblikne; dark = jen obrys v téhle barvě
  const { stage, lightAt } = newStage('#fff0d2'), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 80), ball3 = new THREE.Sphere(), box3 = new THREE.Box3(), ratio = renderer.getPixelRatio(), out = {}, pen = new OutlineEffect(renderer, { defaultThickness: .013, defaultColor: new THREE.Color('#4b2318').toArray() }) // na malém obrázku musí být kontura silnější
  cam.rotation.set(-.48, .42, 0, 'YXZ')
  lightAt(0, 0, 0)
  renderer.setPixelRatio(1); outline.setSize(200, 200)
  if (dark) stage.overrideMaterial = flat(dark)
  for (const id of ids) {
    if (PATTERNS[id]) { out[id] = make(id).map.image.toDataURL(); continue }
    const m = make(id).clone()
    stage.add(m)
    box3.setFromObject(m).getBoundingSphere(ball3)
    cam.right = cam.top = ball3.radius * .92; cam.left = cam.bottom = -cam.right
    cam.updateProjectionMatrix()
    cam.position.set(0, 0, 40).applyEuler(cam.rotation).add(ball3.center)
    renderer.shadowMap.needsUpdate = true
    dark ? renderer.render(stage, cam) : pen.render(stage, cam)
    out[id] = renderer.domElement.toDataURL()
    stage.remove(m)
  }
  renderer.setPixelRatio(ratio)
  resize()
  return out
}
