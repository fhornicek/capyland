// ── Vykreslování ─────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js'
import { PI, min } from './math.js'

export const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false // obnovuje se každý druhý snímek, viz smyčka
document.body.prepend(renderer.domElement)
export const outline = new OutlineEffect(renderer, { defaultThickness: .0028, defaultColor: new THREE.Color('#4b2318').toArray() })

export const scene = new THREE.Scene()
scene.background = new THREE.Color('#46b3d3')
// 2.5D kamera: všichni vidí svět ze stejného úhlu a přiblížení, jen jede s hráčem, viz follow()
export const VIEW = { w: 13, h: 16.5, tilt: 35 * PI / 180 } // kolik světa se vejde nejmíň
export const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160)
camera.rotation.x = -VIEW.tilt
export const hemi = new THREE.HemisphereLight('#ffffff', '#ffe2bd', 1.6)
scene.add(hemi)
export const sun = new THREE.DirectionalLight('#fff4de', 1.6)
export const SUN = new THREE.Vector3(-9, 24, 21)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = .06
Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 23, bottom: -23, far: 80 })
scene.add(sun, sun.target)
