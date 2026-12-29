// ── Prvky stránky ────────────────────────────────────────────────────────────
export const $ = id => document.getElementById(id)
export const input = document.querySelector('input'), bag = $('bag')
export const YUZU_ICON = '<svg class="yuzu" aria-hidden="true"><use href="#yuzu"/></svg>'
export function curtain(el, title) { // nadpis okna na závěsech, písmeno po písmenu
  el.setAttribute('aria-label', title[0] + title.slice(1).toLowerCase())
  el.replaceChildren(...[...title].map((letter, i) => {
    const s = document.createElement('span')
    s.textContent = letter
    s.style.animationDelay = i * .05 + 's'
    return s
  }))
}
