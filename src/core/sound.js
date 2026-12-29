// ── Hudba a zvuky ────────────────────────────────────────────────────────────
import { store, load } from './save.js'
import { $ } from '../ui/dom.js'

// Přehrává ji prohlížeč mimo hru a stahuje průběžně, takže hru nebrzdí. Pustit se smí až po prvním kliknutí nebo klávese.
const song = $('song')
let music = load('capyland-music') !== false
song.volume = .35 // ponytail: iPhone hlasitost ignoruje a hraje naplno; kdyby to vadilo, ztišit přímo soubor
function playMusic() {
  $('music').setAttribute('aria-pressed', music)
  if (music && !document.hidden) song.play().catch(() => {}) // ještě se nesmí: zkusí se to při dalším kliknutí
  else song.pause()
}
for (const type of ['pointerup', 'keydown']) addEventListener(type, () => { if (music && song.paused) playMusic() })
document.addEventListener('visibilitychange', playMusic) // na pozadí mlčí
$('music').onclick = e => {
  if (e.detail) e.currentTarget.blur() // Enter patří zase chatu
  store('capyland-music', music = !music)
  playMusic()
}
$('music').setAttribute('aria-pressed', music)
let audio = null
export function tone(from, to, t = .12, type = 'triangle') { // zvuky se počítají, žádné soubory
  if (!music) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime
  o.type = type
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + t)
  g.gain.setValueAtTime(.09, at); g.gain.exponentialRampToValueAtTime(.001, at + t)
  o.connect(g).connect(audio.destination)
  o.start(at); o.stop(at + t)
}
