// ── Minihry: co se dá hrát ───────────────────────────────────────────────────
// Nová minihra = řádek sem a pod stejným klíčem v MAKE (games.js) funkce, která vrátí { scene, camera, hero, fit(poměr stran), start(run), step(run, dt, live) } a podle ovládání aim(e) nebo tap().
const patra = n => `${n} ${n === 1 ? 'patro' : n > 1 && n < 5 ? 'patra' : 'pater'}`
export const GAMES = {
  river: { name: 'Divoká řeka', sign: 'ŘEKA', how: 'Kormidluj myší, prstem nebo šipkami. Vyhýbej se kamenům a krokodýlům, hráz přeskočíš přes prkno.',
    unit: n => `${n} m`, medals: [250, 600, 1000], prize: 'helmet',
    rivals: { 'Mušle': 100, 'Bubla': 220, 'Žvejk': 380, 'Vlnka': 600, 'Kapitán Citron': 900, 'Babička Yuzu': 1400 } },
  tower: { name: 'Kapybaří věž', sign: 'VĚŽ', how: 'Klikni, ťukni nebo zmáčkni mezerník a kapybara spadne na věž. Čím přesněji, tím klidněji věž stojí.',
    unit: patra, medals: [10, 22, 36], prize: 'buddy',
    rivals: { 'Lenoch': 5, 'Mandarína': 10, 'Uhlík': 16, 'Pan Klídek': 24, 'Kapitán Citron': 34, 'Babička Yuzu': 50 } },
}
export const MEDALS = [['Bronz', 20], ['Stříbro', 50], ['Zlato', 100]], PASSED = 5 // odměny v yuzu: medaile jednou navždy, předjetý soupeř v dnešní výzvě jednou za den
