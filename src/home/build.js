// ── Domov: zařizování ────────────────────────────────────────────────────────
import { me, den, building, set, DIR } from '../state.js'
import { save, persist, earn } from '../core/save.js'
import { tone } from '../core/sound.js'
import { $, YUZU_ICON } from '../ui/dom.js'
import { resize } from '../ui/view.js'
import { pop } from '../ui/labels.js'
import { look, photos } from '../models/look.js'
import { TABS, FURN } from './catalog.js'

export let shelfTab = 'sit', tryStyle = null, cards = null // otevřená záložka, zkoušená stěna nebo podlaha, obrázky věcí
export const shelfSide = () => building && $('build').offsetHeight > innerHeight * .7 ? $('build').offsetWidth + 10 : 0 // kolik šířky zabírá panel na boku
const placed = id => den.things.filter(e => e.id === id && !e.trial).length, spare = id => (save.home.have[id] ?? 0) - placed(id)
export function build(on) {
  dropTrial()
  set({ building: on })
  document.body.classList.toggle('building', on)
  me.seat = me.then = null; me.trip = []
  den.survey()
  den.sel = null
  if (on) { cards ??= photos(Object.keys(FURN), look); drawTools(); fillBuild() }
  resize()
  $(on ? 'done' : 'edit').focus({ preventScroll: true })
  if (!on) $('edit').blur()
}
function dropTrial() { // co se nekoupilo, zmizí
  for (const e of [...den.things]) if (e.trial) den.remove(e)
  if (tryStyle) { den.paint(tryStyle.tab, save.home[tryStyle.tab]); tryStyle = null }
}
export function select(e) {
  if (tryStyle || den.sel?.trial && den.sel !== e) { dropTrial(); fillBuild() }
  den.sel = e
  drawTools()
}
function drawTools() { // tlačítka u vybrané věci
  const e = den.sel, id = e?.trial ? e.id : tryStyle?.id, price = id && FURN[id].price, missing = id ? price - save.yuzu : 0
  $('tools').hidden = !e && !tryStyle
  $('rotate').hidden = !e || FURN[e.id].tab === 'wall'
  $('stow').hidden = !e
  $('stow').textContent = e?.trial ? 'Nechci' : 'Uklidit'
  $('pay').hidden = !id
  $('pay').disabled = missing > 0
  $('pay').textContent = missing > 0 ? `Chybí ti ${missing} yuzu` : `Koupit za ${price} yuzu`
}
function fillBuild() {
  $('kinds').replaceChildren(...Object.entries(TABS).map(([tab, name]) => {
    const b = document.createElement('button')
    b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', tab === shelfTab)
    b.onclick = () => { shelfTab = tab; select(null); fillBuild(); $('goods').scrollLeft = 0 }
    return b
  }))
  const style = ['paper', 'floor'].includes(shelfTab), old = $('goods').scrollLeft
  $('goods').replaceChildren(...Object.keys(FURN).filter(id => FURN[id].tab === shelfTab).map(id => {
    const b = document.createElement('button'), img = new Image(), name = document.createElement('span'), info = document.createElement('small'), have = save.home.have[id] ?? 0
    b.type = 'button'
    img.src = cards[id]; img.alt = ''
    name.textContent = FURN[id].name
    if (style ? have : spare(id) > 0) info.textContent = style ? 'Máš' : `Máš ${spare(id)}×`
    else info.innerHTML = YUZU_ICON + FURN[id].price
    if (style) b.setAttribute('aria-pressed', (tryStyle?.id ?? save.home[shelfTab]) === id)
    b.append(img, name, info)
    b.onclick = () => take(id)
    return b
  }))
  $('goods').scrollLeft = old
}
export function take(id) { // vezme věc z truhly, nebo ji dá do pokoje na zkoušku
  const { tab } = FURN[id]
  dropTrial()
  den.sel = null
  if (tab === 'paper' || tab === 'floor') {
    den.paint(tab, id)
    if (save.home.have[id]) { save.home[tab] = id; persist() } else tryStyle = { tab, id }
  } else {
    const mine = spare(id) > 0, e = den.add(id)
    if (!e) { pop('Tady už není místo', 0, 2, 0, true); tone(200, 150, .15); return drawTools() }
    if (mine) den.keep(e); else e.trial = true
    den.sel = e
  }
  tone(520, 700, .08)
  drawTools(); fillBuild()
}
$('pay').onclick = () => {
  const e = den.sel, id = e?.trial ? e.id : tryStyle?.id
  if (!id || save.yuzu < FURN[id].price) return
  save.home.have[id] = (save.home.have[id] ?? 0) + 1
  if (tryStyle) { save.home[tryStyle.tab] = id; tryStyle = null } else den.keep(e)
  earn(-FURN[id].price) // uloží i pokoj
  tone(700, 1400, .2)
  drawTools(); fillBuild()
}
$('rotate').onclick = () => den.turn(den.sel)
$('stow').onclick = () => { const e = den.sel; den.sel = null; den.remove(e); tone(420, 260, .1); drawTools(); fillBuild() }
$('done').onclick = () => build(false)
export function homeKey(e) { // klávesy při zařizování
  if (e.key === 'Escape') { e.preventDefault(); return build(false) }
  const s = den.sel
  if (!s) return
  if (DIR[e.code]) { e.preventDefault(); if (den.shift(s, s.x + DIR[e.code][0], FURN[s.id].tab === 'wall' ? 0 : s.z + DIR[e.code][1]) && !s.trial) den.keep(s) }
  else if (e.code === 'KeyR' && FURN[s.id].tab !== 'wall') den.turn(s)
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); $('stow').click() }
}
