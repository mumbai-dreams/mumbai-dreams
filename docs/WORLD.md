# The city, and how to add to it

## Where is what

The game works in metres. The zero point lies near Churchgate, at 18.935 north, 72.825 east.

- `x` grows to the east, `z` grows to the **south**, `y` is the height. One unit is one metre.
- From the real world into the game: `x = (longitude - 72.825) * 105296` and `z = (18.935 - latitude) * 110574`
- Back again: `longitude = 72.825 + x / 105296` and `latitude = 18.935 - z / 110574`

| Place | x | z | | Place | x | z |
|---|---|---|---|---|---|---|
| Marine Lines station, where the story begins | -70 | -1091 | | Kalbadevi | 560 | -1650 |
| Marine Drive | -92 | -178 | | The garage of the story | 132 | -1082 |
| Gateway of India | 1009 | 1438 | | Girgaon | -200 | -1850 |
| CSMT | 1062 | -516 | | Chowpatty | -1450 | -2230 |
| Flora Fountain | 690 | 270 | | Malabar Hill | -2250 | -2250 |
| Building site Surya One | -202 | -1357 | | Glass house of Surya Cityworks | -601 | 987 |
| Chandan Lane, the blue fence | 242 | -1233 | | | | |

**Where am I?** Open the console of the browser (`F12`) and type `game.state`: it shows `x` and `z`. On foot, `PL.x = 454; PL.z = -1614` takes you to Kalbadevi Road. More names with their places are in the list `PLACES` in `src/00_core.js`.

The Sea Link is the one big exception: it stands farther south than in reality, at the mouth of Back Bay, so that one sees it from Marine Drive.

## How the city is made

**Real, from OpenStreetMap:** the streets, the names of the big ones, the coastline, the railway. The scripts in `map/` turn them into `map/data.json`, which goes into the page.

| Script | What it does |
|---|---|
| `01_crop.py`, `02_plot.py` | cut South Mumbai out of the raw street network and collect the coastline |
| `03_land.py` | close the coastline to a piece of land, bring in the railway |
| `04_blocks.py` | smooth the streets, give them a width, cut the land into blocks |
| `05_city.py` | name the streets, make dividers, parks and the beach, set houses along the streets |
| `06_export.py` | lamps, trees and street furniture; pack everything small into `data.json` |

Most of the results between the steps are in the folder too, so you can look at them. The raw extracts are too big for this project. To run `01`, `02`, `03` or `05` again you need them from the sources named in [THIRD_PARTY.md](../THIRD_PARTY.md).

