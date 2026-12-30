# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Capyland je 3D hra v prohlížeči ve stylu Club Penguin, ale s kapybarami: roztomilý kreslený ostrov, kde se chatuje, plave, obléká, zařizuje vlastní nora a hrají minihry o yuzu. Texty v UI, komentáře i commity jsou česky.

## Spuštění a ověření

Kód jsou obyčejné moduly v `src/`, skládá je Vite. Žádný TypeScript, framework, linter ani testy.

```sh
npm install          # jednou po stažení
npm run dev          # http://localhost:5173, po uložení se stránka sama obnoví (mobil na stejné wifi: npm run dev -- --host)
npm run build        # hotová hra do dist/
npm run preview      # vyzkoušení dist/
```

`dist/` je statický web s relativními cestami (`base: './'`), takže poběží v kořeni domény, v podsložce i zabalený v appce. Na GitHub Pages ho po každém pushi do `main` sestaví a nahraje `.github/workflows/pages.yml`. Dvojklikem na `index.html` se hra nespustí, prohlížeč moduly ze souboru nenačte. Three.js a písmo jsou z npm s pevnou verzí, hra nic nestahuje z cizích serverů. Jen hraní s kamarády se připojuje k Firebase.

Změny se ověřují v prohlížeči: screenshot a konzole bez chyb na široké obrazovce, na mobilu (~360 × 740) i na nízkém okně (~844 × 390). Screenshoty patří do `.playwright-mcp/` (je v `.gitignore`).

- V konzoli je `window.game`: `me`, `actors`, `ZONES`, `travel('market')`, `earn(100)`, `save`, `owned`, `renderer`, `zone`, `enter('river')`, `begin()`, `mini`, `run`, `goHome()`, `goOut()`, `build(true)`, `take('kotatsu')`, `den`, `FURN`, `goFish('sea')`, `cast`, `pull()`, `stepFish(dt)`, `FISH`, `friends`, `net`. Na jiné místo se dá skočit přes `game.me.p.set(x, 0, z)`.
- Test přepisuje uloženou hru v `localStorage` (`capyland-save`, `capyland-outfit`, `capyland-music`), tak si ji předem odlož a pak vrať.
- Skutečná myš nad oknem testu hýbe kapybarou. Události s `isTrusted` je potřeba během testu zahodit.
- Minihru jde odehrát zrychleně: ve smyčce volat `game.mini.stage.step(game.run, 1 / 60, true)`. Robotovi na to slouží `stage.things` (řeka) a `stage.top` (věž). Po změně trati v `plan()` ověř na desítkách jízd, že se dá projet bez nárazu.
- Rybaření jde zrychlit stejně: ve smyčce volat `game.stepFish(1 / 60)` a podle `game.cast.state` ťukat `game.pull()` nebo přepínat `game.cast.hold`. Robotovi dej lidské zpoždění (0,3–0,6 s), jinak chytí všechno.
- Rychlost měř i s `game.renderer.setPixelRatio(2)` a následným `resize`; cíl je 60 fps.
- Když se nepřeloží shader, hra běží dál a jen něco chybí. Pozná se to podle varování `useProgram: program not valid`.

## Jak je kód poskládaný

`index.html` je jen HTML (lišta, okna, cedulky), vzhled je v `src/style.css`.

```
src/main.js       spuštění, hlavní smyčka, window.game
src/state.js      společný stav: now, me, mini, run, den, inHome, building, cast, zone, aim, held, keys
src/actors.js     postavy; src/movement.js chůze a cesta po ostrově
src/core/         počty a náhoda, vykreslování, stavebnice tvarů, bake(), barvy, uložená hra, zvuk
src/models/       kapybara, mazlíčci, rostliny, věci, nábytek, ryby; look.js je staví a fotí
src/island/       tvar, země a voda, place.js (put, block, scatter…), jednotlivé části ostrova, porost
src/games/        katalog, games.js (společný základ), stage.js (stavebnice miniher), řeka, věž
src/home/         katalog nábytku, nora, zařizování
src/fishing/      katalog ryb, prut a voda, hra, album
src/shop/         katalog oblečení, šatna a obchod
src/net/          kamarádi na ostrově: config.js (údaje Firebase), db.js (databáze), net.js (posílání a cizí postavy)
src/ui/           prvky stránky, kamera, popisky, klikací cedulky, ovládání
```

