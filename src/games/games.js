// ── Minihry: společný základ ─────────────────────────────────────────────────
import { me, mini, run, building, set, keys, DIR } from '../state.js'
import { random, max, dice } from '../core/math.js'
import { outline } from '../core/render.js'
import { save, owned, earn } from '../core/save.js'
import { tone, tune } from '../core/sound.js'
import { $, bag, curtain } from '../ui/dom.js'
import { resize } from '../ui/view.js'
import { pop } from '../ui/labels.js'
import { GAMES, MEDALS, PASSED } from './catalog.js'
import { makeRiver } from './river.js'
import { makeTower } from './tower.js'
import { build } from '../home/build.js'
import { ITEMS } from '../shop/catalog.js'

// Minihra běží ve vlastní scéně místo ostrova. Okno s rekordy (#lobby), počítadlo, životy a odměny jsou společné.
const MAKE = { river: makeRiver, tower: makeTower }
const today = () => new Date().toLocaleDateString('sv') // 2026-12-28
const dayDice = (id, day) => { const r = dice([...day + id].reduce((h, c) => (h * 31 + c.charCodeAt()) % 2147483646, 7) + 1); r(); r(); return r } // stejný den = stejná trať pro všechny
// ponytail: soupeři jsou zatím ostrované s pevnými výkony; se serverem sem patří výsledky skutečných hráčů.
function rivals(id, day) {
  const r = day ? dayDice(id + '?', day) : () => .5
  return Object.entries(GAMES[id].rivals).map(([name, n]) => [name, Math.round(n * (.7 + r() * .6))])
}
const bestOf = (id, day) => { const g = save.games[id]; return day ? g.day === day ? g.today : 0 : g.best }

const lobby = $('lobby')
let daily = false, played = 'river' // dnešní výzva, naposledy hraná
function newRun() {
  const id = mini.id, day = daily ? today() : ''
  set({ run: { state: 'ready', day, rnd: day ? dayDice(id, day) : dice(1 + random() * 2e9 | 0), score: 0, yuzu: 0, lives: 3, wait: 0, t: 0, best: bestOf(id, day), rivals: rivals(id, day) } })
  mini.stage.start(run)
}
export function enter(id = played) {
  if (bag.open || run?.state === 'live') return
  if (building) build(false)
  set({ mini: GAMES[played = id], aim: null, held: null })
  mini.id = id
  mini.stage ??= MAKE[id]()
  me.target = me.goal = null
  keys.clear()
  document.body.classList.add('arcade')
  tune(id)
  resize()
  newRun()
  showLobby()
}
function leave() {
  if (run.state === 'live') settle() // co nasbíral, to mu zůstane
  lobby.close()
  set({ mini: null, run: null })
  document.body.classList.remove('arcade')
  tune()
  resize()
}
export function begin() { // hrát, znovu, nebo pokračovat po pauze
  if (run.state === 'done') newRun()
  lobby.close()
  document.activeElement?.blur() // jinak by mezerník zmáčkl tlačítko, na které se vrátil výběr
  keys.clear()
  run.state = 'live'
  tone(440, 880, .16)
}
function settle() { // zapíše výsledek a rozdá odměny
  const g = save.games[mini.id], n = run.score, beaten = m => run.rivals.filter(r => m >= r[1]).length
  run.state = 'done'
  run.record = n > run.best
  run.prizes = MEDALS.filter((_, i) => g.best < mini.medals[i] && n >= mini.medals[i])
  if (n >= mini.medals[2] && !owned.has(mini.prize)) { owned.add(mini.prize); run.item = ITEMS.hat[mini.prize] }
  g.best = max(g.best, n)
  run.bonus = 0
  if (run.day) {
    run.bonus = PASSED * max(0, beaten(n) - beaten(run.best))
    Object.assign(g, { day: run.day, today: max(run.best, n) })
  }
  earn(run.yuzu + run.bonus + run.prizes.reduce((s, m) => s + m[1], 0))
}

