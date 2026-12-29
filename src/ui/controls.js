// ── Ovládání ─────────────────────────────────────────────────────────────────
import { now, me, held, mini, den, inHome, building, cast, set, keys, DIR } from '../state.js'
import { renderer } from '../core/render.js'
import { $, input, bag } from './dom.js'
import { say, emote } from '../actors.js'
import { walkTo, pick, ground } from '../movement.js'
import { miniKey } from '../games/games.js'
import { homeKey } from '../home/build.js'
import { stopFish, pull } from '../fishing/fishing.js'
import { openBag } from '../shop/shop.js'

const typing = () => document.activeElement === input
addEventListener('keydown', e => {
  if (bag.open || $('album').open || $('friends').open) return
  if (mini) return miniKey(e)
  if (building) return homeKey(e)
  if (typing()) { if (e.key === 'Escape') input.blur(); return }
  if (cast && e.key === 'Escape') return stopFish()
  if (cast && e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) pull(); return }
  if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); input.focus() }
  if (DIR[e.code]) { e.preventDefault(); keys.add(e.code) }
})
addEventListener('keyup', e => { keys.delete(e.code); if (cast && e.code === 'Space') cast.hold = false })
addEventListener('blur', () => keys.clear())
const canvas = renderer.domElement
canvas.addEventListener('pointermove', e => {
  if (mini) return mini.stage.aim?.(e)
  if (e.pointerType === 'mouse') set({ aim: { clientX: e.clientX, clientY: e.clientY } })
  if (inHome) return den.move(e)
  if (held) Object.assign(held, { clientX: e.clientX, clientY: e.clientY })
})
canvas.addEventListener('pointerdown', e => {
  if (mini) { mini.stage.aim?.(e); mini.stage.tap?.(); return }
  input.blur()
  if (inHome) return den.down(e)
  if (cast) return pull()
  const hit = ground(e)
  if (!me.target && pick.intersectObject(me.root).length) return openBag() // klik na sebe, jen když stojí
  walkTo(hit)
  set({ held: { clientX: e.clientX, clientY: e.clientY, since: now } })
})
for (const type of ['pointerup', 'pointercancel', 'blur']) addEventListener(type, () => { set({ held: null }); if (cast) cast.hold = false; den?.up() })
document.querySelector('form').addEventListener('submit', e => {
  e.preventDefault()
  if (input.value.trim()) say(me, input.value.trim())
  input.value = ''
  input.blur()
})
$('wave').onclick = () => emote(me, 'wave')
$('dance').onclick = () => emote(me, 'dance')
