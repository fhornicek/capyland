// ── Šatna a obchod ───────────────────────────────────────────────────────────
import * as THREE from 'three'
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js'
import { now, mini, keys } from '../state.js'
import { min } from '../core/math.js'
import { sun, SUN } from '../core/render.js'
import { outfit, save, owned, earn, dress } from '../core/save.js'
import { $, bag, YUZU_ICON, curtain } from '../ui/dom.js'
import { capybara } from '../models/capybara.js'
import { SIZE } from '../island/shape.js'
import { ITEMS, PRICE, SLOTS } from './catalog.js'

export let stand = null, shopping = false, trying = null // trying = [slot, id] věci, kterou si kapybara v obchodě zkouší
function buildStand() { // až při prvním otevření: vlastní malé plátno s kopií kapybary
  const r = new THREE.WebGLRenderer({ canvas: $('preview'), antialias: true, alpha: true })
  r.setPixelRatio(min(devicePixelRatio, 2))
  const fx = new OutlineEffect(r, { defaultThickness: .004, defaultColor: new THREE.Color('#4b2318').toArray() })
  fx.autoClear = true // OutlineEffect si ho sám nenastaví a plátno bez pozadí by se nemazalo
  const stage = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 30), c = capybara(), light = sun.clone()
  light.position.copy(SUN); light.target.position.set(0, 0, 0)
  stage.add(c.root, c.pet, light, new THREE.HemisphereLight('#ffffff', '#ffe2bd', 1.6))
  const shoot = (w, h, y, far, x = 0) => {
    r.setSize(w, h, false)
    cam.aspect = w / h; cam.updateProjectionMatrix()
    cam.position.set(x, y + far * .12, far); cam.lookAt(x, y, 0)
    fx.render(stage, cam)
  }
  c.animate(1, 0)
  c.root.rotation.y = -.35
  c.pet.position.set(.62, 0, .7); c.pet.rotation.y = -.5
  c.pet.scale.setScalar(1 / SIZE) // kapybara tu není zvětšená jako ve světě
  const thumbs = {}, FRAME = { body: [.93, 4.6], pet: [.47, 3.7, .62] }
  for (const slot in ITEMS) for (const id in ITEMS[slot]) {
    c.wear({ hat: 'none', face: 'none', body: 'none', pet: 'none', [slot]: id })
    c.animate(0, 0)
    c.root.visible = slot !== 'pet' || id === 'none'
    shoot(78, 78, ...FRAME[slot] ?? [1.8, 4])
    thumbs[slot + id] = r.domElement.toDataURL()
  }
  c.root.visible = true
  let x = 0
  $('preview').onpointerdown = e => { x = e.clientX; e.target.setPointerCapture(e.pointerId) }
  $('preview').onpointermove = e => { if (e.buttons) { c.root.rotation.y += (e.clientX - x) * .012; x = e.clientX } }
  return { c, thumbs, draw(dt) {
    c.animate(dt, now)
    shoot($('preview').clientWidth, $('preview').clientHeight, 1.2, 7.1)
  } }
}
function fillShelves() {
  $('slots').replaceChildren()
  for (const slot in ITEMS) {
    const ids = Object.keys(ITEMS[slot]).filter(id => shopping ? PRICE[id] : owned.has(id))
    if (!shopping && ids.length < 2) continue // jen „Nic“
    const h = document.createElement('h3'), grid = document.createElement('div')
    h.textContent = SLOTS[slot]
    h.id = 'slot-' + slot
    grid.className = 'items'
    for (const id of ids) {
      const b = document.createElement('button'), img = new Image(), tag = document.createElement('span')
      b.type = 'button'
      img.src = stand.thumbs[slot + id]; img.alt = ''
      tag.textContent = ITEMS[slot][id]
      b.append(img, tag)
      if (shopping) {
        const price = document.createElement('small')
        if (owned.has(id)) price.textContent = 'Máš'
        else price.innerHTML = YUZU_ICON + PRICE[id]
        b.append(price)
      }
      b.setAttribute('aria-pressed', shopping ? trying?.[1] === id : outfit[slot] === id)
      b.onclick = () => {
        if (shopping) { trying = [slot, id]; stand.c.wear({ ...outfit, [slot]: id }) }
        else { outfit[slot] = id; dress(); stand.c.wear(outfit) }
        for (const other of (shopping ? $('slots') : grid).querySelectorAll('button')) other.setAttribute('aria-pressed', other === b)
        offer()
      }
      grid.append(b)
    }
    $('slots').append(h, grid)
  }
  if (!shopping) {
    const p = document.createElement('p')
    p.textContent = 'Další věci koupíš na Yuzu tržišti. Tři čepice se dají jen vyhrát: dvě za zlato v minihrách, jedna za plné album ryb.'
    $('slots').append(p)
  }
}
function offer(message) { // co je pod zrcadlem
  const id = trying?.[1], missing = id ? PRICE[id] - save.yuzu : 0, buyable = shopping && id && !owned.has(id)
  $('buy').hidden = !buyable
  $('buy').disabled = missing > 0
  if (buyable) $('buy').textContent = `Koupit za ${PRICE[id]} yuzu`
  $('note').textContent = message ?? (!shopping ? 'Tažením kapybaru otočíš' : !id ? 'Vyber si věc a vyzkoušej si ji.' : !buyable ? 'Tohle už máš v šatně.'
    : missing > 0 ? `Chybí ti ${missing} yuzu. Vyděláš si je v minihrách.` : 'Líbí se ti?')
}
$('buy').onclick = () => {
  const [slot, id] = trying ?? []
  if (!id || owned.has(id) || save.yuzu < PRICE[id]) return
  owned.add(id)
  earn(-PRICE[id])
  outfit[slot] = id
  dress()
  fillShelves()
  offer('Koupeno! Už to máš na sobě.')
  $('close').focus() // tlačítko Koupit zmizelo
}
export function openBag(slot) { // bez parametru šatna, se slotem obchod nalistovaný na danou polici
  if (mini) return
  stand ??= buildStand()
  shopping = !!slot
  trying = null
  const title = shopping ? 'OBCHOD' : 'ŠATNA'
  curtain($('bag-title'), title)
  bag.classList.toggle('shop', shopping)
  stand.c.wear(outfit)
  fillShelves()
  offer()
  keys.clear()
  bag.showModal()
  $('slots').scrollTop = shopping ? $('slot-' + slot).offsetTop - $('slots').offsetTop : 0
}
$('open').onclick = () => openBag()
$('close').onclick = () => bag.close()
