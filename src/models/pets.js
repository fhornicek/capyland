// ── Mazlíčci ─────────────────────────────────────────────────────────────────
import { sin, cos } from '../core/math.js'
import { toon, flat, add, ball, cone, rod, bead, thin, horn } from '../core/shapes.js'
import { INK } from '../core/colors.js'
import { duck } from './things.js'

export const PETS = { // mazlíčci, kreslí se do skupiny g; dívají se k +z
  duck: g => duck(g, 0, 0, 0, 1.15),
turtle: g => {
    const skin = toon('#8cc56a')
    add(g, ball, '#a8703f', 0, .27, -.04, [.42, .3, .46]); add(g, ball, '#e3c98b', 0, .17, -.04, [.44, .1, .48])
    for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i === 6 ? 0 : .27; add(g, bead, thin('#c98f56'), cos(a) * r, i === 6 ? .56 : .46, -.04 + sin(a) * r * 1.1, [.12, .05, .13]) }
    add(g, ball, skin, 0, .36, .53, [.2, .19, .2])
    // mašlička na hlavě
const bow = toon('#f47295')
    add(g, bead, bow, .09, .53, .55, [.032, .028, .028])
    for (const s of [-1, 1]) {
      add(g, ball, bow, .09 + s * .055, .545 - s * .02, .55, [.052, .038, .024])
      add(g, ball, skin, s * .33, .08, .25, [.12, .09, .14]); add(g, ball, skin, s * .33, .08, -.32, [.11, .08, .12]); add(g, ball, flat(INK), s * .09, .41, .7, [.032, .045, .02]); add(g, bead, flat('#f7a28a'), s * .14, .33, .66, [.035, .025, .02])
    }
  },
  frog: g => {
    const skin = toon('#7cc95a')
    add(g, ball, skin, 0, .27, 0, [.37, .27, .35]); add(g, ball, '#e6f2b8', 0, .2, .12, [.28, .18, .26])
    for (const s of [-1, 1]) {
      add(g, ball, skin, s * .18, .52, .1, [.13, .13, .12]); add(g, ball, flat('#fffdf5'), s * .18, .54, .19, [.09, .09, .05]); add(g, ball, flat(INK), s * .18, .54, .235, [.05, .06, .02])
      add(g, ball, skin, s * .34, .13, -.12, [.15, .13, .24]); add(g, ball, skin, s * .3, .05, .24, [.12, .05, .12]); add(g, bead, flat('#f7a28a'), s * .26, .3, .27, [.05, .03, .02])
    }
    add(g, horn([[-.15, .33, .335], [0, .29, .36], [.15, .33, .335]], .012, .012, 8), flat(INK))
  },
  cat: g => {
    const fur = toon('#f3b562'), white = toon('#fff4e2')
    add(g, ball, fur, 0, .32, -.1, [.22, .2, .34]); add(g, ball, white, 0, .27, .06, [.17, .16, .18])
    add(g, ball, fur, 0, .6, .22, [.27, .23, .23]); add(g, ball, white, 0, .53, .37, [.13, .09, .09]); add(g, bead, flat('#ef7f86'), 0, .575, .46, [.03, .02, .015])
    for (const s of [-1, 1]) {
      add(g, cone, fur, s * .16, .84, .18, [.09, .19, .06]).rotation.z = -s * .2; add(g, ball, flat(INK), s * .11, .63, .43, [.033, .045, .02])
      for (const z of [.12, -.3]) add(g, rod(.06, .07, .22, 8), z > 0 ? white : fur, s * .12, .11, z)
      for (const y of [.53, .57]) add(g, horn([[s * .1, y, .43], [s * .3, y + (y - .55) * 1.5, .38]], .006, .006, 3), flat('#ffffff'))
    }
    for (const x of [-.08, 0, .08]) add(g, bead, flat('#d98a3a'), x, .8, .3, [.02, .02, .06])
    add(g, horn([[0, .4, -.38], [.05, .62, -.56], [.18, .86, -.5]], .06, .045, 10), fur)
  },
}