- **Společný stav** se čte přímo (`import { me } from './state.js'`), ale JavaScript nedovolí přepsat proměnnou z jiného souboru. Mění se proto jen přes `set({ aim: null })`. Nová proměnná se musí přidat i dovnitř `set()`, jinak se změna tiše ztratí.
- **Importy nesmí tvořit kruh.** Moduly si při načtení staví materiály a tvary, takže kruh skončí chybou „Cannot access before initialization“. Když se dva soubory potřebují navzájem, patří společná věc do třetího.
- **Načítání:** `#loading` v `index.html` ukazuje video ve smyčce, dokud `main.js` nevykreslí první snímek. `buildIsland()` je proto `async` a mezi částmi ostrova pouští prohlížeč ke slovu, jinak by se video nerozběhlo.
- Tlačítka a klávesy se zapojují při načtení souboru, kterého se týkají. Soubor, který nikdo jiný neimportuje (`ui/controls.js`, `fishing/album.js`), musí načíst `main.js`.

### Vzhled

Všechny modely jsou procedurální, žádné stažené 3D assety.

- `toon` je stínovaný materiál s konturou, `thin` stínovaný bez kontury, `flat` bez stínování i kontury (oči, světla, pára). Všechny jsou v `core/shapes.js`.
- Kontury dělá `OutlineEffect`, proto se kreslí přes `outline.render`, ne `renderer.render`. Každý vlastní materiál, který ji mít nemá, potřebuje `userData.outlineParameters = { visible: false }`. S `InstancedMesh` kontury nefungují.
- Tloušťka kontury `.0028` je vyzkoušená, silnější se nelíbila.

### Kamera

Ortografická, pro všechny pod stejným úhlem `VIEW.tilt`. `follow()` ji posouvá s hráčem a na krajích ostrova zastaví, `resize()` drží přiblížení. Dívá se z +z, takže přední strany patří k +z. Co stojí vepředu a je vysoké, zakrývá věci za sebou. Živé stromy z `tree()` zprůhlední, když za nimi stojí hráč (`GHOST`), ostatní věci ne.

### Ostrov

Jeden souvislý ostrov: `x` roste doprava, `z` ke kameře, `y` nahoru. Zleva pláž, řeka s mostem (x ≈ −12), náměstí, sakurová alej a tržiště (od x = 15). Hranice částí určuje `zoneAt()`, názvy, středy a hlášky jsou v `ZONES`.

- **Tvar** vzniká jednou při startu v mřížce `layers`. `land`, `path`, `paved`, `sand` a `pool` jsou vzdálenosti od okraje (kladné = uvnitř; řeka se počítá jako voda), `height` je výška a `shade` měkké stíny. Čte se přes `read(vrstva, x, z)` a ze stejných dat vychází terén, shadery, chůze i rozmístění kytek. Tvar ostrova se tedy mění tam, ne v modelech.
- **Výška:** `floorAt(x, z)` je zem včetně mostu a mola (`deck`), `surface(x, z)` hladina vody.
- **Země** (`groundMesh`) a **voda** (`waterMesh`) jsou shadery. Šum čtou z předpočítané textury `clouds`. Země je na výkon nejdražší část hry, drahé výpočty v ní patří do podmínky jen tam, kde jsou vidět.
- **Kulisy** se slévají přes `bake()` do pár sítí a barvy přejdou do vrcholů. Proto si detaily můžou dovolit stovky dílků.

Na co si dát pozor:

- Co vznikne přes `put()`, se na konci slije a nejde s tím hýbat ani to schovat. Pohyblivé věci patří do `scene`, animace do `ticks`; samotný model může projít `bake()`.
- `rnd()` (`dice(11)`) je jedna společná posloupnost, aby měl každý stejný ostrov. Nové volání proto posune všechno náhodné, co se staví po něm. Po přidání zkontroluj, jestli něco nestojí v cestě.
- Pár hodnot je v shaderech podruhé: `ridge` jako `ridgeLine`, střed kašny, hranice x mezi částmi a zákruty řeky v minihře (`bend` jako `BEND` a `SHORE`). Některá čísla z `AREA` a `PLAZAS` se vkládají s tečkou na konci, takže musí zůstat celá.
- Stíny se obnovují každý druhý snímek a slunce se posouvá po skocích, aby se stíny nechvěly.

### Kapybara a postavy

