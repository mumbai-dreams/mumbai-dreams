# How the game fits together

One page to find your way. Every file in `src/` begins with a comment that says what it does and which of its names other files may use: read that first.

## One script, in name order

`build/build.py` joins all files `src/NN_name.js` in name order into one script and puts it into `src/index.tpl.html`, together with Three.js, the map, the models and the fonts. The result is one HTML file. With `SPLIT=1` the big data lies beside the page in `assets/`; the version on GitHub Pages is built that way (see [Packs](#packs-the-big-data)).

So all files share one scope. Functions can be used before the file that holds them, `const` and `let` cannot: code that runs while the script is read may only use what stands in earlier files. Put everything else into `HOOK.load`.

| Files | What is in them | Good starting points |
|---|---|---|
| `00` | helpers, the unpacked map (`MAP`), the corrections of its streets (`00ab` to `00ad`, `00bb`), the places to plug in (`HOOK`), big data (`asset`) | `00_core.js`, `00ac_roadnet.js` |
| `01` to `03` | pictures painted by code: walls, cloth, goods, fonts, handwriting, signs, names and boards of the shops | `01_textures.js`, `03b_trades.js` |
| `04`, `05` | the renderer: shared shader code (`patch`), sea, wet ground, mirror, light, hours of the day, clouds | `04_render.js`, `05c_daycycle.js` |
| `06` to `08` | the builder for all solid things (`GB`), roads, blocks, houses, which shop is where, lamps | `06_builder.js`, `07_city.js` |
| `09` | landmarks, stations, and the places that only this game has: a tower, the garage of the Rathods (`09f`), and what the invented firm Surya Cityworks builds (`09h` to `09k`) | `09_landmarks.js`, `09f_rathod.js` |
| `10`, `11` | what is built only near the player: balconies, washing, shop fronts, shop rooms, stalls, roofs, trees, street furniture | `10c_stream.js`, `11d_streetplan.js` |
| `12` | vehicles: measures, materials, damage; helicopters and boats | `12_vehicles.js` |
| `13` | people: bodies, clothes, who carries what; from close by (`13ba` light on skin and cloth, `13bb` heads and hair, `13bc` a face that acts); movement (`13ca` to `13ce`: walking, standing, loose cloth, everybody's own way, small gestures); festival models | `13b_humans.js`, `13d_roles.js`, `13ca_move.js` |
| `14` | what moves by itself: traffic, crowds, what people notice and remember, animals, boats, trains, metro, festivals | `14h_traffic.js`, `14c_crowd.js` |
| `15` | the player: walking, climbing, swimming, fighting, doors, rides, camera, controller | `15e_moves.js`, `15b_pad.js` |
| `16` | rain, water, smoke, fire, going under the ground, the work on the building site (`16k`) | `16g_water.js` |
| `17` | sound: the mixer, the workshop that computes every sound, engines, radio, the city around you | `17_audio.js`, `17c_places.js` |
| `18` | play: the story and its films (see [The story](#the-story)), money, shops, jobs, garage, home, food, clothes | `18_game.js`, `18g_shops.js` |
| `19` | screens and words: the playing screen and the maps, main menu, pause menu (`19ta`), the great titles (`19tb`), the common look of all panels (`19tc`), phone, talk, police, settings, saved games, translations. Also the markings on the roads and the network of the walkers (`19w`, `19wb`) | `19_hud.js`, `19p_words.js` |
| `20` | loading (`boot`) and the main loop (`frame`) | `20_main.js` |

The numbers are only an order, not a wall: police and talk stand in `19` because they need nearly everything before them. A letter behind the number puts a file between two others: `18lb` comes after `18la` and before `18lc`.

## One picture

```mermaid
flowchart LR
  subgraph A["1. Begin"]
    direction TB
    A1["loop: time since the last picture, at most 0.1 s"] --> A2["frame(dt)"] --> A3["pollPad, readInput: controller, keys, mouse"]
  end
  subgraph B["2. simulate, in steps of at most 0.034 s"]
    direction TB
    B1["the player drives or walks"] --> B2["vehicles: laneAI, chaseAI ..."] --> B3["people: pedAI, or a brain of their own"] --> B4["police, corners, fares, race, story"] --> B5["what the E key offers: findAction, HOOK.act"] --> B6["HOOK.sim"]
  end
  subgraph C["3. What is near"]
    direction TB
    C1["updateCamera"] --> C2["populate, streamDetail, updateScatter: made as you come closer"] --> C3["drawWorld: vehicles, people, animals, things, HOOK.draw"] --> C4["weather, sea, smoke, birds, trains"] --> C5["sound, UI.tick"]
  end
  subgraph D["4. renderFrame"]
    direction TB
    D1["clouds, roof map for the rain"] --> D2["mirror picture for puddles, light round the player"] --> D3["the city with its shadows"] --> D4["dark corners (High, Ultra), glow of the lamps, film look"] --> D5["autoQuality: too slow? smaller picture first, then a lower preset"]
  end
  A --> B --> C --> D
```

In the pause menu and on the map only the menu runs, the city stands still.

## The story

"The Price of Tomorrow" is a list of missions, a small memory, and films that the people of the game play in its own streets.

| Files | What is in them |
|---|---|
| `18l_cast.js` | everybody who speaks: name, face, clothes, voice |
| `18la_canon.js` | `CANON`, what the city remembers about Arjun. Missions, talk, shops and the phone read it: `CANON.get`, `add`, `know`, `pick`. It goes into the saved game |
| `18lb_campaign.js` | `campaign({ ... })` puts a mission in its place, from any file. Checkpoints and saving are done here |
| `18m0*`, `18m1*` | the ten missions of the first act: `18m0_act1.js` holds the first one and what the first five share, `18m1_act1b.js` what the next five share |
| `18i_story.js`, `18k_story2.js`, `18k_story3.js` | the twelve missions of the older story. They are now "The Corners", work on the side that opens after mission five |
| `18m0f`, `18m0g`, `18m1g` | camera, lamps and glances for the films of these missions. A sheet, `CINE.sheet.name = { ... }`, gives single lines of a film their own picture; the words stay in the mission |
| `18m9_between.js` | what people write to Arjun after the last mission that exists |
| `18k_scenes.js` | films: `yield* film('name', ctx)` inside a mission plays `SCN.name = { place, *run, end }`. A film can be skipped at any moment, so everything that must be true afterwards stands in `end` |
| `18ka` to `18kc` | how films look: the camera and its lenses, lamps that only the actors see, acting with eyes, hands and pauses |
| `18kd_arrival.js` | the set of the first film: two unfinished towers beside the railway, a wet window, a telephone |
| `18ke_hands.js` | hands in the films: a photograph between thumb and finger, a pole that is really gripped, a telephone, a key |
| `18lc`, `18ld` | the case board: papers, photographs and wires on a wall of the garage |
| `18w_garage.js`, `18wa_flat.js` | the garage from the inside, and the flat above it. The house itself is `09f_rathod.js` |
| `18wb_days.js` | days in the flat: cooking, the photographs on the wall, the Sunday at the table |
| `18wc_customers.js` | customers at the garage: `CLIENT` who comes, `FAULT` what is broken, `MEND` the visit that is going on |
| `09h_surya.js` to `09k_chandan.js`, `16k_suryalife.js` | the building site Surya One, the glass house at the end of Marine Drive, Chandan Lane behind its fence, and who works there |

The smallest mission has this form:

```js
campaign({
  id: 'M99', // missions are sorted by it
  title: 'Tea for two',
  act: 'Act I',
  brief: 'One line for the mission list.',
  at: () => [454, -1614], // where it begins: x, z
  faces: ['rustom'], // whose own head must be there before the first scene
  told: ['What happened, in English', 'the same in Hindi', 'the same in Marathi'],
  *run() {
    yield* say('rustom', ['Two teas, quickly!', 'दो चाय, जल्दी!', 'दोन चहा, लवकर!'], 3); // somebody speaks, for three seconds
    yield* goto_(415, -1010, 'Dhobi Talao'); // a mark, the way and the goal on the screen, until he is there
    yield () => !PL.on; // waits until this is true: he has got out of the taxi
    return MIS.pay(150); // rupees, paid once, when it is the next mission of the story
    // return { fail: 'The tea is cold' } would end it without success
  },
});
```

To try it, open the console and type `startMissionAt(campAt('M99'))`.

Read `src/18m0c_repair.js` for a quiet mission and `src/18p_events.js` for small scenes without a story.

## Packs: the big data

Models, photo textures, recorded movements and drawings are too big for the source. They lie in `build/` and `build/pack/`, one file for each thing.

| Pack | MB | What it is | Made by |
|---|---|---|---|
| `build/people.json` | 13.6 | bodies, clothes, textures and movements of all people | `people/` |
| `build/veh.json` | 5.5 | vehicles | `veh/` |
| `build/animals.json` | 1.0 | dog, cow, goat | `animals/` |
| `pack/hero.json` | 5.8 | Arjun from close by | `people/near/pack_hero.py` |
| `pack/near_NAME.json` | 1.2 to 1.7 each | the heads of fourteen people of the story | `people/near/person.py` |
| `pack/fuzz.json`, `folk.json` | 1.4 | hair, beards and soft shade for everybody else | `people/near/crowd_hair.py`, `folk_ao.py` |
| `pack/motion.txt` | 0.5 | how Arjun walks, runs, stops and stands | `people/mo_pack.py` |
| `pack/load.json` | 2.0 | pictures of the loading screen | `build/load_page.py` |
| `pack/prologue.txt` | 1.3 | the ink drawings of the opening | `build/pr_run.py`, `pr_pack.py` (see the guide `.claude/skills/ink-prologue`) |
| `pack/title.json` | 0.4 | pictures of the main menu | `build/title_pics.py` |
| `pack/hand.json` | 0.2 | handwriting on papers and slips | `build/fonts_hand.py` |
| `pack/surya.txt` | 0.4 | posters, signs and boards of the building sites | `build/surya_art.py` |
| `pack/film.json`, `rathod.json` | 0.3 | pictures for the first film and for the walls of garage and flat | |

**In the split build** (GitHub Pages) the first line of the page begins to fetch three packs that every start needs: people, vehicles and animals. All others are fetched when somebody asks for them. The head of a person is fetched when a mission names that person in `faces`, when they are dressed for a scene, or when they stand within sixty metres, and never in the middle of a film.

**In the one-file build** all packs are inside the page, except the heads (`near_*`): with them the file would be 22 MB bigger. `NEAR=1 python3 build/build.py index.html` puts them in. `COMPACT=` with the path to esbuild leaves out the spaces and comments of our own code.

A new pack needs no list: put `NAME.json` or `NAME.txt` into `build/pack/`, and the build finds it.

```js
if (asset.has('mymodel')) {
  const text = await asset('mymodel'); // ask once and keep it: the page forgets the text afterwards
  const bytes = await assetBytes('other'); // for a pack that holds base64
}
```

The game must also run when a pack is missing: then the older, simpler thing stays.

## The important objects

| Name | What it is |
|---|---|
| `PL` | the player: `x`, `y`, `z`, `yaw`, `hp` (health), `st` (stamina), `money`, `on` (the vehicle the player sits in, or null) |
| `CAM`, `IN`, `KEY`, `MOUSE` | camera, input of this picture, raw keys, mouse |
| `VEHS`, `newVeh(type, x, z, yaw, options)` | all vehicles near the player |
| `PEDS`, `newPerson(random, kind, x, y, z, yaw)` | all people near the player |
| `MAP`, `LMK`, `PLACES` | the map, the landmarks, the names of the quarters |
| `WALKNET.way(x0, z0, x1, z1)` | the way on foot, over pavements and zebras. `WAY.find` does the same for a vehicle |
| `GAME`, `STORY`, `CANON`, `WANTED` | state of the game, the missions, what the story remembers, the police |
| `UI` | `UI.toast`, `UI.hint`, `UI.banner`, `UI.setRoute` |
| `SND` | all sounds: `SND.coins()`, `SND.shot(name, options)`, `SND.announce(...)` |
| `Q` | quality: `Q.level` 0 Low, 1 Medium, 2 High, 3 Ultra |
| `DAY`, `WX`, `WIND` | hour, weather, wind |
| `MAT`, `GU` | shared materials, values all shaders read |

Only what is near the player exists. Vehicles, people and details are made when the player comes closer and given back when the player leaves. Nothing may be counted on to be there three streets away.

## Rules that keep it fast and alive

- **No work for the whole city in every picture.** Search the neighbourhood (`gridVehicles`, `Grid`), or spread the work over many pictures.
- **Many things, one draw call.** Things of the same kind are drawn as instances, a finished street cell is one mesh.
- **Loading blocks everybody.** Keep `HOOK.load` short. Settings, Graphics shows what every step of loading took.
- **Chance comes from `rng()`** when it changes the play, and from `fxr()` when it only changes the looks. Then `?seed=7` behind the address repeats a run.
- **Shaders:** some graphics cards turn one broken number into a black city. No `pow` of a value that can be negative, no `normalize` of a vector that can be zero, no division by something that can be zero, no `smoothstep` with equal edges.
- **Saved games:** add your data under `HOOK.save.yourName = { get, set }`. `set` must bear old and missing data. Forget everything of the old game when another one is loaded: `(HOOK.reset = HOOK.reset || []).push(() => { ... })`.

## Handy while you work

Open the console of the browser (`F12`) in the running game:

```js
game.state                     // where the player is, money, mission, traffic
setHour(19.2)                  // evening
PL.x = 905; PL.z = 1385;       // to the Gateway of India (on foot)
ROADDEBUG = 1                  // draws lanes, turns and faults on the road (2: walkers too, 0: off)
BODYDEBUG = 1                  // shows how much room everybody takes
newItem('coco', PL.x + 1, 6, PL.z, 0, { fly: true })   // a coconut falls from the sky
```

Behind the address: `?seed=7` repeats the same evening, `?scene=figures` puts all kinds of people, vehicles and animals side by side, `?render=cheap` draws without shadows, reflections and glow.

Deeper knowledge about single parts (what makes rain look wet, how a lane is found between parked cars, why a face looks dead) is in the guides under `.claude/skills/`.