export function playMini(dt) {
  const { stage } = mini, live = !lobby.open && run.state !== 'ready' && run.state !== 'done'
  if (live) run.t += dt
  stage.step(run, dt, live)
  if (live && run.state === 'live') {
    const { x, y, z } = stage.hero, over = run.rivals.filter(r => !r[2] && run.score >= r[1])
    for (const r of over) { r[2] = true; pop(`${r[0]} je za tebou!`, x, y + 2.4, z, true); tone(660, 1320, .25) }
    if (!over.length && run.best && !run.broke && run.score > run.best) { run.broke = true; pop('Nový rekord!', x, y + 2.4, z, true); tone(880, 1760, .3) }
  }
  if (live && run.state === 'over' && (run.wait -= dt) < 0) { settle(); showLobby() }
  $('score').textContent = mini.unit(run.score)
  $('caught').textContent = run.yuzu
  for (const [i, el] of [...$('lives').children].entries()) el.classList.toggle('lost', i >= run.lives)
  outline.render(stage.scene, stage.camera)
}
export function miniKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); lobby.open ? run.state === 'live' ? begin() : leave() : showLobby(); return }
  if (lobby.open) return // tlačítka si Enter a mezerník řeší sama
  if (DIR[e.code]) { e.preventDefault(); keys.add(e.code) }
  if (['Space', 'Enter', 'ArrowDown'].includes(e.code)) { e.preventDefault(); if (!e.repeat) mini.stage.tap?.() }
}

// Okno: před hrou, o pauze i po hře
function showLobby() {
  if (run.state === 'over') return // chvilku počká, než se dohraje konec
  const paused = run.state === 'live', done = run.state === 'done', { unit, medals } = mini, g = save.games[mini.id], best = bestOf(mini.id, run.day)
  curtain($('lobby-title'), paused ? 'PAUZA' : mini.sign)
  const button = (text, on, go) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', on); b.onclick = go; return b }
  $('which').hidden = $('mode').hidden = paused
  $('which').replaceChildren(...Object.entries(GAMES).map(([id, o]) => button(o.name, o === mini, () => enter(id))))
  $('mode').replaceChildren(...[['Rekordy', false], ['Dnešní výzva', true]].map(([text, on]) => button(text, daily === on, () => { daily = on; newRun(); showLobby() })))

  const lines = []
  if (done) {
    if (run.record) lines.push(run.best ? `Nový ${run.day ? 'dnešní ' : ''}rekord, o ${unit(run.score - run.best)} víc!` : 'První výsledek máš v kapse!')
    const loot = run.yuzu + run.bonus
    if (loot) lines.push(`Domů si neseš ${loot} yuzu${run.bonus ? `, z toho ${run.bonus} za předběhnuté soupeře` : ''}.`)
    for (const [name, n] of run.prizes) lines.push(`${name}! K tomu ${n} yuzu.`)
    if (run.item) lines.push(`Vyhráváš čepici: ${run.item}. Čeká v šatně.`)
  } else lines.push(run.day && !paused ? `Dnes mají všichni stejnou trať a zítra bude jiná. Za každého, koho předběhneš, dostaneš ${PASSED} yuzu.` : mini.how)
  const next = run.rivals.filter(r => r[1] > best).sort((a, b) => a[1] - b[1])[0]
  if (!paused) lines.push(next ? `Na řadě je ${next[0]}, chybí ti ${unit(next[1] - best)}.` : 'Jsi první na celém ostrově!')
  $('total').hidden = !done && !paused
  $('total').textContent = unit(run.score)
  $('verdict').replaceChildren(...lines.map(text => { const p = document.createElement('p'); p.textContent = text; return p }))

  $('medals').replaceChildren(...medals.map((n, i) => {
    const li = document.createElement('li'), disc = document.createElement('i'), goal = document.createElement('b'), prize = document.createElement('small')
    li.className = g.best >= n ? 'got' : ''
    goal.textContent = unit(n)
    prize.textContent = i === 2 ? ITEMS.hat[mini.prize] : `${MEDALS[i][1]} yuzu`
    li.title = MEDALS[i][0]
    li.append(disc, goal, prize)
    return li
  }))
  $('ranks').replaceChildren(...[...run.rivals.map(r => [r[0], r[1]]), ['Ty', best, true]].sort((a, b) => b[1] - a[1]).map(([name, n, mine]) => {
    const li = document.createElement('li'), b = document.createElement('b')
    if (mine) li.className = 'mine'
    li.textContent = name
    b.textContent = n ? unit(n) : 'zatím nic'
    li.append(b)
    return li
  }))
  $('play').textContent = paused ? 'Pokračovat' : done ? 'Ještě jednou' : 'Hrát'
  if (!lobby.open) lobby.showModal()
  $('play').focus()
}
$('play').onclick = begin
$('leave').onclick = leave
$('games').onclick = e => { if (e.detail) e.currentTarget.blur(); mini ? showLobby() : enter() }
lobby.addEventListener('cancel', e => e.preventDefault()) // Esc řeší miniKey
document.addEventListener('visibilitychange', () => { if (document.hidden && run?.state === 'live' && !lobby.open) showLobby() })
