// ── Oblečení: co se dá nosit a koupit ────────────────────────────────────────
// Nová věc = řádek sem a model pod stejným klíčem v capybara(). Obrázek v inventáři se vyfotí sám.
export const ITEMS = {
  hat: { none: 'Nic', tangerine: 'Mandarinka', towel: 'Ručník', straw: 'Slamák', beanie: 'Kulich', crown: 'Koruna', flower: 'Kytička', helmet: 'Vodácká helma', buddy: 'Kapybárka', fisher: 'Rybářský klobouček' },
  face: { none: 'Nic', shades: 'Sluneční brýle', glasses: 'Kulaté brýle' },
  body: { none: 'Nic', red: 'Červená mikina', blue: 'Modrá mikina', yellow: 'Žlutá mikina', green: 'Zelená mikina', purple: 'Fialová mikina', swim: 'Plavky' },
  pet: { none: 'Nic', duck: 'Kačenka', frog: 'Žabka', cat: 'Kočička', turtle: 'Želvička' },
}
export const PRICE = { towel: 10, flower: 15, straw: 25, beanie: 30, crown: 150, glasses: 20, shades: 30, blue: 20, yellow: 20, green: 20, purple: 20, swim: 25, turtle: 300, duck: 80, frog: 110, cat: 160 } // v yuzu; co tu není, se nedá koupit (helmu a Kapybárku dávají zlaté medaile z miniher, klobouček plné album ryb)
export const SLOTS = { hat: 'Na hlavu', face: 'Na oči', body: 'Na tělo', pet: 'Mazlíček' }
