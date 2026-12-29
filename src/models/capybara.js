// ── Kapybara ─────────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { sin, cos, abs, PI, hypot, random, min, max } from '../core/math.js'
import { toon, flat, add, group, ball, cone, tube, loft, upright } from '../core/shapes.js'
import { DARK, INK } from '../core/colors.js'
import { PETS } from './pets.js'

export const HOODIES = { red: '#ef5f59', blue: '#4f9ed9', yellow: '#f2b63c', green: '#62b56b', purple: '#a37bd0' }

// ponytail: geometrie se staví pro každou kapybaru zvlášť; až jich budou desítky, sdílet ji.
export function capybara(furHex = '#dd9a58') {
  const root = new THREE.Group(), body = group(root)
  const fur = new THREE.Color(furHex), dark = new THREE.Color(DARK), pink = new THREE.Color('#f07f55')
  const furMat = toon(fur), darkMat = toon(DARK), ink = flat(INK), cloth = toon(HOODIES.red)
  const painted = toon('#ffffff', { vertexColors: true })
  const near = (r, ...d) => max(0, 1 - hypot(...d) / r)
  const ray = new THREE.Raycaster()
  // Promítne bod [x, y] zepředu na povrch, takže obličej i kapsa přesně sednou.
  const onto = (m, x, y) => {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1))
    m.updateMatrixWorld()
    return ray.intersectObject(m)[0]
  }
  const line = (m, pts, r) => tube(pts.map(([x, y]) => onto(m, x, y).point), r)

  // Hlava
  const head = group(body, 0, 1.64, .04)
  const skull = new THREE.Mesh(loft([
    [-.56, .02, .50, .43, 2.1], [-.22, .04, .57, .48, 2.2], [.14, .01, .55, .46, 2.3], [.50, -.06, .44, .38, 2.5], [.80, -.09, .37, .34, 2.7],
  ], { back: 2.3, front: 3.4, taper: .13, paint: (x, y, z) => fur.clone()
    .lerp(dark, min(.8, 1.5 * near(.42, x, (y - .07) * 1.15, (z - .80) * .8)))
    .lerp(pink, min(.55, 1.1 * near(.22, abs(x) - .47, y + .11, z - .36))) }), painted)
  const eyes = group(head), smile = group(head)
  for (const s of [-1, 1]) {
    const e = onto(skull, s * .36, .12), eye = group(eyes)
    eye.position.copy(e.point)
    eye.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), e.face.normal)
    add(eye, ball, ink, 0, 0, .012, [.068, .1, .05])
    add(eye, ball, flat('#ffffff'), .012, .042, .05, [.024, .03, .014])
    add(smile, line(skull, [[s * .28, .08], [s * .32, .135], [s * .37, .15], [s * .415, .13], [s * .445, .07]], .017), ink)
    const n = onto(skull, s * .125, .06)
    add(head, ball, ink, ...n.point, [.042, .032, .022]).rotation.z = s * .5
    const ear = group(head, s * .42, .43, -.2)
    ear.rotation.set(.1, s * .35, -s * .45)
    add(ear, ball, darkMat, 0, .02, 0, [.155, .165, .085])
    add(ear, ball, '#5f3828', 0, .02, .055, [.092, .105, .045]).material.userData.outlineParameters = { visible: false }
    for (let i = 0; i < 3; i++) { // chlupy na tvářích
      const t = add(head, cone, furMat, s * (.53 - i * .012), -.06 - i * .1, -.24 - i * .02, [.055, .16, .055])
      t.rotation.z = -s * (2.25 + i * .12)
    }
  }
  add(head, line(skull, [[0, 0], [0, -.09], [0, -.185]], .013), ink)
  add(head, line(skull, [[-.215, -.165], [-.18, -.215], [-.1, -.235], [-.03, -.215], [0, -.18], [.03, -.215], [.1, -.235], [.18, -.215], [.215, -.165]], .014), ink)
  for (const [x, r] of [[-.06, .5], [.0, .1], [.06, -.35]]) add(head, cone, furMat, x, .54, -.2, [.05, .18, .05]).rotation.set(-.3, 0, r)
  head.add(skull)
  skull.castShadow = true

  // Trup a mikina
  add(body, upright([[.2, 0, .42, .36, 2.2], [.5, 0, .55, .49, 2.2], [.9, 0, .50, .45, 2.1], [1.34, 0, .36, .34, 2]], { back: 3 }), furMat)
  const hoodie = group(body)
  const shirt = add(hoodie, upright([[.55, 0, .60, .54, 2.2], [.74, 0, .59, .54, 2.2], [.98, 0, .53, .48, 2.1], [1.28, 0, .40, .37, 2]], { back: 9, front: 3 }), cloth)
  add(hoodie, new THREE.TorusGeometry(.565, .06, 12, 48).rotateX(PI / 2), cloth, 0, .59, 0, [1, 1, .91])
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  add(hoodie, tube([V(0, 1.0, .47), V(.26, 1.17, .41), V(.47, 1.29, .06), V(.36, 1.36, -.32), V(0, 1.38, -.46), V(-.36, 1.36, -.32), V(-.47, 1.29, .06), V(-.26, 1.17, .41)], .1, true), cloth)
  add(hoodie, ball, cloth, 0, 1.16, -.42, [.43, .28, .2]).rotation.x = .25
  add(hoodie, ball, furMat, 0, 1.17, .28, [.24, .17, .2])
  const seam = flat('#a83a3c')
  add(hoodie, line(shirt, [[-.27, .66], [-.255, .73], [-.19, .81], [0, .82], [.19, .81], [.255, .73], [.27, .66]], .011), seam)
  for (const s of [-1, 1]) add(hoodie, line(shirt, [[s * .15, 1.05], [s * .165, .97], [s * .165, .88]], .024), '#fff6e6')

  // Ruce a nohy
  const limbs = [-1, 1].map(s => {
    const arm = group(body, s * .43, 1.12, 0), leg = group(body, s * .27, .42, 0)
    add(arm, upright([[-.44, 0, .12, .12], [-.2, 0, .145, .145], [.06, 0, .14, .14]], { back: 3 }), furMat)
    const sleeve = group(arm)
    add(sleeve, upright([[-.36, 0, .165, .17], [-.16, 0, .185, .19], [.1, 0, .17, .19]], { back: 6 }), cloth)
    add(sleeve, new THREE.TorusGeometry(.135, .04, 10, 24).rotateX(PI / 2), cloth, 0, -.35, 0)
    add(arm, ball, darkMat, 0, -.47, .01, [.115, .125, .11])
    for (const i of [-1, 0, 1]) add(arm, ball, darkMat, i * .062, -.565, .03, [.04, .062, .045])
    add(leg, upright([[-.36, 0, .175, .18], [-.12, 0, .215, .23], [.12, 0, .2, .22]], { back: 4,
      paint: (x, y, z) => fur.clone().lerp(dark, min(1, max(0, (-.12 - z) * 5))) }), painted)
    add(leg, ball, darkMat, 0, -.325, .07, [.2, .1, .26])
    for (const i of [-1, 0, 1]) add(leg, ball, darkMat, i * .11, -.345, .28 - abs(i) * .035, [.068, .07, .08])
    return { s, arm, leg, sleeve }
  })

  // Čepice
  const hats = group(head, 0, .5, -.12)
  const tangerine = group(hats)
  add(tangerine, ball, '#ff9a2e', 0, .13, .04, [.2, .17, .2])
  add(tangerine, ball, '#4f9a45', .07, .31, .04, [.1, .025, .055]).rotation.z = .3
  const towel = group(hats)
  add(towel, ball, '#fffdf5', 0, .06, .04, [.3, .07, .22])
  add(towel, ball, '#ffffff', 0, .14, .04, [.27, .07, .2])
  const straw = group(hats, 0, -.02, 0)
  add(straw, new THREE.CylinderGeometry(.62, .66, .05, 40), '#f0cd7c')
  add(straw, new THREE.CylinderGeometry(.3, .37, .3, 32), '#f0cd7c', 0, .16, 0)
  add(straw, new THREE.CylinderGeometry(.365, .385, .09, 32), '#c8463f', 0, .07, 0)
  const beanie = group(hats, 0, -.08, .02)
  add(beanie, new THREE.SphereGeometry(1, 28, 14, 0, 2 * PI, 0, PI / 2), '#3f8f8a', 0, 0, 0, [.38, .4, .38])
  add(beanie, new THREE.TorusGeometry(.37, .075, 12, 36).rotateX(PI / 2), '#fff1d6', 0, .02, 0)
  add(beanie, ball, '#fff1d6', 0, .45, 0, [.12, .12, .12])
  const crown = group(hats, 0, .06, .04), gold = toon('#ffcb3d')
  add(crown, new THREE.CylinderGeometry(.3, .27, .17, 32), gold)
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 2 * PI
    add(crown, cone, gold, sin(a) * .25, .17, cos(a) * .25, [.09, .22, .09])
    add(crown, ball, i % 2 ? '#4f9ed9' : '#ef5f59', sin(a) * .285, 0, cos(a) * .285, [.045, .045, .045])
  }
  const flower = group(hats, .25, .02, .16)
  flower.rotation.set(-.45, .35, -.2)
  for (let i = 0; i < 5; i++) add(flower, ball, '#ffa3bd', sin(i * 1.2566) * .11, cos(i * 1.2566) * .11, 0, [.085, .085, .04])
  add(flower, ball, '#ffd35c', 0, 0, .03, [.06, .06, .04])

  const helmet = group(hats, 0, -.1, .02)
  add(helmet, new THREE.SphereGeometry(1, 28, 14, 0, 2 * PI, 0, PI / 2), '#ef5f59', 0, 0, 0, [.48, .43, .5])
  add(helmet, new THREE.TorusGeometry(.47, .045, 10, 36).rotateX(PI / 2), '#fff6e6', 0, .02, 0, [1, 1, 1.05])
  for (const s of [-1, 0, 1]) add(helmet, ball, flat('#fff6e6'), s * .17, .345 - abs(s) * .035, .2, [.045, .03, .1]).rotation.set(.45, 0, -s * .4)
  const buddy = group(hats, 0, .02, 0), coat = toon('#c98a50') // malá kapybara na hlavě
  buddy.scale.setScalar(.86)
  add(buddy, ball, coat, 0, .15, -.06, [.21, .17, .25]); add(buddy, ball, coat, 0, .31, .14, [.15, .14, .17]); add(buddy, ball, darkMat, 0, .285, .27, [.09, .08, .06])
  for (const s of [-1, 1]) { add(buddy, ball, darkMat, s * .11, .43, .06, [.045, .05, .03]); add(buddy, ball, ink, s * .105, .35, .265, [.02, .028, .015]); add(buddy, ball, darkMat, s * .13, .03, .1, [.06, .04, .08]) }
  add(buddy, ball, '#ff9a2e', 0, .49, .12, [.075, .065, .075])

  const fisher = group(hats, 0, -.05, .02), felt = toon('#8fb06a')
  add(fisher, new THREE.CylinderGeometry(.29, .37, .3, 32), felt, 0, .17, 0); add(fisher, new THREE.CylinderGeometry(.37, .6, .17, 40), felt, 0, -.01, 0); add(fisher, new THREE.CylinderGeometry(.36, .378, .085, 32), '#fff1d6', 0, .085, 0)
  add(fisher, ball, '#fffdf5', .2, .16, .31, [.07, .07, .06]); add(fisher, ball, '#ef5f59', .2, .185, .312, [.072, .05, .062]); add(fisher, cone, '#ffcb3d', -.24, .2, .27, [.05, .2, .03]).rotation.z = .5

  // Brýle
  const shades = group(head), glasses = group(head)
  for (const [g, color, r] of [[shades, '#2b2b38', .03], [glasses, '#7a3b22', .02]]) {
    const frame = toon(color)
    add(g, line(skull, [[-.25, .16], [-.12, .2], [0, .215], [.12, .2], [.25, .16]], r), frame)
    for (const s of [-1, 1]) {
      const e = onto(skull, s * .36, .12), lens = group(g, ...e.point.addScaledVector(e.face.normal, .05))
      lens.quaternion.setFromUnitVectors(V(0, 0, 1), e.face.normal)
      if (g === shades) {
        add(lens, ball, frame, 0, 0, 0, [.165, .135, .045])
        add(lens, ball, flat('#8f93b8'), -.05, .05, .035, [.045, .02, .012]).rotation.z = .5
      } else add(lens, new THREE.TorusGeometry(.14, .02, 10, 32), frame)
      add(g, tube([V(s * .47, .14, e.point.z - .06), V(s * .55, .17, .1), V(s * .565, .2, -.14)], .018), frame)
    }
  }
  const wearables = { hat: { tangerine, towel, straw, beanie, crown, flower, helmet, buddy, fisher }, face: { shades, glasses } }
  // Plavky: pas na trupu a nohavičky, které se hýbou s nohama
  const swimCloth = toon('#2fa9a5')
  const swim = [add(body, upright([[.2, 0, .45, .39, 2.2], [.38, 0, .545, .485, 2.2], [.64, 0, .575, .515, 2.2]], { back: 3, front: 9 }), swimCloth),
    add(body, new THREE.TorusGeometry(.545, .045, 10, 48).rotateX(PI / 2), '#fff6e6', 0, .62, 0, [1, 1, .9]),
    ...limbs.map(({ leg }) => add(leg, upright([[-.15, 0, .235, .25], [.1, 0, .225, .245]], { back: 9, front: 3 }), swimCloth))]
  const pet = new THREE.Group() // chodí ve světě samostatně, viz step()
  let dressed = true

  let phase = random() * 9, blink = 2
  return {
    root, pet,
    wear(outfit) {
      for (const slot in wearables) for (const id in wearables[slot]) wearables[slot][id].visible = outfit[slot] === id
      dressed = Object.hasOwn(HOODIES, outfit.body)
      for (const m of swim) m.visible = outfit.body === 'swim'
      pet.visible = Object.hasOwn(PETS, outfit.pet)
      if (pet.visible && pet.name !== outfit.pet) { pet.clear(); PETS[pet.name = outfit.pet](pet) }
      if (dressed) { cloth.color.set(HOODIES[outfit.body]); seam.color.set(HOODIES[outfit.body]).multiplyScalar(.5) }
    },
    animate(dt, t, { walking, emote, bathing, sitting, fishing, lean = 0 } = {}) {
      phase += dt * (walking ? 4 + walking * 1.6 : 2) // walking = rychlost, nohy kmitají podle ní
      blink = blink < -.12 ? 2 + random() * 4 : blink - dt
      const happy = walking || emote || bathing, k = min(1, dt * 14), w = sin(phase)
      smile.visible = !!happy
      eyes.visible = !happy
      eyes.children.forEach(e => { e.scale.y = blink < 0 ? .1 : 1 })
      hoodie.visible = dressed && !bathing
      const to = (o, key, v) => { o[key] += (v - o[key]) * k }
      const dance = emote === 'dance', wave = emote === 'wave', rod = fishing && !dance // oběma tlapkama drží prut
      for (const { s, arm, leg, sleeve } of limbs) {
        sleeve.visible = hoodie.visible
        to(leg.rotation, 'x', walking ? w * s * .75 : sitting ? -1.45 - lean : 0)
        to(arm.rotation, 'x', walking ? -w * s * .7 : rod && !(wave && s > 0) ? -1.2 : sitting && !fishing ? -.45 : 0)
        to(arm.rotation, 'z', dance ? s * (2.2 + sin(t * 10 + s) * .5) : wave && s > 0 ? 2.5 + sin(t * 13) * .35 : rod ? -s * .55 : s * (.52 + sin(t * 2) * .03))
      }
      to(body.rotation, 'z', walking ? w * .07 : dance ? sin(t * 10) * .16 : 0)
      to(body.position, 'y', walking ? abs(cos(phase)) * .07 : dance ? abs(sin(t * 10)) * .22 : 0)
      to(head.rotation, 'z', walking ? -w * .05 : sin(t * .9) * .03)
      body.scale.y = 1 + (happy ? 0 : sin(t * 2) * .008)
    },
  }
}