- `capybara(furHex)` vrací `{ root, pet, wear(outfit), animate(dt, t, stav) }`. Obličej, brýle a kapsa se na povrch promítají raycastem (`onto`), takže se posunou s tvarem hlavy a trupu.
- `actor()` obalí kapybaru stavem (cíl, cesta, sezení, emote, bublina) a HTML jmenovkou `.tag`, kterou `label()` každý snímek promítá do obrazovky. Hráč `me` i ostatní procházejí stejným `step()`. `still` znamená, že se postava netoulá.
- `friend` je skutečný hráč odjinud: vede ho `net/net.js`, netoulá se a sám nemluví.

### Pohyb

- Překážky jsou jen kruhy v `solid`. `free()` z nich bod vytlačí, nepustí ho do kopců (`ridge`) ani daleko do moře. Do řeky, moře i pramene se smí, kapybara tam plave.
- Cesta se nehledá. `travel()` vede kapybaru po bodech hlavní cesty `ROAD` a přes most, používají to rozcestníky.
- Rychlost hráče 6 v `step()` nastavil autor hry, neměnit bez zeptání.

### Peníze a obchod

- Měna je yuzu: `earn(n)` ji přičte, uloží a překreslí. Vlastněné věci jsou v `owned`.
- Šatna a obchod sdílejí jedno okno `#bag`. `openBag()` je šatna, `openBag(slot)` obchod nalistovaný na danou polici. Při prvním otevření vznikne `buildStand()` s vlastním WebGL rendererem a kopií kapybary. Obrázky věcí se fotí samy z modelů.
- Změna oblečení musí projít přes `dress()` (hráč a uložení) i `stand.c.wear()` (kopie v okně).
- Vodácká helma (`helmet`) a Kapybárka (`buddy`) se nedají koupit, jsou za zlatou medaili. Rybářský klobouček (`fisher`) je za plné album ryb.

### Minihry

Minihra běží ve vlastní scéně místo ostrova: dokud je `mini` nastavené, smyčka volá jen `playMini()` a ostrov stojí. Otevře se přes `enter(id)` z cedulky na ostrově nebo tlačítkem s pohárem.

- **Společné:** okno `#lobby` (před hrou, o pauze i po hře), počítadlo, tři životy, rekordy, medaile a žebříček. Hra o tom neví, jen mění `run.score` a volá `gain()` a `hurt()`.
- **`run`** je jedna rozehraná hra (mění se přes `set({ run })` jen v `newRun()` a `leave()`): `ready` → `live` → `over` (dohrává se konec) → `done`. Odměny a rekordy zapisuje jen `settle()`.
- **Dnešní výzva** má pro všechny stejnou trať. Všechno, co ji ovlivňuje, se proto musí losovat přes `run.rnd()` a nesmí záviset na čase ani na tom, jak hráč hraje. `random()` je jen na ozdoby.
- **Soupeři** v žebříčku jsou zatím ostrované s pevnými výkony (`rivals`). Se serverem je nahradí skuteční hráči.
- **Řeka** (`makeRiver`): `plan()` skládá řádky překážek a v každém nechá volný pruh, do kterého se dá stihnout dojet. **Věž** (`makeTower`): kapybary jsou slité modely a klonují se, takže jich může být libovolně.
- Odměny jsou schválně bez trestů: žádné ztracené série ani odpočty, které by hráče nutily se vracet.

### Domov

Hráčova nora běží ve vlastní scéně jako minihra: dokud je `inHome`, smyčka volá jen `playDen()` a ostrov stojí. Vchází se dveřmi `buildBurrow()` v sakurové aleji nebo tlačítkem s domečkem. Chodí v ní přímo `me` přestěhovaný do scény `den.scene`, proto fungují zprávy, emoty i šatna. Venku se `me` vrátí tam, odkud přišel.

- **Pokoj** je mřížka `ROOM` 12 × 8 polí. Místo u dveří (`DOOR`) zůstává volné. Na začátku je pokoj prázdný, i horký pramen (`spring`) se kupuje. Jestli se věc vejde, rozhoduje jen `fits()`; koberce, nábytek a věci na zeď se navzájem nepřekáží.
- **Uložené** je to v `save.home`: `have` (kolik čeho hráč má), `put` (co kde stojí), `paper` a `floor`. Při načtení to prochází přes `cleanHome()`.
- **Zařizování** (`build()`): `take(id)` věc postaví z truhly, nebo na zkoušku (`trial`). Zkoušená věc se do uložené hry nedostane, dokud se nezaplatí.
- **Cesta** se tady na rozdíl od ostrova hledá (`route()`), protože nábytek dokáže udělat bludiště.
- **Mazlíčci** v noře jsou všichni, které hráč má; na ostrově chodí jen ten nasazený.

