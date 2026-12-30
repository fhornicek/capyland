// ── Spuštění a hlavní smyčka ─────────────────────────────────────────────────
import { now, me, held, zone, mini, run, den, inHome, cast, set } from './state.js'
import { sin, hypot, min } from './core/math.js'
import { renderer, outline, scene, camera } from './core/render.js'
import { outfit, save, owned, showPurse, earn } from './core/save.js'
import { $, bag } from './ui/dom.js'
import { follow, resize } from './ui/view.js'
import { label, arrive } from './ui/labels.js'
import { placeSpots } from './ui/spots.js'
import { actors, actor } from './actors.js'
import { walkTo, travel, marker, ground, step } from './movement.js'
import { ZONES } from './island/shape.js'
import { world } from './island/ground.js'
import { ticks } from './island/place.js'
import { buildIsland } from './island/island.js'
import { GAMES } from './games/catalog.js'
import { enter, begin, playMini } from './games/games.js'
import { FURN } from './home/catalog.js'
import { build, take } from './home/build.js'
import { goHome, goOut, playDen } from './home/den.js'
import { FISH } from './fishing/catalog.js'
import { goFish, pull, stepFish } from './fishing/fishing.js'
import { stand } from './shop/shop.js'
import { share, friends, net } from './net/net.js'
import './ui/controls.js'
import { arriveOnline } from './ui/friends.js'
import './fishing/album.js'

await buildIsland()
set({ me: actor('Ty', 0, 4.5, { npc: false, ...outfit }) })
showPurse()
addEventListener('resize', resize)
resize()
arriveOnline()

let last = 0, frame = 0
renderer.setAnimationLoop(ms => {
  const dt = min(.05, (ms - last) / 1000)
  last = ms
  set({ now: now + dt })
  world.time.value = now
  share(dt)
  renderer.shadowMap.needsUpdate = ++frame % 2 === 0
  if (mini) return playMini(dt)
  if (inHome) return playDen(dt)
  if (held && now - held.since > .25) walkTo(ground(held)) // drží prst nebo tlačítko: jde pořád za ním
  for (const a of actors) step(a, dt)
  for (const tick of ticks) tick()
  if (cast) stepFish(dt)
  follow(dt)
  arrive()
  const goal = me.goal
  if (goal && !me.target) { me.goal = null; if (hypot(me.p.x - goal.x, me.p.z - goal.z) < 1.6) goal.run() }
  marker.visible = !!me.target
  marker.scale.setScalar(1 + sin(now * 8) * .12)
  outline.render(scene, camera)
  for (const a of actors) label(a)
  placeSpots()
  if (bag.open) stand.draw(dt)
})
requestAnimationFrame(() => { // přijde na řadu hned po prvním snímku hry: načítací obrazovka se rozplyne
  const box = $('loading'), video = box.firstElementChild
  box.classList.add('done')
  setTimeout(() => { box.remove(); video.removeAttribute('src'); video.load() }, 450) // bez src se zbytek videa nestahuje
})
window.game = { scene, camera, renderer, actors, me, ZONES, travel, earn, save, owned, get zone() { return zone }, enter, begin, GAMES, get mini() { return mini }, get run() { return run }, goHome, goOut, build, take, FURN, FISH, goFish, stepFish, pull, get cast() { return cast }, get den() { return den }, friends, net } // pro ladění v konzoli
