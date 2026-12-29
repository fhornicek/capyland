// ── Domov: nora ──────────────────────────────────────────────────────────────
import * as THREE from 'three'
import { now, me, aim, mini, den, inHome, building, set, keys, DIR } from '../state.js'
import { sin, cos, abs, PI, hypot, random, min, max, sign, floor, clamp, smoothstep, noise, rnd, any } from '../core/math.js'
import { outline, scene, VIEW } from '../core/render.js'
import { flat, add, group, ball, upright, box, rod, bead, thin, horn, slab, puff, rock, PAINT } from '../core/shapes.js'
import { WOOD, DARKWOOD, YUZU, LEAF } from '../core/colors.js'
import { bake } from '../core/bake.js'
import { save, owned, persist } from '../core/save.js'
import { tone } from '../core/sound.js'
import { $, bag } from '../ui/dom.js'
import { resize } from '../ui/view.js'
import { pop, toScreen, inside, label, announce } from '../ui/labels.js'
import { pick, face } from '../movement.js'
import { PETS } from '../models/pets.js'
import { tree, bush } from '../models/plants.js'
import { smoke, sliceMat } from '../models/things.js'
import { BATH, flowerAt } from '../models/furniture.js'
import { looks, look } from '../models/look.js'
import { model } from '../island/place.js'
import { newStage } from '../games/stage.js'
import { ROOM, FURN, area, fits } from './catalog.js'
import { tryStyle, shelfSide, build, select } from './build.js'
import { stopFish } from '../fishing/fishing.js'
import { stand, openBag } from '../shop/shop.js'

// Vlastní scéna jako minihry, ale chodí v ní sama postava hráče (me), takže fungují zprávy, emoty i šatna.
// Souřadnice: pole [i, j] má střed v x = i − 5.5, z = j − 3.5; dveře a zeď jsou vzadu (z = −4).
let way0 = null // kde hráč stál na ostrově
export function goHome() {
  if (mini || inHome) return
  stopFish()
  set({ den: den ?? makeDen(), inHome: true, aim: null, held: null })
  way0 = me.p.clone()
  me.target = me.goal = me.seat = me.emote = null
  me.route = []
  keys.clear()
  document.body.classList.add('home')
  $('home').title = 'Ven na ostrov'; $('home').setAttribute('aria-label', 'Ven na ostrov')
  den.enter()
  resize()
  announce('Tvoje nora')
  tone(320, 520, .2, 'sine')
}
export function goOut() {
  if (building) build(false)
  set({ inHome: false })
  den.leave()
  me.p.copy(way0)
  scene.add(me.root)
  document.body.classList.remove('home')
  $('home').title = 'Domů'; $('home').setAttribute('aria-label', 'Domů')
  resize()
  set({ zone: null }) // znovu ukáže název místa
  tone(520, 320, .2, 'sine')
}
$('home').onclick = e => { if (e.detail) e.currentTarget.blur(); inHome ? goOut() : goHome() }
$('out').onclick = () => den.exit()
$('edit').onclick = () => build(true)