**Repaired by hand:** the streets of the map come from OpenStreetMap, and a drawn map is not yet a street plan one can drive on. Carriageways lay on top of each other, streets ended a few metres before the next one, dividers stood across a junction. The corrections are in `src/00ab_roaddata.js`, and `src/00ac_roadnet.js` lays them over the map before any other file reads it. With them there are 2,275 junctions and 3,236 streets, 204.6 km. More under [The street plan](#the-street-plan-and-how-to-check-it).

**Made by rules:** the houses are not the real ones. `05_city.py` sets them along the real streets, with measures and a style for each quarter: Art Deco by the sea, Gothic stone in the Fort, narrow chawls in the bazaars. The game then gives each house its shape, its balconies, its shops with trade and name, the stalls before it and the people who belong there. All chance comes from fixed numbers: the same corner looks the same on every computer.

**Made by hand:** the landmarks, in `src/09_landmarks.js` and `src/09c_stations.js`, at their true places. A few places exist only in this game: the garage of the Rathods (`src/09f_rathod.js`), and the building sites and the glass house of the invented firm Surya Cityworks (`src/09h_surya.js` to `09k_chandan.js`). `clearPlot` in `src/09d_tower.js` takes the ordinary houses away where such a place stands. For the story one dead end is closed, too: `src/00ad_closedlane.js` does that before anybody asks where a street runs.

## The street plan, and how to check it

**Look at it in the game.** Open the console (`F12`) and type a number:

| Type | You see on the road, 130 metres around you |
|---|---|
| `ROADDEBUG = 1` | every lane with its direction, the crossings in cyan, the way a car takes through them in yellow, and everything that is wrong as a red cross, listed with its place |
| `ROADDEBUG = 2` | the walkers' network too: pavements green, zebras white, other places to cross orange |
| `ROADDEBUG = 3` | the ways through the crossings for a bus instead of a car |
| `ROADDEBUG = 0` | nothing again |

**Count the faults of the whole city.** The checker runs without a browser. First it puts everything solid into the streets (walls, posts, trees, stalls), then it looks at every lane, every turn, every zebra and every pavement:

```bash
mkdir -p out
node --expose-gc build/roads/solid.js out/solid.json    # the city with everything solid in it
node build/roads/audit.js out/solid.json mine           # one line for each kind of fault: how many, and two places
```

The full list with all places is then in `out/audit_mine.json`. The kinds have letters:

| | What is looked for |
|---|---|
| A | dead ends one can drive into but not out of, streets that miss each other by a few metres, streets that cross without a junction |
| B | carriageways on the wrong side or on top of each other |
| C | a lane that runs over a divider, a kerb, a house or a stall |
| D | turns that a bus, a taxi or an auto cannot take without touching something |
| E | lamps, trees, stalls and poles that stand in the road |
| G | zebras that lead to no pavement, or into a wall |
| H | streets without a pavement, and pavements where nobody gets past |

Before the repairs the checker found 3,978 faults, afterwards about 220. Most of these are streets that lie on each other where they meet at a sharp angle (76), stretches without a pavement (63) and pavements where nobody gets past (about 40). Road works, skips, cows and the barriers at the edge of the map also stand in the way. They are meant to, and are not counted.

If you put something into the streets, run the checker before and after. The numbers should not grow.

**You found a place that is wrong?** Open an issue with the position (`x` and `z`, as the list of `ROADDEBUG = 1` shows them), what happens there, and a picture. Please do not edit `src/00ab_roaddata.js` by hand: a program writes this file, and its next run would undo your change. The repair programs are not in the project yet, because they still need files that only exist on the machine where the game is made.

**What other files can use:** `ROADNET.changed` holds the numbers of the streets with a new shape. The numbers 0 to 3185 still mean the streets of the original map. `polesAt(street)` tells where the cable poles stand. `RPAINT.zeb` lists all painted zebras (`src/19w_paint.js`). `WALKNET.way(x0, z0, x1, z1)` finds the way on foot over pavements and zebras (`src/19wb_walks.js`).

## Add something

Every recipe below was tried in December 2026. Build after each step (`python3 build/build.py index.html`), run `bash build/chk.sh`, and look.

### A thing in the street

A new file, for example `src/18zz_teachest.js`. Solid things are built with `GB` in metres, from a texture (`K.wood`, `K.concrete`, `K.metal`, `K.cotton` ... see `src/01_textures.js`) and a colour.

```js
/* 18zz  A TEA CHEST on the pavement of Marine Drive */
HOOK.load.push(() => {
  const [x, z, yaw] = sidewalkNear(-104, -186, 60), // the nearest free spot on a pavement
    y = groundAt(x, z, 2),
    g = new GB();
  g.mat(K.wood, 0x8a5a2c, 0.7); // texture, colour, roughness
  g.box(-0.4, 0, -0.25, 0.4, 0.45, 0.25); // from corner to corner
  const m = new THREE.Mesh(g.geo(), MAT.kit);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  addSolid(x, z, 0.4, 0.25, yaw, y + 0.45); // nobody walks or drives through it
});
```

Build, start a game, and as soon as you can walk, go there: `PL.x = -104; PL.z = -186` in the console.

`GB` can also do `cyl`, `lathe`, `tube`, `extrude`, `ball` and more. A single thing may be one mesh. For something that stands in a hundred places, look at `src/11_scatter.js` or `src/10e_stalls.js`: there one model is drawn many times at the price of one.

### A name for a shop

`src/03b_trades.js` has one block `T_(...)` for each of the 58 trades. Names stand as pairs, separated by `|`. Add yours to the line with the jokes of its trade:

```js
'POHA EXPRESS/पोहा एक्सप्रेस|BHUKKAD/भुक्कड|RICE PLATE READY/राईस प्लेट रेडी|...',
```

### Something to sell

1. A row in `GOODX` in `src/18g_shops.js`: name, price in rupees, model, effect, a word about it.

   ```js
   matka: ['Earthen pot', 120, 'lota', do_(() => 'Wrap it in a wet cloth. After two days it stops drinking.', 'For the room at home'), 'Keeps the water cool without a plug.'],
   ```

   Effects: `eat_(health, stamina)`, `sip_(health, stamina)`, `do_(what happens and what the seller says, short note)` and more at the top of the file. Models are listed in `src/18d_wares.js` and `src/18j_trades.js`. Take one that is there, or build a new one like its neighbours.

2. Its short name in the list of a trade: `STOCKX` in `src/18g_shops.js` for the first 34 trades, `ST` in `src/18j_trades.js` for the others.

### A new kind of shop

1. A block `T_(...)` at the end of the list in `src/03b_trades.js`. Copy a similar trade and read the comment above the first one: it explains every line. The name of the trade must be new.
2. What it sells and what the keeper says when you come in: `ST` and the list of greetings in `src/18j_trades.js`.
3. Where it is common: `MARKETS` (lanes known for one thing) and `ZMOD` in `src/07e_shopplan.js`. Without this it turns up everywhere, as often as the number in its block says.
4. How it looks inside: `RX` in `src/10k_shoprecipes.js`. Without a recipe it gets the room of a general store, which is a good start.

The city deals out its shops again when a trade is added, so other shops change places too. That is expected. A saved game keeps a shop that the player owns.

### A vehicle

**Park one somewhere**, from a new file:

```js
HOOK.load.push(() => {
  const s = roadSpot(-92, -300, 60, 1); // a free place on the road near x, z
  VEHS.push(newVeh('auto', s.x, s.z, s.yaw, { ai: 'parked', keep: true }));
});
```

**A new type with a body that is already there**, `src/14lz_coolcab.js`:

```js
/* 14lz  COOL CAB: the blue taxi with air conditioning. The body of the saloon in another paint */
{
  const f = vehSpecs; // the measures of all vehicles are filled in while the game loads: ours follow right after
  vehSpecs = function () {
    f();
    VEH.coolcab = Object.assign({}, VEH.sedan, { name: 'Cool Cab', like: 'sedan', S: null });
  };
}
PAINTS.coolcab = ['#2f6fb0'];
for (const T of [HANDLE, PLATES, HX, DRIVER, BEND, PIPE, VIEWAT]) T.coolcab = T.sedan;
STREETMIX.main.coolcab = STREETMIX.sea.coolcab = 5; // against taxi 27, hatch 15, bus 4 ...
```

`HX` holds weight, grip, springs, engine and gears, `DRIVER` the temper of the people who drive it, `STREETMIX` how many of them are on which kind of street. Give your type its own row where it should differ: `HX.coolcab = Object.assign({}, HX.sedan, { m: 1500 })`.

**A new body** is modelled in Blender: the scripts are in `veh/`, `veh/pack_veh.py` packs all of them into `build/veh.json`. Its measures go into `vehSpecs` in `src/12_vehicles.js`. Please ask in an issue first, this is a bigger piece of work. No badges and no names of real makers.

### A line of talk

`src/19k_lines.js` holds what people say, one line each, in groups that begin with `@`:

```text
[rain] m: अरे, छत्री कुठे विसरलात? ~ Arre, where did you forget your umbrella?
```

- In square brackets: when it fits. `rain`, `night`, `morn`, `hurry`, `kind`, `proud`, `office`, `student` ... Look at the neighbours for more. A line with more conditions wins over a general one.
- `h:` is Hindi, `m:` is Marathi, nothing is Mumbai English. After `~` comes the English subtitle.
- `{रहा|रही}` is the form of a man and of a woman.
- The same line for readers of the other language goes into `src/19p_words3.js`.

### A translation

Menus, goals, goods and messages are in `src/19p_words.js` and `src/19p_words2.js`, one line each:

```text
Keeps the water cool without a plug.|बिना बिजली के पानी ठंडा रखता है।|विजेशिवाय पाणी थंड ठेवतं.
```

The English must be exactly the text in the code. `{s}`, `{n}` and other letters in curly brackets are filled in by the game and stay as they are. `node --expose-internals build/words_scan.js 18g_shops.js` lists the texts of a file that have no translation yet. Take the list as a hint: there are bits of code in it, too.

If a letter shows as an empty box, the font in the game lacks it. Then run `python3 build/fonts.py`, and after it `python3 build/fonts_title.py`, which puts the letters of the main menu back in. You need `npm install` in `build/` and `pip install fonttools brotli` for that. Or ask a maintainer to do it.

### A sign on the map

`spotAdd('work', x, z, 'Name of the place')` in `HOOK.load` puts a small sign on both maps. The kinds are in `SPOTK` in `src/19p_places.js`.

## Before you send it

- Is it something one really sees there, at that size? A kerb is 17 cm high, a shop is about 3.5 m wide, a taxi 4 m long.
- Is a way free for walkers, and does nobody have to drive through it? `ROADDEBUG = 2` in the console shows it.
- Does it look right from 2, 8 and 40 metres, by day, at night and in the rain?
- Are all names invented? The full list of rules is in [CONTRIBUTING.md](../CONTRIBUTING.md#what-fits-into-the-game).