### Rybaření

Hraje se přímo na ostrově, ne ve vlastní scéně: hráč sedí na místě z `PEGS` (konec mola, břeh řeky), může psát i mávat a smyčka volá `stepFish()`, dokud je `cast` nastavené. Skončí, jakmile vstane (`me.seat` se změní), nebo přes `stopFish()`.

- **Jedno nahození** (`cast.state`): `fly` → `wait` → `bite` (ťuknout) → `reel` (držet, a když se ryba cuká, povolit) → `land` → `show` → znovu. Za neúspěch není žádný trest, jen se čeká na další rybu.
- **Obtížnost** roste se vzácností (`fight`). Obyčejná ryba se necuká vůbec, takže ji vytáhne každý.
- **Uložené** je to v `save.fish`: `{ koi: { n: počet, cm: největší } }`. Album (`openAlbum()`) ukazuje neulovené druhy jen jako stín s místem, kde berou.
- **Šero** (`dusk()`) je podle hodin v počítači, protože na ostrově zatím není den a noc.
- `buildFishing()` musí zůstat až za `buildNature()`, jinak posune náhodu a s ní celý porost.
- Kamera se při rybaření přiblíží a počítá se tak, aby se mezi cedulku s úlovkem a lištu vešla ryba nad hlavou i splávek.

### Kamarádi (multiplayer)

Běží přes Firebase Realtime Database a anonymní přihlášení. Všichni jsou na jednom společném ostrově. Při první návštěvě si hráč v okně `#friends` vybere jméno a mikinu, příště se připojí sám. Bez `config` v `net/config.js` je hra jen pro jednoho a Firebase se nestahuje.

- **Sdílí se** chůze, sezení, zprávy, emoty, oblečení, mazlíček a kdo rybaří. Nora, minihry, yuzu a ostrované jsou u každého vlastní. Kdo je v noře, ostatním zmizí, a kdo hraje minihru, má to u jména.
- **Zbytek hry o síti neví:** `share()` každých 0,15 s porovná `record()` s minulým stavem a pošle jen rozdíl. Neposílá se poloha v každém snímku, ale odkud a kam kdo jde (`at`), a chůzi dopočítá `step()` u každého zvlášť.
- **Nový údaj** se přidává na třech místech: `record()`, `show()` a `database.rules.json`. Pravidla cizí pole odmítnou, takže se musí znovu vložit do konzole Firebase (Realtime Database → Rules), jinak se přestane posílat celá změna.
- **Záznam** `islands/capyland/<okno>` patří oknu, ne účtu, takže se dá zkoušet ve dvou oknech vedle sebe. Po zavření nebo výpadku ho smaže server (`onDisconnect`).
- Při zkoušení jsi na stejném ostrově jako hráči na webu. Testy proto pouštěj proti sestavené hře s přepsanou cestou `islands/capyland` na `islands/test-…`.
- Zdarma je 100 připojených najednou a 10 GB stažených dat měsíčně.

## Jak něco přidat

**Věc na ostrov** (`src/island/`), v `buildSquare`, `buildRiver`, `buildMarket`, `buildBeach` nebo `buildNature`:

```js
const g = put(x, z, natočení, měřítko)      // skupina na povrchu terénu
add(g, box(1, .5, 1), WOOD, 0, .25, 0)      // rodič, tvar, barva nebo materiál, x, y, z, [měřítko]
block(x, z, .7)                             // překážka a měkký stín pod ní
```

Nejdřív se podívej, co už je hotové: `tree`, `palm`, `bush`, `flower`, `boulder`, `bamboo`, `lantern`, `paper`, `crate`, `barrel`, `fence`, `garland`, `signpost`, `stall`, `roof`, `shoji`, `smoke`, `duck`. Tvary skládej z `ball`, `box`, `rod`, `cone`, `horn` (zužující se trubka), `slab` (ohnutá deska), `puff`, `rock`, `loft` a `upright`. Pro náhodné rozmístění je `scatter` s podmínkami `grassy`, `sandy` a `roomy`.

