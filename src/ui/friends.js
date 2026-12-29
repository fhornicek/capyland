// ── Příchod na ostrov a kamarádi ─────────────────────────────────────────────
import { load, store, outfit, owned, dress, persist } from '../core/save.js'
import { $, curtain } from './dom.js'
import { online, net, friends, onNet, join } from '../net/net.js'
import { HOODIES, capybara } from '../models/capybara.js'
import { photos } from '../models/look.js'
import { ITEMS } from '../shop/catalog.js'

// Poprvé si každý vybere jméno a mikinu, pak už se připojuje sám. Stejné okno potom ukazuje, kdo na ostrově je.
const box = $('friends'), saved = load('capyland-name')
let listed = ''
net.name = typeof saved === 'string' ? saved.trim().slice(0, 14) : ''

function draw() {
  const { state } = net
  $('crew').hidden = state === 'off'
  $('crew').textContent = { joining: 'Připojuji…', on: `Kamarádi: ${friends.size}`, lost: 'Spojení vypadlo…', fail: 'Nejde se připojit' }[state]
  $('crew-note').textContent = state === 'fail' ? 'Ke kamarádům se nejde připojit. Zkus stránku načíst znovu, zatím můžeš hrát bez nich.' : friends.size ? 'Na ostrově s tebou jsou:' : 'Zatím tu nikdo další není.'
  const names = [...friends.values()].map(a => a.data.name)
  if (listed !== (listed = names.join('\n'))) $('crew-list').replaceChildren(...names.map(n => { const li = document.createElement('li'); li.textContent = n; return li }))
}
function buildHoodies() {
  const c = capybara()
  c.animate(1, 0)
  c.root.rotation.y = .2
  const pics = photos(Object.keys(HOODIES), body => {
    c.wear({ hat: 'none', face: 'none', body, pet: 'none' })
    const m = c.root.clone(), hidden = [] // schované čepice by obrázek zmenšily
    m.traverse(o => { if (!o.visible) hidden.push(o) })
    for (const o of hidden) o.removeFromParent()
    return m
  })
  $('hoodies').append(...Object.keys(HOODIES).map(id => {
    const label = document.createElement('label'), radio = document.createElement('input'), img = new Image()
    Object.assign(radio, { type: 'radio', name: 'hoodie', value: id, checked: outfit.body === id })
    img.src = pics[id]; img.alt = ITEMS.body[id]
    label.append(radio, img)
    return label
  }))
}
function open() {
  const first = !net.name
  box.classList.toggle('first', first)
  box.setAttribute('closedby', first ? 'none' : 'any')
  curtain($('friends-title'), first ? 'CAPYLAND' : 'KAMARÁDI')
  $('hop').textContent = first ? 'Na ostrov!' : 'Přejmenovat'
  $('nick').value = net.name
  if (first) buildHoodies()
  draw()
  box.showModal()
}
function hop() {
  const name = $('nick').value.trim().slice(0, 14)
  if (!name) return $('nick').focus()
  const body = !net.name && box.querySelector(':checked')?.value // první mikina je zadarmo, další už v šatně a na tržišti
  store('capyland-name', net.name = name)
  if (body) { owned.add(outfit.body = body); dress(); persist() }
  box.close()
  if (net.state === 'off') join()
}
export function arriveOnline() { // volá main.js, až ostrov stojí
  if (!online) return
  onNet(draw)
  $('crew').onclick = e => { if (e.detail) e.currentTarget.blur(); open() }
  $('hop').onclick = hop
  $('nick').onkeydown = e => { if (e.key === 'Enter') hop() }
  $('friends-shut').onclick = () => box.close()
  box.oncancel = e => { if (!net.name) e.preventDefault() } // Esc v prohlížečích, které neumí closedby
  net.name ? join() : open()
}