function makeDen() {
  const { stage, lightAt } = newStage('#bfe8f0'), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 190), beat = [], home = save.home
  const hill = x => 4.35 + .95 * cos(x * .3) + .14 * sin(x * 1.3 + 1), grass = (a, b) => noise(a, b) > .5 ? '#93d063' : '#7cc057'
  cam.rotation.x = -VIEW.tilt
  lightAt(0, 0, 0)

  // Kopec v řezu: hliněné stěny, drn nahoře, pod podlahou zem s kameny a kořeny
  stage.add(model(g => {
    const clay = '#c48e60', edge = new THREE.Shape([[-7, -.3], [7, -.3], ...Array.from({ length: 41 }, (_, i) => [7 - i * .35, hill(7 - i * .35)])].map(p => new THREE.Vector2(...p)))
    add(g, new THREE.ExtrudeGeometry(edge, { depth: .8, bevelEnabled: false }), clay, 0, 0, -4.86)
    add(g, slab((u, v) => { const x = (u - .5) * 14.5; return [x, hill(x) + .2 - .3 * v ** 4 + .05 * sin(x * 4), -5.5 + v * (1.75 + .16 * sin(x * 2.7) + .1 * sin(x * 6))] }, 90, 8, .3, (u, v) => grass(u * 26, v * 3)), PAINT)
    for (const s of [-1, 1]) {
      const top = v => .5 + (hill(6.4) - .55) * (1 - smoothstep(v, .02, .62)), wall = slab((u, v) => [s * 6.42 + (u - .5) * .84, top(v), -4.8 + v * 9.2], 3, 40, 8), p = wall.attributes.position
      for (let i = 0; i < p.count; i++) p.setY(i, max(p.getY(i), -.3))
      wall.computeVertexNormals()
      add(g, wall, clay)
      add(g, slab((u, v) => [s * 6.52 + (u - .5) * (1.04 + .08 * sin(v * 31)), top(v) + .22 - .1 * abs(2 * u - 1) ** 3, -4.6 + v * 9.2], 6, 50, .24, (u, v) => grass(u * 3 + s * 9, v * 18)), PAINT)
    }
    const soil = (x, y, z) => new THREE.Color(z > -.34 ? '#86c65b' : z > -1 ? '#b27d52' : z > -1.75 ? '#9c6a45' : '#85583b')
    add(g, upright([[-3, 0, 2.6, 1.7, 2.4], [-2.2, 0, 5.4, 3.4, 2.8], [-1, 0, 7.2, 4.8, 3.6], [-.1, 0, 7.75, 5.5, 4.4]], { back: 3, front: 14, paint: soil }), PAINT)
    for (const [x, y, s] of [[-5.2, -.95, .5], [-2.6, -1.35, .38], [.6, -.9, .46], [3.4, -1.45, .55], [5.6, -.85, .34], [1.9, -2, .3], [-4, -1.9, .3]]) add(g, rock, any(['#b9b5ae', '#a7a5a3', '#c6beb2']), x, y, 4.75 + y * .75, [s, s * .72, s * .5])
    for (const x of [-3.6, -1.2, 1.3, 2.9]) add(g, horn([[x, -2.4, 2.2], [x + .3, -3.1, 2.4], [x - .1, -3.7, 2.2], [x + .2, -4.3 - x % 1, 2.3]], .11, .02, 14), '#8d6242')
    // trámy, podlahová lišta a kořeny nad nimi
    add(g, rod(.17, .17, 12.1, 14).rotateZ(PI / 2), DARKWOOD, 0, 3.6, -3.95); add(g, box(12, .26, .12), DARKWOOD, 0, .13, -3.98); add(g, box(12.6, .34, .34), WOOD, 0, -.14, 4.14)
    for (const x of [-5.88, -2.9, 5.88]) add(g, box(.24, 3.55, .18), WOOD, x, 1.77, -3.96)
    for (const [x, l] of [[-1.6, .5], [-1.35, .3], [2.7, .42], [4.6, .56], [4.85, .3], [-5.2, .36]]) add(g, horn([[x, 4.1, -4], [x + .08, 3.95 - l * .4, -3.86], [x - .05, 3.8 - l, -3.8]], .06, .015, 8), '#a5754c')
    for (const [x, z] of [[-6.4, 3.9], [6.5, 3.7], [-6.35, 1.8], [6.4, .9]]) for (let i = 0; i < 3; i++) flowerAt(g, x + (rnd() - .5) * .5, .86, z + (rnd() - .5) * .7, any(['#ffffff', '#ff9fbd', '#ffd84a']))
    const down = n => { const o = g.children.at(-1); o.position.y = n; return o }
    tree(3.4, -5.1, .82, 'yuzu', true); g.children.filter(o => o.position.z === -5.1).forEach(o => { o.position.y = hill(3.4) })
    bush(-3.9, -4.95, .8, 'hydrangea'); down(hill(-3.9) + .05); bush(.2, -5, .6, 'green'); down(hill(.2) + .1); bush(6, -5, .62, 'green'); down(hill(6) + .1)
    add(g, rod(.36, .42, 1.1, 14), '#b9b5ae', -1.7, hill(-1.7) + .6, -5); add(g, new THREE.TorusGeometry(.38, .09, 8, 22).rotateX(PI / 2), '#a5a29d', -1.7, hill(-1.7) + 1.15, -5)
  }))
  smoke(5, -1.7, hill(-1.7) + 1.2, -5, { r: .1, rise: 2.4, size: .22, grow: .5, alpha: .55, speed: .13, parent: stage, beat })
  const cloud = model(g => { for (const [x, y, r] of [[0, 0, 1], [1, -.15, .75], [-1.05, -.12, .8], [.4, .42, .7], [-.45, .35, .62]]) add(g, puff, thin('#fffdf8'), x, y, 0, [r * 1.25, r * .72, r * .7]) })
  cloud.traverse(o => { o.receiveShadow = o.castShadow = false })
  const clouds = Array.from({ length: 12 }, (_, i) => { const m = cloud.clone(); m.scale.setScalar(.8 + i % 3 * .45); stage.add(m); return { m, x: i * 9.7 % 44, y: -26 + i * 3.3 } })

  // Dveře jako plátek mandarinky
  const door = group(stage, -4.45, 1.3, -3.98)
  add(door, new THREE.CircleGeometry(1.12, 44), sliceMat(), 0, 0, .03); add(door, new THREE.TorusGeometry(1.18, .15, 12, 44), WOOD, 0, 0, .06)
  add(door, ball, '#ffcb5c', .72, -.05, .12, [.1, .1, .1]); add(door, box(1.7, .2, .7), '#b9b5ae', 0, -1.2, .4)
  bake(door)
  const paper = add(stage, new THREE.PlaneGeometry(ROOM.w, 3.5), look(home.paper), 0, 1.75, -4.03), floorMesh = add(stage, new THREE.PlaneGeometry(ROOM.w, ROOM.d).rotateX(-PI / 2), look(home.floor))
  floorMesh.castShadow = paper.castShadow = false

  // Mřížka a vybraná věc při zařizování
  const lines = []
  for (let i = 0; i <= ROOM.w; i++) lines.push(i - 6, .012, -4, i - 6, .012, 4)
  for (let j = 0; j <= ROOM.d; j++) lines.push(-6, .012, j - 4, 6, .012, j - 4)
  const net = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: '#4b2318', transparent: true, opacity: .28 }))
  const mark = add(stage, new THREE.PlaneGeometry(1, 1), flat('#ffa63d', { transparent: true, opacity: .5, depthWrite: false }))
  net.visible = mark.visible = false
  stage.add(net)

  // Věci: e = { id, x, z, r } z uložené hry a k ní model m; e.trial = jen na zkoušku, ještě není koupená
  let things = [], busy = new Uint8Array(ROOM.w * ROOM.d), pets = [], drag = null
  const bob = model(g => { add(g, ball, YUZU, 0, 0, 0, [.18, .17, .18]); add(g, bead, LEAF, .04, .16, 0, [.09, .025, .05]) })
  function setUp(e) { // model věci na její místo; pramen dostane páru a plovoucí yuzu
    e.m = look(e.id).clone(); settleDown(e); stage.add(e.m)
    if (e.id !== 'spring') return
    smoke(9, 0, BATH, 0, { r: 1.1, rise: 2.2, size: .16, grow: .3, parent: e.m, beat: e.beat = [] })
    for (const [x, z] of [[-.9, -.4], [.9, .6]]) { const b = bob.clone(); b.position.set(x, BATH, z); e.m.add(b); e.beat.push(() => { b.position.y = BATH + .02 + sin(now * 1.5 + x * 2) * .03 }) }
  }
  const middle = e => { const a = area(e); return new THREE.Vector3(a.x + a.w / 2 - 6, 0, a.z + a.d / 2 - 4) }
  function settleDown(e) { // postaví model podle polí
    middle(e).toArray().forEach((n, i) => e.m.position.setComponent(i, n))
    if (FURN[e.id].tab === 'wall') e.m.position.set(e.m.position.x, 2.12, -3.98)
    else e.m.rotation.y = -e.r * PI / 2
  }
  function survey() { // která pole jsou plná; kdo v nich zůstal stát, uhne
    busy.fill(0)
    for (const a of things.filter(e => !['rug', 'wall'].includes(FURN[e.id].tab)).map(area)) for (let j = a.z; j < a.z + a.d; j++) for (let i = a.x; i < a.x + a.w; i++) busy[j * ROOM.w + i] = 1
    for (const o of pets) if (o.seat?.bed) { o.seat = null; o.p.y = 0 }
    for (const o of [me, ...pets]) if (!o.seat && busy[cell(o.p)]) { const t = route(o.p, o.p); if (t.length) o.p.set(t.at(-1).x, 0, t.at(-1).z); o.trip = [] }
  }
  const cell = p => clamp(floor(p.z + 4), 0, ROOM.d - 1) * ROOM.w + clamp(floor(p.x + 6), 0, ROOM.w - 1)
  const at = c => new THREE.Vector3(c % ROOM.w - 5.5, 0, floor(c / ROOM.w) - 3.5)
  function route(from, to) { // cesta po volných polích na místo, které je k cíli nejblíž
    const start = cell(from), back = new Map([[start, -1]]), queue = [start]
    for (const c of queue) {
      const i = c % ROOM.w, j = floor(c / ROOM.w)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const x = i + a, z = j + b, k = z * ROOM.w + x
        if (x < 0 || z < 0 || x >= ROOM.w || z >= ROOM.d || back.has(k) || !busy[c] && (busy[k] || a && b && (busy[j * ROOM.w + x] || busy[z * ROOM.w + i]))) continue // kdo stojí v nábytku, smí ven
        back.set(k, c); queue.push(k)
      }
    }
    const open = queue.filter(c => !busy[c])
    if (!open.length) return []
    let end = open[0]
    for (const c of open) if (at(c).distanceTo(to) < at(end).distanceTo(to) - .001) end = c
    const cells = []
    for (let c = end; c !== -1 && c !== start; c = back.get(c)) cells.unshift(at(c))
    if (cell(to) === end) cells.length ? cells.splice(-1, 1, new THREE.Vector3(to.x, 0, to.z)) : cells.push(new THREE.Vector3(to.x, 0, to.z))
    const clear = (a, b) => { for (let k = 0; k <= 1; k += .06) if (busy[cell(new THREE.Vector3().lerpVectors(a, b, k))]) return false; return true }
    const out = []
    for (let p = from, i = 0; i < cells.length;) { // zbytečné rohy se vynechají
      let j = cells.length - 1
      while (j > i && !clear(p, cells[j])) j--
      out.push(p = cells[j]); i = j + 1
    }
    return out
  }
  const send = (o, to, then = null) => { o.trip = route(o.p, to); o.then = then; o.seat = null }
  function walk(o, speed, dt) { // jeden krok po cestě; vrací, jestli jde
    const t = o.trip[0]
    if (!t) { const then = o.then; o.then = null; then?.(); return false }
    const dx = t.x - o.p.x, dz = t.z - o.p.z, d = hypot(dx, dz), step = speed * dt
    if (d <= step) { o.p.x = t.x; o.p.z = t.z; o.trip.shift() } else { o.p.x += dx / d * step; o.p.z += dz / d * step; face(o, dx, dz, dt) }
    return true
  }
  function seatOf(e) { // místo k sezení ve světě
    const s = FURN[e.id].seat, m = middle(e), v = new THREE.Vector3(s.x, 0, s.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), -e.r * PI / 2)
    return { x: m.x + v.x, z: m.z + v.z, y: s.y, turn: (s.turn ?? 0) - e.r * PI / 2, lean: s.lean ?? 0 }
  }

  // Mazlíčci: všichni, které hráč má. Toulají se, spí v pelíšku, plavou a jdou se pomazlit
  const PACE = { duck: 1.5, turtle: .55, frog: 1.9, cat: 2.3 }
  function gather() {
    for (const o of pets) stage.remove(o.root)
    pets = Object.keys(PETS).filter(id => owned.has(id)).map((id, i) => {
      const root = group(stage, -2 + i * 1.6, 0, 1.5 + i % 2 * 1.4)
      PETS[id](root); bake(root)
      return { id, root, p: root.position, trip: [], then: null, seat: null, wait: 1 + i, love: 0, beat: random() * 6 }
    })
  }
  function idea(o) { // co bude mazlíček dělat dál
    const springs = things.filter(e => e.id === 'spring'), beds = things.filter(e => e.id === 'petbed' && !pets.some(p => p !== o && p.seat?.bed === e)), k = random()
    o.wait = 2 + random() * 5
    if (beds.length && k < .3) { const e = beds[random() * beds.length | 0], m = middle(e); send(o, m, () => { o.seat = { x: m.x, z: m.z, y: .16, bed: e, nap: true }; o.wait = 9 + random() * 8 }) }
    else if (springs.length && o.id !== 'cat' && k < .5) { const e = springs[random() * springs.length | 0], m = middle(e), { w, d } = area(e), a = random() * 6.3, x = m.x + cos(a) * (w - 2.2) / 2, z = m.z + sin(a) * (d - 1.9) / 2; send(o, new THREE.Vector3(x, 0, z), () => { o.seat = { x, z, y: BATH - .12, swim: true, bed: e }; o.wait = 6 + random() * 7 }) }
    else if (k > .8 && !me.seat) send(o, me.p.clone().add(new THREE.Vector3(random() - .5, 0, 1).multiplyScalar(1.2)))
    else send(o, new THREE.Vector3(random() * 11 - 5.5, 0, random() * 7 - 3.5))
  }
  function cuddle(o) {
    o.love = 1; o.trip = []; if (o.seat?.nap) o.wait = 1
    pop('♥', o.p.x, o.p.y + 1.3, o.p.z, false, 'heart')
    tone({ duck: 520, turtle: 260, frog: 180, cat: 760 }[o.id], { duck: 380, turtle: 330, frog: 300, cat: 1050 }[o.id], .16)
  }

  function point(e, plane) { pick.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); return plane && pick.ray.intersectPlane(plane, new THREE.Vector3()) }
  const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), WALL = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.98)
  const store3 = () => { home.put = things.filter(e => !e.trial).map(({ id, x, z, r }) => ({ id, x, z, r })); persist() }
  const remove = e => { stage.remove(e.m); things = things.filter(o => o !== e) }
  const api = {
    scene: stage, camera: cam, sel: null, get things() { return things }, get pets() { return pets },
    fit() { // pokoj se vejde nad lištu nebo nad panel s nábytkem; na nízkém okně je panel vpravo
      const side = shelfSide(), bar = side ? 0 : $(building ? 'build' : 'chat').offsetHeight + (building ? 0 : 44), room = innerHeight - bar - 8, k = max(13.9 / (innerWidth - side), 9.2 / room), c = 1.65 - (innerHeight - room - 8) / 2 * k
      cam.right = innerWidth * k / 2; cam.left = -cam.right; cam.top = innerHeight * k / 2; cam.bottom = -cam.top
      cam.position.set(side / 2 * k, sin(VIEW.tilt) * 80 + c * cos(VIEW.tilt), cos(VIEW.tilt) * 80 - c * sin(VIEW.tilt))
      cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    },
    enter() {
      if (looks.medals) delete looks.medals // mohla přibýt medaile
      for (const e of things) stage.remove(e.m)
      things = home.put.map(e => ({ ...e }))
      for (const e of things) setUp(e)
      me.p.set(-4.4, 0, -2.6); me.root.rotation.set(0, 0, 0, 'YXZ'); me.trip = []; me.then = null
      stage.add(me.root)
      gather(); survey()
      send(me, new THREE.Vector3(-3, 0, 1.5))
    },
    leave() { me.trip = []; me.then = null; me.seat = null; me.root.rotation.x = 0 },
    exit() { send(me, new THREE.Vector3(-4.45, 0, -3.4), goOut) },
    survey,
    // zařizování
    add(id) { // zkusí věc postavit co nejblíž středu
      const all = [], f = FURN[id]
      for (let z = 0; z < (f.tab === 'wall' ? 1 : ROOM.d); z++) for (let x = 0; x < ROOM.w; x++) all.push({ id, x, z, r: 0 })
      const e = all.filter(o => fits(things, o)).sort((a, b) => middle(a).distanceTo(new THREE.Vector3(0, 0, 1)) - middle(b).distanceTo(new THREE.Vector3(0, 0, 1)))[0]
      if (!e) return null
      setUp(e); things.push(e); survey()
      return e
    },
    remove(e) { remove(e); survey(); store3() },
    keep(e) { delete e.trial; store3() },
    turn(e) {
      const n = { ...e, r: (e.r + 1) % 4 }
      for (const [x, z] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-2, 0], [0, -2]]) if (fits(things.filter(o => o !== e), { ...n, x: e.x + x, z: e.z + z })) { Object.assign(e, { r: n.r, x: e.x + x, z: e.z + z }); settleDown(e); survey(); store3(); tone(500, 620, .07); return }
      tone(200, 150, .12)
    },
    shift(e, x, z) { if ((x !== e.x || z !== e.z) && fits(things.filter(o => o !== e), { ...e, x, z })) { e.x = x; e.z = z; settleDown(e); survey(); return true } },
    paint(tab, id) { (tab === 'paper' ? paper : floorMesh).material = look(id) },
    down(e) {
      point(e)
      const hits = pick.intersectObjects(building ? things.map(t => t.m) : [me.root, door, ...pets.map(p => p.root), ...things.map(t => t.m)]), root = o => { while (o.parent !== stage) o = o.parent; return o }, hit = hits[0] && root(hits[0].object)
      const thing = things.find(t => t.m === hit), spot = point(e, thing && FURN[thing.id].tab === 'wall' ? WALL : FLOOR)
      if (building) {
        if (thing) { const a = area(thing); drag = { e: thing, x: spot.x + 6 - a.x, z: spot.z + 4 - a.z } }
        if (thing || !api.sel?.trial && !tryStyle) select(thing ?? null)
        return
      }
      const pet = pets.find(p => p.root === hit)
      if (hit === me.root && !me.trip.length) return openBag()
      if (pet) return cuddle(pet)
      if (hit === door) return api.exit()
      if (thing?.id === 'spring') { const m = middle(thing), { w, d } = area(thing), q = hits[0].point, to = (v, c, n) => clamp(v, c - n / 2 + 1, c + n / 2 - 1); return send(me, q, () => { me.seat = { x: to(q.x, m.x, w), z: to(q.z, m.z, d), y: BATH - .95, turn: 0, lean: 0, swim: true } }) }
      if (thing?.id === 'gramophone') return send(me, middle(thing), () => $('music').click())
      if (thing && FURN[thing.id].seat) return send(me, middle(thing), () => { me.seat = seatOf(thing) })
      send(me, new THREE.Vector3(clamp(spot.x, -5.6, 5.6), 0, clamp(spot.z, -3.4, 3.6)))
    },
    move(e) {
      if (!drag) return
      const wall = FURN[drag.e.id].tab === 'wall', p = point(e, wall ? WALL : FLOOR)
      if (p) api.shift(drag.e, Math.round(p.x + 6 - drag.x), wall ? 0 : Math.round(p.z + 4 - drag.z))
    },
    up() { if (drag) { drag = null; store3() } },
    step(dt) {
      // hráč
      let dx = 0, dz = 0, moving = false
      if (!building) for (const k of keys) { dx += DIR[k][0]; dz += DIR[k][1] }
      if (dx || dz) {
        me.trip = []; me.then = me.seat = me.emote = null; set({ aim: null })
        const d = hypot(dx, dz), free = (x, z) => abs(x) < 5.7 && z > -3.6 && z < 3.75 && (!busy[cell({ x, z })] || busy[cell(me.p)])
        const x = me.p.x + dx / d * 6 * dt, z = me.p.z + dz / d * 6 * dt
        if (free(x + sign(dx) * .3, me.p.z)) me.p.x = x
        if (free(me.p.x, z + sign(dz) * .3)) me.p.z = z
        face(me, dx, dz, dt); moving = true
      } else if (!me.seat) moving = walk(me, 6, dt)
      const s = me.seat, lean = s?.lean ?? 0
      if (s) { me.p.x += (s.x - me.p.x) * min(1, dt * 10); me.p.z += (s.z - me.p.z) * min(1, dt * 10); const t = s.turn - me.root.rotation.y; me.root.rotation.y += Math.atan2(sin(t), cos(t)) * min(1, dt * 10) }
      else if (!moving && aim && !me.emote && !building) { const p = point(aim, FLOOR); if (hypot(p.x - me.p.x, p.z - me.p.z) > .7) face(me, p.x - me.p.x, p.z - me.p.z, dt) }
      me.p.y += ((s ? s.y + (s.swim ? sin(now * 2) * .03 : 0) : 0) - me.p.y) * min(1, dt * 12)
      me.root.rotation.x += (lean - me.root.rotation.x) * min(1, dt * 9)
      if (now > me.until) me.emote = null
      if (now > me.quiet) me.el.firstChild.hidden = true
      me.animate(dt, now, { walking: moving && 6, emote: me.emote, bathing: !!s?.swim, sitting: !!s && !s.swim, lean })

      // mazlíčci
      for (const o of pets) {
        const speed = PACE[o.id], going = !o.seat && walk(o, speed, dt), q = o.seat
        o.beat += dt * (going ? 1 : .25); o.love = max(0, o.love - dt)
        if (!going && (o.wait -= dt) < 0) idea(o)
        if (q) { o.p.x += (q.x - o.p.x) * min(1, dt * 5); o.p.z += (q.z - o.p.z) * min(1, dt * 5); if (q.nap && random() < dt * .5) pop('z', o.p.x + .3, o.p.y + 1, o.p.z, false, 'zzz') }
        const hop = going ? abs(sin(o.beat * { duck: 9, turtle: 5, frog: 6, cat: 12 }[o.id])) * { duck: .1, turtle: .02, frog: .5, cat: .07 }[o.id] : 0
        o.p.y += ((q ? q.y + (q.swim ? sin(now * 2 + o.beat) * .04 : 0) : 0) + hop + abs(sin(o.love * 9)) * .35 * o.love - o.p.y) * min(1, dt * 18)
        o.root.rotation.z = going && o.id !== 'frog' ? sin(o.beat * 9) * .08 : 0
        o.root.scale.y = q?.nap ? .82 + sin(now * 2) * .03 : 1 + sin(now * 3 + o.beat) * .012
      }
      for (const f of beat) f()
      for (const e of things) e.beat?.forEach(f => f())
      for (const o of clouds) o.m.position.set((o.x + now * .3) % 44 - 22, o.y, -16)

      // vybraná věc
      const e = api.sel
      net.visible = building; mark.visible = building && !!e
      if (e) {
        const a = area(e), wall = FURN[e.id].tab === 'wall', m = middle(e)
        mark.rotation.x = wall ? 0 : -PI / 2
        wall ? mark.position.set(m.x, 2.12, -3.99) : mark.position.set(m.x, .07, m.z)
        mark.scale.set(a.w, wall ? 2.1 : a.d, 1)
      }
    },
  }
  return api
}
export function playDen(dt) {
  den.step(dt)
  outline.render(den.scene, den.camera)
  label(me)
  toScreen($('out'), -4.45, 2.75, -3.9)
  const e = den.sel
  if (building && (e || tryStyle)) { // tlačítka pod věcí, vždycky nad panelem
    const el = $('tools'), side = shelfSide(), low = innerHeight - (side ? 0 : $('build').offsetHeight) - el.offsetHeight - 8
    if (e) { const a = area(e); toScreen(el, a.x + a.w / 2 - 6, FURN[e.id].tab === 'wall' ? 1 : 0, FURN[e.id].tab === 'wall' ? -3.9 : a.z + a.d - 3.8) } else { el.style.left = (innerWidth - side) / 2 + 'px'; el.style.top = low + 'px' }
    el.style.left = min(inside(parseFloat(el.style.left), el), innerWidth - side - el.offsetWidth / 2) + 'px'
    el.style.top = min(parseFloat(el.style.top), low) + 'px'
  }
  if (bag.open) stand.draw(dt)
}
