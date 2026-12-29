// ── Minihra: Kapybaří věž ────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, run } from '../state.js'
import { sin, cos, abs, PI, min, max, sign, clamp, smoothstep, rnd, any } from '../core/math.js'
import { flat, add, group, ball, box, rod, thin, horn, puff, rock } from '../core/shapes.js'
import { WOOD, DARKWOOD, PLANK, ORANGE, LEAF } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { outfit } from '../core/save.js'
import { tone } from '../core/sound.js'
import { pop } from '../ui/labels.js'
import { capybara } from '../models/capybara.js'
import { bush, flower, boulder } from '../models/plants.js'
import { crate } from '../models/things.js'
import { waterMesh } from '../island/ground.js'
import { model } from '../island/place.js'
import { hurt, gain, newStage, board, sparks } from './stage.js'

export function makeTower() {
  const { stage, lightAt } = newStage('#a5e0f0'), camera = new THREE.PerspectiveCamera(30, 1, 1, 400), STEP = 1.8, HANG = 3.2, spray = sparks(stage)
  const SKY = [[0, '#a5e0f0'], [8, '#b9d9f6'], [15, '#f3c4d8'], [24, '#c790cc'], [35, '#6a62b0'], [50, '#1f1d4a']].map(([n, c]) => [n, new THREE.Color(c)])
  const rootY = i => .25 + i * STEP
  waterMesh(new THREE.PlaneGeometry(240, 120), -.5, 'length(p * vec2(1., 1.35)) - 4.7', ['#8fe6df', '#5fcfda', '#46b3d3', '#d6fbf5'], .5, stage).position.z = -30
  stage.add(model(g => { // ostrůvek s kádí
    add(g, rock, thin('#f3d79c'), 0, -1, 0, [5.2, 1.25, 3.8]); add(g, rock, thin('#8ecb5f'), 0, -.62, -.5, [3.9, 1, 2.5])
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; add(g, box(.46, 1.05, .12), i % 2 ? WOOD : '#c98a57', sin(a) * 1.08, .72, cos(a) * 1.08).rotation.y = a }
    for (const y of [.42, 1.02]) add(g, new THREE.TorusGeometry(1.16, .05, 6, 36).rotateX(PI / 2), '#8b8f98', 0, y, 0)
    add(g, rod(1.05, 1.05, .05, 28), '#8fd9e3', 0, 1.08, 0)
    boulder(3.6, .6, .7, true, 0); boulder(-3.9, .4, .55, false, 0); bush(-2.6, -1, .9, 'hydrangea'); bush(2.5, -1.2, .8, 'green'); crate(-2.5, 1.1, ORANGE, .3, .1)
    for (let i = 0; i < 7; i++) flower(1.7 + rnd() * 1.5, .3 + rnd() * .9, any(['#ff9fbd', '#ffffff', '#ffd84a']))
  }))
  for (const [x, z, s] of [[-34, -62, 1.2], [-20, -70, .8], [26, -60, 1], [44, -72, 1.5]]) { // ostrovy na obzoru
    const g = model(g => { add(g, puff, thin('#8cc987'), 0, 0, 0, [9, 4.4, 4]); add(g, puff, thin('#a3d694'), 5, -.6, 1, [6, 3, 3]); add(g, puff, thin('#f3d79c'), 1, -1.6, 2, [12, 1.8, 4]) })
    g.position.set(x, -.8, z); g.scale.setScalar(s); stage.add(g)
  }
  const cloud = model(g => { for (const [x, y, r] of [[0, 0, 1], [1, -.15, .75], [-1.05, -.12, .8], [.4, .42, .7], [-.45, .35, .62]]) add(g, puff, thin('#fffdf8'), x, y, 0, [r * 1.25, r * .72, r * .7]) })
  cloud.traverse(o => { o.receiveShadow = false })
  const clouds = Array.from({ length: 9 }, (_, i) => { const m = cloud.clone(); m.scale.setScalar(.9 + i % 3 * .5); stage.add(m); return { m, x: (i * 7.3) % 34 - 17, y: 6 + i * 3.1, z: -7 - i % 4 * 5 } })
  const night = group(stage), star = new THREE.Shape(Array.from({ length: 8 }, (_, i) => new THREE.Vector2(cos(i * PI / 4) * (i % 2 ? .3 : 1), sin(i * PI / 4) * (i % 2 ? .3 : 1))))
  stage.add(night)
  for (let i = 0; i < 70; i++) add(night, new THREE.ShapeGeometry(star), flat(any(['#fff6d0', '#ffffff', '#ffd9a0'])), (rnd() - .5) * 90, (rnd() - .5) * 48, 0, [.16 + rnd() * .22, .16 + rnd() * .22, 1])
  add(night, ball, flat('#fff1c4'), 13, 8, .4, [3, 3, .3]); add(night, ball, flat('#f2dca0'), 12.2, 8.8, .8, [.6, .6, .1]); add(night, ball, flat('#f2dca0'), 14, 7.2, .8, [.45, .45, .1])
  bake(night)

  // Kapybary do věže se slijí do pár sítí, takže jich může být kolik chce
  const kit = ['#dd9a58', '#b87c4a', '#e2a566', '#c79468', '#e9b878', '#a86f45', '#d79a62', '#cf8c5c'].map((fur, i) => {
    const c = capybara(fur)
    c.wear({ hat: ['none', 'flower', 'none', 'towel', 'none', 'none', 'none', 'none'][i], face: ['none', 'none', 'glasses', 'none', 'none', 'shades', 'none', 'none'][i], body: ['red', 'blue', 'none', 'yellow', 'green', 'purple', 'swim', 'none'][i], pet: 'none' })
    c.animate(1, 0, { sitting: true, emote: i % 3 === 1 ? 'sit' : null })
    return bake(c.root)
  })

  // Balon, ve kterém letí hráč a drží další kapybaru
  const ship = group(stage), c = capybara(), hull = group(ship), signs = new Map()
  for (let i = 0; i < 10; i++) add(hull, new THREE.SphereGeometry(1, 6, 18, i * PI / 5, PI / 5), i % 2 ? '#fff6e6' : ORANGE, 0, 4.75, 0, [1.75, 1.85, 1.75])
  add(hull, ball, LEAF, .28, 6.62, 0, [.42, .1, .22]).rotation.z = .35; add(hull, rod(.45, .3, .3, 16), DARKWOOD, 0, 2.95, 0)
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; add(hull, box(.36, .7, .08), i % 2 ? WOOD : PLANK, sin(a) * .64, 1.5, cos(a) * .64).rotation.y = a }
  add(hull, new THREE.TorusGeometry(.68, .07, 8, 28).rotateX(PI / 2), DARKWOOD, 0, 1.86, 0); add(hull, rod(.62, .62, .06, 20), WOOD, 0, 1.18, 0)
  for (const s of [-1, 1]) for (const z of [-.35, .35]) add(hull, horn([[s * .6, 1.85, z], [s * .5, 2.5, z * .8], [s * .4, 2.95, z * .6]], .025, .025, 4), DARKWOOD)
  add(hull, rod(.035, .035, .5, 6), DARKWOOD, 0, 1, 0); add(hull, new THREE.TorusGeometry(.13, .04, 8, 18), '#8b8f98', 0, .72, 0)
  bake(hull)
  ship.add(c.root)
  c.root.scale.setScalar(.72); c.root.position.y = 1.32

  let stack = [], falling = [], flags = [], cargo = null, view = 27, zoom = 1, camY = 5, reload = 0, wave = 0
  const pickNext = run => { cargo = kit[run.made++ % kit.length].clone(); ship.add(cargo); cargo.position.set(0, -1.52, 0); run.pace = .85 + run.rnd() * .35; run.wide = .8 + run.rnd() * .2 }
  return {
    scene: stage, camera, hero: ship.position, ending: 2.6, get top() { return stack.at(-1) }, // top pro zkušebního robota
    fit(aspect) { camera.aspect = aspect; camera.updateProjectionMatrix(); view = max(28, 4.7 / (Math.tan(15 * PI / 180) * aspect)) },
    start(run) {
      for (const s of [...stack, ...falling]) stage.remove(s.m)
      for (const f of flags) stage.remove(f)
      if (cargo) ship.remove(cargo)
      Object.assign(run, { made: 1, combo: 0, phase: run.rnd() < .5 ? 0 : PI, amp: 0 })
      stack = [{ m: kit[0].clone(), x: 0, tilt: 0, squash: 0 }]; falling = []; reload = wave = 0; zoom = 1
      stage.add(stack[0].m)
      c.wear({ ...outfit, pet: 'none' })
      pickNext(run)
      const marks = run.rivals.map(r => [`${r[0]} ${r[1]}`, r[1]])
      if (run.best) marks.push([`Tvůj rekord ${run.best}`, run.best])
      flags = marks.map(([text, n], i) => { // soupeři mají cedule na obláčcích
        if (!signs.has(text)) { const g = board(text, 3.5), m = cloud.clone(); m.position.set(0, 1.25, -1.1); m.scale.setScalar(1.3); g.add(m); signs.set(text, g) }
        const g = signs.get(text)
        g.position.set(i < 6 ? -3 : 3, rootY(n) - .4, -2.6)
        stage.add(g)
        return g
      })
    },
    tap() {
      if (run.state !== 'live' || !cargo || reload > 0) return
      stage.attach(cargo)
      falling.push({ m: cargo, v: 0, spin: 0, vx: 0 })
      cargo = null
      tone(500, 260, .18, 'sine')
    },
    step(run, dt, live) {
      const n = stack.length - 1, top = stack[n], calm = .5 ** min(run.combo, 3)
      if (live) {
        run.phase += dt * (1.2 + min(n, 50) * .028) * run.pace
        run.amp += (min(1.25, max(0, n - 4) * .045) * calm - run.amp) * min(1, dt * 1.5)
        reload -= dt
        if (!cargo && reload <= 0 && run.state === 'live' && !falling.some(f => !f.lost)) pickNext(run)
      }
      // Věž se kymácí, nejvíc nahoře
      const sway = sin(run.t * 1.25) * run.amp
      stack.forEach((s, i) => {
        s.squash = max(0, s.squash - dt * 4)
        const k = max(0, 1 - (n - i) / 9), x = s.x + sway * k
        s.m.position.x += (x - s.m.position.x) * min(1, dt * 16)
        s.m.position.y = rootY(i)
        s.m.rotation.z = s.tilt - sway * .05 * k
        s.m.scale.set(1 + s.squash * .12, 1 - s.squash * .16, 1 + s.squash * .12)
      })
      const baseX = top.x, topY = rootY(n + 1)
      if (live) for (const f of falling) {
        f.v += 27 * dt
        f.m.position.y -= f.v * dt; f.m.position.x += f.vx * dt; f.m.rotation.z += f.spin * dt
        if (!f.lost && f.m.position.y <= topY) {
          const dx = f.m.position.x - top.m.position.x
          if (abs(dx) < .88) { // sedí
            const spot = abs(dx) < .2
            run.combo = spot ? run.combo + 1 : 0
            stack.push({ m: f.m, x: top.x + (spot ? 0 : dx), tilt: spot ? 0 : -dx * .2, squash: 1 })
            for (const s of stack.slice(-4, -1)) s.squash = max(s.squash, .5)
            f.done = true
            run.score = stack.length - 1
            reload = .22
            const { x, z } = f.m.position
            gain(spot ? 2 : 1, x + 1.6, topY + 1.4, z)
            if (spot) { wave = .9; pop(run.combo > 1 ? `Paráda! ×${run.combo}` : 'Paráda!', x, topY + 3, z); tone(520 + run.combo * 70, 1040 + run.combo * 140, .22); spray.burst(x, topY + .3, z + .8, 12, '#ffdc45', 4) } else tone(260, 180, .1, 'sine')
            if (spot && run.combo % 5 === 0 && run.lives < 3) { run.lives++; pop('Kruh navíc!', x, topY + 4.2, z, true) }
          } else { f.lost = true; f.vx = sign(dx) * 2.2; f.spin = -sign(dx) * 3.4; f.v = 2; run.combo = 0; reload = .45; hurt() }
          break
        }
        if (f.m.position.y < -1.2 || f.m.position.y < topY - 22) { f.done = true; stage.remove(f.m); if (topY < 14) { spray.burst(f.m.position.x, -.3, 1, 18, '#ffffff', 6); tone(400, 90, .25, 'sine') } }
      }
      falling = falling.filter(f => !f.done)

      // Balon a hráč
      const last = stack.length - 1, high = rootY(last + 1), glide = min(1, dt * 5)
      ship.position.x = stack[last].x + sin(run.phase) * 3.1 * run.wide
      ship.position.y += (high + HANG + 1.52 - ship.position.y) * (run.t ? glide : 1)
      ship.rotation.z = -cos(run.phase) * .07
      wave = max(0, wave - dt)
      c.animate(dt, now, { emote: wave > 0 || run.state === 'ready' || run.state === 'done' ? 'wave' : null })
      spray.step(dt)

      // Kamera stoupá s věží a na konci ji ukáže celou
      const end = run.state === 'done' || run.state === 'over' && run.wait < 1.9, fits = max(1, (high / 2 + 3.5) / (view * Math.tan(15 * PI / 180)))
      zoom += ((end ? fits : 1) - zoom) * min(1, dt * 3.5)
      camY += ((end && fits > 1 ? high / 2 + .5 : high + 2.6) - camY) * (run.t ? min(1, dt * 3) : 1)
      camera.position.set(stack[last].x * .8, camY, view * zoom)
      let i = 0
      while (i < SKY.length - 2 && SKY[i + 1][0] < last) i++
      stage.background.lerpColors(SKY[i][1], SKY[i + 1][1], clamp((last - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1))
      night.position.set(camera.position.x, camY, -120) // až za mořem
      night.scale.setScalar(max(.001, (view * zoom + 120) / 70 * smoothstep(last, 22, 32)))
      for (const o of clouds) {
        if (o.y < camY - 13) o.y += 28
        if (o.y > camY + 16) o.y -= 28
        o.m.position.set((o.x + now * .35 + 200) % 36 - 18, max(o.y, 7), o.z)
      }
      lightAt(0, camY, 0)
    },
  }
}
