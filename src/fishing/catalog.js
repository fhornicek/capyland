// ── Rybaření: co se dá chytit ────────────────────────────────────────────────
// at = kde bere (bez něj všude), rare = vzácnost 0–3, cm = od–do, dusk = jen za šera. Nová ryba = řádek sem a model pod stejným klíčem ve FISH_LOOK.
export const FISH = {
  perch: { name: 'Okounek', at: 'river', rare: 0, cm: [12, 34] },
  crucian: { name: 'Karásek', at: 'river', rare: 0, cm: [10, 28] },
  tadpole: { name: 'Pulec', at: 'river', rare: 0, cm: [3, 9] },
  koi: { name: 'Kapr koi', at: 'river', rare: 1, cm: [30, 85] },
  catfish: { name: 'Sumeček', at: 'river', rare: 1, cm: [35, 140] },
  axolotl: { name: 'Axolotl', at: 'river', rare: 2, cm: [15, 32] },
  eel: { name: 'Svítící úhoř', at: 'river', rare: 2, cm: [50, 120], dusk: true },
  sardine: { name: 'Sardinka', at: 'sea', rare: 0, cm: [8, 22] },
  clown: { name: 'Klaunek', at: 'sea', rare: 0, cm: [6, 14] },
  shrimp: { name: 'Kreveta', at: 'sea', rare: 0, cm: [5, 18] },
  puffer: { name: 'Ježík', at: 'sea', rare: 1, cm: [15, 45] },
  octopus: { name: 'Chobotnička', at: 'sea', rare: 1, cm: [20, 70] },
  seahorse: { name: 'Mořský koník', at: 'sea', rare: 2, cm: [8, 25] },
  jelly: { name: 'Svítící medúza', at: 'sea', rare: 2, cm: [20, 60], dusk: true },
  boot: { name: 'Stará holínka', rare: 0, odds: 4, cm: [36, 46], unit: n => `velikost ${n}` },
  mikan: { name: 'Mandarinková ryba', rare: 3, cm: [25, 60] },
}
