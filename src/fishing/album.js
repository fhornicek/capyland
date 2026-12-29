// ── Rybaření: album ──────────────────────────────────────────────────────────
import { mini, keys } from '../state.js'
import { save } from '../core/save.js'
import { $, curtain } from '../ui/dom.js'
import { FISH } from './catalog.js'
import { fishText, fishPics, fishPhotos } from './fishing.js'

// Album: co ještě nechytil, vidí jen jako stín a s radou, kde to hledat
function openAlbum() {
  if (mini) return
  fishPhotos()
  const ids = Object.keys(FISH), got = ids.filter(id => save.fish[id]).length
  curtain($('album-title'), 'ALBUM')
  $('album-note').textContent = got === ids.length ? 'Máš je všechny! Rybářský klobouček čeká v šatně.' : `Máš ${got} z ${ids.length}. Za plné album dostaneš rybářský klobouček.`
  $('fishes').replaceChildren(...ids.map(id => {
    const li = document.createElement('li'), img = new Image(), name = document.createElement('b'), info = document.createElement('small'), had = save.fish[id], { at, dusk } = FISH[id]
    img.src = had ? fishPics[id] : fishPics.dark[id]; img.alt = ''
    name.textContent = had ? FISH[id].name : '???'
    info.textContent = had ? `${fishText(id, had.cm)}, ${had.n}×` : ({ river: 'Řeka', sea: 'Moře' }[at] ?? 'Řeka i moře') + (dusk ? ', od 18 do 8 hodin' : '')
    if (had) li.className = 'got'
    li.append(img, name, info)
    return li
  }))
  keys.clear()
  $('album').showModal()
  $('fishes').scrollTop = 0
}
$('fish').onclick = e => { if (e.detail) e.currentTarget.blur(); openAlbum() }
$('shut').onclick = () => $('album').close()
