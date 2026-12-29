// ── Minihra: Divoká řeka ─────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, run, keys } from '../state.js'
import { sin, cos, abs, PI, hypot, random, min, max, sign, floor, clamp, lerp, smoothstep, dice, rnd } from '../core/math.js'
import { toon, flat, add, group, ball, cone, box, rod, bead, thin, horn, slab, rock } from '../core/shapes.js'
import { INK, WOOD, DARKWOOD, PLANK, YUZU, ORANGE, LEAF } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { outfit } from '../core/save.js'
import { tone } from '../core/sound.js'
import { pop } from '../ui/labels.js'
import { pick } from '../movement.js'
import { capybara } from '../models/capybara.js'
import { tree, bush, flower, boulder, bamboo } from '../models/plants.js'
import { lantern, stoneLantern } from '../models/things.js'
import { rgb, world, GLSL, TURF, waterMesh } from '../island/ground.js'
import { model } from '../island/place.js'
import { hurt, gain, newStage, buoy, board, sparks } from './stage.js'

// d = ujeté metry (ve scéně −z), u = kolik metrů od středu řeky. Trať závisí jen na run.rnd a d, takže je pro stejný den všude stejná.
const BANK = 4.7, LANE = 1.6
const bend = z => 3.2 * sin(z * .045) + 2 * sin(z * .0173 + 1) // zákruty; totéž je v shaderech jako BEND
const BEND = 'float bend(float z) { return 3.2 * sin(z * .045) + 2. * sin(z * .0173 + 1.); }'
const SHORE = `${BANK} - abs(p.x - 3.2 * sin(p.y * .045) - 2. * sin(p.y * .0173 + 1.))`
const rush = d => 10 + 12 * (1 - Math.exp(-d / 700)) // rychlost proudu
export function makeRiver() {
  const { stage, lightAt } = newStage('#8fd5ea'), look = d => far * (1 + .3 * min(1, d / 1200)), camera = new THREE.PerspectiveCamera(46, 1, 1, 190), PITCH = .56, WATER = -.32, AHEAD = 82
  camera.rotation.x = -PITCH
  let far = 13 // odstup kamery; s rychlostí roste, ať je vidět dál dopředu

  // Břehy: pás, který jede s hráčem; zákruty dělá až vertex shader
  const geo = new THREE.PlaneGeometry(2, 128, 110, 64).rotateX(-PI / 2), p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getX(i), u = sign(t) * (abs(t) * 9 + t ** 4 * 75) // u vody hustší
    p.setX(i, u); p.setY(i, -1.3 + 1.3 * smoothstep(abs(u), BANK - .9, BANK + .5))
  }
  geo.computeVertexNormals()
  const soil = new THREE.MeshLambertMaterial({ color: new THREE.Color(1.22, 1.2, 1.16) })
  soil.userData.outlineParameters = { visible: false }
  soil.onBeforeCompile = s => {
    Object.assign(s.uniforms, world)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; ${BEND}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.)).xyz; transformed.x += bend(vAt.z); vAt.x = transformed.x;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; ${GLSL}${TURF}`).replace('#include <map_fragment>', `
      vec2 p = vAt.xz; float s = ${SHORE}, mid = noise(p * .9 + fbm(p * .17) * 4.), lawn = -s - .95 + (noise(p * .8 + 3.) - .5) * 1.1 + (noise(p * 2.7) - .5) * .5;
      vec3 c = mix(beach(p), ${rgb('#dcb67c')}, smoothstep(-.45, -.25, s + (mid - .5) * .3) * .8);
      c = mix(c * mix(vec3(1.), vec3(.86, .83, .84), smoothstep(-.3, -.05, lawn)), mix(${rgb('#5f9f47')}, meadow(p, fbm(p * .17), mid), smoothstep(.1, .16, lawn)), smoothstep(-.02, .02, lawn));
      diffuseColor.rgb *= mix(c, ${rgb('#cfe0b4')}, smoothstep(0., .5, s) * .5);`)
  }
  const shore = add(stage, geo, soil)
  shore.castShadow = false; shore.frustumCulled = false; shore.renderOrder = .5
  const water = waterMesh(new THREE.PlaneGeometry(24, 128), WATER, SHORE, ['#8fe6df', '#6ad6de', '#46b3d3', '#e2fffa'], .45, stage)
  water.frustumCulled = false

  // Modely
  const foam = (g, r, k = 1) => add(g, new THREE.RingGeometry(r * .8, r * 1.12, 28).rotateX(-PI / 2), flat('#ffffff'), 0, .03, 0, [1, 1, k])
  const kit = {
    rock: model(g => { boulder(0, 0, .92, true, -.1); boulder(.5, .35, .42, false, -.08); foam(g, 1.02, .9) }),
    rock2: model(g => { boulder(0, 0, .85, false, -.05); boulder(-.45, -.1, .6, true, -.02); foam(g, 1, .85) }),
    log: model(g => {
      add(g, rod(.34, .38, 2.9, 14).rotateZ(PI / 2), WOOD, 0, .12, 0)
      for (const s of [-1, 1]) { add(g, rod(.35, .35, .06, 16).rotateZ(PI / 2), '#e9c792', s * 1.45, .12, 0); add(g, rod(.18, .18, .08, 14).rotateZ(PI / 2), '#c98f5b', s * 1.46, .12, 0) }
      add(g, horn([[.4, .3, 0], [.6, .7, .1], [.55, .95, .1]], .12, .06, 6), WOOD); for (const [x, s] of [[.55, .16], [.7, .11]]) add(g, ball, LEAF, x, 1, .1, [s, .05, .1])
      add(g, rock, thin('#8db267'), -.5, .38, 0, [.55, .14, .3])
      add(g, box(3.3, .02, .16), flat('#ffffff'), 0, .02, .42)
    }),
    croc: model(g => {
      const green = toon('#6fb35c'), pale = '#d8e8a4'
      add(g, ball, green, -.25, .1, 0, [.95, .34, .5]); add(g, ball, green, .75, .16, 0, [.42, .3, .4]); add(g, ball, green, 1.2, .1, 0, [.5, .17, .3]); add(g, ball, pale, 1.2, .0, 0, [.52, .12, .28])
      add(g, horn([[-1, .1, 0], [-1.5, .1, .1], [-1.95, .12, -.12]], .24, .05, 8), green)
      for (let i = 0; i < 7; i++) add(g, cone, '#4f9145', .3 - i * .27, .47 - abs(i - 2) * .045, 0, [.1, .2, .08])
      for (const s of [-1, 1]) { add(g, ball, green, .72, .45, s * .2, [.16, .17, .14]); add(g, ball, flat('#fffdf5'), .8, .48, s * .22, [.1, .12, .1]); add(g, ball, flat(INK), .88, .49, s * .23, [.045, .08, .05]); add(g, bead, flat(INK), 1.6, .24, s * .09, [.03, .03, .03])
        for (let i = 0; i < 3; i++) add(g, cone, flat('#ffffff'), 1.05 + i * .17, .04, s * .27, [.04, .1, .04]).rotation.x = PI }
      foam(g, 1.15, .6)
    }),
    dam: model(g => {
      for (let i = 0; i < 9; i++) { const x = -BANK - .2 + i * 1.22; add(g, rod(.15, .18, 1.5, 9), DARKWOOD, x, .15, -.25); add(g, ball, '#fff6e6', x, .92, -.25, [.17, .09, .17]) }
      for (const [y, c] of [[.05, WOOD], [.42, PLANK], [.72, WOOD]]) add(g, rod(.21, .21, BANK * 2 + .8, 12).rotateZ(PI / 2), c, 0, y, 0)
      for (let i = 0; i < 7; i++) add(g, box(.7, .22, .06), flat(i % 2 ? '#fff6e6' : '#ef5f59'), -4.2 + i * 1.4, .5, .24)
      add(g, box(BANK * 2 + .6, .02, .22), flat('#ffffff'), 0, .02, .36)
    }),
    ramp: model(g => {
      add(g, slab((u, v) => [(u - .5) * 2.9, .92 - v * .98, (v - .5) * 2.7], 6, 9, .14, (u, v) => floor(v * 9) % 2 ? PLANK : '#c8935d'), toon('#ffffff', { vertexColors: true }))
      for (const s of [-1, 1]) add(g, horn([[s * 1.4, 1.02, -1.35], [s * 1.4, .06, 1.35]], .1, .1, 3), '#ef5f59')
      for (const z of [-.55, .25]) for (const s of [-1, 1]) { const a = add(g, box(.78, .03, .24), flat('#ffdc45'), s * .3, .47 - z * .36, z); a.rotation.set(.35, s * .62, 0, 'XYZ') }
      for (const s of [-1, 1]) add(g, rod(.1, .1, 1.1, 8), DARKWOOD, s * 1.25, .35, -1.15)
      add(g, box(3.1, .02, .16), flat('#ffffff'), 0, .03, 1.5)
    }),
    yuzu: model(g => { add(g, ball, YUZU, 0, 0, 0, [.31, .28, .31]); add(g, ball, LEAF, .1, .3, 0, [.15, .04, .08]).rotation.z = .4 }),
    tangerine: model(g => { add(g, ball, ORANGE, 0, .05, 0, [.46, .4, .46]); add(g, ball, LEAF, .14, .47, 0, [.2, .05, .11]).rotation.z = .4 }),
    line: model(g => { for (let i = 0; i < 13; i++) add(g, ball, i % 2 ? '#fff6e6' : '#ef5f59', -4.5 + i * .75, .04, 0, [.17, .15, .17]) }),
  }
  const trees = [() => tree(0, 0, 1, 'sakura', true), () => tree(0, 0, 1, 'leaf', true), () => tree(0, 0, 1.1, 'orange', true), () => tree(0, 0, 1, 'yuzu', true), () => tree(0, 0, 1.15, 'sakura', true)].map(model)
  const small = [() => bush(0, 0, 1, 'green'), () => bush(0, 0, 1, 'hydrangea'), () => bush(0, 0, .9, 'hydrangea'), () => lantern(0, 0), () => stoneLantern(0, 0), () => boulder(0, 0, .9, true),
    () => { for (const x of [-.5, 0, .45]) bamboo(x, x * .6, .9) }, () => { for (let i = 0; i < 9; i++) flower((rnd() - .5) * 2, (rnd() - .5) * 1.6, i % 2 ? '#ff9fbd' : '#ffffff', i % 3 ? 'daisy' : 'tulip') },
    () => { for (let i = 0; i < 9; i++) flower((rnd() - .5) * 2, (rnd() - .5) * 1.6, i % 2 ? '#ffd84a' : '#c5a6f5', 'daisy') }].map(model)

  const c = capybara(), rider = group(stage), ring = bake(buoy(rider, 0, .1, 0)), spray = sparks(stage), signs = new Map()
  rider.add(c.root)
  c.root.position.y = -.2
  let things = [], decor = [], sidewalk = 0, cheer = 0, spin = 0, shake = 0
  const place = (m, d, u, y) => { m.position.set(bend(-d) + u, y, -d); stage.add(m); return m }
  const thing = (kind, d, u, o) => things.push({ kind, d, u, y: WATER, m: place(kit[kind].clone(), d, u, WATER), ...o })
  const flyDam = d => rush(d) * .36 // jak daleko za prknem stojí hráz, aby ji skok vždycky přeletěl

  function plan(run) { // naplánuje další řádek překážek; vždycky zbude pruh, do kterého se dá stihnout dojet
    const d = run.next, hard = min(1, d / 900), roll = run.rnd(), from = run.lane, before = run.row
    run.row = d
    run.next += rush(d) * lerp(1.15, .74, hard)
    if (d > 170 && roll < .1 && run.calm > 5) { // prkno a hráz
      const lane = run.lane = clamp(from + floor(run.rnd() * 3) - 1, -1, 1)
      run.calm = 0
      thing('ramp', d, lane * LANE)
      thing('dam', d + 1.35 + flyDam(d), 0)
      for (let i = 0; i < 4; i++) { const t = .12 + i * .16; thing('yuzu', d + 1 + rush(d) * t, lane * LANE, { y: WATER + .5 + 8 * t - 10 * t * t }) }
      run.next += rush(d) * .95
      return
    }
    run.calm++
    const lane = run.lane = clamp(from + floor(run.rnd() * 5) - 2, -2, 2)
    if (d > 90 && roll > .86) { // krokodýl plave přes celou řeku, ale když k němu hráč dojede, je na druhé straně než volný pruh
      const at = Math.asin((lane ? -sign(lane) : run.rnd() < .5 ? -1 : 1) * (lane ? .35 + run.rnd() * .65 : 1))
      thing('croc', d, 0, { swim: (run.rnd() < .5 ? at : PI - at) - d * .11 })
    }
    else for (let i = -2; i <= 2; i++) {
      if (i === lane || run.rnd() > lerp(.34, .74, hard)) continue
      if (i < 2 && i + 1 !== lane && run.rnd() < .3) { thing('log', d, (i + .5) * LANE); i++ }
      else thing(run.rnd() < .5 ? 'rock' : 'rock2', d, i * LANE)
    }
    const prize = run.rnd()
    if (prize < .36) for (let i = 1; i < 4; i++) thing('yuzu', lerp(before, d, i / 4), lerp(from, lane, i / 4) * LANE, { y: WATER + .42 })
    else if (prize > .93) thing('tangerine', d, lane * LANE, { y: WATER + .4 })
  }
  function grow(run) { // porost na březích
    while (sidewalk < run.d + AHEAD) {
      for (const s of [-1, 1]) {
        if (run.moss() < .62) decor.push({ d: sidewalk, m: place(small[run.moss() * small.length | 0].clone(), sidewalk, s * (BANK + 1.5 + run.moss() * 2), 0) })
        for (let i = 0; i < 2; i++) if (run.moss() < .8) {
          const d = sidewalk + run.moss() * 3, m = place(trees[run.moss() * trees.length | 0].clone(), d, s * (BANK + 4.4 + i * 7 + run.moss() ** 1.4 * (i ? 26 : 5)), 0)
          m.rotation.y = run.moss() * 6
          decor.push({ d, m })
        }
      }
      sidewalk += 4.2
    }
  }
  return {
    scene: stage, camera, hero: rider.position, get things() { return things }, // things pro zkušebního robota
    fit(aspect) { camera.aspect = aspect; camera.updateProjectionMatrix(); far = max(13, 4.9 / (Math.tan(23 * PI / 180) * aspect)) },
    start(run) {
      for (const o of [...things, ...decor]) stage.remove(o.m)
      things = []; decor = []
      sidewalk = -14; cheer = spin = shake = 0
      Object.assign(run, { d: 0, u: 0, side: 0, aim: 0, y: 0, vy: 0, flow: .3, safe: 0, next: 34, row: 24, lane: 0, calm: 0, moss: dice(77) })
      c.wear({ ...outfit, pet: 'none' })
      const marks = run.rivals.map(r => [`${r[0]} ${r[1]} m`, r[1]])
      if (run.best) marks.push([`Tvůj rekord ${run.best} m`, run.best])
      for (const [text, d] of marks) {
        if (!signs.has(text)) { const g = board(text, 4.6); for (const s of [-1, 1]) add(g, rod(.08, .1, 2.6, 8), DARKWOOD, s * 1.9, 1.25, -.12); g.rotation.x = -.25; signs.set(text, g) }
        decor.push({ d, m: place(signs.get(text), d, BANK + 2.9, 0) }, { d, m: place(kit.line.clone(), d, 0, WATER) })
      }
    },
    aim(e) { // kam ukazuje prst nebo myš, tam kapybara jede
      if (!run) return
      pick.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 0), camera)
      const { origin, direction } = pick.ray, k = (rider.position.z - origin.z) / direction.z
      run.aim = clamp(origin.x + direction.x * k - bend(rider.position.z), -BANK + 1, BANK - 1)
    },
    step(run, dt, live) {
      const go = live && run.state === 'live'
      if (live) {
        run.flow = go ? min(1, run.flow + dt * .75) : run.flow * (1 - dt * 1.6)
        run.d += rush(run.d) * run.flow * dt
        const key = (keys.has('ArrowRight') || keys.has('KeyD')) - (keys.has('ArrowLeft') || keys.has('KeyA')), want = key ? key * 8.5 : clamp((run.aim - run.u) * 9, -10, 10)
        if (key) run.aim = run.u
        run.side += ((go ? want : 0) - run.side) * min(1, dt * 14)
        run.u = clamp(run.u + run.side * dt, -BANK + 1, BANK - 1)
        run.safe -= dt
        if (run.y > 0 || run.vy) {
          run.vy -= 20 * dt; run.y += run.vy * dt
          if (run.y <= 0) { run.y = run.vy = 0; spray.burst(rider.position.x, WATER, rider.position.z, 16); tone(300, 120, .15, 'sine') }
        }
      }
      if (go) {
        run.score = floor(run.d)
        while (run.next < run.d + AHEAD) plan(run)
      }
      grow(run)
      const z = -run.d, x = bend(z) + run.u
      for (const o of things) {
        if (o.swim !== undefined) { const a = run.d * .11 + o.swim; o.u = sin(a) * 2.9; o.m.position.x = bend(-o.d) + o.u; o.m.rotation.y = cos(a) > 0 ? 0 : PI }
        if (o.kind === 'yuzu' || o.kind === 'tangerine') { o.m.rotation.y = now * 2 + o.d; o.m.position.y = o.y + sin(now * 3 + o.d) * .06 }
        const dd = o.d - run.d, du = abs(o.u - run.u)
        if (!go || o.gone || dd > 2 || dd < -2) continue
        if (o.kind === 'yuzu' || o.kind === 'tangerine') {
          if (hypot(dd, du) < 1.15 && abs(o.y - WATER - run.y) < 1.3) { o.gone = true; o.m.visible = false; const n = o.kind === 'yuzu' ? 1 : 5; gain(n, x, 1.9 + run.y, z); spray.burst(x, .6 + run.y, z, 5, '#ffdc45', 3, .55) }
          continue
        }
        if (o.kind === 'ramp') { if (run.y === 0 && du < 1.6 && abs(dd) < 1.1) { run.vy = 8; run.y = .01; o.gone = true; cheer = 1; tone(300, 900, .3) } continue }
        const hit = o.kind === 'dam' ? abs(dd) < .55 : o.kind === 'log' ? du < 1.85 && abs(dd) < .8 : o.kind === 'croc' ? du < 1.5 && abs(dd) < .95 : hypot(du, dd) < 1.22
        if (hit && run.y < .75 && run.safe <= 0) {
          run.safe = 1.7; run.flow = .4; shake = .4; spin = 2 * PI
          spray.burst(x, .2, z, 20, '#ffffff', 5)
          hurt()
        } else if (dd < -.9 && !hit) {
          o.gone = true
          if (run.safe <= 0 && run.y < .3 && (o.kind === 'rock' || o.kind === 'rock2') && du < 1.5) { run.yuzu++; pop('Těsně! +1', x, 2.2, z); tone(900, 1300, .08) }
        }
      }
      const ahead = o => o.d > run.d - 18 || void stage.remove(o.m)
      things = things.filter(ahead); decor = decor.filter(ahead)

      // Kapybara na kruhu
      cheer = max(0, cheer - dt); spin = max(0, spin - dt * 9); shake = max(0, shake - dt)
      rider.position.set(x, WATER + run.y + sin(now * 2.4) * .04, z)
      const turn = (go ? PI - run.side * .035 : .35) + spin
      rider.rotation.y += (turn - rider.rotation.y) * min(1, dt * 9)
      rider.rotation.z = -run.side * .03 * (go ? 1 : 0) + sin(now * 1.9) * .03
      rider.rotation.x = run.vy * .035 + sin(now * 2.3) * .025
      rider.visible = !(run.safe > 0 && go && floor(now * 12) % 2)
      c.animate(dt, now, { sitting: true, emote: cheer > 0 || run.state === 'ready' || run.state === 'done' ? 'wave' : null })
      if (go && run.y === 0 && random() < dt * 30) spray.burst(x + (random() - .5) * 1.7, WATER, z + .9, 1, '#ffffff', 1.6, .55)
      spray.step(dt)

      shore.position.z = -floor(run.d / 2) * 2 - 38
      water.position.z = z - 38
      const k = 1 - Math.exp(-dt * 6), cx = bend(z - 5) + run.u * .3
      camera.position.x += (cx - camera.position.x) * (run.t ? k : 1)
      camera.position.y = sin(PITCH) * look(run.d) + 1 + (random() - .5) * shake
      camera.position.z = z - far * .27 + cos(PITCH) * look(run.d)
      lightAt(camera.position.x, 0, z - 9)
    },
  }
}