**Klikací místo:** `spot(text, x, z, [x, y, z] popisku, { run() { … } })`. Kapybara dojde na `x, z` a pak se spustí `run`.

**Minihra:** řádek v `GAMES` (`games/catalog.js`: název, návod, jednotky, medaile, výhra, soupeři), záznam v `save.games` a pod stejným klíčem v `MAKE` (`games/games.js`) funkce, která vrátí `{ scene, camera, hero, fit, start, step }` a podle ovládání `aim(e)` nebo `tap()`. Věci z ostrova se do ní berou přes `model(() => tree(0, 0, 1, 'sakura', true))`, pak `.clone()`. K dispozici je `newStage`, `sparks`, `board`, `buoy`, `pop` a `tone` (zvuk bez souboru).

**Nábytek:** řádek ve `FURN` (`home/catalog.js`: název, záložka, cena, počet polí, případně `seat`, kam si kapybara sedne) a model pod stejným klíčem ve `FURN_LOOK` (`models/furniture.js`), stěna nebo podlaha má místo modelu vzor v `PATTERNS`. Střed věci je v nule a čelo k +z. Obrázek na kartičku se vyfotí sám.

**Ryba:** řádek ve `FISH` (`fishing/catalog.js`: název, kde bere, vzácnost 0–3, velikost, případně `dusk`, `odds` a `unit`) a model pod stejným klíčem ve `FISH_LOOK` (`models/fish.js`): podél osy x, hlavou k +x, oko jen na straně +z. Obyčejnou rybu poskládá `finny()`. Obrázek i stín do alba se vyfotí samy.

**Postava:** `actor(jméno, x, z, { zone, fur, hat, face, body, pet, still, turn })` a hlášky v `ZONES`, nebo vlastní v `lines`. Prut dostane přes `makeRod()` a `fishing: true`.

**Oblečení** (katalog `ITEMS` a `PRICE` je v `shop/catalog.js`):

- Čepice a brýle: řádek v `ITEMS` a model se stejným klíčem ve `wearables` uvnitř `capybara()`.
- Mikina: řádek v `ITEMS.body` a barva v `HOODIES` (všechny mikiny sdílejí jeden model).
- Mazlíček: řádek v `ITEMS.pet`, model v `PETS` a v `makeDen()` rychlost v `PACE`, zvuk v `cuddle()` a poskakování ve `step()`.
- Cena v `PRICE`. Co cenu nemá, v obchodě není a hráč to musí dostat jinak, jako mandarinku od Babičky Yuzu.

## Konvence

- Styl je detailní a roztomilý. Velké jednobarevné plochy a holé základní tvary působí jako z malování, takové věci předělat.
- GUI je ze stejných věcí jako svět (dřevo, voda, závěsy noren) a z proměnných v `:root`. Mandarinková `--yours` znamená „tvoje“.
- Text od hráčů vkládat jen přes `textContent`.
- Hodnoty z `localStorage` při načtení ověřit; neznámé věci se ignorují.
- `// ponytail:` označuje vědomé zjednodušení a kdy ho nahradit.
- `assets/icons/` jsou ikony tlačítek (průhledné WebP, 192 × 192), vyříznuté z obrázků na zeleném pozadí v `assets/source/`. Tlačítka mají mít vlastní kreslené ikony, ne obecné symboly. `music-on.webp` vznikla z přeškrtnuté `music-off.webp` odstraněním čáry. Kreslenou ikonu zatím nemá jen pauza v minihře a odchod z nory.
- `assets/audio/island-sway.mp3` je hudba na pozadí ze služby Suno. Hraje přes `<audio>`, takže se stahuje průběžně a hru nebrzdí. Divoká řeka má vlastní `wild-river.mp3`; další minihře stačí přidat do `index.html` `<audio id="song-klíč">`, přepíná to `tune()` v `core/sound.js`.
- `assets/video/loading.mp4` je načítací video bez zvuku (304 × 448, 10 s): kapybara vyklíčovaná z `assets/source/gemini_generated_video_fe6e6c12.mp4` na bílé. Stránka ho přes `mix-blend-mode:multiply` násobí s krémovou `--wall`, proto má barvy předem vydělené touhle barvou. Jiné pozadí znamená video přepočítat. `loading.webp` je jeho první snímek.
