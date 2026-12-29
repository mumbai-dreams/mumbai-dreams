# How the game fits together

One page to find your way. Every file in `src/` begins with a comment that says what it does and which of its names other files may use: read that first.

## One script, in name order

`build/build.py` joins all files `src/NN_name.js` in name order into one script and puts it into `src/index.tpl.html`, together with Three.js, the map, the models and the fonts. The result is one HTML file. With `SPLIT=1` the models lie beside the page in `assets/`; the version on GitHub Pages is built that way.

So all files share one scope. Functions can be used before the file that holds them, `const` and `let` cannot: code that runs while the script is read may only use what stands in earlier files. Put everything else into `HOOK.load`.

| Files | What is in them | Good starting points |
|---|---|---|
| `00` | helpers, the unpacked map (`MAP`), the places to plug in (`HOOK`), big data (`asset`) | `00_core.js` |
| `01` to `03` | pictures painted by code: walls, cloth, goods, fonts, signs, names and boards of the shops | `01_textures.js`, `03b_trades.js` |
| `04`, `05` | the renderer: shared shader code (`patch`), sea, wet ground, mirror, light, hours of the day, clouds | `04_render.js`, `05c_daycycle.js` |
| `06` to `08` | the builder for all solid things (`GB`), roads, blocks, houses, which shop is where, lamps | `06_builder.js`, `07_city.js` |
| `09` | landmarks, stations, one invented tower | `09_landmarks.js` |
| `10`, `11` | what is built only near the player: balconies, washing, shop fronts, shop rooms, stalls, roofs, trees, street furniture | `10c_stream.js`, `11d_streetplan.js` |
| `12` | vehicles: measures, materials, damage; helicopters and boats | `12_vehicles.js` |
| `13` | people: bodies, movement, clothes, who carries what; festival models | `13b_humans.js`, `13d_roles.js` |
| `14` | what moves by itself: traffic, crowds, what people notice and remember, animals, boats, trains, metro, festivals | `14h_traffic.js`, `14c_crowd.js` |
| `15` | the player: walking, climbing, swimming, fighting, doors, rides, camera, controller | `15e_moves.js`, `15b_pad.js` |
| `16` | rain, water, smoke, fire, going under the ground | `16g_water.js` |
| `17` | sound: the mixer, the workshop that computes every sound, engines, radio, the city around you | `17_audio.js`, `17c_places.js` |
| `18` | play: missions and scenes, money, shops, jobs, garage, home, food, clothes | `18_game.js`, `18g_shops.js` |
| `19` | screens and words: money and map on the screen, phone, talk, police, settings, saved games, translations | `19_hud.js`, `19p_words.js` |
| `20` | loading (`boot`) and the main loop (`frame`) | `20_main.js` |

The numbers are only an order, not a wall: police and talk stand in `19` because they need nearly everything before them.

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

## The important objects

| Name | What it is |
|---|---|
| `PL` | the player: `x`, `y`, `z`, `yaw`, `hp` (health), `st` (stamina), `money`, `on` (the vehicle the player sits in, or null) |
| `CAM`, `IN`, `KEY`, `MOUSE` | camera, input of this picture, raw keys, mouse |
| `VEHS`, `newVeh(type, x, z, yaw, options)` | all vehicles near the player |
| `PEDS`, `newPerson(random, kind, x, y, z, yaw)` | all people near the player |
| `MAP`, `LMK`, `PLACES` | the map, the landmarks, the names of the quarters |
| `GAME`, `STORY`, `WANTED` | state of the game, the missions, the police |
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
newItem('coco', PL.x + 1, 6, PL.z, 0, { fly: true })   // a coconut falls from the sky
```

Behind the address: `?seed=7` repeats the same evening, `?scene=figures` puts all kinds of people, vehicles and animals side by side, `?render=cheap` draws without shadows, reflections and glow.

Deeper knowledge about single parts (what makes rain look wet, how a lane is found between parked cars, why a face looks dead) is in the guides under `.claude/skills/`.
