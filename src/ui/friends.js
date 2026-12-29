// ── Pozvání kamarádů ─────────────────────────────────────────────────────────
import { load, store } from '../core/save.js'
import { $, curtain } from './dom.js'
import { online, net, friends, onNet, join } from '../net/net.js'

// Kdo má v odkazu stejný kód (?ostrov=…), je na stejném ostrově. Kód se nedá nikde vypsat, takže bez odkazu nikdo cizí nepřijde.
const box = $('friends'), code = new URLSearchParams(location.search).get('ostrov')?.toLowerCase(), invited = /^[a-z0-9-]{3,30}$/.test(code) ? code : ''
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('')
const saved = load('capyland-name')
let name = typeof saved === 'string' ? saved.trim().slice(0, 14) : '', note = '', listed = ''

function draw() {
  const { state } = net, here = state === 'on' || state === 'lost'
  $('crew').textContent = { off: invited ? 'Připojit se' : 'Pozvat kamarády', joining: 'Připojuji…', on: `Kamarádi: ${friends.size}`, lost: 'Spojení vypadlo…', fail: 'Nejde se připojit' }[state]
  $('hop').textContent = here ? 'Přejmenovat' : invited ? 'Na ostrov' : 'Založit ostrov'
  $('hop').disabled = state === 'joining' || state === 'fail'
  $('invite').hidden = !here
  $('crew-note').textContent = note || (state === 'fail' ? 'K ostrovu se nejde připojit. Zkus stránku načíst znovu, zatím můžeš hrát bez kamarádů.'
    : !here ? invited ? 'Kamarádi už na tebe čekají.' : 'Založíš ostrov a kamarádům pošleš odkaz. Kdo ho otevře, přijde za tebou.'
    : friends.size ? 'Na ostrově s tebou jsou:' : 'Zatím tu nikdo další není. Pošli kamarádům odkaz.')
  const names = [...friends.values()].map(a => a.data.name)
  if (listed !== (listed = names.join('\n'))) $('crew-list').replaceChildren(...names.map(n => { const li = document.createElement('li'); li.textContent = n; return li }))
}
function open() {
  note = ''
  curtain($('friends-title'), 'KAMARÁDI')
  $('nick').value = name
  draw()
  box.showModal()
  if (!name) $('nick').focus()
}
function hop() {
  const typed = $('nick').value.trim().slice(0, 14)
  if (!typed) return $('nick').focus()
  store('capyland-name', name = typed)
  if (net.state === 'off') {
    const id = invited || newCode()
    if (!invited) history.replaceState(null, '', `?ostrov=${id}`)
    join(id, name)
    if (invited) box.close()
  } else { net.name = name; note = 'Hotovo, takhle tě teď uvidí ostatní.'; draw() }
}
if (online) {
  onNet(draw)
  $('crew').hidden = false
  $('crew').onclick = e => { if (e.detail) e.currentTarget.blur(); open() }
  $('hop').onclick = hop
  $('nick').onkeydown = e => { if (e.key === 'Enter') hop() }
  $('friends-shut').onclick = () => box.close()
  $('invite').onclick = async () => {
    const link = `${location.origin}${location.pathname}?ostrov=${net.code}`
    try { await navigator.clipboard.writeText(link); note = 'Odkaz je zkopírovaný, pošli ho kamarádům.' } catch { note = link }
    draw()
  }
  draw()
  if (invited) name ? join(invited, name) : open()
}
